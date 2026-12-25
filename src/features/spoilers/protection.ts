import type { AnimeSeries, ReaderProgress } from '../../database/types.ts';

/**
 * Naruto spoiler protection kept apart from the reader's place in the story.
 *
 * `progress` is what the spoiler engine reads (isRevealed): "full" when
 * protection is off. `position` is the place protection returns to, and
 * survives protection being turned off. `places` keeps one place per medium
 * (manga, Naruto anime, Shippuden), so following the anime for a while never
 * costs the reader their manga chapter, or the other way round. A medium the
 * reader has not set is missing: nothing is inferred for it.
 * Turning protection off never marks anything as read.
 */
export type ReadingPosition = Exclude<ReaderProgress, { mode: 'full' }>;
export type Medium = 'manga' | AnimeSeries;
export const MEDIA = ['manga', 'naruto', 'shippuden'] as const satisfies readonly Medium[];
export type ReadingPlaces = Partial<Record<Medium, number>>;
export interface NarutoSpoilerState {
  progress: ReaderProgress;
  position: ReadingPosition;
  places: ReadingPlaces;
  /** The anime series followed last, so choosing Anime never opens a later one by itself. */
  series: AnimeSeries;
}

export const START: ReadingPosition = { mode: 'manga', chapter: 1 };

/** The last chapter or episode of each medium. */
export const LAST: Record<Medium, number> = { manga: 700, naruto: 220, shippuden: 500 };

export const mediumOf = (p: ReadingPosition): Medium => (p.mode === 'manga' ? 'manga' : p.series);
export const numberOf = (p: ReadingPosition): number => (p.mode === 'manga' ? p.chapter : p.episode);
export const placeAt = (medium: Medium, n: number): ReadingPosition =>
  (medium === 'manga' ? { mode: 'manga', chapter: n } : { mode: 'anime', series: medium, episode: n });

const isPlace = (medium: Medium, n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= LAST[medium];

export function setProtection(s: NarutoSpoilerState, on: boolean): NarutoSpoilerState {
  if (on === (s.progress.mode !== 'full')) return s;
  return { ...s, progress: on ? s.position : { mode: 'full' } };
}

/** Sets the spoiler setting; any position given is remembered for its own medium. */
export function applyProgress(s: NarutoSpoilerState, progress: ReaderProgress): NarutoSpoilerState {
  if (progress.mode === 'full') return { ...s, progress };
  return {
    progress, position: progress,
    places: { ...s.places, [mediumOf(progress)]: numberOf(progress) },
    series: progress.mode === 'anime' ? progress.series : s.series,
  };
}

/** Follows a medium from the place saved for it, or from its start. */
export function chooseMedium(s: NarutoSpoilerState, medium: Medium): NarutoSpoilerState {
  if (s.progress.mode !== 'full' && mediumOf(s.progress) === medium) return s;
  const progress = placeAt(medium, s.places[medium] ?? 1);
  // Opening a medium is not a claim about how far the reader is in it: its place is only kept once set.
  return { progress, position: progress, places: s.places, series: medium === 'manga' ? s.series : medium };
}

/** The Manga / Anime / Off switch. Choosing what is already chosen changes nothing. */
export function chooseMode(s: NarutoSpoilerState, mode: ReaderProgress['mode']): NarutoSpoilerState {
  if (s.progress.mode === mode) return s;
  if (mode === 'full') return setProtection(s, false);
  if (s.progress.mode === 'full' && s.position.mode === mode) return setProtection(s, true);
  return chooseMedium(s, mode === 'manga' ? 'manga' : s.series);
}

/** The position for data saved before it was kept apart. */
export function migratePosition(progress: ReaderProgress | undefined): ReadingPosition {
  return progress && progress.mode !== 'full' ? progress : START;
}

/**
 * The places for data saved before each medium had its own (and a repair for
 * anything unusable). Keeps every place already there, then fills in what the
 * older single position and setting still say. Running it twice changes nothing.
 */
export function migratePlaces(stored: { places?: unknown; position?: ReaderProgress | null; progress?: ReaderProgress | null }): ReadingPlaces {
  const out: ReadingPlaces = {};
  const source = stored.places && typeof stored.places === 'object' ? (stored.places as Record<string, unknown>) : {};
  for (const m of MEDIA) if (isPlace(m, source[m])) out[m] = source[m] as number;
  for (const p of [stored.progress, stored.position]) {
    if (!p || p.mode === 'full') continue;
    const m = mediumOf(p);
    const n = numberOf(p);
    // Chapter 1 is also a fresh install's default, so on its own it says nothing.
    if (out[m] === undefined && isPlace(m, n) && !(m === 'manga' && n === 1)) out[m] = n;
  }
  return out;
}

/** The anime series to reopen, for data saved before it was remembered. */
export function migrateSeries(series: unknown, position: ReaderProgress | null | undefined): AnimeSeries {
  if (series === 'naruto' || series === 'shippuden') return series;
  return position?.mode === 'anime' ? position.series : 'naruto';
}

/** Fills in the position, places and series of data saved before they existed (a stored setting, an account put aside). */
export function completeReading<T extends object>(saved: T): T & Pick<NarutoSpoilerState, 'position' | 'places' | 'series'> {
  const s = saved as { progress?: ReaderProgress; position?: ReadingPosition; places?: unknown; series?: unknown };
  const position = s.position ?? migratePosition(s.progress);
  return { ...saved, position, places: migratePlaces({ ...s, position }), series: migrateSeries(s.series, position) };
}

/** Places that arrived from another device. The active boundary never moves; a place kept while protection is off does. */
export function applyPlaces(s: NarutoSpoilerState, incoming: ReadingPlaces): NarutoSpoilerState {
  const places = { ...s.places };
  for (const m of MEDIA) if (isPlace(m, incoming[m])) places[m] = incoming[m];
  const active = mediumOf(s.position);
  const position = s.progress.mode === 'full' && incoming[active] !== undefined ? placeAt(active, places[active]!) : s.position;
  return { ...s, places, position };
}
