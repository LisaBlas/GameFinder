import { ALL_SEO_PAGES } from "./seoPages";
import { SEO_BASE_CSS } from "./seoStyles";
import { SEO_FONTS_LINK, SEAL_RULE, ambientHtml, astrolabeHtml, siteHeaderHtml } from "./seoChrome";

const BASE_URL = "https://gamefinder-app.com";
const ABOUT_URL = `${BASE_URL}/about`;
const REPO_URL = "https://github.com/LisaBlas/GameFinder";
const TITLE = "About GameFinder - Free Game Discovery by Mood, Mechanics and Setting";
const DESCRIPTION =
  "GameFinder is a free web app that finds video games by vibe. Combine curated keywords like cozy, souls-like or memory loss with genre and platform filters. Data from IGDB.";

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

interface Faq {
  q: string;
  a: string;
}

// Plain-text answers: the same strings feed the visible FAQ and the FAQPage JSON-LD,
// so the page and its structured data cannot drift apart.
const FAQS: Faq[] = [
  {
    q: "What is GameFinder?",
    a: "GameFinder is a free web app that finds video games by the feel you want, such as cozy farming, souls-like or memory loss horror, instead of by genre alone. You pick curated keywords and filters, and it returns matching games with covers, ratings, trailers and store links.",
  },
  {
    q: "Is GameFinder free? Do I need an account?",
    a: "GameFinder is free to use and has no accounts or sign-ups. Games you save are stored in your own browser, on your own device.",
  },
  {
    q: "Where does the game data come from?",
    a: "Game data and player ratings come from IGDB, a public video game database. GameFinder adds its own curated keyword layer and search logic on top.",
  },
  {
    q: "How is GameFinder different from a normal game list or a store search?",
    a: "Store search and genre lists answer 'what exists'. GameFinder answers 'what feels like this'. It matches games on several chosen keywords at once, can exclude things you want to avoid, and shows why each game matched.",
  },
  {
    q: "How does GameFinder make money?",
    a: "Game cards link to official stores and to partner marketplaces. Some partner links are affiliate links, so GameFinder may earn a commission on a purchase. This does not change the price you pay and does not change which games are matched.",
  },
  {
    q: "Which platforms does GameFinder cover?",
    a: "You can filter by PC, PlayStation, Xbox, Nintendo, mobile, VR, arcade, Sega, cloud gaming and indie hardware. GameFinder itself runs in any modern web browser on desktop or mobile.",
  },
  {
    q: "Can I get a game recommendation without picking keywords?",
    a: "Yes. Search for a game you like and GameFinder builds a starting search from its keywords, genre and theme. The Wayfinder also draws a destination for you, such as a popular, random or hidden keyword combination.",
  },
];

const SERVICES: { title: string; body: string }[] = [
  {
    title: "Keyword search",
    body: "Build a search from more than 5,000 searchable keywords covering mechanics, setting, mood and style. Add keywords to include them, or avoid them to remove games that do not fit.",
  },
  {
    title: "Keyword map",
    body: "Explore keywords as a connected map. Click a node to recenter on it, then add or avoid it. Exploring never changes your search by itself.",
  },
  {
    title: "Wayfinder",
    body: "Stuck for ideas? Draw a destination from popular, curated, random or hidden keyword combinations, and open it as a live search.",
  },
  {
    title: "Find similar games",
    body: "Start from a game you already love. GameFinder reads its keywords, genre and theme and turns them into a search.",
  },
  {
    title: "Game cards",
    body: "Each result shows rating, trailer, synopsis, platforms and the reason it matched. Official store links come first, with partner marketplaces after.",
  },
  {
    title: "Curated guides",
    body: `${ALL_SEO_PAGES.length} written guides, such as best cozy games or games like a favourite title. Each is a plain web page that opens as a full search.`,
  },
];

