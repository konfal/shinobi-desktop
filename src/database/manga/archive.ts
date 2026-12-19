/**
 * The Manga Archive's data-access layer — the only module screens and the
 * Finder use. It joins the catalog (all 700), the editorial layer
 * (content/chapters.json) and evidence derived from the active SHINOBI
 * snapshot into one canonical `Chapter` record, and applies spoiler rules.
 *
 * Light vs. full: list screens use `ChapterSummary` (no breakdown, no
 * evidence) so 700 rows never pull detailed content; the chapter page asks
 * for the full record.
 */
import { GATE_CORRECTIONS } from './gate-corrections.ts';
import type { KnownIds } from './validate.ts';
import type { ContentSnapshot, ReaderProgress } from '../types.ts';

import { ARCS, PARTS, arcFor, partFor, titleFor, TOTAL_CHAPTERS, type Arc, type PartId, type TitleStatus } from './catalog.ts';
import { deriveEvidence, type EvidenceLink } from './evidence.ts';
import { chapterContentFileSchema, type ChapterContent, type ChapterEvent, type ContentStatus } from './schema.ts';
import { isChapterRevealed, isPointRevealed } from './visibility.ts';

import { chapterContentData as rawContent } from './content/chapters.generated.ts';

export type Completeness = 'breakdown' | 'evidence-only' | 'metadata-only';

export interface ChapterSummary {
  number: number;
  id: string;
  title: string | null;
  titleStatus: TitleStatus;
  titleEvidence?: string;
  part: PartId;
  arcId: string;
  arcTitle: string;
  previous: number | null;
  next: number | null;
  /** Editorial state of the breakdown, or null when none has been written. */
  contentStatus: ContentStatus | null;
  completeness: Completeness;
  /** One-line teaser from the authored summary (null without a breakdown). */
  teaser: string | null;
  narrativeImportance: number | null;
}

export interface Chapter extends ChapterSummary {
  content: ChapterContent | null;
  evidence: EvidenceLink[];
}

/* ------------------------------------------------------------------ */
/* Editorial layer                                                     */
/* ------------------------------------------------------------------ */

let editorial: Map<number, ChapterContent> = load(rawContent);

function load(raw: unknown): Map<number, ChapterContent> {
  const parsed = chapterContentFileSchema.safeParse(raw);
  // Invalid editorial content must never crash the app: the validator and
  // tests report it; the archive falls back to metadata-only pages.
  if (!parsed.success) return new Map();
  return new Map(parsed.data.chapters.filter((c) => c.contentStatus !== 'draft').map((c) => [c.number, c]));
}

/** Test / admin hook: replace the editorial layer (e.g. with a preview of an import). */
export function setEditorialContent(raw: unknown, includeDrafts = false): void {
  const parsed = chapterContentFileSchema.parse(raw);
  editorial = new Map(parsed.chapters.filter((c) => includeDrafts || c.contentStatus !== 'draft').map((c) => [c.number, c]));
  summaries = null;
  threadIndex = undefined;
}

let editorialList: { from: Map<number, ChapterContent>; list: ChapterContent[] } | null = null;

/**
 * The written breakdowns in chapter order. Memoised per editorial layer: the
 * same array is returned until the layer is replaced, so caches keyed on it
 * (the Finder's documents and index) survive across queries. Callers must not
 * mutate it.
 */
export function editorialChapters(): ChapterContent[] {
  if (editorialList?.from !== editorial) editorialList = { from: editorial, list: [...editorial.values()].sort((a, b) => a.number - b.number) };
  return editorialList.list;
}

/* ------------------------------------------------------------------ */
/* Evidence layer (memoised per snapshot)                              */
/* ------------------------------------------------------------------ */

export type SnapshotLike = Pick<ContentSnapshot, 'characters' | 'jutsu' | 'archive'>;
let evidenceSource: SnapshotLike | null = null;
let evidenceCache: Map<number, EvidenceLink[]> = new Map();
let snapshotProvider: (() => SnapshotLike) | null = null;

/** Wire the archive to the live content store (done once by the app; tests pass a snapshot). */
export function setSnapshotProvider(provider: () => SnapshotLike): void {
  snapshotProvider = provider;
}

function evidenceMap(): Map<number, EvidenceLink[]> {
  const snap = snapshotProvider?.();
  if (!snap) return evidenceCache;
  if (snap !== evidenceSource) {
    evidenceSource = snap;
    evidenceCache = deriveEvidence(snap);
    summaries = null;
  }
  return evidenceCache;
}

/* ------------------------------------------------------------------ */
/* Assembly                                                            */
/* ------------------------------------------------------------------ */

let summaries: ChapterSummary[] | null = null;

function teaserOf(text: string): string {
  const first = text.split(/(?<=[.!?])\s/)[0] ?? text;
  return first.length > 150 ? `${first.slice(0, 147).trimEnd()}…` : first;
}

