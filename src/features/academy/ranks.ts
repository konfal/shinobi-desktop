/**
 * Shinobi ranks earned through genuine exploration and knowledge.
 * Points = distinct entities explored + 2 × distinct questions mastered
 * (see challenges.ts). Thresholds are product decisions, not canon.
 */
export const ranks = [
  { key: 'student', title: 'Academy Student', kanji: '生', min: 0 },
  { key: 'genin', title: 'Genin', kanji: '下忍', min: 10 },
  { key: 'chunin', title: 'Chunin', kanji: '中忍', min: 40 },
  { key: 'jonin', title: 'Jonin', kanji: '上忍', min: 100 },
  { key: 'archivist', title: 'Archive Keeper', kanji: '記', min: 200 },
  { key: 'sage', title: 'Sage of the Archive', kanji: '仙', min: 360 },
] as const;

export type Rank = (typeof ranks)[number];

export function rankFor(points: number): { rank: Rank; index: number; next?: Rank; progress: number } {
  let i = 0;
  while (i + 1 < ranks.length && points >= ranks[i + 1].min) i++;
  const rank = ranks[i];
  const next = ranks[i + 1];
  const progress = next ? (points - rank.min) / (next.min - rank.min) : 1;
  return { rank, index: i, next, progress };
}
