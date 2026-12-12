/**
 * The Boruto network's opening camera on the desktop. Pure and tested
 * (fit.test.ts).
 *
 * The shared fit (src/features/relationships/layout.ts `fitCamera`) never
 * zooms in past 1×: on a phone the drawing is already as large as the
 * screen. On a desktop window the same drawing (56 px portraits, 12 px
 * names) filled a third of a 1,500 px stage, so the network looked tiny on
 * a big canvas. Here the drawing is scaled to fill a share of the stage
 * (labels and outer nodes included, since the bounds carry each node's
 * whole footprint), up to `max`, so a sparse network opens large and a dense
 * one opens as large as still fits; below `min` it opens at `min` on the
 * centre person, and the reader pans for the rest, as on the phone.
 */
export interface Bounds { minX: number; minY: number; maxX: number; maxY: number }
export interface Camera { scale: number; tx: number; ty: number }

export const STAGE_FILL = 0.92;
export const STAGE_MIN = 0.6;
export const STAGE_MAX = 2.2;

export function stageFit(b: Bounds, stageW: number, stageH: number, opts: { fill?: number; min?: number; max?: number } = {}): Camera {
  const fill = opts.fill ?? STAGE_FILL;
  const min = opts.min ?? STAGE_MIN;
  const max = opts.max ?? STAGE_MAX;
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  if (!(w > 0) || !(h > 0) || !(stageW > 0) || !(stageH > 0)) return { scale: 1, tx: 0, ty: 0 };
  const raw = Math.min((stageW * fill) / w, (stageH * fill) / h);
  const scale = Math.min(max, Math.max(min, Math.floor(raw * 100) / 100));
  // Centre the drawing; when even `min` is too large for the stage, keep the centre person in view instead.
  const fits = raw >= min;
  const tx = fits ? -((b.minX + b.maxX) / 2) * scale : 0;
  const ty = fits ? -((b.minY + b.maxY) / 2) * scale : 0;
  return { scale, tx: Math.round(tx) || 0, ty: Math.round(ty) || 0 };
}
