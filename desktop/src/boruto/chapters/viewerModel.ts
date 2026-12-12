/**
 * Zoom and pan for the focused manga viewer (Viewer.tsx). Pure and tested
 * (viewerModel.test.ts).
 *
 * The picture is laid out once at its "fit" size (the whole picture inside
 * the stage, proportions kept); `scale` multiplies that, and `x`/`y` move it
 * from the centre of the stage in screen pixels. Panning is clamped so the
 * picture's edge never comes away from the stage's edge (no empty margin
 * opens up while zoomed), and a picture smaller than the stage on one axis
 * stays centred on it.
 */
export interface Size { w: number; h: number }
export interface View { scale: number; x: number; y: number }

export const MIN_SCALE = 1;
export const MAX_SCALE = 6;
export const STEP = 1.25;
export const IDENTITY: View = { scale: 1, x: 0, y: 0 };

/** The picture's size when the whole of it fits the stage. */
export function fitSize(aspect: number, stage: Size): Size {
  if (!(aspect > 0) || !(stage.w > 0) || !(stage.h > 0)) return { w: 0, h: 0 };
  const w = Math.min(stage.w, stage.h * aspect);
  return { w, h: w / aspect };
}

/** The scale at which the picture fills the stage's width (a tall page read top to bottom). Never below 1. */
export function widthScale(base: Size, stage: Size): number {
  return base.w > 0 ? Math.max(MIN_SCALE, Math.min(MAX_SCALE, stage.w / base.w)) : MIN_SCALE;
}

export function clampView(v: View, base: Size, stage: Size): View {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale));
  const mx = Math.max(0, (base.w * scale - stage.w) / 2);
  const my = Math.max(0, (base.h * scale - stage.h) / 2);
  return { scale, x: Math.min(mx, Math.max(-mx, v.x)) || 0, y: Math.min(my, Math.max(-my, v.y)) || 0 };
}

/**
 * Zoom by `factor` keeping the point under (px, py) still. The point is in
 * stage coordinates measured from the stage's centre.
 */
export function zoomAt(v: View, factor: number, px: number, py: number, base: Size, stage: Size): View {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale * factor));
  const k = scale / v.scale;
  return clampView({ scale, x: px - (px - v.x) * k, y: py - (py - v.y) * k }, base, stage);
}

/** Fit to width, starting at the top of the page (where reading starts). */
export function fitWidthView(base: Size, stage: Size): View {
  const scale = widthScale(base, stage);
  return clampView({ scale, x: 0, y: Number.POSITIVE_INFINITY }, base, stage);
}

export const zoomPercent = (v: View, base: Size, natural: Size): number =>
  natural.w > 0 ? Math.round(((base.w * v.scale) / natural.w) * 100) : 100;
