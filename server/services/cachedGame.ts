import { steamAppId } from "../../shared/affiliate.js";
import type { CachedGame } from "../../shared/schema.js";

/** IGDB search result → the shape SEO pages render. Used by the cache refresh and the live fallback. */
export function toCachedGame(game: any): CachedGame {
  const rawCover: string | undefined = typeof game.cover === "string" ? game.cover : game.cover?.url;
  const cover = rawCover
    ? (rawCover.startsWith("//") ? `https:${rawCover}` : rawCover).replace("/t_thumb/", "/t_cover_big/")
    : undefined;
  return {
    id: game.id,
    name: game.name,
    cover,
    rating: game.rating != null ? Math.round(game.rating) : undefined,
    summary: game.summary,
    steamId: steamAppId(game.external_games),
  };
}
