import type { AnimeSeries, Gated, GateStatus, ReaderProgress, SpoilerGate } from '../../database/types.ts';

const seriesOrder: Record<AnimeSeries, number> = { naruto: 0, shippuden: 1 };

/**
 * The single rule every feature uses to decide whether content is safe.
 * Missing gate → always visible. Anime users only see content whose anime
 * placement is known and reached; unknown placement stays hidden (safe default).
 */
export function isRevealed(gate: SpoilerGate | undefined, progress: ReaderProgress): boolean {
  if (!gate) return true;
  switch (progress.mode) {
    case 'full':
      return true;
    case 'manga':
      return progress.chapter >= gate.manga;
    case 'anime': {
      if (!gate.anime) return false;
      const a = seriesOrder[progress.series];
      const b = seriesOrder[gate.anime.series];
      return a > b || (a === b && progress.episode >= gate.anime.episode);
    }
  }
}

/** Anything that can be spoiler-gated: a fact, an entity, a derived edge. */
export interface GatedLike {
  gate?: SpoilerGate;
  gateStatus?: GateStatus;
}

/**
 * The spoiler rule for facts and entities. A fact whose reveal point has not
 * been verified carries NO gate (we never invent a chapter) and
 * `gateStatus: 'unverified'`: it is shown only when protection is off.
 */
export function isFactRevealed(f: GatedLike, progress: ReaderProgress): boolean {
  if (f.gateStatus === 'unverified' && !f.gate) return progress.mode === 'full';
  return isRevealed(f.gate, progress);
}

/** Keeps only the values the reader may see. */
export function reveal<T>(items: Gated<T>[], progress: ReaderProgress): T[] {
  return items.filter((i) => isFactRevealed(i, progress)).map((i) => i.value);
}

/**
 * Items withheld only because their reveal point is not yet verified
 * (`gateStatus: 'unverified'`), as opposed to being beyond the reader.
 */
export function awaitingVerification(items: Gated<unknown>[], progress: ReaderProgress): number {
  return items.reduce((n, i) => (i.gateStatus === 'unverified' && !isFactRevealed(i, progress) ? n + 1 : n), 0);
}

/** Unverified items that ARE visible (protection off): the UI must disclose them, not present them as confirmed. */
export function shownButUnverified(items: Gated<unknown>[], progress: ReaderProgress): number {
  return items.reduce((n, i) => (i.gateStatus === 'unverified' && isFactRevealed(i, progress) ? n + 1 : n), 0);
}

/** Items withheld because they lie beyond the reader (excludes unverified ones). */
export function hiddenByProgress(items: Gated<unknown>[], progress: ReaderProgress): number {
  return items.reduce((n, i) => (i.gateStatus !== 'unverified' && !isFactRevealed(i, progress) ? n + 1 : n), 0);
}

/** Number of items withheld — used to tell users something is hidden. */
export function hiddenCount<T>(items: Gated<T>[], progress: ReaderProgress): number {
  return items.reduce((n, i) => (isFactRevealed(i, progress) ? n : n + 1), 0);
}

export function describeProgress(p: ReaderProgress): string {
  switch (p.mode) {
    case 'full':
      return 'Full universe — protection off';
    case 'manga':
      return `Manga · up to chapter ${p.chapter}`;
    case 'anime':
      return `${p.series === 'naruto' ? 'Naruto' : 'Shippuden'} · up to episode ${p.episode}`;
  }
}
