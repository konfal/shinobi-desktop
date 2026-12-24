import { createStore } from 'zustand/vanilla';

import { HIDDEN_NOW } from '../catalogue/hidden.ts';

import * as Q from './queue.ts';
import type { AudioEngine, EngineEvent, Failure, Prepared, Status, Track, Universe } from './types.ts';

/**
 * The one playback controller of the app. Mini-player, Now Playing, library,
 * queue and system controls are all views of its two stores; none of them
 * owns audio, so mounting, unmounting and navigating never touch playback.
 *
 * - `store` changes when something happens (a track, a state, the queue).
 * - `progress` changes several times a second. Only progress bars and clocks
 *   may subscribe to it.
 */
export interface Session { queue: Q.QueueState; position: number }
export interface PlayerState {
  universe: Universe;
  sessions: Record<Universe, Session>;
  status: Status;
  intent: 'play' | 'pause';
  /** The current track's record, kept even if the catalogue drops it mid-play. */
  track: Track | null;
  error: Failure | null;
  /** The last track passed over because it was unavailable, to say so once. */
  skipped: string | null;
  /** The listener put the player away. Music is unaffected, and nothing but the listener brings it back. */
  hidden: boolean;
  /** Whether anything may start by itself when a track ends: the next track, a queued one, or a repeat. */
  autoNext: boolean;
  /** Why the music stopped by itself, while `status` is 'ended'. */
  over: 'track' | 'collection' | null;
  favourites: readonly string[];
  /** Newest first, each track once. */
  history: Record<Universe, readonly string[]>;
  volume: number;
  /** The listener's choice. Whether this build can is another matter: see capabilities.ts. */
  background: boolean;
}
/** What an edit took out of Up next, and out of which world's. */
export type Gone = Q.Lost & { universe: Universe };
export interface Progress { position: number; duration: number }

export interface Saved {
  v: 1;
  sessions: Record<Universe, Session>;
  favourites: readonly string[];
  history: Record<Universe, readonly string[]>;
  volume: number;
  hidden: boolean;
  autoNext: boolean;
  background: boolean;
}

export interface Deps {
  engine: AudioEngine;
  /** A published, visible track of either universe. */
  track(id: string): Track | undefined;
  /** The name of a collection as this reader may see it now. Saved queues keep the old one. */
  label?(context: Q.Context): string;
  /** What plays when a universe has no session yet. */
  defaultContext(universe: Universe): Q.Context | null;
  universe?: Universe;
  rng?: Q.Rng;
  now?: () => number;
  /** Returns a cancel function. */
  schedule?: (run: () => void, ms: number) => () => void;
}

export const RESTART_AFTER = 3;
export const FADE_MS = 450;
export const RETRY_MS = [1000, 3000] as const;
const MAX_SKIPS = 2;
const SEEK_TIMEOUT = 5000;
const HISTORY_MAX = 100;
const DOUBLE_TAP = 800;

/** Stands in for a track that is playing but may no longer be seen: gated by a changed setting, or unpublished. */
const unseen = (t: Track): Track => ({ id: t.id, universe: t.universe, title: 'Hidden track', artist: 'Soundtrack', albumId: '', album: HIDDEN_NOW, series: '', duration: t.duration, moods: [] });

const emptySession = (): Session => ({ queue: Q.EMPTY_QUEUE, position: 0 });