const DIFFERENTIATORS: { title: string; body: string }[] = [
  {
    title: "Vibe first, not genre first",
    body: "Genres are broad. Keywords such as a mechanic, a mood or a setting find games a genre list hides.",
  },
  {
    title: "Curated, not a database dump",
    body: "Keywords are chosen and ordered by hand. The order and meaning are editorial decisions, not an automatic sort.",
  },
  {
    title: "Combinations, not single tags",
    body: "The best finds sit where several keywords meet. A narrow combination often shows only a few games, which suits niche taste.",
  },
  {
    title: "It shows why a game matched",
    body: "Expanded cards list the exact filters each game satisfied, so a result never feels random.",
  },
  {
    title: "Honest links",
    body: "Official stores come first. Partner links are marked by position and do not change the match list.",
  },
];

const AUDIENCES: { title: string; body: string }[] = [
  {
    title: "Players with specific taste",
    body: "People who know the feeling they want, such as a calm crafting loop or a bleak mystery, but not the title.",
  },
  {
    title: "Players who finished a favourite",
    body: "People who ask 'what do I play after this?' and want more of the same feel.",
  },
  {
    title: "Niche and indie fans",
    body: "People who already know the big hits and want less obvious games.",
  },
  {
    title: "Gift buyers and parents",
    body: "People who choose a game for someone else and can describe the person better than the game.",
  },
];

const PROCESS: string[] = [
  "You choose keywords and filters. Keywords describe the feel. Filters set genre, theme, platform, mode and perspective.",
  "GameFinder sends the search to IGDB and keeps only games that match every included keyword and none of the avoided ones.",
  "Results come back as cards with player rating, trailer and the reasons each game matched.",
  "Curated guide pages are refreshed from the same data, so a guide is a saved search and not a fixed opinion.",
];

const KEY_FACTS: [string, string][] = [
  ["Name", "GameFinder"],
  ["Type", "Web application for video game discovery and recommendation"],
  ["Website", BASE_URL],
  ["Price", "Free"],
  ["Account required", "No"],
  ["Core idea", "Search for games by mood, mechanics, setting and style using curated keywords"],
  ["Search inputs", "Keywords (include and avoid), genre, theme, platform, game mode, player perspective"],
  ["Searchable keywords", "More than 5,000"],
  ["Platform filters", "PC, PlayStation, Xbox, Nintendo, mobile, VR, arcade, Sega, cloud gaming, indie hardware"],
  ["Game data source", "IGDB"],
  ["Rating source", "IGDB player ratings"],
  ["Result content", "Cover, rating, trailer, synopsis, platforms, genres, themes, match reasons, store links"],
  ["Written guides", `${ALL_SEO_PAGES.length} server-rendered pages under /best/ and /games-like/`],
  ["Revenue model", "Affiliate commissions from partner marketplaces"],
  ["Saved data", "Saved games stay in the visitor's own browser"],
  ["Language", "English"],
  ["Source code", REPO_URL],
];

function cardsHtml(items: { title: string; body: string }[], className: string, extra?: (index: number) => string): string {
  return items
    .map(
      (item, index) => `<li class="${className}${extra ? ` ${extra(index)}` : ""}">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.body)}</p>
        </li>`
    )
    .join("\n        ");
}

const AUDIENCE_TIERS = ["uncommon", "rare", "epic", "unique"];

function buildJsonLd(): string {
  const app = {
    "@type": "WebApplication",
    "@id": `${BASE_URL}/#app`,
    name: "GameFinder",
    url: BASE_URL,
    description: DESCRIPTION,
    applicationCategory: "GameApplication",
    operatingSystem: "All",
    browserRequirements: "Requires a modern web browser",
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    sameAs: [REPO_URL],
  };
  const aboutPage = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: TITLE,
    url: ABOUT_URL,
    description: DESCRIPTION,
    mainEntity: app,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
        { "@type": "ListItem", position: 2, name: "About", item: ABOUT_URL },
      ],
    },
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  return `<script type="application/ld+json">${safeJsonLd(aboutPage)}</script>\n<script type="application/ld+json">${safeJsonLd(faqPage)}</script>`;
}

