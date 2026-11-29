import type { MapPoint, Terrain } from '../types.ts';

/**
 * The hand-authored skeleton of the world map, in map units (x east, y south).
 * Coarse shapes only: coastlines, ranges and rivers are given their natural
 * detail procedurally (geo/build.ts) with a fixed seed, so the map looks the
 * same on every device and in every build.
 *
 * Artistic representation, not survey data. Everything here follows the
 * layout of the places in data/places.ts: canon fixes the relative positions
 * of countries and villages; the exact run of a coast or a river is drawn to
 * read well and is never presented as canon.
 */

type Pt = [number, number];

/**
 * World extent drawn and navigable. It runs past the known countries: south
 * into open sea, north into unnamed, unlabelled land that fades out — the
 * canon never maps that far, so nothing there is named or claimed.
 */
export const WORLD = { minX: -10.5, maxX: 10.5, minY: -11.5, maxY: 10.5 } as const;

/** Main continent, clockwise. Points beyond WORLD continue the land off-map. */
export const CONTINENT: Pt[] = [
  [-12.5, -14], [5.2, -14], [5.5, -12.6], [5.9, -11.3], [6.0, -10],
  // Land of Lightning: northern coast and the peninsula
  [6.6, -8.9], [7.6, -8.4], [8.5, -7.6], [9.1, -6.6], [9.3, -5.6], [8.9, -4.8], [8.1, -4.2], [7.4, -3.7],
  // its southern shore, running back west into the bay
  [6.6, -3.3], [5.9, -3.0], [5.5, -2.5],
  // Land of Hot Water coast
  [5.3, -1.8], [5.0, -1.1], [4.75, -0.4],
  // Land of Fire: east coast
  [4.5, 0.4], [4.35, 1.2], [4.55, 2.0], [4.3, 2.8], [3.95, 3.4],
  // south-east coast, facing the Land of Waves
  [3.75, 4.0], [3.4, 4.6], [2.8, 5.1], [2.0, 5.45], [1.1, 5.7], [0.2, 5.6], [-0.6, 5.85], [-1.4, 6.05],
  // delta of the Land of Rivers
  [-2.1, 6.5], [-2.7, 6.45], [-3.3, 6.75],
  // Land of Wind: southern coast
  [-4.2, 6.9], [-5.2, 7.2], [-6.3, 7.15], [-7.4, 7.45], [-8.6, 7.25], [-9.6, 7.6], [-12.5, 7.8],
];

export const ISLANDS: { id: string; points: Pt[] }[] = [
  // Land of Water — the main island and its archipelago
  { id: 'water-main', points: [[6.6, 1.6], [7.2, 1.2], [8.0, 1.25], [8.6, 1.7], [8.55, 2.5], [8.0, 2.95], [7.2, 2.9], [6.75, 2.45]] },
  { id: 'water-north', points: [[8.8, 0.3], [9.4, 0.15], [9.7, 0.6], [9.3, 1.0], [8.9, 0.85]] },
  { id: 'water-south-east', points: [[8.6, 3.3], [9.3, 3.2], [9.55, 3.75], [9.1, 4.2], [8.6, 3.9]] },
  { id: 'water-south', points: [[6.7, 3.6], [7.2, 3.5], [7.35, 3.95], [6.9, 4.15]] },
  { id: 'water-east', points: [[9.8, 2.2], [10.2, 2.3], [10.1, 2.7], [9.8, 2.6]] },
  { id: 'water-west', points: [[6.1, 0.7], [6.45, 0.6], [6.5, 0.95], [6.2, 1.05]] },
  // The island of the Land of Waves (formerly the Land of Whirlpools)
  { id: 'waves', points: [[4.55, 3.75], [5.15, 3.6], [5.45, 4.0], [5.3, 4.7], [4.95, 5.1], [4.5, 4.95], [4.4, 4.35]] },
  // The Island Turtle, drawn where Kumogakure hid it
  { id: 'island-turtle', points: [[9.35, -3.55], [9.75, -3.6], [9.85, -3.25], [9.5, -3.1], [9.3, -3.3]] },
];

/** Lakes, as coarse polygons. */
export const LAKES: { id: string; points: Pt[] }[] = [
  // The lake beside Amegakure
  { id: 'ame-lake', points: [[-3.75, 1.3], [-3.45, 1.1], [-3.1, 1.2], [-3.05, 1.5], [-3.4, 1.65], [-3.7, 1.55]] },
];

