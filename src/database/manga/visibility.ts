/**
 * Spoiler rules for the archive, built on the app's single rule
 * (`isRevealed` in features/spoilers). A chapter is its own reveal point.
 *
 * Anime-mode readers: a chapter has no exact episode, and we never infer one.
 * We reveal a chapter only when the reader has finished the anime's adaptation
 * of its whole arc (arc episode ranges come from the arc index). Chapters whose
 * arc has no recorded episodes stay hidden for anime readers — safe default.
 */
import { isFactRevealed, isRevealed } from '../../features/spoilers/spoilers.ts';
import type { Gated, ReaderProgress, SpoilerGate } from '../types.ts';

import { arcEpisodes, arcFor } from './catalog.ts';

export function chapterGate(n: number): SpoilerGate {
  const arc = arcFor(n);
  const eps = arc ? arcEpisodes(arc) : undefined;
  return eps ? { manga: n, anime: { series: eps.series, episode: eps.range[1] } } : { manga: n };
}

export function isChapterRevealed(n: number, progress: ReaderProgress): boolean {
  if (progress.mode === 'full') return true;
  if (progress.mode === 'manga') return n <= progress.chapter;
  return isRevealed(chapterGate(n), progress);
}

/**
 * The revealed chapters as inclusive ranges — used to bound retrieval (local
 * or remote) before it runs. Not always a prefix: anime readers can have
 * Kakashi Gaiden hidden while later Part II arcs are visible.
 */
export function revealedRanges(progress: ReaderProgress): [number, number][] {
  if (progress.mode === 'full') return [[1, 700]];
  if (progress.mode === 'manga') return progress.chapter >= 1 ? [[1, Math.min(700, progress.chapter)]] : [];
  const out: [number, number][] = [];
  for (let n = 1; n <= 700; n++) {
    if (!isChapterRevealed(n, progress)) continue;
    const last = out[out.length - 1];
    if (last && last[1] === n - 1) last[1] = n;
    else out.push([n, n]);
  }
  return out;
}

/** Extra context quoted in a chapter can span several source chapters. */
export function chapterFactVisible(fact: Gated<unknown>, progress: ReaderProgress) {
  return fact.gateStatus !== 'unverified' && isFactRevealed(fact, progress) &&
    !fact.cites?.some(c => c.canon === 'manga' && c.chapter && !isChapterRevealed(c.chapter, progress));
}

/** Whether something gated at chapter `revealAt` (an event inside a chapter, an identity) is visible. */
export function isPointRevealed(revealAt: number, progress: ReaderProgress): boolean {
  return progress.mode === 'full' || isChapterRevealed(revealAt, progress);
}
