import { kinguinSearchUrl, withKinguinRef } from "../shared/storeLinks";
import { type SeoPage, type SeoFilter, buildAppUrl, seoPagePath, SEO_PAGES, ALL_SEO_PAGES } from "./seoPages";
import { SEO_BASE_CSS } from "./seoStyles";
import { SEO_FONTS_LINK, SEAL_RULE, SEARCH_ICON, ambientHtml, siteHeaderHtml } from "./seoChrome";
import type { CachedGame } from "../shared/schema.js";

const BASE_URL = "https://gamefinder-app.com";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function shortTitle(page: SeoPage): string {
  // Split on a spaced dash only, so "Souls-like" stays whole.
  return page.title.split(page.kind === "like" ? ":" : /\s-\s|:/)[0].trim();
}

function filterChipHtml(filter: SeoFilter): string {
  const kind = filter.category === "Keywords" ? "keyword" : "facet";
  const mode = filter.mode === "exclude" ? "exclude" : "include";
  const prefix = mode === "exclude" ? "Avoid" : filter.category === "Keywords" ? "Keyword" : filter.category;

  return `<li class="filter-chip filter-chip--${kind} filter-chip--${mode}" title="${escapeHtml(prefix)}">
    <span class="filter-chip__mark" aria-hidden="true"></span>
    <span><span class="visually-hidden">${escapeHtml(prefix)}: </span>${escapeHtml(filter.name)}</span>
  </li>`;
}

function waystoneHtml(page: SeoPage): string {
  const label = shortTitle(page)
    .replace(/\s*\(\d{4}\)/, "")
    .replace(/^Best\s+/, "")
    .replace(/\s+Games$/, "");

  return `<a href="${BASE_URL}${seoPagePath(page)}" class="waystone">
    <span>${escapeHtml(label)}</span><span aria-hidden="true">◆</span>
  </a>`;
}

/**
 * How much two pages' searches overlap. Keywords and themes are specific, so they
 * count fully; a shared genre alone ("Simulator") is too broad to justify a link.
 */
function overlapScore(a: SeoPage, b: SeoPage): number {
  const included = (p: SeoPage) => p.filters.filter((f) => f.mode !== "exclude");
  const bKeys = new Set(included(b).map((f) => `${f.category}:${f.id}`));
  let score = 0;
  for (const f of included(a)) {
    if (!bKeys.has(`${f.category}:${f.id}`)) continue;
    score += f.category === "Keywords" || f.category === "themes" ? 2 : 0.5;
  }
  return score;
}