/** Mountain ranges: ridge line, height 0–1, half-width (map units). */
export const RANGES: { id: string; ridge: Pt[]; height: number; width: number }[] = [
  { id: 'earth-north', ridge: [[-9.5, -7.0], [-7.8, -6.3], [-6.0, -6.6], [-4.2, -6.0], [-2.8, -6.4]], height: 0.9, width: 0.7 },
  // The border ranges whose winds carry the Land of Earth's "rock rain"
  { id: 'earth-border', ridge: [[-8.2, -1.6], [-6.6, -1.2], [-5.0, -1.7], [-3.8, -2.4]], height: 0.7, width: 0.45 },
  { id: 'earth-spires', ridge: [[-6.8, -4.6], [-5.4, -3.9], [-4.2, -4.4]], height: 0.62, width: 0.35 },
  { id: 'earth-west', ridge: [[-10.2, -4.5], [-8.8, -3.2], [-9.2, -1.8]], height: 0.6, width: 0.5 },
  // Land of Iron: the three mountains
  { id: 'iron-wolf-1', ridge: [[-0.6, -6.3], [-0.3, -6.0]], height: 1.0, width: 0.38 },
  { id: 'iron-wolf-2', ridge: [[0.8, -6.25], [1.0, -5.9]], height: 0.95, width: 0.36 },
  { id: 'iron-wolf-3', ridge: [[0.1, -5.05], [0.4, -4.8]], height: 0.85, width: 0.34 },
  { id: 'lightning-spine', ridge: [[3.4, -8.2], [4.3, -6.6], [5.0, -5.6], [6.4, -5.1], [7.8, -5.5], [8.5, -6.6]], height: 1.0, width: 0.6 },
  { id: 'lightning-south', ridge: [[4.1, -4.0], [5.2, -3.6], [6.2, -3.9]], height: 0.5, width: 0.3 },
  { id: 'lightning-west', ridge: [[1.8, -7.6], [2.6, -6.4], [2.9, -5.0]], height: 0.7, width: 0.4 },
  { id: 'taki-heights', ridge: [[-2.8, -3.6], [-2.0, -3.1], [-1.3, -3.4]], height: 0.5, width: 0.35 },
  { id: 'sound-hills', ridge: [[0.6, -3.8], [1.6, -3.5], [2.8, -3.7]], height: 0.35, width: 0.4 },
  { id: 'hot-water-volcanic', ridge: [[3.3, -2.6], [4.1, -2.3], [4.7, -1.5]], height: 0.45, width: 0.3 },
  { id: 'fire-north-hills', ridge: [[0.2, -1.3], [1.0, -1.0]], height: 0.24, width: 0.3 },
  { id: 'fire-north-east-hills', ridge: [[1.5, -1.0], [2.4, -1.4]], height: 0.26, width: 0.3 },
  { id: 'fire-south-west-hills', ridge: [[-1.6, 2.6], [-0.8, 3.3]], height: 0.18, width: 0.4 },
  // Rock formations of the desert; Sunagakure sits inside a ring of cliffs
  { id: 'wind-mesas-north', ridge: [[-7.8, 2.0], [-6.8, 1.6]], height: 0.3, width: 0.25 },
  { id: 'wind-mesas-south', ridge: [[-4.4, 5.6], [-3.6, 5.2]], height: 0.24, width: 0.25 },
  { id: 'suna-cliffs', ridge: ring({ x: -5.4, y: 3.8 }, 0.32, 14), height: 0.42, width: 0.11 },
];

/** Rivers, source → mouth. Width class 1 (stream) – 3 (great river). */
export const RIVERS: { id: string; course: Pt[]; width: 1 | 2 | 3 }[] = [
  // Through the Valley of the End and across the Land of Fire to the south-east coast
  { id: 'valley-river', course: [[1.7, -3.3], [1.4, -2.4], [1.2, -1.5], [1.55, -0.7], [1.4, 0.2], [1.85, 1.2], [2.5, 2.1], [2.95, 3.0], [3.25, 3.8], [3.7, 4.35]], width: 3 },
  { id: 'sound-stream', course: [[0.4, -3.2], [0.8, -2.3], [1.2, -1.5]], width: 1 },
  { id: 'leaf-river', course: [[-0.7, -0.9], [-0.2, 0.0], [0.15, 0.9], [0.2, 1.6], [-0.2, 2.6], [0.1, 3.6], [0.35, 4.6], [0.45, 6.0]], width: 2 },
  { id: 'taki-river', course: [[-2.3, -3.3], [-1.85, -2.6], [-1.55, -1.7], [-1.0, -1.0], [-0.7, -0.9]], width: 2 },
  { id: 'rivers-west', course: [[-3.9, 1.65], [-3.3, 2.6], [-2.9, 3.6], [-2.75, 4.8], [-2.5, 5.8], [-2.4, 6.8]], width: 3 },
  { id: 'rivers-east', course: [[-1.6, 1.9], [-2.1, 2.9], [-2.5, 4.0], [-2.75, 4.8]], width: 2 },
  { id: 'ame-river', course: [[-4.6, -0.4], [-3.9, 0.4], [-3.45, 1.15]], width: 1 },
  { id: 'lightning-river', course: [[5.0, -6.5], [5.6, -5.4], [6.3, -4.5], [6.6, -3.2]], width: 2 },
  { id: 'lightning-west-river', course: [[3.6, -6.0], [4.0, -4.8], [4.7, -3.9], [5.65, -2.7]], width: 2 },
  { id: 'earth-river', course: [[-7.2, -5.4], [-6.6, -3.6], [-6.9, -2.2], [-7.2, -0.8], [-7.0, 0.6]], width: 2 },
  { id: 'hot-water-stream', course: [[4.3, -1.4], [4.95, -0.75]], width: 1 },
];

/** The Great Naruto Bridge, from the island to the mainland. */
export const BRIDGES: { id: string; from: Pt; to: Pt }[] = [
  { id: 'great-naruto-bridge', from: [4.42, 4.46], to: [3.58, 4.27] },
];

/** Regional seeds for colour and boundaries come from places.ts; terrains not owned by a place: */
export const OPEN_TERRAIN: Terrain = 'plains';

/** Points on a circle — used for ring-shaped features such as Suna's cliffs. */
function ring(c: MapPoint, r: number, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([c.x + Math.cos(a) * r, c.y + Math.sin(a) * r]);
  }
  return out;
}
