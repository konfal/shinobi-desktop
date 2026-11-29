import { WORLD } from '@/features/atlas/data/geography';
import { GEO } from '@/features/atlas/geo/geography.generated';
import { BANDS, BORDER_DASH, DETAIL, INK, TERRITORY_DASH, WEIGHT, type BandId } from '@/features/atlas/geo/style';
import type { View } from '@/features/atlas/viewport';

/**
 * Canvas 2D renderer for the World Atlas — the desktop counterpart of the
 * Skia artwork (features/atlas/artwork.ts + AtlasCanvas.tsx). Same generated
 * geography, same inks, line weights, dash patterns and per-band level of
 * detail. Path2D objects are built once from the generated SVG path strings.
 *
 * Moving the map is cheap: the band's vector layers are rendered into an
 * offscreen layer for the current scale and blitted while panning; the
 * layer is redrawn when the scale changes or the view leaves its margin.
 */

const paths = new Map<string, Path2D>();
const P = (d: string) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };

/** Bounding box of an absolute M/L path string (generated tiles use only absolute coordinates). */
const boxes = new Map<string, [number, number, number, number]>();
function boxOf(d: string): [number, number, number, number] {
  let b = boxes.get(d);
  if (b) return b;
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  const nums = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = +nums[i]; const y = +nums[i + 1];
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  b = [minX, minY, maxX, maxY];
  boxes.set(d, b);
  return b;
}
export interface MapRect { minX: number; minY: number; maxX: number; maxY: number }
const meets = (b: [number, number, number, number], r?: MapRect) => !r || (b[2] >= r.minX && b[0] <= r.maxX && b[3] >= r.minY && b[1] <= r.maxY);

let symbolCache: { forest: Path2D; dunes: Path2D } | undefined;
function symbols() {
  if (symbolCache) return symbolCache;
  const forest = new Path2D();
  const f = GEO.forest;
  for (let i = 0; i < f.length; i += 3) { forest.moveTo(f[i] + f[i + 2], f[i + 1]); forest.arc(f[i], f[i + 1], f[i + 2], 0, Math.PI * 2); }
  const dunes = new Path2D();
  const d = GEO.dunes;
  for (let i = 0; i < d.length; i += 6) { dunes.moveTo(d[i], d[i + 1]); dunes.quadraticCurveTo(d[i + 2], d[i + 3], d[i + 4], d[i + 5]); }
  symbolCache = { forest, dunes };
  return symbolCache;
}

function strokePath(ctx: CanvasRenderingContext2D, p: Path2D, color: string, width: number, dash?: number[]) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash ?? []);
  ctx.stroke(p);
}

/**
 * Draws the band's vector layers in map units (the caller has applied the
 * view transform). `fit` is points per map unit at zoom 1.
 */
function drawBand(ctx: CanvasRenderingContext2D, band: BandId, fit: number, area?: MapRect) {
  const u = 1 / (fit * BANDS[band].ref);
  const W = (pts: readonly number[]) => pts[band] * u;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = DETAIL.waterlines(band) - 1; i >= 0; i--) strokePath(ctx, P(GEO.waterlines[i]), INK.waterline, W(WEIGHT.waterline));
  strokePath(ctx, P(GEO.coast), INK.coastGlow, W(WEIGHT.coastGlow));

  ctx.save();
  ctx.clip(P(GEO.landClip), 'evenodd');
  if (DETAIL.forest(band)) {
    const { forest } = symbols();
    ctx.fillStyle = INK.forest; ctx.fill(forest);
    strokePath(ctx, forest, INK.forestEdge, 0.4 * u);
  }
  if (DETAIL.dunes(band)) strokePath(ctx, symbols().dunes, INK.dune, 0.75 * u);
  for (const level of GEO.contours) {
    if (!DETAIL.contours(band, level.index)) continue;
    const color = level.index ? INK.contourIndex : INK.contour;
    const width = W(level.index ? WEIGHT.contourIndex : WEIGHT.contour);
    for (const t of level.tiles) if (meets(boxOf(t), area)) strokePath(ctx, P(t), color, width);
  }
  for (const r of GEO.rivers) {
    if (r.width < DETAIL.riverMinWidth(band)) continue;
    strokePath(ctx, P(r.d), INK.river, WEIGHT.river[r.width][band] * u);
  }
  const lakes = P(GEO.lakes);
  ctx.fillStyle = INK.lake; ctx.fill(lakes);
  strokePath(ctx, lakes, INK.lakeEdge, W(WEIGHT.lakeEdge));
  strokePath(ctx, P(GEO.territoryBorders), INK.borderTerritory, W(WEIGHT.borderTerritory), TERRITORY_DASH.map((v) => v * u));
  strokePath(ctx, P(GEO.borders), INK.border, W(WEIGHT.border), BORDER_DASH.map((v) => v * u));
  ctx.restore();

  strokePath(ctx, P(GEO.coast), INK.coast, W(WEIGHT.coast));
  for (const b of GEO.bridges) strokePath(ctx, P(b.d), INK.bridge, W(WEIGHT.bridge));
  ctx.setLineDash([]);
}

