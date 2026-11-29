import { currentRank, rankLabel } from '@/database/ranks';
import { getVisibleEntity } from '@/database/repository';
import type { Character, Jutsu, ReaderProgress } from '@/database/types';
import { reveal } from '@/features/spoilers/spoilers';
import type { Nature } from '@/simulations/elements/matchups';

const basic = new Set<string>(['fire', 'wind', 'lightning', 'earth', 'water']);

export interface FighterRecord {
  natures: Nature[];
  otherNatures: string[];
  bloodline: Jutsu[];
  counts: { ninjutsu: number; genjutsu: number; taijutsu: number; dojutsu: number };
  role?: string;
  debut: number;
}

/**
 * What SHINOBI's archive records about a fighter, after spoiler filtering.
 * Only recorded facts — no invented statistics.
 */
export function recordOf(c: Character, progress: ReaderProgress): FighterRecord {
  const natures = reveal(c.natures, progress);
  const techniques = reveal(c.techniques, progress)
    .map((id) => getVisibleEntity({ kind: 'jutsu', id }, progress) as Jutsu | undefined)
    .filter((j): j is Jutsu => !!j);
  const has = (k: Jutsu['classification'][number]) => techniques.filter((j) => j.classification.includes(k)).length;
  const occupations = reveal(c.occupations, progress);
  // The official rank at the reader's point in the story (never derived from power); else the last role on record.
  const rank = currentRank(c, progress);
  return {
    natures: natures.filter((n): n is Nature => basic.has(n)),
    otherNatures: natures.filter((n) => !basic.has(n)),
    bloodline: techniques.filter((j) => j.classification.includes('kekkei-genkai') || j.classification.includes('dojutsu')),
    counts: { ninjutsu: has('ninjutsu'), genjutsu: has('genjutsu'), taijutsu: has('taijutsu'), dojutsu: has('dojutsu') },
    role: rank && rank.rank !== 'unknown' ? rankLabel(rank) : occupations[occupations.length - 1],
    debut: c.debut.manga,
  };
}
