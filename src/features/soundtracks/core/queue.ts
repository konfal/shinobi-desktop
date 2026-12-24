/**
 * What plays next. Pure: no audio, no clock, no storage, so every rule in
 * docs/soundtracks/PLAYBACK.md is tested in Node.
 *
 * A session belongs to one universe and has two layers:
 * - the context: the collection the listener started (an album, a mood, the
 *   whole catalogue). `order` is the sequence it plays in and `index` the
 *   last context track reached;
 * - `manual`: tracks the listener queued. They always play before the
 *   context continues, are never shuffled, and are used up as they play.
 */
export type Repeat = 'off' | 'all' | 'one';
export interface Context { id: string; label: string; trackIds: readonly string[] }
/** `key` tells two intentional copies of one track apart. */
export interface QueueItem { key: string; trackId: string }
export interface Current { trackId: string; from: 'context' | 'manual' }
interface Step { current: Current; index: number }

export interface QueueState {
  context: Context | null;
  order: readonly string[];
  /** Position in `order` of the last context track reached (-1: none yet). */
  index: number;
  current: Current | null;
  manual: readonly QueueItem[];
  /** Tracks already passed, oldest first: what Previous goes back through. */
  trail: readonly Step[];
  shuffle: boolean;
  repeat: Repeat;
  nextKey: number;
}

export const EMPTY_QUEUE: QueueState = {
  context: null, order: [], index: -1, current: null, manual: [], trail: [], shuffle: false, repeat: 'off', nextKey: 1,
};

const TRAIL_MAX = 50;
export type Rng = () => number;

export function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const pushTrail = (q: QueueState): readonly Step[] =>
  q.current ? [...q.trail, { current: q.current, index: q.index }].slice(-TRAIL_MAX) : q.trail;

/** Start a collection, at a chosen track or (Play all / Shuffle) at its beginning. Queued tracks are kept. */
export function startContext(q: QueueState, context: Context, trackId: string | null, rng: Rng): QueueState {
  const ids = [...new Set(context.trackIds)];
  if (!ids.length || (trackId !== null && !ids.includes(trackId))) return q;
  const order = !q.shuffle ? ids
    : trackId === null ? shuffled(ids, rng)
      : [trackId, ...shuffled(ids.filter((x) => x !== trackId), rng)];
  const index = trackId === null ? 0 : order.indexOf(trackId);
  return { ...q, context: { ...context, trackIds: ids }, order, index, current: { trackId: order[index]!, from: 'context' }, trail: pushTrail(q) };
}

/**
 * Move on. `ended`: the track finished by itself; `skip`: the listener asked.
 * Repeat-one only holds a track that ended by itself, never a listener who
 * pressed Next. Returns null when there is nothing left to play.
 */
export function advance(q: QueueState, why: 'ended' | 'skip', rng: Rng): QueueState | null {
  if (!q.current) return null;
  if (why === 'ended' && q.repeat === 'one') return q;
  const [head, ...rest] = q.manual;
  if (head) return { ...q, manual: rest, current: { trackId: head.trackId, from: 'manual' }, trail: pushTrail(q) };
  if (q.index + 1 < q.order.length) {
    const index = q.index + 1;
    return { ...q, index, current: { trackId: q.order[index]!, from: 'context' }, trail: pushTrail(q) };
  }
  if (q.repeat === 'off' || !q.order.length) return null;
  // A new round. Shuffled again, but never opening with the track just heard.
  let order = q.order;
  if (q.shuffle && order.length > 1) {
    const next = shuffled(order, rng);
    if (next[0] === q.current.trackId) next.push(next.shift()!);
    order = next;
  }
  return { ...q, order, index: 0, current: { trackId: order[0]!, from: 'context' }, trail: pushTrail(q) };
}

/** Back to what was actually heard before; at the start of a trail, the track before this one in the collection. */
export function goBack(q: QueueState): QueueState | null {
  const last = q.trail.at(-1);
  if (last) return { ...q, current: last.current, index: last.index, trail: q.trail.slice(0, -1) };
  if (q.current?.from === 'context' && q.index > 0) {
    return { ...q, index: q.index - 1, current: { trackId: q.order[q.index - 1]!, from: 'context' } };
  }
  return null;
}

export const upcoming = (q: QueueState): readonly string[] => q.order.slice(q.index + 1);

export function playNext(q: QueueState, trackId: string): QueueState {
  return { ...q, manual: [{ key: `q${q.nextKey}`, trackId }, ...q.manual], nextKey: q.nextKey + 1 };
}
export function enqueue(q: QueueState, trackId: string): QueueState {
  return { ...q, manual: [...q.manual, { key: `q${q.nextKey}`, trackId }], nextKey: q.nextKey + 1 };
}
export const removeManual = (q: QueueState, key: string): QueueState => ({ ...q, manual: q.manual.filter((m) => m.key !== key) });
export const clearManual = (q: QueueState): QueueState => ({ ...q, manual: [] });

