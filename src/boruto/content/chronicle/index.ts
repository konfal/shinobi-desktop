import { normalize, scoreTerm } from '../../../features/search/search.ts';

import { BORUTO_CATALOGUE, borutoEntry } from '../catalogue.ts';
import { connections, ERA_ORDER, eraEntries, isVisible, type Connection } from '../repository.ts';
import type { BorutoEntry, BorutoEra, BorutoGate, GatedText } from '../schema.ts';
import { isBorutoRevealed, visible, type BorutoProgress } from '../spoilers.ts';

import { beginnings } from './articles/beginnings.ts';
import { codeEra } from './articles/code.ts';
import { karaEra } from './articles/kara.ts';
import { vortexEra } from './articles/vortex.ts';
import { vortexLate } from './articles/vortexLate.ts';
import { refVisible, visibleRefs } from '../chapters/index.ts';
import type { ChapterRef, ChronicleArticle, ChronicleCategory, EpisodeRef, RoleNote } from './schema.ts';

/**
 * Read side of the Celestial Chronicle. Like the catalogue's repository,
 * every function that can expose story content takes the reader's progress,
 * so screens never decide visibility themselves.
 */

export const CHRONICLE: readonly ChronicleArticle[] = [...beginnings, ...karaEra, ...codeEra, ...vortexEra, ...vortexLate];
const byId = new Map(CHRONICLE.map((a) => [a.id, a]));
export const articleOf = (id: string): ChronicleArticle | undefined => byId.get(id);

/* ------------------------------------------------------------------ */
/* Tiers and media                                                     */
/* ------------------------------------------------------------------ */

/**
 * The three levels of presentation. They are the catalogue's own
 * `importance`, so there is one judgement per event, made once:
 * major → turning point, supporting → important, minor → supporting.
 */
export type Tier = 'turning-point' | 'important' | 'supporting';
export const TIERS: readonly Tier[] = ['turning-point', 'important', 'supporting'];
export const TIER_LABEL: Record<Tier, string> = { 'turning-point': 'Turning point', important: 'Important', supporting: 'Supporting' };

export function tierOf(e: Pick<BorutoEntry, 'importance'>): Tier {
  return e.importance === 'major' ? 'turning-point' : e.importance === 'supporting' ? 'important' : 'supporting';
}

/** Which version of the story an event belongs to, for the source filter. */
export type Medium = 'manga' | 'tbv' | 'anime' | 'anime-original' | 'movie';
export const MEDIA: readonly Medium[] = ['manga', 'tbv', 'anime', 'anime-original', 'movie'];
export const MEDIUM_LABEL: Record<Medium, string> = {
  manga: 'Manga', tbv: 'Two Blue Vortex', anime: 'Anime', 'anime-original': 'Anime-original', movie: 'Film',
};

export function mediaOf(e: BorutoEntry): Medium[] {
  const out: Medium[] = [];
  if (e.sources.includes('manga')) out.push('manga');
  if (e.sources.includes('tbv')) out.push('tbv');
  if (e.sources.includes('anime') || e.sources.includes('anime-only')) out.push('anime');
  if (e.sources.includes('anime-only')) out.push('anime-original');
  if (e.sources.includes('movie')) out.push('movie');
  return out;
}

/** The one-line continuity label shown on cards: what kind of story this is. */
export function continuityLabel(e: BorutoEntry): string {
  if (e.sources.includes('anime-only')) return 'Anime-original';
  if (e.sources.includes('tbv') && !e.sources.includes('manga')) return 'Two Blue Vortex';
  if (e.sources.includes('anime')) return 'Manga · Anime';
  return 'Manga';
}

/* ------------------------------------------------------------------ */
/* The chronology                                                      */
/* ------------------------------------------------------------------ */

export interface ChronicleEvent {
  entry: BorutoEntry;
  article?: ChronicleArticle;
  tier: Tier;
  locked: boolean;
  /** Position among all events in story order, 1-based. */
  position: number;
}

/** Every event in story order. Locked events keep their place, never their name. */
export function chronology(p: BorutoProgress): ChronicleEvent[] {
  return BORUTO_CATALOGUE.filter((e) => e.kind === 'event' && e.chronology)
    .sort((a, b) => a.chronology!.order - b.chronology!.order)
    .map((entry, i) => ({ entry, article: articleOf(entry.id), tier: tierOf(entry), locked: !isVisible(entry, p), position: i + 1 }));
}

