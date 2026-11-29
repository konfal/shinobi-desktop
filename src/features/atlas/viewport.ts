import { WORLD } from './data/geography.ts';
import type { MapPoint } from './types.ts';

/**
 * The one coordinate transform of the atlas: screen = map × s + t.
 * Every marker, label, path and hit area goes through it, so they stay
 * aligned at any zoom, pan, screen size or orientation. Functions are
 * worklet-safe (plain maths on plain objects) so gestures can run them on
 * the UI thread. Pure — unit-tested.
 */
export interface View {
  /** Points per map unit. */
  s: number;
  tx: number;
  ty: number;
}

export interface Size { width: number; height: number }

export const WORLD_W = WORLD.maxX - WORLD.minX;
export const WORLD_H = WORLD.maxY - WORLD.minY;

/** Zoom limits, relative to the fit scale. */
export const ZOOM = { min: 1, max: 14 } as const;

/** Points per map unit at zoom 1: the whole world fits the screen. */
export function fitScale(size: Size): number {
  'worklet';
  return Math.min(size.width / WORLD_W, size.height / WORLD_H);
}

export function zoomOf(v: View, size: Size): number {
  'worklet';
  return v.s / fitScale(size);
}

export function toScreen(v: View, p: MapPoint): MapPoint {
  'worklet';
  return { x: p.x * v.s + v.tx, y: p.y * v.s + v.ty };
}

export function toMap(v: View, x: number, y: number): MapPoint {
  'worklet';
  return { x: (x - v.tx) / v.s, y: (y - v.ty) / v.s };
}

/** A view centred on a map point at a zoom. */
export function viewAt(center: MapPoint, zoom: number, size: Size): View {
  'worklet';
  const s = fitScale(size) * zoom;
  return { s, tx: size.width / 2 - center.x * s, ty: size.height / 2 - center.y * s };
}

/**
 * Keeps the world on screen: when the map is larger than the screen its
 * edges may not come inside the screen edges (plus a small elastic margin);
 * when smaller, it is centred on that axis.
 */
export function clampView(v: View, size: Size, overscroll = 0): View {
  'worklet';
  const z = Math.min(ZOOM.max, Math.max(ZOOM.min, zoomOf(v, size)));
  const s = fitScale(size) * z;
  const axis = (t: number, screen: number, min: number, extent: number) => {
    const mapPx = extent * s;
    if (mapPx <= screen) return (screen - mapPx) / 2 - min * s;
    const hi = -min * s + overscroll;
    const lo = screen - (min + extent) * s - overscroll;
    return Math.min(hi, Math.max(lo, t));
  };
  // Re-anchor translation when the scale was clamped, around the screen centre.
  const k = s / v.s;
  const tx = size.width / 2 - (size.width / 2 - v.tx) * k;
  const ty = size.height / 2 - (size.height / 2 - v.ty) * k;
  return { s, tx: axis(tx, size.width, WORLD.minX, WORLD_W), ty: axis(ty, size.height, WORLD.minY, WORLD_H) };
}

/** Zooms by `factor` keeping the map point under (fx, fy) fixed. Clamped. */
export function zoomAbout(v: View, factor: number, fx: number, fy: number, size: Size): View {
  'worklet';
  const z = Math.min(ZOOM.max, Math.max(ZOOM.min, zoomOf(v, size) * factor));
  const s = fitScale(size) * z;
  const k = s / v.s;
  return { s, tx: fx - (fx - v.tx) * k, ty: fy - (fy - v.ty) * k };
}

/**
 * Frames a map rectangle inside the visible part of the screen (the screen
 * minus the insets taken by the header and the bottom sheet).
 */
export function fitBounds(
  b: { minX: number; minY: number; maxX: number; maxY: number },
  size: Size,
  inset: { top: number; bottom: number; left?: number; right?: number },
  maxZoom: number = ZOOM.max,
): View {
  'worklet';
  const left = inset.left ?? 0;
  const right = inset.right ?? 0;
  const aw = Math.max(1, size.width - left - right);
  const ah = Math.max(1, size.height - inset.top - inset.bottom);
  const bw = Math.max(0.05, b.maxX - b.minX);
  const bh = Math.max(0.05, b.maxY - b.minY);
  const fit = fitScale(size);
  const z = Math.min(maxZoom, Math.max(ZOOM.min, Math.min(aw / bw, ah / bh) / fit));
  const s = fit * z;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return { s, tx: left + aw / 2 - cx * s, ty: inset.top + ah / 2 - cy * s };
}

/** Centres a point in the visible area at a zoom (keeping the current zoom if larger is not wanted). */
export function focusOn(p: MapPoint, zoom: number, size: Size, inset: { top: number; bottom: number }): View {
  'worklet';
  const s = fitScale(size) * Math.min(ZOOM.max, Math.max(ZOOM.min, zoom));
  const ah = size.height - inset.top - inset.bottom;
  return { s, tx: size.width / 2 - p.x * s, ty: inset.top + ah / 2 - p.y * s };
}

/** The opening view: the five great nations, framed for this screen. */
export const HOME_BOUNDS = { minX: -8.4, minY: -7.6, maxX: 9.2, maxY: 6.8 } as const;

/** Linear interpolation between two views, in log-scale for zoom (camera-like). */
export function mixView(a: View, b: View, t: number, size: Size): View {
  'worklet';
  // Interpolate the map point at the screen centre and the log of the scale.
  const ca = toMap(a, size.width / 2, size.height / 2);
  const cb = toMap(b, size.width / 2, size.height / 2);
  const s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * t);
  const cx = ca.x + (cb.x - ca.x) * t;
  const cy = ca.y + (cb.y - ca.y) * t;
  return { s, tx: size.width / 2 - cx * s, ty: size.height / 2 - cy * s };
}

/** Allowed translation range for a scale (used to clamp inertia). */
export function panBounds(s: number, size: Size): { x: [number, number]; y: [number, number] } {
  'worklet';
  const axis = (screen: number, min: number, extent: number): [number, number] => {
    const mapPx = extent * s;
    if (mapPx <= screen) { const t = (screen - mapPx) / 2 - min * s; return [t, t]; }
    return [screen - (min + extent) * s, -min * s];
  };
  return { x: axis(size.width, WORLD.minX, WORLD_W), y: axis(size.height, WORLD.minY, WORLD_H) };
}
