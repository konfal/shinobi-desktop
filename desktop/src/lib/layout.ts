/**
 * Desktop window classes. Pure, so the rules are unit-tested (layout.test.ts)
 * and the same thresholds drive both CSS and component decisions.
 *
 * - compact  (< 960 px):   navigation becomes a drawer, one content column.
 * - medium   (960–1279):  navigation collapses to an icon rail.
 * - wide     (1280–1919): full sidebar; dashboards use two columns.
 * - ultra    (≥ 1920):    full sidebar plus a persistent context column.
 *
 * Components that only need to fit their own box use CSS container queries
 * instead (see design/global.css); these classes are for shell-level choices.
 */
export type WindowClass = 'compact' | 'medium' | 'wide' | 'ultra';

export const BREAKPOINTS = { medium: 960, wide: 1280, ultra: 1920 } as const;

export function windowClassFor(width: number): WindowClass {
  if (!Number.isFinite(width) || width < BREAKPOINTS.medium) return 'compact';
  if (width < BREAKPOINTS.wide) return 'medium';
  if (width < BREAKPOINTS.ultra) return 'wide';
  return 'ultra';
}

export type NavMode = 'drawer' | 'rail' | 'sidebar';

/**
 * How the primary navigation is drawn. The reader's own choice to collapse
 * the sidebar is honoured wherever there is room for it; a compact window
 * always uses the drawer, so the content keeps the whole width.
 */
export function navModeFor(cls: WindowClass, collapsedByUser: boolean): NavMode {
  if (cls === 'compact') return 'drawer';
  if (cls === 'medium') return 'rail';
  return collapsedByUser ? 'rail' : 'sidebar';
}

/** Whether the shell shows the context column beside the page. */
export function showsContextColumn(cls: WindowClass): boolean {
  return cls === 'ultra';
}
