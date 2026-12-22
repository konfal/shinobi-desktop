import type { Story, World } from './edition.ts';

/**
 * What a calendar event is doing right now. Pure and clock-driven, so an old
 * build with no connection still knows that a date has passed.
 *
 * Postponed and cancelled are only ever set by an editor. Everything else is
 * worked out from the date, its time zone and the current time.
 */
export interface PressEvent {
  /** Stories about the same event share this ID. Without one, a story owns its event. */
  id?: string;
  /** Year, month or day. Empty when there is no date. */
  date: string;
  /** HH:MM in `zone`. Exact days only. */
  time?: string;
  /** Last day (or month) of an event that runs for a while. */
  end?: string;
  /** IANA zone the date belongs to. Without one, the date is the reader's own day. */
  zone?: string;
  status?: 'scheduled' | 'postponed' | 'cancelled';
  /** Earlier dates, newest first. */
  was?: string[];
  label: string;
  detail: string;
}
export type EventState =
  | 'none' | 'window' | 'upcoming' | 'today' | 'running'
  | 'released' | 'ended' | 'lapsed' | 'postponed' | 'cancelled';

/** A story as it should read now: current wording, current event, link to the update. */
export interface StoryView extends Story {
  state: EventState;
  /** This story speaks for its event in the calendar. */
  leads: boolean;
  /** A newer story that changed this one's event. */
  update?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
export function localDay(now = new Date()) {
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
}

const formats = new Map<string, Intl.DateTimeFormat | null>();
function format(zone: string) {
  let found = formats.get(zone);
  if (found === undefined) {
    try {
      found = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
      });
    } catch { found = null; }
    formats.set(zone, found);
  }
  return found;
}
export const validZone = (zone: string) => format(zone) !== null;
function wallClock(at: number, zone: string) {
  const parts = format(zone)?.formatToParts(at);
  if (!parts) return null;
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '00';
  return { day: get('year') + '-' + get('month') + '-' + get('day'), clock: get('hour') + ':' + get('minute') };
}
export function zoneDay(now: number, zone?: string) {
  return (zone && wallClock(now, zone)?.day) || localDay(new Date(now));
}
/** The instant a wall-clock time happens in a zone, or on this device without one. */
export function instantOf(day: string, time = '00:00', zone?: string) {
  if (!zone || !validZone(zone)) return new Date(day + 'T' + time + ':00').getTime();
  const wanted = Date.parse(day + 'T' + time + ':00Z');
  let at = wanted;
  // The second pass settles a guess that landed on the other side of a clock change.
  for (let i = 0; i < 2; i++) {
    const seen = wallClock(at, zone)!;
    at += wanted - Date.parse(seen.day + 'T' + seen.clock + ':00Z');
  }
  return at;
}

export const exactDate = (e: Pick<PressEvent, 'date'>) => e.date.length === 10;
export function eventState(e: PressEvent, category: string, now: number): EventState {
  if (e.status === 'cancelled' || e.status === 'postponed') return e.status;
  if (!e.date) return 'none';
  const day = zoneDay(now, e.zone);
  const current = day.slice(0, e.date.length);
  if (current < e.date) return exactDate(e) ? 'upcoming' : 'window';
  if (current === e.date) {
    // Inside an announced month or year, the actual day is still unknown.
    if (!exactDate(e)) return 'window';
    if (e.time && now < instantOf(e.date, e.time, e.zone)) return 'today';
    if (e.end && e.end !== e.date) return 'running';
    if (!e.time) return 'today';
  } else {
    if (e.end) return day.slice(0, e.end.length) <= e.end ? 'running' : 'ended';
    // Nobody confirmed what happened in that window, so never call it released.
    if (!exactDate(e)) return 'lapsed';
  }
  return category === 'Events' || category === 'Stage' ? 'ended' : 'released';
}
export const stateLabels: Partial<Record<EventState, string>> = {
  today: 'Today', running: 'Now running', released: 'Out now', ended: 'Ended',
  postponed: 'Postponed', cancelled: 'Cancelled',
};
const over = (state: EventState) => state === 'released' || state === 'ended';
export const ahead = (state: EventState) =>
  state === 'upcoming' || state === 'today' || state === 'running' || state === 'window';

