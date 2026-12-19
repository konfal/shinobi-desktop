import { normalize, scoreTerm } from '../../features/search/search.ts';
import { compareText } from '../../utils/compare.ts';

import { BORUTO_CATALOGUE, borutoEntry } from './catalogue.ts';
import type { AbilityType, BorutoEntry, BorutoEra, BorutoKind, BorutoLink, BorutoLinkType, BorutoSource } from './schema.ts';
import { isBorutoRevealed, visible, type BorutoProgress } from './spoilers.ts';

/**
 * Read side of the Boruto catalogue. Every function that can expose story
 * content takes the reader's progress and applies the Boruto spoiler rule,
 * so screens never decide visibility themselves.
 */

export type Lockable = { kind: 'open'; entry: BorutoEntry } | { kind: 'locked'; entry: BorutoEntry };

export function isVisible(e: BorutoEntry, p: BorutoProgress): boolean {
  return isBorutoRevealed(e.gate, p);
}

/** The entry if the reader may know it exists. */
export function openEntry(id: string, p: BorutoProgress): BorutoEntry | undefined {
  const e = borutoEntry(id);
  return e && isVisible(e, p) ? e : undefined;
}

/** For curated rails: each id as an open card or a locked preview (never its name). */
export function curated(ids: readonly string[], p: BorutoProgress): Lockable[] {
  return ids.map((id) => borutoEntry(id)).filter((e): e is BorutoEntry => !!e)
    .map((entry) => ({ kind: isVisible(entry, p) ? 'open' : 'locked', entry }));
}

/* ------------------------------------------------------------------ */
/* Archive categories                                                  */
/* ------------------------------------------------------------------ */

/**
 * The encyclopedia's categories. There is deliberately no "All": people,
 * powers, groups and places are different kinds of information and each gets
 * its own archive. Events are browsed in one place only, the Chronicle (the
 * timeline), so they have no archive; search still finds them.
 */
export type ArchiveCategory = 'characters' | 'clans' | 'organizations' | 'abilities' | 'places' | 'teams' | 'artifacts';
/** The archives Explore opens. Events have no archive of their own: the Chronicle is where they are browsed. */
export const ARCHIVE_CATEGORIES: readonly ArchiveCategory[] = ['characters', 'clans', 'organizations', 'abilities', 'places', 'teams', 'artifacts'];

/**
 * Every kind of entry search can return, grouped: the archives plus events.
 * An event hit opens its record; "see all" for events opens the Chronicle's search.
 */
export type ContentCategory = ArchiveCategory | 'events';
export const CONTENT_CATEGORIES: readonly ContentCategory[] = ['characters', 'clans', 'organizations', 'abilities', 'places', 'events', 'teams', 'artifacts'];

export const isArchiveCategory = (c: ContentCategory): c is ArchiveCategory => c !== 'events';

export const CATEGORY_KINDS: Record<ContentCategory, readonly BorutoKind[]> = {
  characters: ['character'],
  clans: ['clan'],
  organizations: ['organization'],
  abilities: ['ability'],
  places: ['village', 'location'],
  events: ['event'],
  teams: ['team'],
  artifacts: ['artifact'],
};

export const CATEGORY_LABEL: Record<ContentCategory, string> = {
  characters: 'Characters', clans: 'Clans', organizations: 'Organizations', abilities: 'Abilities',
  places: 'Villages & Locations', events: 'Events', teams: 'Teams', artifacts: 'Artifacts',
};

/** The category an entry is filed under (eras belong to the World, not to an archive). */
export function categoryOf(kind: BorutoKind): ContentCategory | undefined {
  return CONTENT_CATEGORIES.find((c) => CATEGORY_KINDS[c].includes(kind));
}

/**
 * Reads a category from a route parameter. Older links used 'villages' and
 * 'locations' as categories; they open Villages & Locations with that type chosen.
 */
export function parseCategory(raw: string | undefined): { category: ArchiveCategory; placeKind?: 'village' | 'location' } | undefined {
  if (!raw) return undefined;
  if (raw === 'villages') return { category: 'places', placeKind: 'village' };
  if (raw === 'locations') return { category: 'places', placeKind: 'location' };
  return (ARCHIVE_CATEGORIES as readonly string[]).includes(raw) ? { category: raw as ArchiveCategory } : undefined;
}

export const KIND_LABEL: Record<BorutoKind, string> = {
  character: 'Character', ability: 'Ability', clan: 'Clan', organization: 'Organisation', team: 'Team',
  village: 'Village', location: 'Location', event: 'Event', era: 'Era', artifact: 'Artifact',
};

