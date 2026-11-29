/**
 * The Intelligence Division's materials: night-blue headquarters, lamplight,
 * washi paper, sumi ink and the vermilion of seals. Built on the global
 * tokens; the few new colours live here so screens never invent their own.
 */
import { color } from '@/design-system/tokens';

import type { Certainty, ContentLayer, EvidenceCategory, Relation, Reliability } from '../engine/schema';
import type { LinkVerdict } from '../engine/state';

export const intel = {
  night: '#070B12',
  wall: '#121923',
  wallLow: '#0C1118',
  wood: '#3A2A1E',
  woodDark: '#21170F',
  woodLight: '#5B4330',
  cork: '#6B5135',
  corkDark: '#4E3A26',
  lamp: '#F2B86B',
  lampGlow: 'rgba(242,184,107,0.32)',
  moon: 'rgba(150,190,240,0.16)',
  paper: '#E8DFCB',
  paperShade: '#D6CAB0',
  paperEdge: '#B9AB8E',
  ink: '#1D1A16',
  inkSoft: '#4A4238',
  inkFaint: '#7A6F60',
  seal: color.seal,
  sealSoft: 'rgba(217,72,43,0.16)',
  string: '#B8352A',
  pinHead: '#C8442F',
  accent: color.accentBright,
} as const;

export const CATEGORY: Record<EvidenceCategory, { label: string; kanji: string; tint: string }> = {
  physical: { label: 'Physical', kanji: '物', tint: '#C9894B' },
  documentary: { label: 'Documentary', kanji: '書', tint: '#7FA7D9' },
  testimonial: { label: 'Testimony', kanji: '証', tint: '#C38BE0' },
  environmental: { label: 'Environmental', kanji: '場', tint: '#6FB59A' },
  technical: { label: 'Technical', kanji: '析', tint: '#E0C25A' },
};

export const LAYER: Record<ContentLayer, { label: string; tint: string; note: string }> = {
  canon: { label: 'CANON', tint: color.canon, note: 'Established in the Naruto source material.' },
  fiction: { label: 'SCENARIO FICTION', tint: color.estimate, note: 'Invented for this case. Not an event of the story.' },
  inference: { label: 'INFERENCE', tint: color.speculation, note: 'A conclusion drawn from evidence.' },
};

export const RELIABILITY_TINT: Record<Reliability, string> = {
  verified: color.canon,
  partial: '#9CC07A',
  unverified: color.estimate,
  contradicted: '#E0616A',
  inconclusive: color.textMuted,
};

export const CERTAINTY_TINT: Record<Certainty, string> = {
  confirmed: color.canon,
  strong: '#9CC07A',
  plausible: color.estimate,
  unverified: color.textMuted,
  contradicted: '#E0616A',
};

export const VERDICT_STYLE: Record<LinkVerdict, { stroke: string; dash?: number[]; label: string }> = {
  accepted: { stroke: intel.string, label: 'Established' },
  related: { stroke: '#D89A3A', dash: [8, 6], label: 'Related, differently' },
  misread: { stroke: '#8A8F98', dash: [3, 6], label: 'Not supported' },
  unsupported: { stroke: '#8A8F98', dash: [3, 6], label: 'Your note — unverified' },
  premature: { stroke: '#8A8F98', dash: [10, 8], label: 'Not established yet' },
  note: { stroke: color.accentBright, dash: [2, 5], label: 'To verify' },
};

export const RELATION_KANJI: Record<Relation, string> = {
  supports: '支', contradicts: '矛', chronology: '時', identifies: '人', opportunity: '機', location: '所', method: '法', verify: '問',
};

export const RELATION_HELP: Record<Relation, string> = {
  supports: 'One makes the other more likely to be true.',
  contradicts: 'They cannot both be accurate.',
  chronology: 'Together they fix when something happened.',
  identifies: 'It points to a specific person.',
  opportunity: 'It shows someone could have done it — not that they did.',
  location: 'It places someone or something somewhere.',
  method: 'It shows how something was done.',
  verify: 'A question to follow up — not a conclusion.',
};

/** Handwriting styles: the comparison is something the player can see. */
export const HANDS: Record<string, { fontFamily: string; skew?: string; size?: number; spacing?: number; color?: string; upper?: boolean }> = {
  A: { fontFamily: 'ShipporiMincho_500Medium', skew: '-10deg', spacing: 0.2 },
  X: { fontFamily: 'Sora_700Bold', size: 15, spacing: 0.6, color: '#14110D' },
  K: { fontFamily: 'Manrope_400Regular', skew: '-16deg', size: 13, spacing: -0.4 },
  T: { fontFamily: 'Manrope_500Medium', size: 12, spacing: -0.2 },
  S: { fontFamily: 'Manrope_600SemiBold', size: 14 },
  Z: { fontFamily: 'Manrope_700Bold', upper: true, size: 13, spacing: 1.2 },
};
