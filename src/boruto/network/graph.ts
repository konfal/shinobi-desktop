import { linksAmong, type Link } from '../../features/relationships/focus.ts';
import { boundsOf, layoutEgo, type Bounds, type Footprint } from '../../features/relationships/layout.ts';
import type { BorutoEntry } from '../content/schema.ts';
import type { BorutoProgress } from '../content/spoilers.ts';
import { BOND_CATEGORY, bondsOf, hiddenBonds, type Bond, type BondCategory } from './bonds.ts';

/**
 * The Boruto Character Network's graph: a one-hop network around one person
 * (or group), laid out by the same collision-free engine as the Naruto
 * network (features/relationships/layout.ts) so no two node boxes overlap and
 * the same graph always lands in the same place. Bonds among the people on
 * screen are revealed when one of them is selected (features/relationships
 * focus.ts), exactly as in Naruto. What differs is the data (Boruto's own
 * catalogue, with directed bonds) and the presentation.
 */

export interface NetNode {
  entry: BorutoEntry;
  /** Disc centre, relative to the centre node's disc centre. */
  x: number;
  y: number;
  /** The bond joining this node to the centre. */
  bond?: Bond;
  group: boolean;
}

export interface NetGraph {
  center: NetNode;
  nodes: NetNode[];
  /** Connected entries not drawn (above the cap). */
  omitted: number;
  /** Bond categories around the centre with their counts — drives the filter chips. */
  categories: { category: BondCategory; count: number }[];
  /** Bonds among drawn people other than the centre, keyed by entry id. */
  links: (Link<string> & { bond: Bond })[];
  hidden: number;
  dense: boolean;
  node: Footprint;
  centerBox: Footprint;
  bounds: Bounds;
}

export const MAX_NODES = 28;
export const DENSE_ABOVE = 12;

export const GEOMETRY = {
  node: 56,
  center: 84,
  labelWidth: 98,
  denseLabelWidth: 86,
  labelLine: 14,
  labelGap: 6,
  gap: 8,
  margin: 18,
} as const;

export function footprints(dense: boolean): { node: Footprint; centerBox: Footprint } {
  const g = GEOMETRY;
  return {
    node: { w: dense ? g.denseLabelWidth : g.labelWidth, h: g.node + g.labelGap + g.labelLine * (dense ? 1 : 2) + 1, disc: g.node },
    centerBox: { w: g.labelWidth + 12, h: g.center + g.labelGap + g.labelLine * 2 + 1, disc: g.center },
  };
}

export function networkGraph(center: BorutoEntry, p: BorutoProgress, opts: { aspect: number; only?: BondCategory }): NetGraph {
  const all = bondsOf(center, p);
  const counts = new Map<BondCategory, number>();
  for (const { bond } of all) counts.set(BOND_CATEGORY[bond.kind], (counts.get(BOND_CATEGORY[bond.kind]) ?? 0) + 1);
  const categories = [...counts].map(([category, count]) => ({ category, count }));

  const pool = opts.only ? all.filter((b) => BOND_CATEGORY[b.bond.kind] === opts.only) : all;
  const shown = pool.slice(0, MAX_NODES);
  const dense = shown.length > DENSE_ABOVE;
  const { node, centerBox } = footprints(dense);
  const points = layoutEgo(shown.length, { node, center: centerBox, gap: GEOMETRY.gap, aspect: opts.aspect });
  const nodes: NetNode[] = shown.map(({ entry, bond }, i) => ({ entry, bond, group: entry.kind !== 'character', x: points[i]!.x, y: points[i]!.y }));

  // Secondary bonds among everyone drawn (spoiler-filtered by bondsOf), revealed on selection.
  const ids = nodes.map((n) => n.entry.id);
  const byPair = new Map<string, Bond>();
  const links = linksAmong(ids, (id) => {
    const e = nodes.find((n) => n.entry.id === id)!.entry;
    return bondsOf(e, p).filter((b) => b.entry.id !== center.id).map((b) => {
      byPair.set(id < b.entry.id ? `${id}|${b.entry.id}` : `${b.entry.id}|${id}`, b.bond);
      return { id: b.entry.id, type: b.bond.kind as string };
    });
  }).map((l) => ({ ...l, bond: byPair.get(l.a < l.b ? `${l.a}|${l.b}` : `${l.b}|${l.a}`)! }));

  return {
    center: { entry: center, x: 0, y: 0, group: center.kind !== 'character' },
    nodes,
    omitted: pool.length - shown.length,
    categories,
    links,
    hidden: hiddenBonds(center, p),
    dense,
    node,
    centerBox,
    bounds: boundsOf(points, { node, center: centerBox }, GEOMETRY.margin),
  };
}

/**
 * Where a line between two disc centres should start and end so it touches
 * each disc's rim rather than its centre (arrowheads then sit on the rim).
 */
export function rimSegment(a: { x: number; y: number }, ra: number, b: { x: number; y: number }, rb: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  return { x1: a.x + ux * ra, y1: a.y + uy * ra, x2: b.x - ux * rb, y2: b.y - uy * rb, ux, uy, length: Math.max(0, d - ra - rb) };
}
