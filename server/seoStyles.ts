// Shared relic styling for server-rendered pages (/best, /best/*, /games-like/*, /about).
// Plain CSS, no interpolation. Fonts are loaded by each renderer's <head>; shared markup is in seoChrome.ts.
//
// Layout model: <main> holds full-bleed bands (hero, CTA band) that run edge to edge over the
// stone table; content inside any band is constrained by `.wrap`. Never re-introduce
// negative-margin breakouts: a percentage gutter resolves against the narrower parent and leaves
// the hero boxed in the middle of wide screens.
export const SEO_BASE_CSS = `
    :root {
      color-scheme: dark;
      --bg: #030807;
      --surface: #07110f;
      --surface-2: #0b1815;
      --emerald: #20e6a7;
      --emerald-soft: #79ffd2;
      --gold: #f4b01b;
      --gold-muted: #a8803f;
      --bronze: #b08848;
      --parchment: #e4dcc4;
      --text: #f4f7f5;
      --muted: #a9b5ae;
      --dim: #97a39a;
      --display: 'Grenze', Georgia, serif;
      --ui: 'Brygada 1918', Georgia, serif;
      --body: 'Familjen Grotesk', system-ui, sans-serif;
      --title: 'Castoro Titling', Georgia, serif;
      --wrap: min(1440px, calc(100% - 2 * clamp(20px, 5vw, 88px)));
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; background: #0b0a09; }
    body {
      position: relative;
      min-height: 100vh;
      margin: 0;
      overflow-x: hidden;
      background: #0b0a09 url('/seo-assets/stone-table.webp') center top / 1024px 1024px repeat;
      isolation: isolate;
      color: var(--text);
      font-family: var(--body);
      -webkit-font-smoothing: antialiased;
    }
    /* The app's room light, pinned to the viewport: dark ceiling and walls, forge glow below. */
    body::before, body::after { position: fixed; inset: 0; z-index: -1; content: ''; pointer-events: none; }
    body::before {
      background:
        linear-gradient(180deg, rgba(0,0,0,.62), rgba(0,0,0,.14) 30%, rgba(0,0,0,.16) 70%, rgba(0,0,0,.42)),
        linear-gradient(90deg, rgba(0,0,0,.66), transparent 20%, transparent 80%, rgba(0,0,0,.6)),
        radial-gradient(ellipse 85% 42% at 50% 104%, transparent, rgba(0,0,0,.28) 55%, rgba(0,0,0,.45)),
        radial-gradient(ellipse 72% 70% at 76% 32%, rgba(10,43,34,.22), transparent 62%),
        linear-gradient(rgba(2,7,6,.34), rgba(2,7,6,.34));
    }
    body::after {
      background:
        radial-gradient(ellipse 58% 22% at 50% 110%, rgba(224,112,32,.2), rgba(131,49,18,.07) 42%, transparent 74%),
        radial-gradient(ellipse 30% 8% at 50% 100%, rgba(255,156,53,.18), transparent 74%);
    }
    a { color: inherit; }
    h1, h2, h3, p { margin-top: 0; }
    .wrap { width: var(--wrap); margin-inline: auto; }
    .site-header, main, .site-footer { position: relative; z-index: 1; }

    /* ── Ash and embers ─────────────────────────────────────────── */
    .ambient { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
    .ambient i { position: absolute; bottom: -12px; left: var(--x); width: 2px; height: 2px; border-radius: 50%; background: rgba(255,247,229,.7); box-shadow: 0 0 6px rgba(255,244,220,.18); opacity: 0; animation: seo-ash var(--d) linear var(--t) infinite; }
    .ambient i.ember { width: 3px; height: 9px; border-radius: 99px; background: #ffc74b; box-shadow: 0 0 5px 1px rgba(255,192,58,.7), 0 0 12px 3px rgba(255,103,28,.28); }
    @keyframes seo-ash {
      0% { transform: translate3d(0,0,0) scale(.8); opacity: 0; }
      12% { opacity: var(--o); }
      40% { transform: translate3d(26px,-44vh,0) scale(.95); }
      72% { transform: translate3d(-34px,-80vh,0) scale(.75); opacity: calc(var(--o) * .6); }
      100% { transform: translate3d(14px,-114vh,0) scale(.45); opacity: 0; }
    }

    /* ── Header ─────────────────────────────────────────────────── */
    .site-header {
      border-bottom: 1px solid rgba(168,128,63,.3);
      background: linear-gradient(rgba(3,8,7,.9), rgba(3,8,7,.82));
      box-shadow: 0 10px 28px rgba(0,0,0,.5), inset 0 -1px 0 rgba(226,189,120,.08);
      backdrop-filter: blur(6px);
    }
    .site-header__inner { display: flex; min-height: 72px; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { text-decoration: none; }
    .brand__name {
      display: block;
      background: linear-gradient(180deg, #6b4f22 0%, #b48a45 30%, #f0cf8a 62%, #fff0c4 82%, #c99a52 100%);
      color: transparent;
      font-family: var(--title);
      font-size: 20px;
      letter-spacing: .075em;
      line-height: 1;
      -webkit-background-clip: text;
      background-clip: text;
      filter: drop-shadow(0 -1px 0 #000) drop-shadow(0 1px 0 rgba(240,200,130,.18));
    }
    .brand__tagline { display: block; margin-top: 6px; color: var(--dim); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
    .header-nav { display: flex; align-items: center; gap: clamp(14px, 2.4vw, 32px); }
    .header-nav__link { color: #b9b29c; font: 600 14px var(--ui); text-decoration: none; }
    .header-nav__link:hover { color: var(--emerald-soft); }
    .header-link { color: #e2c486; font-family: var(--ui); font-size: 14px; font-weight: 700; text-decoration: none; }
    .header-link:hover { color: var(--gold); }

    .breadcrumb { display: flex; align-items: center; gap: 9px; margin: 0; padding-block: 16px 0; color: #c9c4ad; font-size: 13px; }
    .breadcrumb a { text-decoration: none; }
    .breadcrumb a:hover { color: var(--emerald-soft); }
    .breadcrumb__divider { color: rgba(168,128,63,.6); font-size: 9px; }

    /* ── Hero: a full-bleed map table with the Wayfinder on it ──── */
    .hero {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      background:
        radial-gradient(ellipse 50% 70% at 76% 50%, rgba(32,230,167,.07), transparent 70%),
        linear-gradient(90deg, rgba(3,9,7,.95) 0%, rgba(4,11,9,.86) 34%, rgba(6,14,11,.4) 60%, rgba(5,11,9,.7) 100%),
        linear-gradient(180deg, rgba(3,8,7,.5), transparent 30%, transparent 70%, rgba(3,8,7,.75)),
        url('/seo-assets/relic/raster/map-field-v2.webp') center / 768px 768px repeat,
        #0c1511;
      box-shadow: inset 0 2px 0 rgba(0,0,0,.6), 0 18px 40px rgba(0,0,0,.55);
    }
    .hero::before {
      position: absolute; top: 50%; right: max(-6vw, calc((100% - 1700px) / 2)); z-index: -1; width: min(62vw, 980px); aspect-ratio: 1301 / 1209; content: '';
      background: url('/seo-assets/wayfinder/wayfinder-divination-table-v2.webp') center / contain no-repeat;
      -webkit-mask: radial-gradient(closest-side, #000 45%, transparent);
      mask: radial-gradient(closest-side, #000 45%, transparent);
      opacity: .8; transform: translateY(-50%);
    }
    .hero__grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); align-items: center; gap: clamp(24px, 4vw, 72px); min-height: clamp(460px, 56vh, 640px); padding-block: clamp(28px, 4vw, 64px) clamp(56px, 6vw, 96px); }
    .hero__copy { position: relative; z-index: 2; min-width: 0; }
    .hero__stage { position: relative; display: grid; place-items: center; min-width: 0; }
    .eyebrow { display: flex; align-items: center; gap: 10px; margin: 0 0 14px; color: #d6b878; font-family: var(--ui); font-size: 12px; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; }
    .eyebrow::before { width: 9px; height: 9px; flex: none; border: 1px solid currentColor; background: rgba(244,176,27,.22); content: ''; transform: rotate(45deg); }
    h1 {
      max-width: 22ch;
      margin-bottom: 22px;
      font-family: var(--display);
      font-size: clamp(40px, 5vw, 76px);
      font-weight: 600;
      letter-spacing: .005em;
      line-height: 1.04;
      color: var(--parchment);
      text-shadow: 0 2px 0 #000, 0 0 28px rgba(240,196,110,.1);
      text-wrap: balance;
    }
    .intro { max-width: 62ch; margin-bottom: 30px; color: #d3cebb; font-family: var(--ui); font-size: clamp(16px, 1.5vw, 19px); line-height: 1.7; }
    .hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; margin-top: 24px; }

    /* The band's lower edge: bronze hairline with the card socket seal in the middle. */
    .seal-rule { position: absolute; right: 0; bottom: 0; left: 0; height: 1px; background: linear-gradient(90deg, transparent, #6d5631 18%, #c9a463 50%, #6d5631 82%, transparent); }
    .seal-rule span { position: absolute; left: 50%; top: 50%; width: 34px; height: 34px; background: url('/seo-assets/card-socket-seal.webp') center / contain no-repeat; transform: translate(-50%, -50%); filter: drop-shadow(0 2px 3px #000); }

    /* ── The Wayfinder, assembled from its layers ───────────────── */
    .astrolabe { position: relative; width: min(100%, 640px); aspect-ratio: 1; }
    .astrolabe__art { position: absolute; inset: 0; filter: drop-shadow(0 22px 26px rgba(0,0,0,.75)); }
    .astrolabe::before {
      position: absolute; inset: -30%; z-index: -1; content: '';
      background: url('/seo-assets/wayfinder/wayfinder-divination-table-v2.webp') center / cover;
      -webkit-mask: radial-gradient(closest-side, #000 52%, transparent);
      mask: radial-gradient(closest-side, #000 52%, transparent);
      opacity: .85;
    }
    .astro-l, .astro-core, .astro-core > i { position: absolute; background-position: center; background-repeat: no-repeat; background-size: contain; }
    .astro-l { inset: 0; }
    .astro-outer { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-outer.webp'); }
    .astro-mech { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-mechanism.webp'); animation: seo-spin 260s linear infinite reverse; }
    .astro-inner { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-inner.webp'); animation: seo-spin 150s linear infinite; }
    .astro-spokes { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-spokes.webp'); }
    .astro-sockets { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-sockets.webp'); animation: seo-gems 7s ease-in-out infinite; }
    .astro-core { left: 50%; top: 50%; width: 46.68%; aspect-ratio: 1; transform: translate(-50%, -50%); }
    .astro-core::before { position: absolute; inset: 10%; border-radius: 50%; box-shadow: 0 0 70px 6px rgba(32,230,167,.16), inset 0 0 40px rgba(32,230,167,.12); content: ''; }
    .astro-core > i { inset: 0; }
    .astro-face { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-core-face.webp'); }
    .astro-core > .astro-rose { inset: 9%; background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-core-rose.webp'); filter: drop-shadow(0 4px 6px rgba(0,0,0,.7)); animation: seo-seek 18s ease-in-out infinite; }
    .astro-bezel { background-image: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-core-bezel.webp'); }
    @keyframes seo-spin { to { transform: rotate(360deg); } }
    @keyframes seo-seek { 0%, 100% { transform: rotate(-14deg); } 30% { transform: rotate(22deg); } 55% { transform: rotate(4deg); } 78% { transform: rotate(-30deg); } }
    @keyframes seo-gems { 0%, 100% { filter: none; } 50% { filter: brightness(1.35) drop-shadow(0 0 6px rgba(32,230,167,.35)); } }

    /* Games-like: the top covers, small, each in a thin rarity frame (rank 1 centred, Unique). */
    .cover-fan { display: flex; justify-content: center; align-items: flex-end; padding: 18px 0 6px; }
    .cover-tile { --frame: url('/seo-assets/game-card-frame-epic.webp'); --rgb: 178,112,255; position: relative; display: block; width: clamp(104px, 9vw, 140px); flex: none; padding: 7px; background: #0a0d0c; box-shadow: 0 16px 26px rgba(0,0,0,.75), 0 0 24px rgba(var(--rgb),.12); transition: transform .2s ease, box-shadow .2s ease; }
    .cover-tile--unique { --frame: url('/seo-assets/game-card-frame-unique.webp'); --rgb: 255,166,64; z-index: 1; order: 2; width: clamp(124px, 10.5vw, 164px); margin-inline: -14px; }
    .cover-tile:nth-child(2) { order: 1; transform: rotate(-7deg) translateY(6px); }
    .cover-tile:nth-child(3) { order: 3; transform: rotate(7deg) translateY(6px); }
    .cover-tile::after { position: absolute; inset: 0; border: 12px solid transparent; border-image: var(--frame) 128 / 12px / 2px stretch; content: ''; pointer-events: none; }
    .cover-tile img { display: block; width: 100%; height: auto; aspect-ratio: 3/4; object-fit: cover; }
    .cover-tile__rank { position: absolute; left: 50%; bottom: -13px; z-index: 2; display: grid; width: 26px; height: 26px; place-items: center; background: linear-gradient(135deg, #f0d08a, #8a6a34 55%, #d8b26a); color: transparent; font: 700 12px var(--ui); transform: translateX(-50%) rotate(45deg); box-shadow: 0 2px 4px #000; }
    .cover-tile:hover, .cover-tile:focus-visible { box-shadow: 0 18px 28px rgba(0,0,0,.8), 0 0 28px rgba(var(--rgb),.3); transform: translateY(-4px); }
    .cover-tile:nth-child(2):hover { transform: rotate(-7deg) translateY(0); }
    .cover-tile:nth-child(3):hover { transform: rotate(7deg) translateY(0); }
    .cover-tile__rank::after { position: absolute; inset: 0; display: grid; place-items: center; color: #1a1208; content: attr(data-rank); transform: rotate(-45deg); }
    .cover-fan__caption { margin: 30px 0 0; color: #e2cd9a; text-shadow: 0 0 6px #000, 0 0 12px #000, 0 1px 0 #000; font: 700 11px var(--ui); letter-spacing: .18em; text-align: center; text-transform: uppercase; }

    /* ── Controls ───────────────────────────────────────────────── */
    .cta-button {
      --cut: 13px;
      position: relative;
      isolation: isolate;
      display: inline-flex;
      min-height: 50px;
      align-items: center;
      gap: 12px;
      border: 0;
      background: linear-gradient(160deg, #ffe0a0, #b08848 38%, #5c4220 68%, #d0a458);
      clip-path: polygon(var(--cut) 0, calc(100% - var(--cut)) 0, 100% 50%, calc(100% - var(--cut)) 100%, var(--cut) 100%, 0 50%);
      color: #f0c46e;
      padding: 0 28px;
      font-family: var(--ui);
      font-size: 15px;
      font-weight: 700;
      letter-spacing: .025em;
      text-decoration: none;
      transition: transform .16s ease, filter .16s ease;
    }
    .cta-button::before { position: absolute; inset: 1.5px; z-index: -1; background: linear-gradient(180deg, #1b201c, #090d0b); clip-path: inherit; content: ''; }
    .cta-button:hover { filter: brightness(1.18); transform: translateY(-1px); }
    .cta-button:focus-visible, .related-link:focus-visible, .header-link:focus-visible, .header-nav__link:focus-visible, .brand:focus-visible, .waystone:focus-visible { outline: 2px solid var(--emerald-soft); outline-offset: 4px; }
    .cta-button__arrow { font-family: var(--body); font-size: 19px; }
    .jump-link { color: #d6b878; font-family: var(--ui); font-size: 14px; font-weight: 600; text-underline-offset: 4px; }
    .jump-link:hover { color: var(--gold); }

    .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .filter-list { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 6px 18px; margin: 0; padding: 0; list-style: none; }
    .filter-chip { display: inline-flex; align-items: center; gap: 8px; color: #a9dcc3; font: 600 14px var(--ui); }
    .filter-chip--facet { color: #d8c79f; }
    .filter-chip--exclude { color: #d8a4a4; text-decoration: line-through; text-decoration-color: rgba(216,164,164,.6); }
    .filter-chip__mark { width: 6px; height: 6px; flex: none; border: 1px solid currentColor; background: currentColor; opacity: .7; transform: rotate(45deg); }
    .filter-list--results { margin-top: 14px; }
    .search-recipe { margin-top: 6px; }
    .search-recipe .search-plate { margin-top: 22px; }
    /* The app's Search plate (kmap-relic.css): frame-cta.svg, glowing gold type, glint on hover. */
    .search-plate {
      position: relative; display: inline-flex; height: 60px; align-items: center; justify-content: center; gap: 12px; padding: 0 40px;
      border: 1px solid transparent; border-image: url('/seo-assets/relic/frame-cta.svg') 24 fill / 30px stretch;
      color: #ffd27a; font: 700 20px var(--ui); text-decoration: none; white-space: nowrap;
      text-shadow: 0 0 10px rgba(255,179,71,.45), 0 1px 0 #000;
      filter: drop-shadow(0 0 10px rgba(255,160,50,.28)) drop-shadow(0 3px 4px rgba(0,0,0,.6));
      transition: filter .2s, transform .2s;
    }
    .search-plate svg { width: 20px; height: 20px; flex: none; }
    .search-plate span { position: relative; }
    .search-plate::before {
      position: absolute; inset: 5px 6px; content: ''; pointer-events: none;
      clip-path: polygon(17px 0, calc(100% - 17px) 0, 100% 50%, calc(100% - 17px) 100%, 17px 100%, 0 50%);
      background: linear-gradient(105deg, transparent 36%, rgba(255,241,181,.34) 48%, rgba(121,255,210,.26) 52%, transparent 64%) no-repeat;
      background-size: 250% 100%; background-position: 100% 0;
    }
    .search-plate:hover, .search-plate:focus-visible { color: #ffe3a6; filter: drop-shadow(0 0 16px rgba(255,170,60,.5)) drop-shadow(0 3px 4px rgba(0,0,0,.6)); transform: translateY(-1px); }
    .search-plate:hover::before { animation: seo-glint .55s ease-out forwards; }
    .search-plate:focus-visible { outline: 2px solid var(--emerald-soft); outline-offset: 4px; }
    @keyframes seo-glint { from { background-position: 100% 0; } to { background-position: 0 0; } }

    /* ── Section headings: centred between two bronze rules ─────── */
    .rule-heading { display: grid; grid-template-columns: minmax(24px, 1fr) auto minmax(24px, 1fr); align-items: center; gap: clamp(14px, 3vw, 36px); margin: 0 0 clamp(32px, 4vw, 52px); text-align: center; }
    .rule-heading::before, .rule-heading::after { height: 1px; background: linear-gradient(90deg, transparent, #6d5631 40%, #d9b66f); content: ''; }
    .rule-heading::after { transform: scaleX(-1); }
    .rule-heading h2 { margin: 0; color: #efe2c2; font: 600 clamp(32px, 4vw, 50px)/1.05 var(--display); text-shadow: 0 2px 0 #000; }
    .rule-heading p { margin: 8px 0 0; color: var(--dim); font-size: 13px; letter-spacing: .04em; }
    .rule-heading .eyebrow { justify-content: center; margin-bottom: 8px; }

    /* ── Ranked results: rarity cards set in stone sockets ──────── */
    /* The game leads, the frame recedes: edges are thin and dark, only the ornate corners keep
       their size, the face is plain dark stone-black, and gold is reserved for the score. */
    .games-section { padding-block: clamp(56px, 7vw, 96px) 24px; scroll-margin-top: 24px; }
    .games-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 52px 44px; }
    .game-card { --frame: url('/seo-assets/game-card-frame-uncommon.webp'); --cw: 23px; --ew: 12px; --fo: 3px; --orn: url('/seo-assets/game-card-ornament-uncommon.png'); --ow: 26px; --oh: 22px; --rgb: 32,230,167;
      position: relative; grid-column: span 3; container: card / inline-size; scroll-margin-top: 24px; }
    .game-card:nth-child(1) { grid-column: 1 / -1; --frame: url('/seo-assets/game-card-frame-unique.webp'); --cw: 28px; --ew: 14px; --fo: 6px; --orn: url('/seo-assets/game-card-ornament-unique.png'); --ow: 70px; --oh: 47px; --rgb: 255,166,64; }
    .game-card:nth-child(2), .game-card:nth-child(3) { --frame: url('/seo-assets/game-card-frame-epic.webp'); --cw: 26px; --ew: 13px; --orn: url('/seo-assets/game-card-ornament-epic.png'); --ow: 30px; --oh: 27px; --rgb: 178,112,255; }
    .game-card:nth-child(n+4):nth-child(-n+6) { grid-column: span 2; --frame: url('/seo-assets/game-card-frame-rare.webp'); --cw: 24px; --orn: url('/seo-assets/game-card-ornament-rare.png'); --ow: 28px; --oh: 24px; --rgb: 96,170,255; }
    /* The carved socket: stone floor clipped to the cut, pre-lit 9-slice walls (same art as the app). */
    .game-card::before {
      position: absolute; inset: -14px; z-index: -1; content: ''; pointer-events: none;
      border: 1px solid transparent; padding: 11.5px;
      background:
        linear-gradient(160deg, rgba(214,222,216,.025), transparent 65%),
        url('/seo-assets/stone-socket-floor.webp') var(--fx, 0) var(--fy, 0) / 1024px 1024px repeat,
        #070807;
      background-clip: content-box;
      border-image: url('/seo-assets/card-socket-9slice.webp') 92 fill / 46px stretch;
    }
    /* Compact by default (cover beside the header, body full width); wider cards move the body
       beside the cover. Sized by the card's own width, not the viewport. */
    .game-card__face {
      position: relative; isolation: isolate; overflow: hidden; height: 100%;
      display: grid; grid-template-columns: 76px minmax(0, 1fr); grid-template-areas: "cover head" "body body"; align-items: center; gap: 16px 18px;
      padding: 26px 22px 30px;
      background: radial-gradient(ellipse 70% 60% at 0% 0%, rgba(var(--rgb),.05), transparent 70%), linear-gradient(160deg, #111513, #0a0d0c 60%, #080a09);
    }
    .game-card__frame, .game-card__corners { position: absolute; inset: calc(-1 * var(--fo)); z-index: 4; border: 1px solid transparent; pointer-events: none; }
    .game-card__frame {
      border-image: var(--frame) 128 / var(--ew) stretch;
      filter: brightness(.6) saturate(.55);
      -webkit-mask: linear-gradient(#000 0 0), linear-gradient(#000 0 0) 0 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 0 100% / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 100% / var(--cw) var(--cw) no-repeat;
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0), linear-gradient(#000 0 0) 0 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 0 100% / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 100% / var(--cw) var(--cw) no-repeat;
      mask-composite: exclude;
    }
    .game-card__corners {
      border-image: var(--frame) 128 / var(--cw) stretch;
      filter: brightness(.82) saturate(.75);
      -webkit-mask: linear-gradient(#000 0 0) 0 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 0 100% / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 100% / var(--cw) var(--cw) no-repeat;
      mask: linear-gradient(#000 0 0) 0 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 0 / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 0 100% / var(--cw) var(--cw) no-repeat, linear-gradient(#000 0 0) 100% 100% / var(--cw) var(--cw) no-repeat;
    }
    .game-card__ornament { position: absolute; left: 50%; bottom: calc(-1 * var(--fo) + 3px); z-index: 5; width: var(--ow); height: var(--oh); background: var(--orn) center / contain no-repeat; transform: translate(-50%, 50%); filter: brightness(.85) drop-shadow(0 2px 2px rgba(0,0,0,.8)); pointer-events: none; }
    .game-rank { position: absolute; top: 0; left: 22px; z-index: 6; display: flex; align-items: baseline; justify-content: center; min-width: 30px; height: 34px; padding: 5px 6px 9px; color: #d9c9a2; background: linear-gradient(90deg,#1d1810,#3a2f1c 50%,#1d1810); border-top: 2px solid #8f7444; clip-path: polygon(0 0,100% 0,100% 100%,50% 80%,0 100%); font: 700 13px var(--body); }
    .game-rank span { color: #8f7a52; font-size: 9px; }
    .game-cover { grid-area: cover; align-self: start; width: 100%; height: auto; aspect-ratio: 3/4; border-radius: 3px; background: var(--surface-2); object-fit: cover; box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 14px 28px rgba(0,0,0,.65); }
    .game-cover--empty { display: grid; place-items: center; background: radial-gradient(circle, rgba(32,230,167,.1), transparent 66%), var(--surface); color: rgba(168,128,63,.45); font-family: var(--title); font-size: 18px; }
    .game-head { grid-area: head; display: flex; min-width: 0; flex-direction: column; gap: 10px; overflow-wrap: anywhere; }
    .game-heading { min-width: 0; }
    .game-heading h3 { margin: 0; color: #f6ead0; font: 600 22px/1.08 var(--display); letter-spacing: .005em; text-shadow: 0 2px 10px rgba(0,0,0,.6); }
    .game-heading a { text-decoration: none; }
    .game-heading a:hover { text-decoration: underline; text-decoration-color: rgba(255,255,255,.35); text-underline-offset: 5px; }
    .game-meta { margin: 6px 0 0; color: #ddd0ad; font: 500 14px/1.4 var(--body); }
    .game-platforms { margin: 4px 0 0; color: #8e978f; font: 500 12px/1.4 var(--body); letter-spacing: .02em; }
    /* The score: gold numeral, the one place gold is spent. */
    .game-score { display: flex; flex: none; align-items: center; gap: 10px; }
    .game-score strong { background: linear-gradient(180deg, #fff0c4, #f0c45e 55%, #b4822e); color: transparent; font: 600 30px/1 var(--display); -webkit-background-clip: text; background-clip: text; filter: drop-shadow(0 2px 6px rgba(240,180,60,.25)); }
    .game-score span { color: #b9a77d; font: 600 10px/1.35 var(--body); letter-spacing: .08em; text-transform: uppercase; }
    .game-score--unrated span { color: var(--dim); }
    .game-body { grid-area: body; display: grid; min-width: 0; gap: 16px; align-content: start; }
    .game-summary { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; max-width: 62ch; margin: 0; color: #cfd3cb; font: 15px/1.6 var(--body); }
    /* One gold plate (the app's Search plate), stores as quiet links beside it. */
    .game-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; }
    .search-plate--card { height: 46px; gap: 9px; padding: 0 26px; border-image-width: 24px; font-size: 16px; }
    .search-plate--card svg { width: 16px; height: 16px; }
    .search-plate--card::before { inset: 4px 5px; clip-path: polygon(13px 0, calc(100% - 13px) 0, 100% 50%, calc(100% - 13px) 100%, 13px 100%, 0 50%); }
    .game-stores { display: inline-flex; flex-wrap: wrap; gap: 6px 18px; }
    .store-link { color: #d2cdbd; font: 600 14px var(--body); text-decoration: none; border-bottom: 1px solid rgba(210,205,189,.25); white-space: nowrap; transition: color .15s ease, border-color .15s ease; }
    .store-link span { color: #8e978f; }
    .store-link:hover, .store-link:focus-visible { color: #fff; border-color: rgba(255,255,255,.6); }
    /* Why it matches: closed by default, one click away. */
    .game-details summary { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; color: #9aa59c; font: 600 13px var(--body); list-style: none; }
    .game-details summary::-webkit-details-marker { display: none; }
    .game-details summary::after { width: 6px; height: 6px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; content: ''; transform: translateY(-2px) rotate(45deg); transition: transform .15s ease; }
    .game-details[open] summary::after { transform: translateY(1px) rotate(-135deg); }
    .game-details summary:hover, .game-details[open] summary { color: #e2e4dc; }
    .game-details summary:focus-visible { outline: 2px solid var(--emerald-soft); outline-offset: 3px; }
    .game-facts { display: grid; gap: 8px; margin: 12px 0 0; padding-top: 12px; border-top: 1px solid rgba(255,255,255,.07); }
    .game-fact { display: grid; grid-template-columns: 64px minmax(0, 1fr); align-items: center; gap: 10px; }
    .game-fact dt { color: #8d968f; font: 700 10px var(--body); letter-spacing: .12em; text-transform: uppercase; }
    .game-fact dd { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; }
    .game-fact dd span { padding: 3px 9px; border-radius: 4px; background: rgba(255,255,255,.07); color: #e2e4dc; font: 500 13px/1.35 var(--body); }
    .game-fact--match dd span { background: rgba(32,230,167,.12); color: #a9f0d0; }
    .game-fact--match dd span::before { margin-right: 5px; color: var(--emerald); content: '✓'; font-size: 11px; }
    @container card (min-width: 600px) {
      .game-card__face { grid-template-columns: 116px minmax(0, 1fr); grid-template-areas: "cover head" "cover body"; align-items: start; gap: 18px 26px; padding: 30px 30px 34px; }
      .game-head { flex-direction: row; justify-content: space-between; gap: 18px; }
      .game-heading h3 { font-size: 27px; }
      .game-score strong { font-size: 40px; }
    }
    /* Rank one: the cover large, the score as a headline number. */
    @container card (min-width: 900px) {
      .game-card__face { grid-template-columns: 200px minmax(0, 1fr); gap: 22px 44px; padding: 44px 52px 48px; }
      .game-heading h3 { font-size: clamp(38px, 3.6vw, 52px); }
      .game-meta { margin-top: 10px; font-size: 16px; }
      .game-platforms { font-size: 13px; }
      .game-score { gap: 12px; padding-left: 22px; border-left: 1px solid rgba(240,196,94,.25); }
      .game-score strong { font-size: 64px; }
      .game-score span { font-size: 11px; }
      .game-body { gap: 20px; }
      .game-summary { font-size: 17px; }
      .search-plate--card { height: 54px; padding: 0 34px; border-image-width: 28px; font-size: 18px; }
      .game-rank { left: 34px; min-width: 38px; height: 44px; font-size: 16px; }
    }

    .affiliate-note { max-width: 72ch; margin: 44px auto 0; color: var(--dim); font-size: 12px; line-height: 1.5; text-align: center; }

    .empty-state { display: flex; align-items: center; gap: 22px; margin-block: 64px; border: 30px solid transparent; border-image: url('/seo-assets/relic/raster/panel-frame-9slice.webp') 176 / 36px / 3px stretch; background: linear-gradient(rgba(5,11,9,.9),rgba(5,11,9,.95)), url('/seo-assets/relic/raster/relic-chassis.webp') center / cover; padding: 10px 18px; box-shadow: 0 16px 38px rgba(0,0,0,.42); }
    .empty-state__sigil { width: 64px; height: 64px; flex: none; background: url('/seo-assets/relic/raster/corner-medallion.webp') center / contain no-repeat; }
    .empty-state h2 { margin-bottom: 0; font: 600 clamp(26px, 3vw, 34px) var(--display); }
    .empty-state p:last-of-type { margin: 8px 0 0; color: var(--muted); }

    /* ── Crossroads: related guides and the method ─────────────── */
    .crossroads { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(300px, .8fr); gap: clamp(28px, 4vw, 56px); align-items: center; margin-block: clamp(48px, 6vw, 80px) 0; padding: clamp(18px, 2vw, 30px); border: 40px solid transparent; border-image: url('/seo-assets/relic/raster/panel-frame-9slice.webp') 176 / 44px / 3px stretch; background: linear-gradient(rgba(5,11,9,.78),rgba(5,11,9,.9)), url('/seo-assets/relic/raster/map-field-v2.webp') center / 768px repeat; box-shadow: 0 22px 50px rgba(0,0,0,.5); }
    .crossroads h2 { margin-bottom: 8px; color: #efe2c2; font: 600 30px var(--display); }
    .related-intro, .method-copy { color: var(--dim); font-size: 14px; line-height: 1.6; }
    .related-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
    /* Waystones: stone plates, the same family as the app's keyword pills. */
    .waystone { --cut: 12px; position: relative; isolation: isolate; display: inline-flex; min-height: 46px; align-items: center; gap: 10px; padding: 0 22px; background: linear-gradient(160deg,#8f7a52,#4a3d26 50%,#a68b57); clip-path: polygon(var(--cut) 0, calc(100% - var(--cut)) 0, 100% 50%, calc(100% - var(--cut)) 100%, var(--cut) 100%, 0 50%); color: #e8dcc0; font: 600 15px var(--ui); text-decoration: none; transition: filter .16s ease, transform .16s ease; }
    .waystone::before { position: absolute; inset: 1.5px; z-index: -1; background: linear-gradient(180deg, rgba(20,24,21,.82), rgba(8,11,10,.92)), url('/seo-assets/archive-tablet-iron.webp') center / 260px; clip-path: inherit; content: ''; }
    .waystone:hover { color: var(--emerald-soft); filter: brightness(1.2); transform: translateY(-1px); }
    .waystone span[aria-hidden] { color: #c9a463; font-size: 12px; }
    .method-card { position: relative; border: 1px solid #5e4f35; background: linear-gradient(160deg, rgba(20,22,19,.86), rgba(8,10,9,.94)), url('/seo-assets/archive-tablet-iron.webp') center / 420px; padding: 26px; box-shadow: inset 0 1px rgba(255,244,204,.08), inset 0 0 26px rgba(0,0,0,.5), 0 12px 24px rgba(0,0,0,.5); }
    .method-list { display: grid; gap: 16px; margin: 20px 0 0; padding: 0; list-style: none; counter-reset: method; }
    .method-list li { position: relative; padding-left: 40px; color: #c3c9c0; font-size: 14px; line-height: 1.55; counter-increment: method; }
    .method-list li::before { position: absolute; top: -2px; left: 0; display: grid; width: 26px; height: 26px; place-items: center; background: url('/seo-assets/wayfinder/arcane/wayfinder-arcane-relit-core-socket.webp') center / contain no-repeat; color: #f4dca5; content: counter(method); font: 700 11px var(--ui); text-shadow: 0 0 3px #000, 0 0 6px #000; }

    /* ── CTA band: full-bleed divination table under a medallion ── */
    .cta-band { position: relative; isolation: isolate; overflow: hidden; margin-top: clamp(64px, 8vw, 112px); padding-block: clamp(72px, 8vw, 120px); text-align: center; background: radial-gradient(ellipse 40% 60% at 50% 50%, rgba(5,11,9,.3), rgba(4,9,8,.9) 75%), linear-gradient(180deg, rgba(3,8,7,.85), transparent 25%, transparent 75%, rgba(3,8,7,.9)), url('/seo-assets/wayfinder/wayfinder-divination-table-v2.webp') center / cover, #0b1410; }
    .cta-band::before { position: absolute; left: 0; right: 0; top: 0; height: 1px; background: linear-gradient(90deg, transparent, #6d5631 18%, #c9a463 50%, #6d5631 82%, transparent); content: ''; }
    .cta-band__medallion { width: 112px; height: 112px; margin: 0 auto 18px; background: url('/seo-assets/relic/raster/corner-medallion.webp') center / contain no-repeat; filter: drop-shadow(0 10px 16px #000) drop-shadow(0 0 22px rgba(32,230,167,.25)); animation: seo-breathe-plain 8s ease-in-out infinite; }
    @keyframes seo-breathe-plain { 50% { transform: scale(1.04); } }
    .cta-band h2 { margin: 0 auto; max-width: 26ch; color: #f1e5c7; font: 600 clamp(34px, 4.4vw, 58px)/1.05 var(--display); text-shadow: 0 2px 0 #000, 0 0 30px rgba(0,0,0,.8); }
    .cta-band p { max-width: 56ch; margin: 16px auto 30px; color: #cfcab8; font: 17px/1.6 var(--ui); text-shadow: 0 1px 8px #000; }

    .site-footer { padding: 36px 0 44px; border-top: 1px solid rgba(168,128,63,.22); background: linear-gradient(rgba(3,8,7,.82), rgba(3,8,7,.95)); color: var(--dim); font-size: 12px; line-height: 1.7; text-align: center; }
    .site-footer a { color: #cbb47e; text-underline-offset: 3px; }

    @media (max-width: 900px) {
      .hero__grid { grid-template-columns: minmax(0, 1fr); min-height: 0; padding-top: 12px; gap: 0; }
      .hero__stage { order: -1; margin-block: 0 22px; }
      .hero::before { top: 0; right: -30vw; width: 130vw; transform: none; opacity: .45; }
      .hero { background: linear-gradient(180deg, rgba(4,11,9,.4), rgba(3,9,7,.92) 48%), url('/seo-assets/relic/raster/map-field-v2.webp') center / 768px repeat, #0c1511; }
      .games-grid { grid-template-columns: minmax(0, 1fr); gap: 44px; }
      .game-card, .game-card:nth-child(n) { grid-column: 1 / -1; }
      .crossroads { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 560px) {
      .site-header__inner { min-height: 62px; }
      .brand__tagline, .header-nav__link { display: none; }
      .header-link { font-size: 13px; }
      .breadcrumb { font-size: 12px; }
      h1 { font-size: clamp(32px, 9.5vw, 42px); }
      .hero-actions { align-items: stretch; flex-direction: column; }
      .cta-button, .search-plate { justify-content: center; }
      .search-plate { display: flex; }
      .jump-link { text-align: center; }
      .game-card__face { padding: 26px 18px 30px; }
      .game-rank { left: 14px; }
      .search-plate--card { flex: 1 1 100%; }
      .crossroads { border-width: 28px; border-image-width: 30px; padding: 8px 4px; }
      .waystone { min-height: 40px; padding: 0 16px; font-size: 14px; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after { transition-duration: .01ms !important; animation: none !important; }
      .ambient { display: none; }
    }
`;
