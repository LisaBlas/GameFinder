# Recent Changes

Append what changed with date and a one-line summary. Prune entries older
than 7 days.

## 2026-12-04

- SEO guide game cards link to Steam and, with a feed match, Kinguin
  (affiliate). Needs `npm run seo:refresh-cache` to fill `steamId`.
- Added the `/best` guide index so every SEO page has an internal link; fixed
  guide names being cut at the first hyphen ("Best Souls").
- SEO pages and Kinguin offers now read in-memory table snapshots instead of
  querying Neon per request, to stay inside the monthly compute allowance.
  Effect on Neon usage not yet measured (needs a deploy).

## 2026-11-25

- Documentation maintenance: added the live Steam-price and Kinguin-offer
  request and cache responsibilities to `ARCHITECTURE.md`.

## 2026-11-21

- Documentation maintenance: marked the SEO cache-alert rollout as pending
  until its production cron and Telegram configuration are confirmed.

## 2026-11-22

- Documentation maintenance: pruned an expired change-log entry; it contained
  no durable project fact.

## 2026-11-23

- Documentation maintenance: pruned the expired SEO-cache fallback change-log
  entry; its durable cache behavior remains documented in `ARCHITECTURE.md`
  and `SYSTEM_INVARIANTS.md`.

## 2026-11-20

- Documentation maintenance: corrected the expanded GameCard rationale
  description and the keyword-map graph-delivery description.

## 2026-11-18

- Documentation maintenance: recorded the active keyword-map, results, and
  Wayfinder stylesheet module boundaries in `ARCHITECTURE.md`.

- Documentation maintenance: removed the stale `index.css` styling-entry
  reference; the stylesheet is not imported by the application.

## 2026-11-24

- Documentation maintenance: pruned the expired 2026-11-16 change-log entry;
  its current keyword-map and Wayfinder facts remain in `ARCHITECTURE.md`.