const ABOUT_CSS = `
    .about-nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 0; padding: 22px 0; list-style: none; }
    .about-nav a { --cut: 9px; position: relative; isolation: isolate; display: inline-flex; min-height: 38px; align-items: center; padding: 0 18px; background: linear-gradient(160deg,#8f7a52,#4a3d26 50%,#a68b57); clip-path: polygon(var(--cut) 0, calc(100% - var(--cut)) 0, 100% 50%, calc(100% - var(--cut)) 100%, var(--cut) 100%, 0 50%); color: #e0d2b0; font: 600 14px var(--ui); text-decoration: none; }
    .about-nav a::before { position: absolute; inset: 1.5px; z-index: -1; background: linear-gradient(180deg,#191e1b,#090d0b); clip-path: inherit; content: ''; }
    .about-nav a:hover, .about-nav a:focus-visible { color: var(--emerald-soft); }
    .about-section { padding-block: clamp(56px, 7vw, 104px) 0; scroll-margin-top: 20px; }
    .about-grid { margin: 0; padding: 0; list-style: none; }
    .about-card h3 { margin: 0 0 8px; color: #efdcae; font: 600 25px/1.1 var(--display); text-shadow: 0 1px 2px #000; }
    .about-card p { margin: 0; color: #cfd2c6; font: 16px/1.6 var(--ui); }

    /* Services: the six features are the Wayfinder's six bearings. */
    .bearings { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 540px) minmax(0, 1fr); align-items: center; gap: clamp(20px, 3vw, 48px); }
    .bearings .astrolabe { width: 100%; }
    .bearings .about-grid { display: grid; gap: clamp(30px, 4vw, 56px); }
    .bearing { position: relative; padding-left: 64px; }
    .bearing::before { position: absolute; top: -4px; left: 0; width: 46px; height: 46px; background: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-core-socket.webp') center / contain no-repeat; content: ''; filter: drop-shadow(0 3px 4px #000) drop-shadow(0 0 10px rgba(32,230,167,.18)); }
    .bearings__west .bearing { padding: 0 64px 0 0; text-align: right; }
    .bearings__west .bearing::before { right: 0; left: auto; }
    .bearings__west .bearing:nth-child(2), .bearings__east .bearing:nth-child(2) { transform: translateX(calc(var(--lean, 1) * -28px)); }
    .bearings__east { --lean: 1; }
    .bearings__west { --lean: -1; }

    /* Differentiators: five tenets inscribed on one framed slab. */
    .tenets { counter-reset: tenet; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 36px 48px; padding: clamp(20px, 3vw, 44px); border: 40px solid transparent; border-image: url('/seo-assets/relic/raster/panel-frame-9slice.webp') 176 / 44px / 3px stretch; background: radial-gradient(ellipse 60% 80% at 50% 0%, rgba(32,230,167,.06), transparent 70%), linear-gradient(rgba(6,10,9,.8), rgba(6,10,9,.9)), url('/seo-assets/relic/raster/relic-chassis.webp') center / cover; box-shadow: 0 24px 50px rgba(0,0,0,.55); }
    .tenet { grid-column: span 2; position: relative; padding-top: 70px; counter-increment: tenet; text-align: center; }
    .tenet:nth-child(n+4) { grid-column: span 3; }
    .tenet::before { position: absolute; top: 0; left: 50%; background: linear-gradient(180deg, #6b4f22 0%, #b48a45 30%, #f0cf8a 62%, #fff0c4 82%, #c99a52 100%); color: transparent; content: counter(tenet, upper-roman); font: 52px/1 var(--title); transform: translateX(-50%); -webkit-background-clip: text; background-clip: text; filter: drop-shadow(0 2px 0 #000); }
    .tenet p { max-width: 40ch; margin-inline: auto; }

    /* Audience: four travellers, set in the app's sockets at rising rarity. */
    .travellers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 44px 40px; padding-bottom: 20px; }
    .traveller { --frame: url('/seo-assets/game-card-frame-uncommon.webp'); --fw: 23px; --fo: 5px; --orn: url('/seo-assets/game-card-ornament-uncommon.png'); --ow: 30px; --oh: 25px; --rgb: 32,230,167; position: relative; isolation: isolate; }
    .traveller.tier-rare { --frame: url('/seo-assets/game-card-frame-rare.webp'); --fw: 24px; --orn: url('/seo-assets/game-card-ornament-rare.png'); --ow: 32px; --oh: 28px; --rgb: 96,170,255; }
    .traveller.tier-epic { --frame: url('/seo-assets/game-card-frame-epic.webp'); --fw: 26px; --fo: 6px; --orn: url('/seo-assets/game-card-ornament-epic.png'); --ow: 36px; --oh: 32px; --rgb: 178,112,255; }
    .traveller.tier-unique { --frame: url('/seo-assets/game-card-frame-unique.webp'); --fw: 28px; --fo: 11px; --orn: url('/seo-assets/game-card-ornament-unique.png'); --ow: 84px; --oh: 56px; --rgb: 255,166,64; }
    .traveller::before { position: absolute; inset: -14px; z-index: -2; border: 1px solid transparent; padding: 11.5px; background: url('/seo-assets/stone-socket-floor.webp') var(--fx, 0) 0 / 1024px repeat, #070807; background-clip: content-box; border-image: url('/seo-assets/card-socket-9slice.webp') 92 fill / 46px stretch; content: ''; }
    .traveller { height: 100%; padding: 40px 28px 44px; background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(var(--rgb), .1), transparent 70%), linear-gradient(115deg, rgba(5,9,8,.9), rgba(9,12,11,.7)), url('/seo-assets/archive-tablet-slate.webp') var(--sx, 50%) 50% / cover, #121614; }
    .traveller::after { position: absolute; inset: 0; border: 24px solid transparent; border-image: var(--frame) 128 / var(--fw) / var(--fo) stretch; content: ''; pointer-events: none; }
    .traveller h3 { color: rgb(var(--rgb)); filter: brightness(1.5) saturate(.6); }
    .traveller i { position: absolute; left: 50%; bottom: calc(-1 * var(--fo) + 5px); z-index: 2; width: var(--ow); height: var(--oh); background: var(--orn) center / contain no-repeat; transform: translate(-50%, 50%); filter: drop-shadow(0 2px 2px rgba(0,0,0,.8)); }

    /* Team: a maker's mark on an iron plate. */
    .makers-mark { display: grid; grid-template-columns: 180px minmax(0, 1fr); align-items: center; gap: clamp(24px, 4vw, 56px); max-width: 1080px; margin-inline: auto; padding: clamp(24px, 3vw, 40px); border: 1px solid #5e4f35; background: linear-gradient(160deg, rgba(20,22,19,.82), rgba(8,10,9,.94)), url('/seo-assets/archive-tablet-iron.webp') center / 520px; box-shadow: inset 0 1px rgba(255,244,204,.08), inset 0 0 36px rgba(0,0,0,.5), 0 20px 40px rgba(0,0,0,.5); }
    .makers-mark__seal { aspect-ratio: 1; background: url('/seo-assets/relic/raster/corner-medallion.webp') center / contain no-repeat; filter: drop-shadow(0 10px 14px #000) drop-shadow(0 0 20px rgba(32,230,167,.2)); }
    .about-panel { min-width: 0; }
    .about-panel h3 { margin: 0 0 10px; color: #efdcae; font: 600 28px var(--display); }
    .about-panel p { color: #c9ccc1; font: 16px/1.65 var(--ui); }
    .about-panel p:last-child { margin-bottom: 0; }
    .about-panel a { color: var(--emerald-soft); }

    /* How a search works: four waypoints on one route. */
    .route { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; margin: 0; padding: 0; list-style: none; counter-reset: step; }
    .route::before { position: absolute; top: 36px; left: 12.5%; right: 12.5%; height: 2px; background: repeating-linear-gradient(90deg, #c9a463 0 10px, transparent 10px 18px); opacity: .6; content: ''; }
    .route li { position: relative; padding-top: 96px; color: #cfd2c6; font: 16px/1.6 var(--ui); text-align: center; counter-increment: step; }
    .route li::before { position: absolute; top: 0; left: 50%; width: 74px; height: 74px; background: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-core-socket.webp') center / contain no-repeat; content: ''; transform: translateX(-50%); filter: drop-shadow(0 6px 8px #000) drop-shadow(0 0 14px rgba(32,230,167,.22)); }
    .route li::after { position: absolute; top: 24px; left: 50%; color: #fff3d4; content: counter(step, upper-roman); font: 22px/26px var(--title); transform: translateX(-50%); text-shadow: 0 0 4px #000, 0 0 8px #000, 0 0 12px rgba(0,0,0,.9); }
    .about-note { margin: 34px 0 0; color: var(--dim); font-size: 13px; text-align: center; }

    /* Ledger: key facts and the FAQ side by side. */
    .ledger { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: clamp(28px, 4vw, 56px); align-items: start; }
    .ledger > section { padding-top: 0; }
    .ledger h2 { margin: 0 0 18px; color: #efe2c2; font: 600 clamp(28px, 3vw, 38px) var(--display); }
    .facts-wrap { overflow-x: auto; border: 34px solid transparent; border-image: url('/seo-assets/relic/raster/panel-frame-9slice.webp') 176 / 38px / 3px stretch; background: linear-gradient(rgba(6,10,9,.86), rgba(6,10,9,.94)), url('/seo-assets/relic/raster/relic-chassis.webp') center / cover; box-shadow: 0 20px 40px rgba(0,0,0,.5); }
    .facts-table { width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.55; }
    .facts-table caption { padding: 0 12px 8px; color: var(--dim); font-size: 12px; text-align: left; }
    .facts-table th, .facts-table td { padding: 10px 12px; border-top: 1px solid rgba(168,128,63,.18); text-align: left; vertical-align: top; }
    .facts-table th { width: 34%; min-width: 140px; color: #d6b878; font-family: var(--ui); font-weight: 700; }
    .facts-table td { color: #e6e6dc; }
    .facts-table a { color: var(--emerald-soft); text-underline-offset: 3px; }
    .faq-list { display: grid; gap: 10px; }
    .faq-item { border: 1px solid #4f4430; background: linear-gradient(160deg, rgba(20,22,19,.84), rgba(8,10,9,.94)), url('/seo-assets/archive-tablet-iron.webp') center / 420px; box-shadow: inset 0 1px rgba(255,244,204,.06), 0 8px 18px rgba(0,0,0,.4); }
    .faq-item[open] { border-color: #8a7146; }
    .faq-item summary { display: flex; min-height: 56px; align-items: center; justify-content: space-between; gap: 16px; cursor: pointer; padding: 12px 20px; color: #e4dac2; font: 700 16px var(--ui); list-style: none; }
    .faq-item summary::-webkit-details-marker { display: none; }
    .faq-item summary::after { width: 9px; height: 9px; flex: none; border: 1px solid var(--gold); content: ''; transform: rotate(45deg); transition: background .15s ease; }
    .faq-item[open] summary::after { background: var(--gold); box-shadow: 0 0 8px rgba(244,176,27,.5); }
    .faq-item summary:hover { color: var(--emerald-soft); }
    .faq-item summary:focus-visible { outline: 2px solid var(--emerald-soft); outline-offset: -2px; }
    .faq-item p { margin: 0; padding: 0 20px 18px; color: #bfc6bd; font: 15px/1.65 var(--ui); }
    @media (max-width: 1100px) {
      .bearings { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .bearings .astrolabe { grid-column: 1 / -1; order: -1; width: min(70vw, 420px); justify-self: center; }
      .bearings__west .bearing { padding: 0 0 0 64px; text-align: left; }
      .bearings__west .bearing::before { left: 0; right: auto; }
      .bearing:nth-child(n) { transform: none !important; }
      .travellers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .ledger { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 720px) {
      .bearings, .travellers, .route { grid-template-columns: minmax(0, 1fr); }
      .route::before { top: 0; bottom: 0; left: 37px; right: auto; width: 2px; height: auto; background: repeating-linear-gradient(180deg, #c9a463 0 10px, transparent 10px 18px); }
      .route li { padding: 6px 0 0 96px; text-align: left; min-height: 74px; }
      .route li::before { left: 0; transform: none; }
      .route li::after { left: 37px; }
      .tenets { grid-template-columns: minmax(0, 1fr); border-width: 28px; border-image-width: 30px; padding: 12px 4px; }
      .tenet, .tenet:nth-child(n+4) { grid-column: auto; }
      .makers-mark { grid-template-columns: minmax(0, 1fr); text-align: center; }
      .makers-mark__seal { width: 120px; margin-inline: auto; }
    }
    @media (max-width: 560px) {
      .facts-table th, .facts-table td { display: block; width: auto; padding: 4px 8px; }
      .facts-table th { padding-top: 12px; border-top: 1px solid rgba(168,128,63,.18); }
      .facts-table td { padding-bottom: 12px; border-top: 0; }
      .facts-wrap { border-width: 24px; border-image-width: 26px; }
    }
`;

