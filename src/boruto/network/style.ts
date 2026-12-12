import type { BondCategory } from './bonds';

/**
 * The Boruto network's relationship language. Each category has a colour
 * AND a line pattern AND a mark, so bonds stay distinguishable without
 * colour (and for colour-blind readers): solid lines for blood and teaching,
 * long dashes for alliances, dots for rivalry, dash-dot for hostility, short
 * dashes for belonging. Directed bonds end in an arrowhead at the target;
 * symmetric bonds carry a small diamond at their midpoint instead.
 *
 * Colours are tuned for ≥3:1 against the stage navy (#0A1220) at full
 * strength; inactive lines are drawn at low opacity and only the selected
 * node's bonds come forward.
 */
export const BOND_STYLE: Record<BondCategory, { label: string; tint: string; dash?: string; width: number }> = {
  family: { label: 'Family & bloodline', tint: '#B8CDE5', width: 1.4 },
  mentorship: { label: 'Master & student', tint: '#72B8F2', width: 1.4 },
  alliance: { label: 'Friends & allies', tint: '#65C9E8', dash: '9 5', width: 1.2 },
  rivalry: { label: 'Rivalry', tint: '#A99BE6', dash: '1.5 4.5', width: 1.6 },
  hostility: { label: 'Hostility', tint: '#D76B79', dash: '7 3 1.5 3', width: 1.3 },
  leadership: { label: 'Leadership', tint: '#D8B66C', width: 1.4 },
  affiliation: { label: 'Affiliation', tint: '#6A93C2', dash: '3 3', width: 1.1 },
  other: { label: 'Other', tint: '#8293AA', dash: '1 5', width: 1 },
};

/** The stage: deep navy, darker at the rim, with a cool core behind the centre node. */
export const STAGE = {
  base: '#0A1220',
  rim: '#060A13',
  core: 'rgba(57,127,195,0.16)',
  orbit: 'rgba(169,215,255,0.07)',
  orbitStrong: 'rgba(169,215,255,0.16)',
  quietLine: 0.22,
  restLine: 0.5,
  liveLine: 0.95,
} as const;
