# Architecture

## Layout (`client/src/pages/home.tsx`)

Split workspace layout:

```text
Mobile (< 1024px): the same KeywordSection/KeywordMap, full screen
  Map view: KeywordMap variant="mobile" (relic skin rescaled in the mobile
    block of kmap-relic.css; 4 diagonal neighbours, swipe = next set), with the
    same top-left controls and selection chips, Search CTA and Wayfinder
  Results view: ResultsSection/SearchResults with a sticky relic header
    (.mobile-results-header: Map, filters, sort, share, saved)
  The CTA searches and switches to Results ("View N games" once searched);
  the Results view is a history entry ({gamefinder:'results-view'}), so
  phone Back, the Map button or a right swipe return to the map.

Desktop:
  Left panel (50%): KeywordSection
    KeywordMap section: header (All categories, back, crumbs,
      "Wayfinder"), built-in KeywordSearch, then root map -> category map
      -> keyword maps, drawn in a map window: Only compatible and keyword
      search controls at top-left, selected-filter pills below them, New
      options / Exclude / Add controls around the centre node, and "Show N
      games" bottom-right
  Right panel (50%): ResultsSection/SearchResults
    Sticky results header with count, FilterBar, sort select
```

- Desktop always shows build and results panels side by side.
- Mobile shows one view at a time (`mobileView` in home.tsx); Search
  switches to Results. There is no mobile masthead, tab bar or bottom drawer.
