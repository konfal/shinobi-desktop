import type { AtlasCategory, AtlasPlace, MapPoint } from './types.ts';
import { compareText } from '../../utils/compare.ts';

/**
 * What the map shows at a zoom level: which markers, which clusters, which
 * labels. Depends only on the scale (never on panning — a pan moves
 * everything equally), so it is recomputed when the zoom changes by a step,
 * not every frame. Pure — unit-tested.
 */

/** Minimum zoom at which a category appears. */
export const MIN_ZOOM: Record<AtlasCategory, number> = {
  'great-nation': 1,
  nation: 1,
  'major-village': 1,
  village: 1,
  historical: 2.2,
  landmark: 2.2,
  special: 2,
  settlement: 3,
};
/** Places inside a village appear only when the village is large on screen. */
export const SUB_PLACE_ZOOM = 6.5;

/** Higher draws first and wins label space. */
const PRIORITY: Record<AtlasCategory, number> = {
  'major-village': 100, 'great-nation': 90, nation: 70, village: 60, special: 45, landmark: 40, historical: 35, settlement: 20,
};

/** Marker diameters (points) and the touch radius around them. */
export const MARKER_SIZE: Record<AtlasCategory, number> = {
  'major-village': 18, village: 12, settlement: 9, landmark: 12, special: 12, historical: 11, 'great-nation': 0, nation: 0,
};
export const TOUCH_RADIUS = 22;

/** Distance (points) under which markers of the same group merge. */
export const CLUSTER_DISTANCE = 26;

export interface MarkerItem {
  kind: 'place';
  id: string;
  at: MapPoint;
  category: AtlasCategory;
  label: boolean;
}
export interface ClusterItem {
  kind: 'cluster';
  id: string;
  at: MapPoint;
  members: string[];
}
export interface AreaLabel {
  id: string;
  text: string;
  at: MapPoint;
  tier: 'great' | 'nation' | 'territory' | 'terrain';
  visible: boolean;
}
export interface Layout {
  zoom: number;
  markers: MarkerItem[];
  clusters: ClusterItem[];
  areas: AreaLabel[];
}

export interface LayoutInput {
  places: AtlasPlace[];
  /** Points per map unit. */
  scale: number;
  zoom: number;
  selectedId?: string | null;
  /** Categories switched off by the filters (selected place always shows). */
  hidden?: Set<AtlasCategory>;
  /** Only this nation's places (a nation filter), if set. */
  nation?: string | null;
  territories?: { id: string; label: string; labelAt: MapPoint }[];
  terrain?: { id: string; label: string; at: MapPoint; minZoom: number }[];
}

const isArea = (c: AtlasCategory) => c === 'great-nation' || c === 'nation';

/** Rough text width for collision (points). Errs wide so labels never touch. */
export function textWidth(text: string, size: number, tracking = 0): number {
  return text.length * (size * 0.58 + tracking) + 6;
}