export interface ChronicleFilters {
  tiers?: readonly Tier[];
  media?: readonly Medium[];
  categories?: readonly ChronicleCategory[];
}

export const NO_FILTERS: ChronicleFilters = {};

export function filterCount(f: ChronicleFilters): number {
  return (f.tiers?.length ?? 0) + (f.media?.length ?? 0) + (f.categories?.length ?? 0);
}

/**
 * Whether an event passes the filters. Locked events are judged only by what
 * is safe to know about them — their place in an era — so filtering never
 * reveals a hidden event's tier, medium or category: with any filter on, they
 * are left out and counted instead.
 */
export function passes(ev: ChronicleEvent, f: ChronicleFilters): boolean {
  if (!filterCount(f)) return true;
  if (ev.locked) return false;
  if (f.tiers?.length && !f.tiers.includes(ev.tier)) return false;
  if (f.media?.length && !mediaOf(ev.entry).some((m) => f.media!.includes(m))) return false;
  if (f.categories?.length && (!ev.article || !f.categories.includes(ev.article.category))) return false;
  return true;
}

export interface EraSection {
  era: BorutoEntry;
  key: BorutoEra;
  index: number;
  open: boolean;
  events: ChronicleEvent[];
  /** Events in this era the reader may see / may not see yet (before filters). */
  visibleCount: number;
  lockedCount: number;
}

/** The chronology grouped by era, in era order, with filters applied. */
export function chronicleSections(p: BorutoProgress, f: ChronicleFilters = NO_FILTERS): EraSection[] {
  const all = chronology(p);
  return eraEntries().map((era, index) => {
    const key = era.era!;
    const inEra = all.filter((ev) => ev.entry.era === key);
    return {
      era, key, index,
      open: isVisible(era, p),
      events: inEra.filter((ev) => passes(ev, f)),
      visibleCount: inEra.filter((ev) => !ev.locked).length,
      lockedCount: inEra.filter((ev) => ev.locked).length,
    };
  });
}

export const eraIndexOf = (era: BorutoEra) => ERA_ORDER.indexOf(era);

/** Previous and next events the reader can open, and whether a locked event lies just ahead. */
export function neighbours(id: string, p: BorutoProgress): { prev?: BorutoEntry; next?: BorutoEntry; lockedAhead: boolean; position: number; total: number } {
  const all = chronology(p);
  const i = all.findIndex((ev) => ev.entry.id === id);
  const open = all.filter((ev) => !ev.locked);
  const j = open.findIndex((ev) => ev.entry.id === id);
  const nextAll = all[i + 1];
  return {
    prev: j > 0 ? open[j - 1]!.entry : undefined,
    next: j >= 0 ? open[j + 1]?.entry : undefined,
    lockedAhead: !!nextAll?.locked,
    position: j + 1,
    total: open.length,
  };
}

/* ------------------------------------------------------------------ */
/* Articles, gated                                                     */
/* ------------------------------------------------------------------ */

const ok = (g: BorutoGate | undefined, p: BorutoProgress) => isBorutoRevealed(g, p);

export interface VisibleRole { connection: Connection; note?: RoleNote; text: GatedText[] }

/** An article with everything beyond the reader removed, and its roles joined to the catalogue's links. */
export interface VisibleArticle {
  article: ChronicleArticle;
  summary: GatedText[];
  background: GatedText[];
  happened: { heading: string; text: GatedText[]; gate?: BorutoGate }[];
  people: VisibleRole[];
  groups: VisibleRole[];
  places: VisibleRole[];
  others: { name: string; role: string }[];
  causes: ChronicleArticle['causes'];
  consequences: GatedText[];
  significance: GatedText[];
  concepts: NonNullable<ChronicleArticle['concepts']>;
  takeaways: GatedText[];
  /** Chapter references the reader may see: never before the chapter itself (chapters/refGate). */
  chapters: ChapterRef[];
  /** Chapter references held back, counted but never named. */
  chaptersHidden: number;
  episodes: EpisodeRef[];
  other: { work: string; note: string }[];
  differences: GatedText[];
  earlier: Connection[];
  later: Connection[];
  related: Connection[];
  /** Paragraphs and items held back by spoiler protection. */
  hidden: number;
}

