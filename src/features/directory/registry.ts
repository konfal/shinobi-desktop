import type { ElementKey } from '../../design-system/tokens.ts';

/**
 * SHINOBI feature registry — the one list of everything the app offers.
 *
 * Discover (the directory tab), the Home screen's featured experiences and
 * category overview, feature results in global search, "recently opened"
 * and contextual links all read from here, so a feature is described once.
 *
 * Rules:
 * - Every `href` is a real route (registry.test.ts checks each against
 *   src/app). Nothing here creates a destination.
 * - `status` is honest: `partial` says what is missing in `statusNote`.
 * - Subfeatures (`parent`) are real screens inside a feature. They are shown
 *   as shortcuts under their parent and are searchable, but they do not count
 *   as separate experiences.
 *
 * Pure data and pure helpers: no React, no app imports, unit-tested in Node.
 */

export type CategoryId = 'knowledge' | 'world' | 'missions' | 'analyze' | 'create' | 'you';

export interface Category {
  id: CategoryId;
  title: string;
  kanji: string;
  /** What people come here to do — one line. */
  purpose: string;
  element: ElementKey;
}

export const CATEGORIES: readonly Category[] = [
  { id: 'knowledge', title: 'Knowledge', kanji: '知', element: 'lightning', purpose: 'Look things up: people, techniques, the manga chapter by chapter, and the stories behind them.' },
  { id: 'world', title: 'World', kanji: '界', element: 'water', purpose: 'See where things happened and when: the map of the shinobi world and its history.' },
  { id: 'missions', title: 'Missions', kanji: '任', element: 'fire', purpose: 'Play: solve cases, take on rank missions, test what you know.' },
  { id: 'analyze', title: 'Analyze', kanji: '析', element: 'sharingan', purpose: 'Compare and connect: shinobi side by side, bonds, and the causes behind events.' },
  { id: 'create', title: 'Create', kanji: '記', element: 'earth', purpose: 'Keep what you find and write about it: collections, research, threads and essays.' },
  { id: 'you', title: 'You', kanji: '己', element: 'neutral', purpose: 'Your spoiler protection, your shinobi identity, and tools for this device.' },
];

/** `available`: complete. `partial`: works, but some content is still being written. `tool`: a utility, not an experience. */
export type Availability = 'available' | 'partial' | 'tool';

export interface Feature {
  /** Stable id: used for persistence (recently opened). Never rename. */
  id: string;
  name: string;
  kanji: string;
  /** Short line for cards and search results. */
  tagline: string;
  /** What you can do there, for someone who has never opened it. */
  description: string;
  category: CategoryId;
  /** A real route, optionally with a query string. */
  href: string;
  /**
   * Routes that count as being inside this feature (for "recently opened").
   * Prefixes on segment boundaries; `*` matches one segment. The most
   * specific match across all features wins.
   */
  paths: string[];
  /** Subfeature of another feature (a real screen inside it). */
  parent?: string;
  status: Availability;
  statusNote?: string;
  /** 1 flagship · 2 major · 3 supporting. Orders lists. */
  priority: 1 | 2 | 3;
  /** Shown in Home's featured rail. */
  featured?: boolean;
  /** Other names people use. Searched. */
  aliases: string[];
  /** Things people want to do that this feature answers ("write an essay"). Searched, shown as actions. */
  intents?: string[];
  element: ElementKey;
}

