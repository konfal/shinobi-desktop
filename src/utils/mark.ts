/**
 * Typographic mark for an entity: the kanji in its Japanese name
 * (e.g. 螺旋丸, 我愛羅), else the element's kanji for kana-only names.
 */
export function markFor(nameJp: string | undefined, fallback: string, max = 3): string {
  const han = nameJp?.match(/\p{Script=Han}/gu);
  return han?.length ? han.slice(0, max).join('') : fallback;
}
