/** Offsets relative to the shell scroller. The last short section may never reach the top. */
export function currentSection(offsets: number[], remaining: number) {
  if (remaining <= 1) return offsets.length - 1;
  return offsets.reduce((active, top, i) => top <= 48 ? i : active, -1);
}

export function isSequence(dimension: string) {
  return dimension === 'biography' || dimension === 'history' || dimension === 'evolution';
}