const PERSON = ['character'];
const GROUP = ['clan', 'organization', 'team'];
const PLACE = ['village', 'location'];

export function readArticle(entry: BorutoEntry, p: BorutoProgress): VisibleArticle | undefined {
  const a = articleOf(entry.id);
  if (!a || !isVisible(entry, p)) return undefined;
  let hidden = 0;
  const keep = <T extends { gate?: BorutoGate }>(list: readonly T[] | undefined): T[] => {
    const all = list ?? [];
    const out = visible(all, p);
    hidden += all.length - out.length;
    return out;
  };
  const links = connections(entry, p);
  const roles = (kinds: string[], notes: RoleNote[] | undefined): VisibleRole[] => {
    const byNote = new Map((notes ?? []).filter((n) => ok(n.gate, p)).map((n) => [n.id, n]));
    return links.filter((c) => kinds.includes(c.entry.kind) && c.type !== 'cause' && c.type !== 'consequence')
      .map((c) => {
        const note = byNote.get(c.entry.id);
        return { connection: c, note, text: note ? keep(note.text) : [] };
      })
      // People the article writes about first, in the article's order; then anyone else linked.
      .sort((x, y) => rank(notes, x.connection.entry.id) - rank(notes, y.connection.entry.id));
  };
  const events = links.filter((c) => c.entry.kind === 'event');
  const refs = visibleRefs(a.references.chapters, p);
  return {
    article: a,
    summary: keep(a.summary),
    background: keep(a.background),
    happened: a.happened.filter((s) => ok(s.gate, p)).map((s) => ({ heading: s.heading, text: keep(s.text), gate: s.gate })).filter((s) => s.text.length),
    people: roles(PERSON, a.people),
    groups: roles(GROUP, a.groups),
    places: roles(PLACE, a.places),
    others: keep(a.others),
    causes: keep(a.causes),
    consequences: keep(a.consequences),
    significance: keep(a.significance),
    concepts: keep(a.concepts),
    takeaways: keep(a.takeaways),
    chapters: refs.shown,
    chaptersHidden: refs.hidden,
    episodes: keep(a.references.episodes),
    other: keep(a.references.other),
    differences: keep(a.references.differences),
    earlier: events.filter((c) => (c.inverse ? c.type === 'consequence' : c.type === 'cause')),
    later: events.filter((c) => (c.inverse ? c.type === 'cause' : c.type === 'consequence')),
    related: events.filter((c) => c.type !== 'cause' && c.type !== 'consequence'),
    hidden,
  };
}

const rank = (notes: RoleNote[] | undefined, id: string) => {
  const i = (notes ?? []).findIndex((n) => n.id === id);
  return i < 0 ? 1e6 : i;
};

/* ------------------------------------------------------------------ */
/* References                                                          */
/* ------------------------------------------------------------------ */

export function chapterLabel(r: Pick<ChapterRef, 'series' | 'from' | 'to'>): string {
  const range = r.to && r.to !== r.from ? `${r.from}–${r.to}` : `${r.from}`;
  const many = r.to && r.to !== r.from;
  return r.series === 'tbv' ? `TBV ch. ${range}` : `${many ? 'Chapters' : 'Chapter'} ${range}`;
}

export function episodeLabel(r: Pick<EpisodeRef, 'from' | 'to'>): string {
  return r.to && r.to !== r.from ? `Episodes ${r.from}–${r.to}` : `Episode ${r.from}`;
}

/** Joins references into ranges, keeping gaps: 112, 221–227 — never one range across numbers it does not cover. */
export function spans(refs: readonly { from: number; to?: number }[]): string {
  const sorted = [...refs].map((r) => [r.from, r.to ?? r.from] as const).sort((x, y) => x[0] - y[0]);
  const out: [number, number][] = [];
  for (const [lo, hi] of sorted) {
    const last = out[out.length - 1];
    if (last && lo <= last[1] + 1) last[1] = Math.max(last[1], hi);
    else out.push([lo, hi]);
  }
  return out.map(([lo, hi]) => (lo === hi ? `${lo}` : `${lo}–${hi}`)).join(', ');
}

