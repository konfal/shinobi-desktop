/**
 * Conflict policies: what happens when the same record changed on this
 * device and somewhere else before the two could agree.
 *
 * A side is the record's value (`null` = deleted) and when it was changed
 * (ISO time from the device that made the change). Every policy is
 * deterministic and symmetric in what it keeps: two devices resolving the
 * same conflict end up with the same value, so they converge.
 *
 * There is deliberately no universal last-write-wins. See
 * docs/account-system/README.md ("Conflict policies") for the per-feature table.
 */
import { sameJson, stableStringify, type Json } from './json.ts';

export interface Side { v: Json | null; at: string }

export interface MergeContext {
  /** The value this device last agreed with the server, before its local change (if known). */
  base: Json | null | undefined;
}

export type Policy = (local: Side, remote: Side, ctx: MergeContext) => Side;

const later = (a: string, b: string) => (a > b ? a : b);

/** The newer change wins; on an exact tie the server's copy wins (both devices agree on it). */
export const lastWriteWins: Policy = (local, remote) => (local.at > remote.at ? local : remote);

/**
 * Membership (bookmarks, saved records): add and remove are ordinary
 * timestamped changes, so a later removal beats an earlier add on any
 * device and a stale device can never resurrect something removed after
 * its own change. Re-adding later wins again.
 */
export const membership: Policy = lastWriteWins;

const sortKey = (v: Json) => (typeof v === 'number' ? v.toString().padStart(16, '0') : stableStringify(v));

/** Grow-only sets (chapters explored, records discovered): the union, in a stable order. */
export const union: Policy = (local, remote) => {
  const a = Array.isArray(local.v) ? local.v : [];
  const b = Array.isArray(remote.v) ? remote.v : [];
  const seen = new Map<string, Json>();
  for (const x of [...a, ...b]) seen.set(stableStringify(x), x);
  const v = [...seen.values()].sort((x, y) => (sortKey(x) < sortKey(y) ? -1 : sortKey(x) > sortKey(y) ? 1 : 0));
  return { v, at: later(local.at, remote.at) };
};

/**
 * Append-only logs (quiz results, finished runs): entries from both sides,
 * de-duplicated by identity, newest first, capped.
 */
export function log(identity: (entry: Json) => string, time: (entry: Json) => number, cap: number): Policy {
  return (local, remote) => {
    const a = Array.isArray(local.v) ? local.v : [];
    const b = Array.isArray(remote.v) ? remote.v : [];
    const byId = new Map<string, Json>();
    for (const x of [...b, ...a]) if (!byId.has(identity(x))) byId.set(identity(x), x);
    const v = [...byId.values()].sort((x, y) => time(y) - time(x) || (identity(x) < identity(y) ? -1 : 1)).slice(0, cap);
    return { v, at: later(local.at, remote.at) };
  };
}

/**
 * Progress records (an investigation, a learning card): the copy with more
 * meaningful progress wins, so a device that lagged behind can never wipe
 * progress made elsewhere. Equal progress → the newer change.
 */
export function furthest(score: (v: Json) => number): Policy {
  return (local, remote, ctx) => {
    if (local.v === null || remote.v === null) return lastWriteWins(local, remote, ctx);
    const a = score(local.v);
    const b = score(remote.v);
    if (a !== b) return a > b ? local : remote;
    return lastWriteWins(local, remote, ctx);
  };
}

/** How far a spoiler setting reaches, for comparison within the same mode. `Infinity` for "off". */
function reach(v: Json | null): { mode: string; n: number } | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const mode = String((v as Record<string, Json>).mode);
  if (mode === 'full') return { mode, n: Number.POSITIVE_INFINITY };
  if (mode === 'manga') return { mode, n: Number((v as Record<string, Json>).chapter) || 0 };
  if (mode === 'anime') {
    const o = v as Record<string, Json>;
    return { mode: `anime`, n: (o.series === 'shippuden' ? 1000 : 0) + (Number(o.episode) || 0) };
  }
  return null;
}

