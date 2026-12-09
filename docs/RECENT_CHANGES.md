# Recent Changes

Append what changed with date and a one-line summary. Prune entries older
than 7 days.

## 2026-12-09

- Corrected the hidden-gem rules docstring to name the live
  `scripts/build-hidden-gems.ts` build script.

## 2026-12-04

- SEO guide game cards link to Steam and, with a feed match, Kinguin
  (affiliate). Needs `npm run seo:refresh-cache` to fill `steamId`.
- Added the `/best` guide index so every SEO page has an internal link; fixed
  guide names being cut at the first hyphen ("Best Souls").
- SEO pages and Kinguin offers now read in-memory table snapshots instead of
  querying Neon per request, to stay inside the monthly compute allowance.
  Effect on Neon usage not yet measured (needs a deploy).

## 2026-12-05

- Documentation maintenance: pruned expired change-log entries; their durable
  architecture and cache facts remain in the core docs.
