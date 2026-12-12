import type { BorutoGate, GatedText } from './schema.ts';

/**
 * Small helpers for writing catalogue records.
 *
 * Gates are conservative by design: manga gates sit at the last chapter of
 * the volume that reveals a fact (volume ranges from the published chapter
 * list), anime gates a safe distance after the episodes that adapt it, and
 * an anime gate is left out entirely when the episode is not established.
 */

/** Revealed after manga chapter `manga`, and optionally anime episode `anime`. */
export const at = (manga: number, anime?: number): BorutoGate => (anime === undefined ? { manga } : { manga, anime });

/** Revealed in Two Blue Vortex chapter `tbv`. */
export const tbv = (chapter: number): BorutoGate => ({ tbv: chapter });

/** Paragraph helper: `p('text')` (premise) or `p('text', at(27, 193))`. */
export const p = (text: string, gate?: BorutoGate): GatedText => (gate ? { text, gate } : { text });

/** Common gates, named after what they reveal (never shown to readers). */
export const G = {
  exams: at(3, 51),
  momoshiki: at(11, 66),
  // Chronicle research (Dec 2026): the anime's Mujina Bandits run from ep. 141 to Shojoji's defeat in ep. 171; ep. 75 was the Mitsuki story.
  mujina: at(15, 171),
  kara: at(23, 193),
  kawaki: at(27, 193),
  boro: at(31, 205),
  // Delta enters with Koji in volume 8 (ch. 28–31), Amado defects in volume 12 (ch. 44–47), Eida is introduced in ch. 57 (volume 15).
  delta: at(31),
  isshikiReveal: at(43, 220),
  isshikiEnd: at(55, 220),
  amado: at(47),
  code: at(55, 260),
  eida: at(59),
  omnipotence: at(80),
  tbvStart: tbv(4),
  shinju: tbv(8),
} as const;