/** Best-matching pages of one kind by filter overlap; ties break on slug so output is stable. */
function topByOverlap(page: SeoPage, pool: SeoPage[], limit: number, exclude: Set<SeoPage>): SeoPage[] {
  return pool
    .filter((candidate) => candidate !== page && !exclude.has(candidate))
    .map((candidate) => ({ candidate, score: overlapScore(page, candidate) }))
    .filter(({ score }) => score >= 2)
    .sort((x, y) => y.score - x.score || x.candidate.slug.localeCompare(y.candidate.slug))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

/**
 * "Nearby paths" for a page. /best/ guides keep their hand-picked links and gain a few
 * /games-like/ pages; /games-like/ pages have no hand-picked links, so they get sibling
 * games plus related guides. Without these, the /games-like/ pages had no inbound links
 * outside the guide index.
 */
function relatedPages(page: SeoPage, pool: SeoPage[]): SeoPage[] {
  const best = pool.filter((p) => p.kind !== "like");
  const like = pool.filter((p) => p.kind === "like");
  const picked = new Set<SeoPage>();
  const out: SeoPage[] = [];
  const add = (pages: SeoPage[]) => pages.forEach((p) => { if (!picked.has(p)) { picked.add(p); out.push(p); } });

  if (page.kind === "like") {
    add(topByOverlap(page, like, 3, picked));
    add(topByOverlap(page, best, 4, picked));
  } else {
    add(page.relatedSlugs.flatMap((slug) => best.filter((p) => p.slug === slug)));
    add(topByOverlap(page, like, 3, picked));
  }
  return out;
}

/** IGDB summaries read like encyclopedia intros: keep the first sentence or two, about two lines. */
function shortSummary(text: string, limit = 170): string {
  const sentences = text.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? [text];
  let out = "";
  for (const sentence of sentences) {
    const next = (out + " " + sentence.trim()).trim();
    if (out && next.length > limit) break;
    out = next;
  }
  if (out.length <= limit + 60) return out;
  return out.slice(0, limit).replace(/\s+\S*$/, "") + "…";
}

const SCORE_LABEL = (rating: number) => (rating >= 90 ? "Exceptional" : rating >= 80 ? "Great" : rating >= 70 ? "Good" : "Mixed");

function gameCardHtml(game: CachedGame, position: number, matched: SeoFilter[], offer?: { url: string; priceEur?: number }): string {
  const name = escapeHtml(game.name);
  const gameUrl = `/?game=${encodeURIComponent(String(game.id))}`;
  const coverImg = game.cover
    ? `<img class="game-cover" src="${escapeHtml(game.cover)}" alt="Cover art for ${name}" loading="lazy" width="96" height="128" />`
    : `<div class="game-cover game-cover--empty" aria-hidden="true"><span>GF</span></div>`;
  const score = game.rating != null
    ? `<div class="game-score" aria-label="Rated ${game.rating} out of 100 by IGDB players"><strong>${game.rating}</strong><span>${SCORE_LABEL(game.rating)}<br />IGDB rating</span></div>`
    : `<div class="game-score game-score--unrated"><span>Not yet<br />rated</span></div>`;
  const steam = game.steamId ? `https://store.steampowered.com/app/${game.steamId}/`
    : `https://store.steampowered.com/search/?term=${encodeURIComponent(game.name)}`;
  const kinguin = offer ? withKinguinRef(offer.url, "seo-guide") : kinguinSearchUrl(game.name, "seo-guide");
  const metadata = [game.developer, game.year].filter(Boolean).map(value => escapeHtml(String(value))).join(" · ");
  const platforms = game.platforms?.length ? `<p class="game-platforms">${game.platforms.map(escapeHtml).join(" · ")}</p>` : "";
  const fact = (label: string, values: string[], extra = "") =>
    values.length ? `<div class="game-fact${extra}"><dt>${label}</dt><dd>${values.map(value => `<span>${escapeHtml(value)}</span>`).join("")}</dd></div>` : "";
  // A genre already shown under Matches would only repeat it.
  const matchedNames = new Set(matched.map(filter => filter.name.toLowerCase()));
  const facts = [
    fact("Matches", matched.map(filter => filter.name), " game-fact--match"),
    fact("Genre", (game.genres ?? []).filter(value => !matchedNames.has(value.toLowerCase()))),
    fact("Play", game.modes ?? []),
  ].join("");

  // Each socket shows a different patch of the stone floor.
  const floor = `--fx:${-((position * 293) % 1024)}px;--fy:${-((position * 571) % 1024)}px;`;

  return `<article class="game-card" id="rank-${position}" style="${floor}" itemscope itemtype="https://schema.org/VideoGame">
    <div class="game-card__face">
      <div class="game-rank" aria-label="Rank ${position}"><span aria-hidden="true">#</span><strong>${position}</strong></div>
      ${coverImg}
      <header class="game-head">
        <div class="game-heading">
          <h3 itemprop="name"><a href="${gameUrl}" data-seo-cta="game-card" data-seo-game="${game.id}">${name}</a></h3>
          ${metadata ? `<p class="game-meta">${metadata}</p>` : ""}
          ${platforms}
        </div>
        ${score}
      </header>
      <div class="game-body">
        ${game.summary ? `<p class="game-summary">${escapeHtml(shortSummary(game.summary))}</p>` : ""}
        <div class="game-actions">
          <a href="/?seed=${game.id}" class="search-plate search-plate--card" data-seo-cta="similar" data-seo-game="${game.id}" aria-label="Find games like ${name}">${SEARCH_ICON}<span>Find similar games</span></a>
          <span class="game-stores">
            <a href="${escapeHtml(steam)}" class="store-link" target="_blank" rel="noopener" data-seo-store="Steam" data-seo-game="${game.id}">${game.steamId ? "Steam" : "Search Steam"} <span aria-hidden="true">↗</span></a>
            <a href="${escapeHtml(kinguin)}" class="store-link" target="_blank" rel="sponsored nofollow noopener" data-seo-store="Kinguin" data-seo-game="${game.id}" data-affiliate-game="${name}" data-link-kind="${offer ? "product" : "search"}"${offer?.priceEur != null ? ` data-offer-price="${offer.priceEur}"` : ""}>${offer ? "Kinguin offer" : "Search Kinguin"} <span aria-hidden="true">↗</span></a>
          </span>
        </div>
        ${facts ? `<details class="game-details">
          <summary>Why it matches</summary>
          <dl class="game-facts">${facts}</dl>
        </details>` : ""}
      </div>
      <span class="game-card__frame" aria-hidden="true"></span>
      <span class="game-card__corners" aria-hidden="true"></span>
    </div>
    <span class="game-card__ornament" aria-hidden="true"></span>
  </article>`;
}

function buildJsonLd(page: SeoPage, games?: CachedGame[]): string {
  const collectionPage: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.title,
    description: page.description,
    url: `${BASE_URL}${seoPagePath(page)}`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
        { "@type": "ListItem", position: 2, name: shortTitle(page), item: `${BASE_URL}${seoPagePath(page)}` },
      ],
    },
  };

  if (games && games.length > 0) {
    collectionPage.mainEntity = {
      "@type": "ItemList",
      numberOfItems: games.length,
      itemListElement: games.map((game, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "VideoGame",
          name: game.name,
          ...(game.cover ? { image: game.cover } : {}),
        },
      })),
    };
  }

  const webApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "GameFinder",
    url: BASE_URL,
    description: "Taste-first game discovery curated by mood, mechanics, setting, style, and precise keyword combinations.",
    applicationCategory: "GameApplication",
    operatingSystem: "All",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return `<script type="application/ld+json">${safeJsonLd(collectionPage)}</script>\n<script type="application/ld+json">${safeJsonLd(webApp)}</script>`;
}

