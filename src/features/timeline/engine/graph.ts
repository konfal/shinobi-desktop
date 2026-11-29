/**
 * Focused historical graph. Starts from one event, era or entity and grows
 * only when the reader asks — the whole knowledge graph is never built for
 * display. Every hop is spoiler-filtered: a node appears only if the
 * reader may know it exists, and an edge only if the fact behind it is
 * revealed.
 */
import { content } from '../../../database/contentStore.ts';
import { isFactRevealed, reveal } from '../../spoilers/spoilers.ts';
import { historyIndex, historyOf, LINK, ROLE, visibleEntity } from './history.ts';
import type { AnyEntityLike, EntityRef, ReaderProgress } from './types.ts';

export type EdgeKind = 'participant' | 'place' | 'causal' | 'sequence' | 'related' | 'era' | 'membership';

export const EDGE: Record<EdgeKind, { label: string }> = {
  participant: { label: 'People & groups' },
  place: { label: 'Places' },
  causal: { label: 'Causes & effects' },
  sequence: { label: 'Order & context' },
  related: { label: 'Related events' },
  era: { label: 'Eras' },
  membership: { label: 'Clans & villages' },
};

export interface GraphEdge {
  from: string;
  to: string;
  kind: EdgeKind;
  /** Short label read from `from`'s side, e.g. "Leader", "Caused". */
  label: string;
  explanation?: string;
}

export interface Neighbour {
  ref: EntityRef;
  entity: AnyEntityLike;
  edge: GraphEdge;
}

export const refKey = (r: EntityRef) => `${r.kind}:${r.id}`;

function edgeKindForLink(type: string): EdgeKind {
  if (type === 'caused' || type === 'triggered' || type === 'contributed-to') return 'causal';
  if (type === 'preceded' || type === 'during') return 'sequence';
  return 'related';
}

/** The revealed neighbours of one node. */
export function neighbours(ref: EntityRef, progress: ReaderProgress): Neighbour[] {
  const idx = historyIndex();
  const me = refKey(ref);
  const out: Neighbour[] = [];
  const add = (r: EntityRef, kind: EdgeKind, label: string, explanation?: string, reverse = false) => {
    const entity = visibleEntity(r, progress);
    if (!entity || refKey(r) === me || out.some((n) => refKey(n.ref) === refKey(r))) return;
    out.push({ ref: r, entity, edge: reverse ? { from: refKey(r), to: me, kind, label, explanation } : { from: me, to: refKey(r), kind, label, explanation } });
  };

  if (ref.kind === 'event') {
    const e = idx.eventById.get(ref.id);
    if (!e || !isFactRevealed(e, progress)) return [];
    for (const l of e.history?.links ?? []) {
      if (isFactRevealed(l, progress)) add({ kind: 'event', id: l.value.target }, edgeKindForLink(l.value.type), LINK[l.value.type].out, l.value.explanation);
    }
    for (const { source, link } of idx.incoming.get(ref.id) ?? []) {
      if (isFactRevealed(link, progress)) add({ kind: 'event', id: source.id }, edgeKindForLink(link.value.type), LINK[link.value.type].out, link.value.explanation, true);
    }
    for (const p of reveal(e.history?.participants ?? [], progress)) add(p.ref, 'participant', ROLE[p.role], p.note);
    for (const r of reveal(e.related, progress)) {
      if (r.kind === 'location' || r.kind === 'village') add(r, 'place', 'Where it happened');
      else if (r.kind !== 'event') add(r, 'participant', 'Involved');
    }
    if (e.era) add({ kind: 'era', id: e.era }, 'era', 'Era');
    return out;
  }

  if (ref.kind === 'era') {
    const era = idx.eraById.get(ref.id);
    if (!era || !isFactRevealed(era, progress)) return [];
    for (const e of idx.events) if (e.era === ref.id) add({ kind: 'event', id: e.id }, 'era', 'In this era', undefined, true);
    const i = idx.eras.findIndex((x) => x.id === ref.id);
    const prev = idx.eras.slice(0, i).reverse().find((x) => isFactRevealed(x, progress));
    const next = idx.eras.slice(i + 1).find((x) => isFactRevealed(x, progress));
    if (prev) add({ kind: 'era', id: prev.id }, 'sequence', 'Came after', undefined, true);
    if (next) add({ kind: 'era', id: next.id }, 'sequence', 'Came before');
    return out;
  }

  // Characters, clans, villages, organisations, locations.
  for (const h of historyOf(ref, progress)) {
    add({ kind: 'event', id: h.event.id }, 'participant', h.role ? ROLE[h.role] : 'Involved', h.note, true);
  }
  if (ref.kind === 'character') {
    const c = content().characters.get(ref.id);
    if (c?.clan && isFactRevealed(c.clan, progress)) add({ kind: 'clan', id: c.clan.value }, 'membership', 'Clan');
    if (c?.village && isFactRevealed(c.village, progress)) add({ kind: 'village', id: c.village.value }, 'membership', 'Village');
  }
  return out;
}

