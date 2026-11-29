import { getVisibleEntity, membersOf, relationshipsFor, type AnyEntity } from '@/database/repository';
import type { Character, EntityRef, ReaderProgress, RelationshipType } from '@/database/types';
import { reveal } from '@/features/spoilers/spoilers';

import { linksAmong, type Link } from './focus';
import { boundsOf, layoutEgo, type Bounds, type Footprint } from './layout';
import { mergeBonds } from './mergeBonds';

export interface GraphNode {
  ref: EntityRef;
  entity: AnyEntity;
  /** Disc centre, relative to the centre node's disc centre. */
  x: number;
  y: number;
  /** Relationship of this node to the centre. */
  type?: RelationshipType;
  note?: string;
  group: boolean;
}

export interface Graph {
  center: GraphNode;
  nodes: GraphNode[];
  /** Connections not drawn to keep the graph legible (listed on the profile). */
  omitted: number;
  /** Every bond type around this character with its count, before filtering — drives the filter chips. */
  types: { type: RelationshipType; count: number }[];
  /** Bonds between the drawn nodes themselves, revealed when one of them is selected. */
  links: Link<RelationshipType>[];
  /** True when the graph is crowded enough to use compact, one-line labels. */
  dense: boolean;
  node: Footprint;
  centerBox: Footprint;
  bounds: Bounds;
}

/**
 * Most nodes drawn at once. The layout keeps any count collision-free; this
 * caps how far the opening view has to zoom out (≈0.65 on a phone at 30).
 * Filtering by bond type shows each type in full, up to the same cap.
 */
export const MAX_NODES = 30;
/** Above this many nodes, labels drop to one line so the boxes pack tighter. */
export const DENSE_ABOVE = 12;

/** On-screen geometry shared by the layout and the renderer, so hit areas and drawing agree. */
export const GEOMETRY = {
  node: 54,
  center: 78,
  labelWidth: 96,
  denseLabelWidth: 84,
  labelLine: 14,
  labelGap: 4,
  /** Clear space between any two node boxes (their touch areas). */
  gap: 6,
  margin: 12,
} as const;

export function footprints(dense: boolean): { node: Footprint; centerBox: Footprint } {
  const g = GEOMETRY;
  return {
    node: {
      w: dense ? g.denseLabelWidth : g.labelWidth,
      h: g.node + g.labelGap + g.labelLine * (dense ? 1 : 2) + 1,
      disc: g.node,
    },
    centerBox: { w: g.labelWidth, h: g.center + g.labelGap + g.labelLine * 2 + 1, disc: g.center },
  };
}

type Item = Omit<GraphNode, 'x' | 'y'>;

/**
 * One-hop ego network around a character: every relationship (whichever
 * side defined it) plus the clan, village and organisations they belong to,
 * closest bonds first.
 */
function egoItems(c: Character, progress: ReaderProgress): Item[] {
  const items: Item[] = [];
  const bonds: Item[] = [];
  for (const r of relationshipsFor(c.id, progress)) {
    const entity = getVisibleEntity(r.other, progress);
    if (entity) bonds.push({ ref: r.other, entity, type: r.type, note: r.note, group: false });
  }
  // Several visible bonds with the same person become one node (unique keys, no doubled entries).
  items.push(...mergeBonds(bonds));

  const groups = new Map<string, { ref: EntityRef; note: string }>();
  const clan = c.clan && reveal([c.clan], progress)[0];
  if (clan) groups.set(clan, { ref: { kind: 'clan', id: clan }, note: 'Clan' });
  for (const a of reveal(c.affiliations, progress)) {
    if (a.ref.kind === 'organization' && !groups.has(a.ref.id)) groups.set(a.ref.id, { ref: a.ref, note: a.role });
  }
  for (const { ref, note } of groups.values()) {
    const entity = getVisibleEntity(ref, progress);
    // Only include groups the character visibly belongs to (spoiler-safe).
    if (entity && membersOf(ref.id, progress).some((m) => m.character.id === c.id)) {
      items.push({ ref, entity, type: 'member', note, group: true });
    }
  }
  return items;
}

/** Closest bonds first, groups last; keeps up to three groups when the cap bites. */
function cap(items: Item[]): Item[] {
  if (items.length <= MAX_NODES) return items;
  const groups = items.filter((i) => i.group);
  const keepGroups = groups.slice(0, Math.min(3, groups.length));
  return [...items.filter((i) => !i.group).slice(0, MAX_NODES - keepGroups.length), ...keepGroups];
}

export function egoGraph(c: Character, progress: ReaderProgress, opts: { aspect: number; only?: RelationshipType }): Graph {
  const all = egoItems(c, progress);
  const counts = new Map<RelationshipType, number>();
  for (const it of all) if (it.type) counts.set(it.type, (counts.get(it.type) ?? 0) + 1);
  const types = [...counts].map(([type, count]) => ({ type, count }));

  const pool = opts.only ? all.filter((i) => i.type === opts.only) : all;
  const shown = cap(pool);
  const dense = shown.length > DENSE_ABOVE;
  const { node, centerBox } = footprints(dense);
  const points = layoutEgo(shown.length, { node, center: centerBox, gap: GEOMETRY.gap, aspect: opts.aspect });
  const nodes = shown.map((it, i) => ({ ...it, x: points[i]!.x, y: points[i]!.y }));

  // Bonds among the people on screen (spoiler-filtered by relationshipsFor), shown on selection.
  const people = nodes.filter((n) => n.ref.kind === 'character').map((n) => n.ref.id);
  const links = linksAmong(people, (id) => relationshipsFor(id, progress)
    .filter((r) => r.other.kind === 'character' && r.other.id !== c.id)
    .map((r) => ({ id: r.other.id, type: r.type })));

  return {
    center: { ref: { kind: 'character', id: c.id }, entity: c, x: 0, y: 0, group: false },
    nodes,
    omitted: pool.length - shown.length,
    types,
    links,
    dense,
    node,
    centerBox,
    bounds: boundsOf(points, { node, center: centerBox }, GEOMETRY.margin),
  };
}