export function renderSeoPage(
  page: SeoPage,
  games?: CachedGame[],
  offers?: ReadonlyMap<string, { url: string; priceEur?: number }>,
  pool: SeoPage[] = ALL_SEO_PAGES,
): string {
  const appUrl = buildAppUrl(page.filters);
  const canonicalUrl = `${BASE_URL}${seoPagePath(page)}`;
  const filterChips = page.filters.map(filterChipHtml).join("\n");
  const relatedLinks = relatedPages(page, pool).map(waystoneHtml).join("\n");
  const jsonLd = buildJsonLd(page, games);
  const hasGames = Boolean(games?.length);
  const matchedFilters = page.filters.filter(filter => filter.mode !== "exclude");
  const gameListHtml = hasGames
    ? `<section class="games-section wrap" id="top-picks" aria-labelledby="games-heading">
        <div class="rule-heading">
          <div>
            <h2 id="games-heading">Top ${games!.length} ${games!.length === 1 ? "match" : "matches"}</h2>
            <p>Ranked by IGDB player rating</p>
          </div>
        </div>
        <div class="games-grid">
          ${games!.map((game, index) => gameCardHtml(game, index + 1, matchedFilters, game.steamId ? offers?.get(game.steamId) : undefined)).join("\n")}
        </div>
        <p class="affiliate-note">Kinguin links are affiliate links: GameFinder may earn a commission, at no extra cost to you. Kinguin keys come from third-party sellers, so check the activation region before you buy.</p>
      </section>`
    : `<section class="empty-state wrap" aria-labelledby="live-results-heading">
        <span class="empty-state__sigil" aria-hidden="true"></span>
        <div>
          <p class="eyebrow">Fresh results await</p>
          <h2 id="live-results-heading">Open this search in GameFinder</h2>
          <p>The full finder applies this exact recipe and lets you add, remove, or avoid keywords.</p>
          <ul class="filter-list filter-list--results" aria-label="Filters used for this search">
            ${filterChips}
          </ul>
        </div>
      </section>`;
  const featuredCovers = page.kind === "like" ? (games ?? []).filter(game => game.cover).slice(0, 3) : [];
  const titleEsc = escapeHtml(page.title);
  const descEsc = escapeHtml(page.description);
  const introEsc = escapeHtml(page.intro);
  const appUrlEsc = escapeHtml(appUrl);
  const analyticsSlug = JSON.stringify(page.slug).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#030807" />
  <title>${titleEsc}</title>
  <link rel="canonical" href="${canonicalUrl}" />
  <meta name="description" content="${descEsc}" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="GameFinder" />
  <meta property="og:title" content="${titleEsc}" />
  <meta property="og:description" content="${descEsc}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${BASE_URL}/og-image.jpg" />
  <meta property="og:image:alt" content="GameFinder Wayfinder emblem with the message: Find games by what you actually enjoy" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="en_US" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${titleEsc}" />
  <meta name="twitter:description" content="${descEsc}" />
  <meta name="twitter:image" content="${BASE_URL}/og-image.jpg" />
  <meta name="twitter:image:alt" content="GameFinder Wayfinder emblem with the message: Find games by what you actually enjoy" />

  <link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />
  ${SEO_FONTS_LINK}

  ${jsonLd}

  <style>
${SEO_BASE_CSS}
  </style>

  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-P9PX4F6K2Y');
    window.addEventListener('load', function() {
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=G-P9PX4F6K2Y';
      document.head.appendChild(script);
      document.querySelectorAll('[data-seo-cta], [data-seo-store]').forEach(function(link) {
        link.addEventListener('click', function() {
          var store = link.getAttribute('data-seo-store');
          var affiliateGame = link.getAttribute('data-affiliate-game');
          if (affiliateGame !== null) {
            // Same event and parameters as the app's GameCard, so all revenue clicks share one report.
            var price = link.getAttribute('data-offer-price');
            gtag('event', 'affiliate_outbound_click', {
              affiliate_partner: store,
              game_id: Number(link.getAttribute('data-seo-game')),
              game_name: affiliateGame,
              link_position: 'seo_guide',
              link_kind: link.getAttribute('data-link-kind'),
              offer_price_eur: price ? Number(price) : undefined,
              page_slug: ${analyticsSlug}
            });
            return;
          }
          gtag('event', store ? 'seo_store_click' : 'seo_open_app', {
            store: store || undefined,
            page_slug: ${analyticsSlug},
            cta_placement: link.getAttribute('data-seo-cta'),
            game_id: link.getAttribute('data-seo-game') || undefined
          });
        });
      });
    });
  </script>
</head>
<body>
  ${ambientHtml()}
  ${siteHeaderHtml(BASE_URL, appUrlEsc, ' data-seo-cta="header"')}

  <main>
    <section class="hero guide-hero">
      <div class="wrap">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="${BASE_URL}/">GameFinder</a>
          <span class="breadcrumb__divider" aria-hidden="true">◆</span>
          <a href="${BASE_URL}/best">Guides</a>
          <span class="breadcrumb__divider" aria-hidden="true">◆</span>
          <span>${escapeHtml(shortTitle(page))}</span>
        </nav>
      </div>
      <div class="wrap hero__grid">
        <div class="hero__copy">
          <p class="eyebrow">A GameFinder field guide</p>
          <h1>${titleEsc}</h1>
          <p class="intro">${introEsc}</p>
          <div class="search-recipe">
            <ul class="filter-list" aria-label="Current search filters">${filterChips}</ul>
            <a class="search-plate" href="${appUrlEsc}" data-seo-cta="hero">${SEARCH_ICON}<span>Refine these filters</span></a>
          </div>
        </div>
        ${featuredCovers.length ? `<div class="hero__stage">
          <nav class="cover-fan" aria-label="Featured ranked games">
            ${featuredCovers.map((game, index) => `<a class="cover-tile cover-tile--${index === 0 ? "unique" : "epic"}" href="#rank-${games!.indexOf(game) + 1}" aria-label="View ${escapeHtml(game.name)}"><img src="${escapeHtml(game.cover!)}" alt="" width="144" height="192" /><span class="cover-tile__rank" data-rank="${games!.indexOf(game) + 1}" aria-hidden="true"></span></a>`).join("")}
          </nav>
          <p class="cover-fan__caption">Top ${featuredCovers.length} matches</p>
        </div>` : ""}
      </div>
      ${SEAL_RULE}
    </section>

    ${gameListHtml}

    <div class="wrap crossroads">
      <section aria-labelledby="related-heading">
        <p class="eyebrow">Continue exploring</p>
        <h2 id="related-heading">Nearby paths</h2>
        <p class="related-intro">Broaden the idea, change the mood, or follow a neighboring mechanic.</p>
        <div class="related-links" aria-label="Related game searches">
          ${relatedLinks}
        </div>
      </section>

      <aside class="method-card" aria-labelledby="method-heading">
        <p class="eyebrow">How this list works</p>
        <h2 id="method-heading">Focused, not generic</h2>
        <p class="method-copy">This is a starting point for a precise search—not a permanent editorial ranking.</p>
        <ol class="method-list">
          <li>Games match every included filter shown above.</li>
          <li>The shortlist is ordered by IGDB player rating.</li>
          <li>GameFinder lets you refine, exclude, and explore the full result set.</li>
        </ol>
      </aside>
    </div>

    <section class="cta-band" aria-labelledby="cta-heading">
      <div class="wrap">
        <div class="cta-band__medallion" aria-hidden="true"></div>
        <p class="eyebrow" style="justify-content:center">Make the search yours</p>
        <h2 id="cta-heading">Close, but not quite?</h2>
        <p>Add another mechanic, setting, mood, platform, or exclusion. The best discoveries usually live in the combination.</p>
        <a href="${appUrlEsc}" class="cta-button" data-seo-cta="refine">
          <span>Refine this search</span><span class="cta-button__arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap">
      Kinguin links may earn GameFinder a commission. Game data and ratings are sourced from IGDB. Rankings can change as ratings and the catalog evolve.<br />
      <a href="${BASE_URL}/">GameFinder</a> searches by the details that matter: mechanics, setting, mood, and style. <a href="${BASE_URL}/best">All guides</a> · <a href="${BASE_URL}/about">About</a>
    </div>
  </footer>
</body>
</html>`;
}

export function renderNotFoundPage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#030807" />
  <title>Page Not Found - GameFinder</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Brygada+1918:wght@600;700&family=Familjen+Grotesk:wght@400;600&family=Grenze:wght@600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body { display: grid; min-height: 100vh; place-items: center; margin: 0; background: radial-gradient(circle at 50% 20%, rgba(32,230,167,.1), transparent 26rem), #030807; color: #f4f7f5; font-family: 'Familjen Grotesk', sans-serif; padding: 24px; text-align: center; }
    .panel { max-width: 540px; border: 1px solid rgba(168,128,63,.42); background: linear-gradient(145deg, rgba(12,24,21,.97), rgba(5,12,10,.98)); padding: clamp(36px, 8vw, 64px); box-shadow: 0 24px 70px rgba(0,0,0,.44); }
    .sigil { color: #f4b01b; font-size: 30px; }
    h1 { margin: 12px 0; font-family: Grenze, Georgia, serif; font-size: clamp(34px, 8vw, 48px); font-weight: 600; }
    p { margin: 0 0 28px; color: #9caeaa; line-height: 1.6; }
    a { display: inline-flex; min-height: 46px; align-items: center; border: 1px solid rgba(121,255,210,.7); border-radius: 2px; background: linear-gradient(180deg, #2cf0b1, #16bd88); color: #020706; padding: 0 20px; font-family: 'Brygada 1918', Georgia, serif; font-weight: 700; text-decoration: none; }
  </style>
</head>
<body>
  <main class="panel">
    <div class="sigil" aria-hidden="true">✦</div>
    <h1>The path ends here</h1>
    <p>This field guide does not exist. Return to GameFinder and chart a new search.</p>
    <a href="/">← Back to GameFinder</a>
  </main>
</body>
</html>`;
}

