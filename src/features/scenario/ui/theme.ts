/**
 * Colours for scenario illustrations and the two experiences' accents.
 * Built on the global tokens; the few scene-painting colours live here so
 * screens never invent their own.
 */
import { color, elements } from '@/design-system/tokens';

export const art = {
  night: '#070B12',
  dusk: '#101A28',
  moon: '#E8E2CC',
  moonGlow: 'rgba(232,226,204,0.10)',
  fog: 'rgba(205,216,230,0.16)',
  fogDense: 'rgba(205,216,230,0.30)',
  treeFar: '#0F1A22',
  treeMid: '#0B141B',
  treeNear: '#060B10',
  ground: '#12100D',
  groundLight: '#1E1A14',
  mud: '#2A2219',
  wood: '#4A3423',
  woodLight: '#6B4D33',
  rope: '#8C7552',
  water: '#16303D',
  waterLight: '#2B5468',
  fire: '#F2A65A',
  fireGlow: 'rgba(242,166,90,0.28)',
  lamp: '#F2B86B',
  stone: '#2A3038',
  cloth: '#3B3F4A',
} as const;

/** Investigation Division: lamplight on night blue. Rank Challenges: the app's blue. */
export const accent = {
  investigation: art.lamp,
  trial: color.accentBright,
} as const;

export const CLUE_KIND: Record<string, { label: string; kanji: string; tint: string }> = {
  physical: { label: 'Physical', kanji: '物', tint: '#C9894B' },
  record: { label: 'Record', kanji: '書', tint: '#7FA7D9' },
  testimony: { label: 'Testimony', kanji: '証', tint: '#C38BE0' },
  observation: { label: 'Observation', kanji: '観', tint: '#6FB59A' },
  ability: { label: 'Teammate', kanji: '術', tint: elements.lightning.secondary },
};

export const MARK_TINT = { good: color.canon, weak: color.estimate, wrong: '#E0616A' } as const;
