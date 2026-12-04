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
  assert.match(html, /Top 1 matches/);
  assert.match(html, /Swords &amp; &lt;Sorcery&gt;/);
  assert.match(html, /Filters used for these matches/);
  assert.doesNotMatch(html, /Why these games fit/);
  assert.match(html, /How this list works/);
  assert.match(html, /href="\/\?kw=crafting&amp;genre=12"/);
  assert.match(html, /data-seo-cta="hero"/);
  assert.match(html, /cta_placement/);
  assert.doesNotMatch(html, /onclick=/);
  assert.equal((html.match(/application\/ld\+json/g) ?? []).length, 2);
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

test("guide cards link to Steam and, with a feed match, to Kinguin with the referral ID", () => {
  const offers = new Map([["620", { priceEur: 4.5, url: "https://www.kinguin.net/category/1/portal-2?currency=EUR" }]]);
  const html = renderSeoPage(page, [
    { id: 1, name: 'Portal "2"', steamId: "620" },
    { id: 2, name: "No Offer", steamId: "400" },
    { id: 3, name: "Old Row" },
  ], offers);

  assert.equal((html.match(/data-store="steam"/g) ?? []).length, 2);
  assert.equal((html.match(/data-store="kinguin"/g) ?? []).length, 1);
  assert.match(html, /href="https:\/\/store\.steampowered\.com\/app\/620\/"/);
  assert.match(html, /currency=EUR&amp;r=6821d3b3a5047&amp;utm_source=gamefinder&amp;utm_medium=affiliate&amp;utm_campaign=seo-guide/);
  assert.match(html, /from €4\.50/);
  assert.match(html, /data-game-name="Portal &quot;2&quot;"/);
  assert.match(html, /class="affiliate-note"/);
});

test("guide cards from rows without a Steam ID render with no store links", () => {
  const html = renderSeoPage(page, [{ id: 3, name: "Old Row" }], new Map());
  assert.match(html, /Old Row/);
  assert.doesNotMatch(html, /class="store-link|class="affiliate-note"/);
});