- Desktop left panel is one `KeywordMap` section (`client/src/components/KeywordMap.tsx`)
  with the search built into its top controls (`search` prop, beside Only
  compatible) and the desktop Wayfinder behind a small "Wayfinder" header
  button (`spark` prop). The Wayfinder is an overlay:
  the map remains mounted, recedes visually, and restores its exact state when closed. Steps:
  root map (the 3 categories as nodes) -> category map (its
  subcategories as nodes, 8 per page desktop / 4 mobile, refresh pages; each
  subcategory/category has a stable negative node id from `keywordTaxonomy`
  so opening one glides it into the centre) -> subcategory map -> keyword
  maps. A labelled "All categories" button before Back returns to the root. All
  steps share one `.kmap-window`; selection pills sit below the top controls,
  while Search floats bottom-right and is passed to the layout as an obstacle.
  On desktop, category and
  subcategory nodes are cards (icon, name, taxonomy description wrapped to 3
  lines, keyword count; `cardOf` in KeywordMap sizes them for the layout), so
  they never read as addable keyword plates; mobile keeps compact squared nodes. There is no centre info
  overlay (removed 2026-10-07; the centre pill and hover counts carry that
  information). Include, Exclude, and New options are centre-node controls;
  KeywordSection passes the Search action through `actions`, which floats at
  the viewport's bottom-right. The
  scene is drawn 1:1 with no camera or zoom: the layout already fits and
  avoids overlays in viewport coordinates. In the
  map, clicking a node re-centres on it (explore, does not add); adding is
  explicit via the `+` badge in each pill or Include/Exclude for the centred
  keyword. Refresh brings only keywords not yet shown for the current centre
  (tracked by name, since IGDB has duplicate-name ids): the inner ring never
  repeats until the pool is used up ("Start over"), and the outer ring avoids
  the previous map. Pool order: curated for a subcategory centre,
  co-occurrence score for a keyword centre. If a keyword has no co-occurrence
  row, both rings fall back to its curated subcategory and the map labels the
  relationship "Related by category".
  `scripts/build-keyword-cooccurrence.mjs` builds the co-occurrence data from
  the same top + extended keyword lists rendered by the map, deduplicated by
  id; its checkpoint is reusable when either list changes.
  Keywords added elsewhere (search bar, card tags, URL) re-centre the map.
  Taxonomy helpers live in `client/src/lib/keywordTaxonomy.ts`; layout in
  `client/src/lib/keywordMap.ts` (radii were tuned against pill overlaps at
  the label max lengths there; re-check if you change either).
  Transitions: the map is one persistent SVG; nodes are keyed by keyword id
  and edges by an undirected id pair, each under its own `AnimatePresence`, so
  survivors move instead of remounting. `client/src/lib/keywordMapMotion.ts`
  (pure, tested by `npm test`) diffs the last committed scene against the new
  one and decides direction (forward/back/refresh/jump), entry origins, exit
  targets and reveal delays. Exit targets reach leaving nodes through
  `AnimatePresence custom={plan}` because their own props are stale.
  Layout: `keywordMap.ts` picks the graph (`selectKeywordGraph`), then
  `keywordMapLayout.ts` positions it in the measured viewport (1 unit = 1 CSS
  px): radial slots, survivors keep their angle relative to where the new
  centre was, then a deterministic collision pass on canvas-measured pill
  widths (`measureLabel.ts`). The scene component is `KeywordMapScene.tsx`;
  `useMapSwipe` handles the mobile swipe; `useMapHistory` makes every map step a history entry
  (`{gamefinder:'kmap', inst, depth}`) so browser Back retraces it.
  Mobile: the map is the Build view itself (one KeywordMap instance,
  `key={variant}` so it remounts across the breakpoint); 4 diagonal
  neighbours, swipe = next set, nodes keep a `+` badge (no hover).
  Graph data: the client never downloads `keyword_cooccurrence.json`. The
  server (`server/services/keywordGraph.ts`) loads it, ranks every list with
  `shared/keywordRelevance.ts` (Jaccard or NPMI association + curated-list
  editorial lift scaled by association + hub-penalising novelty; editorial
  pins/boosts/blocks in `shared/keywordEditorial.ts`), and serves slices at
  `GET /api/keyword-graph?ids=…&depth=1|2`. `client/src/lib/keywordGraphStore.ts`
  caches slices and idle-prefetches visible neighbours.
  Counts: `POST /api/games/count` (body = search body without paging) goes
  through `server/services/countCache.ts` (10-min TTL, in-flight dedupe, max 2
  concurrent IGDB calls), shared with the search route's total. Client:
  `lib/searchPayload.ts` builds the body for both search and count (one source
  of truth), `lib/searchCount.ts` caches previews by `shared/searchKey.ts`
  identity, so "search + X" counted on hover is instant after adding X.
  Results ↔ map: `lib/mapLink.ts` (card hover/expand lights its matched
  keywords gold on the map; map hover outlines cards via `data-kws`, toggled
  on the DOM). Funnel: `lib/funnel.ts` — `map_open`, `map_explore`,
  `map_keyword_toggle` (with `method`), and `search_source`/`map_keyword_count`
  attribution on `keyword_search` and `affiliate_outbound_click`.
  Polish (Phase 4): hovering a node draws flowing "energy" along its path from
  the centre; transitions emit a short spark burst; including a keyword flies
  a light dot to the search tray (`lib/lightPulse.ts`). The viewport carries a
  per-category texture + grain (`data-texture`, static CSS). Decorative motion
  pauses via `data-ambient="paused"` (`useAmbientPause`: tab hidden, offscreen,
  45 s idle). Discoveries (`shared/keywordDiscoveries.ts`): strong pairings few
  games share, curated keywords only, NPMI-preferred. Journeys
  (`lib/mapJourney.ts`): the map's own copy-link button was removed
  2026-10-09 (the search Share covers it); incoming `?map=` links are still taken
  on load by the visible desktop or mobile map. Editorial story cards:
  `lib/keywordStories.ts` (empty registry). The graph data is frozen per
  centre and the current scene is held while the next slice loads, so late
  slices never re-plan a running transition.
  Modes: "Explore" (free wandering) vs "Fits my search" (persisted per viewer
  in localStorage). Fits mode only shows keywords that would still return
  games if added to the current search, in every subcategory, with a count on
  each and "N fit" on the subcategory nodes. Data: `POST /api/games/facets`
  (`server/services/facetCache.ts`). A search of ≤2,000 games is enumerated
  once and faceted (exact, exclusions included, every keyword at once); a
  broader one returns exact multiquery counts (10 per IGDB request) for the
  probed keywords only, and unprobed keywords stay visible ("unknown").
  `server/services/igdbQuery.ts` holds the where-clause + exclusion helpers
  shared by counts and facets; `igdbLimiter.ts` is the one IGDB concurrency
  budget (2) for counts, facets and probes. Client: `lib/keywordFit.ts`;
  `selectKeywordGraph(…, { allow })` applies the filter to both rings.