export function renderAboutPage(): string {
  const titleEsc = escapeHtml(TITLE);
  const descEsc = escapeHtml(DESCRIPTION);
  const factsRows = KEY_FACTS.map(([label, value]) => {
    const valueHtml = value.startsWith("https://")
      ? `<a href="${escapeHtml(value)}">${escapeHtml(value)}</a>`
      : escapeHtml(value);
    return `<tr><th scope="row">${escapeHtml(label)}</th><td>${valueHtml}</td></tr>`;
  }).join("\n            ");
  const faqHtml = FAQS.map(
    (faq) => `<details class="faq-item">
          <summary>${escapeHtml(faq.q)}</summary>
          <p>${escapeHtml(faq.a)}</p>
        </details>`
  ).join("\n        ");
  const processHtml = PROCESS.map((step) => `<li>${escapeHtml(step)}</li>`).join("\n            ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#030807" />
  <title>${titleEsc}</title>
  <link rel="canonical" href="${ABOUT_URL}" />
  <meta name="description" content="${descEsc}" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="GameFinder" />
  <meta property="og:title" content="${titleEsc}" />
  <meta property="og:description" content="${descEsc}" />
  <meta property="og:url" content="${ABOUT_URL}" />
  <meta property="og:image" content="${BASE_URL}/og-image.jpg" />
  <meta property="og:image:alt" content="GameFinder Wayfinder emblem with the message: Find games by what you actually enjoy" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="en_US" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${titleEsc}" />
  <meta name="twitter:description" content="${descEsc}" />
  <meta name="twitter:image" content="${BASE_URL}/og-image.jpg" />

  <link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />
  ${SEO_FONTS_LINK}

  ${buildJsonLd()}

  <style>
${SEO_BASE_CSS}
${ABOUT_CSS}
  </style>
</head>
<body>
  ${ambientHtml()}
  ${siteHeaderHtml(BASE_URL, `${BASE_URL}/`)}

  <main>
    <section class="hero about-hero" id="value" aria-labelledby="about-heading">
      <div class="wrap">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="${BASE_URL}/">GameFinder</a>
          <span class="breadcrumb__divider" aria-hidden="true">◆</span>
          <span>About</span>
        </nav>
      </div>
      <div class="wrap hero__grid">
        <div class="hero__copy">
          <p class="eyebrow">About GameFinder</p>
          <h1 id="about-heading">Find games by the details you remember</h1>
          <p class="intro">GameFinder is a free web app that finds video games by feel. Describe the mood, mechanics, setting and style you want, such as cozy farming, souls-like or memory loss horror, and get a ranked list of games that match every part of it.</p>
          <div class="hero-actions">
            <a href="${BASE_URL}/" class="cta-button"><span>Start a search</span><span class="cta-button__arrow" aria-hidden="true">→</span></a>
            <a class="jump-link" href="/best">Browse game guides →</a>
          </div>
        </div>
      </div>
      ${SEAL_RULE}
    </section>

    <nav class="wrap" aria-label="About sections"><ul class="about-nav" aria-label="On this page">
        <li><a href="#services">What it offers</a></li>
        <li><a href="#differentiators">What makes it different</a></li>
        <li><a href="#audience">Who it is for</a></li>
        <li><a href="#team">Team</a></li>
        <li><a href="#how-we-work">How it works</a></li>
        <li><a href="#key-facts">Key facts</a></li>
        <li><a href="#faq">FAQ</a></li>
      </ul></nav>

    <section class="about-section wrap" id="services" aria-labelledby="services-heading">
      <div class="rule-heading"><div><p class="eyebrow">Six bearings</p><h2 id="services-heading">What GameFinder offers</h2></div></div>
      <div class="bearings">
        <ul class="about-grid bearings__west">
        ${cardsHtml(SERVICES.slice(0, 3), "about-card bearing")}
        </ul>
        ${astrolabeHtml("arcane")}
        <ul class="about-grid bearings__east">
        ${cardsHtml(SERVICES.slice(3), "about-card bearing")}
        </ul>
      </div>
    </section>

    <section class="about-section wrap" id="differentiators" aria-labelledby="diff-heading">
      <div class="rule-heading"><div><p class="eyebrow">Five tenets</p><h2 id="diff-heading">What makes it different</h2></div></div>
      <ul class="about-grid tenets">
        ${cardsHtml(DIFFERENTIATORS, "about-card tenet")}
      </ul>
    </section>

    <section class="about-section wrap" id="audience" aria-labelledby="audience-heading">
      <div class="rule-heading"><div><p class="eyebrow">Four travellers</p><h2 id="audience-heading">Who GameFinder is for</h2></div></div>
      <ul class="about-grid travellers">
        ${AUDIENCES.map((item, index) => `<li class="about-card traveller tier-${AUDIENCE_TIERS[index % AUDIENCE_TIERS.length]}" style="--fx:${-index * 257}px;--sx:${index * 31}%">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.body)}</p>
          <i aria-hidden="true"></i>
        </li>`).join("\n        ")}
      </ul>
    </section>

    <section class="about-section wrap" id="team" aria-labelledby="team-heading">
      <div class="rule-heading"><div><p class="eyebrow">The maker's mark</p><h2 id="team-heading">Who builds it</h2></div></div>
      <div class="makers-mark">
        <div class="makers-mark__seal" aria-hidden="true"></div>
        <div class="about-panel">
          <h3>An independent project</h3>
          <p>An independent developer builds and maintains GameFinder. IGDB player ratings determine the order of games in our guides.</p>
          <p>The keyword set is an editorial product. Keywords are chosen, grouped and ordered by hand so that each one teaches something about a game. The code is public on <a href="${REPO_URL}">GitHub</a>.</p>
        </div>
      </div>
    </section>

    <section class="about-section wrap" id="how-we-work" aria-labelledby="work-heading">
      <div class="rule-heading"><div><p class="eyebrow">The route</p><h2 id="work-heading">How a search works</h2></div></div>
      <ol class="route">
            ${processHtml}
      </ol>
      <p class="about-note">Game data and ratings come from IGDB. Rankings can change as ratings and the catalog change.</p>
    </section>

    <div class="about-section wrap ledger">
      <section id="key-facts" aria-labelledby="facts-heading">
        <p class="eyebrow">The ledger</p>
        <h2 id="facts-heading">GameFinder at a glance</h2>
        <div class="facts-wrap">
          <table class="facts-table">
            <caption>Key facts about GameFinder</caption>
            <tbody>
            ${factsRows}
            </tbody>
          </table>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading">
        <p class="eyebrow">Questions</p>
        <h2 id="faq-heading">Frequently asked questions</h2>
        <div class="faq-list">
        ${faqHtml}
        </div>
      </section>
    </div>

    <section class="cta-band" aria-labelledby="cta-heading">
      <div class="wrap">
        <div class="cta-band__medallion" aria-hidden="true"></div>
        <h2 id="cta-heading">Describe the game you want</h2>
        <p>Pick a keyword or two. The best discoveries usually live in the combination.</p>
        <a href="${BASE_URL}/" class="cta-button"><span>Open GameFinder</span><span class="cta-button__arrow" aria-hidden="true">→</span></a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap">
      Game data and ratings are sourced from IGDB.<br />
      <a href="${BASE_URL}/">GameFinder</a> searches by the details that matter: mechanics, setting, mood, and style. <a href="${BASE_URL}/best">All guides</a>
    </div>
  </footer>
</body>
</html>`;
}
