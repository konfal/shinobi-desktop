import { useEffect, useState } from 'react';
import { createStore, useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useBoruto } from '@/boruto/store';
import { persistStorage } from '@/services/storage/persist';
import { useUser } from '@/store/user';
import { changeTopic, defaults, type Preferences, type Option } from './preferences';
import { localDay, presentation, type Library, type Story, type World } from './edition';
import { createResolver, type StoryView } from './events';
import { useFeed } from './feed';

interface NewsStore extends Library {
  save: (id: string) => void;
  prefs: Preferences;
  configure: (changes: Partial<Preferences>) => void;
  setTopic: (name: string, kinds: Option[], following: boolean) => void;
  markRead: (id: string) => void;
}

const toggle = (list: string[], key: string) => list.includes(key) ? list.filter(x => x !== key) : [key, ...list];

const createLibrary = (name: string) => createStore<NewsStore>()(persist((set) => ({
  saved: [], followed: [], read: [],
  save: id => set(s => ({ saved: toggle(s.saved, id) })),
  prefs: defaults,
  configure: changes => set(s => ({ prefs: { ...s.prefs, ...changes } })),
  setTopic: (name, kinds, following) => set(s => ({
    followed: following ? [...new Set([name, ...s.followed])] : s.followed.filter(t => t !== name),
    prefs: changeTopic(s.prefs, name, kinds, following),
  })),
  markRead: id => set(s => s.read.includes(id) ? s : { read: [id, ...s.read] }),
}), {
  name, version: 1, storage: createJSONStorage(() => persistStorage),
}));

// Keep the original key intact when upgrading an existing Naruto installation.
const libraries = { naruto: createLibrary('shinobi-press'), boruto: createLibrary('shinobi-boruto-press') };
export const libraryFor = (world: World) => libraries[world];
const identity = (s: NewsStore) => s;
export function useNews(world: World): NewsStore;
export function useNews<T>(world: World, select: (s: NewsStore) => T): T;
export function useNews(world: World, select: (s: NewsStore) => unknown = identity) {
  return useStore(libraryFor(world), select);
}

export function usePresentation(story: Story) {
  const progress = useUser(s => s.progress);
  const spoilers = useBoruto(s => s.spoilers);
  return presentation(story, progress, spoilers);
}

export function useToday() {
  const [day, setDay] = useState(() => localDay());
  useEffect(() => {
    const timer = setInterval(() => setDay(localDay()), 60000);
    return () => clearInterval(timer);
  }, []);
  return day;
}

const resolve = createResolver();
/** Every reading surface uses this: the feed as it stands at this minute. */
export function useStories(): readonly StoryView[] {
  const stories = useFeed(s => s.stories);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  return resolve(stories, now);
}