function move<T>(list: readonly T[], from: number, to: number): readonly T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const a = [...list];
  a.splice(to, 0, a.splice(from, 1)[0]!);
  return a;
}
export const moveManual = (q: QueueState, from: number, to: number): QueueState => ({ ...q, manual: move(q.manual, from, to) });
/** Indices count from the first upcoming context track. The collection itself is not changed. */
export const moveUpcoming = (q: QueueState, from: number, to: number): QueueState =>
  ({ ...q, order: [...q.order.slice(0, q.index + 1), ...move(upcoming(q), from, to)] });
export const removeUpcoming = (q: QueueState, trackId: string): QueueState =>
  ({ ...q, order: q.order.filter((id, i) => i <= q.index || id !== trackId) });

/** What an edit took out of the queue, and where it was. */
export interface Lost {
  count: number;
  context: string | null;
  manual: readonly { at: number; item: QueueItem }[];
  order: readonly { after: string | null; trackId: string }[];
}
export function lost(before: QueueState, after: QueueState): Lost | null {
  const kept = new Set(after.manual.map((m) => m.key)), still = new Set(after.order);
  const manual = before.manual.map((item, at) => ({ at, item })).filter((m) => !kept.has(m.item.key));
  const order = before.order.map((trackId, i) => ({ after: before.order[i - 1] ?? null, trackId })).filter((o) => !still.has(o.trackId));
  const count = manual.length + order.length;
  return count ? { count, context: before.context?.id ?? null, manual, order } : null;
}
/** Undo of a removal. The music may have moved on since, so each track returns beside its old neighbour, never behind the listener. */
export function putBack(q: QueueState, gone: Lost): QueueState {
  const manual = [...q.manual];
  for (const { at, item } of gone.manual) if (!manual.some((m) => m.key === item.key)) manual.splice(Math.min(at, manual.length), 0, item);
  const order = [...q.order];
  if ((q.context?.id ?? null) === gone.context) {
    for (const { after, trackId } of gone.order) {
      if (order.includes(trackId)) continue;
      const at = after === null ? -1 : order.indexOf(after);
      order.splice(Math.max(q.index, at) + 1, 0, trackId);
    }
  }
  return { ...q, manual, order };
}

/** Jump to a queued track: the queued tracks before it are skipped, as pressing Next would. */
export function jumpToManual(q: QueueState, key: string): QueueState {
  const i = q.manual.findIndex((m) => m.key === key);
  if (i < 0) return q;
  return { ...q, manual: q.manual.slice(i + 1), current: { trackId: q.manual[i]!.trackId, from: 'manual' }, trail: pushTrail(q) };
}
/** Jump ahead in the collection. Queued tracks stay queued and play after it. */
export function jumpToUpcoming(q: QueueState, trackId: string): QueueState {
  const index = q.order.indexOf(trackId, q.index + 1);
  if (index < 0) return q;
  return { ...q, index, current: { trackId, from: 'context' }, trail: pushTrail(q) };
}

/** Never interrupts the current track. Off returns to the collection's own order, continuing from where the listener is. */
export function setShuffle(q: QueueState, on: boolean, rng: Rng): QueueState {
  if (on === q.shuffle) return q;
  if (!q.context) return { ...q, shuffle: on };
  const here = q.order[q.index];
  if (on) {
    const rest = shuffled(q.context.trackIds.filter((id) => id !== here), rng);
    return { ...q, shuffle: true, order: here ? [here, ...rest] : rest, index: here ? 0 : -1 };
  }
  const order = [...q.context.trackIds];
  return { ...q, shuffle: false, order, index: here ? order.indexOf(here) : -1 };
}

export const cycleRepeat = (r: Repeat): Repeat => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off');

/** The catalogue changed: forget tracks that no longer exist. The current track is left to the controller. */
export function prune(q: QueueState, exists: (id: string) => boolean): QueueState {
  const here = q.order[q.index];
  const keep = (ids: readonly string[]) => ids.filter((id) => exists(id) || id === here);
  const order = keep(q.order);
  return {
    ...q,
    context: q.context && { ...q.context, trackIds: keep(q.context.trackIds) },
    order,
    index: here === undefined ? -1 : order.indexOf(here),
    manual: q.manual.filter((m) => exists(m.trackId)),
    // Trail indices point into the old order, so re-find each one.
    trail: q.trail.filter((s) => exists(s.current.trackId)).map((s) => {
      const at = q.order[s.index];
      const found = at === undefined ? -1 : order.indexOf(at);
      return { ...s, index: found };
    }),
  };
}
