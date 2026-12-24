import { useLayoutEffect, useSyncExternalStore, type RefObject } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Track, Universe } from '@/features/soundtracks/core/types';
import { collectionOf, whereToShow } from '@/features/soundtracks/library';
import { soundtracks, usePlayer, useVisible } from '@/features/soundtracks/player';
import { miniAway, miniPresent } from '@/features/soundtracks/visibility';
import { persistStorage } from '@/services/storage/persist';

import { MIN, type Panel } from '../lib/listening';
import { navigate } from '../router/router';
import type { Route } from '../router/routes';

/** How the listener keeps the player's own furniture. Nothing about the music itself lives here. */
export type Tab = 'queue' | 'library';
interface Desk { panel: Panel; width: number; tab: Tab; /** The volume Unmute goes back to. */ loud: number }
export const useDesk = create<Desk>()(persist((): Desk => ({ panel: 'closed', width: 380, tab: 'queue', loud: 0.8 }), {
  name: 'shinobi-desktop-listening', version: 1, storage: createJSONStorage(() => persistStorage),
  // What comes back from disk decides layout, so it is checked like any other input.
  merge: (saved, now) => {
    const s = (saved ?? {}) as Partial<Desk>;
    return {
      panel: s.panel === 'compact' || s.panel === 'expanded' ? s.panel : 'closed',
      width: Number.isFinite(s.width) ? Math.max(MIN, s.width!) : now.width,
      tab: s.tab === 'library' ? 'library' : 'queue',
      loud: typeof s.loud === 'number' && s.loud > 0 && s.loud <= 1 ? s.loud : now.loud,
    };
  },
}));
export const setDesk = (d: Partial<Desk>) => useDesk.setState(d);
export const togglePanel = () => setDesk({ panel: useDesk.getState().panel === 'closed' ? 'expanded' : 'closed' });

const onResize = (f: () => void) => { window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); };
export const useWindowWidth = () => useSyncExternalStore(onResize, () => window.innerWidth);

const seen = (s: { track: Track | null; hidden: boolean; status: Parameters<typeof miniPresent>[0]['status'] }) => ({ hasTrack: !!s.track, hidden: s.hidden, status: s.status });
/** From the first track until the music is stopped, unless the listener put it away. */
export const useDockShown = () => usePlayer((s) => miniPresent(seen(s)));
export const useDockAway = () => usePlayer((s) => miniAway(seen(s)));

/** One short note at a time, with at most one thing to do about it. */
export interface Note { id: number; text: string; /** The player was put away: also say how to bring it back. */ back?: boolean; action?: { label: string; run: () => void } }
export const useNote = create<{ note: Note | null }>()(() => ({ note: null }));
let timer: ReturnType<typeof setTimeout> | undefined;
let notes = 0;
export function say(text: string, action?: Note['action'], back?: boolean) {
  clearTimeout(timer);
  useNote.setState({ note: { id: ++notes, text, ...(action ? { action } : {}), ...(back ? { back } : {}) } });
  timer = setTimeout(hush, back ? 12000 : action ? 6000 : 2600);
}
export function hush() { clearTimeout(timer); useNote.setState({ note: null }); }

/** Put the player away. The music, the queue and the place in the track are not touched. */
export function hidePlayer() {
  soundtracks.setHidden(true);
  say(soundtracks.store.getState().intent === 'play' ? 'Player hidden. The music goes on.' : 'Player hidden', { label: 'Undo', run: showPlayer }, true);
}
export function showPlayer() { hush(); soundtracks.setHidden(false); }
/** The one shortcut and the one button in the page bar. */
export function toggleShown() {
  const s = soundtracks.store.getState();
  if (miniAway(seen(s))) showPlayer(); else if (miniPresent(seen(s))) hidePlayer();
}

export function editWithUndo(said: string, edit: Parameters<typeof soundtracks.editQueue>[0]) {
  const gone = soundtracks.editQueue(edit);
  if (gone) say(said, { label: 'Undo', run: () => soundtracks.putBack(gone) });
}
export const addNext = (t: Track) => say(soundtracks.playNext(t.id) ? `“${t.title}” plays next` : 'Already in Up next');
export const addLast = (t: Track) => say(soundtracks.enqueue(t.id) ? `“${t.title}” added to Up next` : 'Already in Up next');

export const libraryRoute = (u: Universe, collection?: string): Route => {
  const at = collection ? { collection } : {};
  return u === 'boruto' ? { name: 'boruto', page: { screen: 'soundtracks', ...at } } : { name: 'soundtracks', ...at };
};
export function collectionTitle(id: string, u: Universe) { return id === 'albums' ? 'Albums' : collectionOf(id, u, useVisible.getState().albums)?.title; }

/** The row to scroll to and light up, once. */
export const useSpotlight = create<{ id: string | null; at: number }>()(() => ({ id: null, at: 0 }));
export const lightUp = (id: string) => useSpotlight.setState({ id, at: Date.now() });
/** Where is this music? Goes to a list that surely holds it, whatever the library is filtered or searched by, and changes nothing about playback. */
export function showCurrent() {
  const { track, sessions, favourites, universe } = soundtracks.store.getState();
  if (!track) return;
  const place = whereToShow(track, sessions[universe].queue.context?.id, favourites);
  lightUp(track.id);
  navigate(libraryRoute(track.universe, place ?? undefined));
}

/**
 * The library is found again where it was left, however it is reached. An album
 * or list is found again only by going back to it; opened anew, it starts at its
 * top. So a list is remembered by its place in the browser's history.
 */
const kept = new Map<string, number>();
const visit = () => (window.history.state as { visit?: string } | null)?.visit;
function thisVisit() {
  const had = visit();
  if (had) return had;
  const made = `visit-${Date.now()}-${kept.size}`;
  window.history.replaceState({ ...(window.history.state as object | null), visit: made }, '');
  return made;
}
export const keptScroll = (key: string) => kept.get(key) ?? kept.get(visit() ?? '') ?? 0;
/** Remembers how far the page around `page` was scrolled: under `key`, or for this visit only. */
export function useKeptScroll(page: RefObject<HTMLElement | null>, key?: string) {
  useLayoutEffect(() => {
    const scroller = page.current?.closest('.app__content');
    if (!scroller) return;
    const name = key ?? thisVisit();
    const keep = () => { kept.set(name, scroller.scrollTop); };
    scroller.addEventListener('scroll', keep, { passive: true });
    return () => scroller.removeEventListener('scroll', keep);
  }, [page, key]);
}
