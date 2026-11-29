import type { AtlasGeography, Region } from './build.ts';
import { toSvgPath, type Grid, type Line } from './contours.ts';

/**
 * The compact, generated form of the atlas geography that ships in the app
 * (geography.generated.ts + assets/atlas/relief.webp). Built offline by
 * `npm run atlas:build`, so the phone only parses path strings. Pure.
 */
export interface GeoData {
  /** Hash of the inputs (geography + places + builder); `atlas:check` compares it. */
  inputs: string;
  grid: Grid;
  regions: Region[];
  coast: string;
  landClip: string;
  lakes: string;
  /** Contour lines per level, split into map tiles (see TILE). */
  contours: { level: number; index: boolean; tiles: string[] }[];
  waterlines: string[];
  borders: string;
  territoryBorders: string;
  outlines: Record<string, string>;
  rivers: { id: string; width: 1 | 2 | 3; d: string }[];
  bridges: { id: string; d: string }[];
  /** x, y, r triples, rounded to 1/1000 map unit. */
  forest: number[];
  /** Quadratic dune strokes: x0, y0, cx, cy, x1, y1. */
  dunes: number[];
  /** Relief raster size (pixels) and the map rectangle it covers. */
  relief: { width: number; height: number; x: number; y: number; w: number; h: number };
}

/** Tile size for splitting dense layers so off-screen parts are culled. */
export const TILE = 3;

const round = (v: number) => Math.round(v * 1000) / 1000;

/** Splits lines into a coarse tile grid by their first point. */
export function tileLines(lines: Line[], grid: Grid): Line[][] {
  const cols = Math.ceil((grid.w * grid.step) / TILE);
  const rows = Math.ceil((grid.h * grid.step) / TILE);
  const tiles: Line[][] = Array.from({ length: cols * rows }, () => []);
  for (const l of lines) {
    const c = Math.max(0, Math.min(cols - 1, Math.floor((l.pts[0] - grid.x0) / TILE)));
    const r = Math.max(0, Math.min(rows - 1, Math.floor((l.pts[1] - grid.y0) / TILE)));
    tiles[r * cols + c].push(l);
  }
  return tiles;
}

export function serialize(geo: AtlasGeography, inputs: string): GeoData {
  const { grid } = geo;
  return {
    inputs,
    grid,
    regions: geo.regions,
    coast: toSvgPath(geo.coast),
    landClip: toSvgPath(geo.landClip),
    lakes: toSvgPath(geo.lakes),
    contours: geo.contours.map((c) => ({
      level: c.level, index: c.index,
      tiles: tileLines(c.lines, grid).map((t) => toSvgPath(t)).filter(Boolean),
    })),
    waterlines: geo.waterlines.map((l) => toSvgPath(l)),
    borders: toSvgPath(geo.borders),
    territoryBorders: toSvgPath(geo.territoryBorders),
    outlines: Object.fromEntries(Object.entries(geo.outlines).map(([id, l]) => [id, toSvgPath(l)])),
    rivers: geo.rivers.map((r) => ({ id: r.id, width: r.width, d: toSvgPath([r.line]) })),
    bridges: geo.bridges.map((b) => ({ id: b.id, d: toSvgPath([b.line]) })),
    forest: geo.forest.map(round),
    dunes: geo.dunes.map(round),
    relief: {
      width: grid.w, height: grid.h,
      x: grid.x0 - grid.step / 2, y: grid.y0 - grid.step / 2, w: grid.w * grid.step, h: grid.h * grid.step,
    },
  };
}