export const ERA_LABEL: Record<BorutoEra, string> = {
  'new-generation': 'New Generation',
  'chunin-exams': 'The Chūnin Exams',
  kara: 'Kara era',
  code: 'Code era',
  'two-blue-vortex': 'Two Blue Vortex',
};
export const ERA_ORDER: readonly BorutoEra[] = ['new-generation', 'chunin-exams', 'kara', 'code', 'two-blue-vortex'];

export const SOURCE_LABEL: Record<BorutoSource, string> = {
  manga: 'Manga', anime: 'Anime', tbv: 'Two Blue Vortex', 'anime-only': 'Anime only', novel: 'Novel', movie: 'Movie', databook: 'Databook',
};

export const ABILITY_LABEL: Record<AbilityType, string> = {
  jutsu: 'Jutsu', dojutsu: 'Dōjutsu', karma: 'Karma', 'kekkei-genkai': 'Kekkei Genkai', tool: 'Scientific Ninja Tools',
  otsutsuki: 'Ōtsutsuki', transformation: 'Transformations', summoning: 'Summoning', special: 'Special Powers',
};
export const ABILITY_ORDER: readonly AbilityType[] = ['karma', 'dojutsu', 'jutsu', 'kekkei-genkai', 'tool', 'otsutsuki', 'special', 'transformation', 'summoning'];

export type SortKey = 'importance' | 'name' | 'era' | 'chronology';
const IMPORTANCE: Record<string, number> = { major: 0, supporting: 1, minor: 2 };

export interface ArchiveQuery {
  category: ContentCategory;
  era?: BorutoEra;
  source?: BorutoSource;
  ability?: AbilityType;
  /** Villages & Locations only. */
  placeKind?: 'village' | 'location';
  /** Villages & Locations only: the land a place lies in. */
  region?: string;
  sort?: SortKey;
}

export interface ArchiveResult {
  open: BorutoEntry[];
  /** How many entries match but are beyond the reader. Never which. */
  locked: number;
}

export function archive(q: ArchiveQuery, p: BorutoProgress): ArchiveResult {
  const kinds = CATEGORY_KINDS[q.category];
  const matches = BORUTO_CATALOGUE.filter((e) => kinds.includes(e.kind)
    && (!q.era || e.era === q.era)
    && (!q.source || e.sources.includes(q.source))
    && (!q.ability || e.ability?.type === q.ability)
    && (!q.placeKind || e.kind === q.placeKind)
    && (!q.region || e.place?.region === q.region));
  const open = matches.filter((e) => isVisible(e, p));
  return { open: sortEntries(open, q.sort ?? 'importance'), locked: matches.length - open.length };
}

export function sortEntries(list: BorutoEntry[], sort: SortKey): BorutoEntry[] {
  const out = [...list];
  if (sort === 'name') return out.sort((a, b) => compareText(a.name, b.name));
  if (sort === 'chronology') {
    return out.sort((a, b) => (a.chronology?.order ?? 1e9) - (b.chronology?.order ?? 1e9) || compareText(a.name, b.name));
  }
  if (sort === 'era') {
    return out.sort((a, b) => eraIndex(a) - eraIndex(b) || compareText(a.name, b.name));
  }
  return out.sort((a, b) => (IMPORTANCE[a.importance ?? 'minor'] ?? 2) - (IMPORTANCE[b.importance ?? 'minor'] ?? 2) || compareText(a.name, b.name));
}

const eraIndex = (e: BorutoEntry) => (e.era ? ERA_ORDER.indexOf(e.era) : -1);

/* ------------------------------------------------------------------ */
/* Connections                                                         */
/* ------------------------------------------------------------------ */

export interface Connection {
  entry: BorutoEntry;
  type: BorutoLinkType;
  note: string;
  /** Read from the other entry's side (the link was declared there). */
  inverse: boolean;
}

// The catalogue is immutable for this bundle. Store the original gated links in
// catalogue order, never a reader's visible results. Build only on first use.
type Backlink = { entry: BorutoEntry; link: BorutoLink };
let incoming: Map<string, Backlink[]> | undefined;
function backlinks(id: string) {
  if (!incoming) {
    incoming = new Map();
    for (const entry of BORUTO_CATALOGUE) {
      for (const link of entry.links ?? []) {
        const list = incoming.get(link.to);
        if (list) list.push({ entry, link });
        else incoming.set(link.to, [{ entry, link }]);
      }
    }
  }
  return incoming.get(id) ?? [];
}

/**
 * Every connection of an entry, whichever side declared it, without
 * duplicates. A connection is hidden when its own gate or the other entry
 * is beyond the reader.
 */
