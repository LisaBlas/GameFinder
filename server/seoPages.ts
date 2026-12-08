export interface SeoFilter {
  category: "Keywords" | "genres" | "platforms" | "themes" | "Game Mode" | "Perspective";
  id: number;
  name: string;
  mode?: "include" | "exclude";
}

export interface SeoPage {
  slug: string;
  title: string;
  description: string;
  intro: string;
  filters: SeoFilter[];
  relatedSlugs: string[];
  searchLabel?: string;
  /** "like" = /games-like/<slug> page seeded from one game; default is /best/<slug>. */
  kind?: "best" | "like";
  /** For "like" pages: the seed game, left out of its own results. */
  seedGameId?: number;
}

export const seoPagePath = (page: Pick<SeoPage, "slug" | "kind">) =>
  `/${page.kind === "like" ? "games-like" : "best"}/${page.slug}`;

/** Key for seo_page_cache; "like" pages are prefixed so they cannot collide with /best/ slugs. */
export const seoCacheKey = (page: Pick<SeoPage, "slug" | "kind">) =>
  page.kind === "like" ? `like:${page.slug}` : page.slug;

const toSlug = (name: string) =>
  name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

export function buildAppUrl(filters: SeoFilter[], sort = "relevance"): string {
  const params = new URLSearchParams();

  const kwInclude = filters
    .filter((f) => f.category === "Keywords" && f.mode !== "exclude")
    .map((f) => toSlug(f.name));
  const kwExclude = filters
    .filter((f) => f.category === "Keywords" && f.mode === "exclude")
    .map((f) => toSlug(f.name));

  if (kwInclude.length) params.set("kw", kwInclude.join(","));
  if (kwExclude.length) params.set("kw-ex", kwExclude.join(","));

  const categoryParams: Record<string, string> = {
    genres: "genre",
    platforms: "platform",
    themes: "theme",
    "Game Mode": "mode",
    Perspective: "perspective",
  };

  for (const [cat, key] of Object.entries(categoryParams)) {
    const f = filters.find((f) => f.category === cat);
    if (f) params.set(key, String(f.id));
  }

  if (sort && sort !== "relevance") params.set("sort", sort);

  return `/?${params.toString()}`;
}

import { GENERATED_SEO_PAGES } from './generatedSeoPages.js';
import { GAMES_LIKE_PAGES } from './gamesLikePages.js';