export function createPlayer(deps: Deps) {
  const { engine } = deps;
  const rng = deps.rng ?? Math.random;
  const now = deps.now ?? Date.now;
  const schedule = deps.schedule ?? ((run: () => void, ms: number) => { const t = setTimeout(run, ms); return () => clearTimeout(t); });

  const store = createStore<PlayerState>(() => ({
    universe: deps.universe ?? 'naruto',
    sessions: { naruto: emptySession(), boruto: emptySession() },
    status: 'idle', intent: 'pause', track: null, error: null, skipped: null, hidden: false, autoNext: true, over: null,
    favourites: [], history: { naruto: [], boruto: [] }, volume: 1, background: true,
  }));
  const progress = createStore<Progress>(() => ({ position: 0, duration: 0 }));

  /** Identifies the current load. Anything the engine says about another token is stale. */
  let token = 0;
  let issued = 0;
  /** The neighbours the engine was given, each with the queue that moving there leads to. */
  type Offer = Prepared & { queue: Q.QueueState };
  let offered: { previous: Offer | null; next: Offer | null } = { previous: null, next: null };
  /** The engine was told to stop at the end of the track. */
  let held = false;
  /** The engine holds the current track (false after a restore, a stop or a failure). */
  let loaded = false;
  let ready = false;
  let pendingSeek: number | null = null;
  let attempts = 0;
  let skips = 0;
  let automatic = false;
  let listened = 0;
  let recorded = false;
  let lastAdd: { id: string; at: number } | null = null;
  let cancelRetry = () => {};
  let cancelFade = () => {};
  let cancelSeek = () => {};

  const get = store.getState;
  const set = store.setState;
  const session = () => get().sessions[get().universe];
  const queue = () => session().queue;
  function patch(next: Partial<Session>, universe = get().universe) {
    set((s) => ({ sessions: { ...s.sessions, [universe]: { ...s.sessions[universe], ...next } } }));
    if (next.queue && universe === get().universe) offer();
  }
  const setQueue = (q: Q.QueueState) => { if (q !== queue()) patch({ queue: q }); };

  /** Tell the engine what is on either side of the current track, when that has changed. */
  function offer() {
    if (!loaded || !ready) return;
    const describe = (q: Q.QueueState | null, had: Offer | null): Offer | null => {
      const id = q?.current?.trackId;
      const track = id ? deps.track(id) : undefined;
      if (!q || !track) return null;
      return had?.track === track ? { ...had, queue: q } : { token: ++issued, track, queue: q };
    };
    const was = offered, wasHeld = held;
    held = !get().autoNext;
    // Held, nothing follows by itself: what the engine gets is what Next would bring.
    offered = { previous: describe(Q.goBack(queue()), was.previous), next: describe(Q.advance(queue(), held ? 'skip' : 'ended', rng), was.next) };
    if (held === wasHeld && offered.previous?.token === was.previous?.token && offered.next?.token === was.next?.token) return;
    const plain = (o: Offer | null) => o && { token: o.token, track: o.track };
    engine.prepare({ previous: plain(offered.previous), next: plain(offered.next), hold: held });
  }

  /** Stop was the last word: no player comes back until something is played. */
  let stopped = false;

  /** The current load, and everything prepared around it, no longer counts. */
  function abandon() { token = ++issued; loaded = false; ready = false; offered = { previous: null, next: null }; held = false; }

  function calm() { cancelRetry(); cancelFade(); cancelSeek(); }

  /** Make the engine play (or hold) the session's current track. The newest call always wins. */
  function load(position: number, opts: { retry?: boolean; auto?: boolean } = {}) {
    calm();
    abandon();
    pendingSeek = null;
    stopped = false;
    if (!opts.retry) { attempts = 0; automatic = !!opts.auto; if (!opts.auto) skips = 0; listened = 0; recorded = false; }
    const id = queue().current?.trackId;
    if (!id) { engine.unload(); set({ track: null, status: 'idle' }); return; }
    const track = deps.track(id);
    if (!track) { set({ track: null }); fail('unavailable'); return; }
    loaded = true;
    patch({ position });
    progress.setState({ position, duration: track.duration });
    set({ track, status: 'loading', error: null, over: null, ...(opts.auto || opts.retry ? {} : { skipped: null }) });
    engine.load({ token, track, position, play: get().intent === 'play' });
  }

  function fail(reason: Failure) {
    if (reason === 'network' && attempts < RETRY_MS.length) {
      loaded = false; ready = false; // the engine let go of it, so Play has to load again
      set({ status: 'buffering' });
      cancelRetry = schedule(() => load(progress.getState().position, { retry: true }), RETRY_MS[attempts]!);
      attempts++;
      return;
    }
    loaded = false;
    // Only a missing file is passed over, only when nobody chose it, and only twice in a row:
    // with no connection every track would fail, and the list would race to its end in silence.
    if (reason === 'unavailable' && automatic && skips < MAX_SKIPS) {
      const next = Q.advance({ ...queue(), repeat: queue().repeat === 'one' ? 'all' : queue().repeat }, 'skip', rng);
      if (next) {
        skips++;
        set({ skipped: get().track?.title ?? 'A track' });
        setQueue({ ...next, repeat: queue().repeat });
        load(0, { auto: true });
        return;
      }
    }
    abandon();
    engine.unload();
    set({ status: 'error', error: reason, intent: 'pause' });
  }

  function move(why: 'ended' | 'skip') {
    const follows = why === 'skip' || get().autoNext;
    const promised = held === !get().autoNext && (why === 'ended' || held || queue().repeat !== 'one') ? offered.next : null;
    const next = promised?.queue ?? Q.advance(queue(), follows ? why : 'skip', rng);
    abandon();
    if (next && follows) {
      set((s) => ({ skipped: null, intent: s.status === 'ended' ? 'play' : s.intent })); // Next after an end asks for music again
      setQueue(next); load(0, { auto: true });
      return;
    }
    if (!queue().current) return;
    if (!follows || next) { rest('track'); return; }
    // The end of the collection: wait, silent, at its first track.
    const context = queue().context;
    if (context) setQueue(Q.startContext(queue(), context, null, rng));
    rest('collection');
  }

  /** The music came to its own end: silent, at the start of what Play would bring. */
  function rest(over: 'track' | 'collection') {
    calm();
    engine.unload();
    let id = queue().current?.trackId;
    // Withdrawn while it sounded: Play would find nothing, so the next one takes its place.
    if (id && !deps.track(id)) { const next = Q.advance(queue(), 'skip', rng); if (next) { setQueue(next); id = next.current?.trackId; } }
    const track = (id && deps.track(id)) || get().track;
    patch({ position: 0 });
    progress.setState({ position: 0, duration: track?.duration ?? 0 });
    set({ track, status: 'ended', intent: 'pause', over });
  }

  /** The engine went to a neighbour by itself. Follow it, unless that neighbour has since been withdrawn. */
  function moved(to: number) {
    const hit = [offered.next, offered.previous].find((o) => o?.token === to);
    if (!hit) { move('ended'); return; }
    calm();
    abandon();
    token = to; loaded = true; ready = true; pendingSeek = null;
    attempts = 0; automatic = true; listened = 0; recorded = false;
    progress.setState({ position: 0, duration: hit.track.duration });
    set((s) => ({ track: hit.track, status: s.intent === 'play' ? 'playing' : 'paused', error: null, skipped: null, over: null }));
    patch({ queue: hit.queue, position: 0 });
  }

  function remember(position: number) {
    const delta = position - progress.getState().position;
    if (delta > 0 && delta < 2) listened += delta;
    const { track, universe } = get();
    if (recorded || !track) return;
    // Heard, not brushed past: half a minute, or half of a short track.
    if (listened < Math.min(30, progress.getState().duration / 2)) return;
    recorded = true;
    set((s) => ({ history: { ...s.history, [universe]: [track.id, ...s.history[universe].filter((x) => x !== track.id)].slice(0, HISTORY_MAX) } }));
  }

  function onEvent(e: EngineEvent) {
    if (e.token !== token) return;
    const s = get();
    switch (e.type) {
      case 'ready':
        ready = true; attempts = 0;
        progress.setState({ duration: e.duration || progress.getState().duration });
        if (pendingSeek !== null) { const to = pendingSeek; pendingSeek = null; seek(to); }
        else if (s.status === 'loading') set({ status: 'ready' });
        offer();
        break;
      case 'playing':
        // Play and pause can cross on the way: the listener's last word wins.
        if (s.intent === 'pause' && e.by !== 'system') { engine.pause(); break; }
        if (s.intent === 'pause') set({ intent: 'play' });
        skips = 0;
        if (s.status !== 'seeking') set({ status: 'playing' });
        break;
      case 'paused':
        if (e.by !== 'app') set({ intent: 'pause', status: 'paused' });
        else if (get().intent === 'pause' && s.status !== 'interrupted') set({ status: 'paused' });
        keepPosition();
        break;
      case 'buffering':
        if (s.intent === 'play' && s.status !== 'loading' && s.status !== 'seeking') set({ status: 'buffering' });
        break;
      case 'time':
        // Positions reported while a seek is on its way would pull the slider back.
        if (s.status === 'seeking') break;
        remember(e.position);
        progress.setState({ position: e.position });
        break;
      case 'seeked':
        cancelSeek();
        progress.setState({ position: e.position });
        keepPosition();
        if (s.status === 'seeking') set({ status: s.intent === 'play' ? 'playing' : 'paused' });
        break;
      case 'ended': move('ended'); break;
      case 'moved': moved(e.to); break;
      case 'interrupted': set({ status: 'interrupted' }); keepPosition(); break;
      case 'interruptionEnded':
        // Only if the listener still wants music: pausing during a call is an answer.
        if (s.status !== 'interrupted') break;
        if (s.intent === 'play') engine.play(); else set({ status: 'paused' });
        break;
      case 'error': fail(e.reason); break;
    }
  }
  const unsubscribe = engine.subscribe(onEvent);

  function keepPosition() { patch({ position: progress.getState().position }); }

  function play() {
    set({ intent: 'play' });
    if (loaded) { engine.play(); if (ready && get().status !== 'playing') set({ status: 'buffering' }); return; }
    const q = queue();
    if (!q.current) {
      const context = deps.defaultContext(get().universe);
      if (q.manual[0]) setQueue(Q.jumpToManual(q, q.manual[0].key));
      else if (context) setQueue(Q.startContext(q, context, null, rng));
      if (!queue().current) { set({ intent: 'pause', status: 'idle', track: null }); return; }
      load(0);
      return;
    }
    load(session().position);
  }

  function pause() {
    set({ intent: 'pause' });
    cancelRetry();
    cancelFade();
    if (loaded) engine.pause();
    keepPosition();
    const { status, track } = get();
    if (status === 'playing' || status === 'buffering' || status === 'interrupted') set({ status: 'paused' });
    else if (status === 'loading' && !loaded) set({ status: track ? 'paused' : 'idle' }); // stopped between two worlds
  }

  function seek(seconds: number) {
    const { duration } = progress.getState();
    const to = Math.max(0, Math.min(seconds, duration ? duration - 0.25 : seconds));
    progress.setState({ position: to });
    patch({ position: to });
    if (!loaded) return;
    if (!ready) { pendingSeek = to; return; }
    set({ status: 'seeking' });
    engine.seek(to);
    cancelSeek();
    const mine = token;
    cancelSeek = schedule(() => {
      if (mine === token && get().status === 'seeking') set({ status: get().intent === 'play' ? 'buffering' : 'paused' });
    }, SEEK_TIMEOUT);
  }

  function go(q: Q.QueueState) {
    if (q === queue()) return;
    abandon();
    setQueue(q);
    set({ intent: 'play' });
    load(0);
  }

  /** The same track added twice within a moment is a double tap, not a wish. */
  function add(id: string, how: typeof Q.enqueue): boolean {
    const at = now();
    const repeat = lastAdd?.id === id && at - lastAdd.at < DOUBLE_TAP;
    lastAdd = { id, at };
    if (repeat || !deps.track(id)) return false;
    setQueue(how(queue(), id));
    return true;
  }

  const actions = {
    /** Play a collection, from a chosen track or from its start. Choosing the current track only toggles it. */
    playFrom(context: Q.Context, trackId: string | null = null) {
      const q = queue();
      if (trackId && q.current?.trackId === trackId && q.context?.id === context.id && get().status !== 'idle') { actions.toggle(); return; }
      go(Q.startContext(q, context, trackId, rng));
    },
    shuffleAll(context: Q.Context) { go(Q.startContext({ ...queue(), shuffle: true }, context, null, rng)); },
    play, pause,
    toggle() { if (get().intent === 'play') pause(); else play(); },
    next() { move('skip'); },
    previous() {
      const q = progress.getState().position > RESTART_AFTER ? null : Q.goBack(queue());
      if (!q) { if (loaded) seek(0); else patch({ position: 0 }); return; }
      abandon();
      setQueue(q);
      load(0);
    },
    seek,
    retry() { set({ intent: 'play' }); load(session().position); },
    playNext: (id: string) => add(id, Q.playNext),
    enqueue: (id: string) => add(id, Q.enqueue),
    /** Edits to what comes next. None of them can touch the current sound. Returns what was taken out, for `putBack`. */
    editQueue(edit: (q: Q.QueueState) => Q.QueueState): Gone | null {
      const before = queue();
      const after = edit(before);
      if (after.current !== before.current) return null;
      setQueue(after);
      const gone = Q.lost(before, after);
      return gone && { ...gone, universe: get().universe };
    },
    /** Into the queue it came from, even if the listener has since crossed to the other world. */
    putBack(gone: Gone) { patch({ queue: Q.putBack(get().sessions[gone.universe].queue, gone) }, gone.universe); },
    jumpToManual: (key: string) => go(Q.jumpToManual(queue(), key)),
    jumpToUpcoming: (id: string) => go(Q.jumpToUpcoming(queue(), id)),
    toggleShuffle() { setQueue(Q.setShuffle(queue(), !queue().shuffle, rng)); },
    cycleRepeat() { setQueue({ ...queue(), repeat: Q.cycleRepeat(queue().repeat) }); },
    toggleFavourite(id: string) {
      set((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [id, ...s.favourites] }));
    },
    setVolume(volume: number) { const v = Math.max(0, Math.min(1, volume)); engine.setVolume(v); set({ volume: v }); },
    setHidden(hidden: boolean) { set({ hidden }); },
    setAutoNext(autoNext: boolean) { set({ autoNext }); offer(); },
    setBackground(background: boolean) { set({ background }); },
    /** End listening: silence, and no mini-player until something is played. The session is kept. */
    stop() {
      calm();
      keepPosition();
      abandon();
      engine.unload();
      stopped = true;
      set({ intent: 'pause', status: 'idle', over: null });
    },
    /**
     * Call once a move between universes has really happened, never when it is
     * merely offered. The old session is kept; the listener's wish (music or
     * silence) carries over.
     */
    switchUniverse(universe: Universe) {
      if (universe === get().universe) return;
      calm();
      keepPosition();
      const audible = loaded && get().intent === 'play';
      abandon();
      engine.prepare({ previous: null, next: null, hold: true }); // or the fading track could roll on into the next
      if (audible) engine.fadeOut(FADE_MS); else engine.unload();
      const next = get().sessions[universe];
      const id = next.queue.current?.trackId;
      const track = (id && deps.track(id)) || null;
      progress.setState({ position: next.position, duration: track?.duration ?? 0 });
      set({ universe, track, error: null, skipped: null, over: null, status: track && !stopped ? 'paused' : 'idle' });
      if (get().intent !== 'play') return;
      set({ status: 'loading' });
      cancelFade = schedule(() => {
        play();
        if (get().status === 'idle') engine.unload(); // nothing to play in this universe
      }, audible ? FADE_MS : 0);
    },
    /** The catalogue changed (published, removed, or newly gated). The sounding track finishes; the rest is tidied. */
    catalogueChanged() {
      const exists = (id: string) => !!deps.track(id);
      if (get().skipped) set({ skipped: null }); // its name may no longer be the reader's to know
      const now = queue().current?.trackId;
      // Paused, there is no sound to let finish.
      if (loaded && get().intent === 'pause' && now && !exists(now)) { calm(); abandon(); engine.unload(); }
      for (const u of ['naruto', 'boruto'] as const) {
        const s = get().sessions[u];
        const queueNow = Q.prune(s.queue, exists);
        const gone = queueNow.current && !exists(queueNow.current.trackId);
        if (gone && !(u === get().universe && loaded)) {
          const next = Q.advance(queueNow, 'skip', rng);
          patch({ queue: next ?? { ...queueNow, context: null, order: [], index: -1, current: null }, position: 0 }, u);
        } else patch({ queue: queueNow }, u);
        const { context } = get().sessions[u].queue;
        const label = context && deps.label?.(context);
        if (context && label && label !== context.label) patch({ queue: { ...get().sessions[u].queue, context: { ...context, label } } }, u);
      }
      const id = queue().current?.trackId;
      if (loaded) { const was = get().track; const t = (id && deps.track(id)) || (was && unseen(was)); if (t) set({ track: t }); return; }
      const track = (id && deps.track(id)) || null;
      set({ track, ...(track ? {} : { status: 'idle' as const, error: null }) });
      if (track && ['ready', 'loading', 'seeking'].includes(get().status) && get().intent === 'pause') set({ status: 'paused' });
      progress.setState({ position: session().position, duration: track?.duration ?? 0 });
    },
    save(): Saved {
      const { sessions, favourites, history, volume, hidden, autoNext, background, universe } = get();
      return { v: 1, sessions: { ...sessions, [universe]: { ...sessions[universe], position: progress.getState().position } }, favourites, history, volume, hidden, autoNext, background };
    },
    /** Bring back where the listener was: silent, waiting for Play. Anything unusable is dropped, never thrown. */
    restore(raw: unknown) {
      const saved = readSaved(raw);
      if (!saved) return;
      const { v: _v, ...rest } = saved;
      set({ ...rest, intent: 'pause' });
      engine.setVolume(rest.volume);
      actions.catalogueChanged();
      if (get().track) set({ status: 'paused' });
    },
    destroy() { calm(); unsubscribe(); engine.unload(); },
  };
  return { store, progress, ...actions };
}
export type Player = ReturnType<typeof createPlayer>;

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((i): i is string => typeof i === 'string') : []);
const positive = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0);

