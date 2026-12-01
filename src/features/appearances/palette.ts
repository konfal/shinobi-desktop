import { color, elements } from '@/design-system/tokens';

/** More bars than this stop being comparable at a glance on a phone. */
export const MAX_SELECTED = 8;

/**
 * Series colours for the comparison, taken only from existing design tokens
 * (the element themes and the confidence colours). Assigned by position in
 * the comparison — not by a character's element — so two Uchiha never share
 * a colour. Names and numbers always accompany the colour; it is never the
 * only way to tell series apart.
 */
export const SERIES = [
  elements.lightning.primary,
  elements.fire.primary,
  elements.sage.primary,
  color.speculation,
  elements.water.primary,
  color.estimate,
  elements.sharingan.secondary,
  elements.wind.primary,
] as const;

export const seriesColor = (i: number) => SERIES[i % SERIES.length];
