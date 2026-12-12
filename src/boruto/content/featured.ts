import { borutoEntry } from './catalogue.ts';
import { G, tbv } from './kit.ts';
import type { BorutoEntry, BorutoGate } from './schema.ts';
import { isBorutoRevealed, type BorutoProgress } from './spoilers.ts';

/**
 * The Home showcase: the three characters it features, and a short label for
 * each that says who they are at the reader's own point in the story.
 *
 * Labels are listed earliest first; the last one the reader has reached wins.
 * Every label is gated no earlier than the facts it names (featured.test.ts
 * checks the names against the catalogue's gates).
 */
export const HERO_IDS = ['boruto-uzumaki', 'kawaki', 'sarada-uchiha'] as const;

export interface HeroLabel { text: string; gate?: BorutoGate }

export const HERO_LABELS: Record<(typeof HERO_IDS)[number], HeroLabel[]> = {
  'boruto-uzumaki': [
    { text: 'The Seventh’s son · New Generation' },
    { text: 'The Karma bearer · Momoshiki’s mark', gate: G.momoshiki },
    { text: 'The fugitive · Two Blue Vortex', gate: tbv(1) },
  ],
  kawaki: [
    { text: 'The stranger · Boruto’s rival' },
    { text: 'The vessel · Karma', gate: G.kawaki },
    { text: 'The vessel · Two Blue Vortex', gate: tbv(1) },
  ],
  'sarada-uchiha': [
    { text: 'The next generation · Sharingan' },
    { text: 'Team 7 · Mangekyō Sharingan', gate: tbv(24) },
  ],
};

/** The label a reader at `progress` should see for a featured character. */
export function heroLabel(id: string, progress: BorutoProgress): string | undefined {
  const labels = HERO_LABELS[id as (typeof HERO_IDS)[number]];
  if (!labels) return undefined;
  let out: string | undefined;
  for (const l of labels) if (isBorutoRevealed(l.gate, progress)) out = l.text;
  return out;
}

/** Entry points for a reader with no history yet: a power system, a faction and a turning point. */
export const START_HERE = ['karma', 'kara', 'chunin-exams', 'konoha'] as const;

/**
 * The Abilities tab's Featured Abilities, in order of preference. The first
 * three the reader may see are shown, at most one per power family, so a
 * locked pick is replaced by the next one down rather than leaving a gap or
 * showing a locked card. To change the selection, edit this list; every id
 * must be an ability with artwork (featured.test.ts checks both).
 */
export const FEATURED_ABILITIES = [
  'karma',
  'rasengan',
  'mangekyo-sharingan',
  'scientific-ninja-tools',
  'baryon-mode',
  'byakugan',
  'daikokuten',
  'sage-mode',
  'summoning-technique',
] as const;

/**
 * The featured abilities a reader at `progress` sees: visible entries from
 * FEATURED_ABILITIES, one per family first; only if that leaves fewer than
 * `count` does a second pick from an already-shown family fill the row.
 */
export function featuredAbilities(progress: BorutoProgress, count = 3): BorutoEntry[] {
  const open = FEATURED_ABILITIES.map((id) => borutoEntry(id))
    .filter((e): e is BorutoEntry => !!e && e.kind === 'ability' && isBorutoRevealed(e.gate, progress));
  const out: BorutoEntry[] = [];
  const families = new Set<string>();
  for (const e of open) {
    if (out.length >= count) break;
    if (families.has(e.ability?.type ?? '')) continue;
    families.add(e.ability?.type ?? '');
    out.push(e);
  }
  for (const e of open) {
    if (out.length >= count) break;
    if (!out.includes(e)) out.push(e);
  }
  return out;
}

