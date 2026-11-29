/**
 * The reader's own trail through the Manga Archive — pure state and rules,
 * so they can be tested without a device. `store.ts` persists it.
 *
 * Terminology: a chapter is "explored" when the reader has opened SHINOBI's
 * explanation of it. That is not the same as reading the manga, and the UI
 * never says "read".
 *
 * Spoilers: everything here is filtered through the reader's CURRENT
 * setting when shown. If they lower it, chapters, bookmarks and searches
 * beyond the new point disappear from view (they are kept, not deleted, and
 * come back when the setting is raised again).
 *
 * Privacy: only chapter numbers, arc ids and the last few search phrases are
 * kept, on this device. Searches can be cleared, and are capped.
 */
import { isChapterRevealed, revealedRanges } from '../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../database/types.ts';

export type Bookmark =
  | { kind: 'chapter'; chapter: number; savedAt: number }
  | { kind: 'event'; chapter: number; eventId: string; title: string; savedAt: number }
  | { kind: 'result'; chapter: number; query: string; savedAt: number };

export interface RecentSearch {
  query: string;
  at: number;
  /** Furthest chapter the reader could see when they searched; hidden again below it. */
  reach: number;
}

export interface MangaTrail {
  /** chapter number → first time explored (ms). */
  explored: Record<number, number>;
  lastChapter: number | null;
  recentChapters: number[];
  recentArcs: string[];
  recentSearches: RecentSearch[];
  bookmarks: Bookmark[];
  /** chapter → scroll offset, so returning to a chapter lands where the reader was. */
  positions: Record<number, number>;
}

export const LIMITS = { recentChapters: 12, recentArcs: 6, recentSearches: 10, positions: 40, bookmarks: 300 } as const;

export const emptyTrail = (): MangaTrail => ({
  explored: {}, lastChapter: null, recentChapters: [], recentArcs: [], recentSearches: [], bookmarks: [], positions: {},
});

const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 700;

/* ------------------------------------------------------------------ */
/* Updates (each returns a new trail, never mutates)                   */
/* ------------------------------------------------------------------ */

export function explore(t: MangaTrail, chapter: number, now = Date.now()): MangaTrail {
  if (!valid(chapter)) return t;
  return {
    ...t,
    explored: t.explored[chapter] ? t.explored : { ...t.explored, [chapter]: now },
    lastChapter: chapter,
    recentChapters: [chapter, ...t.recentChapters.filter((n) => n !== chapter)].slice(0, LIMITS.recentChapters),
  };
}

export function openArc(t: MangaTrail, arcId: string): MangaTrail {
  return { ...t, recentArcs: [arcId, ...t.recentArcs.filter((a) => a !== arcId)].slice(0, LIMITS.recentArcs) };
}

/** The furthest chapter a reader can see — recorded with each search. */
export function reachOf(progress: ReaderProgress): number {
  const r = revealedRanges(progress);
  return r.length ? r[r.length - 1][1] : 0;
}

export function pushSearch(t: MangaTrail, query: string, progress: ReaderProgress, now = Date.now()): MangaTrail {
  const q = query.trim().replace(/\s+/g, ' ');
  if (q.length < 2 || q.length > 200) return t;
  const rest = t.recentSearches.filter((s) => s.query.toLowerCase() !== q.toLowerCase());
  return { ...t, recentSearches: [{ query: q, at: now, reach: reachOf(progress) }, ...rest].slice(0, LIMITS.recentSearches) };
}

export const clearSearches = (t: MangaTrail): MangaTrail => ({ ...t, recentSearches: [] });

export function bookmarkKey(b: Pick<Bookmark, 'kind' | 'chapter'> & { eventId?: string; query?: string }): string {
  return b.kind === 'chapter' ? `chapter:${b.chapter}` : b.kind === 'event' ? `event:${b.chapter}:${b.eventId}` : `result:${b.chapter}:${(b.query ?? '').toLowerCase()}`;
}