function drawEdgeFades(ctx: CanvasRenderingContext2D) {
  const fade = 1.1;
  const transparent = 'rgba(7,13,23,0)';
  const rect = (x: number, y: number, w: number, h: number, x0: number, y0: number, x1: number, y1: number, from: string, to: string) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, from); g.addColorStop(1, to);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  };
  const { minX, minY, maxX, maxY } = WORLD;
  rect(minX - 0.05, minY - 0.05, fade, maxY - minY + 0.1, minX - 0.05, 0, minX + fade, 0, INK.ocean, transparent);
  rect(minX - 0.05, minY - 0.05, maxX - minX + 0.1, fade, 0, minY - 0.05, 0, minY + fade, INK.ocean, transparent);
  rect(minX - 0.05, maxY - fade, maxX - minX + 0.1, fade + 0.05, 0, maxY - fade, 0, maxY + 0.05, transparent, INK.ocean);
  rect(maxX - fade, minY - 0.05, fade + 0.05, maxY - minY + 0.1, maxX - fade, 0, maxX + 0.05, 0, transparent, INK.ocean);
}

/** Offscreen layer: relief + band vectors + edge fades for a view, with a margin for panning. */
interface Layer { canvas: HTMLCanvasElement; view: View; band: BandId; fit: number; w: number; h: number; margin: number; dpr: number }

export class AtlasRenderer {
  private layer?: Layer;
  private relief?: HTMLImageElement;
  private pending?: number;

  constructor(reliefUrl: string, private onReady: () => void) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { this.relief = img; this.layer = undefined; onReady(); };
    img.src = reliefUrl;
  }

  private build(view: View, band: BandId, fit: number, w: number, h: number, dpr: number): Layer {
    const margin = Math.round(Math.max(w, h) * 0.3);
    const lw = w + margin * 2; const lh = h + margin * 2;
    const canvas = this.layer?.canvas ?? document.createElement('canvas');
    // Reallocating a large canvas is the expensive part of a rebuild; keep it when the size is unchanged.
    if (canvas.width !== Math.round(lw * dpr) || canvas.height !== Math.round(lh * dpr)) { canvas.width = Math.round(lw * dpr); canvas.height = Math.round(lh * dpr); }
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.setLineDash([]);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = INK.ocean; ctx.fillRect(0, 0, lw, lh);
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * (view.tx + margin), dpr * (view.ty + margin));
    const r = GEO.relief;
    if (this.relief) { ctx.imageSmoothingEnabled = true; ctx.drawImage(this.relief, r.x, r.y, r.w, r.h); }
    // Only contour tiles inside the layer are drawn.
    const area = { minX: (-margin - view.tx) / view.s, minY: (-margin - view.ty) / view.s, maxX: (w + margin - view.tx) / view.s, maxY: (h + margin - view.ty) / view.s };
    drawBand(ctx, band, fit, area);
    drawEdgeFades(ctx);
    return { canvas, view, band, fit, w, h, margin, dpr };
  }

  /**
   * Draws the frame. Returns true when the cached layer was reused (a cheap
   * frame); a full rebuild happens on scale or band changes, or when the
   * view has panned past the layer's margin — and, while moving, at most
   * after the motion settles (`settled`).
   */
  draw(ctx: CanvasRenderingContext2D, view: View, band: BandId, fit: number, w: number, h: number, dpr: number, highlight: string | null, settled: boolean) {
    const place = (L: Layer) => {
      const k = view.s / L.view.s;
      return { k, ox: view.tx - (L.view.tx + L.margin) * k, oy: view.ty - (L.view.ty + L.margin) * k, lw: (L.w + L.margin * 2) * k, lh: (L.h + L.margin * 2) * k };
    };
    let L = this.layer;
    let reused = false;
    if (L && L.w === w && L.h === h && L.dpr === dpr && L.band === band && L.fit === fit) {
      const q = place(L);
      const covers = q.ox <= 0 && q.oy <= 0 && q.ox + q.lw >= w && q.oy + q.lh >= h;
      const sameScale = Math.abs(q.k - 1) < 1e-6;
      // While moving, a layer that still covers most of the screen is kept (the edge shows ocean for a moment)
      // and redrawing waits until the view settles; a full redraw mid-flight would stall frames.
      const ix = Math.max(0, Math.min(w, q.ox + q.lw) - Math.max(0, q.ox));
      const iy = Math.max(0, Math.min(h, q.oy + q.lh) - Math.max(0, q.oy));
      const coverage = (ix * iy) / (w * h);
      const zoomedFar = q.k > 2.5 || q.k < 0.4;
      reused = settled ? covers && sameScale : coverage > 0.55 && !zoomedFar;
    }
    if (!reused || !L) L = this.layer = this.build(view, band, fit, w, h, dpr);
    const q = place(L);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = INK.ocean;
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(L.canvas, q.ox, q.oy, q.lw, q.lh);

    if (highlight) {
      const d = GEO.outlines[highlight];
      if (d) {
        ctx.save();
        ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.tx, dpr * view.ty);
        ctx.clip(P(GEO.landClip), 'evenodd');
        const p = P(d);
        ctx.fillStyle = INK.highlightFill; ctx.fill(p);
        ctx.lineJoin = 'round';
        strokePath(ctx, p, INK.highlightEdge, WEIGHT.highlight[band] / view.s);
        ctx.restore();
      }
    }
    return reused;
  }

  /** Forces the next frame to rebuild the layer (after resize or relief load). */
  invalidate() { this.layer = undefined; if (this.pending) cancelAnimationFrame(this.pending); }
}
