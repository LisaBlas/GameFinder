import { toCachedGame } from "./services/seoGame";
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderGuideIndexPage, renderNotFoundPage, renderSeoPage, renderSitemap } from "./seoRenderer";
import { ALL_SEO_PAGES, seoPagePath, type SeoPage } from "./seoPages";

const page: SeoPage = {
  slug: "test-games",
  title: "Best Test Games - A Useful Collection",
  description: "Games selected for a renderer test.",
  intro: "A focused test of the field guide.",
  filters: [
    { category: "Keywords", id: 1, name: "Crafting" },
    { category: "genres", id: 12, name: "Role-playing (RPG)" },
  ],
  relatedSlugs: ["cozy-games"],
  searchLabel: "Find test games",
};

test("SEO field guide renders useful sections and safe game content", () => {
  const html = renderSeoPage(page, [
    {
      id: 42,
      name: "Swords & <Sorcery>",
      rating: 91,
      summary: "A ranked result with a useful summary.",
      cover: "https://images.example/cover.jpg",
    },
  ]);

  assert.match(html, /<h1>Best Test Games - A Useful Collection<\/h1>/);
  assert.match(html, /id="top-picks"/);
  assert.match(html, /Top 1 match/);
  assert.match(html, /Swords &amp; &lt;Sorcery&gt;/);
  assert.match(html, /Current search filters/);
  assert.doesNotMatch(html, /Why these games fit/);
  assert.match(html, /How this list works/);
  assert.match(html, /href="\/\?kw=crafting&amp;genre=12"/);
  assert.match(html, /Refine these filters/);
  assert.match(html, /href="\/\?game=42"/);
  assert.match(html, /href="\/\?seed=42"/);
  assert.match(html, /store\.steampowered\.com\/search\/\?term=Swords%20%26%20%3CSorcery%3E/);
  assert.match(html, /kinguin\.net\/catalogsearch\/[^"]*r=6821d3b3a5047[^"]*utm_campaign=seo-guide/);
  assert.match(html, /data-seo-game="42"/);
  assert.match(html, /<strong>1<\/strong>/);
  assert.match(html, /data-seo-cta="hero"/);
  assert.match(html, /cta_placement/);
  assert.doesNotMatch(html, /onclick=/);
  assert.equal((html.match(/application\/ld\+json/g) ?? []).length, 2);
});

test("guide cards prefer known product destinations and preserve the affiliate referral", () => {
  const game = toCachedGame({
    id: 8, name: "Field Test", websites: [{ url: "https://store.steampowered.com/app/123/Field_Test/" }],
    involved_companies: [{ developer: true, company: { name: "A & B" } }],
    first_release_date: Date.UTC(2020, 0, 1) / 1000,
  });
  const html = renderSeoPage(page, [game], new Map([["123", { url: "https://www.kinguin.net/category/999/test" }]]));
  assert.match(html, /href="https:\/\/store\.steampowered\.com\/app\/123\/"/);
  assert.match(html, /kinguin\.net\/category\/999\/test\?r=6821d3b3a5047/);
  assert.match(html, /rel="sponsored nofollow noopener"/);
  assert.match(html, /A &amp; B · 2020/);
});

test("SEO field guide has an actionable fallback without cached games", () => {
  const html = renderSeoPage(page);

  assert.match(html, /Fresh results await/);
  assert.match(html, /Open this search in GameFinder/);
  assert.doesNotMatch(html, /id="top-picks"/);
});

test("SEO not-found page stays in the fantasy visual system", () => {
  const html = renderNotFoundPage();

  assert.match(html, /The path ends here/);
  assert.match(html, /meta name="robots" content="noindex"/);
  assert.match(html, /Back to GameFinder/);
});

test("games-like pages use the /games-like/ path and are in the sitemap", () => {
  const likePage: SeoPage = { ...page, slug: "stardew-valley", kind: "like", seedGameId: 17000, title: "Games Like Stardew Valley (2026): Matched by Keywords" };
  const html = renderSeoPage(likePage);
  assert.match(html, /<link rel="canonical" href="https:\/\/gamefinder-app\.com\/games-like\/stardew-valley"/);
  assert.doesNotMatch(html, /\/best\/stardew-valley/);
  assert.match(renderSitemap(), /<loc>https:\/\/gamefinder-app\.com\/games-like\/stardew-valley<\/loc>/);
});

test("the guide index links to every SEO page and keeps hyphenated names whole", () => {
  const html = renderGuideIndexPage();
  for (const guide of ALL_SEO_PAGES) {
    assert.ok(html.includes(`href="https://gamefinder-app.com${seoPagePath(guide)}"`), guide.slug);
  }
  assert.match(html, /<span>Souls-like<\/span>/);
  assert.match(renderSitemap(), /<loc>https:\/\/gamefinder-app\.com\/best<\/loc>/);
});