export function toggleBookmark(t: MangaTrail, b: Bookmark): MangaTrail {
  if (!valid(b.chapter)) return t;
  const k = bookmarkKey(b);
  const has = t.bookmarks.some((x) => bookmarkKey(x) === k);
  return { ...t, bookmarks: has ? t.bookmarks.filter((x) => bookmarkKey(x) !== k) : [b, ...t.bookmarks].slice(0, LIMITS.bookmarks) };
}

export const isBookmarked = (t: MangaTrail, b: Parameters<typeof bookmarkKey>[0]) => t.bookmarks.some((x) => bookmarkKey(x) === bookmarkKey(b));

export function rememberPosition(t: MangaTrail, chapter: number, y: number): MangaTrail {
  if (!valid(chapter) || !Number.isFinite(y) || y < 0) return t;
  const entries = Object.entries({ ...t.positions, [chapter]: Math.round(y) });
  // Keep the most recent chapters only (insertion order: re-add moves to the end).
  const trimmed = entries.filter(([k]) => Number(k) !== chapter).slice(-(LIMITS.positions - 1));
  return { ...t, positions: Object.fromEntries([...trimmed, [String(chapter), Math.round(y)]]) };
}

/** Drops anything malformed from persisted data (older versions, hand edits). */
export function sanitize(raw: unknown): MangaTrail {
  const t = { ...emptyTrail(), ...(raw && typeof raw === 'object' ? raw as Partial<MangaTrail> : {}) };
  return {
    explored: Object.fromEntries(Object.entries(t.explored ?? {}).filter(([k, v]) => valid(Number(k)) && typeof v === 'number')),
    lastChapter: typeof t.lastChapter === 'number' && valid(t.lastChapter) ? t.lastChapter : null,
    recentChapters: (t.recentChapters ?? []).filter((n) => typeof n === 'number' && valid(n)).slice(0, LIMITS.recentChapters),
    recentArcs: (t.recentArcs ?? []).filter((a) => typeof a === 'string').slice(0, LIMITS.recentArcs),
    recentSearches: (t.recentSearches ?? []).filter((s) => s && typeof s.query === 'string' && typeof s.reach === 'number').slice(0, LIMITS.recentSearches),
    bookmarks: (t.bookmarks ?? []).filter((b) => b && typeof b.chapter === 'number' && valid(b.chapter) && ['chapter', 'event', 'result'].includes(b.kind)),
    positions: Object.fromEntries(Object.entries(t.positions ?? {}).filter(([k, v]) => valid(Number(k)) && typeof v === 'number')),
  };
}

/* ------------------------------------------------------------------ */
/* What the reader may see right now                                   */
/* ------------------------------------------------------------------ */

export interface TrailView {
  /** Where "Continue exploring" goes: the last explored chapter, if still visible. */
  continueAt: number | null;
  recentChapters: number[];
  recentArcs: string[];
  recentSearches: RecentSearch[];
  bookmarks: Bookmark[];
  exploredCount: number;
  isExplored: (n: number) => boolean;
}

export function viewTrail(t: MangaTrail, progress: ReaderProgress, arcVisible: (id: string) => boolean): TrailView {
  const ok = (n: number) => isChapterRevealed(n, progress);
  const reach = reachOf(progress);
  const exploredVisible = Object.keys(t.explored).map(Number).filter(ok);
  return {
    continueAt: t.lastChapter && ok(t.lastChapter) ? t.lastChapter : t.recentChapters.find(ok) ?? null,
    recentChapters: t.recentChapters.filter(ok),
    recentArcs: t.recentArcs.filter(arcVisible),
    recentSearches: t.recentSearches.filter((s) => s.reach <= reach),
    bookmarks: t.bookmarks.filter((b) => ok(b.chapter)),
    exploredCount: exploredVisible.length,
    isExplored: (n) => ok(n) && !!t.explored[n],
  };
}

/** Explored share of an arc, counted over chapters the reader may see. */
export function arcProgress(t: MangaTrail, range: [number, number], progress: ReaderProgress): { explored: number; visible: number } {
  let explored = 0; let visible = 0;
  for (let n = range[0]; n <= range[1]; n++) {
    if (!isChapterRevealed(n, progress)) continue;
    visible++;
    if (t.explored[n]) explored++;
  }
  return { explored, visible };
}