const MANUAL_SEO_PAGES: SeoPage[] = [
  {
    slug: "cozy-farming-games",
    title: "Best Cozy Farming Games - Find Your Next Feel-Good Farm",
    description:
      "Discover the best cozy farming games. Filter by mood, mechanics, and platform to find relaxing farm sims, hidden indie gems, and games like Stardew Valley.",
    intro:
      "Looking for a peaceful place to tend crops, raise animals, and build something of your own? Cozy farming games let you unwind at your own pace - no death timers, no pressure, just seasons and soil.",
    filters: [
      { category: "Keywords", id: 24685, name: "cozy" },
      { category: "Keywords", id: 18437, name: "Farming" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "genres", id: 13, name: "Simulator" },
    ],
    relatedSlugs: ["cozy-games", "relaxing-simulation-games", "cute-wholesome-games"],
    searchLabel: "Find cozy farming games",
  },
  {
    slug: "cozy-games",
    title: "Best Cozy Games - Wholesome, Relaxing Games to Unwind With",
    description:
      "Find the best cozy games: wholesome, relaxing, and atmospheric titles across every genre. Use GameFinder's keyword filters to discover your perfect comfort game.",
    intro:
      "Cozy games aren't a genre - they're a feeling. Soft palettes, gentle loops, low stakes, and a world that feels good to inhabit. Whether you want to knit, fish, brew potions, or just wander, there's a cozy game for that.",
    filters: [
      { category: "Keywords", id: 24685, name: "cozy" },
      { category: "Keywords", id: 23931, name: "Wholesome" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
    ],
    relatedSlugs: ["cozy-farming-games", "cute-wholesome-games", "relaxing-simulation-games", "cozy-horror-games", "gardening-games", "witch-games", "village-life-games", "life-sim-games", "calming-games-for-anxiety"],
    searchLabel: "Find cozy games",
  },
  {
    slug: "survival-crafting-games",
    title: "Best Survival Crafting Games - Build, Gather, Survive",
    description:
      "Find the best survival crafting games on PC and console. Filter by keywords like crafting, exploration, and resource management to discover your next base-building obsession.",
    intro:
      "From forest hideouts to space stations, survival crafting games put you against the world with nothing but your wits and a stone axe. Gather, build, explore, and outlast - on your terms.",
    filters: [
      { category: "Keywords", id: 510, name: "Crafting" },
      { category: "Keywords", id: 606, name: "Resource Management" },
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "themes", id: 21, name: "Survival" },
    ],
    relatedSlugs: ["open-world-exploration-games", "colony-builder-games", "base-building-strategy-games"],
    searchLabel: "Find survival crafting games",
  },
  {
    slug: "roguelike-games",
    title: "Best Roguelike Games - Permadeath, Procedural, Pure Replayability",
    description:
      "Discover the best roguelike games with true permadeath and procedurally generated levels. GameFinder lets you filter by mechanics, setting, and mood to find your perfect run.",
    intro:
      "Every run is different. Every death is a lesson. Roguelikes are built on consequence, discovery, and the dopamine hit of finally clearing that floor you've failed thirty times.",
    filters: [
      { category: "Keywords", id: 416, name: "Roguelike" },
      { category: "Keywords", id: 2228, name: "Dungeon Crawler" },
    ],
    relatedSlugs: ["roguelite-games", "permadeath-games", "dungeon-crawler-rpg-games"],
    searchLabel: "Find roguelike games",
  },
  {
    slug: "roguelite-games",
    title: "Best Roguelite Games - Run-Based Games with Persistent Progress",
    description:
      "Find the best roguelite games where each run builds toward long-term progression. From deck-builders to action games, discover titles with just the right amount of permanent unlock.",
    intro:
      "Roguelites keep the random runs and punishing loops of roguelikes, but add a hook that keeps you coming back: permanent upgrades, unlockable characters, and a meta-layer that rewards persistence.",
    filters: [
      { category: "Keywords", id: 17292, name: "Roguelite" },
      { category: "Keywords", id: 2228, name: "Dungeon Crawler" },
    ],
    relatedSlugs: ["roguelike-games", "dungeon-crawler-rpg-games", "metroidvania-games"],
    searchLabel: "Find roguelite games",
  },
  {
    slug: "open-world-exploration-games",
    title: "Best Open World Exploration Games - Discover Vast, Living Worlds",
    description:
      "Find the best open world exploration games. Filter by keywords like exploration, atmospheric, and open world to find games that reward wandering off the beaten path.",
    intro:
      "Some of the best gaming moments happen when you ignore the quest marker and just walk. Open world exploration games are built for that feeling - hidden caves, unexpected vistas, and worlds that feel alive.",
    filters: [
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "themes", id: 38, name: "Open world" },
    ],
    relatedSlugs: ["survival-crafting-games", "space-exploration-games", "story-rich-narrative-games"],
    searchLabel: "Find open world games",
  },
  {
    slug: "dark-fantasy-rpg-games",
    title: "Best Dark Fantasy RPG Games - Grim Worlds, Deep Lore, Hard Choices",
    description:
      "Discover the best dark fantasy RPGs. Find games with dark atmosphere, rich magic systems, and morally complex worlds using GameFinder's curated keyword filters.",
    intro:
      "No chosen ones, no happy endings - just a brutal world soaked in lore and consequence. Dark fantasy RPGs reward players who lean into the darkness and dig deep into systems that actually mean something.",
    filters: [
      { category: "Keywords", id: 537, name: "Dark Fantasy" },
      { category: "Keywords", id: 226, name: "Magic" },
      { category: "Keywords", id: 223, name: "Dark" },
      { category: "genres", id: 12, name: "Role-playing (RPG)" },
      { category: "themes", id: 17, name: "Fantasy" },
    ],
    relatedSlugs: ["fantasy-rpg-games", "souls-like-games", "medieval-rpg-games"],
    searchLabel: "Find dark fantasy RPGs",
  },
  {
    slug: "horror-games",
    title: "Best Horror Games - Psychological, Survival, and Atmospheric Scares",
    description:
      "Find the best horror games across every subgenre. From psychological horror to survival horror, use GameFinder's mood and mechanic filters to find something genuinely frightening.",
    intro:
      "The best horror games don't just startle you - they get under your skin and stay there. Whether it's the dread of unseen threats, the slow creep of madness, or a monster that learns your patterns, good horror lingers.",
    filters: [
      { category: "Keywords", id: 131, name: "Psychological horror" },
      { category: "Keywords", id: 1836, name: "Survival Horror" },
      { category: "Keywords", id: 223, name: "Dark" },
      { category: "themes", id: 19, name: "Horror" },
    ],
    relatedSlugs: ["cozy-horror-games", "atmospheric-horror-games", "dark-fantasy-rpg-games"],
    searchLabel: "Find horror games",
  },
  {
    slug: "city-builder-games",
    title: "Best City Builder Games - Plan, Build and Manage Your City",
    description:
      "The best city builder games: city planning, resource management and town building, from medieval villages to sci-fi cities. Filter by era and platform.",
    intro:
      "City builders split into two kinds. Sandbox games let you design freely, with roads, zones and traffic to tune. Scenario games add budgets, disasters and goals. Some focus on supply chains, others on one medieval town. All of them reward patience, planning and the urge to optimize one more district before you log off. Use the filters to pick the era and the depth.",
    filters: [
      { category: "Keywords", id: 3533, name: "City Builder" },
      { category: "Keywords", id: 606, name: "Resource Management" },
      { category: "genres", id: 15, name: "Strategy" },
    ],
    relatedSlugs: ["colony-builder-games", "base-building-strategy-games", "turn-based-strategy-games"],
    searchLabel: "Find city builder games",
  },
  {
    slug: "puzzle-mystery-games",
    title: "Best Mystery Puzzle Games - Detective, Whodunit and Deduction",
    description:
      "The best mystery puzzle games: detective games, whodunits and deduction puzzles. Find mystery games where you gather clues and solve the case yourself.",
    intro:
      "Mystery puzzle games let you solve the case yourself. Some are detective games with interviews and evidence boards, some are whodunits with a closed cast of suspects, and some hide the answer inside object and logic puzzles. The best ones lay out the evidence and trust you to piece it together. Use the filters to choose between a story-led investigation and a harder deduction puzzle.",
    filters: [
      { category: "Keywords", id: 215, name: "detective" },
      { category: "Keywords", id: 1439, name: "Narrative Driven" },
      { category: "genres", id: 9, name: "Puzzle" },
      { category: "themes", id: 43, name: "Mystery" },
    ],
    relatedSlugs: ["story-rich-narrative-games", "mystery-adventure-games", "point-and-click-adventure-games"],
    searchLabel: "Find mystery puzzle games",
  },
  {
    slug: "pixel-art-games",
    title: "Best Pixel Art Games - Stunning Indie Games with Retro Aesthetics",
    description:
      "Discover the best pixel art games across every genre. From action platformers to RPGs and cozy sims, find beautiful pixel games using GameFinder's art style filters.",
    intro:
      "Pixel art isn't nostalgia - it's craft. The best pixel art games use the constraint as a canvas, building worlds with a single tile that other games need a polygon budget to match.",
    filters: [
      { category: "Keywords", id: 1705, name: "Pixel Art" },
      { category: "genres", id: 32, name: "Indie" },
    ],
    relatedSlugs: ["2d-platformer-games", "metroidvania-games", "roguelike-games"],
    searchLabel: "Find pixel art games",
  },
  {
    slug: "cyberpunk-games",
    title: "Best Cyberpunk Games - Neon Dystopias, Hackers, and Corporate Shadows",
    description:
      "Find the best cyberpunk games: neon-lit cities, corporate corruption, and renegade tech. Use GameFinder to filter by setting, atmosphere, and mechanics for your next dystopian fix.",
    intro:
      "Rain-slicked streets, implanted chrome, surveillance capitalism taken to its logical end. Cyberpunk games are about power, identity, and what it means to be human when humanity has a price tag.",
    filters: [
      { category: "Keywords", id: 103, name: "Cyberpunk" },
      { category: "themes", id: 18, name: "Science fiction" },
    ],
    relatedSlugs: ["sci-fi-games", "space-exploration-games", "story-rich-narrative-games"],
    searchLabel: "Find cyberpunk games",
  },
  {
    slug: "souls-like-games",
    title: "Best Souls-like Games - Punishing Combat, Rich Lore, Earned Victory",
    description:
      "Discover the best souls-like games. Filter by combat mechanics, dark atmosphere, and difficulty to find games that punish and reward in equal measure.",
    intro:
      "Souls-likes don't meet you halfway. They demand attention, patience, and a willingness to die until you understand. The reward isn't just progress - it's the satisfaction of finally understanding a world that wanted you to quit.",
    filters: [
      { category: "Keywords", id: 17326, name: "Souls-like" },
      { category: "Keywords", id: 223, name: "Dark" },
      { category: "genres", id: 12, name: "Role-playing (RPG)" },
    ],
    relatedSlugs: ["dark-fantasy-rpg-games", "dungeon-crawler-rpg-games", "parry-games"],
    searchLabel: "Find souls-like games",
  },
  {
    slug: "cozy-horror-games",
    title: "Best Cozy Horror Games - Spooky Vibes Without the Trauma",
    description:
      "Find the best cozy horror games: atmospheric, slightly spooky titles that are more unsettling than terrifying. Perfect for players who love Halloween vibes without jump scares.",
    intro:
      "Not all horror has to be harrowing. Cozy horror games sit in the sweet spot between eerie and inviting - a little spooky, a little melancholy, deeply atmospheric. Think haunted cottages, spirit shops, and autumnal dread.",
    filters: [
      { category: "Keywords", id: 44167, name: "cozy horror" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "themes", id: 19, name: "Horror" },
    ],
    relatedSlugs: ["cozy-games", "horror-games", "atmospheric-horror-games"],
    searchLabel: "Find cozy horror games",
  },
  {
    slug: "medieval-rpg-games",
    title: "Best Medieval RPG Games - Knights, Kingdoms and Sorcery",
    description:
      "The best medieval RPGs: knightly epics, kingdom intrigue, dark sorcery and gritty historical fantasy. Find medieval RPG games by mood, mechanics and platform.",
    intro:
      "Medieval RPGs split into two kinds: historical games with realistic swords, sieges and politics, and fantasy games where magic costs something. Cobblestone streets, flickering torches and feudal intrigue give these worlds weight: history-adjacent settings with rules that feel earned. Use the filters to choose between grounded and magical.",
    filters: [
      { category: "Keywords", id: 151, name: "Medieval" },
      { category: "Keywords", id: 226, name: "Magic" },
      { category: "genres", id: 12, name: "Role-playing (RPG)" },
      { category: "themes", id: 17, name: "Fantasy" },
    ],
    relatedSlugs: ["dark-fantasy-rpg-games", "fantasy-rpg-games", "souls-like-games"],
    searchLabel: "Find medieval RPGs",
  },
  {
    slug: "metroidvania-games",
    title: "Best Metroidvania Games - Interconnected Worlds, Gated Secrets",
    description:
      "Find the best metroidvania games. Filter by exploration mechanics, platform style, and atmosphere to discover games that reward curiosity and backtracking with new paths.",
    intro:
      "A metroidvania is a promise: somewhere behind that locked door is something worth the wait. These games are architectural puzzles disguised as action games, built for players who map as they go.",
    filters: [
      { category: "Keywords", id: 477, name: "Metroidvania" },
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "genres", id: 8, name: "Platform" },
    ],
    relatedSlugs: ["2d-platformer-games", "roguelike-games", "pixel-art-games"],
    searchLabel: "Find metroidvania games",
  },
  {
    slug: "story-rich-narrative-games",
    title: "Best Story-Rich Narrative Games - Games That Stay With You",
    description:
      "Discover the best story-rich games with strong narratives, complex characters, and emotional depth. Use GameFinder to filter by tone, setting, and storytelling style.",
    intro:
      "The games that hit hardest are the ones that trust you with a real story. Narrative-driven games treat player choice and emotional investment as first-class mechanics - and the best ones you don't forget.",
    filters: [
      { category: "Keywords", id: 1439, name: "Narrative Driven" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "genres", id: 31, name: "Adventure" },
    ],
    relatedSlugs: ["mystery-adventure-games", "puzzle-mystery-games", "cyberpunk-games"],
    searchLabel: "Find story-rich games",
  },
  {
    slug: "space-exploration-games",
    title: "Best Space Exploration Games - Infinite Universes to Discover",
    description:
      "Find the best space exploration games. From survival in the void to galaxy-spanning empires, use GameFinder to filter by setting, mechanics, and mood.",
    intro:
      "Space is the ultimate open world - infinite, hostile, and full of things no one has named yet. Space exploration games bottle that feeling: the loneliness, the wonder, and the rare thrill of first contact.",
    filters: [
      { category: "Keywords", id: 974, name: "Space" },
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "themes", id: 18, name: "Science fiction" },
    ],
    relatedSlugs: ["sci-fi-games", "cyberpunk-games", "open-world-exploration-games"],
    searchLabel: "Find space exploration games",
  },
  {
    slug: "colony-builder-games",
    title: "Best Colony Builder Games - Grow Your Settlement From Scratch",
    description:
      "Discover the best colony builder games. Filter by management depth, setting, and survival challenge to find your next settlement sim addiction.",
    intro:
      "You start with nothing and end with a city. Colony builders are about systems talking to systems - food supply, morale, housing, disease - and the satisfaction of watching a civilization emerge from your decisions.",
    filters: [
      { category: "Keywords", id: 31089, name: "colony builder" },
      { category: "Keywords", id: 606, name: "Resource Management" },
      { category: "genres", id: 15, name: "Strategy" },
    ],
    relatedSlugs: ["city-builder-games", "base-building-strategy-games", "survival-crafting-games"],
    searchLabel: "Find colony builder games",
  },
  {
    slug: "relaxing-simulation-games",
    title: "Best Relaxing Simulation Games - Low Stakes, High Satisfaction",
    description:
      "Find the best relaxing simulation games. Whether it's farming, fishing, decorating, or running a shop, use GameFinder to discover sims that feel like a warm cup of tea.",
    intro:
      "Not every game needs to challenge you. The best relaxing sims offer a different kind of engagement: mastery through repetition, satisfaction through small completions, and a world that runs at your speed.",
    filters: [
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "Keywords", id: 43, name: "Life" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "genres", id: 13, name: "Simulator" },
    ],
    relatedSlugs: ["cozy-farming-games", "cozy-games", "cute-wholesome-games"],
    searchLabel: "Find relaxing simulation games",
  },
  {
    slug: "base-building-strategy-games",
    title: "Best Base Building Strategy Games - Fortify, Expand, Defend",
    description:
      "Find the best base building strategy games. Filter by RTS, survival, or tower defense mechanics to discover games that reward planning, expansion, and resilient defense.",
    intro:
      "A good base starts with a plan and ends with a fortress. Base building strategy games are about controlled expansion under pressure - the satisfaction of a well-defended perimeter or a perfectly optimized production line.",
    filters: [
      { category: "Keywords", id: 606, name: "Resource Management" },
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "genres", id: 15, name: "Strategy" },
      { category: "themes", id: 21, name: "Survival" },
    ],
    relatedSlugs: ["colony-builder-games", "city-builder-games", "survival-crafting-games"],
    searchLabel: "Find base building games",
  },
  {
    slug: "mystery-adventure-games",
    title: "Best Mystery Adventure Games - Suspense, Secrets, and Sharp Deduction",
    description:
      "Discover the best mystery adventure games. From noir investigations to supernatural whodunits, filter by theme, tone, and mechanics to find the mystery that pulls you in.",
    intro:
      "Every mystery adventure game is an invitation: here's a world with something hidden, now find it. The best ones don't just deliver a plot - they make you feel the weight of each revelation.",
    filters: [
      { category: "Keywords", id: 215, name: "detective" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "genres", id: 31, name: "Adventure" },
      { category: "themes", id: 43, name: "Mystery" },
    ],
    relatedSlugs: ["puzzle-mystery-games", "story-rich-narrative-games", "point-and-click-adventure-games"],
    searchLabel: "Find mystery adventure games",
  },
  {
    slug: "fantasy-rpg-games",
    title: "Best Fantasy RPG Games - Epic Quests, Deep Lore, Endless Magic",
    description:
      "Find the best fantasy RPGs. Use GameFinder to filter by magic systems, setting, combat style, and tone - from high fantasy epics to low-magic character studies.",
    intro:
      "Fantasy RPGs are built on the oldest genre contract: here is a world more interesting than this one, and you matter in it. From sprawling open worlds to intimate party-based journeys, the magic never gets old.",
    filters: [
      { category: "Keywords", id: 226, name: "Magic" },
      { category: "genres", id: 12, name: "Role-playing (RPG)" },
      { category: "themes", id: 17, name: "Fantasy" },
    ],
    relatedSlugs: ["dark-fantasy-rpg-games", "medieval-rpg-games", "souls-like-games"],
    searchLabel: "Find fantasy RPGs",
  },
  {
    slug: "turn-based-strategy-games",
    title: "Best Turn-Based Strategy Games - Think First, Strike Second",
    description:
      "Discover the best turn-based strategy games. Filter by combat style, setting, and depth to find tactical gems that reward planning over reflexes.",
    intro:
      "Turn-based strategy is chess with consequences. Every decision compounds - the unit you moved two turns ago determines what's possible now. These games reward deliberate thinkers over fast fingers.",
    filters: [
      { category: "genres", id: 16, name: "Turn-based strategy (TBS)" },
      { category: "genres", id: 15, name: "Strategy" },
    ],
    relatedSlugs: ["base-building-strategy-games", "colony-builder-games", "city-builder-games"],
    searchLabel: "Find turn-based strategy games",
  },
  {
    slug: "atmospheric-horror-games",
    title: "Best Atmospheric Horror Games (2026): Dread, Not Jump Scares",
    description:
      "The best atmospheric horror games: slow-building dread, sound design and psychological unease instead of cheap jump scares. Filter by mood and mechanic.",
    intro:
      "The scariest games never show you the monster. Atmospheric horror works through creeping dread - the sound design that makes you afraid to open a door, the level geometry that implies something wrong, the silence before.",
    filters: [
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "Keywords", id: 223, name: "Dark" },
      { category: "Keywords", id: 131, name: "Psychological horror" },
      { category: "themes", id: 19, name: "Horror" },
    ],
    relatedSlugs: ["horror-games", "cozy-horror-games", "story-rich-narrative-games"],
    searchLabel: "Find atmospheric horror games",
  },
  {
    slug: "2d-platformer-games",
    title: "Best 2D Platformer Games - Sharp Controls, Handcrafted Levels",
    description:
      "Discover the best 2D platformer games. From tight precision runs to expansive metroidvania-style explorations, find platformers that feel great to play using GameFinder.",
    intro:
      "A great 2D platformer is about feel as much as design. Every jump should land right, every obstacle should be legible, and the satisfaction of a clean run should make you immediately want to do it again.",
    filters: [
      { category: "Keywords", id: 3014, name: "2D Platformer" },
      { category: "genres", id: 8, name: "Platform" },
    ],
    relatedSlugs: ["metroidvania-games", "parkour-games", "pixel-art-games"],
    searchLabel: "Find 2D platformer games",
  },
  {
    slug: "cute-wholesome-games",
    title: "Best Cute & Wholesome Games - Feel-Good Games for Every Mood",
    description:
      "Find the best cute and wholesome games. Filter by art style, atmosphere, and genre to discover adorable, uplifting games that make you feel good playing them.",
    intro:
      "Sometimes you don't want challenge or story - you want a world that feels safe and kind. Cute and wholesome games offer exactly that: charming art, gentle mechanics, and the uncomplicated joy of a world rooting for you.",
    filters: [
      { category: "Keywords", id: 1387, name: "Cute" },
      { category: "Keywords", id: 23931, name: "Wholesome" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "genres", id: 32, name: "Indie" },
    ],
    relatedSlugs: ["cozy-games", "cozy-farming-games", "relaxing-simulation-games"],
    searchLabel: "Find cute wholesome games",
  },
  {
    slug: "dungeon-crawler-rpg-games",
    title: "Best Dungeon Crawler RPG Games - Loot Deep, Die Memorably",
    description:
      "Find the best dungeon crawler RPGs. Filter by combat, loot systems, and depth to discover turn-based classics, action dungeon crawlers, and everything between.",
    intro:
      "Dungeon crawlers are about descending - deeper floors, better loot, harder enemies, and the ever-present question of how far you can push your luck before you need to head back up.",
    filters: [
      { category: "Keywords", id: 2228, name: "Dungeon Crawler" },
      { category: "genres", id: 12, name: "Role-playing (RPG)" },
    ],
    relatedSlugs: ["roguelike-games", "roguelite-games", "dark-fantasy-rpg-games"],
    searchLabel: "Find dungeon crawler RPGs",
  },
  {
    slug: "sci-fi-games",
    title: "Best Sci-Fi Games - Futures Worth Exploring",
    description:
      "Discover the best science fiction games across every genre. From space operas to hard sci-fi simulations, use GameFinder to filter by setting, tone, and gameplay style.",
    intro:
      "Science fiction games ask the best questions. What does humanity look like with a few more centuries of hubris? What happens when the universe is bigger than our comprehension? What does it cost to survive the future?",
    filters: [
      { category: "Keywords", id: 974, name: "Space" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "themes", id: 18, name: "Science fiction" },
    ],
    relatedSlugs: ["cyberpunk-games", "space-exploration-games", "open-world-exploration-games"],
    searchLabel: "Find sci-fi games",
  },
  {
    slug: "point-and-click-adventure-games",
    title: "Best Point-and-Click Adventure Games - Classic Puzzles, Timeless Stories",
    description:
      "Find the best point-and-click adventure games. From golden-era classics to modern narrative adventures, discover games where story and puzzle design take center stage.",
    intro:
      "Point-and-click adventures are built on patience, observation, and the particular pleasure of combining the right two things in the right order. Old genre, timeless appeal - especially when the writing is sharp.",
    filters: [
      { category: "Keywords", id: 1439, name: "Narrative Driven" },
      { category: "genres", id: 2, name: "Point-and-click" },
      { category: "themes", id: 43, name: "Mystery" },
    ],
    relatedSlugs: ["mystery-adventure-games", "puzzle-mystery-games", "story-rich-narrative-games"],
    searchLabel: "Find point-and-click adventures",
  },
  // --- Priority 2: Mechanic-Based Pages ---
  {
    slug: "parry-games",
    title: "Best Parry Games - Master Timing, Punish Every Attack",
    description:
      "Find the best parry games where reading and countering attacks is the core skill. From tight action games to deep combat systems, discover titles built around the perfect parry.",
    intro:
      "A well-timed parry is one of gaming's best feelings - the precise moment of reading an attack, committing to the window, and turning your enemy's aggression against them. Parry games build entire combat philosophies around this single mechanic.",
    filters: [
      { category: "Keywords", id: 5019, name: "Parry" },
    ],
    relatedSlugs: ["souls-like-games", "melee-games", "duels-games"],
    searchLabel: "Find parry games",
  },
  {
    slug: "ragdoll-physics-games",
    title: "Best Ragdoll Physics Games - Gloriously Unpredictable",
    description:
      "Discover the best ragdoll physics games where real-time physics simulation drives the action. From comedy chaos to precision challenges, find games where no two moments ever play the same.",
    intro:
      "Ragdoll physics games are honest about what they are: a love letter to beautiful chaos. When a body flails perfectly off a ledge or a stack of enemies collapses in just the right way, no animation could ever plan it. The best ones build challenge and comedy in equal measure around that unpredictability.",
    filters: [
      { category: "Keywords", id: 4770, name: "Ragdoll Physics" },
      { category: "Keywords", id: 287, name: "Physics-Focus" },
    ],
    relatedSlugs: ["physics-games", "physics-puzzle-games", "parkour-games"],
    searchLabel: "Find ragdoll physics games",
  },
  {
    slug: "bullet-time-games",
    title: "Best Bullet Time Games - Slow Time, Own the Moment",
    description:
      "Find the best bullet time games where slowing time is a core combat mechanic. Discover action games that turn chaos into choreography when the world grinds to a halt.",
    intro:
      "Bullet time turns panic into mastery. When the world slows to a crawl and you have just enough time to see every bullet, line up every shot, and step between the gaps - that's when action games feel like ballet. These titles were built around that specific power fantasy.",
    filters: [
      { category: "Keywords", id: 1309, name: "Bullet Time" },
    ],
    relatedSlugs: ["parry-games", "melee-games", "souls-like-games"],
    searchLabel: "Find bullet time games",
  },
  {
    slug: "parkour-games",
    title: "Best Parkour Games - Flow State, Open Cities, Mastered Movement",
    description:
      "Discover the best parkour games. Filter by setting, movement system, and platform to find games that make traversal feel like an art form worth mastering.",
    intro:
      "Parkour games are about flow state - reading a rooftop and moving through it without breaking stride. At their best, the city becomes a canvas and the movement system is your brush. These are games where getting from A to B is the whole point.",
    filters: [
      { category: "Keywords", id: 390, name: "Parkour" },
    ],
    relatedSlugs: ["wall-jump-games", "grapple-games", "2d-platformer-games"],
    searchLabel: "Find parkour games",
  },
  {
    slug: "wall-jump-games",
    title: "Best Wall Jump Games - Defy Gravity, Master the Climb",
    description:
      "Find the best wall jump games where vertical movement and wall-based traversal are core mechanics. Discover platformers and action games that turn every surface into a launchpad.",
    intro:
      "Wall jumping is the platformer's second language. It opens vertical space, rewards mastery, and reframes every surface as a possibility. The best wall jump games design entire levels around this extra dimension - teaching you to think in angles, not just directions.",
    filters: [
      { category: "Keywords", id: 2155, name: "Wall Jump" },
    ],
    relatedSlugs: ["parkour-games", "grapple-games", "metroidvania-games"],
    searchLabel: "Find wall jump games",
  },
  {
    slug: "grapple-games",
    title: "Best Grapple Hook Games - Swing, Pull, Own the Space",
    description:
      "Find the best grapple hook games where mobility and momentum define the experience. Discover games where mastering the grapple transforms every level into a physics playground.",
    intro:
      "A good grapple hook changes how you read space. Every surface becomes a possible anchor, every gap a trajectory to solve. Grapple games reward spatial instinct and the specific thrill of a perfectly timed swing - or a perfectly timed yank.",
    filters: [
      { category: "Keywords", id: 4903, name: "Grapple" },
      { category: "Keywords", id: 390, name: "Parkour" },
    ],
    relatedSlugs: ["parkour-games", "wall-jump-games", "2d-platformer-games"],
    searchLabel: "Find grapple hook games",
  },
  {
    slug: "music-rhythm-games",
    title: "Best Rhythm Games - Music Games Where You Play the Beat",
    description:
      "The best rhythm games and music games: beat-matching arcade games, rhythm action, and story games where the soundtrack is the mechanic. Filter by platform and style.",
    intro:
      "Rhythm games close the distance between listener and player. Some are arcade games with strict timing and score chasing. Others mix rhythm with action, adventure or puzzle play, so the beat drives movement and combat. When inputs lock to the music, every note you hit feels musical. Use the filters to choose between a high-precision challenge and a relaxed musical experience.",
    filters: [
      { category: "Keywords", id: 4137, name: "Music & Rhythm" },
      { category: "Keywords", id: 1687, name: "Music Based" },
    ],
    relatedSlugs: ["bullet-time-games", "relaxing-simulation-games", "pixel-art-games"],
    searchLabel: "Find music rhythm games",
  },
  {
    slug: "permadeath-games",
    title: "Best Permadeath Games - Every Life Counts, Every Death Is Final",
    description:
      "Find the best permadeath games where dying means starting over. Discover roguelikes, survival games, and tactical titles where permanent consequences sharpen every decision.",
    intro:
      "Permadeath makes everything matter. When a death ends the run, each resource becomes precious, each piece of information becomes currency, and every room you enter is a genuine risk assessment. These games demand respect from the player - and return it in full.",
    filters: [
      { category: "Keywords", id: 578, name: "Permadeath" },
    ],
    relatedSlugs: ["roguelike-games", "roguelite-games", "souls-like-games"],
    searchLabel: "Find permadeath games",
  },
  {
    slug: "gore-games",
    title: "Best Gore Games - Visceral, Brutal, Unfiltered Combat",
    description:
      "Find the best gore games with intense, visceral violence and brutal combat. Discover games that use gore as meaningful feedback, not just spectacle.",
    intro:
      "The best gore games use violence as a feedback system. The visual crunch of a well-landed blow, the consequence of a perfectly placed shot, the reminder that the world has weight and your actions have impact. These are games that take their violence seriously as a mechanic.",
    filters: [
      { category: "Keywords", id: 1308, name: "Gore" },
      { category: "Keywords", id: 129, name: "Bloody" },
    ],
    relatedSlugs: ["souls-like-games", "dark-fantasy-rpg-games", "horror-games"],
    searchLabel: "Find gore games",
  },
  {
    slug: "physics-games",
    title: "Best Physics Games - Sandbox, Puzzle and Simulation",
    description:
      "Discover the best physics games and physics-driven games. Find sandbox, simulation, and action titles where realistic physics isn't just visual polish - it's the core system you play with.",
    intro:
      "In the best physics games, the engine is the designer. Mass, friction, and momentum create emergent scenarios no level designer could script. These are games where you prod the system and then ride whatever chaos comes back at you.",
    filters: [
      { category: "Keywords", id: 287, name: "Physics-Focus" },
    ],
    relatedSlugs: ["ragdoll-physics-games", "physics-puzzle-games", "destructible-environment-games"],
    searchLabel: "Find physics games",
  },
  {
    slug: "physics-puzzle-games",
    title: "Best Physics Puzzle Games - Think in Forces, Solve with Gravity",
    description:
      "Find the best physics puzzle games. Discover titles where mass, momentum, and gravity are your tools - and the solution only reveals itself once you understand the underlying system.",
    intro:
      "Physics puzzle games make you think in forces. Every object has mass, every surface has friction, and the gap between your current state and the solution is an equation waiting to be solved intuitively. The moment it clicks feels less like solving a puzzle and more like understanding a rule of the universe.",
    filters: [
      { category: "Keywords", id: 2451, name: "Physics" },
      { category: "Keywords", id: 287, name: "Physics-Focus" },
    ],
    relatedSlugs: ["physics-games", "ragdoll-physics-games", "puzzle-mystery-games"],
    searchLabel: "Find physics puzzle games",
  },
  {
    slug: "destructible-environment-games",
    title: "Best Destructible Environment Games - Wreck It, Reroute Everything",
    description:
      "Find the best games with destructible environments. Discover action, strategy, and sandbox titles where breaking the world open is as important as navigating it.",
    intro:
      "Destructible environments change the contract. When walls can be broken, cover is temporary, and every path is one explosion away from a new shortcut. The best games with destructible environments reward creativity - sometimes the most powerful move is just making a new door.",
    filters: [
      { category: "Keywords", id: 5453, name: "Destructible Environment" },
    ],
    relatedSlugs: ["physics-games", "physics-puzzle-games", "ragdoll-physics-games"],
    searchLabel: "Find destructible environment games",
  },
  {
    slug: "time-travel-games",
    title: "Best Time Travel Games - Rewrite the Timeline, Unravel the Past",
    description:
      "Discover the best time travel games. From puzzle mechanics built on rewinding seconds to narrative epics about reshaping history, find games that make time a first-class design element.",
    intro:
      "Time travel games ask an impossible question and then dare you to answer it. Whether you're rewinding a few seconds to undo a mistake or reshaping an entire timeline, the best ones use the mechanic to make choices feel consequential in ways linear games can't reach.",
    filters: [
      { category: "Keywords", id: 170, name: "Time Travel" },
    ],
    relatedSlugs: ["puzzle-mystery-games", "story-rich-narrative-games", "physics-puzzle-games"],
    searchLabel: "Find time travel games",
  },
  {
    slug: "melee-games",
    title: "Best Melee Combat Games - Up Close, No Distance, Pure Skill",
    description:
      "Find the best melee combat games. Filter by combat system, setting, and difficulty to discover games that make close-quarters fighting feel real, readable, and deeply satisfying.",
    intro:
      "Melee combat strips away distance and forces a direct confrontation with design. Hitboxes, timing windows, combo systems, and the geometry of positioning - when it works, close-quarters combat is one of the most readable and satisfying feedback loops in all of games.",
    filters: [
      { category: "Keywords", id: 4891, name: "Melee" },
    ],
    relatedSlugs: ["parry-games", "duels-games", "souls-like-games"],
    searchLabel: "Find melee combat games",
  },
  {
    slug: "martial-arts-games",
    title: "Best Martial Arts Games - Discipline, Technique, and Controlled Violence",
    description:
      "Discover the best martial arts games. From stylized brawlers to grounded technical fighters, find games where martial arts is the core identity - not just a skin on generic combat.",
    intro:
      "The best martial arts games understand that technique is the point. Not just button chains, but the weight of a well-executed throw, the satisfaction of a counter that lands exactly right, and worlds built around the culture and discipline behind the fighting style.",
    filters: [
      { category: "Keywords", id: 61, name: "Martial Arts" },
      { category: "Keywords", id: 4891, name: "Melee" },
    ],
    relatedSlugs: ["melee-games", "parry-games", "duels-games"],
    searchLabel: "Find martial arts games",
  },
  {
    slug: "duels-games",
    title: "Best Duel Games - Dueling Games Where Every Move Counts",
    description:
      "The best duel games and dueling games: one-on-one combat, swordfighting sims and honor-based showdowns. Find games where every duel feels like chess at speed.",
    intro:
      "Duel games put you one-on-one with no allies and no cover. Some are sword-fighting sims with directional blocks and parries, others are standoffs, fighting games or boss duels. A duel is the purest form of combat: two opponents reading each other until one makes the decisive mistake. The best games build the whole design around that tension.",
    filters: [
      { category: "Keywords", id: 4860, name: "Duels" },
      { category: "Keywords", id: 4891, name: "Melee" },
    ],
    relatedSlugs: ["parry-games", "melee-games", "martial-arts-games"],
    searchLabel: "Find dueling games",
  },

  // --- Vibe / Mood / Niche Pages (targeting long-tail discovery queries) ---
  {
    slug: "cat-games",
    title: "Best Cat Games - Play as a Cat, See the World Differently",
    description:
      "Find the best games where you play as a cat. From cozy exploration to platformers and life sims, discover games that let you see the world through feline eyes.",
    intro:
      "Cats move through the world on their own terms - curious, unhurried, entirely unbothered. The best cat games capture that feeling: tight spaces to squeeze through, high ledges to claim, and a world that's been rebuilt to fit a smaller, weirder perspective. Whether you're a street cat navigating a neon city or a magical familiar with its own agenda, these are games that understand what it means to be feline.",
    filters: [
      { category: "Keywords", id: 570, name: "cats" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "genres", id: 32, name: "Indie" },
    ],
    relatedSlugs: ["animal-games", "cute-wholesome-games", "cozy-games", "peaceful-exploration-games"],
    searchLabel: "Find cat games",
  },
  {
    slug: "no-combat-games",
    title: "Best Games With No Combat - Explore, Create, and Just Be",
    description:
      "Find the best games with no combat: peaceful, stress-free titles focused on exploration, creativity, and atmosphere. No fighting, no death — just a world worth inhabiting.",
    intro:
      "Not every game needs an enemy. The best no-combat games prove that tension, stakes, and satisfaction can come from something other than fighting - a puzzle that won't resolve, a world that keeps revealing itself, a relationship that takes time to build. These are games that ask you to slow down and pay attention instead of react.",
    filters: [
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "Keywords", id: 23931, name: "Wholesome" },
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "genres", id: 32, name: "Indie" },
    ],
    relatedSlugs: ["peaceful-exploration-games", "cozy-games", "calming-games-for-anxiety", "relaxing-simulation-games"],
    searchLabel: "Find no-combat games",
  },
  {
    slug: "cooking-games",
    title: "Best Cooking Games - Chop, Season, and Plate to Perfection",
    description:
      "Discover the best cooking games: frantic kitchen sims, cozy recipe crafters, and culinary adventures. Find games where food is the mechanic, not just the backdrop.",
    intro:
      "Cooking games are about reading systems under pressure - or at your own pace. At one end, the ticket is already burning and three more just came in. At the other, you're harvesting ingredients at dusk and experimenting with recipes that feel genuinely yours. Both are satisfying in ways that reach beyond the screen.",
    filters: [
      { category: "Keywords", id: 758, name: "cooking" },
      { category: "Keywords", id: 994, name: "management" },
    ],
    relatedSlugs: ["shopkeeper-games", "village-life-games", "cozy-farming-games", "relaxing-simulation-games"],
    searchLabel: "Find cooking games",
  },
  {
    slug: "calming-games-for-anxiety",
    title: "Best Calming Games for Anxiety - Low Stakes, High Peace",
    description:
      "Find the best calming games for anxiety: slow-paced, wholesome, and stress-free titles that help you decompress. Curated by mood, not just genre.",
    intro:
      "Some games are made to wind you down. No punishing difficulty, no dread, no pressure to perform - just a world that runs at a pace you can breathe inside. These games treat calmness as a design principle: gentle audio, forgiving mechanics, and environments that feel like a deep exhale. Good for anxiety, good for tired evenings, good for any moment that needs to slow down.",
    filters: [
      { category: "Keywords", id: 24685, name: "cozy" },
      { category: "Keywords", id: 23931, name: "Wholesome" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
    ],
    relatedSlugs: ["cozy-games", "no-combat-games", "relaxing-simulation-games", "cute-wholesome-games"],
    searchLabel: "Find calming games",
  },
  {
    slug: "animal-games",
    title: "Best Animal Games - Play as a Cat, Fox, Bird and More",
    description:
      "The best animal games: play as an animal, raise pets, or care for wildlife. Find games where you play as a cat, fox, bird or deer, and cozy animal sims.",
    intro:
      "Animal games fall into three groups: games where you play as the animal, games where you care for animals such as pets, farms and sanctuaries, and games where an animal is your companion. This page leans toward the first group. Playing as an animal changes everything. The scale of the world shifts, the movement rules change, and what matters is different: warmth, territory, instinct. The best of these games build an experience that could not work any other way.",
    filters: [
      { category: "Keywords", id: 153, name: "animals" },
      { category: "Keywords", id: 1115, name: "animal-based" },
      { category: "genres", id: 32, name: "Indie" },
    ],
    relatedSlugs: ["cat-games", "cute-wholesome-games", "peaceful-exploration-games", "cozy-games"],
    searchLabel: "Find animal games",
  },
  {
    slug: "gardening-games",
    title: "Best Gardening Games (2026): Cozy Plant & Grow Sims",
    description:
      "The best gardening games: cozy sims where you plant, tend and watch things grow. Filter by mood and mechanics to find your ideal relaxing garden game.",
    intro:
      "Gardening games understand a particular kind of satisfaction - the one that comes from patience rewarded. You plant something, tend it over time, and eventually something beautiful exists that wasn't there before. These games are built for players who want to feel productive without pressure, and creative without stakes.",
    filters: [
      { category: "Keywords", id: 976, name: "gardening" },
      { category: "Keywords", id: 24685, name: "cozy" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "genres", id: 13, name: "Simulator" },
    ],
    relatedSlugs: ["cozy-farming-games", "village-life-games", "relaxing-simulation-games", "no-combat-games", "cozy-games"],
    searchLabel: "Find gardening games",
  },
  {
    slug: "witch-games",
    title: "Best Witch Games - Cast Spells, Brew Potions, Bend Reality",
    description:
      "Discover the best witch games: magical RPGs, cozy potion crafters, and dark fantasy tales where you're the one with the power. Filter by tone, setting, and spell system.",
    intro:
      "Witch games sit at an interesting intersection: they can be cozy or terrifying, playful or deeply serious. What connects them is agency - the specific kind that comes from knowing how the world's hidden rules work and choosing how to use them. Whether you're running an apothecary in a sleepy village or reshaping reality itself, these are games about power on your own terms.",
    filters: [
      { category: "Keywords", id: 1180, name: "witches" },
      { category: "Keywords", id: 226, name: "Magic" },
      { category: "genres", id: 12, name: "Role-playing (RPG)" },
      { category: "themes", id: 17, name: "Fantasy" },
    ],
    relatedSlugs: ["fantasy-rpg-games", "cozy-horror-games", "dark-fantasy-rpg-games", "shopkeeper-games", "cozy-games"],
    searchLabel: "Find witch games",
  },
  {
    slug: "ghost-games",
    title: "Best Ghost Games - Haunted Houses, Ghost Hunts and Spirit Worlds",
    description:
      "The best ghost games: play as a ghost, hunt ghosts, or investigate hauntings. Spooky, atmospheric and story-driven ghost games, filtered by tone and platform.",
    intro:
      "Ghost games let you play three roles: the ghost doing the haunting, the investigator hunting one, or the person trying to understand a haunting. They sit between horror and melancholy. At their best they use the supernatural to explore loss, unfinished business and a world you no longer fully belong to. Use the filters to choose between scary and gentle.",
    filters: [
      { category: "Keywords", id: 16, name: "ghosts" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "themes", id: 19, name: "Horror" },
    ],
    relatedSlugs: ["horror-games", "atmospheric-horror-games", "cozy-horror-games", "story-rich-narrative-games"],
    searchLabel: "Find ghost games",
  },
  {
    slug: "village-life-games",
    title: "Best Village Life Games - Small Town, Slower Pace, Big Heart",
    description:
      "Discover the best village life games: cozy sims where you build relationships, tend to a community, and find meaning in small-town rhythms. No combat, just life.",
    intro:
      "Village life games are about the texture of ordinary things. The baker who remembers your order, the seasons that change how your day feels, the sense that the place you're in has a history you're slowly becoming part of. These games find drama in domesticity - and for the right player, nothing is more compelling.",
    filters: [
      { category: "Keywords", id: 1151, name: "village" },
      { category: "Keywords", id: 43, name: "life simulation" },
      { category: "Keywords", id: 24685, name: "cozy" },
      { category: "genres", id: 13, name: "Simulator" },
    ],
    relatedSlugs: ["cozy-farming-games", "relaxing-simulation-games", "gardening-games", "shopkeeper-games", "cozy-games"],
    searchLabel: "Find village life games",
  },
  {
    slug: "dragon-games",
    title: "Best Dragon Games - Play as a Dragon, Ride One or Fight One",
    description:
      "The best dragon games: play as a dragon, ride or raise dragons, or fight them. Find dragon games by genre, from fantasy RPGs and flight games to strategy.",
    intro:
      "Dragon games give the creature one of three roles. In some you are the dragon, with flight, fire breath and the scale of your own wingspan. In others you ride, hatch or raise one. In the rest, dragons are the enemy, from a single boss to a world built around them. The best games make the dragon feel like part of the world's logic, not just a big target. Use the filters to pick the role and the genre.",
    filters: [
      { category: "Keywords", id: 332, name: "dragons" },
      { category: "Keywords", id: 1065, name: "dragon" },
      { category: "Keywords", id: 226, name: "Magic" },
      { category: "themes", id: 17, name: "Fantasy" },
    ],
    relatedSlugs: ["fantasy-rpg-games", "dark-fantasy-rpg-games", "medieval-rpg-games", "open-world-exploration-games"],
    searchLabel: "Find dragon games",
  },
  {
    slug: "pirate-games",
    title: "Best Pirate Games - Sail the Seas and Claim What's Yours",
    description:
      "Discover the best pirate games: naval combat, treasure hunting, open-world seafaring, and swashbuckling adventure. Filter by tone, setting, and depth to find your perfect pirate tale.",
    intro:
      "Pirate games are built on freedom - the kind that comes from having a ship, a crew, and no fixed route. The best ones understand that the open ocean is a design challenge as much as a setting: it has to feel alive, full of consequence, and genuinely threatening. From naval warfare simulators to lighthearted adventure, the best pirate games make the sea feel worth crossing.",
    filters: [
      { category: "Keywords", id: 4, name: "pirates" },
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "genres", id: 31, name: "Adventure" },
    ],
    relatedSlugs: ["open-world-exploration-games", "space-exploration-games", "story-rich-narrative-games"],
    searchLabel: "Find pirate games",
  },
  {
    slug: "life-sim-games",
    title: "Best Life Sim Games - Live Another Life, Your Way",
    description:
      "The best life simulation games and life sims: build routines, form relationships, manage time and shape a life. Cozy and realistic life sim games to find.",
    intro:
      "Life sims are slow games that ask big questions. What do you do when you have no quest marker? Some let you design a person and a home; others drop you into a village, a job or a new town. The best life simulation games don't fill every moment with content. They give you a world with enough texture that you fill it yourself, and that feels meaningful. Use the filters to choose between cozy and realistic.",
    filters: [
      { category: "Keywords", id: 43, name: "life simulation" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "genres", id: 13, name: "Simulator" },
    ],
    relatedSlugs: ["village-life-games", "cozy-farming-games", "relaxing-simulation-games", "cute-wholesome-games", "cozy-games"],
    searchLabel: "Find life sim games",
  },
  {
    slug: "shopkeeper-games",
    title: "Best Shopkeeper Games - Run Your Shop, Serve the World",
    description:
      "Discover the best shopkeeper games: manage a store, serve customers, price your wares, and build a business from the ground up. Cozy capitalism at its most satisfying.",
    intro:
      "Shopkeeper games understand a specific kind of pleasure: the moment a customer wants exactly what you have, the satisfaction of a well-stocked shelf, the slow growth of a reputation you built yourself. These games put you on the other side of the counter and make the business of running something feel like its own adventure.",
    filters: [
      { category: "Keywords", id: 994, name: "management" },
      { category: "Keywords", id: 1151, name: "village" },
      { category: "Keywords", id: 24685, name: "cozy" },
      { category: "genres", id: 32, name: "Indie" },
    ],
    relatedSlugs: ["village-life-games", "cooking-games", "cozy-farming-games", "witch-games"],
    searchLabel: "Find shopkeeper games",
  },
  {
    slug: "peaceful-exploration-games",
    title: "Best Peaceful Exploration Games - Wonder Without Combat",
    description:
      "Find the best peaceful exploration games: atmospheric, open-ended worlds designed to be walked through and wondered at. No enemies, no pressure — just discovery.",
    intro:
      "Peaceful exploration games give you a world and then trust you with it. No enemy encounter to interrupt a vista, no threat to keep you from following that path into the fog. The best ones understand that curiosity is a mechanic - the desire to see what's over the next hill, or through that doorway, or just around one more bend.",
    filters: [
      { category: "Keywords", id: 72, name: "Exploration" },
      { category: "Keywords", id: 2084, name: "Relaxing" },
      { category: "Keywords", id: 1697, name: "Atmospheric" },
      { category: "Keywords", id: 23931, name: "Wholesome" },
    ],
    relatedSlugs: ["no-combat-games", "open-world-exploration-games", "calming-games-for-anxiety", "cozy-games"],
    searchLabel: "Find peaceful exploration games",
  },
  {
    slug: "viking-games",
    title: "Best Viking Games - Raid, Survive, and Forge Norse Legends",
    description:
      "Discover the best Viking games. From brutal Norse survival to mythological epics and open-world raids, find games that capture the savage poetry of the Viking age.",
    intro:
      "Viking games earn their setting when they understand what made the Norse world compelling: fatalism, ferocity, and a mythology that treats death as another beginning. The best ones don't just use longships and horned helmets as aesthetics — they build a world with the specific weight of a culture that named its storms and believed their gods would eventually lose.",
    filters: [
      { category: "Keywords", id: 1095, name: "vikings" },
      { category: "Keywords", id: 367, name: "norse mythology" },
      { category: "themes", id: 17, name: "Fantasy" },
    ],
    relatedSlugs: ["dark-fantasy-rpg-games", "medieval-rpg-games", "survival-crafting-games", "open-world-exploration-games"],
    searchLabel: "Find viking games",
  },
  {
    slug: "alchemy-games",
    title: "Best Alchemy Games (2026): Potion Crafting & Brewing RPGs",
    description:
      "Find the best alchemy games: potion crafting, brewing and experimentation systems that drive the whole game. Filter by genre and setting to match your playstyle.",
    intro:
      "Alchemy is one of those RPG systems that separates good games from great ones. Done well, it becomes the loop you're always optimizing — the part of the session you're already planning for before you've finished the current one.",
    filters: [
      { category: "Keywords", id: 2668, name: "Alchemy" },
    ],
    relatedSlugs: ["souls-like-games", "fantasy-rpg-games", "dark-fantasy-rpg-games"],
    searchLabel: "Find alchemy games",
  },
  {
    slug: "soviet-union-games",
    title: "Best Soviet Union Games (2026): USSR & Cold War Settings",
    description:
      "Find the best games set in the Soviet Union: USSR-era strategy, shooters, survival and story games. Filter by genre, tone and mechanics.",
    intro:
      "The best Soviet Union games earn their setting. The historical or speculative context isn't just window dressing — it shapes the mechanics, the stakes, and what the game is actually about.",
    filters: [
      { category: "Keywords", id: 2442, name: "Soviet Union" },
    ],
    relatedSlugs: ["medieval-rpg-games", "open-world-exploration-games", "dark-fantasy-rpg-games"],
    searchLabel: "Find soviet union games",
  },
  {
    slug: "melancholic-games",
    title: "Best Melancholic Games (2026): Sad, Moody & Emotional",
    description:
      "Find the best melancholic games: sad, moody, emotionally heavy games with a tone that lasts. Filter by genre, mechanics and setting.",
    intro:
      "Melancholic games are unified less by what you do than by how they make you feel. The design choices — aesthetic, pacing, narrative — are all pointing toward the same tonal goal. That coherence is what makes them worth finding.",
    filters: [
      { category: "Keywords", id: 42165, name: "Melancholic" },
    ],
    relatedSlugs: ["story-rich-narrative-games", "atmospheric-horror-games", "horror-games"],
    searchLabel: "Find melancholic games",
  },
  {
    slug: "speedrun-games",
    title: "Best Speedrun Games - Built for Fast Runs and Fast Resets",
    description:
      "The best speedrun games: tight movement, short levels, instant restarts and built-in timers. Find speed run games in every genre, from platformers to roguelikes.",
    intro:
      "Speedrunning rewards games with consistent rules, responsive controls and fast restarts. Good speedrun games share those traits: short levels or clear route choices, movement you can master, and no long loading between attempts. Many add a timer, ghost replays or leaderboards. Pair speedrun games with a genre such as platformer or action using the filters.",
    filters: [
      { category: "Keywords", id: 5962, name: "Speedrun" },
    ],
    relatedSlugs: ["precision-platforming-games", "parkour-games", "die-and-retry-games", "2d-platformer-games"],
    searchLabel: "Find speedrun games",
  },
  {
    slug: "wrestling-games",
    title: "Best Wrestling Games - Pro Wrestling, Brawls and Grappling",
    description:
      "The best wrestling games: pro wrestling sims, create-a-wrestler modes, tag-team brawlers and grappling fighters. Filter by platform, genre and play style.",
    intro:
      "Wrestling games cover a wide range: licensed pro wrestling sims with rosters and storylines, arcade brawlers built on slams and tag teams, and management games where you book the show. What links them is grappling. Holds, throws and reversals matter more than long combos. Add a fighting or sports genre in the filters to narrow the list.",
    filters: [
      { category: "Keywords", id: 234, name: "Wrestling" },
    ],
    relatedSlugs: ["boxing-games", "martial-arts-games", "melee-games", "sports-manager-games"],
    searchLabel: "Find wrestling games",
  },
  {
    slug: "horse-games",
    title: "Best Horse Games - Riding, Caring and Racing",
    description:
      "The best horse games: riding sims, horse care and ranch games, racing, and open-world adventures with mounts. Filter by platform and tone.",
    intro:
      "Horse games come in three main types: care and ranch games where you raise and train horses, riding and racing games built around handling, and adventures where a horse is your main way to travel. Some are calm and made for younger players; others focus on open-world exploration or mounted combat. Use the filters to pick the tone you want.",
    filters: [
      { category: "Keywords", id: 44765, name: "Horse" },
    ],
    relatedSlugs: ["pets-games", "animal-games", "horse-archery-games", "wild-west-games", "cozy-farming-games"],
    searchLabel: "Find horse games",
  },
  {
    slug: "monster-truck-games",
    title: "Best Monster Truck Games - Crush, Race and Stunt",
    description:
      "The best monster truck games: arena stunt racing, freestyle, off-road destruction and arcade driving. Filter by platform and play mode.",
    intro:
      "Monster truck games center on big wheels, big jumps and destruction. Most are arcade racers or freestyle stunt games set in arenas, and a few add off-road or demolition modes. Handling is often loose and forgiving, so they suit short sessions. Add a platform or game mode filter to narrow the list.",
    filters: [
      { category: "Keywords", id: 625, name: "Monster Truck" },
    ],
    relatedSlugs: ["truck-games", "rc-vehicle-games", "vehicle-combat-games", "motorcycle-games", "destructible-environment-games"],
    searchLabel: "Find monster truck games",
  },
  {
    slug: "ww1-games",
    title: "Best WW1 Games - Trench Warfare and the Great War",
    description:
      "The best World War 1 games: trench warfare, strategy, shooters, air combat and story games set in the Great War. Find WW1 games by genre and platform.",
    intro:
      "World War 1 games are rarer than World War 2 games, and they tend to focus on what makes the war different: trenches, gas, stalemate and the human cost. You will find first-person shooters, grand strategy, air combat and narrative games told from a soldier's view. Use the filters to choose between action and strategy.",
    filters: [
      { category: "Keywords", id: 29, name: "WW1" },
    ],
    relatedSlugs: ["modern-military-games", "alternative-history-games", "siege-warfare-games", "true-story-games", "naval-warfare-games"],
    searchLabel: "Find WW1 games",
  },
  {
    slug: "skiing-games",
    title: "Best Skiing Games - Ski, Snowboard and Winter Sports",
    description:
      "The best skiing games and ski games: slope racing, freestyle tricks, snowboarding and winter sports sims. Filter by platform and play style.",
    intro:
      "Skiing games range from realistic downhill and slalom sims to arcade freestyle and trick games, and many also cover snowboarding and other winter sports. Some are relaxed open-slope games; others are about timing and clean lines. Filter by platform to see what you can play.",
    filters: [
      { category: "Keywords", id: 917, name: "Skiing" },
    ],
    relatedSlugs: ["skateboard-games", "bicycle-games", "parkour-games", "peaceful-exploration-games", "boxing-games"],
    searchLabel: "Find skiing games",
  },
  {
    slug: "restaurant-games",
    title: "Best Restaurant Games - Cook, Manage and Run Your Own",
    description:
      "The best restaurant games: cooking rush games, restaurant tycoon management and cozy kitchen sims. Find games where you cook, serve and grow a restaurant.",
    intro:
      "Restaurant games split into two styles. Cooking games are fast and about time pressure: take orders, prepare dishes and serve before customers leave. Management games are slower: design the menu, hire staff and grow the business. Cozy versions put atmosphere before pressure. Use the filters to pick the pace.",
    filters: [
      { category: "Keywords", id: 38859, name: "Restaurant" },
    ],
    relatedSlugs: ["cooking-games", "shopkeeper-games", "life-sim-games", "cozy-games", "relaxing-simulation-games"],
    searchLabel: "Find restaurant games",
  },
  {
    slug: "text-adventure-games",
    title: "Best Text Adventure Games - Interactive Fiction and Parser Games",
    description:
      "The best text adventure games: interactive fiction, parser games and choice-based stories told mostly in words. Find text adventures by genre and platform.",
    intro:
      "Text adventures tell stories through words. Parser games take typed commands such as \"open door\". Choice-based games let you pick from menus. Both fit mystery, fantasy, horror and comedy, and most are short enough to finish in a few evenings. Use the filters to pick a genre or tone.",
    filters: [
      { category: "Keywords", id: 4260, name: "Text Adventure" },
    ],
    relatedSlugs: ["story-rich-narrative-games", "puzzle-mystery-games", "mystery-adventure-games", "choices-matter-games", "dialogue-choices-games"],
    searchLabel: "Find text adventure games",
  },
  {
    slug: "ancient-egypt-games",
    title: "Best Ancient Egypt Games - Pyramids, Pharaohs and the Nile",
    description:
      "The best Ancient Egypt games: city builders, adventures and strategy games set among pyramids, pharaohs and the Nile. Find Egypt games by genre and platform.",
    intro:
      "Ancient Egypt suits city builders, strategy, adventure and puzzle games, and some mix in myth and the afterlife. Some games aim for history; others use pharaohs and tombs as fantasy. Use the filters to choose between a historical setting and a mythic one.",
    filters: [
      { category: "Keywords", id: 421, name: "Ancient Egypt" },
    ],
    relatedSlugs: ["ancient-rome-games", "ancient-greece-games", "greek-myths-games", "city-builder-games", "prehistoric-games"],
    searchLabel: "Find Ancient Egypt games",
  },
  {
    slug: "sherlock-holmes-games",
    title: "Best Sherlock Holmes Games - Detective Adventures and Case Files",
    description:
      "The best Sherlock Holmes games: detective adventures, investigation puzzles and case-file games built around Holmes's deduction. Find them by platform.",
    intro:
      "Sherlock Holmes games are mostly investigation games. You collect clues, question witnesses and connect evidence to name the culprit. Most are point-and-click or third-person adventures, and some give you a deduction board to link clues yourself. Use the filters to find the ones with real detective work.",
    filters: [
      { category: "Keywords", id: 256, name: "Sherlock Holmes" },
    ],
    relatedSlugs: ["mystery-adventure-games", "puzzle-mystery-games", "point-and-click-adventure-games", "victorian-games", "from-a-book-games"],
    searchLabel: "Find Sherlock Holmes games",
  },
  {
    slug: "scp-games",
    title: "Best SCP Games - Containment, Horror and Foundation Lore",
    description:
      "The best SCP games: SCP Foundation horror, containment breach, monster escape and lore-based games. Find SCP games by genre and scariness.",
    intro:
      "SCP games are based on the SCP Foundation, a shared online fiction project about strange objects and creatures kept in containment. Most are first-person horror games where something has escaped and you must survive or get out. Others are investigation or management games. Use the filters to choose how scary you want it.",
    filters: [
      { category: "Keywords", id: 39890, name: "SCP" },
    ],
    relatedSlugs: ["horror-games", "atmospheric-horror-games", "creepy-games", "backrooms-games", "jump-scares-games"],
    searchLabel: "Find SCP games",
  },
  {
    slug: "slender-games",
    title: "Best Slender Games - Slender Man Horror and Similar Survival Games",
    description:
      "The best Slender games: Slender Man horror, collect-the-pages games and first-person survival where something stalks you in the dark. Find Slender-style games.",
    intro:
      "Slender games come from the Slender Man legend. The classic setup is first person, in a dark forest or building, with no weapons and a figure that stalks you while you collect objects. Many spinoffs and clones copy that structure, and some add story. Use the filters to find the one with the tone you want.",
    filters: [
      { category: "Keywords", id: 19488, name: "Slender" },
    ],
    relatedSlugs: ["horror-games", "creepy-games", "jump-scares-games", "scp-games", "haunted-house-games"],
    searchLabel: "Find Slender games",
  },
  {
    slug: "ancient-china-games",
    title: "Best Ancient China Games - Dynasties, Martial Arts and Imperial History",
    description:
      "The best Ancient China games: dynasty strategy, martial arts, city building and adventures set in imperial China. Find ancient China games by genre and platform.",
    intro:
      "Ancient China games cover dynasties, warring states, martial arts and legend. You will find grand strategy and city building, action games built on martial arts, and adventure and role-playing games that draw on history and myth. Use the filters to choose between a historical setting and a mythic one.",
    filters: [
      { category: "Keywords", id: 1909, name: "Ancient China" },
    ],
    relatedSlugs: ["chinese-myths-games", "ancient-japan-games", "feudal-japan-games", "martial-arts-games", "middle-ages-games"],
    searchLabel: "Find ancient China games",
  },
  {
    slug: "hip-hop-games",
    title: "Best Hip-Hop Games - Rap, Beats and Street Culture",
    description:
      "The best hip-hop games and hip hop games: rap soundtracks, music-making, rhythm games and stories rooted in hip-hop culture. Find them by genre and platform.",
    intro:
      "Hip-hop games use the music in different ways. Some are rhythm or music-making games, some are action or sports games with rap soundtracks, and some tell stories rooted in hip-hop culture. When the soundtrack and the mechanics share the same energy, the result hits differently. Use the filters to choose between playing the music and living in it.",
    filters: [
      { category: "Keywords", id: 2949, name: "Hip-Hop" },
    ],
    relatedSlugs: ["music-rhythm-games", "in-game-radio-games", "rock-games", "j-pop-games", "great-soundtrack-games"],
    searchLabel: "Find hip-hop games",
  },
  {
    slug: "gothic-games",
    title: "Best Gothic Games - Dark Castles, Cathedrals and Gothic Horror",
    description:
      "The best gothic games: dark castles, cathedrals, gothic horror and dark fantasy with a gothic look. Find gothic games by genre and mood.",
    intro:
      "Gothic games use ruined castles, cathedrals, candlelight and decay to set the tone before you touch a control. You will find gothic horror, dark fantasy and action games, and some with a vampire or haunted-manor story. The look and the feel are the same thing. Use the filters to choose between horror and action.",
    filters: [
      { category: "Keywords", id: 423, name: "Gothic" },
    ],
    relatedSlugs: ["atmospheric-horror-games", "dark-fantasy-rpg-games", "victorian-games", "creepy-games", "occult-games"],
    searchLabel: "Find gothic games",
  },
  {
    slug: "from-a-manga-games",
    title: "Best Manga Games - Video Games Based on Manga Series",
    description:
      "The best manga games: video games based on manga series, from fighting and action games to RPGs and adventures. Find manga games by genre and platform.",
    intro:
      "Manga games adapt a series you may already love: fighting games, action and RPG adventures, and story games that retell the plot. The world is already built, so the question is how the game lets you step into it. Use the filters to choose a genre.",
    filters: [
      { category: "Keywords", id: 2648, name: "From a Manga" },
    ],
    relatedSlugs: ["from-a-comic-games", "from-a-cartoon-games", "from-a-book-games", "adapted-to-tv-games", "j-pop-games"],
    searchLabel: "Find manga games",
  },
  {
    slug: "greek-myths-games",
    title: "Best Greek Mythology Games - Gods, Heroes and Monsters",
    description:
      "The best Greek mythology games: gods, heroes, monsters and the underworld in action games, RPGs and strategy. Find Greek myth games by genre and platform.",
    intro:
      "Greek mythology gives games gods, heroes, monsters, the underworld and moral conflicts older than the medium. You will find action games, role-playing games, strategy and roguelikes built on the myths. The best ones build mechanics that fit the spirit of the stories. Use the filters to choose a genre.",
    filters: [
      { category: "Keywords", id: 35, name: "Greek Myths" },
    ],
    relatedSlugs: ["norse-myths-games", "chinese-myths-games", "ancient-greece-games", "folk-tales-games", "fairy-tales-games"],
    searchLabel: "Find Greek mythology games",
  },
  {
    slug: "sports-manager-games",
    title: "Best Sports Manager Games - Simulate, Manage, and Master",
    description:
      "The best sports manager games and sports management games: manage a team, train players, set tactics and run the club. Find online and offline sports manager games.",
    intro:
      "Sports manager games let you run a team in enough detail for the decisions to matter: scouting, training, tactics and finances. The best ones go deep enough that the simulation feels real, not like decoration on a generic management loop. Use the filters to choose a sport or a platform.",
    filters: [
      { category: "Keywords", id: 44173, name: "Sports Manager" },
    ],
    relatedSlugs: ["boxing-games", "wrestling-games", "bowling-games", "life-sim-games", "automation-games"],
    searchLabel: "Find sports manager games",
  },
];

export const SEO_PAGES: SeoPage[] = [...MANUAL_SEO_PAGES, ...GENERATED_SEO_PAGES];

export const SEO_PAGE_MAP = new Map<string, SeoPage>(
  SEO_PAGES.map((p) => [p.slug, p])
);

export const LIKE_PAGE_MAP = new Map<string, SeoPage>(
  GAMES_LIKE_PAGES.map((p) => [p.slug, p])
);

/** Every indexable SEO page: /best/ guides and /games-like/ pages. */
export const ALL_SEO_PAGES: SeoPage[] = [...SEO_PAGES, ...GAMES_LIKE_PAGES];
