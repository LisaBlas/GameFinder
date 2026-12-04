/** Store link builders shared by the app's game cards and the server-rendered guides. */

export const KINGUIN_REF = '6821d3b3a5047';

/** `campaign` says where the click came from: the app card or an SEO guide. */
export const withAffiliateTracking = (url: string, partner: string, campaign = 'game-card'): string => {
  const trackedUrl = new URL(url);
  trackedUrl.searchParams.set('utm_source', 'gamefinder');
  trackedUrl.searchParams.set('utm_medium', 'affiliate');
  trackedUrl.searchParams.set('utm_campaign', campaign);
  trackedUrl.searchParams.set('utm_content', partner);
  return trackedUrl.toString();
};

// A feed match is a deep link to the exact product; it needs the same partner
// ref as the search link or the click earns nothing.
export const withKinguinRef = (offerUrl: string, campaign?: string): string => {
  const url = new URL(offerUrl);
  url.searchParams.set('r', KINGUIN_REF);
  return withAffiliateTracking(url.toString(), 'kinguin', campaign);
};

/** Steam app ID from IGDB `external_games` (source 1 = Steam). */
export const steamAppId = (
  externalGames: ReadonlyArray<{ external_game_source?: number; url?: string }> | undefined,
): string | undefined =>
  externalGames?.find((game) => game.external_game_source === 1)?.url?.match(/\/app\/(\d+)/)?.[1];
