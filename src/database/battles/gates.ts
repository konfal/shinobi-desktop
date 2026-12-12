/**
 * Reveal points for Battle Intelligence, derived — never hand-written.
 *
 * A line is revealed at the LATEST manga chapter it cites (the reader must
 * have reached all of its evidence), the same rule the Living Timeline uses.
 * For anime viewers it is revealed at the latest episode that adapts any of
 * those chapters, read from the battle's adaptation table. If a cited
 * chapter has no recorded episode, the line has no anime placement and stays
 * hidden from anime-only viewers — the app's safe default (`isRevealed`).
 *
 * `revealAt` can only push a line later, never earlier.
 *
 * Pure: no React, no app imports. The single visibility decision is still
 * the app-wide `isRevealed` in features/spoilers.
 */
import { isRevealed } from '../../features/spoilers/spoilers.ts';
import type { AnimeSeries, ReaderProgress, SpoilerGate } from '../types.ts';

import type { Battle, BattleSource } from './schema.ts';

type Episode = { series: AnimeSeries; episode: number };
type RevealAt = { manga?: number; anime?: Episode } | undefined;

const seriesRank: Record<AnimeSeries, number> = { naruto: 0, shippuden: 1 };
const later = (a: Episode, b: Episode) => (seriesRank[a.series] - seriesRank[b.series] || a.episode - b.episode) > 0;

/** The latest episode that adapts a chapter (a chapter split across two episodes is revealed by the second). */
export function episodeFor(battle: Pick<Battle, 'adaptation'>, chapter: number): Episode | undefined {
  let best: Episode | undefined;
  for (const a of battle.adaptation) if (a.chapters.includes(chapter) && (!best || later(a.episode, best))) best = a.episode;
  return best;
}

function sourceMap(battle: Pick<Battle, 'sources'>): Map<string, BattleSource> {
  return new Map(battle.sources.map((s) => [s.id, s]));
}

const cache = new WeakMap<object, Map<string, BattleSource>>();
function sourcesOf(battle: Pick<Battle, 'sources'>) {
  let m = cache.get(battle);
  if (!m) { m = sourceMap(battle); cache.set(battle, m); }
  return m;
}

/** Chapters a set of sources rests on (manga sources only). */
export function chaptersOf(battle: Pick<Battle, 'sources'>, sourceIds: readonly string[]): number[] {
  const m = sourcesOf(battle);
  const out: number[] = [];
  for (const id of sourceIds) { const s = m.get(id); if (s?.medium === 'manga' && s.chapter) out.push(s.chapter); }
  return out;
}

/**
 * The reveal point of a line citing `sourceIds`.
 * Returns undefined only for a line with no manga evidence at all, which the
 * validator refuses (so it never ships).
 */
export function gateFor(battle: Pick<Battle, 'sources' | 'adaptation'>, sourceIds: readonly string[], push?: RevealAt): SpoilerGate | undefined {
  const m = sourcesOf(battle);
  const chapters: number[] = [];
  const episodes: (Episode | undefined)[] = [];
  for (const id of sourceIds) {
    const s = m.get(id);
    if (!s) continue;
    if (s.medium === 'manga' && s.chapter) { chapters.push(s.chapter); episodes.push(episodeFor(battle, s.chapter)); }
    else if (s.episode) episodes.push(s.episode);
  }
  if (push?.manga) chapters.push(push.manga);
  if (!chapters.length) return undefined;
  const manga = Math.max(...chapters);
  // Every cited chapter must have an episode; one unknown placement hides the line from anime viewers.
  let anime: Episode | undefined;
  if (episodes.length && episodes.every(Boolean)) {
    anime = episodes.reduce<Episode>((best, e) => (later(e!, best) ? e! : best), episodes[0]!);
    if (push?.anime && later(push.anime, anime)) anime = push.anime;
  }
  return anime ? { manga, anime } : { manga };
}

/** The gate of anything with `sources` (and optionally `revealAt`). */
export function gateOf(battle: Pick<Battle, 'sources' | 'adaptation'>, item: { sources: readonly string[]; revealAt?: RevealAt }): SpoilerGate | undefined {
  return gateFor(battle, item.sources, item.revealAt);
}

export function revealedItem(battle: Pick<Battle, 'sources' | 'adaptation'>, item: { sources: readonly string[]; revealAt?: RevealAt }, progress: ReaderProgress): boolean {
  const gate = gateOf(battle, item);
  // No manga evidence: never shown (the validator refuses such lines; this is the belt to its braces).
  return gate ? isRevealed(gate, progress) : progress.mode === 'full';
}

/** A chapter as a reveal point, with its anime placement from the battle's table. */
export function chapterGate(battle: Pick<Battle, 'adaptation'>, chapter: number): SpoilerGate {
  const anime = episodeFor(battle, chapter);
  return anime ? { manga: chapter, anime } : { manga: chapter };
}

/** Where the battle itself becomes visible: its premise's reveal point. */
export function battleGate(battle: Battle): SpoilerGate | undefined {
  return gateOf(battle, battle.overview.premise);
}

/** Whether the masked identity has been revealed to this reader. */
export function maskLifted(battle: Pick<Battle, 'mask'>, progress: ReaderProgress): boolean {
  return !battle.mask || isRevealed(battle.mask.revealedAt, progress);
}

/** A participant's own entry point into the battle. */
export function joinGate(battle: Pick<Battle, 'adaptation'>, joins: number): SpoilerGate {
  return chapterGate(battle, joins);
}
