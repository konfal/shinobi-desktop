import { create, useStore } from 'zustand';

import { useBoruto } from '@/boruto/store';
import { persistStorage } from '@/services/storage/persist';
import { useUser } from '@/store/user';
import { borutoAccess } from '@/universe/access';

import { claimAudio } from './audioMode';
import { presentCatalogue } from './catalogue/present';
import { personalSource, useCatalogue } from './catalogue/store';
import { KEY, SOURCE_URL } from './config';
import type { PlayerState, Progress } from './core/controller';
import type { Universe } from './core/types';
import { BACKGROUND_PLAY, createEngine } from './engine/platform';
import { createSourceResolver } from './engine/source';
import { soundtracksAvailable } from './library';
import { createRuntime, type View } from './runtime';

/** The app's one player. Screens read it through the hooks below; none of them owns sound. */

const see = (): View => presentCatalogue(useCatalogue.getState(), { naruto: useUser.getState().progress, boruto: useBoruto.getState().spoilers });

/** What this reader may hear and see, gates applied once for everyone. */
export const useVisible = create<View>()(see);

const published = createSourceResolver({ base: SOURCE_URL, key: KEY, fetch: (...a) => fetch(...a), now: Date.now });
const engine = createEngine({
  async resolve(id) { return (await personalSource(id)) ?? published.resolve(id); },
  forget: published.forget,
});

export const runtime = createRuntime({
  engine,
  view: useVisible.getState(),
  storage: persistStorage,
  mayEnter: (u) => u === 'naruto' || borutoAccess(useUser.getState().progress).open,
  claimMusic: () => claimAudio('music'),
  playsInBackground: BACKGROUND_PLAY,
});
export const soundtracks = runtime.player;

/** Keep the player in step with the catalogue and the reader's spoiler settings. Returns the undo. */
export function watchVisible(): () => void {
  const update = () => { const v = see(); useVisible.setState(v, true); runtime.refresh(v); };
  const stops = [
    useCatalogue.subscribe(update),
    useUser.subscribe((s, was) => { if (s.progress !== was.progress) update(); }),
    useBoruto.subscribe((s, was) => { if (s.spoilers !== was.spoilers) update(); }),
  ];
  update();
  return () => stops.forEach((stop) => stop());
}

export const usePlayer = <T,>(pick: (s: PlayerState) => T): T => useStore(soundtracks.store, pick);
/** Several changes a second: for clocks and progress bars only. */
export const useProgress = <T,>(pick: (p: Progress) => T): T => useStore(soundtracks.progress, pick);
export const useQueue = () => usePlayer((s) => s.sessions[s.universe].queue);
export const useTrack = (id: string | undefined) => useVisible((v) => (id ? v.tracks.find((t) => t.id === id) : undefined));

/** Whether there is music to control yet. The ways into Soundtracks do not depend on it. */
export const useSoundtracksAvailable = (u: Universe) => useVisible((v) => soundtracksAvailable(v.tracks, u));

/** Boruto's own settings may still be loading at launch; restoring before them would drop gated tracks from a saved queue. */
export async function startSoundtracks(): Promise<void> {
  if (!useBoruto.persist.hasHydrated()) await new Promise<void>((done) => { const stop = useBoruto.persist.onFinishHydration(() => { stop(); done(); }); });
  await runtime.start();
}
