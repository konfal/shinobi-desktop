import { getVisibleEntity } from '@/database/repository';
import { useUser } from '@/store/user';

import { DEFAULT_SELECTION, useAppearances } from './store';

/**
 * Adds a character to the comparison from outside the screen (a profile's
 * "Chapter appearances" link). Starts from what the screen would show — the
 * reader's picks or the defaults, minus anyone beyond their spoiler setting.
 */
export function addToComparison(id: string) {
  const progress = useUser.getState().progress;
  const { selected, add } = useAppearances.getState();
  const current = (selected ?? [...DEFAULT_SELECTION]).filter((x) => !!getVisibleEntity({ kind: 'character', id: x }, progress));
  add(id, current);
}
