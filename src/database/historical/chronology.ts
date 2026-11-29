/**
 * Chronology engine for the Living Timeline.
 *
 * Naruto's history rarely gives dates. What the story does give is order:
 * "Indra and Asura fought after their father died", "the Uchiha massacre
 * came after the Nine-Tails attack". This module turns that evidence into
 * an order without inventing anything:
 *
 * - Evidence edges come from typed event links. `caused`, `triggered`,
 *   `contributed-to` and `preceded` all mean "A happened before B".
 *   `during` means A happened inside B's span: A cannot precede B's start,
 *   but nothing more is claimed. `related` asserts no order.
 * - Eras are editorial periods with an order. An event in an earlier era is
 *   shown earlier, but `relation()` reports that as a period-level
 *   placement, not as evidence.
 * - `chronology.order` only breaks ties between events the evidence leaves
 *   unordered. It is never treated as proof.
 *
 * Cycles ("A before B before A") and contradictions (evidence saying A is
 * before B while A sits in a later era, or a tie-break that disagrees with
 * evidence) are reported, never silently resolved.
 *
 * Pure and dependency-free so tests, scripts and the app share it.
 */

export type OrderingLink = 'caused' | 'triggered' | 'contributed-to' | 'preceded' | 'during' | 'related';

export interface ChronoEvent {
  id: string;
  /** Era id. */
  era?: string;
  /** Tie-break inside an era. */
  order: number;
  links: { target: string; type: OrderingLink }[];
}

export interface ChronoEra {
  id: string;
  order: number;
  parent?: string;
}

export type Relation = 'before' | 'after' | 'during' | 'contains' | 'same' | 'unknown';

/** Why we can say what `relation` says. */
export type RelationBasis = 'evidence' | 'period' | 'none';

export interface ChronoIssue {
  level: 'error' | 'warning';
  where: string;
  message: string;
}

export interface Chronology {
  /** Event ids, earliest first. */
  order: string[];
  /** Position of each event in `order`. */
  rank: Map<string, number>;
  relation(a: string, b: string): { relation: Relation; basis: RelationBasis };
  /** Events placed inside another event's span (`during` links), by container. */
  within: Map<string, string[]>;
  issues: ChronoIssue[];
}

const ORDERING = new Set<OrderingLink>(['caused', 'triggered', 'contributed-to', 'preceded']);

/** Top-level order of an era, following parents so sub-periods sort inside their parent. */
function eraKey(eras: Map<string, ChronoEra>, id: string | undefined): number[] {
  const path: number[] = [];
  const seen = new Set<string>();
  let cur = id ? eras.get(id) : undefined;
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    path.unshift(cur.order);
    cur = cur.parent ? eras.get(cur.parent) : undefined;
  }
  return path.length ? path : [Number.MAX_SAFE_INTEGER];
}

function compareKeys(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? -1;
    const y = b[i] ?? -1;
    if (x !== y) return x - y;
  }
  return 0;
}