/** The compact reference line on cards and headers, e.g. 'Ch. 5–10 · Ep. 61–66'. Only visible references count. */
export function referenceLine(entry: BorutoEntry, p: BorutoProgress): string {
  const a = articleOf(entry.id);
  if (!a) return '';
  const parts: string[] = [];
  const ch = (a.references.chapters ?? []).filter((r) => refVisible(r, p));
  for (const series of ['manga', 'tbv'] as const) {
    const s = ch.filter((r) => r.series === series);
    if (s.length) parts.push(`${series === 'tbv' ? 'TBV ch.' : 'Ch.'} ${spans(s)}`);
  }
  const ep = visible(a.references.episodes, p);
  if (ep.length) parts.push(`Ep. ${spans(ep)}`);
  return parts.join(' · ');
}

/** "How far into the story this page goes": the event's own gate, as a reader would say it. */
export function spoilerLevel(entry: BorutoEntry): string {
  const g = entry.gate;
  if (!g) return 'Premise · no spoilers';
  const parts: string[] = [];
  if (g.manga !== undefined) parts.push(`manga ch. ${g.manga}`);
  if (g.tbv !== undefined) parts.push(`Two Blue Vortex ch. ${g.tbv}`);
  if (g.anime !== undefined) parts.push(`anime ep. ${g.anime}`);
  return `Story up to ${parts.join(' or ')}`;
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

export type ChronicleHitVia = 'event' | 'person' | 'group' | 'place' | 'concept' | 'figure';
export interface ChronicleHit { entry: BorutoEntry; score: number; matched: string; via: ChronicleHitVia }

/**
 * Searches the events the reader may see by their own names and aliases, and
 * by the people, groups, places and concepts their visible articles involve.
 * Nothing locked — no event, link, concept or name — is ever searched.
 */
export function searchChronicle(query: string, p: BorutoProgress, limit = 30): ChronicleHit[] {
  const q = normalize(query);
  if (!q) return [];
  const hits: ChronicleHit[] = [];
  for (const ev of chronology(p)) {
    if (ev.locked) continue;
    const e = ev.entry;
    let best: ChronicleHit | undefined;
    const consider = (term: string, via: ChronicleHitVia, weight: number) => {
      const s = scoreTerm(q, normalize(term)) * weight;
      if (s > 0 && (!best || s > best.score)) best = { entry: e, score: s, matched: term, via };
    };
    consider(e.name, 'event', 1);
    for (const a of visible(e.aliases, p)) consider(a.value, 'event', 1);
    for (const c of connections(e, p)) {
      if (c.type === 'cause' || c.type === 'consequence' || c.entry.kind === 'event') continue;
      const via: ChronicleHitVia = PERSON.includes(c.entry.kind) ? 'person' : GROUP.includes(c.entry.kind) ? 'group' : PLACE.includes(c.entry.kind) ? 'place' : 'concept';
      consider(c.entry.name, via, 0.9);
      for (const a of visible(c.entry.aliases, p)) consider(a.value, via, 0.85);
    }
    const art = ev.article;
    if (art) {
      for (const k of visible(art.concepts, p)) consider(k.term, 'concept', 0.85);
      for (const o of visible(art.others, p)) consider(o.name, 'figure', 0.8);
    }
    if (best) hits.push({ ...best, score: best.score + (ev.tier === 'turning-point' ? 2 : 0) });
  }
  return hits.sort((a, b) => b.score - a.score || (a.entry.chronology!.order - b.entry.chronology!.order)).slice(0, limit);
}

export const VIA_LABEL: Record<ChronicleHitVia, string> = {
  event: 'Event', person: 'Involves', group: 'Involves', place: 'Takes place in', concept: 'Explains', figure: 'Involves',
};

/** The events an entry appears in (for character, group and place pages): visible only. */
export function eventsInvolving(id: string, p: BorutoProgress): BorutoEntry[] {
  const target = borutoEntry(id);
  if (!target) return [];
  return chronology(p).filter((ev) => !ev.locked && connections(ev.entry, p).some((c) => c.entry.id === id)).map((ev) => ev.entry);
}
