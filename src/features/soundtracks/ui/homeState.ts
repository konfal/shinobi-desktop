import { useMemo, useSyncExternalStore } from 'react';

import { libraryNote, type LibraryState } from '../catalogue/loader';
import type { Universe } from '../core/types';
import { homeMusic, type HomeMusic } from '../home';
import { runtime, soundtracks, usePlayer, useVisible } from '../player';

import { clock, tracksCount } from './words';

/** Home's Soundtracks section, for the phone and the desktop alike. It listens for nothing that changes while a track plays. */

const saved = runtime.personal.persist;
/** Whether last time's listening has been read back. Until then nobody is greeted as a newcomer. */
const useRestored = () => useSyncExternalStore(saved.onFinishHydration, saved.hasHydrated, saved.hasHydrated);

export function useHomeMusic(universe: Universe): HomeMusic & { ready: boolean } {
  const ready = useRestored();
  const tracks = useVisible((v) => v.tracks), albums = useVisible((v) => v.albums);
  const currentId = usePlayer((s) => s.sessions[universe].queue.current?.trackId);
  const position = usePlayer((s) => s.sessions[universe].position);
  const playing = usePlayer((s) => s.universe === universe && s.intent === 'play');
  const history = usePlayer((s) => s.history[universe]);
  return useMemo(() => ({ ...homeMusic({ universe, tracks, albums, currentId, position, playing, history }), ready }), [universe, tracks, albums, currentId, position, playing, history, ready]);
}

export function pressHome(m: HomeMusic) {
  if (m.state === 'playing') soundtracks.pause();
  else if (m.start) soundtracks.playFrom(m.start.context, m.start.trackId);
  else soundtracks.play();
}

const WORLD = {
  naruto: { new: 'Listen while you explore', from: 'the series and the films' },
  boruto: { new: 'Music for a new era', from: 'the series and the film' },
} as const;
export interface HomeWords { kicker: string; title: string; detail: string; action: string; said: string }
export function homeWords(m: HomeMusic, universe: Universe, count: number, phase: LibraryState = { phase: 'ready', kept: false, trying: false }): HomeWords {
  const w = WORLD[universe];
  if (m.state === 'empty') return { kicker: '', title: w.new, detail: (libraryNote(phase, 0) ?? { body: '' }).body, action: '', said: '' };
  if (!m.track) return { kicker: '', title: w.new, detail: `${m.albums.length} ${m.albums.length === 1 ? 'album' : 'albums'} and ${tracksCount(count)} from ${w.from}.`, action: 'Start listening', said: 'Start listening' };
  const playing = m.state === 'playing';
  return {
    kicker: playing ? 'Playing now' : 'Continue listening', title: m.track.title,
    detail: [m.track.album, !playing && m.position >= 10 ? `Stopped at ${clock(m.position)}` : ''].filter(Boolean).join(' · '),
    action: playing ? 'Pause' : 'Resume', said: `${playing ? 'Pause' : 'Resume'} ${m.track.title}`,
  };
}
export const useCount = (universe: Universe) => useVisible((v) => v.tracks.reduce((n, t) => n + (t.universe === universe ? 1 : 0), 0));
