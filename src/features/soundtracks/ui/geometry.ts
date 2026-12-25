import type { Universe } from '../core/types.ts';
import { MINI_GAP, MINI_HEIGHT, type Place } from '../visibility.ts';

export interface Rect { x: number; y: number; w: number; h: number }

/** Boruto's horizon: how far below its highest point the curve is at `x`. */
export function horizonY(x: number, width: number, sag: number): number {
  'worklet';
  return width ? sag * (2 * x / width - 1) ** 2 : 0;
}

/** Where the full-size artwork must be drawn (top-left origin) for it to be `p` of the way from the bar to its place. */
export function artTransform(from: Rect, to: Rect, p: number): { x: number; y: number; scale: number } {
  'worklet';
  const q = 1 - p;
  if (q <= 0 || !to.w) return { x: 0, y: 0, scale: 1 };
  return { x: (from.x - to.x) * q, y: (from.y - to.y) * q, scale: 1 + (from.w / to.w - 1) * q };
}

/** Where the page goes when the finger lets go. `velocity` is downward, in points a second. */
export function settleTo(p: number, velocity: number): 0 | 1 {
  'worklet';
  if (velocity > 800) return 0;
  if (velocity < -800) return 1;
  return p < 0.78 ? 0 : 1;
}

/** One character's height, spacing included, for a title written downwards. */
export const NATIVE_STEP = 1.16;
export const nativeTitleSize = (length: number, height: number) => Math.max(12, Math.min(20, Math.floor((height / Math.max(1, length) / NATIVE_STEP) * 10) / 10));

/** Naruto's mounted picture: a square cover beside its paper margin. `w` holds both. */
export function mountSize(width: number, height: number, margin: number) {
  const side = Math.max(0, Math.min(height, width - margin));
  return { w: side ? side + margin : 0, h: side };
}

const BAR: Record<Universe, { inset: number; height: number; least: number; max: number }> = {
  naruto: { inset: 16, height: 64, least: 12, max: 520 },
  boruto: { inset: 14, height: 66, least: 10, max: 480 },
};
/**
 * How far from the bottom edge the next floating thing goes: above the tab
 * bar where there is one, and above the mini-player when it shows. The player,
 * short notes and the update prompt all stand on this one number, so a page
 * without tabs never leaves room for them.
 */
export function floorAt({ place, world, inset, mini = false }: { place: Place; world: Universe; inset: number; mini?: boolean }): number {
  const bar = BAR[world];
  return Math.max(inset, bar.least) + (place === 'tabs' ? bar.height + MINI_GAP : 0) + (mini ? MINI_HEIGHT + MINI_GAP : 0);
}
/** The mini-player's place. The numbers are the two tab bars' own. */
export function miniRect({ W, H, place, world, inset }: { W: number; H: number; place: Place; world: Universe; inset: number }): Rect {
  const bar = BAR[world];
  const w = Math.min(W - bar.inset * 2, bar.max);
  return { x: (W - w) / 2, y: H - floorAt({ place, world, inset }) - MINI_HEIGHT, w, h: MINI_HEIGHT };
}
/** The artwork inside the mini-player. */
export const MINI_ART = { x: 8, y: 8, size: 42 } as const;
export const miniArt = (bar: Rect): Rect => ({ x: bar.x + MINI_ART.x, y: bar.y + MINI_ART.y, w: MINI_ART.size, h: MINI_ART.size });
