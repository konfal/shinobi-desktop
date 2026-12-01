/**
 * The `shinobi-manga` store as synced records: the reading trail, bookmarks
 * and where the reader was on the page.
 *
 * Three kinds, because they behave differently in a conflict:
 * - `manga.trail|me` — which chapters have been opened (a union) and where to
 *   carry on from (the newer choice).
 * - `manga.bookmark|<key>` — one record per bookmark, so adding one on a phone
 *   and removing another on a desktop both survive.
 * - `manga.position|<chapter>` — the scroll offset, so opening a chapter on
 *   another device lands where the reader stopped. The newer one wins.
 *
 * Not synced (DECISIONS.md → D13): `recentChapters`, `recentArcs` and
 * `recentSearches`. They are this device's short-term memory, and the searches
 * carry a record of what someone typed.
 */
import type { Bookmark, MangaTrail } from '@/features/manga/progress';

import type { Json } from '../sync/json.ts';
import { lastWriteWins, mangaTrail, membership } from '../sync/policies.ts';

import { ONE, storeDomain, type Binding, type StoreLike } from './support.ts';

/** The fields of `shinobi-manga` this domain touches. */
export type MangaSlice = Pick<MangaTrail, 'explored' | 'lastChapter' | 'bookmarks' | 'positions'>;

/** Matches `LIMITS` in features/manga/progress.ts; a sync must not grow past what the store keeps. */
export const POSITION_LIMIT = 40;
export const BOOKMARK_LIMIT = 300;
/** The archive's own range, as `progress.ts` validates it. */
const validChapter = (n: number) => Number.isInteger(n) && n >= 1 && n <= 700;

/** The same key the store uses, so a bookmark has one identity everywhere. */
export function bookmarkKey(b: Bookmark): string {
  return b.kind === 'chapter'
    ? `chapter:${b.chapter}`
    : b.kind === 'event'
      ? `event:${b.chapter}:${b.eventId}`
      : `result:${b.chapter}:${(b.query ?? '').toLowerCase()}`;
}

function toBookmark(value: Json): Bookmark | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const o = value as Record<string, Json>;
  const chapter = typeof o.chapter === 'number' ? o.chapter : NaN;
  const savedAt = typeof o.savedAt === 'number' ? o.savedAt : 0;
  if (!validChapter(chapter)) return null;
  if (o.kind === 'chapter') return { kind: 'chapter', chapter, savedAt };
  if (o.kind === 'event' && typeof o.eventId === 'string') {
    return { kind: 'event', chapter, eventId: o.eventId, title: typeof o.title === 'string' ? o.title : '', savedAt };
  }
  if (o.kind === 'result' && typeof o.query === 'string') return { kind: 'result', chapter, query: o.query, savedAt };
  return null;
}

/* ------------------------------------------------------------------ */

const trailBinding: Binding<MangaSlice> = {
  kind: 'manga.trail',
  policy: mangaTrail,
  deletable: false,
  isDefault: (value) => {
    const o = value as { lastChapter?: unknown; explored?: object } | null;
    return !o || (o.lastChapter == null && Object.keys(o.explored ?? {}).length === 0);
  },
  read: (state) => ({
    [ONE]: { lastChapter: state.lastChapter ?? null, explored: state.explored ?? {} } as unknown as Json,
  }),
  apply: (_state, incoming) => {
    const value = incoming[ONE];
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const o = value as Record<string, Json>;
    const explored: Record<number, number> = {};
    if (o.explored && typeof o.explored === 'object' && !Array.isArray(o.explored)) {
      for (const [chapter, at] of Object.entries(o.explored as Record<string, Json>)) {
        const n = Number(chapter);
        if (validChapter(n) && typeof at === 'number') explored[n] = at;
      }
    }
    const last = typeof o.lastChapter === 'number' && validChapter(o.lastChapter) ? o.lastChapter : null;
    return { explored, lastChapter: last };
  },
};

const bookmarksBinding: Binding<MangaSlice> = {
  kind: 'manga.bookmark',
  policy: membership,
  deletable: true,
  read: (state) => Object.fromEntries((state.bookmarks ?? []).map((b) => [bookmarkKey(b), b as unknown as Json])),
  apply: (state, incoming) => {
    const bookmarks = [...(state.bookmarks ?? [])];
    let changed = false;
    for (const [key, value] of Object.entries(incoming)) {
      const at = bookmarks.findIndex((b) => bookmarkKey(b) === key);
      if (value === null) {
        if (at >= 0) { bookmarks.splice(at, 1); changed = true; }
        continue;
      }
      const bookmark = toBookmark(value);
      // A record whose key does not match its contents is not this bookmark.
      if (!bookmark || bookmarkKey(bookmark) !== key) continue;
      if (at >= 0) continue;
      bookmarks.unshift(bookmark);
      changed = true;
    }
    if (!changed) return null;
    // Newest first, and never more than the store itself would keep.
    bookmarks.sort((a, b) => b.savedAt - a.savedAt);
    return { bookmarks: bookmarks.slice(0, BOOKMARK_LIMIT) };
  },
};

const positionsBinding: Binding<MangaSlice> = {
  kind: 'manga.position',
  policy: lastWriteWins,
  deletable: true,
  read: (state) => {
    const out: Record<string, Json> = {};
    for (const [chapter, y] of Object.entries(state.positions ?? {})) {
      if (validChapter(Number(chapter)) && typeof y === 'number') out[chapter] = { y } as unknown as Json;
    }
    return out;
  },
  apply: (state, incoming) => {
    const positions: Record<number, number> = { ...(state.positions ?? {}) };
    let changed = false;
    for (const [chapter, value] of Object.entries(incoming)) {
      const n = Number(chapter);
      if (!validChapter(n)) continue;
      if (value === null) {
        if (n in positions) { delete positions[n]; changed = true; }
        continue;
      }
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const y = (value as Record<string, Json>).y;
      if (typeof y !== 'number' || !Number.isFinite(y) || y < 0) continue;
      positions[n] = Math.round(y);
      changed = true;
    }
    if (!changed) return null;
    // The store keeps the 40 most recent; keep the same ceiling, highest
    // chapters last, so a long-synced account cannot grow without limit.
    const kept = Object.entries(positions)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .slice(-POSITION_LIMIT);
    return { positions: Object.fromEntries(kept.map(([k, v]) => [Number(k), v])) };
  },
};

export const MANGA_BINDINGS: Binding<MangaSlice>[] = [trailBinding, bookmarksBinding, positionsBinding];

export const mangaDomain = (store: StoreLike<MangaSlice>) => storeDomain('shinobi-manga', store, MANGA_BINDINGS);