export function connections(e: BorutoEntry, p: BorutoProgress): Connection[] {
  const out: Connection[] = [];
  const seen = new Set<string>();
  for (const l of visible(e.links, p)) {
    const other = openEntry(l.to, p);
    if (!other || seen.has(other.id)) continue;
    seen.add(other.id);
    out.push({ entry: other, type: l.type, note: l.note, inverse: false });
  }
  for (const { entry: other, link: l } of backlinks(e.id)) {
    if (other.id === e.id || seen.has(other.id) || !isVisible(other, p) || !isBorutoRevealed(l.gate, p)) continue;
    seen.add(other.id);
    out.push({ entry: other, type: l.type, note: l.note, inverse: true });
  }
  return out;
}

/** How a link reads from the far side ("member" of Kara → Kara lists them as members). */
export const INVERSE_TYPE: Partial<Record<BorutoLinkType, BorutoLinkType>> = {
  member: 'member', leader: 'leader', user: 'user', bearer: 'bearer', mentor: 'student', student: 'mentor', origin: 'related', cause: 'consequence', consequence: 'cause',
};

/** People who use or bear an ability, from either side of the link. */
export function usersOf(ability: BorutoEntry, p: BorutoProgress): Connection[] {
  return connections(ability, p).filter((c) => c.entry.kind === 'character' && (c.type === 'user' || c.type === 'bearer'));
}

/** Members and leaders of a group. */
export function membersOf(group: BorutoEntry, p: BorutoProgress): Connection[] {
  return connections(group, p).filter((c) => c.entry.kind === 'character' && (c.type === 'member' || c.type === 'leader'));
}

