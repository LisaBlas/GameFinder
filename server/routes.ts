import { toCachedGame } from "./services/seoGame";
import express, { type Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { storage } from "./storage";
import { IGDBService } from "./services/igdbService";
import { createCountCache } from "./services/countCache";
import { getGraphSlice, getHiddenGems, knownKeywordIds } from "./services/keywordGraph";
import { createFacetService } from "./services/facetCache";
import { createSnapshot } from "./services/snapshotCache";
import keywordsRouter from "./routes/keywords";
import { SEO_PAGE_MAP, LIKE_PAGE_MAP, seoCacheKey, type SeoPage } from "./seoPages";
import { renderSeoPage, renderNotFoundPage, renderSitemap, renderGuideIndexPage } from "./seoRenderer";
import { renderAboutPage } from "./aboutRenderer";
import { db } from "./db";
import { seoPageCache, kinguinOffers } from "../shared/schema";
import axios from "axios";
import type { CachedGame } from "../shared/schema";

interface SteamPriceResult {
  price: string | null;
  originalPrice: string | null;
  discount: number | null;
  isFree: boolean;
  fetchedAt: number;
}

const steamPriceCache = new Map<string, SteamPriceResult>();
const STEAM_PRICE_TTL = 6 * 60 * 60 * 1000; // 6 hours

// Both tables are read whole into memory (see createSnapshot): never query
// Neon per request.
const getSeoRows = createSnapshot('seo_page_cache', async () => {
  if (!db) return new Map<string, CachedGame[]>();
  const rows = await db.select({ slug: seoPageCache.slug, games: seoPageCache.games }).from(seoPageCache);
  return new Map(rows.map((row) => [row.slug, row.games]));
});

const getKinguinOffers = createSnapshot('kinguin_offers', async () => {
  if (!db) return new Map<string, { priceEur: number; url: string }>();
  const rows = await db
    .select({ steamId: kinguinOffers.steamId, priceEur: kinguinOffers.priceEur, url: kinguinOffers.url })
    .from(kinguinOffers);
  return new Map(rows.map((row) => [row.steamId, { priceEur: Number(row.priceEur), url: row.url }]));
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize IGDB service
  const igdbService = new IGDBService();
  // Shared by search totals and map count previews: a previewed count makes the search's total instant.
  const cachedCount = createCountCache(igdbService);
  const keywordFit = createFacetService(igdbService, knownKeywordIds);

  // SEO pages are rendered outside Vite, so expose the same physical UI
  // materials they share with the keyword map and results rack.
  const seoAssetOptions = { immutable: true, maxAge: '30d' } as const;
  // Bundled production assets live beside dist/index.js; the source-tree path
  // is the development fallback. express.static falls through when missing.
  app.use('/seo-assets', express.static(path.resolve(import.meta.dirname, 'assets/ui'), seoAssetOptions));
  app.use('/seo-assets', express.static(path.resolve(import.meta.dirname, '../client/src/assets/ui'), seoAssetOptions));

  // Allow the one table texture shared with the SPA at its existing source path.
  const tableRoot = app.get('env') === 'production' ? 'assets' : '../client/src/assets';
  app.get('/seo-assets/stone-table.webp', (_req, res) => {
    res.sendFile(path.resolve(import.meta.dirname, tableRoot, 'stone-table.webp'), seoAssetOptions);
  });

  const seoFallbackCache = new Map<string, { games: CachedGame[]; expiresAt: number }>();
  const seoFallbackPending = new Map<string, Promise<CachedGame[]>>();
  const getLiveSeoGames = (page: SeoPage): Promise<CachedGame[]> => {
    const cacheKey = seoCacheKey(page);
    const cached = seoFallbackCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.games);

    const pending = seoFallbackPending.get(cacheKey);
    if (pending) return pending;

    const request = (async () => {
      const filters: Record<string, Array<{ id: number; name: string }>> = {};
      const excludeKeywords: number[] = [];
      const excludeFilters: Record<string, number[]> = {};
      const categoryKeys: Record<string, string> = {
        genres: 'genres',
        platforms: 'platforms',
        themes: 'themes',
        'Game Mode': 'game_mode',
        Perspective: 'perspective',
      };

      for (const filter of page.filters) {
        if (filter.mode === 'exclude') {
          if (filter.category === 'Keywords') excludeKeywords.push(filter.id);
          else {
            const key = categoryKeys[filter.category];
            if (key) (excludeFilters[key] ??= []).push(filter.id);
          }
          continue;
        }
        (filters[filter.category] ??= []).push({ id: filter.id, name: filter.name });
      }

      const results = await igdbService.searchGames(filters, 'rating', 1, page.seedGameId ? [page.seedGameId] : [], excludeKeywords, false, false, excludeFilters);
      const games: CachedGame[] = results.slice(0, 10).map(toCachedGame);
      seoFallbackCache.set(cacheKey, { games, expiresAt: Date.now() + 6 * 60 * 60 * 1000 });
      return games;
    })().finally(() => seoFallbackPending.delete(cacheKey));

    seoFallbackPending.set(cacheKey, request);
    return request;
  };

  // Mount the keywords router
  app.use('/api/keywords', keywordsRouter);

  // Dynamic sitemap — includes homepage + all curated /best/* pages
  app.get('/sitemap.xml', (_req, res) => {
    res.set('Content-Type', 'application/xml');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(renderSitemap());
  });

  // SEO landing pages — server-rendered, crawlable, before the SPA fallback
  const serveSeoPage = (pages: Map<string, SeoPage>) => async (req: express.Request, res: express.Response) => {
    const page = pages.get(req.params.slug);
    if (!page) {
      return res.status(404).set('Content-Type', 'text/html').send(renderNotFoundPage());
    }

    let cachedGames = (await getSeoRows())?.get(seoCacheKey(page));

    // Local environments and a newly deployed SEO page may not have a Neon
    // cache row yet. Keep the page complete with a bounded, in-memory IGDB
    // fallback instead of rendering an empty recommendation list.
    if (!cachedGames?.length) {
      try {
        cachedGames = await getLiveSeoGames(page);
      } catch (error: any) {
        console.error(`[seo] Live fallback failed for ${page.slug}:`, error?.message);
      }
    }

    res.set('Content-Type', 'text/html');
    res.set('Cache-Control', 'public, max-age=3600');
    const offers = cachedGames?.some(game => game.steamId) ? await getKinguinOffers() : undefined;
    res.send(renderSeoPage(page, cachedGames, offers ?? undefined));
  };
  // About page — static, server-rendered so crawlers and AI search tools read the facts directly
  app.get('/about', (_req, res) => {
    res.set('Content-Type', 'text/html');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(renderAboutPage());
  });
  app.get('/best', (_req, res) => {
    res.set('Content-Type', 'text/html');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(renderGuideIndexPage());
  });
  app.get('/games-like', (_req, res) => res.redirect(301, '/best#games-like'));
  app.get('/best/:slug', serveSeoPage(SEO_PAGE_MAP));
  app.get('/games-like/:slug', serveSeoPage(LIKE_PAGE_MAP));

  // API routes
  app.get('/api/status', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Game search endpoint
  app.post('/api/games/search', async (req, res) => {
    try {
      // Log the raw request body to see what we're receiving
      console.log('[routes] Raw request body:', {
        page: req.body.page,
        excludeIds: req.body.excludeIds,
        excludeCount: req.body.excludeIds?.length
      });
      
      const {
        filters,
        sort = 'relevance',
        page = 1,
        excludeIds = [],
        excludeKeywords = [],
        requireDeveloper = false,
        requireRating = false,
        excludeFilters = {}
      } = req.body;
      
      if (!filters || Object.keys(filters).length === 0) {
        return res.status(400).json({ message: 'No filters provided' });
      }

      console.log('[routes] Processing search:', {
        page,
        excludeIds,
        excludeCount: excludeIds.length
      });

      // On page 1 run count in parallel; subsequent pages reuse the client-cached total
      const searchPromise = igdbService.searchGames(filters, sort, page, excludeIds, excludeKeywords, requireDeveloper, requireRating, excludeFilters);
      const countPromise = page === 1
        ? cachedCount({ filters, excludeKeywords, requireDeveloper, requireRating, excludeFilters })
        : Promise.resolve(null);

      const [games, countResult] = await Promise.all([searchPromise, countPromise]);

      console.log('[routes] Search completed:', {
        resultCount: games.length,
        page,
        excludeCount: excludeIds.length,
        totalCount: countResult?.count ?? null,
        capped: countResult?.capped ?? null,
      });

      // Store search in history (optional)
      await storage.saveSearch({
        filters: filters,
        results_count: games.length,
        page,
        exclude_count: excludeIds.length
      });

      res.json({
        games,
        totalCount: countResult?.count ?? null,
        countIsCapped: countResult?.capped ?? null,
        hasMore: games.length >= 50,
      });
    } catch (error: any) {
      console.error('[routes] Error searching games:', {
        error: error.message,
        page: req.body.page,
        excludeIds: req.body.excludeIds,
        excludeCount: req.body.excludeIds?.length
      });
      res.status(500).json({ 
        message: 'Failed to search games',
        error: error.message,
        details: error.response?.data || 'No additional details available'
      });
    }
  });

  // Result-count preview for a prospective search (keyword map hover/inspector, Search button).
  app.post('/api/games/count', async (req, res) => {
    const { filters, excludeKeywords = [], excludeFilters = {}, requireDeveloper = false, requireRating = false } = req.body ?? {};
    if (!filters || typeof filters !== 'object' || Object.keys(filters).length === 0) {
      return res.status(400).json({ message: 'No filters provided' });
    }
    try {
      res.json(await cachedCount({ filters, excludeKeywords, excludeFilters, requireDeveloper, requireRating }));
    } catch (error: any) {
      console.error('[routes] Error counting games:', error.message);
      res.status(502).json({ message: 'Failed to count games' });
    }
  });

  // Keyword map "Fits my search": which keywords still give results alongside this search.
  app.post('/api/games/facets', async (req, res) => {
    const { filters, excludeKeywords = [], excludeFilters = {}, requireDeveloper = false, requireRating = false, probe = [] } = req.body ?? {};
    if (!filters || typeof filters !== 'object' || Object.keys(filters).length === 0) {
      return res.status(400).json({ message: 'No filters provided' });
    }
    try {
      res.json(await keywordFit({
        filters,
        excludeKeywords,
        excludeFilters,
        requireDeveloper,
        requireRating,
        probe: Array.isArray(probe) ? probe.map(Number) : [],
      }));
    } catch (error: any) {
      console.error('[routes] Error computing keyword facets:', error.message);
      res.status(502).json({ message: 'Failed to compute keyword facets' });
    }
  });

  // Ranked keyword-map neighbour lists. depth=2 also returns each neighbour's list.
  app.get('/api/keyword-graph', (req, res) => {
    const ids = String(req.query.ids ?? '')
      .split(',')
      .map(Number)
      .filter(n => Number.isInteger(n) && n > 0);
    if (ids.length === 0) return res.status(400).json({ message: 'ids required' });
    try {
      const slice = getGraphSlice(ids, req.query.depth === '2' ? 2 : 1);
      // Data only changes on deploy; the version lets clients detect that.
      res.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      res.json(slice);
    } catch (error: any) {
      console.error('[routes] Error reading keyword graph:', error.message);
      res.status(500).json({ message: 'Keyword graph unavailable' });
    }
  });

  // Wayfinder "Hidden gem" pool: rare-but-strong keyword pairings.
  app.get('/api/hidden-gems', (_req, res) => {
    try {
      res.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      res.json({ pairs: getHiddenGems() });
    } catch (error: any) {
      console.error('[routes] Error building hidden gems:', error.message);
      res.status(500).json({ message: 'Hidden gems unavailable' });
    }
  });

  // Game autocomplete — must be registered before /:id to avoid "suggest" being parsed as an id
  app.get('/api/games/suggest', async (req, res) => {
    try {
      const q = String(req.query.q ?? '').trim();
      if (!q) return res.json([]);
      const games = await igdbService.suggestGames(q);
      res.json(games);
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to suggest games', error: error?.message });
    }
  });

  // Similar-seed endpoint — returns genres, themes, keywords for a given game id
  app.get('/api/games/:id/similar-seed', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid game id' });
      const seed = await igdbService.getGameSeedData(id);
      if (!seed) return res.status(404).json({ message: 'Game not found' });
      res.json(seed);
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch seed data', error: error?.message });
    }
  });

  // Single game detail endpoint
  app.get('/api/games/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid game id' });
      const game = await igdbService.getGameById(id);
      if (!game) return res.status(404).json({ message: 'Game not found' });
      res.json(game);
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch game', error: error?.message });
    }
  });

  // Game videos endpoint
  console.log('[routes] Registering GET /api/games/:id/videos');
  app.get('/api/games/:id/videos', async (req, res) => {
    try {
      console.log('[routes] Incoming request for videos:', req.params.id);
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: 'Invalid game id' });
      }
      const videos = await igdbService.getGameVideos(id);
      res.json(videos);
    } catch (error: any) {
      console.error('[routes] Error fetching game videos:', error?.message);
      res.status(500).json({ message: 'Failed to fetch game videos', error: error?.message });
    }
  });

  // Filter categories endpoint (if needed for dynamic filters)
  app.get('/api/filters', async (req, res) => {
    try {
      const platformsPromise = igdbService.getPlatforms();
      const genresPromise = igdbService.getGenres();
      const themesPromise = igdbService.getThemes();

      const [platforms, genres, themes] = await Promise.all([
        platformsPromise, genresPromise, themesPromise
      ]);

      res.json({
        platforms,
        genres,
        themes
      });
    } catch (error: any) {
      console.error('Error fetching filters:', error);
      res.status(500).json({ 
        message: 'Failed to fetch filters',
        error: error.message 
      });
    }
  });

  // Steam price endpoint — proxies Steam store API with in-memory cache
  app.get('/api/steam-price', async (req, res) => {
    try {
      const appId = String(req.query.appId ?? '').trim();
      if (!appId || !/^\d+$/.test(appId)) {
        return res.status(400).json({ message: 'Invalid appId' });
      }

      const cached = steamPriceCache.get(appId);
      if (cached && Date.now() - cached.fetchedAt < STEAM_PRICE_TTL) {
        const { fetchedAt: _ft, ...data } = cached;
        return res.json(data);
      }

      const steamRes = await axios.get(
        `https://store.steampowered.com/api/appdetails?appids=${appId}&filters=price_overview&cc=us`,
        { timeout: 5000 }
      );

      const appData = steamRes.data?.[appId];
      let result: Omit<SteamPriceResult, 'fetchedAt'>;

      if (!appData?.success) {
        result = { price: null, originalPrice: null, discount: null, isFree: false };
      } else if (!appData.data?.price_overview) {
        // No price_overview on a successful response = free to play
        result = { price: 'Free to Play', originalPrice: null, discount: null, isFree: true };
      } else {
        const p = appData.data.price_overview;
        result = {
          price: p.final_formatted,
          originalPrice: p.discount_percent > 0 ? p.initial_formatted : null,
          discount: p.discount_percent > 0 ? p.discount_percent : null,
          isFree: false,
        };
      }

      steamPriceCache.set(appId, { ...result, fetchedAt: Date.now() });
      res.json(result);
    } catch (error: any) {
      console.error('[routes] Steam price fetch failed:', error?.message);
      res.json({ price: null, originalPrice: null, discount: null, isFree: false });
    }
  });

  // Kinguin offer for a Steam app, from the feed table the VPS refreshes
  // (npm run kinguin:refresh). `offer: null` = no usable key; the card then
  // falls back to the plain Kinguin search link.
  app.get('/api/kinguin-offer', async (req, res) => {
    const appId = String(req.query.appId ?? '').trim();
    if (!/^\d+$/.test(appId)) return res.status(400).json({ message: 'Invalid appId' });
    res.json({ offer: (await getKinguinOffers())?.get(appId) ?? null });
  });

  // Debug endpoint for exploring store endpoint
  app.post('/api/debug/stores', async (req, res) => {
    try {
      console.log('[routes] Debug endpoint called');
      
      // 1. Get a game with basic store information
      console.log('\n1. Getting a game with basic store information...');
      const gameWithStores = await igdbService.makeRequest('games', `
        fields name, stores;
        where stores != null;
        limit 5;
      `);

      res.json({ 
        message: 'Debug completed',
        timestamp: new Date().toISOString(),
        data: {
          gameWithStores
        }
      });
    } catch (error: any) {
      console.error('[routes] Error in debug endpoint:', {
        error: error.message,
        stack: error.stack,
        response: error.response?.data
      });
      res.status(500).json({ 
        message: 'Debug failed',
        error: error.message,
        details: error.response?.data || 'No additional details available'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