interface Box { x0: number; y0: number; x1: number; y1: number }
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export function computeLayout(input: LayoutInput): Layout {
  const { scale, zoom, selectedId } = input;
  const hidden = input.hidden ?? new Set<AtlasCategory>();
  const P = (p: MapPoint) => ({ x: p.x * scale, y: p.y * scale });

  const drawable = input.places.filter((p) => p.at && p.state !== 'not-yet');
  const candidates = drawable.filter((p) => {
    if (isArea(p.category)) return false;
    if (p.spec.id === selectedId) return true;
    if (hidden.has(p.category)) return false;
    if (input.nation && p.nationId !== input.nation && p.spec.id !== input.nation) return false;
    if (p.parentId) return zoom >= SUB_PLACE_ZOOM;
    return zoom >= MIN_ZOOM[p.category];
  }).sort((a, b) => (b.spec.id === selectedId ? 1 : 0) - (a.spec.id === selectedId ? 1 : 0) || PRIORITY[b.category] - PRIORITY[a.category] || compareText(a.name, b.name));

  // Clustering: greedy by priority, only within the same country (or the same
  // parent village). Great villages and the selection always stand alone.
  const groups: { lead: AtlasPlace; members: AtlasPlace[]; key: string }[] = [];
  for (const p of candidates) {
    const key = p.parentId ?? p.nationId ?? `solo:${p.spec.id}`;
    const solo = p.category === 'major-village' || p.spec.id === selectedId || key.startsWith('solo:');
    const sp = P(p.at!);
    const g = solo ? undefined : groups.find((x) => x.key === key && x.lead.category !== 'major-village' && x.lead.spec.id !== selectedId
      && Math.hypot(P(x.lead.at!).x - sp.x, P(x.lead.at!).y - sp.y) < CLUSTER_DISTANCE);
    if (g) g.members.push(p);
    else groups.push({ lead: p, members: [p], key });
  }

  const markers: MarkerItem[] = [];
  const clusters: ClusterItem[] = [];
  for (const g of groups) {
    if (g.members.length === 1) {
      markers.push({ kind: 'place', id: g.lead.spec.id, at: g.lead.at!, category: g.lead.category, label: false });
    } else {
      const at = {
        x: g.members.reduce((s, m) => s + m.at!.x, 0) / g.members.length,
        y: g.members.reduce((s, m) => s + m.at!.y, 0) / g.members.length,
      };
      clusters.push({ kind: 'cluster', id: `cluster:${g.members.map((m) => m.spec.id).sort().join('+')}`, at, members: g.members.map((m) => m.spec.id) });
    }
  }

  // Obstacles: every marker and cluster disc.
  const taken: Box[] = [];
  for (const m of markers) {
    const c = P(m.at);
    const r = MARKER_SIZE[m.category] / 2 + 2;
    taken.push({ x0: c.x - r, y0: c.y - r, x1: c.x + r, y1: c.y + r });
  }
  for (const c of clusters) {
    const p = P(c.at);
    taken.push({ x0: p.x - 13, y0: p.y - 13, x1: p.x + 13, y1: p.y + 13 });
  }

  // Area labels (countries, unnamed countries, named terrain) — large, centred.
  const areas: AreaLabel[] = [];
  const areaCandidates: Omit<AreaLabel, 'visible'>[] = [
    ...drawable.filter((p) => isArea(p.category) && (!input.nation || p.spec.id === input.nation)).map((p) => ({
      id: p.spec.id, text: p.name, at: p.spec.labelAt ?? p.at!, tier: p.category === 'great-nation' ? 'great' as const : 'nation' as const,
    })),
    ...(input.territories ?? []).map((t) => ({ id: t.id, text: t.label, at: t.labelAt, tier: 'territory' as const })),
    ...(input.terrain ?? []).filter((t) => zoom >= t.minZoom).map((t) => ({ id: t.id, text: t.label, at: t.at, tier: 'terrain' as const })),
  ];
  const AREA_MIN = { great: 1, nation: 1.45, territory: 2.4, terrain: 2.2 };
  const AREA_MAX = { great: 7.5, nation: 9, territory: 9, terrain: 12 };
  const AREA_SIZE = { great: 11, nation: 9.5, territory: 9, terrain: 9.5 };
  const areaOrder = { great: 0, nation: 1, territory: 2, terrain: 3 };
  for (const a of areaCandidates.sort((x, y) => areaOrder[x.tier] - areaOrder[y.tier])) {
    let visible = zoom >= AREA_MIN[a.tier] && zoom <= AREA_MAX[a.tier];
    if (visible) {
      const c = P(a.at);
      const w = textWidth(a.text.toUpperCase(), AREA_SIZE[a.tier], a.tier === 'great' ? 2.6 : 1.8);
      const box = { x0: c.x - w / 2, y0: c.y - 9, x1: c.x + w / 2, y1: c.y + 9 };
      // Countries yield to the selection and to great villages, not to small markers.
      const blocking = taken.filter((_, i) => i < markers.length && (markers[i].category === 'major-village' || markers[i].id === selectedId));
      if (blocking.some((b) => overlaps(b, box)) || areas.some((o) => o.visible && overlaps(o as unknown as Box, box))) visible = false;
      if (visible) Object.assign(a, box);
    }
    areas.push({ ...a, visible });
  }
  const areaBoxes = areas.filter((a) => a.visible).map((a) => a as unknown as Box);

  // Place labels: to the right of the marker; selection and great villages first.
  const labelBoxes: Box[] = [];
  for (const m of markers) {
    const place = candidates.find((p) => p.spec.id === m.id)!;
    const always = m.category === 'major-village' || m.id === selectedId;
    const minLabelZoom = m.category === 'village' ? 1.7 : m.category === 'major-village' ? 1 : MIN_ZOOM[m.category] + 0.8;
    if (!always && zoom < (place.parentId ? SUB_PLACE_ZOOM + 0.5 : minLabelZoom)) continue;
    const c = P(m.at);
    const size = m.category === 'major-village' ? 13 : 11.5;
    const w = textWidth(place.name, size);
    const r = MARKER_SIZE[m.category] / 2;
    const box = { x0: c.x + r + 4, y0: c.y - 9, x1: c.x + r + 4 + w, y1: c.y + 9 };
    const own = taken[markers.indexOf(m)];
    const hit = taken.some((t) => t !== own && overlaps(t, box)) || labelBoxes.some((b) => overlaps(b, box)) || (!always && areaBoxes.some((b) => overlaps(b, box)));
    if (always || !hit) {
      m.label = true;
      labelBoxes.push(box);
    }
  }

  return { zoom, markers, clusters, areas: areas.map(({ id, text, at, tier, visible }) => ({ id, text, at, tier, visible })) };
}

