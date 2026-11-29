import { featureForPath, getFeature } from './registry.ts';

/**
 * What the reader has found of SHINOBI so far: the experiences they opened
 * (most recent first) and whether they dismissed the first-run orientation.
 * Pure transitions here; the persisted store is store.ts.
 */

export interface DiscoveryData {
  /** Feature ids, most recently opened first. */
  recent: string[];
  /** Every feature id ever opened (drives "new to you" marks and the explored count). */
  opened: string[];
  /** The orientation card on Home was dismissed, or the reader found Discover on their own. */
  introDone: boolean;
  /** The Discover tab has been opened at least once (its "new" mark in the tab bar goes away). */
  directorySeen: boolean;
}

export const EMPTY_DISCOVERY: DiscoveryData = { recent: [], opened: [], introDone: false, directorySeen: false };

/** The Discover tab's route. */
export const DIRECTORY_PATH = '/discover';

const MAX_RECENT = 6;

/** Records a visit to a pathname. Opening a subfeature also counts as opening its parent. Returns the same object when nothing changes. */
export function recordPath(state: DiscoveryData, path: string): DiscoveryData {
  if (path.split('?')[0] === DIRECTORY_PATH) {
    return state.directorySeen && state.introDone ? state : { ...state, directorySeen: true, introDone: true };
  }
  const f = featureForPath(path);
  if (!f) return state;
  const ids = f.parent && getFeature(f.parent) ? [f.id, f.parent] : [f.id];
  // "Recent" shows experiences people come back to: keep the top-level one.
  const head = f.parent ?? f.id;
  const recent = state.recent[0] === head ? state.recent : [head, ...state.recent.filter((x) => x !== head)].slice(0, MAX_RECENT);
  const missing = ids.filter((id) => !state.opened.includes(id));
  if (recent === state.recent && !missing.length) return state;
  return { ...state, recent, opened: missing.length ? [...state.opened, ...missing] : state.opened };
}
