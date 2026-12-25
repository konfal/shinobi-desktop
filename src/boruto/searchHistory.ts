import { visibleQueries, type PastQuery } from '../features/search/history.ts';

import { mangaReached, type BorutoProgress } from './content/spoilers.ts';

/** The searches this reader may see again: made under progress that lies wholly inside the current one, track by track. */
export function borutoQueries(list: readonly PastQuery<BorutoProgress>[], now: BorutoProgress, by: string | null): string[] {
  return visibleQueries(list, !now.protection, (u) => u.protection && u.anime <= now.anime && u.tbv <= now.tbv && mangaReached(u) <= mangaReached(now), by);
}