function buildSummaries(): ChapterSummary[] {
  const ev = evidenceMap();
  const out: ChapterSummary[] = [];
  for (let n = 1; n <= TOTAL_CHAPTERS; n++) {
    const arc = arcFor(n)!;
    const t = titleFor(n);
    const c = editorial.get(n) ?? null;
    out.push({
      number: n,
      id: `chapter-${n}`,
      title: t.title,
      titleStatus: t.status,
      titleEvidence: t.evidence,
      part: partFor(n),
      arcId: arc.id,
      arcTitle: arc.title,
      previous: n > 1 ? n - 1 : null, // also gated on the full record
      next: n < TOTAL_CHAPTERS ? n + 1 : null,
      contentStatus: c?.contentStatus ?? null,
      completeness: c ? 'breakdown' : ev.get(n)?.length ? 'evidence-only' : 'metadata-only',
      teaser: c ? teaserOf(c.summary) : null,
      narrativeImportance: c?.narrativeImportance ?? null,
    });
  }
  return out;
}

/** Every chapter 1–700, unfiltered. Use for validation and admin only. */
export function allChapterSummaries(): ChapterSummary[] {
  evidenceMap();
  summaries ??= buildSummaries();
  return summaries;
}

export function chapterSummary(n: number): ChapterSummary | undefined {
  return allChapterSummaries()[n - 1];
}

/** The chapters the reader may see, in order. */
export function listChapters(progress: ReaderProgress): ChapterSummary[] {
  return allChapterSummaries().filter((c) => isChapterRevealed(c.number, progress));
}

/* ------------------------------------------------------------------ */
/* Spoiler-filtered full record                                        */
/* ------------------------------------------------------------------ */

export type ChapterAccess = { status: 'ok'; chapter: Chapter } | { status: 'locked' } | { status: 'not-found' };

/** The full chapter as this reader may see it: events, characters and evidence already filtered. */
export function getChapter(n: number, progress: ReaderProgress): ChapterAccess {
  if (!Number.isInteger(n) || n < 1 || n > TOTAL_CHAPTERS) return { status: 'not-found' };
  if (!isChapterRevealed(n, progress)) return { status: 'locked' };
  const s = allChapterSummaries()[n - 1];
  const content = editorial.get(n);
  return {
    status: 'ok',
    chapter: {
      ...s,
      previous: s.previous && isChapterRevealed(s.previous, progress) ? s.previous : null,
      next: s.next && isChapterRevealed(s.next, progress) ? s.next : null,
      content: content ? redactContent(content, progress) : null,
      evidence: (evidenceMap().get(n) ?? []).filter(e =>
        isPointRevealed(e.revealAt, progress) && !e.supportingChapters?.some(k => !isPointRevealed(k, progress))
      ).map(e => redactEvidence(e, progress)),
    },
  };
}

/** Removes later-gated events and related links, and applies identity masks the reader has not reached. */
export function redactContent(c: ChapterContent, progress: ReaderProgress): ChapterContent {
  const events = c.events.filter((e) => isPointRevealed(e.revealAt ?? c.number, progress));
  return {
    ...c,
    events,
    characters: c.characters,
    related: c.related.filter((r) => isChapterRevealed(r.chapter, progress)),
  };
}

/** Drops participants whose own involvement the reader has not reached yet. */
export function redactEvidence(e: EvidenceLink, progress: ReaderProgress): EvidenceLink {
  if (!e.hidden) return e;
  const still = Object.entries(e.hidden).filter(([, at]) => !isPointRevealed(at, progress)).map(([id]) => id);
  return still.length ? { ...e, characterIds: e.characterIds.filter((id) => !still.includes(id)) } : e;
}

/** Whether a character's identity in this chapter must still be hidden. */
export function isMasked(mask: { revealedAt: number } | undefined, progress: ReaderProgress): boolean {
  return !!mask && !isPointRevealed(mask.revealedAt, progress);
}

/** The masks that apply to an event for this reader (character id → label to show instead). */
export function activeMasks(e: ChapterEvent, progress: ReaderProgress): Map<string, string> {
  const m = new Map<string, string>();
  for (const x of e.masks ?? []) if (isMasked(x, progress)) m.set(x.characterId, x.shownAs);
  return m;
}

/* ------------------------------------------------------------------ */
/* Structure                                                           */
/* ------------------------------------------------------------------ */

export interface ArcView extends Arc {
  count: number;
  authored: number;
  evidenced: number;
  /** Chapters of this arc the reader may open. */
  revealed: number;
}

export function arcViews(progress: ReaderProgress): ArcView[] {
  const all = allChapterSummaries();
  return ARCS.map((a) => {
    const chs = all.slice(a.range[0] - 1, a.range[1]);
    return {
      ...a,
      count: chs.length,
      authored: chs.filter((c) => c.completeness === 'breakdown').length,
      evidenced: chs.filter((c) => c.completeness !== 'metadata-only').length,
      revealed: chs.filter((c) => isChapterRevealed(c.number, progress)).length,
    };
  }).filter((a) => a.revealed > 0);
}

