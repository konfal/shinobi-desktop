import type { ReaderProgress } from '../../database/types.ts';
import { reachOf } from '../manga/progress.ts';

import { readHistory, visibleQueries, type PastQuery } from './history.ts';

/** How far into the manga the reader was allowed to see; null when protection was off. */
export type NarutoQuery = PastQuery<number>;
export const boundaryOf = (progress: ReaderProgress): number | null => (progress.mode === 'full' ? null : reachOf(progress));

export const narutoQueries = (list: readonly NarutoQuery[], progress: ReaderProgress) => {
  const reach = boundaryOf(progress);
  return visibleQueries(list, reach === null, (under) => under <= (reach ?? 0));
};

export const readNarutoHistory = (stored: unknown, legacy: unknown) =>
  readHistory<number>(stored, legacy, (u): u is number => typeof u === 'number' && Number.isFinite(u));
