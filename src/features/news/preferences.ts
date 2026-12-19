import { storyWorld, upcoming, type Story, type World } from './edition.ts';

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
  date: 'Release dates',
  news: 'Story updates',
  chapter: 'New chapters',
  reminder: 'One day before release',
};
export type Option = keyof typeof options;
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
export function matches(s: Story, p: Preferences, world: World = 'naruto'): boolean {
  const a = s.alert;
  if (storyWorld(s) !== world || !p.enabled || !a) return false;
  const choice = p.topics.find(t => t.name === s.topic);
  if (choice && !choice.kinds.length) return false;
  if (a.audience === 'breaking') return p.interests.includes('breaking');
  // Explicit choices for this topic take priority over a broader category.
  if (choice) return choice.kinds.includes(a.kind);
  if (a.audience !== 'interest') return false;
  if (s.category === 'Manga') return p.interests.includes(world);
  const category = s.category === 'Anime' ? 'anime' : ['Games','Merchandise'].includes(s.category) ? 'games' : 'events';
  return p.interests.includes(category);
}
export function quietAt(p: Preferences, hour: number) {
  return p.quiet && p.start !== p.end && (p.start < p.end ? hour >= p.start && hour < p.end : hour >= p.start || hour < p.end);
}
export function notificationText(s: Story, safe: boolean, reminder = false) {
  const brand = storyWorld(s) === 'boruto' ? 'Boruto' : 'SHINOBI';
  if (reminder) return { title: brand + ' · Tomorrow', body: safe ? 'A release you follow is coming up tomorrow.' : s.event.label + ' · ' + s.event.detail };
  if (!safe && s.alert) return { title: s.alert.title, body: s.alert.body };
  return { title: brand + ' Press', body: 'A new announcement is available. Open SHINOBI to read it.' };
}
export function reminders(stories: readonly Story[], prefs: Preferences, today: string, now: number, world: World = 'naruto') {
  if (!prefs.enabled) return [];
  return upcoming(today, stories, world).flatMap(s => {
    if (s.event.date.length !== 10 || !topicKinds(prefs,s.topic).includes('reminder')) return [];
    // Local wall-clock time, including the day on either side of a DST change.
    const time = new Date(s.event.date + 'T09:00:00');
    time.setDate(time.getDate() - 1);
    if (quietAt(prefs,time.getHours())) {
      time.setHours(prefs.end);
      if (time.getHours() < 9) time.setDate(time.getDate() + 1);
    }
    if (time.getTime() <= now || time >= new Date(s.event.date + 'T00:00:00')) return [];
    return [{ story: s, time, identifier: 'press-' + s.id + '-' + s.event.date }];
  }).slice(0, 50);
}
export const hourLabel = (hour: number) => String(hour).padStart(2, '0') + ':00';