/** Bounds of a set of map points, for "zoom to fit". */
export function boundsOf(points: MapPoint[], pad = 0.3) {
  return {
    minX: Math.min(...points.map((p) => p.x)) - pad,
    minY: Math.min(...points.map((p) => p.y)) - pad,
    maxX: Math.max(...points.map((p) => p.x)) + pad,
    maxY: Math.max(...points.map((p) => p.y)) + pad,
  };
}

export type HitTarget = { kind: 'place'; id: string } | { kind: 'cluster'; members: string[]; at: MapPoint } | { kind: 'area'; id: string };

/**
 * What a tap at screen (x, y) selects: the nearest marker or cluster within
 * its touch radius, else a country label under the finger. `view` maps map
 * units to screen points (screen = map × s + t).
 */
export function hitTest(layout: Layout, view: { s: number; tx: number; ty: number }, x: number, y: number): HitTarget | undefined {
  let best: HitTarget | undefined;
  let bestD = Infinity;
  const consider = (at: MapPoint, radius: number, target: HitTarget, bias = 0) => {
    const d = Math.hypot(at.x * view.s + view.tx - x, at.y * view.s + view.ty - y);
    if (d <= radius && d - bias < bestD) { bestD = d - bias; best = target; }
  };
  for (const m of layout.markers) consider(m.at, Math.max(TOUCH_RADIUS, MARKER_SIZE[m.category] / 2 + 10), { kind: 'place', id: m.id }, m.category === 'major-village' ? 4 : 0);
  for (const c of layout.clusters) consider(c.at, TOUCH_RADIUS + 2, { kind: 'cluster', members: c.members, at: c.at });
  if (best) return best;
  for (const a of layout.areas) {
    if (!a.visible || a.tier === 'terrain' || a.tier === 'territory') continue;
    const cx = a.at.x * view.s + view.tx;
    const cy = a.at.y * view.s + view.ty;
    const w = textWidth(a.text.toUpperCase(), a.tier === 'great' ? 11 : 9.5, a.tier === 'great' ? 2.6 : 1.8);
    if (Math.abs(x - cx) <= w / 2 + 6 && Math.abs(y - cy) <= 16) return { kind: 'area', id: a.id };
  }
  return undefined;
}