/** Connections grouped for display, in a stable order. */
export function groupConnections(list: Connection[]): { label: string; items: Connection[] }[] {
  const groups: [string, (c: Connection) => boolean][] = [
    ['Family', (c) => c.type === 'family'],
    ['Teams & mentors', (c) => ['teammate', 'mentor', 'student'].includes(c.type)],
    ['Allies & rivals', (c) => ['ally', 'rival'].includes(c.type)],
    ['Opponents', (c) => c.type === 'opponent'],
    ['People', (c) => c.entry.kind === 'character'],
    ['Abilities', (c) => c.entry.kind === 'ability'],
    ['Groups', (c) => ['clan', 'organization', 'team'].includes(c.entry.kind)],
    ['Places', (c) => ['village', 'location'].includes(c.entry.kind)],
    ['Events', (c) => c.entry.kind === 'event'],
    ['Related', () => true],
  ];
  const left = [...list];
  const out: { label: string; items: Connection[] }[] = [];
  for (const [label, test] of groups) {
    const items = left.filter(test);
    if (!items.length) continue;
    for (const i of items) left.splice(left.indexOf(i), 1);
    out.push({ label, items });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Timeline and Atlas                                                  */
/* ------------------------------------------------------------------ */

export interface TimelineItem { entry: BorutoEntry; locked: boolean }

/** Events in story order. Locked events keep their place but not their name. */
export function timeline(p: BorutoProgress, era?: BorutoEra): TimelineItem[] {
  return BORUTO_CATALOGUE.filter((e) => e.kind === 'event' && e.chronology && (!era || e.era === era))
    .sort((a, b) => a.chronology!.order - b.chronology!.order)
    .map((entry) => ({ entry, locked: !isVisible(entry, p) }));
}

export function eraEntries(): BorutoEntry[] {
  return BORUTO_CATALOGUE.filter((e) => e.kind === 'era').sort((a, b) => (a.chronology?.order ?? 0) - (b.chronology?.order ?? 0));
}

export function atlasPlaces(p: BorutoProgress): BorutoEntry[] {
  return BORUTO_CATALOGUE.filter((e) => e.place && isVisible(e, p));
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

export interface BorutoHit { entry: BorutoEntry; score: number; matched: string }

// Only static catalogue strings enter this cache. User queries and results
// are transient. Alias, profile and user gates still run on every search.
const catalogueTerms = new Map<string, string>();
function normalTerm(text: string) {
  let term = catalogueTerms.get(text);
  if (term === undefined) {
    term = normalize(text);
    catalogueTerms.set(text, term);
  }
  return term;
}

/**
 * Searches the Boruto catalogue with the app's own matcher (normalised
 * romanisation, prefixes, typo tolerance). Aliases are gated like any other
 * fact; Japanese names match as typed.
 */
export function searchBoruto(query: string, p: BorutoProgress, opts: { category?: ContentCategory; source?: BorutoSource; limit?: number } = {}): BorutoHit[] {
  const q = normalize(query);
  const raw = query.trim();
  if (!q && !raw) return [];
  const kinds = opts.category ? CATEGORY_KINDS[opts.category] : null;
  const hits: BorutoHit[] = [];
  for (const e of BORUTO_CATALOGUE) {
    if (!isVisible(e, p)) continue;
    if (kinds && !kinds.includes(e.kind)) continue;
    if (opts.source && !e.sources.includes(opts.source)) continue;
    let best = 0;
    let matched = e.name;
    const terms = [e.name, ...visible(e.aliases, p).map((a) => a.value)];
    for (const t of terms) {
      const s = scoreTerm(q, normalTerm(t));
      if (s > best) { best = s; matched = t; }
    }
    if (e.nameJp && raw && e.nameJp.includes(raw)) { best = Math.max(best, 95); matched = e.nameJp; }
    if (best > 0) hits.push({ entry: e, score: best + (e.importance === 'major' ? 2 : 0), matched });
  }
  return hits.sort((a, b) => b.score - a.score || compareText(a.entry.name, b.entry.name)).slice(0, opts.limit ?? 40);
}

export interface AbilityHit extends BorutoHit {
  /** Why it matched, when not by its own name: shown under the result. */
  reason?: 'alias' | 'classification' | 'user';
}

/**
 * The Abilities tab's search: every family at once, by name, Japanese name
 * and alias (as searchBoruto), and also by what kind of power it is (its
 * family or recorded classification) and by who uses it. A name match always
 * outranks a classification or user match. Gated aliases, profile facts and
 * links stay hidden exactly as on the entry's own page.
 */
export function searchAbilities(query: string, p: BorutoProgress): AbilityHit[] {
  const q = normalize(query);
  if (!q && !query.trim()) return [];
  const out = new Map<string, AbilityHit>();
  for (const h of searchBoruto(query, p, { category: 'abilities', limit: 500 })) {
    out.set(h.entry.id, { ...h, reason: h.matched === h.entry.name || h.matched === h.entry.nameJp ? undefined : 'alias' });
  }
  if (!q) return [...out.values()];
  for (const e of BORUTO_CATALOGUE) {
    if (e.kind !== 'ability' || out.has(e.id) || !isVisible(e, p)) continue;
    let best = 0;
    let matched = '';
    let reason: AbilityHit['reason'];
    const kinds = [e.ability ? ABILITY_LABEL[e.ability.type] : '', ...visible(e.ability?.profile, p).filter((f) => /classification|type|nature/i.test(f.label)).map((f) => f.value)];
    for (const t of kinds) {
      const s = scoreTerm(q, normalTerm(t));
      if (s >= 60 && s > best) { best = s; matched = t; reason = 'classification'; }
    }
    for (const u of usersOf(e, p)) {
      const s = scoreTerm(q, normalTerm(u.entry.name));
      if (s >= 60 && s > best) { best = s; matched = u.entry.name; reason = 'user'; }
    }
    // Below every name match, so "Sharingan" lists the Sharingan before what Sasuke uses.
    // (name scores are 20 or more; these stay between 1 and 2).
    if (best) out.set(e.id, { entry: e, score: 1 + best / 200 + (e.importance === 'major' ? 0.4 : 0), matched, reason });
  }
  return [...out.values()].sort((a, b) => b.score - a.score || compareText(a.entry.name, b.entry.name));
}

export interface SearchGroup { category: ContentCategory; hits: BorutoHit[]; total: number }

/**
 * Main Explore search: the whole encyclopedia, never as one mixed list.
 * Hits are grouped by category; groups are ordered by their best hit, so the
 * kind of thing the reader most likely meant comes first. Each group shows a
 * few hits and how many there are in all (its archive opens with the query).
 */
export function searchGrouped(query: string, p: BorutoProgress, perGroup = 4): SearchGroup[] {
  const hits = searchBoruto(query, p, { limit: 500 });
  const groups = new Map<ContentCategory, BorutoHit[]>();
  for (const h of hits) {
    const cat = categoryOf(h.entry.kind);
    if (!cat) continue;
    groups.set(cat, [...(groups.get(cat) ?? []), h]);
  }
  return [...groups.entries()]
    .map(([category, list]) => ({ category, hits: list.slice(0, perGroup), total: list.length }))
    .sort((a, b) => b.hits[0]!.score - a.hits[0]!.score || CONTENT_CATEGORIES.indexOf(a.category) - CONTENT_CATEGORIES.indexOf(b.category));
}

/** Regions (lands) that hold at least one visible place, for the Villages & Locations filter. */
export function placeRegions(p: BorutoProgress): string[] {
  return [...new Set(BORUTO_CATALOGUE.filter((e) => e.place && isVisible(e, p)).map((e) => e.place!.region))].sort(compareText);
}

/** Every link target, for integrity checks. */
export function allLinks(): { from: BorutoEntry; link: BorutoLink }[] {
  return BORUTO_CATALOGUE.flatMap((from) => (from.links ?? []).map((link) => ({ from, link })));
}

/** How many archive entries are beyond the reader's progress, across every category. Never which. */
export function lockedCount(p: BorutoProgress): number {
  return CONTENT_CATEGORIES.reduce((n, k) => n + archive({ category: k }, p).locked, 0);
}
