import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

/**
 * Which SHINOBI universe is open. One platform, two worlds: the account,
 * content platform, search engine and media registry are shared; each
 * universe keeps its own screens and its own reading progress.
 *
 * Two values, on purpose:
 * - `session` is the universe chosen in THIS run of the app. It lives in
 *   memory only and is cleared each time the app's root mounts
 *   (beginLaunch), so every launch starts with none and the front door ("/")
 *   sends the reader to the universe selector. That includes reopening after
 *   leaving with Back: Android may keep the JS process, but the app's window
 *   and every screen in it start over, so it is a launch for the reader.
 *   Backgrounding and resuming keep the window, the session and the screen.
 * - `preferred` is the last universe chosen, kept across launches as a
 *   history value (the selector marks it). It never decides where a launch
 *   opens: until Dec 2026 it did, which is why the app used to skip the
 *   selector and reopen the last universe.
 */
export type Universe = 'naruto' | 'boruto';

interface UniverseState {
  /** The universe entered in this run; null on every fresh launch until the reader chooses. */
  session: Universe | null;
  /** The last universe chosen, remembered across launches. Never used for routing. */
  preferred: Universe | null;
  hydrated: boolean;
  choose: (u: Universe) => void;
}

export const useUniverse = create<UniverseState>()(
  persist(
    (set) => ({
      session: null,
      preferred: null,
      hydrated: false,
      choose: (u) => set({ session: u, preferred: u }),
    }),
    {
      name: 'shinobi-universe',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      // Only the history value is stored; the session is never restored.
      partialize: ({ preferred }) => ({ preferred }),
    },
  ),
);

// Storage may finish loading before or after this line runs: synchronously on web (inside create(),
// before useUniverse exists, so an onRehydrateStorage callback cannot reach it), later on device.
const markHydrated = () => useUniverse.setState({ hydrated: true });
if (useUniverse.persist.hasHydrated()) markHydrated();
else useUniverse.persist.onFinishHydration(markHydrated);

/**
 * A new launch of the app's UI (cold start, or a new window after leaving
 * with Back): forget the session's universe so the selector opens. Called by
 * the root layout before anything under it renders.
 */
export function beginLaunch() {
  if (useUniverse.getState().session !== null) useUniverse.setState({ session: null });
}

/** Resolves once the stored choice has been read (or immediately if it already has). */
export function universeReady(): Promise<void> {
  if (useUniverse.getState().hydrated) return Promise.resolve();
  return new Promise((resolve) => {
    const stop = useUniverse.subscribe((s) => {
      if (s.hydrated) { stop(); resolve(); }
    });
  });
}
