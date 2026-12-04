// Shared markup for the server-rendered pages (/best, /best/*, /games-like/*, /about).
// Styling lives in seoStyles.ts; every image is an existing app asset served from /seo-assets.

export const SEO_FONTS_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Brygada+1918:ital,wght@0,400;0,600;0,700;1,400&family=Castoro+Titling&family=Familjen+Grotesk:wght@400;500;600;700&family=Grenze:wght@500;600;700&display=swap" rel="stylesheet" />`;

/** The app's drifting ash and embers. Deterministic, CSS-only, hidden for reduced motion. */
export function ambientHtml(): string {
  const motes = Array.from({ length: 22 }, (_, i) => {
    const x = (i * 37 + 11) % 100;
    const duration = 18 + ((i * 7) % 14);
    const delay = -((i * 13) % duration);
    const ember = i % 5 === 2;
    const opacity = ember ? 0.85 : 0.22 + ((i * 3) % 4) * 0.08;
    return `<i${ember ? ' class="ember"' : ""} style="--x:${x}%;--d:${duration}s;--t:${delay}s;--o:${opacity.toFixed(2)}"></i>`;
  }).join("");
  return `<div class="ambient" aria-hidden="true">${motes}</div>`;
}

export type AstrolabeVariant = "arcane";

/**
 * The Wayfinder rebuilt from its real layer stack. The rings turn slowly;
 * `inset` is optional markup placed over the lens (e.g. a fan of covers).
 */
export function astrolabeHtml(variant: AstrolabeVariant, inset = ""): string {
  return `<div class="astrolabe astrolabe--${variant}">
        <div class="astrolabe__art" aria-hidden="true">
          <i class="astro-l astro-outer"></i><i class="astro-l astro-mech"></i><i class="astro-l astro-inner"></i><i class="astro-l astro-spokes"></i><i class="astro-l astro-sockets"></i>
          <i class="astro-core"><i class="astro-face"></i><i class="astro-rose"></i><i class="astro-bezel"></i></i>
        </div>
        ${inset}
      </div>`;
}

export function siteHeaderHtml(baseUrl: string, ctaHref: string, ctaAttrs = ""): string {
  return `<header class="site-header">
    <div class="wrap site-header__inner">
      <a class="brand" href="${baseUrl}/" aria-label="GameFinder home">
        <span class="brand__name">GameFinder</span>
        <span class="brand__tagline">Find the game you mean</span>
      </a>
      <nav class="header-nav" aria-label="Site">
        <a class="header-nav__link" href="${baseUrl}/best">Guides</a>
        <a class="header-nav__link" href="${baseUrl}/about">About</a>
        <a class="header-link" href="${ctaHref}"${ctaAttrs}>Open the finder <span aria-hidden="true">→</span></a>
      </nav>
    </div>
  </header>`;
}

/** Bronze hairline with the app's socket seal at its centre, used as a band edge. */
export const SEAL_RULE = `<div class="seal-rule" aria-hidden="true"><span></span></div>`;

/** Lucide "search" glyph, as on the app's Search plate. */
export const SEARCH_ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;