test("guide cards link to Steam and Kinguin with the referral ID, and disclose the affiliate link", () => {
  const offers = new Map([["620", { url: "https://www.kinguin.net/category/1/portal-2?currency=EUR", priceEur: 4.5 }]]);
  const html = renderSeoPage(page, [
    { id: 1, name: 'Portal "2"', steamId: "620" },
    { id: 2, name: "No Offer", steamId: "400" },
    { id: 3, name: "Old Row" },
  ], offers);

  assert.equal((html.match(/data-seo-store="Steam"/g) ?? []).length, 3);
  assert.equal((html.match(/data-seo-store="Kinguin"/g) ?? []).length, 3);
  assert.match(html, /href="https:\/\/store\.steampowered\.com\/app\/620\/"/);
  assert.match(html, /store\.steampowered\.com\/search\/\?term=Old%20Row/);
  assert.match(html, /currency=EUR&amp;r=6821d3b3a5047&amp;utm_source=gamefinder&amp;utm_medium=affiliate&amp;utm_campaign=seo-guide/);
  assert.match(html, /Kinguin offer/);
  assert.equal((html.match(/Search Kinguin/g) ?? []).length, 2);
  assert.match(html, /rel="sponsored nofollow noopener"/);
  assert.match(html, /class="affiliate-note"/);
  assert.match(html, /data-affiliate-game="Portal &quot;2&quot;" data-link-kind="product" data-offer-price="4.5"/);
  assert.equal((html.match(/data-link-kind="search"/g) ?? []).length, 2);
  assert.equal((html.match(/data-affiliate-game="/g) ?? []).length, 3);
  assert.match(html, /gtag\('event', 'affiliate_outbound_click'/);
});

test("the guide click script sends affiliate clicks and Steam clicks as different events", () => {
  const html = renderSeoPage(page, [{ id: 1, name: "Portal 2", steamId: "620" }]);
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]).find(code => code.includes("gtag("))!;
  const link = (attrs: Record<string, string>) => {
    let click = () => {};
    return {
      getAttribute: (key: string) => attrs[key] ?? null,
      addEventListener: (_: string, handler: () => void) => { click = handler; },
      click: () => click(),
    };
  };
  const kinguin = link({ "data-seo-store": "Kinguin", "data-seo-game": "1", "data-affiliate-game": "Portal 2", "data-link-kind": "search" });
  const steam = link({ "data-seo-store": "Steam", "data-seo-game": "1" });
  const window = { dataLayer: [] as ArrayLike<unknown>[], addEventListener: (_: string, load: () => void) => load() };
  const document = { createElement: () => ({}), head: { appendChild: () => {} }, querySelectorAll: () => [kinguin, steam] };
  new Function("window", "document", "dataLayer", script)(window, document, window.dataLayer = []);
  kinguin.click();
  steam.click();

  const events = window.dataLayer.map(args => Array.from(args)).filter(args => args[0] === "event");
  assert.deepEqual(events.map(args => args[1]), ["affiliate_outbound_click", "seo_store_click"]);
  assert.partialDeepStrictEqual(events[0][2], { affiliate_partner: "Kinguin", game_id: 1, link_position: "seo_guide", link_kind: "search" });
});

test("guide pages without games show no affiliate note", () => {
  const html = renderSeoPage(page, [], new Map());
  assert.doesNotMatch(html, /class="affiliate-note"/);
});

test("games-like pages get nearby links, and guides link to overlapping games-like pages", () => {
  const filter = (id: number, name: string) => ({ category: "Keywords" as const, id, name });
  const like: SeoPage = { ...page, slug: "hades", kind: "like", title: "Games Like Hades (2026): Matched by Keywords", filters: [filter(35, "greek mythology")], relatedSlugs: [] };
  const sibling: SeoPage = { ...like, slug: "kid-icarus", title: "Games Like Kid Icarus (2026): Matched by Keywords" };
  const guide: SeoPage = { ...page, slug: "mythology-games", filters: [filter(35, "greek mythology")] };
  const unrelated: SeoPage = { ...like, slug: "tetris", title: "Games Like Tetris (2026): Matched by Keywords", filters: [filter(999, "puzzle")] };
  const pool = [guide, like, sibling, unrelated];

  const likeHtml = renderSeoPage(like, undefined, undefined, pool);
  assert.match(likeHtml, /href="https:\/\/gamefinder-app\.com\/games-like\/kid-icarus"/);
  assert.match(likeHtml, /href="https:\/\/gamefinder-app\.com\/best\/mythology-games"/);
  assert.doesNotMatch(likeHtml, /games-like\/tetris/);
  assert.doesNotMatch(likeHtml, /class="waystone"[^>]*href="[^"]*games-like\/hades"/);

  const guideHtml = renderSeoPage(guide, undefined, undefined, pool);
  assert.match(guideHtml, /href="https:\/\/gamefinder-app\.com\/games-like\/hades"/);
  assert.doesNotMatch(guideHtml, /games-like\/tetris/);
});