- The Wayfinder is the only "Wayfinder" button view, on both breakpoints
  (wayfinder.css has a portrait layout: bearings in a row above and below
  the ring, sized with container-query units).
- `SelectedFilters variant="chips"` floats on the map on both breakpoints.
- Result sockets (SocketRack, slot rims, frame outsets) apply at every width;
  the grid uses `gap-7` so rims never overlap.

Primary state:
- Filter/search/result state lives in `FilterContext`
  (`client/src/context/FilterContext.tsx`).
- Saved game state lives in `SavedGamesContext`
  (`client/src/context/SavedGamesContext.tsx`) and persists to `localStorage`
  under `gamefinder_saved_games`.

## SEO Architecture

Server-rendered intent pages live at `/best/:slug` and `/games-like/:slug`, and
the static `/about` page describes the product. `/best` is an index that links
every guide (in `renderSitemap()`, linked from the homepage fallback and each
guide footer). All are crawlable HTML with no
React required. They are registered in `server/routes.ts` **before** the SPA
fallback so Express handles them directly.

Key files:
- `server/seoPages.ts` — exports the final `SEO_PAGES` / `SEO_PAGE_MAP` for
  `/best/*`, `LIKE_PAGE_MAP` for `/games-like/*`, and `ALL_SEO_PAGES` for
  shared cache and sitemap work. `SEO_PAGES` merges hand-written
  `MANUAL_SEO_PAGES` with generated entries from `server/generatedSeoPages.ts`.
- `server/generatedSeoPages.ts` — generated SEO page configs. Regenerate with
  `npm run seo:generate-pages`; do not hand-edit the generated file.
- `server/gamesLikePages.ts` — generated `/games-like/*` page configs.
  Regenerate with `npm run seo:generate-like-pages`; do not hand-edit the
  generated file.
