import { completeReading } from '../features/spoilers/protection.ts';
import { readNarutoHistory } from '../features/search/narutoHistory.ts';

/**
 * Brings saved reader data of any age to today's shape: a stored state being
 * opened, or an account's data put aside by an older version. Pure and safe
 * to repeat. `recentSearches` held plain strings with no spoiler boundary; it
 * is emptied into `searchHistory`, never dropped or guessed at.
 */
export function completeUser<T extends object>(saved: T) {
  const s = saved as { searchHistory?: unknown; recentSearches?: unknown };
  return { ...completeReading(saved), searchHistory: readNarutoHistory(s.searchHistory, s.recentSearches), recentSearches: [] as string[] };
}
