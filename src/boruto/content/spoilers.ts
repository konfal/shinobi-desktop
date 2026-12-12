import type { BorutoGate } from './schema.ts';

/**
 * Boruto spoiler protection: three independent tracks.
 *
 * Watching the anime says nothing about reading the manga, and the other way
 * round, so each medium has its own position. Two Blue Vortex continues the
 * manga: a reader who has started it has necessarily finished the original
 * manga (chapter 80).
 */
export interface BorutoProgress {
  /** Off = show everything, like the Naruto "Off" setting. */
  protection: boolean;
  /** Episodes of Boruto: Naruto Next Generations watched (0–293). */
  anime: number;
  /** Chapters of the original Boruto manga read (0–80). */
  manga: number;
  /** Chapters of Boruto: Two Blue Vortex read. */
  tbv: number;
}

export const BORUTO_LIMITS = {
  anime: 293,
  manga: 80,
  /**
   * Latest Two Blue Vortex chapter the catalogue knows about (Wikipedia's
   * chapter list, December 2026). Only the slider's upper end; raise it when
   * new chapters are covered.
   */
  tbv: 39,
} as const;

export const DEFAULT_PROGRESS: BorutoProgress = { protection: true, anime: 0, manga: 0, tbv: 0 };

/** Manga position, counting Two Blue Vortex as having finished the original run. */
export function mangaReached(p: BorutoProgress): number {
  return p.tbv > 0 ? BORUTO_LIMITS.manga : p.manga;
}

/** The single Boruto spoiler rule. No gate = premise, always visible. */
export function isBorutoRevealed(gate: BorutoGate | undefined, p: BorutoProgress): boolean {
  if (!gate || !p.protection) return true;
  if (gate.manga !== undefined && mangaReached(p) >= gate.manga) return true;
  if (gate.anime !== undefined && p.anime >= gate.anime) return true;
  if (gate.tbv !== undefined && p.tbv >= gate.tbv) return true;
  return false;
}

/** Keeps the items the reader may see. */
export function visible<T extends { gate?: BorutoGate }>(items: readonly T[] | undefined, p: BorutoProgress): T[] {
  return (items ?? []).filter((i) => isBorutoRevealed(i.gate, p));
}

/** Short "where it unlocks" text for a locked preview, e.g. "Manga ch. 27 · Anime ep. 193". */
export function unlockHint(gate: BorutoGate | undefined): string {
  if (!gate) return '';
  const parts: string[] = [];
  if (gate.manga !== undefined) parts.push(`Manga ch. ${gate.manga}`);
  if (gate.anime !== undefined) parts.push(`Anime ep. ${gate.anime}`);
  if (gate.tbv !== undefined) parts.push(`Two Blue Vortex ch. ${gate.tbv}`);
  return parts.join(' · ');
}

/** One line describing the reader's position, for Profile and Home. */
export function describeBorutoProgress(p: BorutoProgress): string {
  if (!p.protection) return 'Protection off · everything visible';
  const parts: string[] = [];
  if (p.anime > 0) parts.push(`Anime ep. ${p.anime}`);
  if (p.tbv > 0) parts.push(`Two Blue Vortex ch. ${p.tbv}`);
  else if (p.manga > 0) parts.push(`Manga ch. ${p.manga}`);
  return parts.length ? parts.join(' · ') : 'Just starting · premise only';
}

/** Original manga volumes (Wikipedia's chapter list): volume → last chapter. Used to label positions. */
export const MANGA_VOLUMES: readonly number[] = [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59, 63, 67, 71, 75, 80];

export function volumeOf(chapter: number): number {
  const i = MANGA_VOLUMES.findIndex((end) => chapter <= end);
  return i < 0 ? MANGA_VOLUMES.length : i + 1;
}
