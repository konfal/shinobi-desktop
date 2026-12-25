/**
 * SHINOBI design tokens.
 *
 * Every colour, size and duration used by the interface comes from here.
 * Components must not introduce raw hex values or magic numbers.
 */

/* ------------------------------------------------------------------ */
/* Colour                                                              */
/* ------------------------------------------------------------------ */

/** Raw palette. Refined from the brief's starting values for contrast. */
const palette = {
  ink950: '#05080D', // deepest — behind cinematic art
  ink900: '#090D14', // midnight — app background
  ink850: '#0D131C',
  ink800: '#111822', // deep charcoal — base surface
  ink700: '#1A2532', // elevated surface
  ink600: '#253344', // secondary surface
  ink500: '#344355', // muted border
  ink450: '#66788E', // lines that mark a control (3.4:1 or better on every surface up to ink700)
  ink350: '#8595A9', // small supporting text (5:1 or better on every surface up to ink700)
  ink400: '#56677C', // decoration only: too faint for words (3.4:1 on ink900)
  ink300: '#9BAABD', // secondary text (4.9:1 on ink900)
  ink100: '#E9EEF5', // primary text (15.8:1 on ink900)
  white: '#FFFFFF',

  blue500: '#428FE5', // electric blue — primary accent
  blue400: '#5AA2F0',
  blue300: '#78B9FF', // light blue — text-safe accent
  blue600: '#2F77CB', // accent surface white words can stand on (4.5:1)
  blue900: '#0E2440',

  paper: '#D9CDB4', // washi — editorial details only
  vermilion: '#D9482B', // seal red — used sparingly for hanko marks
} as const;

/** Semantic colour roles. Use these in components. */
export const color = {
  bg: palette.ink900,
  bgDeep: palette.ink950,
  surface: palette.ink800,
  surfaceRaised: palette.ink700,
  surfaceHigh: palette.ink600,
  border: palette.ink500,
  borderSubtle: 'rgba(155,170,189,0.14)',
  hairline: 'rgba(233,238,245,0.08)',

  text: palette.ink100,
  textSecondary: palette.ink300,
  textMuted: palette.ink350,
  /** Marks and ornaments that carry no meaning of their own. Never words. */
  faint: palette.ink400,
  /** The edge of a field, a switch or a framed button. */
  controlLine: palette.ink450,
  textOnAccent: palette.white,

  accent: palette.blue500,
  accentBright: palette.blue300,
  accentDeep: palette.blue900,
  accentAction: palette.blue600,
  danger: '#F08C8C',
  /** The seal as a fill under white words. */
  sealAction: '#C43C21',
  accentGlow: 'rgba(66,143,229,0.35)',

  paper: palette.paper,
  seal: palette.vermilion,

  glass: 'rgba(17,24,34,0.62)',
  glassBorder: 'rgba(233,238,245,0.10)',
  scrim: 'rgba(5,8,13,0.72)',

  /** Content-confidence colours: canon vs. estimate vs. speculation. */
  canon: '#6FCF97',
  estimate: '#E8B04B',
  speculation: '#C38BE0',
} as const;

/**
 * Contextual element themes. Each experience borrows one of these instead of
 * inventing colours, so the global identity stays coherent.
 */
export type ElementKey =
  | 'lightning'
  | 'fire'
  | 'water'
  | 'wind'
  | 'earth'
  | 'sharingan'
  | 'sage'
  | 'neutral';

export interface ElementTheme {
  key: ElementKey;
  label: string;
  kanji: string;
  primary: string;
  secondary: string;
  glow: string;
  /** Gradient stops for atmospheric backgrounds, top → bottom. */
  atmosphere: [string, string, string];
}

export const elements: Record<ElementKey, ElementTheme> = {
  lightning: {
    key: 'lightning', label: 'Lightning', kanji: '雷',
    primary: '#428FE5', secondary: '#B9DCFF', glow: 'rgba(120,185,255,0.45)',
    atmosphere: ['#0B1A2E', '#0A111C', '#090D14'],
  },
  fire: {
    key: 'fire', label: 'Fire', kanji: '火',
    primary: '#F0743A', secondary: '#FFC27A', glow: 'rgba(240,116,58,0.45)',
    atmosphere: ['#2A120B', '#160D0D', '#090D14'],
  },
  water: {
    key: 'water', label: 'Water', kanji: '水',
    primary: '#2BB3C9', secondary: '#9BE7F2', glow: 'rgba(43,179,201,0.4)',
    atmosphere: ['#06222B', '#08151D', '#090D14'],
  },
  wind: {
    key: 'wind', label: 'Wind', kanji: '風',
    primary: '#A9C9E3', secondary: '#F2F7FC', glow: 'rgba(214,232,246,0.38)',
    atmosphere: ['#18222D', '#10171F', '#090D14'],
  },
  earth: {
    key: 'earth', label: 'Earth', kanji: '土',
    primary: '#B8913F', secondary: '#8FA06A', glow: 'rgba(184,145,63,0.38)',
    atmosphere: ['#211B10', '#141410', '#090D14'],
  },
  sharingan: {
    key: 'sharingan', label: 'Sharingan', kanji: '写',
    primary: '#B3262E', secondary: '#E0616A', glow: 'rgba(179,38,46,0.42)',
    atmosphere: ['#220A0E', '#140B0F', '#090D14'],
  },
  sage: {
    key: 'sage', label: 'Sage', kanji: '仙',
    primary: '#5FA35A', secondary: '#C2E0A0', glow: 'rgba(95,163,90,0.4)',
    atmosphere: ['#0F1F12', '#0C1510', '#090D14'],
  },
  neutral: {
    key: 'neutral', label: 'Neutral', kanji: '忍',
    primary: '#428FE5', secondary: '#78B9FF', glow: 'rgba(66,143,229,0.3)',
    atmosphere: ['#111822', '#0C121A', '#090D14'],
  },
};

