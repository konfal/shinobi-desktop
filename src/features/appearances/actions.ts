import { useAppearances } from './store';

/**
 * Opens a fresh comparison from outside the screen (a profile's "Chapter
 * appearances" link). Whatever the reader compared before is discarded —
 * earlier picks and the defaults — so the comparison holds only this
 * character. Picking more characters on the screen itself still adds to it.
 */
export function startComparisonWith(id: string) {
  useAppearances.getState().startWith(id);
}
