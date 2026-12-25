import { Platform } from 'react-native';

import { fontFamily as shared } from '../../design-system/tokens.ts';

/**
 * Celestial Futurism — the Boruto universe's design tokens.
 *
 * Distinct but related: Naruto's tokens (src/design-system/tokens.ts) stay
 * untouched; Boruto shares the type families and the 4-pt grid, and brings
 * its own palette, surfaces, light and geometry. Dark navy dominates; blue
 * is an accent; glow is reserved for selection and the one important thing
 * on a screen.
 */

const palette = {
  void: '#080B13',
  obsidian: '#0D1220',
  surface: '#131D2D',
  raised: '#1A2940',
  border: '#293A52',
  /** Refined from #8293AA to keep 5:1 on Obsidian for small text. */
  muted: '#8A9BB2',
  ice: '#C4DDF6',
  white: '#EDF5FF',
  blue: '#397FC3',
  lightBlue: '#72B8F2',
  glow: '#A9D7FF',
  deepBlue: '#20466E',
  success: '#3B9C85',
  warning: '#D8A34F',
  danger: '#D76B79',
} as const;

export const c = {
  void: palette.void,
  bg: palette.obsidian,
  surface: palette.surface,
  raised: palette.raised,
  border: palette.border,
  /** Thin blue-grey keylines. */
  hairline: 'rgba(114,184,242,0.14)',
  hairlineStrong: 'rgba(114,184,242,0.28)',

  text: palette.white,
  textIce: palette.ice,
  textMuted: palette.muted,
  /** Small quiet words: 4.7:1 or better on every Boruto surface. */
  textFaint: 'rgba(196,221,246,0.62)',

  blue: palette.blue,
  /** A filled button white words can stand on (5:1). */
  action: '#2F6CAA',
  /** The edge of a field or a framed control (3:1). */
  controlLine: '#5E7694',
  lightBlue: palette.lightBlue,
  glow: palette.glow,
  deepBlue: palette.deepBlue,
  glowSoft: 'rgba(114,184,242,0.18)',
  glowStrong: 'rgba(169,215,255,0.45)',

  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,

  scrim: 'rgba(8,11,19,0.78)',
  barFill: 'rgba(13,18,32,0.92)',
} as const;

/** Background gradients, top → bottom. Subtle on purpose. */
export const gradients = {
  page: [palette.void, palette.obsidian, palette.void] as const,
  hero: ['#0A1A30', '#0D1220', palette.void] as const,
  card: ['#172338', '#111A2A'] as const,
  ability: ['#0F2038', '#0B1322'] as const,
  /** Bottom fade over images so text stays legible. */
  imageFade: ['rgba(8,11,19,0)', 'rgba(8,11,19,0.55)', 'rgba(8,11,19,0.96)'] as const,
} as const;

export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48, 16: 64 } as const;
export const gutter = 20;

/**
 * The rhythm of linked-entry lists (Connections, rosters, known users): one
 * set of spacings so every list of links on every page reads the same.
 */
export const linkList = {
  /** Section title → its first group. */
  afterTitle: space[5],
  /** One group (People, Abilities…) → the next. */
  betweenGroups: space[6],
  /** Group heading → its list of rows. */
  afterHeading: space[3],
  /** Inside a row. */
  rowPadX: space[4],
  rowPadY: space[3],
  rowMinHeight: 76,
  /** Thumbnail side and the gap to the text. */
  thumb: 52,
  thumbGap: space[4],
  /** Between the lines of a row (name, relationship, metadata). */
  lineGap: 2,
} as const;

/**
 * The two Boruto manga series, told apart at a glance wherever a chapter is
 * named: Naruto Next Generations in the universe's own blue, Two Blue Vortex
 * in violet. Always paired with the series code (NNG / TBV), never colour alone.
 */
export const seriesTone = {
  manga: { ink: '#72B8F2', fill: 'rgba(114,184,242,0.12)', line: 'rgba(114,184,242,0.42)' },
  tbv: { ink: '#B3A4FF', fill: 'rgba(160,140,255,0.13)', line: 'rgba(160,140,255,0.46)' },
} as const;

/** Celestial geometry: precise, slightly softer than Naruto's ink-sharp corners. */
export const radius = { sm: 6, md: 10, lg: 16, xl: 22, pill: 999 } as const;

const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

export const font = {
  display: shared.displayHeavy,
  displayBold: shared.display,
  displaySemi: shared.displaySemibold,
  body: shared.bodyRegular,
  bodyMedium: shared.body,
  bodySemi: shared.bodySemibold,
  bodyBold: shared.bodyBold,
  jp: shared.jp,
  jpMedium: shared.jpMedium,
  mono,
} as const;

export const type = {
  /** Cinematic hero names: heavy, tight, slightly condensed by tracking. */
  hero: { fontFamily: font.display, fontSize: 40, lineHeight: 42, letterSpacing: -1.4 },
  title: { fontFamily: font.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.9 },
  heading: { fontFamily: font.displayBold, fontSize: 21, lineHeight: 26, letterSpacing: -0.4 },
  subheading: { fontFamily: font.displaySemi, fontSize: 16, lineHeight: 21, letterSpacing: -0.1 },
  body: { fontFamily: font.body, fontSize: 15, lineHeight: 23, letterSpacing: 0.05 },
  bodyStrong: { fontFamily: font.bodySemi, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  small: { fontFamily: font.bodyMedium, fontSize: 13, lineHeight: 19, letterSpacing: 0.05 },
  /** Technical typography: classifications, ranks, metadata. */
  mono: { fontFamily: font.mono, fontSize: 11, lineHeight: 15, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  monoSmall: { fontFamily: font.mono, fontSize: 9.5, lineHeight: 13, letterSpacing: 1.4, textTransform: 'uppercase' as const },
  label: { fontFamily: font.bodyBold, fontSize: 10.5, lineHeight: 14, letterSpacing: 2.4, textTransform: 'uppercase' as const },
  jp: { fontFamily: font.jp, fontSize: 18, lineHeight: 24, letterSpacing: 2 },
} as const;
export type BType = keyof typeof type;

export const motion = {
  /** Keep the selector responsive while the destination draws behind the veil. */
  universe: 520,
  enter: 420,
  quick: 180,
  spring: { damping: 20, stiffness: 210, mass: 0.9 },
} as const;

export const layout = {
  tabBarHeight: 66,
  tabBarInset: 14,
  minTouch: 48,
  /** Space to leave under scroll content so the floating bar never covers it. */
  scrollBottom: 66 + 56,
} as const;

/** Placeholder aspect ratios for each image placement (width / height). */
export const aspect = {
  portrait: 4 / 5,
  hero: 16 / 9,
  thumbnail: 1,
  environment: 16 / 9,
  banner: 3 / 1,
} as const;
