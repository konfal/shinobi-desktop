import { isHiddenAlbum } from '../catalogue/hidden.ts';
import type { Universe } from '../core/types.ts';

/**
 * A drawn sleeve for an album whose real cover has not been added yet. Each
 * album has its own character, colour and figure, so a shelf can be told
 * apart at a glance and a small thumbnail still says which album it is. They
 * are plain shapes made for SHINOBI, and imitate no published cover.
 *
 * Pure: the phone and the desktop draw the same shapes on a 100 × 100 square.
 */
export type Shape =
  | { d: string; fill?: string; stroke?: string; w?: number; o?: number }
  | { cx: number; cy: number; r: number; fill?: string; stroke?: string; w?: number; o?: number };
export interface Sleeve {
  key: string;
  /** Top-left to bottom-right. */
  ground: readonly [string, string];
  ink: string;
  glyph: string;
  shapes: readonly Shape[];
}
type Figure = (ink: string) => Shape[];

const PAPER = '#EADFC6', ICE = '#EDF5FF';
const n = (x: number) => Math.round(x * 10) / 10;
function spiral(cx: number, cy: number, turns: number, r: number): string {
  let d = `M${cx} ${cy}`;
  for (let i = 1; i <= turns * 28; i++) { const a = (i / 28) * 2 * Math.PI, at = (r * i) / (turns * 28); d += `L${n(cx + Math.cos(a) * at)} ${n(cy + Math.sin(a) * at)}`; }
  return d;
}
const lines = (many: number, each: (i: number) => string) => Array.from({ length: many }, (_, i) => each(i)).join('');
const orbit = (cx: number, cy: number, rx: number, ry: number, tilt: number) => {
  let d = '';
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI, x = Math.cos(a) * rx, y = Math.sin(a) * ry; d += `${i ? 'L' : 'M'}${n(cx + x * Math.cos(tilt) - y * Math.sin(tilt))} ${n(cy + x * Math.sin(tilt) + y * Math.cos(tilt))}`; }
  return d;
};

