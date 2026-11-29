/**
 * Cartographic style of the atlas: colours and line weights for every
 * vector layer, and the zoom bands that decide level of detail. Shared by
 * the Skia renderer (artwork.ts) and the preview tool, so both draw the
 * same map. Widths are in screen points at the band's reference zoom.
 * Pure.
 */

/** Zoom bands (zoom = scale ÷ fit-to-width scale). Each band records its own picture. */
export const BANDS = [
  { id: 0, from: 0, to: 1.8, ref: 1.25 },
  { id: 1, from: 1.8, to: 3.6, ref: 2.5 },
  { id: 2, from: 3.6, to: 7, ref: 5 },
  { id: 3, from: 7, to: Infinity, ref: 9.5 },
] as const;
export type BandId = (typeof BANDS)[number]['id'];

export function bandFor(zoom: number): BandId {
  for (const b of BANDS) if (zoom < b.to) return b.id;
  return 3;
}

export const INK = {
  /** Ocean behind everything (also the canvas clear colour). */
  ocean: '#070D17',
  coast: 'rgba(132,164,205,0.62)',
  coastGlow: 'rgba(66,143,229,0.10)',
  waterline: 'rgba(98,140,196,0.14)',
  lake: '#11263E',
  lakeEdge: 'rgba(132,164,205,0.45)',
  river: 'rgba(76,130,190,0.85)',
  riverCasing: 'rgba(7,13,23,0.35)',
  contour: 'rgba(170,186,206,0.10)',
  contourIndex: 'rgba(186,200,218,0.20)',
  border: 'rgba(170,184,204,0.42)',
  borderTerritory: 'rgba(150,166,188,0.26)',
  forest: 'rgba(16,30,24,0.55)',
  forestEdge: 'rgba(120,160,130,0.10)',
  dune: 'rgba(190,168,120,0.16)',
  bridge: 'rgba(214,205,182,0.75)',
  highlightFill: 'rgba(120,185,255,0.08)',
  highlightEdge: 'rgba(120,185,255,0.55)',
} as const;

/** Line weights in points (at the band's reference zoom). */
export const WEIGHT = {
  coast: [1.1, 1.2, 1.3, 1.4],
  coastGlow: [5, 7, 9, 11],
  waterline: [0.6, 0.7, 0.8, 0.9],
  lakeEdge: [0.6, 0.8, 1, 1.1],
  river: { 1: [0.5, 0.75, 1.1, 1.5], 2: [0.85, 1.2, 1.7, 2.3], 3: [1.25, 1.7, 2.4, 3.2] },
  contour: [0.45, 0.55, 0.65, 0.75],
  contourIndex: [0.7, 0.8, 0.95, 1.05],
  border: [0.9, 1.05, 1.2, 1.3],
  borderTerritory: [0.7, 0.8, 0.9, 1],
  bridge: [1.3, 1.6, 2.2, 3],
  highlight: [1.4, 1.6, 1.8, 2],
} as const;

/** Dash pattern for national borders, in points. */
export const BORDER_DASH = [5, 3.5];
export const TERRITORY_DASH = [2, 3];

/** What each band draws. */
export const DETAIL = {
  contours: (band: BandId, index: boolean) => (band === 0 ? index : true),
  waterlines: (band: BandId) => [1, 2, 3, 3][band],
  riverMinWidth: (band: BandId) => (band === 0 ? 2 : 1),
  forest: (band: BandId) => band >= 1,
  dunes: (band: BandId) => band >= 1,
} as const;
