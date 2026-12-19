/** Version 2 adds an optional field to existing records. No synthetic legacy events. */
export type Entry = { id: string; kind: string; title: string; body: string; refs: string[]; cost?: number };
export type Theory = {
  id: string;
  idea: string;
  prediction: string;
  support: string[];
  against: string[];
  question: string;
  atDiscovery: string[];
};
export type Desk = {
  attempt: string;
  version: 2;
  trail: Entry[];
  pins: string[];
  notes: Record<string, string>;
  edit?: Theory;
  theories: Theory[];
  compare: string[];
  relation?: string;
  route?: string;
};
export function desk(id: string, started: number): Desk {
  return { attempt: id + '@' + started, version: 2, trail: [], pins: [], notes: {}, theories: [], compare: [] };
}
export const toggle = (items: string[], id: string) => (items.includes(id) ? items.filter((x) => x !== id) : [...items, id]);
export function log(d: Desk, kind: string, title: string, body: string, refs: string[] = [], cost?: number): Desk {
  const prev = d.trail[0];
  if (prev && prev.kind === kind && prev.title === title && prev.body === body && prev.refs.join() === refs.join() && !cost)
    return d;
  const id = d.attempt + '/' + ((Number(prev?.id.split('/').pop()) || 0) + 1);
  return { ...d, trail: [{ id, kind, title, body, refs, cost }, ...d.trail] };
}
export function revise(d: Desk, t: Theory, held: string[]) {
  const before = d.theories.find((x) => x.id === t.id);
  const next = {
    ...t,
    atDiscovery: before && before.prediction === t.prediction && before.idea === t.idea ? before.atDiscovery : [...held],
    support: [...new Set(t.support)].filter((x) => held.includes(x)),
    against: [...new Set(t.against)].filter((x) => held.includes(x) && !t.support.includes(x)),
  };
  return log(
    { ...d, theories: [next, ...d.theories.filter((x) => x.id !== t.id)] },
    'Theory',
    next.idea,
    [next.prediction, next.question].filter(Boolean).join('\n'),
    [...next.support, ...next.against],
  );
}