export function buildChronology(events: readonly ChronoEvent[], eraList: readonly ChronoEra[]): Chronology {
  const issues: ChronoIssue[] = [];
  const eras = new Map(eraList.map((e) => [e.id, e]));
  const byId = new Map(events.map((e) => [e.id, e]));

  // Evidence graph: a → b means "a happened before b".
  const after = new Map<string, Set<string>>();
  const within = new Map<string, string[]>();
  const edge = (a: string, b: string) => {
    if (!after.has(a)) after.set(a, new Set());
    after.get(a)!.add(b);
  };
  for (const e of events) {
    for (const l of e.links) {
      if (!byId.has(l.target)) continue; // unresolved targets are reported by integrity checks
      if (l.target === e.id) {
        issues.push({ level: 'error', where: `event:${e.id}`, message: 'links to itself' });
        continue;
      }
      if (ORDERING.has(l.type)) edge(e.id, l.target);
      if (l.type === 'during') within.set(l.target, [...(within.get(l.target) ?? []), e.id]);
    }
  }

  // Cycle detection (iterative DFS, colours: 0 new, 1 on stack, 2 done).
  const colour = new Map<string, number>();
  const cycles: string[][] = [];
  for (const start of byId.keys()) {
    if (colour.get(start)) continue;
    const stack: { id: string; it: Iterator<string> }[] = [{ id: start, it: (after.get(start) ?? new Set()).values() }];
    colour.set(start, 1);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const next = top.it.next();
      if (next.done) {
        colour.set(top.id, 2);
        stack.pop();
        continue;
      }
      const n = next.value;
      const c = colour.get(n) ?? 0;
      if (c === 1) {
        const from = stack.findIndex((s) => s.id === n);
        cycles.push([...stack.slice(from).map((s) => s.id), n]);
      } else if (c === 0) {
        colour.set(n, 1);
        stack.push({ id: n, it: (after.get(n) ?? new Set()).values() });
      }
    }
  }
  for (const cyc of cycles) {
    issues.push({ level: 'error', where: `event:${cyc[0]}`, message: `chronology cycle: ${cyc.join(' → ')}. The evidence contradicts itself; fix the links rather than the order.` });
  }

  // Transitive reachability (events are few hundred at most; BFS per node is fine).
  const reach = new Map<string, Set<string>>();
  for (const id of byId.keys()) {
    const seen = new Set<string>();
    const queue = [...(after.get(id) ?? [])];
    while (queue.length) {
      const n = queue.shift()!;
      if (seen.has(n)) continue;
      seen.add(n);
      queue.push(...(after.get(n) ?? []));
    }
    reach.set(id, seen);
  }
  const provenBefore = (a: string, b: string) => reach.get(a)?.has(b) ?? false;

  // Contradictions between evidence and editorial placement.
  for (const [a, targets] of after) {
    for (const b of targets) {
      const ea = byId.get(a)!;
      const eb = byId.get(b)!;
      const cmp = compareKeys(eraKey(eras, ea.era), eraKey(eras, eb.era));
      if (cmp > 0) {
        issues.push({ level: 'error', where: `event:${a}`, message: `evidence places it before ${b}, but its era (${ea.era}) comes after ${b}'s era (${eb.era}).` });
      } else if (cmp === 0 && ea.order > eb.order) {
        issues.push({ level: 'warning', where: `event:${a}`, message: `evidence places it before ${b}, but its tie-break order (${ea.order}) is later than ${b}'s (${eb.order}). The evidence wins; update the order.` });
      }
    }
  }

  // Order: by era, then a topological order of the evidence inside the era,
  // tie-broken by `order`. Edges that would form cycles are ignored here
  // (they are already reported).
  const sorted = [...events].sort((x, y) => compareKeys(eraKey(eras, x.era), eraKey(eras, y.era)) || x.order - y.order);
  // Kahn's algorithm with the editorial sort as priority: O(n² ) in the worst
  // case, which is fine for the hundreds of events the archive will hold.
  const result: string[] = [];
  const indegree = new Map(sorted.map((e) => [e.id, 0]));
  for (const targets of after.values()) for (const b of targets) indegree.set(b, (indegree.get(b) ?? 0) + 1);
  const done = new Set<string>();
  while (result.length < sorted.length) {
    // The earliest-sorted event that nothing remaining must precede.
    let pick = sorted.find((e) => !done.has(e.id) && indegree.get(e.id) === 0);
    if (!pick) pick = sorted.find((e) => !done.has(e.id))!; // only reachable through a reported cycle
    done.add(pick.id);
    result.push(pick.id);
    for (const b of after.get(pick.id) ?? []) indegree.set(b, (indegree.get(b) ?? 1) - 1);
  }
  const rank = new Map(result.map((id, i) => [id, i]));

  const relation = (a: string, b: string): { relation: Relation; basis: RelationBasis } => {
    if (a === b) return { relation: 'same', basis: 'evidence' };
    if ((within.get(b) ?? []).includes(a)) return { relation: 'during', basis: 'evidence' };
    if ((within.get(a) ?? []).includes(b)) return { relation: 'contains', basis: 'evidence' };
    if (provenBefore(a, b)) return { relation: 'before', basis: 'evidence' };
    if (provenBefore(b, a)) return { relation: 'after', basis: 'evidence' };
    const ea = byId.get(a);
    const eb = byId.get(b);
    if (ea?.era && eb?.era && ea.era !== eb.era) {
      const cmp = compareKeys(eraKey(eras, ea.era), eraKey(eras, eb.era));
      if (cmp !== 0) return { relation: cmp < 0 ? 'before' : 'after', basis: 'period' };
    }
    return { relation: 'unknown', basis: 'none' };
  };

  return { order: result, rank, relation, within, issues };
}

/** Era cycle and parent checks (eras form a forest). */
export function checkEras(eraList: readonly ChronoEra[]): ChronoIssue[] {
  const issues: ChronoIssue[] = [];
  const eras = new Map(eraList.map((e) => [e.id, e]));
  for (const e of eraList) {
    if (e.parent && !eras.has(e.parent)) issues.push({ level: 'error', where: `era:${e.id}`, message: `unknown parent era ${e.parent}` });
    const seen = new Set<string>([e.id]);
    let p = e.parent ? eras.get(e.parent) : undefined;
    while (p) {
      if (seen.has(p.id)) {
        issues.push({ level: 'error', where: `era:${e.id}`, message: 'era parents form a cycle' });
        break;
      }
      seen.add(p.id);
      p = p.parent ? eras.get(p.parent) : undefined;
    }
  }
  const siblings = new Map<string, number[]>();
  for (const e of eraList) {
    const k = e.parent ?? '';
    siblings.set(k, [...(siblings.get(k) ?? []), e.order]);
  }
  for (const [k, orders] of siblings) {
    if (new Set(orders).size !== orders.length) issues.push({ level: 'error', where: k ? `era:${k}` : 'eras', message: 'two sibling eras share the same order' });
  }
  return issues;
}
