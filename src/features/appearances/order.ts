import type { Character } from '../../database/types.ts';
import { compareText } from '../../utils/compare.ts';

const RANK = { major: 0, supporting: 1, minor: 2 } as const;

/**
 * Picker order: main characters first, then supporting, then everyone else,
 * alphabetically within each group. Deliberately independent of appearance
 * counts, so the list gives nothing away before the comparison is shown.
 */
export function pickerOrder(characters: readonly Character[]): Character[] {
  const rank = (c: Character) => (c.importance ? RANK[c.importance] : 3);
  return [...characters].sort((a, b) => rank(a) - rank(b) || compareText(a.name, b.name));
}
