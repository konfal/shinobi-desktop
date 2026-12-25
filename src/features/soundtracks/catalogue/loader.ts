import { parseCatalogue, type SoundtrackCatalogue } from './schema.ts';

/**
 * How the music list gets here, and what to tell the listener while it does.
 * No React and no globals, so every way it can fail is tested in Node.
 */

/**
 * `loading`: nothing to show yet. `ready`: the server has answered. `offline`:
 * the server was not reached. `error`: it answered with something unusable.
 * `kept` says that a list saved earlier is on screen meanwhile.
 */
export interface LibraryState { phase: 'loading' | 'ready' | 'offline' | 'error'; kept: boolean; trying: boolean }
export const FIRST: LibraryState = { phase: 'loading', kept: false, trying: false };

/** Waits between automatic tries. After the last one it is the listener's Retry, or the app coming back to the front. */
export const BACKOFF = [2_000, 8_000, 30_000] as const;
const TIMEOUT = 15_000;

export interface LoaderPorts {
  /** The published list, as JSON. Rejects with `Unusable` when the server answered badly. */
  fetchList: (signal: AbortSignal) => Promise<unknown>;
  read: () => Promise<string | null>;
  write: (json: string) => Promise<unknown>;
  /** A sound list to show; `fresh` when it came from the server just now. */
  apply: (c: SoundtrackCatalogue, fresh: boolean) => void;
  say: (s: LibraryState) => void;
  later: (run: () => void, ms: number) => () => void;
}

/** The server was reached, but what it said cannot be used. */
export class Unusable extends Error {}

export function createLoader(p: LoaderPorts) {
  let state = FIRST;
  let have: SoundtrackCatalogue | null = null;
  let tries = 0;
  let running: Promise<void> | null = null;
  let cancel: (() => void) | undefined;
  let stopped = false;
  const life = new AbortController();
  const say = (next: Partial<LibraryState>) => { if (stopped) return; state = { ...state, ...next }; p.say(state); };

  async function once(): Promise<void> {
    cancel?.();
    cancel = undefined;
    say({ trying: true });
    const call = new AbortController();
    const end = () => call.abort();
    life.signal.addEventListener('abort', end);
    const stopClock = p.later(end, TIMEOUT);
    try {
      const raw = await p.fetchList(call.signal);
      if (stopped) return;
      let next: SoundtrackCatalogue;
      try { next = parseCatalogue(raw); } catch (e) { throw new Unusable(e instanceof Error ? e.message : 'damaged list'); }
      tries = 0;
      // An out-of-date copy from a server cache must not take away newer music.
      if (!have || next.version >= have.version) {
        have = next;
        p.apply(next, true);
        void Promise.resolve(p.write(JSON.stringify(next))).catch(() => {});
      }
      say({ phase: 'ready', kept: false, trying: false });
    } catch (e) {
      if (stopped) return;
      say({ phase: e instanceof Unusable ? 'error' : 'offline', trying: false });
      const wait = BACKOFF[tries];
      tries += 1;
      if (wait !== undefined) cancel = p.later(() => void load(), wait);
    } finally {
      stopClock();
      life.signal.removeEventListener('abort', end);
    }
  }
  /** One request at a time, however many things ask for it. */
  function load(): Promise<void> {
    if (stopped) return Promise.resolve();
    running ??= once().finally(() => { running = null; });
    return running;
  }

  return {
    async start(): Promise<void> {
      say({});
      try {
        const saved = await p.read();
        if (saved && !stopped && !have) {
          const c = parseCatalogue(JSON.parse(saved));
          have = c;
          p.apply(c, false);
          say({ kept: true });
        }
      } catch { /* A damaged copy is replaced by the next download. */ }
      await load();
    },
    /** The listener asked: start again from the first wait. */
    retry(): Promise<void> { tries = 0; return load(); },
    /** The app came back, or the connection may have: only worth asking when the last answer was no. */
    wake(): Promise<void> { return state.phase === 'ready' ? Promise.resolve() : load(); },
    stop(): void { stopped = true; cancel?.(); life.abort(); },
    state: () => state,
  };
}
export type Loader = ReturnType<typeof createLoader>;

/** What an empty or incomplete list says to the listener. Null when there is nothing to explain. */
export function libraryNote(s: LibraryState, total: number): { mark: string; title: string; body: string; retry: boolean } | null {
  if (s.phase === 'ready') return total ? null : { mark: '音', title: 'No soundtracks here yet', body: 'Music will appear here as it is added.', retry: false };
  if (s.phase === 'loading') return total ? null : { mark: '音', title: 'Getting the music list', body: 'This takes a moment the first time.', retry: false };
  if (total) return { mark: '断', title: s.phase === 'offline' ? 'You’re offline' : 'The list could not be updated', body: 'This is the list from last time. Tracks need a connection to play.', retry: true };
  return s.phase === 'offline'
    ? { mark: '断', title: 'Can’t reach the music', body: 'Check your connection. The list comes back by itself when you are online.', retry: true }
    : { mark: '断', title: 'The music list has a problem', body: 'This is on our side, not your phone. Please try again in a little while.', retry: true };
}
