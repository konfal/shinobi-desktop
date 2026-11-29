/**
 * Technique presets for the reusable charge → release effect engine.
 * New techniques are configuration, not new animation code.
 */
export interface ChargePreset {
  key: 'rasengan' | 'chidori';
  /** Inner core, mid body and outer glow colours. */
  core: string;
  body: string;
  glow: string;
  particle: string;
  /** Orbiting chakra particles drawn into a single path. */
  particles: number;
  /** Rotating spiral arcs around the core (rotation-based techniques). */
  swirl: number;
  /** Jagged lightning bolts radiating from the core. */
  bolts: number;
  /** Time to reach full charge while held. */
  chargeMs: number;
  /** Below this charge a release fizzles. */
  minRelease: number;
  verb: { idle: string; charging: string; full: string; release: string; fizzle: string };
}

export const presets: Record<ChargePreset['key'], ChargePreset> = {
  rasengan: {
    key: 'rasengan',
    core: '#F2FAFF',
    body: '#5AA8F5',
    glow: 'rgba(90,168,245,0.55)',
    particle: '#BFE2FF',
    particles: 90,
    swirl: 6,
    bolts: 0,
    chargeMs: 2200,
    minRelease: 0.2,
    verb: {
      idle: 'Hold to gather chakra',
      charging: 'Rotating and compressing…',
      full: 'Fully compressed — release',
      release: 'Released',
      fizzle: 'Too little chakra — the sphere dispersed',
    },
  },
  chidori: {
    key: 'chidori',
    core: '#FFFFFF',
    body: '#7FC2FF',
    glow: 'rgba(130,190,255,0.6)',
    particle: '#DDEEFF',
    particles: 40,
    swirl: 0,
    bolts: 9,
    chargeMs: 1600,
    minRelease: 0.25,
    verb: {
      idle: 'Hold to channel lightning',
      charging: 'Chakra crackling like birdsong…',
      full: 'At its peak — strike',
      release: 'Struck',
      fizzle: 'The current faded before the strike',
    },
  },
};