export interface FocusedGraph {
  nodes: Map<string, { ref: EntityRef; entity: AnyEntityLike; depth: number; parent?: string; more: number }>;
  edges: GraphEdge[];
}

/** Per expansion, how many neighbours are shown before "more". Keeps the drawing readable. */
export const BRANCH = 9;

/**
 * Builds the visible graph: the focus, its neighbours, and the neighbours
 * of every node the reader expanded. `hidden` edge kinds are filtered out.
 */
export function focusedGraph(focus: EntityRef, expanded: readonly string[], hidden: readonly EdgeKind[], progress: ReaderProgress, showAll: readonly string[] = []): FocusedGraph | undefined {
  const root = visibleEntity(focus, progress);
  if (!root) return undefined;
  const nodes: FocusedGraph['nodes'] = new Map([[refKey(focus), { ref: focus, entity: root, depth: 0, more: 0 }]]);
  const edges: GraphEdge[] = [];
  const queue = [refKey(focus)];
  while (queue.length) {
    const k = queue.shift()!;
    const node = nodes.get(k)!;
    if (node.depth > 0 && !expanded.includes(k)) continue;
    const ns = neighbours(node.ref, progress).filter((n) => !hidden.includes(n.edge.kind));
    const limit = showAll.includes(k) ? ns.length : BRANCH;
    let added = 0;
    for (const n of ns) {
      const nk = refKey(n.ref);
      if (!edges.some((e) => (e.from === n.edge.from && e.to === n.edge.to) || (e.from === n.edge.to && e.to === n.edge.from))) {
        if (!nodes.has(nk) && added >= limit) continue;
        edges.push(n.edge);
      }
      if (!nodes.has(nk)) {
        nodes.set(nk, { ref: n.ref, entity: n.entity, depth: node.depth + 1, parent: k, more: 0 });
        queue.push(nk);
        added++;
      }
    }
    node.more = Math.max(0, ns.filter((n) => !nodes.has(refKey(n.ref)) || nodes.get(refKey(n.ref))!.parent === k).length - limit);
  }
  return { nodes, edges };
}

/**
 * Shortest historical path between two nodes (breadth-first over revealed
 * neighbours). Bounded so it stays cheap on large archives.
 */
export function historicalPath(from: EntityRef, to: EntityRef, progress: ReaderProgress, maxDepth = 5): GraphEdge[] | undefined {
  const start = refKey(from);
  const goal = refKey(to);
  if (start === goal) return [];
  const prev = new Map<string, { node: string; edge: GraphEdge }>();
  const refs = new Map<string, EntityRef>([[start, from]]);
  let frontier = [start];
  for (let d = 0; d < maxDepth && frontier.length; d++) {
    const next: string[] = [];
    for (const k of frontier) {
      for (const n of neighbours(refs.get(k)!, progress)) {
        const nk = refKey(n.ref);
        if (nk === start || prev.has(nk)) continue;
        prev.set(nk, { node: k, edge: n.edge });
        refs.set(nk, n.ref);
        if (nk === goal) {
          const path: GraphEdge[] = [];
          let cur = goal;
          while (cur !== start) { const p = prev.get(cur)!; path.unshift(p.edge); cur = p.node; }
          return path;
        }
        next.push(nk);
      }
    }
    frontier = next;
  }
  return undefined;
}
