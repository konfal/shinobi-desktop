/**
 * Recent searches that respect spoiler protection, for both universes.
 *
 * What someone typed can be a spoiler by itself, and free text cannot be
 * judged by the records it happens to match. So each search remembers the
 * boundary it was made under, and is shown again only where the reader has
 * reached at least that far. A search saved before this existed has no
 * boundary: it counts as made with protection off.
 *
 * Kept on this device, never synced. `by` is the account whose data the
 * device held at the time, for stores that are not put aside with an account.
 */
export interface PastQuery<B> { q: string; at: number; under: B | null; by?: string | null }

export const HISTORY_LIMIT = 8;

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function remember<B>(list: readonly PastQuery<B>[], text: string, under: B | null, at: number, by: string | null = null): PastQuery<B>[] {
  const q = text.trim().replace(/\s+/g, ' ');
  if (q.length < 2 || q.length > 200) return list as PastQuery<B>[];
  // The same words typed again belong to the boundary they were last typed under.
  return [{ q, at, under, by }, ...list.filter((x) => !(same(x.q, q) && (x.by ?? null) === by))].slice(0, HISTORY_LIMIT);
}

export const forget = <B>(list: readonly PastQuery<B>[], q: string, by: string | null = null): PastQuery<B>[] =>
  list.filter((x) => !(same(x.q, q) && (x.by ?? null) === by));

/** Everything of one reader, including searches hidden right now. */
export const forgetAll = <B>(list: readonly PastQuery<B>[], by: string | null = null): PastQuery<B>[] => list.filter((x) => (x.by ?? null) !== by);

/** The searches that may be shown: `within` says whether one boundary lies inside the current one. */
export function visibleQueries<B>(list: readonly PastQuery<B>[], unprotected: boolean, within: (under: B) => boolean, by: string | null = null): string[] {
  return list.filter((x) => (x.by ?? null) === by && (unprotected || (x.under !== null && within(x.under)))).map((x) => x.q);
}

/** Stored history of any age: plain strings from before boundaries were kept, and anything unusable, handled here once. */
export function readHistory<B>(stored: unknown, legacy: unknown, valid: (under: unknown) => under is B): PastQuery<B>[] {
  const out: PastQuery<B>[] = [];
  const add = (x: PastQuery<B>) => { if (x.q.trim().length >= 2 && !out.some((y) => same(y.q, x.q) && (y.by ?? null) === (x.by ?? null))) out.push(x); };
  for (const e of Array.isArray(stored) ? stored : []) {
    if (!e || typeof e.q !== 'string') continue;
    add({ q: e.q, at: typeof e.at === 'number' ? e.at : 0, under: valid(e.under) ? e.under : null, by: typeof e.by === 'string' ? e.by : null });
  }
  for (const q of Array.isArray(legacy) ? legacy : []) if (typeof q === 'string') add({ q, at: 0, under: null, by: null });
  return out.slice(0, HISTORY_LIMIT);
}
