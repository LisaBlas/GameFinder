const KINGUIN_REF = '6821d3b3a5047';

export const withAffiliateTracking = (url: string, partner: string, campaign = 'game-card'): string => {
  const trackedUrl = new URL(url);
  trackedUrl.searchParams.set('utm_source', 'gamefinder');
  trackedUrl.searchParams.set('utm_medium', 'affiliate');
  trackedUrl.searchParams.set('utm_campaign', campaign);
  trackedUrl.searchParams.set('utm_content', partner);
  return trackedUrl.toString();
};

export const withKinguinRef = (offerUrl: string, campaign = 'game-card'): string => {
  const url = new URL(offerUrl);
  url.searchParams.set('r', KINGUIN_REF);
  return withAffiliateTracking(url.toString(), 'kinguin', campaign);
};

export function kinguinSearchUrl(title: string, campaign = 'game-card'): string {
  const query = encodeURIComponent(title.trim().toLowerCase());
  return withKinguinRef(`https://kinguin.net/catalogsearch/result/index/?q=${query}`, campaign);
}

/** Steam app ID from IGDB `external_games` (source 1 = Steam). */
export const steamAppId = (
  externalGames: ReadonlyArray<{ external_game_source?: number; url?: string }> | undefined,
): string | undefined =>
  externalGames?.find((game) => game.external_game_source === 1)?.url?.match(/\/app\/(\d+)/)?.[1];
