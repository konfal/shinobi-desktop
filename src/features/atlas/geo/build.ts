import { BRIDGES, CONTINENT, ISLANDS, LAKES, RANGES, RIVERS, WORLD } from '../data/geography.ts';
import { PLACES, TERRITORIES } from '../data/places.ts';
import type { Terrain } from '../types.ts';

import { isolines, simplify, smooth, type Grid, type Line } from './contours.ts';
import { fbm, noise, ridged } from './noise.ts';

/**
 * Builds the atlas' geography from the authored skeleton (data/geography.ts)
 * and the places' nations (data/places.ts): a land/sea field with fractal
 * coastlines, an elevation model with ranges and river valleys, regions for
 * each country, and every vector line the map draws — coast, contours,
 * water-lines, borders, rivers, forest and dune symbols — plus a small
 * shaded-relief raster. Deterministic and pure; cached per grid step.
 */

export interface Region {
  id: string;
  /** A canonical nation (archive id) or an unnamed country drawn around a village. */
  kind: 'nation' | 'territory';
  terrain: Terrain;
  cx: number;
  cy: number;
  radius: number;
  /** Island ids this region may claim; absent = the continent. */
  islands?: string[];
}

export interface AtlasGeography {
  grid: Grid;
  /** Signed land field: > 0 on land. */
  land: Float32Array;
  elevation: Float32Array;
  /** Region index per cell (−1: sea or unclaimed). */
  regionOf: Int16Array;
  regions: Region[];
  /** Coastlines (open where land runs off the map edge). */
  coast: Line[];
  /** Closed land outlines, cut at the map edge — the clip for land layers. */
  landClip: Line[];
  lakes: Line[];
  /** Elevation contours; `index` lines are drawn stronger. */
  contours: { level: number; index: boolean; lines: Line[] }[];
  /** Offshore water-lines, nearest first. */
  waterlines: Line[][];
  /** Borders between named nations / involving unnamed countries. */
  borders: Line[];
  territoryBorders: Line[];
  /** Closed outline of each region (for highlighting), keyed by region id. */
  outlines: Record<string, Line[]>;
  rivers: { id: string; width: 1 | 2 | 3; line: Line }[];
  bridges: { id: string; line: Line }[];
  /** Forest canopy symbols: x, y, r triples. */
  forest: number[];
  /** Dune strokes: x0, y0, x1, y1, x2, y2 (quadratic) sextuples. */
  dunes: number[];
  /** Shaded relief, RGBA, one pixel per grid cell (row 0 = north). */
  relief: Uint8Array;
  millis: number;
}

type Pt = [number, number];

/* ---------------------------------------------------------------- shapes */

/** Signed distance to a polygon (positive inside). */
function polygonSD(px: number, py: number, poly: Pt[]): number {
  let inside = false;
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    const dx = xj - xi;
    const dy = yj - yi;
    const t = Math.max(0, Math.min(1, ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1)));
    const ex = px - xi - t * dx;
    const ey = py - yi - t * dy;
    best = Math.min(best, ex * ex + ey * ey);
  }
  const d = Math.sqrt(best);
  return inside ? d : -d;
}

function polylineDist(px: number, py: number, line: Pt[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    const ex = px - ax - t * dx;
    const ey = py - ay - t * dy;
    best = Math.min(best, ex * ex + ey * ey);
  }
  return Math.sqrt(best);
}

function bbox(pts: Pt[], pad: number) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
}

/** Coastal detail: fractal wobble that grows with distance from the authored line. */
const coastNoise = (x: number, y: number) =>
  0.24 * fbm(x * 0.75 + 3.1, y * 0.75 - 7.4, 4, 11) + 0.1 * fbm(x * 2.6, y * 2.6, 3, 23) + 0.04 * fbm(x * 7.5, y * 7.5, 2, 29);

/** Islands: smaller-scale but proportionally rougher outlines. */
const islandNoise = (x: number, y: number) =>
  0.09 * fbm(x * 2.2 + 1.7, y * 2.2, 3, 31) + 0.05 * fbm(x * 5.5, y * 5.5, 3, 37) + 0.02 * fbm(x * 12, y * 12, 2, 39);