export const eventKey = (s: Pick<Story, 'id' | 'event'>) => s.event.id || s.id;
/** Corrections keep a story's place. A change of substance moves it. */
export const storyDay = (s: Pick<Story, 'date' | 'updated'>) => s.updated ?? s.date;

/** `stories` is newest first, as mergeEdition returns it. */
export function resolveStories(stories: readonly Story[], now: number): StoryView[] {
  const groups = new Map<string, Story[]>();
  for (const s of stories) {
    const key = s.world + '/' + eventKey(s);
    const group = groups.get(key);
    if (group) group.push(s); else groups.set(key, [s]);
  }
  return stories.map(s => {
    const group = groups.get(s.world + '/' + eventKey(s))!;
    // The newest story that says something about the date speaks for the event.
    const leader = group.find(x => x.event.date || (x.event.status && x.event.status !== 'scheduled')) ?? group[0]!;
    const older = group.slice(group.indexOf(leader) + 1).map(x => x.event.date).filter(Boolean);
    const date = leader.event.date || older[0] || '';
    const was = [...new Set([...(leader.event.was ?? []), ...older])].filter(d => d !== date);
    const event: PressEvent = { ...leader.event, date, ...(was.length ? { was } : { was: undefined }) };
    const state = eventState(event, leader.category, now);
    const changed = leader !== s && group.indexOf(s) > group.indexOf(leader)
      && (event.status === 'cancelled' || event.status === 'postponed' || s.event.date !== date);
    return {
      ...s, ...(over(state) && s.after), event, state, leads: s === leader,
      ...(changed && { update: leader.id }),
    };
  });
}
/** Keeps the same array until a story or a state actually changes. */
export function createResolver() {
  let source: readonly Story[] | undefined;
  let views: StoryView[] = [];
  return (stories: readonly Story[], now: number): readonly StoryView[] => {
    const next = resolveStories(stories, now);
    if (stories !== source || next.some((v, i) => v.state !== views[i]?.state)) { source = stories; views = next; }
    return views;
  };
}

export interface Calendar { now: StoryView[]; soon: StoryView[]; changed: StoryView[]; released: StoryView[] }
const windowKey = (date: string) => date.length === 4 ? date + '-13' : date.length === 7 ? date + '-32' : date;
const byDate = (a: StoryView, b: StoryView) => {
  const x = windowKey(a.event.date), y = windowKey(b.event.date);
  return x === y ? 0 : x < y ? -1 : 1;
};
export function calendar(world: World, views: readonly StoryView[], today: string): Calendar {
  const own = views.filter(v => v.leads && (v.world === 'boruto' ? 'boruto' : 'naruto') === world);
  const pick = (...states: EventState[]) => own.filter(v => states.includes(v.state));
  return {
    now: pick('today', 'running').sort(byDate),
    soon: pick('upcoming', 'window').sort(byDate),
    // A change stays visible until the old date is behind the reader, and for two weeks at least.
    changed: pick('postponed', 'cancelled').filter(v => v.event.date >= today.slice(0, v.event.date.length || 10) || daysSince(storyDay(v), today) < 14),
    released: pick('released', 'ended').sort((a, b) => byDate(b, a)),
  };
}
export const daysSince = (day: string, today: string) => (Date.parse(today) - Date.parse(day)) / 86400000;
/** Old news leaves Home. It stays in the archive. */
export function onHome(v: StoryView, today: string) {
  const age = daysSince(storyDay(v), today);
  if (v.state === 'released' || v.state === 'ended') {
    return exactDate(v.event) ? daysSince(v.event.end?.length === 10 ? v.event.end : v.event.date, today) <= 7 : age <= 7;
  }
  if (v.state === 'upcoming' || v.state === 'today' || v.state === 'running') return true;
  return age <= (v.state === 'window' ? 60 : 14);
}
