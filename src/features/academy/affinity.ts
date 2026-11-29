/**
 * "Which chakra nature suits your shinobi?" — a light personality quiz for the
 * reader's fictional identity. It is a game: it measures nothing real and the
 * UI says so.
 */
import type { NatureKey } from '../../database/types.ts';

export type BasicNature = Extract<NatureKey, 'fire' | 'wind' | 'lightning' | 'earth' | 'water'>;

export const AFFINITY_QUESTIONS: { prompt: string; answers: { label: string; nature: BasicNature }[] }[] = [
  {
    prompt: 'A mission goes wrong. Your first move?',
    answers: [
      { label: 'Charge in before the moment passes', nature: 'fire' },
      { label: 'Find the gap nobody is watching', nature: 'wind' },
      { label: 'Act instantly — think on the way', nature: 'lightning' },
      { label: 'Hold the line and protect the team', nature: 'earth' },
      { label: 'Change course and go around it', nature: 'water' },
    ],
  },
  {
    prompt: 'Your training ground of choice?',
    answers: [
      { label: 'A sunlit clearing', nature: 'fire' },
      { label: 'A windy cliff top', nature: 'wind' },
      { label: 'A storm-lashed ridge', nature: 'lightning' },
      { label: 'A quiet quarry', nature: 'earth' },
      { label: 'A misty lake', nature: 'water' },
    ],
  },
  {
    prompt: 'Teammates would describe you as…',
    answers: [
      { label: 'Passionate', nature: 'fire' },
      { label: 'Free-spirited', nature: 'wind' },
      { label: 'Quick', nature: 'lightning' },
      { label: 'Dependable', nature: 'earth' },
      { label: 'Adaptable', nature: 'water' },
    ],
  },
  {
    prompt: 'Pick a tool to carry.',
    answers: [
      { label: 'Flint and paper tags', nature: 'fire' },
      { label: 'A folding fan', nature: 'wind' },
      { label: 'Light, fast kunai', nature: 'lightning' },
      { label: 'A heavy shield scroll', nature: 'earth' },
      { label: 'A water canteen — always prepared', nature: 'water' },
    ],
  },
  {
    prompt: 'How do you win an argument?',
    answers: [
      { label: 'Conviction', nature: 'fire' },
      { label: 'Wit', nature: 'wind' },
      { label: 'Timing', nature: 'lightning' },
      { label: 'Patience', nature: 'earth' },
      { label: 'Listening first', nature: 'water' },
    ],
  },
];

/** Most-chosen nature; ties go to the earliest answer given. */
export function affinityResult(picks: BasicNature[]): BasicNature | undefined {
  const tally = new Map<BasicNature, number>();
  for (const p of picks) tally.set(p, (tally.get(p) ?? 0) + 1);
  let best: BasicNature | undefined;
  for (const p of picks) if (!best || (tally.get(p) ?? 0) > (tally.get(best) ?? 0)) best = p;
  return best;
}
