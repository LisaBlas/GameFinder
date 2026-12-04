import type { CachedGame } from '../../shared/schema';
import { isObsoletePlatform, platformLabel, sortPlatforms } from '../../client/src/lib/platforms';

interface GuideGame {
  id: number;
  name: string;
  cover?: string | { url?: string };
  summary?: string;
  rating?: number;
  first_release_date?: number;
  involved_companies?: { developer?: boolean; company?: { name?: string } }[];
  websites?: { url?: string }[];
  external_games?: { url?: string }[];
  genres?: { name?: string }[];
  platforms?: { name?: string }[];
  game_modes?: { name?: string }[];
  player_perspectives?: { name?: string }[];
}

const names = (list?: { name?: string }[], limit = 3): string[] =>
  (list ?? []).map(entry => entry.name).filter((name): name is string => Boolean(name)).slice(0, limit);

export function toCachedGame(game: GuideGame): CachedGame {
  const cover = typeof game.cover === 'string' ? game.cover : game.cover?.url;
  const stores = [...(game.websites ?? []), ...(game.external_games ?? [])];
  const steamPath = /^https?:\/\/store\.steampowered\.com\/app\/(\d+)(?:[/?#]|$)/i;
  const steam = stores.find(store => steamPath.test(store.url ?? ''));
  return {
    id: game.id,
    name: game.name,
    cover: cover?.replace(/^\/\//, 'https://').replace('/t_thumb/', '/t_cover_big/'),
    rating: game.rating != null ? Math.round(game.rating) : undefined,
    summary: game.summary,
    year: game.first_release_date ? new Date(game.first_release_date * 1000).getUTCFullYear() : undefined,
    developer: game.involved_companies?.find(entry => entry.developer && entry.company?.name)?.company?.name,
    steamId: steam?.url?.match(steamPath)?.[1],
    genres: names(game.genres),
    platforms: sortPlatforms((game.platforms ?? []).filter((p): p is { name: string } => Boolean(p.name) && !isObsoletePlatform(p.name!)))
      .slice(0, 5).map(p => platformLabel(p.name)),
    modes: [...names(game.game_modes, 2), ...names(game.player_perspectives, 1)],
  };
}