export const FEATURES: readonly Feature[] = [
  /* Knowledge ---------------------------------------------------------- */
  {
    id: 'characters', name: 'Characters', kanji: '人', category: 'knowledge', priority: 2, element: 'lightning', status: 'available',
    tagline: 'Every shinobi, spoiler-safe',
    description: 'Profiles of more than 500 characters: abilities, relationships, rank over time and sources — only what you have reached in the story.',
    href: '/explore?section=characters', paths: ['/characters'],
    aliases: ['people', 'shinobi', 'ninja', 'profiles', 'cast'],
  },
  {
    id: 'clans', name: 'Clans & Orders', kanji: '族', category: 'knowledge', priority: 3, element: 'sharingan', status: 'available',
    tagline: 'Bloodlines and organizations',
    description: 'Clans, their members and abilities, and organizations such as the Akatsuki and ANBU.',
    href: '/explore?section=clans', paths: ['/archive/clan', '/archive/organization'],
    aliases: ['clans', 'organizations', 'organisations', 'bloodlines', 'kekkei genkai', 'akatsuki'],
  },
  {
    id: 'jutsu', name: 'Jutsu', kanji: '術', category: 'knowledge', priority: 2, element: 'wind', status: 'available',
    tagline: 'Techniques and how they work',
    description: 'Ninjutsu, genjutsu and taijutsu with their users, natures and debut chapters. A few include an animated Jutsu Laboratory.',
    href: '/explore?section=jutsu', paths: ['/jutsu'],
    aliases: ['techniques', 'abilities', 'ninjutsu', 'genjutsu', 'taijutsu', 'jutsu lab', 'jutsu laboratory'],
  },
  {
    id: 'records', name: 'Places & History', kanji: '里', category: 'knowledge', priority: 3, element: 'earth', status: 'available',
    tagline: 'Villages, lands, events and eras',
    description: 'Browsable lists of hidden villages, nations, landmarks, historical events and eras — each opening its archive record or its page in the Living Timeline.',
    href: '/explore?section=history', paths: ['/archive/village', '/archive/location'],
    aliases: ['villages', 'locations', 'places', 'nations', 'lands', 'history archive'],
  },
  {
    id: 'news', name: 'SHINOBI Press', kanji: '報', category: 'knowledge', priority: 2, element: 'lightning', status: 'available',
    tagline: 'News and release calendar',
    description: 'Read official announcements, follow stories and track upcoming Naruto and Boruto releases.',
    href: '/news', paths: ['/news'], aliases: ['news', 'press', 'latest', 'release dates', 'calendar', 'announcements', 'Jump Festa'],
  },
  {
    id: 'manga', name: 'Manga Archive', kanji: '漫画', category: 'knowledge', priority: 1, featured: true, element: 'lightning', status: 'available',
    tagline: 'All 700 chapters, explained',
    description: 'Every chapter of the manga with a summary, the characters and places in it, and where it sits in its arc. Bookmark chapters and track what you have explored.',
    href: '/manga', paths: ['/manga'],
    aliases: ['manga', 'chapters', 'chapter list', 'arcs', 'read'],
  },
  {
    id: 'manga-browse', parent: 'manga', name: 'Browse chapters', kanji: '覧', category: 'knowledge', priority: 3, element: 'lightning', status: 'available',
    tagline: 'Filter by arc, character or place',
    description: 'Every chapter in one list, filtered by part, arc, character, location or kind of event.',
    href: '/manga/browse', paths: ['/manga/browse'],
    aliases: ['chapter browser', 'all chapters'],
    intents: ['chapters with a character', 'which chapters is'],
  },
  {
    id: 'chapter-finder', parent: 'manga', name: 'AI Chapter Finder', kanji: '探', category: 'knowledge', priority: 1, element: 'lightning', status: 'available',
    tagline: 'Describe a scene, get the chapter',
    description: 'Describe a moment in your own words — "Naruto fights Neji in the finals" — and get the chapters that match, with the reasons it matched. Works offline.',
    href: '/manga/finder', paths: ['/manga/finder'],
    aliases: ['finder', 'chapter finder', 'scene search'],
    intents: ['find a chapter', 'which chapter', 'what chapter', 'find a scene'],
  },
  {
    id: 'chronicle', name: 'Chronicle', kanji: '年代記', category: 'knowledge', priority: 1, featured: true, element: 'fire', status: 'available',
    tagline: 'One character’s life, told as a story',
    description: 'Follow a character’s life as a story: what happened to them, what they knew at the time, and why it mattered. In story order or chronological order.',
    href: '/chronicle', paths: ['/chronicle'],
    aliases: ['chronicles', 'character journeys', 'life story', 'biography', 'backstory'],
    intents: ['history of a character', 'character story'],
  },
  {
    id: 'chronicle-journeys', parent: 'chronicle', name: 'All journeys', kanji: '旅', category: 'knowledge', priority: 3, element: 'fire', status: 'available',
    tagline: 'Pick any of the 25 Chronicles',
    description: 'The full Chronicle roster, by depth of coverage.',
    href: '/chronicle/journeys', paths: ['/chronicle/journeys', '/chronicle/event'],
    aliases: ['roster'],
  },
  {
    id: 'mysteries', name: 'Mystery Archives', kanji: '秘', category: 'knowledge', priority: 2, element: 'sage', status: 'available',
    tagline: 'Canon, open questions, theories',
    description: 'The story’s open questions, with what the manga confirms kept apart from what is unanswered and what is fan theory.',
    href: '/mysteries', paths: ['/mysteries'],
    aliases: ['mysteries', 'theories', 'fan theories', 'unanswered questions', 'plot holes'],
  },
  {
    id: 'assistant', name: 'Ask the Archive', kanji: '問', category: 'knowledge', priority: 2, element: 'water', status: 'available',
    tagline: 'Questions answered with sources',
    description: 'Ask a question in plain words and get an answer built only from SHINOBI’s verified entries, with the records it came from. Respects your spoiler setting.',
    href: '/assistant', paths: ['/assistant'],
    aliases: ['assistant', 'ask', 'questions', 'q&a', 'help me find'],
    intents: ['ask a question', 'who is', 'what is'],
  },

  /* World -------------------------------------------------------------- */
  {
    id: 'world-atlas', name: 'World Atlas', kanji: '忍界', category: 'world', priority: 1, featured: true, element: 'water', status: 'available',
    tagline: 'The map of the shinobi world',
    description: 'A topographic map of the five great nations, hidden villages and landmarks. Tap a place to see who is from there and what happened there.',
    href: '/world', paths: ['/world'],
    aliases: ['atlas', 'map', 'world map', 'geography', 'nations'],
    intents: ['where is', 'show on the map'],
  },
  {
    id: 'timeline', name: 'Living Timeline', kanji: '歴史', category: 'world', priority: 1, featured: true, element: 'earth', status: 'available',
    tagline: 'What happened when, across the world',
    description: 'Eras and events from the Age of the Sage to the years after the Fourth Shinobi World War: causes, consequences and the people involved, spoiler-gated.',
    href: '/timeline', paths: ['/timeline'],
    aliases: ['timeline', 'history', 'eras', 'events', 'wars', 'historical atlas'],
    intents: ['what happened in', 'history of the world'],
  },
  {
    id: 'timeline-explorer', parent: 'timeline', name: 'Timeline Explorer', kanji: '年表', category: 'world', priority: 3, element: 'earth', status: 'available',
    tagline: 'Every event in order',
    description: 'A scrollable chronology of every event you have reached, filterable by era.',
    href: '/timeline/explore', paths: ['/timeline/explore'],
    aliases: ['chronology', 'event list'],
  },
  {
    id: 'soundtracks', name: 'Soundtracks', kanji: '音', category: 'world', priority: 2, element: 'neutral', status: 'available',
    tagline: 'Music that stays with you as you explore',
    description: 'Play the music of the shinobi world while you read, by album or by mood. It keeps playing from screen to screen, and each world remembers its own place.',
    href: '/soundtracks', paths: ['/soundtracks'],
    aliases: ['music', 'ost', 'soundtrack', 'songs', 'score', 'audio', 'player', 'themes'],
    intents: ['listen to music', 'play music'],
  },

  /* Missions ----------------------------------------------------------- */
  {
    id: 'investigation', name: 'Investigation Division', kanji: '捜査', category: 'missions', priority: 1, featured: true, element: 'fire', status: 'partial',
    statusNote: '1 case so far, plus the classic Case 001',
    tagline: 'Solve original cases with Team 8',
    description: 'Original mysteries set in the Naruto world. Explore illustrated scenes alongside real characters, make decisions against the clock and file your report. Choose Genin, Chūnin, Jōnin or ANBU difficulty.',
    href: '/intel', paths: ['/intel', '/intel/play'],
    aliases: ['investigations', 'intelligence division', 'detective', 'cases', 'mystery game'],
    intents: ['solve a mystery', 'solve a case'],
  },
  {
    id: 'classic-case', parent: 'investigation', name: 'Classic Case 001', kanji: '壱', category: 'missions', priority: 3, element: 'fire', status: 'available',
    tagline: 'Evidence wall and written report',
    description: 'The original, document-heavy case: a headquarters to explore, an evidence wall, a chronology and a graded written report.',
    href: '/intel/hq', paths: ['/intel/hq', '/intel/desk', '/intel/*'],
    aliases: ['case 001', 'headquarters', 'evidence wall', 'third records annex'],
  },
  {
    id: 'rank-challenges', name: 'Ninja Rank Challenges', kanji: '任務', category: 'missions', priority: 2, element: 'lightning', status: 'partial',
    statusNote: 'Genin mission available; Chūnin, Jōnin and ANBU being written',
    tagline: 'Missions with Team 7',
    description: 'Situational missions where your choices have consequences and your jōnin leader debriefs you. Every rank is open — nothing to unlock. They live at the top of the Academy tab.',
    href: '/academy', paths: ['/academy/trial'],
    aliases: ['rank challenges', 'missions', 'genin', 'chunin', 'jonin', 'anbu', 'trials', 'academy'],
    intents: ['take a mission'],
  },
  {
    id: 'quizzes', name: 'Knowledge Quizzes', kanji: '試', category: 'missions', priority: 2, element: 'wind', status: 'available',
    tagline: 'Ten questions, from the archive',
    description: 'Quizzes generated from SHINOBI’s records and filtered by your spoiler setting. Correct answers raise your Archive rank; missed ones come back for review. This starts a mixed quiz — pick a category in the Academy tab.',
    href: '/academy/quiz?category=mixed', paths: ['/academy/quiz'],
    aliases: ['quiz', 'trivia', 'test', 'archive rank'],
    intents: ['test my knowledge', 'take a quiz'],
  },
  {
    id: 'lessons', name: 'History Lessons', kanji: '学', category: 'missions', priority: 3, element: 'earth', status: 'available',
    tagline: 'Learn the history, then review it',
    description: 'Short five-stage lessons on historical events, with spaced review of what you have learned and suggestions for what to study next.',
    href: '/timeline/learn', paths: ['/timeline/learn', '/timeline/lesson'],
    aliases: ['lessons', 'learn', 'study', 'review'],
    intents: ['learn the history'],
  },

  /* Analyze ------------------------------------------------------------ */
  {
    id: 'appearances', name: 'Character Appearances', kanji: '登場', category: 'analyze', priority: 2, element: 'lightning', status: 'available',
    tagline: 'Who appears in the most chapters',
    description: 'Pick characters and compare how many manga chapters each one appears in — counted once per chapter, from the Manga Archive’s breakdowns, at your spoiler setting — then see where in the story and in which arcs.',
    href: '/appearances', paths: ['/appearances', '/arena', '/battle'],
    aliases: ['appearances', 'chapter appearances', 'chapter count', 'how many chapters', 'screen time', 'most appearances', 'character statistics', 'character analytics', 'compare appearances', 'arena', 'battle'],
    intents: ['compare characters', 'who appears the most'],
  },
  {
    id: 'battle-intelligence', name: 'Battle Intelligence', kanji: '戦術', category: 'analyze', priority: 2, element: 'sharingan', status: 'partial',
    statusNote: '7 battles analysed',
    tagline: 'How the great fights were won',
    description: 'Chapter-sourced analyses of Naruto’s battles: how each fight unfolded, the tactics and techniques that decided it, and what it changed. Every line is cited and opens at your spoiler setting.',
    href: '/battles', paths: ['/battles'],
    aliases: ['battles', 'fights', 'battle analysis', 'battle breakdown', 'tactics', 'strategy', 'who won', 'matchups', 'versus'],
    intents: ['how was the fight won', 'analyse a battle'],
  },
  {
    id: 'compare', parent: 'chronicle', name: 'Compare journeys', kanji: '比', category: 'analyze', priority: 3, element: 'fire', status: 'available',
    tagline: 'Two Chronicles in parallel',
    description: 'Line up two characters’ Chronicles: the events they shared, in order, and what each did there.',
    href: '/chronicle/compare', paths: ['/chronicle/compare'],
    aliases: ['compare chronicles', 'compare characters', 'side by side'],
  },
  {
    id: 'connections', parent: 'timeline', name: 'Historical Connections', kanji: '因果', category: 'analyze', priority: 2, element: 'earth', status: 'available',
    tagline: 'Cause and effect across history',
    description: 'A graph of how historical events led to one another. Pan, zoom and follow a chain of causes.',
    href: '/timeline/connections', paths: ['/timeline/connections'],
    aliases: ['causes', 'cause and effect', 'consequences', 'history graph'],
    intents: ['why did it happen'],
  },
  {
    id: 'network', name: 'Relationship Network', kanji: '絆', category: 'analyze', priority: 2, element: 'sharingan', status: 'available',
    tagline: 'Follow bonds from shinobi to shinobi',
    description: 'A graph of family, teams, rivals and teachers. Starts from Naruto here, or from any character’s profile.',
    href: '/network/naruto', paths: ['/network'],
    aliases: ['network', 'relationships', 'bonds', 'family tree', 'connections between characters'],
    intents: ['who is related to'],
  },

  /* Create ------------------------------------------------------------- */
  {
    id: 'journal', name: 'SHINOBI Journal', kanji: '記録帳', category: 'create', priority: 1, featured: true, element: 'earth', status: 'available',
    statusNote: 'Stored on this device; cloud sync arrives with sign-in',
    tagline: 'Your library and writing studio',
    description: 'Save any record, group finds into collections, build research files with questions and evidence, and write notes, threads and essays linked to the records. Works offline; export as Markdown, PDF or a thread.',
    href: '/journal', paths: ['/journal'],
    aliases: ['journal', 'notes', 'notebook', 'saved', 'bookmarks', 'my library'],
    intents: ['save this', 'take notes'],
  },
  {
    id: 'journal-library', parent: 'journal', name: 'Library', kanji: '蔵', category: 'create', priority: 3, element: 'earth', status: 'available',
    tagline: 'Everything you saved',
    description: 'All the records you saved to your Journal, with your annotations.',
    href: '/journal/library', paths: ['/journal/library', '/journal/reference'],
    aliases: ['saved records', 'library'],
  },
  {
    id: 'bookmarks', parent: 'journal', name: 'Bookmarks', kanji: '栞', category: 'create', priority: 3, element: 'earth', status: 'available',
    tagline: 'Everything you saved with a tap',
    description: 'All the records you bookmarked, newest first, with search, filters by kind and a way to tidy up.',
    href: '/saved', paths: ['/saved'],
    aliases: ['saved', 'saved entries', 'favourites', 'favorites'],
  },
  {
    id: 'journal-collections', parent: 'journal', name: 'Collections', kanji: '集', category: 'create', priority: 3, element: 'earth', status: 'available',
    tagline: 'Group what you find',
    description: 'Named collections of characters, chapters, events and notes.',
    href: '/journal/collections', paths: ['/journal/collections', '/journal/collection'],
    aliases: ['collections', 'lists', 'folders'],
  },
  {
    id: 'journal-research', parent: 'journal', name: 'Research files', kanji: '研', category: 'create', priority: 3, element: 'earth', status: 'available',
    tagline: 'Your own questions and evidence',
    description: 'The Journal’s “Investigations”: your own research questions with the evidence and notes you gather. (For playable cases, see the Investigation Division.)',
    href: '/journal/investigations', paths: ['/journal/investigations', '/journal/investigation'],
    aliases: ['journal investigations', 'research', 'research question'],
  },
  {
    id: 'writing-studio', parent: 'journal', name: 'Writing Studio', kanji: '筆', category: 'create', priority: 2, element: 'earth', status: 'available',
    tagline: 'Notes, threads and essays',
    description: 'Start a field note, a social thread with per-platform limits, or a long essay — with records you can cite inline.',
    href: '/journal/studio', paths: ['/journal/studio', '/journal/doc', '/journal/versions'],
    aliases: ['studio', 'editor', 'essay', 'thread', 'field notes', 'writing'],
    intents: ['write an essay', 'write a thread', 'write a note', 'start writing'],
  },
  {
    id: 'dispatches', parent: 'journal', name: 'Dispatches', kanji: '稿', category: 'create', priority: 3, element: 'earth', status: 'available',
    tagline: 'Drafts and finished pieces',
    description: 'Every thread and essay you have written, drafts first.',
    href: '/journal/dispatches', paths: ['/journal/dispatches', '/journal/export'],
    aliases: ['drafts', 'my writing', 'posts'],
  },
  {
    id: 'journal-backup', parent: 'journal', name: 'Export & backup', kanji: '写', category: 'create', priority: 3, element: 'earth', status: 'available',
    tagline: 'Keep a copy of your Journal',
    description: 'Back up the whole Journal to a file and restore it later.',
    href: '/journal/backup', paths: ['/journal/backup'],
    aliases: ['backup', 'restore', 'export'],
    intents: ['back up my journal'],
  },

  /* You ---------------------------------------------------------------- */
  {
    id: 'spoilers', name: 'Spoiler protection', kanji: '護', category: 'you', priority: 2, element: 'neutral', status: 'available',
    tagline: 'Only see what you have reached',
    description: 'Set how far you are in the manga or anime. Every screen — profiles, search, maps, timelines — then hides what comes later.',
    href: '/spoilers', paths: ['/profile', '/spoilers'],
    aliases: ['spoilers', 'spoiler setting', 'settings', 'profile', 'progress', 'saved entries'],
    intents: ['change spoiler setting', 'hide spoilers'],
  },
  {
    id: 'identity', name: 'Shinobi identity', kanji: '名', category: 'you', priority: 3, element: 'neutral', status: 'available',
    tagline: 'Your own fictional shinobi',
    description: 'Choose a name, village, nature and specialization for a fictional shinobi of your own. It shapes your suggestions and title.',
    href: '/academy/identity', paths: ['/academy/identity'],
    aliases: ['identity', 'my ninja', 'avatar', 'village choice'],
  },
  {
    id: 'device-report', name: 'Device report', kanji: '計', category: 'you', priority: 3, element: 'neutral', status: 'tool',
    tagline: 'Performance checks for this phone',
    description: 'Frame-rate benchmarks and app details, for testing SHINOBI on this device.',
    href: '/diagnostics', paths: ['/diagnostics'],
    aliases: ['diagnostics', 'performance', 'benchmark', 'debug'],
  },
];

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