/** The regions: canonical nations with an extent, then unnamed countries. */
export function regionSeeds(): Region[] {
  const islandsOf: Record<string, string[]> = {
    'land-of-water': ['water-main', 'water-north', 'water-south-east', 'water-south', 'water-east', 'water-west'],
    'land-of-waves': ['waves'],
  };
  const nations: Region[] = PLACES.filter((p) => p.extent && p.at && (p.category === 'great-nation' || p.category === 'nation')).map((p) => ({
    id: p.id, kind: 'nation', terrain: p.extent!.terrain, cx: p.at!.x, cy: p.at!.y, radius: p.extent!.radius, islands: islandsOf[p.id],
  }));
  const territories: Region[] = TERRITORIES.map((t) => ({ id: t.id, kind: 'territory', terrain: t.terrain, cx: t.center.x, cy: t.center.y, radius: t.radius }));
  return [...nations, ...territories];
}

/** Domain warp so borders meander instead of following perfect arcs. */
const warpX = (x: number, y: number) => x + 0.38 * fbm(x * 0.32 + 11, y * 0.32, 3, 41) + 0.2 * fbm(x * 0.8, y * 0.8, 2, 45) + 0.06 * fbm(x * 2.2, y * 2.2, 2, 46);
const warpY = (x: number, y: number) => y + 0.38 * fbm(x * 0.32, y * 0.32 - 5, 3, 43) + 0.2 * fbm(x * 0.8 + 3, y * 0.8, 2, 47) + 0.06 * fbm(x * 2.2 + 3, y * 2.2, 2, 48);

/** Claim cost of each region at a point (lower wins); Infinity where it may not claim. */
function claims(regions: Region[], x: number, y: number, landmass: string, out: Float64Array) {
  const wx = warpX(x, y);
  const wy = warpY(x, y);
  for (let r = 0; r < regions.length; r++) {
    const reg = regions[r];
    const allowed = reg.islands ? reg.islands.includes(landmass) : landmass === 'continent';
    const d = Math.hypot(wx - reg.cx, wy - reg.cy);
    // Power distance: straight (then warped) borders between neighbours of any size.
    out[r] = allowed && d < reg.radius * REACH ? d * d - reg.radius * reg.radius : Infinity;
  }
}

/** A country never claims land farther than REACH × its radius. */
const REACH = 2.3;


/* ---------------------------------------------------------------- terrain look */

const TERRAIN_LIFT: Record<Terrain, number> = {
  forest: 0.02, desert: -0.02, rock: 0.07, mountain: 0.09, snow: 0.12, islands: 0.0, marsh: -0.02, volcanic: 0.05, plains: 0.0,
};

/** Base land colours per terrain (dark, desaturated — see docs/WORLD_ATLAS.md). */
export const TERRAIN_RGB: Record<Terrain, [number, number, number]> = {
  forest: [24, 39, 33],
  desert: [47, 43, 34],
  rock: [39, 37, 35],
  mountain: [33, 37, 43],
  snow: [42, 48, 57],
  islands: [27, 37, 38],
  marsh: [27, 36, 38],
  volcanic: [41, 36, 35],
  plains: [30, 38, 35],
};
const PEAK_RGB: [number, number, number] = [74, 84, 98];
const SNOW_RGB: [number, number, number] = [118, 130, 146];
const SEA_SHALLOW: [number, number, number] = [16, 33, 54];
const SEA_DEEP: [number, number, number] = [7, 13, 23];
const LAKE_RGB: [number, number, number] = [17, 38, 62];

/* ---------------------------------------------------------------- build */

const cache = new Map<number, AtlasGeography>();