const FIGURES = {
  whirl: (i) => [{ d: spiral(50, 50, 4, 62), stroke: i, w: 5, o: 0.22 }],
  wind: (i) => [{ d: lines(6, (k) => `M-5 ${14 + k * 15}C25 ${2 + k * 15} 55 ${30 + k * 15} 105 ${10 + k * 15}`), stroke: i, w: 3, o: 0.24 }],
  leaf: (i) => [{ d: 'M50 -4C96 26 92 78 50 104C8 78 4 26 50 -4z', fill: i, o: 0.13 }, { d: 'M50 0V100M50 30L78 16M50 52L84 36M50 74L78 60M50 30L22 16M50 52L16 36M50 74L22 60', stroke: i, w: 2, o: 0.25 }],
  snow: (i) => [{ d: 'M0 78L26 44L42 62L66 30L100 74V100H0z', fill: i, o: 0.16 }, ...[[14, 18, 3], [38, 10, 2], [58, 22, 2.5], [84, 14, 3.4], [90, 40, 2], [8, 48, 2]].map(([cx, cy, r]) => ({ cx: cx!, cy: cy!, r: r!, fill: i, o: 0.45 }))],
  gem: (i) => [{ d: 'M50 2L92 26V74L50 98L8 74V26z', fill: i, o: 0.12 }, { d: 'M50 2L92 26V74L50 98L8 74V26zM50 2V98M8 26L92 74M92 26L8 74', stroke: i, w: 1.6, o: 0.32 }],
  crescent: (i) => [{ d: 'M72 6A46 46 0 1 0 96 66A38 38 0 1 1 72 6z', fill: i, o: 0.26 }, { d: 'M0 88C22 80 34 96 54 88S84 80 100 88V100H0z', fill: i, o: 0.16 }],
  speed: (i) => [{ d: lines(7, (k) => `M${-30 + k * 22} 104L${20 + k * 22} -4`), stroke: i, w: 5, o: 0.17 }],
  sun: (i) => [{ cx: 50, cy: 62, r: 36, fill: i, o: 0.2 }, { d: 'M0 72H100M0 81H100M0 90H100', stroke: i, w: 2.4, o: 0.3 }],
  storm: (i) => [{ d: 'M66 -4L30 52H52L34 104L82 40H56L80 -4z', fill: i, o: 0.2 }, { d: 'M0 20H22M78 82H100M0 86H18M88 22H100', stroke: i, w: 2.4, o: 0.3 }],
  bell: (i) => [{ cx: 50, cy: 50, r: 44, stroke: i, w: 2, o: 0.3 }, { cx: 50, cy: 50, r: 36, stroke: i, w: 7, o: 0.14 }, { d: 'M50 0V14M50 86V100', stroke: i, w: 4, o: 0.35 }],
  rings: (i) => [{ cx: 34, cy: 50, r: 33, stroke: i, w: 5, o: 0.26 }, { cx: 66, cy: 50, r: 33, stroke: i, w: 5, o: 0.26 }],
  flame: (i) => [{ d: 'M50 -2C58 22 88 34 86 66C84 90 66 102 50 102S16 90 14 66C13 48 26 42 30 24C38 32 42 38 42 46C50 34 52 16 50 -2z', fill: i, o: 0.2 }],
  tower: (i) => [{ d: 'M38 8H62V26H38zM32 30H68V50H32zM26 54H74V76H26zM18 80H82V100H18z', fill: i, o: 0.17 }],
  bars: (i) => [{ d: lines(6, (k) => `M${8 + k * 17} 0V100`), stroke: i, w: 4, o: 0.24 }, { d: 'M0 20H100M0 80H100', stroke: i, w: 4, o: 0.24 }],
  road: (i) => [{ d: 'M44 34H56L92 100H8z', fill: i, o: 0.17 }, { d: 'M0 34H100', stroke: i, w: 1.6, o: 0.4 }, { cx: 50, cy: 20, r: 9, fill: i, o: 0.3 }],
  moon: (i) => [{ cx: 50, cy: 46, r: 41, fill: i, o: 0.16 }, { cx: 66, cy: 32, r: 8, fill: i, o: 0.12 }, { cx: 34, cy: 60, r: 11, fill: i, o: 0.1 }, { d: 'M-4 92C30 72 62 104 104 78', stroke: i, w: 4, o: 0.34 }],
  orbits: (i) => [{ d: orbit(50, 50, 58, 22, -0.5), stroke: i, w: 1.6, o: 0.5 }, { d: orbit(50, 50, 46, 40, 0.3), stroke: i, w: 1.2, o: 0.3 }, { cx: 91, cy: 20, r: 4.5, fill: i, o: 0.85 }],
  planet: (i) => [{ cx: 50, cy: 118, r: 72, fill: i, o: 0.14 }, { cx: 50, cy: 118, r: 72, stroke: i, w: 2, o: 0.65 }, { cx: 22, cy: 18, r: 1.6, fill: i, o: 0.7 }, { cx: 78, cy: 12, r: 1.2, fill: i, o: 0.6 }, { cx: 88, cy: 32, r: 1.6, fill: i, o: 0.6 }],
  skyline: (i) => [{ d: 'M0 100V64H12V48H24V70H36V36H48V60H60V28H72V56H84V44H100V100z', fill: i, o: 0.16 }, { d: 'M0 64H12V48H24V70H36V36H48V60H60V28H72V56H84V44H100', stroke: i, w: 1.6, o: 0.5 }],
  signal: (i) => [16, 28, 40, 52].map((r, k) => ({ cx: 50, cy: 50, r, stroke: i, w: 1.8, o: 0.55 - k * 0.11 })),
} satisfies Record<string, Figure>;
type FigureName = keyof typeof FIGURES;