function guideLabel(page: SeoPage): string {
  return shortTitle(page).replace(/\s*\(\d{4}\)/, "").replace(/^(Best|Games Like)\s+/, "").replace(/\s+Games$/, "");
}

function sortedGuides(pages: SeoPage[]): { path: string; label: string }[] {
  return pages
    .map((page) => ({ path: seoPagePath(page), label: guideLabel(page) }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Theme guides grouped under illuminated initials, like an atlas index. */
function atlasHtml(pages: SeoPage[]): { nav: string; body: string } {
  const groups = new Map<string, { path: string; label: string }[]>();
  for (const guide of sortedGuides(pages)) {
    const first = guide.label.charAt(0).toUpperCase();
    const key = /[A-Z]/.test(first) ? first : "#";
    groups.set(key, [...(groups.get(key) ?? []), guide]);
  }
  const keys = Array.from(groups.keys());
  const anchor = (key: string) => (key === "#" ? "atlas-num" : `atlas-${key.toLowerCase()}`);
  const nav = keys.map((key) => `<a href="#${anchor(key)}">${key}</a>`).join("");
  const body = keys
    .map((key) => `<section class="atlas-group" id="${anchor(key)}" aria-label="${key === "#" ? "Numbers" : key}">
        <h3 class="atlas-initial" aria-hidden="true">${key}</h3>
        <ul>${groups.get(key)!.map(({ path, label }) => `<li><a href="${BASE_URL}${path}"><span>${escapeHtml(label)}</span></a></li>`).join("")}</ul>
      </section>`)
    .join("\n      ");
  return { nav, body };
}

const GUIDE_INDEX_CSS = `
    .index-stats { display: flex; flex-wrap: wrap; gap: 14px; margin: 28px 0 0; padding: 0; list-style: none; }
    .index-stats li { display: grid; min-width: 150px; padding: 14px 20px 12px; border: 1px solid #5e4f35; background: linear-gradient(160deg, rgba(20,22,19,.8), rgba(8,10,9,.92)), url('/seo-assets/archive-tablet-iron.webp') center / 320px; box-shadow: inset 0 1px rgba(255,244,204,.08), 0 10px 20px rgba(0,0,0,.45); }
    .index-stats strong { color: #f2dca6; font: 600 38px/1 var(--display); }
    .index-stats span { margin-top: 4px; color: var(--dim); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
    .catalog { padding-block: clamp(56px, 7vw, 96px) 0; scroll-margin-top: 70px; }
    .atlas-nav { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 0 0 40px; padding: 12px 0; background: linear-gradient(rgba(6,9,8,.94), rgba(6,9,8,.86)); border-block: 1px solid rgba(168,128,63,.3); backdrop-filter: blur(6px); }
    .atlas-nav a { --cut: 7px; display: grid; width: 38px; height: 34px; place-items: center; background: linear-gradient(180deg,#1b201c,#0b0f0d); clip-path: polygon(var(--cut) 0, calc(100% - var(--cut)) 0, 100% 50%, calc(100% - var(--cut)) 100%, var(--cut) 100%, 0 50%); color: #d6b878; font: 15px var(--title); text-decoration: none; }
    .atlas-nav a:hover, .atlas-nav a:focus-visible { background: linear-gradient(180deg,#2b4a3b,#12221a); color: var(--emerald-soft); }
    .atlas { columns: 4 250px; column-gap: clamp(28px, 4vw, 64px); column-rule: 1px solid rgba(119,97,58,.35); }
    .atlas-group { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 14px; break-inside: avoid; margin-bottom: 30px; scroll-margin-top: 80px; }
    .atlas-initial { margin: 0; background: linear-gradient(180deg, #6b4f22 0%, #b48a45 30%, #f0cf8a 62%, #fff0c4 82%, #c99a52 100%); color: transparent; font: 58px/1 var(--title); text-align: center; -webkit-background-clip: text; background-clip: text; filter: drop-shadow(0 2px 0 #000) drop-shadow(0 0 14px rgba(240,196,110,.12)); }
    .atlas-group ul { margin: 4px 0 0; padding: 0; list-style: none; }
    .atlas-group a { display: block; padding: 5px 0; color: #d9cfb5; font: 600 15px/1.35 var(--ui); text-decoration: none; transition: color .15s ease, transform .15s ease; }
    .atlas-group a:hover, .atlas-group a:focus-visible { color: var(--emerald-soft); transform: translateX(4px); }
    .shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 22px; margin: 0; padding: 0; list-style: none; }
    .shelf a { position: relative; isolation: isolate; display: flex; min-height: 104px; flex-direction: column; justify-content: center; padding: 20px 24px; color: #f0e3c3; text-decoration: none; transition: transform .18s ease, filter .18s ease; }
    .shelf a::before { position: absolute; inset: 0; z-index: -1; background: linear-gradient(115deg, rgba(5,9,8,.86), rgba(9,12,11,.62)), url('/seo-assets/archive-tablet-slate.webp') var(--sx, 50%) var(--sy, 50%) / 900px auto no-repeat, #121614; content: ''; }
    .shelf a::after { position: absolute; inset: 0; border: 23px solid transparent; border-image: url('/seo-assets/game-card-frame-uncommon.webp') 128 / 23px / 3px stretch; content: ''; pointer-events: none; }
    .shelf a:hover, .shelf a:focus-visible { filter: brightness(1.15); transform: translateY(-2px); }
    .shelf small { color: #7fd8b4; font: 700 10px var(--ui); letter-spacing: .18em; text-transform: uppercase; }
    .shelf span { margin-top: 4px; font: 600 24px/1.1 var(--display); text-shadow: 0 1px 2px #000; }
    @media (max-width: 560px) {
      .atlas-nav { flex-wrap: nowrap; justify-content: flex-start; gap: 4px; overflow-x: auto; scrollbar-width: none; }
      .atlas-nav a { width: 32px; height: 30px; flex: none; font-size: 13px; }
      .atlas { columns: 2; column-gap: 20px; }
      .atlas-group { grid-template-columns: minmax(0, 1fr); gap: 0; margin-bottom: 22px; }
      .atlas-initial { font-size: 38px; text-align: left; }
      .atlas-group a { font-size: 14px; }
    }
`;

/** /best: one crawlable page that links to every guide, so none depends on the sitemap alone. */
export function renderGuideIndexPage(): string {
  const title = "All Game Guides - GameFinder";
  const description = "Every GameFinder guide: best games by mechanic, setting and mood, and games like the ones you already love.";
  const best = ALL_SEO_PAGES.filter((page) => page.kind !== "like");
  const like = ALL_SEO_PAGES.filter((page) => page.kind === "like");
  const atlas = atlasHtml(best);
  const shelf = sortedGuides(like)
    .map(({ path, label }, i) => `<li><a href="${BASE_URL}${path}" style="--sx:${(i * 37) % 100}%;--sy:${(i * 61) % 100}%"><small>Games like</small><span>${escapeHtml(label)}</span></a></li>`)
    .join("\n        ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#030807" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${BASE_URL}/best" />
  <link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />
  ${SEO_FONTS_LINK}
  <style>
${SEO_BASE_CSS}
${GUIDE_INDEX_CSS}
  </style>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-P9PX4F6K2Y"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-P9PX4F6K2Y');
  </script>
</head>
<body>
  ${ambientHtml()}
  ${siteHeaderHtml(BASE_URL, `${BASE_URL}/`)}

  <main>
    <section class="hero index-hero">
      <div class="wrap hero__grid">
        <div class="hero__copy">
          <p class="eyebrow">GameFinder field guides</p>
          <h1>All game guides</h1>
          <p class="intro">Explore a setting, a mechanic, or a game you already love. Every guide opens into a search you can shape.</p>
          <nav class="hero-actions" aria-label="Guide collections"><a class="cta-button" href="#best-games">Browse by theme</a><a class="jump-link" href="#games-like">Browse by game ↓</a></nav>
          <ul class="index-stats" aria-label="Guide counts">
            <li><strong>${best.length}</strong><span>Theme guides</span></li>
            <li><strong>${like.length}</strong><span>Games-like guides</span></li>
          </ul>
        </div>
      </div>
      ${SEAL_RULE}
    </section>

    <section class="catalog wrap" id="best-games" aria-labelledby="best-games-heading">
      <div class="rule-heading"><div><h2 id="best-games-heading">Best games by theme</h2><p>Mechanics, settings and moods, A to Z</p></div></div>
      <nav class="atlas-nav" aria-label="Jump to letter">${atlas.nav}</nav>
      <nav class="atlas" aria-label="Best games guides">
      ${atlas.body}
      </nav>
    </section>

    <section class="catalog wrap" id="games-like" aria-labelledby="games-like-heading">
      <div class="rule-heading"><div><h2 id="games-like-heading">Games like</h2><p>Start from a game you already love</p></div></div>
      <nav aria-label="Games like guides">
        <ul class="shelf">
        ${shelf}
        </ul>
      </nav>
    </section>

    <section class="cta-band" aria-labelledby="cta-heading">
      <div class="wrap">
        <div class="cta-band__medallion" aria-hidden="true"></div>
        <h2 id="cta-heading">Not on the map yet?</h2>
        <p>Combine any keywords, genres and platforms in the finder. Guides are only the charted roads.</p>
        <a href="${BASE_URL}/" class="cta-button"><span>Open GameFinder</span><span class="cta-button__arrow" aria-hidden="true">→</span></a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap"><a href="${BASE_URL}/">GameFinder</a> · <a href="${BASE_URL}/about">About</a></div>
  </footer>
</body>
</html>`;
}

export function renderSitemap(): string {
  const now = new Date().toISOString().split("T")[0];
  const urls = [
    `  <url>\n    <loc>${BASE_URL}/</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    `  <url>\n    <loc>${BASE_URL}/about</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`,
    `  <url>\n    <loc>${BASE_URL}/best</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
    ...ALL_SEO_PAGES.map(
      (page) =>
        `  <url>\n    <loc>${BASE_URL}${seoPagePath(page)}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
}
