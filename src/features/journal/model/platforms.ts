/**
 * Export targets for threads. Limits are configuration, not code: each
 * profile says how a post is counted, how long it may be and how many images
 * it may carry. Checked against the platforms' published limits in
 * November 2026 (X 280 weighted / 25,000 for Premium, 4 images; Bluesky 300
 * graphemes, 4 images; Threads 500, 10 images). Platforms change these;
 * update the table, nothing else.
 *
 * SHINOBI does not post to any of these platforms. A profile only shapes
 * counting, warnings and the export.
 */

export type Counter = 'x-weighted' | 'graphemes';

export interface PlatformProfile {
  id: string;
  label: string;
  short: string;
  /** null = no limit */
  limit: number | null;
  counter: Counter;
  maxImages: number;
  altTextLimit: number | null;
  /** Shown under the counter. */
  note: string;
}

export const PLATFORMS: PlatformProfile[] = [
  {
    id: 'x', label: 'X / Twitter', short: 'X', limit: 280, counter: 'x-weighted', maxImages: 4, altTextLimit: 1000,
    note: 'Counted the way X counts: links as 23, most CJK characters and emoji as 2.',
  },
  {
    id: 'x-premium', label: 'X Premium (long posts)', short: 'X+', limit: 25_000, counter: 'x-weighted', maxImages: 4, altTextLimit: 1000,
    note: 'Only for accounts with X Premium long posts.',
  },
  { id: 'bluesky', label: 'Bluesky', short: 'Bsky', limit: 300, counter: 'graphemes', maxImages: 4, altTextLimit: 2000, note: 'Counted as visible characters.' },
  { id: 'threads', label: 'Threads', short: 'Threads', limit: 500, counter: 'graphemes', maxImages: 10, altTextLimit: null, note: 'Counted as visible characters.' },
  { id: 'editorial', label: 'Editorial (no limit)', short: 'Free', limit: null, counter: 'graphemes', maxImages: 20, altTextLimit: null, note: 'No per-post limit.' },
];

export const DEFAULT_PLATFORM = 'x';
export function platformById(id: string): PlatformProfile {
  return PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0];
}

/* ------------------------------------------------------------------ */
/* Counting                                                            */
/* ------------------------------------------------------------------ */

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;

const isJoiner = (cp: number) => cp === 0x200d;
/** Code points that attach to the previous one rather than standing alone. */
const isExtender = (cp: number) =>
  cp === 0xfe0f || cp === 0xfe0e || (cp >= 0x1f3fb && cp <= 0x1f3ff) || (cp >= 0x0300 && cp <= 0x036f) || (cp >= 0xe0020 && cp <= 0xe007f);
const isRegionalIndicator = (cp: number) => cp >= 0x1f1e6 && cp <= 0x1f1ff;

/**
 * Approximate grapheme clusters without Intl.Segmenter (not available on
 * every React Native engine): joins ZWJ sequences, variation selectors, skin
 * tones, combining marks and flag pairs.
 */
export function graphemes(text: string): string[] {
  const cps = Array.from(text);
  const out: string[] = [];
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i].codePointAt(0)!;
    const prev = out.length ? out[out.length - 1] : '';
    const prevLast = prev ? Array.from(prev).pop()!.codePointAt(0)! : -1;
    if (out.length && (isExtender(cp) || isJoiner(cp) || isJoiner(prevLast))) {
      out[out.length - 1] = prev + cps[i];
      continue;
    }
    if (out.length && isRegionalIndicator(cp) && Array.from(prev).length === 1 && isRegionalIndicator(prevLast)) {
      out[out.length - 1] = prev + cps[i];
      continue;
    }
    out.push(cps[i]);
  }
  return out;
}

/** X's weighting: these ranges count 1, everything else (CJK, emoji…) counts 2. */
function xWeight(cluster: string): number {
  const cp = cluster.codePointAt(0)!;
  if (Array.from(cluster).length > 1 && cp > 0x2000) return 2; // emoji sequences
  if (cp <= 4351 || (cp >= 8192 && cp <= 8205) || (cp >= 8208 && cp <= 8223) || (cp >= 8242 && cp <= 8247)) return 1;
  return 2;
}

export function countFor(text: string, profile: PlatformProfile): number {
  if (profile.counter === 'graphemes') return graphemes(text).length;
  let n = 0;
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    for (const g of graphemes(text.slice(last, m.index))) n += xWeight(g);
    n += 23;
    last = (m.index ?? 0) + m[0].length;
  }
  for (const g of graphemes(text.slice(last))) n += xWeight(g);
  return n;
}

export interface PostCheck {
  count: number;
  limit: number | null;
  remaining: number | null;
  over: boolean;
  /** within 10% of the limit */
  near: boolean;
  imagesOver: boolean;
  empty: boolean;
}

export function checkPost(text: string, images: number, profile: PlatformProfile): PostCheck {
  const count = countFor(text, profile);
  const limit = profile.limit;
  const remaining = limit == null ? null : limit - count;
  return {
    count, limit, remaining,
    over: remaining != null && remaining < 0,
    near: remaining != null && remaining >= 0 && remaining <= Math.ceil((limit ?? 0) * 0.1),
    imagesOver: images > profile.maxImages,
    empty: !text.trim() && images === 0,
  };
}

/** Numbering suffix added on export, e.g. " 3/12". */
export const numbering = (i: number, total: number) => `${i + 1}/${total}`;
