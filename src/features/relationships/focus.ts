/**
 * Selection emphasis for the network: which nodes stay prominent when one is
 * selected, which links between ring nodes to reveal, and the order nodes
 * are drawn in so the one the user picked is never hidden under another.
 * Pure and dependency-free for unit testing.
 */

export interface Link<T extends string = string> { a: string; b: string; type: T }

/**
 * Links among the nodes on screen, excluding the spokes to the centre.
 * `neighbours(id)` lists an entity's bonds; each pair is kept once, with the
 * type as seen from the first node that names it (the closer bond).
 */
export function linksAmong<T extends string>(ids: string[], neighbours: (id: string) => Iterable<{ id: string; type: T }>): Link<T>[] {
  const shown = new Set(ids);
  const seen = new Set<string>();
  const out: Link<T>[] = [];
  for (const a of ids) {
    for (const { id: b, type } of neighbours(a)) {
      if (b === a || !shown.has(b)) continue;
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ a, b, type });
    }
  }
  return out;
}

/**
 * With nothing selected everything is prominent. Selecting the centre keeps
 * everything prominent (every node is its direct connection). Selecting a
 * ring node keeps that node, the centre and the ring nodes it is linked to
 * prominent; the rest are dimmed, never hidden.
 */
export function emphasis<T extends string>(selected: string | null, centerId: string, ids: string[], links: Link<T>[]): { related: Set<string>; links: Link<T>[] } {
  if (!selected || selected === centerId) return { related: new Set([centerId, ...ids]), links: [] };
  const own = links.filter((l) => l.a === selected || l.b === selected);
  const related = new Set([selected, centerId, ...own.map((l) => (l.a === selected ? l.b : l.a))]);
  return { related, links: own };
}

/**
 * Paint order (later = on top): dimmed nodes, then prominent ones, then the
 * selected node last, so it is never covered and always receives the touch.
 * Stable within each layer.
 */
export function paintOrder(ids: string[], selected: string | null, related: Set<string>): string[] {
  const rank = (id: string) => (id === selected ? 2 : related.has(id) ? 1 : 0);
  return ids.map((id, i) => ({ id, i, r: rank(id) })).sort((x, y) => x.r - y.r || x.i - y.i).map((x) => x.id);
}