export function getArc(id: string): Arc | undefined {
  return ARCS.find((a) => a.id === id);
}

export { ARCS, PARTS, TOTAL_CHAPTERS };

/* ------------------------------------------------------------------ */
/* Related chapters                                                    */
/* ------------------------------------------------------------------ */

export interface RelatedView { chapter: number; title: string | null; kind: string; note: string; basis: 'editorial' | 'thread' }

/**
 * Editor-written relations first, then chapters sharing an event thread
 * (same storyline). Never just "the next chapter": adjacency is already the
 * previous/next control.
 */
// Index raw chapter numbers only. Both ends of the thread are gated on every read.
let threadIndex: Map<string, Set<number>> | undefined;
function chaptersByThread() {
  if (!threadIndex) {
    threadIndex = new Map();
    for (const other of editorial.values()) {
      for (const e of other.events) {
        if (!e.threadId) continue;
        let numbers = threadIndex.get(e.threadId);
        if (!numbers) threadIndex.set(e.threadId, numbers = new Set());
        numbers.add(other.number);
      }
    }
  }
  return threadIndex;
}

export function relatedChapters(n: number, progress: ReaderProgress, limit = 6): RelatedView[] {
  const c = editorial.get(n);
  if (!c || !isChapterRevealed(n, progress) || limit <= 0) return [];
  const out: RelatedView[] = [];
  const seen = new Set<number>([n]);
  for (const r of c.related) {
    if (seen.has(r.chapter) || !isChapterRevealed(r.chapter, progress)) continue;
    seen.add(r.chapter);
    out.push({ chapter: r.chapter, title: chapterSummary(r.chapter)?.title ?? null, kind: r.kind, note: r.note, basis: 'editorial' });
  }
  if (out.length >= limit) return out.slice(0, limit);
  const threads = new Set(c.events.flatMap(e => e.threadId && isPointRevealed(e.revealAt ?? n, progress) ? [e.threadId] : []));
  if (!threads.size) return out;
  const candidates = new Set<number>();
  for (const thread of threads) for (const number of chaptersByThread().get(thread) ?? []) candidates.add(number);
  for (const number of [...candidates].sort((a, b) => a - b)) {
    if (out.length >= limit) break;
    const other = editorial.get(number)!;
    if (seen.has(other.number) || !isChapterRevealed(other.number, progress)) continue;
    const shared = other.events.find((e) => e.threadId && threads.has(e.threadId) && isPointRevealed(e.revealAt ?? other.number, progress));
    if (!shared) continue;
    seen.add(other.number);
    out.push({
      chapter: other.number, title: chapterSummary(other.number)?.title ?? null,
      kind: other.number < n ? 'earlier-context' : 'later-consequence',
      note: `Same storyline: ${shared.title}.`, basis: 'thread',
    });
  }
  return out.slice(0, limit);
}

/* ------------------------------------------------------------------ */
/* Coverage (honest completeness reporting)                            */
/* ------------------------------------------------------------------ */

export function coverage() {
  const all = allChapterSummaries();
  const by = (k: Completeness) => all.filter((c) => c.completeness === k).length;
  return {
    total: all.length,
    breakdown: by('breakdown'),
    published: all.filter((c) => c.contentStatus === 'published').length,
    needsReview: all.filter((c) => c.contentStatus === 'needs_review').length,
    verified: all.filter((c) => c.contentStatus === 'verified').length,
    evidenceOnly: by('evidence-only'),
    metadataOnly: by('metadata-only'),
    titlesNeedingReview: all.filter((c) => c.titleStatus !== 'verified').map((c) => c.number),
  };
}

/** The `ContentSnapshot` the archive derives evidence from, for scripts and tests. */


/** Ids a chapter record may reference, with the chapter each unlocks at. */
export function knownIdsFrom(s: SnapshotLike): KnownIds {
  const gates = new Map<string, number>();
  const gate = (kind: string, id: string, g: { manga?: number } | undefined) => { if (g?.manga != null) gates.set(`${kind}:${id}`, g.manga); };
  for (const c of s.characters) gate('character', c.id, c.gate);
  for (const j of s.jutsu) gate('jutsu', j.id, j.gate);
  const places = s.archive.filter((a) => a.kind === 'location' || a.kind === 'village');
  for (const a of places) gate('place', a.id, (a as { gate?: { manga?: number } }).gate);
  for (const g of GATE_CORRECTIONS) {
    const key = `${g.kind}:${g.id}`;
    if ((gates.get(key) ?? Infinity) > g.chapter) gates.set(key, g.chapter);
  }
  return {
    characters: new Set(s.characters.map((c) => c.id)),
    jutsu: new Set(s.jutsu.map((j) => j.id)),
    places: new Set(places.map((a) => a.id)),
    gates,
  };
}
