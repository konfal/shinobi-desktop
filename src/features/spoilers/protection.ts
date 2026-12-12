import type { ReaderProgress } from '../../database/types.ts';

/**
 * Naruto spoiler protection kept apart from the reader's place in the story.
 *
 * `progress` is what the spoiler engine reads (isRevealed): "full" when
 * protection is off. `position` is where the reader actually is (a manga
 * chapter or an anime episode) and survives protection being turned off, so
 * turning it back on returns them to that exact point instead of chapter 1.
 * Turning protection off never marks anything as read.
 */
export type ReadingPosition = Exclude<ReaderProgress, { mode: 'full' }>;
export interface NarutoSpoilerState { progress: ReaderProgress; position: ReadingPosition }

export const START: ReadingPosition = { mode: 'manga', chapter: 1 };

export function setProtection(s: NarutoSpoilerState, on: boolean): NarutoSpoilerState {
  return { progress: on ? s.position : { mode: 'full' }, position: s.position };
}

/** Sets the spoiler setting; any position given is remembered. */
export function applyProgress(s: NarutoSpoilerState, progress: ReaderProgress): NarutoSpoilerState {
  return { progress, position: progress.mode === 'full' ? s.position : progress };
}

/** The Manga / Anime / Off switch: a medium opens at the saved position for it, or at its start. */
export function chooseMode(s: NarutoSpoilerState, mode: ReaderProgress['mode']): NarutoSpoilerState {
  if (mode === 'full') return setProtection(s, false);
  if (s.position.mode === mode) return applyProgress(s, s.position);
  return applyProgress(s, mode === 'manga' ? START : { mode: 'anime', series: 'naruto', episode: 1 });
}

/** The position for data saved before it was kept apart. */
export function migratePosition(progress: ReaderProgress | undefined): ReadingPosition {
  return progress && progress.mode !== 'full' ? progress : START;
}
