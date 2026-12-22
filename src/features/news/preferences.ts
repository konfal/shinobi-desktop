import { storyWorld, type Story, type World } from './edition.ts';
import { eventKey, exactDate, instantOf, localDay, type StoryView } from './events.ts';

export const interests = {
  breaking: 'Breaking news',
  naruto: 'Naruto manga',
  boruto: 'Boruto manga',
  anime: 'Anime announcements',
  games: 'Games and merchandise',
  events: 'Events and stage shows',
};
export type Interest = keyof typeof interests;
export const interestsFor = (world: World) =>
  (Object.keys(interests) as Interest[]).filter(key => key !== (world === 'boruto' ? 'naruto' : 'boruto'));
export const options = {
  reminder: 'One day before release',
  release: 'On release day',
  date: 'Release dates',
  news: 'Story updates',
  chapter: 'New chapters',
};
export type Option = keyof typeof options;
/** Reminders are scheduled on the device. The rest need a publisher to send them. */
export const isLocal = (option: Option) => option === 'reminder' || option === 'release';
export const defaultKinds = (canPush: boolean): Option[] =>
  canPush ? ['reminder', 'release', 'date', 'news'] : ['reminder', 'release'];
export const optionDetail = (option: Option, exact: boolean, canPush: boolean) =>
  !isLocal(option) ? (canPush ? undefined : 'Coming later.')
    : !exact ? 'Starts once a date is confirmed.'
    : option === 'reminder' ? 'At 09:00 local time, outside quiet hours.'
    : 'At release time, or 09:00 if none is given, outside quiet hours.';
export interface Preferences {
  enabled: boolean;
  interests: Interest[];
  topics: { name: string; kinds: Option[] }[];
  safe: boolean;
  quiet: boolean;
  start: number;
  end: number;
}
export const defaults: Preferences = {
  enabled: false, interests: [], topics: [], safe: true, quiet: true, start: 23, end: 8,
};
export function topicKinds(p: Preferences, name: string) {
  return p.topics.find(t => t.name === name)?.kinds ?? [];
}
export function changeTopic(p: Preferences, name: string, kinds: Option[], following = true): Preferences {
  const others = p.topics.filter(t => t.name !== name);
  return { ...p, topics: following ? [...others, { name, kinds }] : others };
}
const movedDate = ({ event: e }: Story) => e.status === 'postponed' || e.status === 'cancelled' || !!e.was?.length;
/** One alert per event, kind and date, whichever story or revision carries it. Mirrored by press.alert_key. */
export function alertKey(s: Story) {
  const kind = s.alert?.kind ?? 'news', e = s.event;
  return kind === 'news' ? ['news', storyWorld(s), s.topic, s.source].join('|')
    : [kind, storyWorld(s), e.id || s.topic + '|' + e.label, e.date, e.time ?? '', e.status ?? 'scheduled'].join('|');
}
export function matches(s: Story, p: Preferences, world: World = 'naruto'): boolean {
  const a = s.alert;
  if (storyWorld(s) !== world || !p.enabled || !a) return false;
  const choice = p.topics.find(t => t.name === s.topic);
  if (choice && !choice.kinds.length) return false;
  if (a.audience === 'breaking') return p.interests.includes('breaking');
  // Explicit choices for this topic take priority over a broader category.
  // Anyone waiting for a date also hears that it moved.
  if (choice) return choice.kinds.includes(a.kind) || (a.kind === 'date' && movedDate(s));
  if (a.audience !== 'interest') return false;
  if (s.category === 'Manga') return p.interests.includes(world);
  const category = s.category === 'Anime' ? 'anime' : ['Games','Merchandise'].includes(s.category) ? 'games' : 'events';
  return p.interests.includes(category);
}
export function quietAt(p: Preferences, hour: number) {
  return p.quiet && p.start !== p.end && (p.start < p.end ? hour >= p.start && hour < p.end : hour >= p.start || hour < p.end);
}
export type ReminderKind = 'reminder' | 'release';
export function notificationText(s: Story, safe: boolean, reminder?: ReminderKind) {
  const brand = storyWorld(s) === 'boruto' ? 'Boruto' : 'SHINOBI';
  const event = [s.event.label, s.event.detail].filter(Boolean).join(' · ');
  if (reminder === 'reminder') return { title: brand + ' · Tomorrow', body: safe ? 'A release you follow is coming up tomorrow.' : event };
  if (reminder === 'release') return { title: brand + ' · Today', body: safe ? 'A date you follow is today.' : event };
  if (!safe && s.alert) return { title: s.alert.title, body: s.alert.body };
  return { title: brand + ' Press', body: 'A new announcement is available. Open SHINOBI to read it.' };
}
export interface Reminder { story: StoryView; kind: ReminderKind; time: Date; identifier: string }
/** Every reminder after `now`, soonest first. Each event stands alone. */
export function reminders(stories: readonly StoryView[], prefs: Preferences, now: number, world: World = 'naruto'): Reminder[] {
  if (!prefs.enabled) return [];
  return stories.flatMap(s => {
    const e = s.event;
    if (!s.leads || storyWorld(s) !== world || !exactDate(e) || s.state === 'postponed' || s.state === 'cancelled') return [];
    const kinds = topicKinds(prefs, s.topic);
    // The event's own zone decides the moment. The reader's zone decides which day that is.
    const start = instantOf(e.date, e.time, e.zone);
    const midnight = new Date(localDay(new Date(start)) + 'T00:00:00');
    const result: Reminder[] = [];
    const add = (kind: ReminderKind, time: Date, limit?: Date) => {
      if (quietAt(prefs, time.getHours())) {
        const from = time.getTime();
        time.setHours(prefs.end, 0, 0, 0);
        if (time.getTime() <= from) time.setDate(time.getDate() + 1);
      }
      if (time.getTime() <= now || (limit && time >= limit)) return;
      result.push({ story: s, kind, time, identifier: 'press-' + world + '-' + eventKey(s) + '-' + e.date + '-' + kind });
    };
    if (kinds.includes('reminder')) {
      // Local wall-clock time, including the day on either side of a DST change.
      const time = new Date(midnight);
      time.setDate(time.getDate() - 1);
      time.setHours(9);
      add('reminder', time, midnight);
    }
    if (kinds.includes('release')) {
      const morning = new Date(midnight);
      morning.setHours(9);
      add('release', new Date(e.time ? start : Math.max(start, morning.getTime())));
    }
    return result;
  }).sort((a, b) => a.time.getTime() - b.time.getTime());
}
export const hourLabel = (hour: number) => String(hour).padStart(2, '0') + ':00';
