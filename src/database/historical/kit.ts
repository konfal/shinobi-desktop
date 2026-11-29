/**
 * Authoring kit for the Living Timeline's historical content.
 *
 * Every paragraph, stage, cause or link is a gated fact. `at(base)` returns
 * helpers bound to the entry's own reveal point: a paragraph citing later
 * chapters is gated at the LATEST chapter it cites (the reader must have
 * reached all of its evidence), never earlier than the entry itself.
 *
 * Chapter numbers come from per-sentence footnotes on the Naruto Fandom wiki
 * (ingestion/raw/fandom, retrieved 16 Nov 2026) checked against the chapter
 * index in ingestion/evidence/chapters.json — so they are "cross-checked",
 * not editor-verified. A chapter recalled editorially but not yet matched to
 * a footnote is written `review(n)` and marked "needs-review".
 *
 * Anime placement is never inferred from a chapter: a fact keeps an anime
 * gate only when it shares the entry's own (already placed) reveal point.
 */
import type { Citation, Gated, Provenance, SpoilerGate } from '../types.ts';

import { G } from '../content/gates.ts';

/** Named reveal points used by historical entries (manga chapter where the reader learns it). */
export const H = {
  start: G.start,
  hyugaAffair: { manga: 102 },
  konohaCrush: { manga: 116 },
  thirdDies: { manga: 138 },
  sasukeLeaves: G.sasukeLeaves,
  massacre: G.massacre,
  kakashiGaiden: G.kakashiGaiden,
  partTwo: { manga: 245 },
  sannin: { manga: 369 },
  ameOrphans: { manga: 372 },
  jiraiyaDies: { manga: 383 },
  brothers: G.brothers,
  foundingStory: G.foundingStory,
  truth: G.truth,
  painAssault: { manga: 413 },
  akatsukiFounding: { manga: 446 },
  kageSummit: { manga: 454 },
  sagesSons: { manga: 462 },
  warDeclared: { manga: 467 },
  firstWar: { manga: 481 },
  nineTailsTruth: { manga: 503 },
  rinDeath: { manga: 606 },
  hashiramaStory: { manga: 621 },
  hokageRevived: { manga: 620 },
  firstKageSummit: { manga: 648 },
  hagoromo: { manga: 670 },
  infiniteTsukuyomi: { manga: 677 },
  kaguyaReturns: { manga: 679 },
  kaguya: { manga: 681 },
  kaguyaSealed: { manga: 691 },
  finalValley: { manga: 693 },
  epilogue: { manga: 700 },
} satisfies Record<string, SpoilerGate>;

/** A chapter recalled editorially, not yet matched to a footnote. */
export interface Review { review: number }
export const review = (n: number): Review => ({ review: n });
type Ch = number | Review;

/** Non-manga sources, named rather than numbered. */
export interface Work { canon: Citation['canon']; work: string; note?: string }
export const novel = (work: string, note?: string): Work => ({ canon: 'novel', work, note });
export const databook = (work: string, note?: string): Work => ({ canon: 'databook', work, note });
export const animeOnly = (note: string): Work => ({ canon: 'anime-only', work: 'Naruto Shippūden (anime-original)', note });

const chOf = (c: Ch) => (typeof c === 'number' ? c : c.review);

export function citeOf(c: Ch): Citation {
  return typeof c === 'number'
    ? { canon: 'manga', chapter: c, verification: 'cross-checked', confidence: 'medium', note: 'Chapter from a per-sentence wiki footnote, matched to the chapter index.' }
    : { canon: 'manga', chapter: c.review, verification: 'needs-review', confidence: 'low', note: 'Chapter recalled editorially; not yet matched to a footnote.' };
}

const workCite = (w: Work): Citation => ({ canon: w.canon, work: w.work, verification: 'needs-review', confidence: 'medium', note: w.note });

/** The strictest of the entry gate and every cited chapter. */
function gateFor(base: SpoilerGate | undefined, chs: Ch[]): SpoilerGate | undefined {
  const top = Math.max(base?.manga ?? 0, ...chs.map(chOf));
  if (!top) return undefined;
  if (base && top === base.manga) return base; // keeps a verified anime placement
  return { manga: top };
}

export interface Bound {
  /** A paragraph. Pass the chapters it rests on; a `Work` for non-manga sources. */
  p(text: string, chs?: (Ch | Work)[]): Gated<string>;
  /** Any gated value. */
  g<T>(value: T, chs?: (Ch | Work)[]): Gated<T>;
  /**
   * A fact only non-manga sources support, whose reveal point in the story is
   * not established: no gate, status "unverified" — shown only with spoiler
   * protection off, as the project's spoiler rule requires.
   */
  u<T>(value: T, works: Work[]): Gated<T>;
}

export function at(base: SpoilerGate | undefined): Bound {
  const g = <T>(value: T, chs: (Ch | Work)[] = []): Gated<T> => {
    const chapters = chs.filter((c): c is Ch => typeof c === 'number' || 'review' in c);
    const works = chs.filter((c): c is Work => typeof c === 'object' && 'work' in c);
    const gate = gateFor(base, chapters);
    const cites = [...chapters.map(citeOf), ...works.map(workCite)];
    const out: Gated<T> = { value };
    if (gate) out.gate = gate;
    if (gate && cites.length && gate !== base) out.gateStatus = 'cited';
    if (cites.length) out.cites = cites;
    return out;
  };
  const u = <T>(value: T, works: Work[]): Gated<T> => ({ value, gateStatus: 'unverified', cites: works.map(workCite) });
  return { g, p: (text, chs) => g(text, chs), u };
}

/** Provenance shared by the historical archive: editorial synthesis, awaiting editor review. */
export const historyProvenance = (url?: string): Provenance => ({
  sources: [
    { work: 'Naruto manga (Masashi Kishimoto)' },
    { work: 'Naruto Fandom wiki — used for discovery and chapter footnotes, not as an authority', ...(url ? { url } : {}), retrievedAt: '2026-11-16' },
  ],
  status: 'needs-review',
  confidence: 'medium',
});

export const ref = {
  c: (id: string) => ({ kind: 'character' as const, id }),
  clan: (id: string) => ({ kind: 'clan' as const, id }),
  v: (id: string) => ({ kind: 'village' as const, id }),
  o: (id: string) => ({ kind: 'organization' as const, id }),
  l: (id: string) => ({ kind: 'location' as const, id }),
  e: (id: string) => ({ kind: 'event' as const, id }),
  era: (id: string) => ({ kind: 'era' as const, id }),
  j: (id: string) => ({ kind: 'jutsu' as const, id }),
};