/**
 * Naruto character profiles. `quiet` is the small supporting text there
 * (labels, periods, credits): dimmer than `textSecondary`, but 6.2:1 on the
 * background.
 */
export const profile = {
  quiet: '#8595A9',
  /** The page colour at a strength, for shades over artwork that must end exactly on the page. */
  shade: (strength: number) => `rgba(9,13,20,${strength})`,
  /** A line or outline in the character's accent. */
  outline: (accent: string) => `${accent}66`,
} as const;

/* ------------------------------------------------------------------ */
/* Space, geometry, elevation                                          */
/* ------------------------------------------------------------------ */

/** 4-pt spacing scale. */
export const space = {
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80,
} as const;

/** Page gutter used by every screen. */
export const gutter = space[5];

/** Sharp, architectural geometry — rounding is deliberately restrained. */
export const radius = {
  none: 0,
  hair: 2,
  sm: 4,
  md: 6,
  pill: 999,
} as const;

export const stroke = {
  hairline: 1,
  icon: 1.5,
  frame: 1,
} as const;

/* ------------------------------------------------------------------ */
/* Typography                                                          */
/* ------------------------------------------------------------------ */

/**
 * Manrope — the readable foundation (body, UI).
 * Sora — expressive, geometric display for names and headings.
 * Shippori Mincho — Japanese editorial accents (kanji, seals, labels).
 */
export const fontFamily = {
  body: 'Manrope_500Medium',
  bodyRegular: 'Manrope_400Regular',
  bodySemibold: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
  display: 'Sora_700Bold',
  displayHeavy: 'Sora_800ExtraBold',
  displaySemibold: 'Sora_600SemiBold',
  jp: 'ShipporiMincho_700Bold',
  jpMedium: 'ShipporiMincho_500Medium',
} as const;

export const type = {
  /** Cinematic hero titles. */
  hero: { fontFamily: fontFamily.displayHeavy, fontSize: 44, lineHeight: 46, letterSpacing: -1.2 },
  /** Character / village names on profiles. */
  title: { fontFamily: fontFamily.display, fontSize: 34, lineHeight: 38, letterSpacing: -0.8 },
  /** Section introductions. */
  heading: { fontFamily: fontFamily.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  subheading: { fontFamily: fontFamily.displaySemibold, fontSize: 17, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: fontFamily.bodyRegular, fontSize: 16, lineHeight: 25, letterSpacing: 0 },
  bodyStrong: { fontFamily: fontFamily.bodySemibold, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  small: { fontFamily: fontFamily.body, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  /** Editorial labels: LOCATION · LAND OF FIRE */
  label: { fontFamily: fontFamily.bodyBold, fontSize: 11, lineHeight: 14, letterSpacing: 2.2, textTransform: 'uppercase' as const },
  caption: { fontFamily: fontFamily.body, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  jpLarge: { fontFamily: fontFamily.jp, fontSize: 28, lineHeight: 34, letterSpacing: 2 },
  jpSmall: { fontFamily: fontFamily.jpMedium, fontSize: 13, lineHeight: 16, letterSpacing: 1.5 },
} as const;

export type TypeVariant = keyof typeof type;

/* ------------------------------------------------------------------ */
/* Motion                                                              */
/* ------------------------------------------------------------------ */

/**
 * Motion language: things arrive quickly and settle softly; energy builds
 * slowly and releases sharply. Durations in ms.
 */
export const motion = {
  duration: {
    instant: 90,
    quick: 180,
    base: 280,
    slow: 480,
    cinematic: 900,
  },
  spring: {
    /** Press feedback, toggles. */
    snappy: { damping: 18, stiffness: 320, mass: 0.6 },
    /** Panels, indicators. */
    settle: { damping: 22, stiffness: 180, mass: 1 },
    /** Large surfaces, hero transitions. */
    gentle: { damping: 26, stiffness: 110, mass: 1 },
  },
  pressScale: 0.97,
} as const;

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export const layout = {
  tabBarHeight: 64,
  tabBarInset: space[4],
  hitSlop: { top: 10, bottom: 10, left: 10, right: 10 },
  minTouch: 48,
} as const;
