/**
 * The listening panel's three sizes. Pure, so the rules are tested
 * (listening.test.ts) and dragging, buttons and layout agree on them.
 */
export type Panel = 'closed' | 'compact' | 'expanded';
export const COMPACT = 300;
export const MIN = 340;
export const MAX = 620;
/** A page narrower than this beside the panel is no longer comfortable to read. */
const PAGE = 900;
/** What always stays visible of the page under a floating panel. */
const EDGE = 40;

/** Where letting go of the panel's edge leaves it: sized, folded, or closed. */
export function panelAt(width: number, windowWidth: number): { panel: Panel; width?: number } {
  if (width < COMPACT / 2) return { panel: 'closed' };
  if (width < (COMPACT + MIN) / 2) return { panel: 'compact' };
  return { panel: 'expanded', width: Math.round(Math.min(Math.max(width, MIN), MAX, windowWidth - EDGE)) };
}
/** The width drawn now. The one that was chosen is kept for a larger window. */
export const panelWidth = (s: { panel: Panel; width: number }, windowWidth: number) =>
  (s.panel === 'closed' ? 0 : Math.min(s.panel === 'compact' ? COMPACT : s.width, windowWidth - EDGE));
/** Over the page rather than beside it. */
export const floats = (windowWidth: number, width: number) => windowWidth - width < PAGE;