const byId = new Map(FEATURES.map((f) => [f.id, f]));

export function getFeature(id: string): Feature | undefined {
  return byId.get(id);
}

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!;
}

/** Top-level experiences (not subfeatures), in priority order. */
export function experiences(): Feature[] {
  return FEATURES.filter((f) => !f.parent).slice().sort(byPriority);
}

/** Everything listed in a category: its experiences, then subfeatures whose parent lives elsewhere. */
export function featuresIn(category: CategoryId): Feature[] {
  return FEATURES.filter((f) => f.category === category && (!f.parent || getFeature(f.parent)?.category !== category)).slice().sort(byPriority);
}

/** Subfeatures shown as shortcuts under a feature (same category only — cross-category ones are listed in their own category). */
export function childrenOf(id: string): Feature[] {
  const parent = getFeature(id);
  return FEATURES.filter((f) => f.parent === id && f.category === parent?.category);
}

export function featured(): Feature[] {
  return FEATURES.filter((f) => f.featured).slice().sort(byPriority);
}

function byPriority(a: Feature, b: Feature): number {
  return a.priority - b.priority;
}

/* ------------------------------------------------------------------ */
/* Route → feature (for "recently opened")                             */
/* ------------------------------------------------------------------ */

/** How specifically `pattern` matches `path` (0 = no match). Literal segments count 2, `*` counts 1. */
export function matchScore(pattern: string, path: string): number {
  const p = pattern.split('/').filter(Boolean);
  const s = path.split('?')[0]!.split('/').filter(Boolean);
  if (p.length === 0 || p.length > s.length) return 0;
  let score = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] === '*') score += 1;
    else if (p[i] === s[i]) score += 2;
    else return 0;
  }
  return score;
}

/** The feature a pathname belongs to — the most specific match — or undefined (home, tabs). */
export function featureForPath(path: string): Feature | undefined {
  let best: Feature | undefined;
  let bestScore = 0;
  for (const f of FEATURES) {
    for (const pattern of f.paths) {
      const s = matchScore(pattern, path);
      if (s > bestScore) { best = f; bestScore = s; }
    }
  }
  return best;
}
