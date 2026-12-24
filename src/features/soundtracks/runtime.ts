import { HIDDEN_ALBUM } from './catalogue/hidden.ts';
import type { Album } from './catalogue/schema.ts';
import { createPlayer, type PlayerState } from './core/controller.ts';
import type { AudioEngine, Track, Universe } from './core/types.ts';
import { allContext } from './library.ts';

/**
 * Ties the controller to the app: what this reader may hear, where the
 * session is kept, which world they are in, and when the app is left.
 */
export interface View { tracks: readonly Track[]; albums: readonly Album[] }
interface Deps {
  engine: AudioEngine;
  view: View;
  storage: { getItem(key: string): unknown; setItem(key: string, value: string): unknown };
  mayEnter(universe: Universe): boolean;
  claimMusic(): () => void;
  /** This build can. The listener may still say no. */
  playsInBackground: boolean;
  schedule?: (run: () => void, ms: number) => () => void;
  now?: () => number;
}
export const STORAGE_KEY = 'shinobi-soundtracks';
export const SAVE_EVERY = 10_000;
const SAVE_SOON = 1000;

export function createRuntime(deps: Deps) {
  const schedule = deps.schedule ?? ((run: () => void, ms: number) => { const t = setTimeout(run, ms); return () => clearTimeout(t); });
  const now = deps.now ?? Date.now;
  let view = deps.view;
  let byId = new Map(view.tracks.map((t) => [t.id, t]));
  const player = createPlayer({
    engine: deps.engine, schedule: deps.schedule,
    track: (id) => byId.get(id),
    label: (c) => (c.id.startsWith('album:') ? view.albums.find((a) => `album:${a.id}` === c.id)?.title ?? HIDDEN_ALBUM : c.label),
    defaultContext: (u) => { const c = allContext(u, view.tracks); return c.trackIds.length ? c : null; },
  });

  let restored = false;
  let started: Promise<void> | null = null;
  const waiting: ((state: PlayerState) => void)[] = [];
  let written = '';
  let savedAt = now();
  let shown: Track | null = null;
  let cancelSave: (() => void) | null = null;
  let release: (() => void) | null = null;

  const carriesOn = () => deps.playsInBackground && player.store.getState().background;

  /** The lock screen: a track appears there once it is really played, and stays while it is paused. */
  function showControls() {
    const s = player.store.getState();
    const over = s.status === 'idle' || s.status === 'ended' || s.status === 'error';
    const next = carriesOn() && !over && (s.intent === 'play' || shown) ? s.track : null;
    if (next === shown) return;
    shown = next;
    deps.engine.controls?.(next);
  }

  function save() {
    cancelSave?.(); cancelSave = null;
    savedAt = now();
    if (!restored) return; // or an empty player would replace what is still being read
    const text = JSON.stringify(player.save());
    if (text === written) return;
    written = text;
    try { void Promise.resolve(deps.storage.setItem(STORAGE_KEY, text)).catch(() => {}); } catch { /* full or unavailable: listening goes on */ }
  }
  function saveIn(ms: number) { cancelSave ??= schedule(() => { cancelSave = null; save(); again(); }, ms); }
  function again() { if (player.store.getState().status === 'playing') saveIn(SAVE_EVERY); }

  player.store.subscribe(showControls);
  // Android stops timers while the app is hidden, but the sound still reports its time.
  player.progress.subscribe(() => { if (now() - savedAt >= SAVE_EVERY && player.store.getState().status === 'playing') { save(); again(); } });

  player.store.subscribe((s, was) => {
    if (s.intent !== was.intent) {
      if (s.intent === 'play') release ??= deps.claimMusic();
      else { release?.(); release = null; }
    }
    if (!restored) return;
    if (s.sessions !== was.sessions || s.favourites !== was.favourites || s.history !== was.history || s.volume !== was.volume || s.hidden !== was.hidden || s.autoNext !== was.autoNext || s.background !== was.background) {
      cancelSave?.(); cancelSave = null;
      saveIn(SAVE_SOON);
    } else if (s.status === 'playing' && was.status !== 'playing') again();
  });

  async function bringBack() {
    try {
      const raw = await deps.storage.getItem(STORAGE_KEY);
      if (typeof raw === 'string') player.restore(JSON.parse(raw));
    } catch { /* Unreadable: start fresh. */ }
    restored = true;
    for (const tell of waiting.splice(0)) tell(player.store.getState());
  }

  return {
    player,
    /**
     * The listener's own data as the account system sees a saved store: it
     * waits for `persist` before it reads, so favourites still being loaded
     * are never taken for deleted ones.
     */
    personal: {
      getState: player.store.getState,
      getInitialState: player.store.getInitialState,
      setState: (patch: Partial<PlayerState>) => player.store.setState(patch),
      subscribe: (listener: () => void) => player.store.subscribe(listener),
      persist: {
        hasHydrated: () => restored,
        onFinishHydration(tell: (state: PlayerState) => void) { waiting.push(tell); return () => { const i = waiting.indexOf(tell); if (i >= 0) waiting.splice(i, 1); }; },
      },
    },
    /** Bring back the last session, silent. Call once the reader's settings and the catalogue are known. Later calls change nothing: the root can be built twice. */
    start: () => (started ??= bringBack()),
    /** The catalogue or the reader's spoiler progress changed. */
    refresh(next: View) {
      view = next;
      byId = new Map(view.tracks.map((t) => [t.id, t]));
      player.catalogueChanged();
    },
    /** The reader is really in this world now: its first screen has been drawn. */
    arrived(universe: Universe) { if (deps.mayEnter(universe)) player.switchUniverse(universe); },
    /** The app went to the background. */
    left() {
      if (!carriesOn() && player.store.getState().intent === 'play') player.pause();
      save();
      again();
    },
  };
}
export type Runtime = ReturnType<typeof createRuntime>;