/** Character, figure, colours, ink. */
type Plan = [glyph: string, figure: FigureName, ground: [string, string], ink: string];
const KNOWN: Record<string, Plan> = {
  'naruto-ost-1': ['渦', 'whirl', ['#C8512B', '#7A2415'], PAPER],
  'naruto-ost-2': ['風', 'wind', ['#2F6B62', '#143733'], PAPER],
  'naruto-ost-3': ['葉', 'leaf', ['#5D7A34', '#2A3B18'], PAPER],
  'naruto-film-1': ['雪', 'snow', ['#DCE5EA', '#93AAB9'], '#22303C'],
  'naruto-film-2': ['石', 'gem', ['#2A8C77', '#0F3F3A'], '#E3F3E6'],
  'naruto-film-3': ['月', 'crescent', ['#3B3F7D', '#171A3C'], '#F1D892'],
  'shippuden-ost-1': ['疾', 'speed', ['#D98A2B', '#8A4310'], '#2A1608'],
  'shippuden-ost-2': ['伝', 'sun', ['#E9D9B4', '#C79B5B'], '#6E2413'],
  'shippuden-ost-3': ['嵐', 'storm', ['#4A5563', '#1C232D'], '#E9E3D2'],
  'shippuden-film-1': ['鈴', 'bell', ['#6B3F78', '#2B1837'], '#F0DDF0'],
  'shippuden-film-2': ['絆', 'rings', ['#24598A', '#10283F'], '#F2D9C4'],
  'shippuden-film-3': ['火', 'flame', ['#A4261C', '#430D0C'], '#FFCF8A'],
  'shippuden-film-4': ['塔', 'tower', ['#C9A86A', '#7E6233'], '#2B2012'],
  'shippuden-film-5': ['獄', 'bars', ['#3A1216', '#120507'], '#E46A5E'],
  'shippuden-film-6': ['道', 'road', ['#B65C6D', '#3A2347'], '#FBE3D0'],
  'the-last': ['終', 'moon', ['#1D2A44', '#0A101E'], '#F3EAD6'],
  'boruto-film': ['新', 'skyline', ['#2E679F', '#0F2038'], ICE],
  'boruto-ost-1': ['空', 'orbits', ['#173B66', '#0A1524'], '#A9D7FF'],
  'boruto-ost-2': ['星', 'planet', ['#3A3F86', '#12132F'], '#D9DCFF'],
};
/** For albums added later: steady choices made from the id. */
const LATER: Record<Universe, { glyphs: string; figures: FigureName[]; grounds: [string, string][]; ink: string }> = {
  naruto: { glyphs: '巻響音譜調', figures: ['whirl', 'wind', 'sun', 'speed', 'rings', 'gem'], grounds: [['#8C4A2F', '#3F1E12'], ['#3F6470', '#182A31'], ['#6B6A3A', '#2C2C16'], ['#7A3B52', '#331622'], ['#4B4A73', '#1E1D33']], ink: PAPER },
  boruto: { glyphs: '光電軌波響', figures: ['orbits', 'planet', 'signal', 'skyline'], grounds: [['#1F5C8F', '#0B1B2C'], ['#1F6E78', '#0A2227'], ['#4B4796', '#15142F'], ['#2A4A7C', '#0D1626']], ink: '#C4DDF6' },
};
const SEALED: Record<Universe, Plan> = {
  naruto: ['封', 'bell', ['#1B2634', '#0D131C'], '#D9CDB4'],
  boruto: ['封', 'signal', ['#1A2940', '#0D1220'], '#A9D7FF'],
};

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
function planFor(universe: Universe, id: string): Plan {
  const known = KNOWN[id];
  if (known) return known;
  const l = LATER[universe], h = hash(id);
  return [[...l.glyphs][h % 5]!, l.figures[(h >>> 5) % l.figures.length]!, l.grounds[(h >>> 11) % l.grounds.length]!, l.ink];
}

const made = new Map<string, Sleeve>();
export function sleeveOf(of: { albumId: string; album: string; universe: Universe }): Sleeve {
  const sealed = isHiddenAlbum(of.albumId, of.album);
  const key = sealed ? ` sealed:${of.universe}` : of.albumId;
  let s = made.get(key);
  if (!s) {
    const [glyph, figure, ground, ink] = sealed ? SEALED[of.universe] : planFor(of.universe, of.albumId);
    s = { key, ground, ink, glyph, shapes: FIGURES[figure](ink) };
    made.set(key, s);
  }
  return s;
}

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `hex` over `base`, `amount` of it (0–1): how much of a cover's colour a page takes on. */
export function wash(hex: string, base: string, amount: number): string {
  const a = parts(hex), b = parts(base);
  return `#${a.map((x, i) => Math.round(x * amount + b[i]! * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
}
/** The one colour a page borrows from the artwork on it. */
export const tintOf = (t: { albumId: string; album: string; universe: Universe; art?: string; tint?: string }): string =>
  calm((t.art ? t.tint : undefined) ?? sleeveOf(t).ground[0]);
/** The same colour, no brighter than white words can stand on. */
const BRIGHTEST = 0.17;
function calm(hex: string): string {
  const part = (i: number) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const rgb = [part(1), part(3), part(5)] as const, light = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  if (!(light > BRIGHTEST)) return hex;
  return `#${rgb.map((c) => { const x = (c * BRIGHTEST) / light; return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('')}`;
}