/**
 * Reading / spoiler progress. Normally the furthest point wins, so a stale
 * device cannot move the reader backwards. The exception is a deliberate
 * rewind: if this device's change moved progress back from what it had
 * agreed with the server, and it is the newer change, it is respected.
 * Different modes (manga vs anime) cannot be compared: the newer choice wins.
 */
export const readingProgress: Policy = (local, remote, ctx) => {
  const l = reach(local.v);
  const r = reach(remote.v);
  const b = reach(ctx.base ?? null);
  if (!l || !r || l.mode !== r.mode) return lastWriteWins(local, remote, ctx);
  const rewound = b && b.mode === l.mode && l.n < b.n;
  if (rewound && local.at > remote.at) return local;
  if (l.n === r.n) return lastWriteWins(local, remote, ctx);
  return l.n > r.n ? local : remote;
};

/** One medium's place `{ n }`: the furthest point wins, except over a newer, deliberate rewind (as above). */
export const readingPlace: Policy = (local, remote, ctx) => {
  const n = (v: Json | null | undefined) => (v && typeof v === 'object' && !Array.isArray(v) && typeof v.n === 'number' ? v.n : null);
  const l = n(local.v);
  const r = n(remote.v);
  const b = n(ctx.base);
  if (l === null || r === null || l === r) return lastWriteWins(local, remote, ctx);
  if (b !== null && l < b && local.at > remote.at) return local;
  return l > r ? local : remote;
};

/**
 * Academy question progress `{ mastered: string[]; missed: string[] }`:
 * mastered is a union (a question mastered anywhere stays mastered); a
 * question is "missed" if missed on either side and not mastered on either.
 */
export const questions: Policy = (local, remote) => {
  const get = (s: Side, k: 'mastered' | 'missed'): string[] => {
    const o = s.v && typeof s.v === 'object' && !Array.isArray(s.v) ? (s.v as Record<string, Json>)[k] : null;
    return Array.isArray(o) ? o.filter((x): x is string => typeof x === 'string') : [];
  };
  const mastered = [...new Set([...get(local, 'mastered'), ...get(remote, 'mastered')])].sort();
  const missed = [...new Set([...get(local, 'missed'), ...get(remote, 'missed')])].filter((k) => !mastered.includes(k)).sort();
  return { v: { mastered, missed }, at: later(local.at, remote.at) };
};

/** True when two sides carry the same value (time aside). */
export const sameValue = (a: Side, b: Side) => sameJson(a.v, b.v);

/**
 * The Manga Archive trail: `{ lastChapter, explored }` where `explored` maps a
 * chapter number to when it was first opened. Chapters explored are a union —
 * reading chapter 40 on a phone and 300 on a desktop means both were read —
 * and each chapter keeps the *earliest* time it was opened, because "first
 * explored" is what it means. `lastChapter` is where to carry on from, so the
 * newer change wins: a reader who went back to re-read chapter 10 meant it.
 */
export const mangaTrail: Policy = (local, remote) => {
  const side = (s: Side) => (s.v && typeof s.v === 'object' && !Array.isArray(s.v) ? (s.v as Record<string, Json>) : {});
  const l = side(local);
  const r = side(remote);

  const explored: Record<string, Json> = {};
  for (const source of [r.explored, l.explored]) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) continue;
    for (const [chapter, at] of Object.entries(source as Record<string, Json>)) {
      const previous = explored[chapter];
      // Keep the earlier of the two first-opened times.
      explored[chapter] = typeof previous === 'number' && typeof at === 'number' ? Math.min(previous, at) : (previous ?? at);
    }
  }

  const newer = local.at > remote.at ? l : r;
  return { v: { lastChapter: newer.lastChapter ?? null, explored }, at: later(local.at, remote.at) };
};