function readCurrent(x: unknown): Q.Current | null {
  return isObject(x) && typeof x.trackId === 'string' ? { trackId: x.trackId, from: x.from === 'manual' ? 'manual' : 'context' } : null;
}
function readSession(raw: unknown): Session {
  if (!isObject(raw) || !isObject(raw.queue)) return emptySession();
  const q = raw.queue;
  const ctx = isObject(q.context) && typeof q.context.id === 'string'
    ? { id: q.context.id, label: String(q.context.label ?? ''), trackIds: strings(q.context.trackIds) } : null;
  const order = ctx ? strings(q.order) : [];
  const index = typeof q.index === 'number' && Number.isInteger(q.index) && q.index >= -1 && q.index < order.length ? q.index : -1;
  const manual = (Array.isArray(q.manual) ? q.manual : []).filter(isObject)
    .filter((m) => typeof m.trackId === 'string').map((m, i) => ({ key: `q${i + 1}`, trackId: m.trackId as string }));
  const current = readCurrent(q.current);
  return {
    position: positive(raw.position),
    queue: {
      context: ctx, order, index, manual, nextKey: manual.length + 1,
      current: current?.from === 'context' && order[index] !== current.trackId ? null : current,
      trail: [], // what was heard before a restart is history, not something Previous returns to
      shuffle: q.shuffle === true, repeat: q.repeat === 'all' || q.repeat === 'one' ? q.repeat : 'off',
    },
  };
}
export function readSaved(raw: unknown): Saved | null {
  if (!isObject(raw) || raw.v !== 1 || !isObject(raw.sessions)) return null;
  const history = isObject(raw.history) ? raw.history : {};
  return {
    v: 1,
    sessions: { naruto: readSession(raw.sessions.naruto), boruto: readSession(raw.sessions.boruto) },
    favourites: [...new Set(strings(raw.favourites))],
    history: { naruto: strings(history.naruto).slice(0, HISTORY_MAX), boruto: strings(history.boruto).slice(0, HISTORY_MAX) },
    volume: typeof raw.volume === 'number' && raw.volume >= 0 && raw.volume <= 1 ? raw.volume : 1,
    hidden: raw.hidden === true,
    autoNext: raw.autoNext !== false,
    background: raw.background !== false,
  };
}