- `server/seoRenderer.ts` — renders full HTML for both SEO page routes.
  `renderSeoPage(page, games?)` accepts an optional `CachedGame[]` and renders
  a single-column field guide. Its hero opens the finder with the guide's
  filters selected. Each result links to the full card via `/?game=<id>`
  and starts an editable similar-game search via `/?seed=<id>` using the
  same genre, theme and curated keyword selection as the modal. Both SEO
  cache paths store optional Steam app IDs, developer names and release years.
  The renderer uses the existing Kinguin offer snapshot for product links.
  Missing product IDs or offers fall back to labeled store searches. If the cache is
  unavailable, the page route fetches the same ranked games from IGDB and
  holds them in a deduplicated six-hour memory cache; the renderer only shows
  the actionable live-search fallback if both sources fail. The pages reuse
  the app's physical relic art through the cacheable `/seo-assets/*` static
  route. Shared markup (header, ash/ember layer, the layered Wayfinder
  "astrolabe") lives in `server/seoChrome.ts`; shared CSS in
  `server/seoStyles.ts`. Layout is full-bleed bands (hero, CTA band) over the
  SPA's tiled stone table and fixed room light, with content constrained by
  `.wrap` — no negative-margin breakouts. Ranked games sit in the app's stone
  sockets at rising rarity (#1 Unique full width, #2–3 Epic, #4–6 Rare,
  #7–10 Uncommon). Cards size by their own width (`@container card`): compact
  cards put the cover beside the header with the body full width; wider ones put
  the body beside the cover. Header: title, developer · year, a dim platform
  line, a gold score (the only gold). Body: a 1–2 sentence summary
  (`shortSummary`), one gold Search-plate CTA ("Find similar games", same
  `frame-cta.svg` plate as the hero), quiet Steam/Kinguin text links (Kinguin is
  `rel="sponsored nofollow"`; an affiliate note closes the ranked list), and a
  closed "Why it matches" `<details>` with Matches / Genre / Play tags. The
  face is plain dark; frame edges are thin and dimmed while the corners keep
  full size (two masked border-image layers). Genres, modes and platforms come
  from `CachedGame.genres`/`modes`/`platforms`, filled only after `npm run seo:refresh-cache`. Heroes are
  static (map field + divination table, no animated Wayfinder); the guide hero
  keeps only discreet filter text and one Search-plate CTA (`frame-cta.svg`,
  same as the app's Search button). Games-like heroes show the top three
  covers small, in thin rarity frames with rank diamonds. `/best` is an A–Z atlas
  of theme guides plus a framed shelf of games-like guides. `/about` maps the
  six features to the Wayfinder's six bearings (the only animated Wayfinder). The renderer also owns
  the matching fantasy 404 page and `/sitemap.xml`.
- `server/aboutRenderer.ts` — renders the static `/about` page, including its
  key facts and FAQ JSON-LD. It shares `server/seoStyles.ts` with the intent
  pages; `/about` is included by `renderSitemap()` but has no game-cache row.
- `server/db.ts` — Neon/Drizzle connection. Returns `null` if `DATABASE_URL`
  is unset; the SEO route then uses its bounded, six-hour in-memory IGDB
  fallback. It renders without game listings only if that fallback also fails.
- `server/scripts/refreshSeoCache.ts` — iterates all SEO pages, calls IGDB
  with each page's filters, upserts top 10 results into `seo_page_cache`. Run
  via `npm run seo:refresh-cache`. Exits 1 if any page fails; never overwrites a
  row with an empty game list.
- `server/scripts/checkSeoCache.ts` + `server/services/seoCacheHealth.ts` —
  read-only health check (`npm run seo:check-cache`): newest row >36h old, >5
  missing rows, >5 empty rows, or DB unreachable -> Telegram alert + exit 1.
  Reads only `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` from `~/secrets/shared.env` (not loaded into `process.env`). Cron
  Expected production schedule (after the 03:00 refresh): `20 3 * * * cd ~/projects/GameFinder && PATH=<node>:$PATH npm run seo:check-cache >> logs/seo-check.log 2>&1`.
- `server/scripts/refreshKinguinOffers.ts` + `server/services/kinguinFeed.ts` —
  stream the Kinguin affiliate feed into `kinguin_offers` (steam_id PK, price_eur, url).
- `shared/schema.ts` — includes `seo_page_cache` table (slug PK, games jsonb,
  updated_at) and `CachedGame` type.

CTA URLs use the existing app param format: `/?kw=cozy,farming&genre=13`.
Keywords use slugs (`toSlug(name)`); other filters use integer IDs.
`buildAppUrl()` in `seoPages.ts` builds these from a page's filter config.

Analytics: CTA clicks fire a `seo_open_app` GA event with `page_slug` and
`cta_placement` (`header`, `hero`, or `refine`) via an inline `gtag()` call in
the rendered HTML. Guide-page Steam links fire `seo_store_click`. Guide-page
Kinguin links fire `affiliate_outbound_click` with
`link_position: seo_guide`. Affiliate marketplace buttons in
`GameCard.tsx` fire `affiliate_outbound_click` with partner, game, and
primary/alternate-placement dimensions; this is the GA4 event to mark as a
key event for affiliate-click conversion reporting.

## API And Search Data Flow
- `POST /api/games/search`
  - Receives grouped include filters, `sort`, `page`, `excludeIds`,
    `excludeKeywords`, `excludeFilters`, `requireDeveloper`, and
    `requireRating`.
  - Returns `{ games, totalCount, countIsCapped, hasMore }` — not a bare
    array. `totalCount` is only populated on page 1 (run in parallel via
    `countGames()`); subsequent pages return `null` and the client reuses the
    cached total. `countIsCapped` is true when the result set exceeds 250.
    `hasMore` is `games.length >= 50`.
  - `excludeIds` is used to avoid duplicates and exclude the seed game.
  - Include filters become IGDB Apicalypse conditions.
  - `requireRating` adds `rating != null`.
  - `requireDeveloper` adds and post-validates named developer data.
  - `excludeKeywords` and `excludeFilters` are enforced by application
    post-filtering (see `docs/SYSTEM_INVARIANTS.md` — IGDB `!=` doesn't work
    for array exclusion).
  - Side effect: each search is also written through `storage.saveSearch()`,
    but `server/storage.ts` is currently in-process `MemStorage` only. Search
    history is volatile and is not yet wired into discovery-card/community
    features.
- `GET /api/games/suggest` — lightweight IGDB name autocomplete for the
  find-similar flow.
- `GET /api/games/:id/similar-seed` — returns genres, themes, and keywords for
  a seed game.
- `GET /api/games/:id/videos` — returns IGDB `game_videos` records for card
  embeds.
- `GET /api/games/:id` — single game detail endpoint.
- `GET /api/filters` — dynamic platform/genre/theme endpoint if needed.
- `GET /api/steam-price?appId=` — proxies Steam's app-details price response
  and keeps each result in the server's six-hour in-memory cache. `GameCard`
  requests it only when an official store URL yields a Steam app ID, then uses
  the result for its Free/discount status badges.
- `GET /api/kinguin-offer?appId=` — reads the refreshed `kinguin_offers`
  table from an in-memory snapshot of the whole table
  (`server/services/snapshotCache.ts`, 6h; the SEO routes read
  `seo_page_cache` the same way). `GameCard` requests it
  alongside the Steam price; a matching offer supplies the "from €X" product
  link, while a null offer leaves the ordinary Kinguin search link in place.
- `GET /api/hidden-gems` — serves the prebuilt `hidden_gems.json` pool used
  by the Wayfinder. `npm run gems:build` rebuilds that asset from IGDB; the
  client fetches it once per session and falls back to Cosmic Horror + Indie
  if it is unavailable.

## Include And Exclude Filters
New keyword selections default to include. Once selected, keyword pills
expose a small ban icon; clicking the ban icon marks that keyword as excluded,
while clicking the keyword pill itself removes it from the selection. Do not
use a separate remove/X icon for selected keyword pills.

How it works end-to-end:
- New keyword additions from curated pills, search suggestions, and game-card
  tags should use `mode: "include"`.
- Each `Filter` in `selectedFilters` can carry `mode: "include" | "exclude"`.
- On search, `searchableFilters` strips out exclude-mode filters so they do
  not become IGDB include conditions.
- Excluded keyword IDs are sent as `excludeKeywords: number[]` to
  `/api/games/search`.
- Excluded non-keyword filters are sent as
  `excludeFilters: Record<string, number[]>`.
- `igdbService.searchGames` post-filters returned results for excluded
  keyword, platform, genre, theme, game mode, and perspective values.

## Styling System

### Files
| File | Purpose |
|------|---------|
| `client/src/styles/tokens.css` | Single source of truth for design tokens (CSS custom properties). Imported first in `App.css`. |
| `client/src/App.css` | Main stylesheet: imports tokens, Tailwind directives, shadcn HSL vars, global component classes. |
| `client/src/styles/kmap-relic.css` | Keyword-map controls, panels, and Wayfinder overlay skin at both breakpoints. |
| `client/src/styles/results-relic.css` | Results-panel chrome, filters, sockets, and game-card frame treatments. |
| `client/src/styles/wayfinder.css` | Wayfinder chassis, destinations, animations, and portrait layout. |
| `client/src/styles/AnimatedBackground.css` | Styles for the animated canvas background only. |

### Two Token Layers
**`--c-*` CSS vars** (defined in `tokens.css`, also mapped to Tailwind
aliases):
- Surfaces: `--c-bg` `#030807`, `--c-surface` `#07110f`, `--c-surface-2`
  `#0b1815`
- Emerald accent: `--c-emerald` `#20e6a7`, `--c-emerald-soft` `#79ffd2`
- Gold accent: `--c-gold` `#f4b01b`, `--c-gold-deep` `#c47a00`
- Danger: `--c-danger` `#ff5f68`
- Text: `--c-text` `#f4f7f5`, `--c-muted` `#9caeaa`, `--c-dim` `#647570`
- Each color also has an `*-rgb` companion, for example `--c-emerald-rgb: 32,
  230, 167`. Use `rgba(var(--c-emerald-rgb), 0.2)` instead of Tailwind opacity
  modifiers when working with `--c-*` vars.

**shadcn/Radix HSL vars** (defined in `App.css` `@layer base`):
`--background`, `--foreground`, `--primary`, `--muted-foreground`, `--border`,
etc. Used as `hsl(var(--primary))` in Tailwind utilities. These drive shadcn
components and should not be repurposed.

### Fonts
Four families, defined once as tokens in `client/src/styles/tokens.css` and
loaded via Google Fonts in `client/index.html`. Reference the tokens
(`var(--font-*)` in CSS, `font-brand` / `font-display` / `font-ui` / `font-body` in Tailwind),
never a literal family name. Exceptions: canvas text (`CARD_DESC_FONT` in
`lib/keywordMap.ts`) and the SEO pages (`server/seoRenderer.ts`) name the
family directly, so update them when a token changes.
- **Castoro Titling** (400), `--font-brand`: engraved capitals for the
  GameFinder wordmark only, with a bright gilt fill (`.kmap-brand-title`).
  Caps-only face: fine to track, never use it for running text.
- **Grenze** (500-700), `--font-display`: roman capitals with a blackletter
  edge. Inscriptions, titles, tracked uppercase labels. Not for
  body copy.
- **Brygada 1918** (400-700, italic 400), `--font-ui`: labels, pills,
  controls, and keyword-map card text.
- **Familjen Grotesk** (400-700), `--font-body`: page default, prose, counts.

### Component Class Conventions
Reusable UI pieces are styled with plain CSS classes in `App.css` rather than
Tailwind component layers because they need multi-state cascade that inline
classes make unwieldy:
- `.filter-pill` - base keyword/filter pill. Modifiers: `.selected`,
  `.keyword-include`, `.keyword-exclude`, `.parent`, `.kid`,
  `.include-hover-mode`, `.exclude-hover-mode`
- `.selected-filter-pill` - pills in action bars. Modifiers: `.keyword`,
  `.keyword-exclude`
- `.desktop-action-button-*` - Search CTA states (both breakpoints)
- `.results-filter-trigger`, `.results-sticky-header`,
  `.mobile-results-header` - results panel chrome
- `.game-card-forge`, `.game-card-shell-rarity-*` - result-card material and
  rarity frames. Fresh searches advance a forge cycle in `SearchResults` so
  cards materialize once; rare/epic/unique tiers briefly cool from white-hot
  into blue/purple/orange. Each tier has a transparent nine-slice material
  asset under `assets/ui/game-card-frame-*.webp`: common slate/iron, uncommon
  serpentine/iron, rare blue granite/steel, epic obsidian/amethyst, and unique
  meteorite/blackened gold. Uncommon uses a separate top-center ornament and
  unique a bottom-center relic core so those sockets never stretch with the border. The small
  square rivets remain exclusive to panels inside a game card.
  Rarity thresholds come from `lib/discoveryCards.ts`; do not duplicate them.

Use Tailwind for layout, spacing, and one-off styles. Use the CSS classes
above for anything involving multiple interactive states.