export function buildGeography(step = 0.05): AtlasGeography {
  const cached = cache.get(step);
  if (cached) return cached;
  const started = Date.now();
  const w = Math.round((WORLD.maxX - WORLD.minX) / step) + 1;
  const h = Math.round((WORLD.maxY - WORLD.minY) / step) + 1;
  const grid: Grid = { w, h, x0: WORLD.minX, y0: WORLD.minY, step };
  const n = w * h;
  const X = (i: number) => WORLD.minX + i * step;
  const Y = (j: number) => WORLD.minY + j * step;

  const shapes: { id: string; poly: Pt[]; box: ReturnType<typeof bbox> }[] = [
    { id: 'continent', poly: CONTINENT, box: bbox(CONTINENT, 1) },
    ...ISLANDS.map((s) => ({ id: s.id, poly: s.points, box: bbox(s.points, 1) })),
  ];

  /* Land field and landmass ids */
  const land = new Float32Array(n);
  const mass = new Int8Array(n);
  for (let j = 0; j < h; j++) {
    const y = Y(j);
    for (let i = 0; i < w; i++) {
      const x = X(i);
      let best = -Infinity;
      let which = 0;
      for (let s = 0; s < shapes.length; s++) {
        const b = shapes[s].box;
        const v = x < b.minX || x > b.maxX || y < b.minY || y > b.maxY ? -1 : polygonSD(x, y, shapes[s].poly);
        if (v > best) { best = v; which = s; }
      }
      // Islands get finer wobble so they do not dissolve.
      land[j * w + i] = which === 0 ? best + coastNoise(x, y) : best + islandNoise(x, y);
      mass[j * w + i] = which;
    }
  }

  /* Lakes */
  const lake = new Float32Array(n).fill(-1);
  for (const l of LAKES) {
    const b = bbox(l.points, 0.3);
    for (let j = 0; j < h; j++) {
      const y = Y(j);
      if (y < b.minY || y > b.maxY) continue;
      for (let i = 0; i < w; i++) {
        const x = X(i);
        if (x < b.minX || x > b.maxX) continue;
        const v = polygonSD(x, y, l.points) + 0.035 * fbm(x * 5, y * 5, 3, 61);
        lake[j * w + i] = Math.max(lake[j * w + i], v);
      }
    }
  }

  /* Distance to the coast over the sea (chamfer 3-4) */
  const INF = 1e9;
  const dist = new Float32Array(n);
  for (let k = 0; k < n; k++) dist[k] = land[k] > 0 ? 0 : INF;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    if (!dist[k]) continue;
    let d = dist[k];
    if (i > 0) d = Math.min(d, dist[k - 1] + 3);
    if (j > 0) {
      d = Math.min(d, dist[k - w] + 3);
      if (i > 0) d = Math.min(d, dist[k - w - 1] + 4);
      if (i < w - 1) d = Math.min(d, dist[k - w + 1] + 4);
    }
    dist[k] = d;
  }
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) {
    const k = j * w + i;
    if (!dist[k]) continue;
    let d = dist[k];
    if (i < w - 1) d = Math.min(d, dist[k + 1] + 3);
    if (j < h - 1) {
      d = Math.min(d, dist[k + w] + 3);
      if (i < w - 1) d = Math.min(d, dist[k + w + 1] + 4);
      if (i > 0) d = Math.min(d, dist[k + w - 1] + 4);
    }
    dist[k] = d;
  }
  const seaDist = new Float32Array(n);
  for (let k = 0; k < n; k++) seaDist[k] = land[k] > 0 ? 0 : Math.min(dist[k], 1e6) / 3 * step;

  /* Regions and terrain blend */
  const regions = regionSeeds();
  const R = regions.length;
  const regionOf = new Int16Array(n).fill(-1);
  const blend = new Float32Array(n * 3);
  const lift = new Float32Array(n);
  const forestWeight = new Float32Array(n);
  const desertWeight = new Float32Array(n);
  const snowWeight = new Float32Array(n);
  const q = new Float64Array(R);
  // Claim costs per cell, kept for the border pass (Infinity = may not claim).
  const Q = new Float32Array(n * R).fill(Infinity);
  const massIds = shapes.map((s) => s.id);
  for (let j = 0; j < h; j++) {
    const y = Y(j);
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (land[k] <= -0.05) continue;
      const x = X(i);
      claims(regions, x, y, massIds[mass[k]], q);
      for (let r = 0; r < R; r++) Q[k * R + r] = q[r];
      let best = Infinity;
      let bi = -1;
      for (let r = 0; r < R; r++) if (q[r] < best) { best = q[r]; bi = r; }
      if (bi >= 0) regionOf[k] = bi;
      // Soft weights for colour: terrains fade into each other across borders.
      let tw = 0, cr = 0, cg = 0, cb = 0, lf = 0, fw = 0, dw = 0, sw = 0;
      for (let r = 0; r < R; r++) {
        // Colour ignores political reach (terrain does not stop where a claim does), only the landmass.
        const isl = regions[r].islands;
        if (isl ? !isl.includes(massIds[mass[k]]) : massIds[mass[k]] !== 'continent') continue;
        // Colour follows distance from each country's heart, not its border,
        // so terrain fades naturally instead of stopping at political lines.
        const reg = regions[r];
        const dn = Math.hypot(x - reg.cx, y - reg.cy) / reg.radius;
        const wgt = Math.exp(-dn * dn * 1.1);
        if (wgt < 0.01) continue;
        const t = regions[r].terrain;
        const c = TERRAIN_RGB[t];
        tw += wgt; cr += c[0] * wgt; cg += c[1] * wgt; cb += c[2] * wgt; lf += TERRAIN_LIFT[t] * wgt;
        if (t === 'forest') fw += wgt;
        if (t === 'desert') dw += wgt;
        if (t === 'snow' || t === 'mountain') sw += wgt;
      }
      // Far from every country, terrain drifts to open plains.
      let nearest = Infinity;
      for (let r = 0; r < R; r++) nearest = Math.min(nearest, Math.hypot(x - regions[r].cx, y - regions[r].cy) / regions[r].radius);
      const open = Math.max(0, Math.min(1, (nearest - 1.6) / 1.4));
      const p = TERRAIN_RGB.plains;
      if (!tw) { tw = 1; cr = p[0]; cg = p[1]; cb = p[2]; }
      const inv = 1 / tw;
      blend[k * 3] = (cr * inv) * (1 - open) + p[0] * open;
      blend[k * 3 + 1] = (cg * inv) * (1 - open) + p[1] * open;
      blend[k * 3 + 2] = (cb * inv) * (1 - open) + p[2] * open;
      lift[k] = lf * inv * (1 - open);
      forestWeight[k] = fw * inv * (1 - open);
      desertWeight[k] = dw * inv * (1 - open);
      snowWeight[k] = sw * inv * (1 - open);
    }
  }

  /* Elevation */
  const rangeBoxes = RANGES.map((r) => ({ r, box: bbox(r.ridge, r.width * 5.5) }));
  const riverBoxes = RIVERS.map((r) => ({ r, box: bbox(r.course, 0.9) }));
  const elevation = new Float32Array(n);
  for (let j = 0; j < h; j++) {
    const y = Y(j);
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (land[k] <= 0) {
        elevation[k] = -Math.min(1, seaDist[k] / 1.6);
        continue;
      }
      const x = X(i);
      const interior = Math.min(1, land[k] / 1.4);
      let e = 0.04 + 0.11 * interior + lift[k] * interior + 0.05 * fbm(x * 0.9 + 4, y * 0.9 - 2, 4, 5);
      for (const { r, box } of rangeBoxes) {
        if (x < box.minX || x > box.maxX || y < box.minY || y > box.maxY) continue;
        // Width and height wander along the range so it reads as peaks and saddles, not a tube.
        const wv = r.width * (0.75 + 0.5 * (fbm(x * 0.9 + 7, y * 0.9, 2, 53) * 0.5 + 0.5));
        const d = polylineDist(x, y, r.ridge) + 0.12 * r.width * fbm(x * 3, y * 3, 2, 57);
        const core = Math.exp(-((d / wv) ** 2));
        const foot = Math.exp(-((d / (wv * 2.6)) ** 2));
        const crest = 0.25 + 0.95 * ridged(x * 2.1, y * 2.1, 5, 7) * (0.7 + 0.3 * fbm(x * 0.7, y * 0.7, 2, 59));
        e += r.height * (core * crest + 0.25 * foot * (0.6 + 0.4 * fbm(x * 1.6, y * 1.6, 3, 61)));
      }
      // Desert: low dune swell. Snow and mountains: extra crags.
      e += desertWeight[k] * 0.025 * noise(x * 6, y * 9, 71);
      e += snowWeight[k] * 0.06 * ridged(x * 3.1, y * 3.1, 3, 13) * interior;
      // River valleys.
      for (const { r, box } of riverBoxes) {
        if (x < box.minX || x > box.maxX || y < box.minY || y > box.maxY) continue;
        const d = polylineDist(x, y, r.course);
        e -= 0.05 * r.width * Math.exp(-((d / 0.22) ** 2));
      }
      // Coast falls to the sea.
      e *= Math.min(1, 0.35 + land[k] * 4);
      elevation[k] = Math.max(0.005, e);
    }
  }

  /* Lines */
  const tidy = (lines: Line[], tol: number, iters = 2, minLen = 0) =>
    lines.filter((l) => l.pts.length >= 6 || !l.closed).map((l) => simplify(smooth(l, iters), tol)).filter((l) => minLen === 0 || l.pts.length / 2 > minLen);

  const edge = step * 1.5;
  const inside = (x: number, y: number) => x > WORLD.minX + edge && x < X(w - 1) - edge && y > WORLD.minY + edge && y < Y(h - 1) - edge;
  const coast = tidy(isolines(land, grid, 0, inside), 0.0035);
  const padded = Float32Array.from(land);
  for (let i = 0; i < w; i++) { padded[i] = -1; padded[(h - 1) * w + i] = -1; }
  for (let j = 0; j < h; j++) { padded[j * w] = -1; padded[j * w + w - 1] = -1; }
  const landClip = tidy(isolines(padded, grid, 0), 0.0035);
  const lakes = tidy(isolines(lake, grid, 0), 0.003);

  const levels = [0.12, 0.22, 0.32, 0.42, 0.52, 0.62, 0.72, 0.82, 0.92, 1.02, 1.12, 1.22, 1.32];
  const contours = levels.map((level, idx) => ({
    level, index: idx % 3 === 1,
    lines: tidy(isolines(elevation, grid, level), 0.006, 2, 4),
  }));

  const waterlines = [0.09, 0.2, 0.36].map((lvl) => tidy(isolines(seaDist, grid, lvl), 0.006, 3, 6));

  /* Borders: each shared border traced once; borders run on land only */
  const borders: Line[] = [];
  const territoryBorders: Line[] = [];
  const outlines: Record<string, Line[]> = {};
  const qq = new Float64Array(R);
  const massAt = (x: number, y: number) => {
    const i = Math.max(0, Math.min(w - 1, Math.round((x - WORLD.minX) / step)));
    const j = Math.max(0, Math.min(h - 1, Math.round((y - WORLD.minY) / step)));
    return massIds[mass[j * w + i]];
  };
  const landAt = (x: number, y: number) => {
    const i = Math.max(0, Math.min(w - 1, Math.round((x - WORLD.minX) / step)));
    const j = Math.max(0, Math.min(h - 1, Math.round((y - WORLD.minY) / step)));
    return land[j * w + i];
  };
  const field = new Float32Array(n);
  for (let r = 0; r < R; r++) {
    for (let k = 0; k < n; k++) {
      // Distance-to-win: positive inside r, negative outside, continuous; −1 at sea.
      const own = Q[k * R + r];
      if (land[k] <= 0 || !Number.isFinite(own)) { field[k] = -1; continue; }
      let other = Infinity;
      for (let s = 0; s < R; s++) if (s !== r && Q[k * R + s] < other) other = Q[k * R + s];
      field[k] = Number.isFinite(other) ? Math.max(-1, Math.min(1, other - own)) : 1;
    }
    outlines[regions[r].id] = tidy(isolines(field, grid, 0), 0.006, 2);
    const lines = isolines(field, grid, 0, (mx, my) => {
      if (landAt(mx, my) < 0.03) return false;
      claims(regions, mx, my, massAt(mx, my), qq);
      let other = -1;
      let ob = Infinity;
      for (let s = 0; s < R; s++) if (s !== r && qq[s] < ob) { ob = qq[s]; other = s; }
      // A claim simply running out is not a border; only meetings of two countries are.
      return other !== -1 && other > r;
    });
    const tidyLines = tidy(lines, 0.006, 3, 3);
    // Which list: involving an unnamed country → territory style.
    for (const l of tidyLines) {
      const mid = l.pts.length >> 2 << 1;
      claims(regions, l.pts[mid], l.pts[mid + 1], massAt(l.pts[mid], l.pts[mid + 1]), qq);
      let other = -1;
      let ob = Infinity;
      for (let s = 0; s < R; s++) if (s !== r && qq[s] < ob) { ob = qq[s]; other = s; }
      const territory = regions[r].kind === 'territory' || (other >= 0 && regions[other].kind === 'territory');
      (territory ? territoryBorders : borders).push(l);
    }
  }

  /* Rivers: densified and gently meandered, then smoothed */
  const rivers = RIVERS.map((r) => {
    const pts: number[] = [];
    for (let s = 1; s < r.course.length; s++) {
      const [ax, ay] = r.course[s - 1];
      const [bx, by] = r.course[s];
      const len = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(2, Math.ceil(len / 0.06));
      const nx = -(by - ay) / len;
      const ny = (bx - ax) / len;
      for (let t = s === 1 ? 0 : 1; t <= steps; t++) {
        const u = t / steps;
        const x = ax + (bx - ax) * u;
        const y = ay + (by - ay) * u;
        // No wobble at the ends so joins and mouths stay where authored.
        const ends = Math.min(1, (s - 1 + u) * 3, (r.course.length - 1 - (s - 1 + u)) * 3);
        const m = 0.07 * fbm(x * 2.6 + r.id.length, y * 2.6, 3, 91) * ends;
        pts.push(x + nx * m, y + ny * m);
      }
    }
    return { id: r.id, width: r.width, line: simplify(smooth({ pts, closed: false }, 2), 0.003) };
  });

  const bridges = BRIDGES.map((b) => ({ id: b.id, line: { pts: [b.from[0], b.from[1], b.to[0], b.to[1]], closed: false } }));

  /* Forest canopy and dune symbols */
  const forest: number[] = [];
  const dunes: number[] = [];
  const sample = (x: number, y: number, arr: Float32Array) => {
    const i = Math.max(0, Math.min(w - 1, Math.round((x - WORLD.minX) / step)));
    const j = Math.max(0, Math.min(h - 1, Math.round((y - WORLD.minY) / step)));
    return arr[j * w + i];
  };
  const nearRiver = (x: number, y: number) => riverBoxes.some(({ r, box }) => x >= box.minX && x <= box.maxX && y >= box.minY && y <= box.maxY && polylineDist(x, y, r.course) < 0.07);
  const nearPlace = (x: number, y: number) => PLACES.some((p) => p.at && !p.parentId && Math.hypot(p.at.x - x, p.at.y - y) < (p.category === 'major-village' ? 0.22 : 0.1));
  const FS = 0.085;
  for (let y = WORLD.minY; y < WORLD.maxY; y += FS) {
    for (let x = WORLD.minX; x < WORLD.maxX; x += FS) {
      const jx = x + noise(x * 13.1, y * 7.7, 3) * 0.9 * FS;
      const jy = y + noise(x * 5.3, y * 11.9, 5) * 0.9 * FS;
      const l = sample(jx, jy, land);
      if (l < 0.06 || sample(jx, jy, lake) > -0.04) continue;
      const fw = sample(jx, jy, forestWeight);
      if (fw > 0.35) {
        const patch = fbm(jx * 1.7, jy * 1.7, 3, 101) * 0.5 + 0.5;
        const e = sample(jx, jy, elevation);
        if (patch * fw > 0.32 && e < 0.62 && !nearRiver(jx, jy) && !nearPlace(jx, jy)) {
          forest.push(jx, jy, 0.018 + 0.012 * (noise(jx * 31, jy * 29, 9) * 0.5 + 0.5));
        }
      }
      const dw = sample(jx, jy, desertWeight);
      if (dw > 0.55 && (Math.round(x / FS) + Math.round(y / FS) * 3) % 4 === 0) {
        const e = sample(jx, jy, elevation);
        if (e < 0.38 && !nearPlace(jx, jy)) {
          const len = 0.07 + 0.04 * (noise(jx * 17, jy * 17, 13) * 0.5 + 0.5);
          dunes.push(jx - len, jy + 0.012, jx, jy - 0.022, jx + len, jy + 0.012);
        }
      }
    }
  }

  /* Shaded relief raster */
  const relief = new Uint8Array(n * 4);
  const exag = 9;
  // Light from the north-west, 40° up.
  const lx = -0.55, ly = -0.55, lz = 0.63;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      let r: number, g: number, b: number;
      if (land[k] <= 0) {
        const t = Math.min(1, seaDist[k] / 1.4);
        const s = 1 - Math.pow(1 - t, 2);
        r = SEA_SHALLOW[0] + (SEA_DEEP[0] - SEA_SHALLOW[0]) * s;
        g = SEA_SHALLOW[1] + (SEA_DEEP[1] - SEA_SHALLOW[1]) * s;
        b = SEA_SHALLOW[2] + (SEA_DEEP[2] - SEA_SHALLOW[2]) * s;
        // Faint swell so open sea is not flat.
        const sw = 1 + 0.035 * noise(i * 0.09, j * 0.09, 17);
        r *= sw; g *= sw; b *= sw;
      } else if (lake[k] > 0) {
        [r, g, b] = LAKE_RGB;
      } else {
        const e = elevation[k];
        r = blend[k * 3]; g = blend[k * 3 + 1]; b = blend[k * 3 + 2];
        const up = Math.min(1, Math.max(0, (e - 0.25) / 0.9));
        r += (PEAK_RGB[0] - r) * up * 0.75; g += (PEAK_RGB[1] - g) * up * 0.75; b += (PEAK_RGB[2] - b) * up * 0.75;
        const snow = Math.min(1, Math.max(0, (e - 0.95) / 0.3)) * Math.min(1, snowWeight[k] * 1.4);
        r += (SNOW_RGB[0] - r) * snow; g += (SNOW_RGB[1] - g) * snow; b += (SNOW_RGB[2] - b) * snow;
        const iL = Math.max(0, i - 1), iR = Math.min(w - 1, i + 1), jU = Math.max(0, j - 1), jD = Math.min(h - 1, j + 1);
        const dx = (elevation[j * w + iR] - elevation[j * w + iL]) * exag / ((iR - iL) * step * 10);
        const dy = (elevation[jD * w + i] - elevation[jU * w + i]) * exag / ((jD - jU) * step * 10);
        const nz = 1 / Math.sqrt(dx * dx + dy * dy + 1);
        const dot = (-dx * lx - dy * ly + lz) * nz;
        const shade = 0.6 + 0.75 * Math.max(0, dot) - 0.15 * (1 - nz);
        r *= shade; g *= shade; b *= shade;
      }
      relief[k * 4] = Math.max(0, Math.min(255, r));
      relief[k * 4 + 1] = Math.max(0, Math.min(255, g));
      relief[k * 4 + 2] = Math.max(0, Math.min(255, b));
      relief[k * 4 + 3] = 255;
    }
  }

  const geo: AtlasGeography = {
    grid, land, elevation, regionOf, regions, coast, landClip, lakes, contours, waterlines, borders, territoryBorders, outlines,
    rivers, bridges, forest, dunes, relief, millis: Date.now() - started,
  };
  cache.set(step, geo);
  return geo;
}

/** Region (country) under a point, or undefined over sea / unclaimed land. */
export function regionAt(geo: AtlasGeography, x: number, y: number): Region | undefined {
  const { w, h, x0, y0, step } = geo.grid;
  const i = Math.round((x - x0) / step);
  const j = Math.round((y - y0) / step);
  if (i < 0 || j < 0 || i >= w || j >= h) return undefined;
  const r = geo.regionOf[j * w + i];
  return r >= 0 ? geo.regions[r] : undefined;
}
