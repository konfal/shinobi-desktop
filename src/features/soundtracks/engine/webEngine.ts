import type { AudioEngine, EngineEvent, Failure, Prepared, Track } from '../core/types.ts';

import { SourceError, type SourceResolver } from './source.ts';

interface Deps {
  resolve: SourceResolver;
  element?: () => HTMLAudioElement;
  schedule?: (run: () => void, ms: number) => () => void;
}
interface Deck { el: HTMLAudioElement; token: number; track: Track | null; live: boolean; startAt: number; renewed: boolean; run: number }

/** No sound for this long is treated as a lost connection. */
export const STALL_MS = 15_000;
const FADE_STEP = 40;

/**
 * Desktop sound: two <audio> elements for the life of the window. One is
 * heard; the other already holds what comes next, so it can start the moment
 * the first one ends.
 */
export function createWebEngine(deps: Deps): AudioEngine {
  const schedule = deps.schedule ?? ((run: () => void, ms: number) => { const t = setTimeout(run, ms); return () => clearTimeout(t); });
  const element = deps.element ?? (() => new Audio());
  const listeners = new Set<(e: EngineEvent) => void>();
  let active: Deck | null = null;
  let spare: Deck | null = null;
  let wanted = false;
  let volume = 1;
  /** Stop at the end of the track, whatever is prepared. */
  let hold = false;
  let cancelStall: (() => void) | null = null;
  let cancelFade: (() => void) | null = null;

  const emit = (e: EngineEvent) => listeners.forEach((l) => l(e));
  function calmStall() { cancelStall?.(); cancelStall = null; }
  function watchStall() { cancelStall ??= schedule(() => { cancelStall = null; fail('network'); }, STALL_MS); }
  function stopFade() { cancelFade?.(); if (cancelFade && active) active.el.volume = volume; cancelFade = null; }

  function deck(): Deck {
    const el = element();
    el.preload = 'auto'; el.volume = volume;
    const d: Deck = { el, token: -1, track: null, live: false, startAt: 0, renewed: false, run: 0 };
    /** Heard only from the element in use, and only about the track it was last given. */
    const on = (type: string, run: () => void) => el.addEventListener(type, () => { if (d === active && d.live) run(); });
    el.addEventListener('loadedmetadata', () => {
      if (!d.track || d.live) return;
      d.live = true;
      if (d.startAt) el.currentTime = d.startAt;
      if (d === active) becomeReady(d);
    });
    el.addEventListener('error', () => broken(d));
    on('playing', () => { calmStall(); emit({ token: d.token, type: 'playing' }); });
    // The event is queued: by the time it arrives, Play may have been pressed again. Only a pause that still holds is news.
    on('pause', () => {
      if (!el.paused || el.ended) return;
      const by = wanted ? 'system' : 'app';
      wanted = false; calmStall();
      emit({ token: d.token, type: 'paused', by });
    });
    on('waiting', () => { if (wanted) { watchStall(); emit({ token: d.token, type: 'buffering' }); } });
    on('timeupdate', () => { if (!el.seeking) emit({ token: d.token, type: 'time', position: el.currentTime }); });
    on('seeked', () => emit({ token: d.token, type: 'seeked', position: el.currentTime }));
    on('ended', ended);
    return d;
  }
  function both(): [Deck, Deck] { active ??= deck(); spare ??= deck(); return [active, spare]; }

  function empty(d: Deck) {
    d.run++; d.track = null; d.live = false; d.startAt = 0; d.renewed = false; d.token = -1;
    d.el.pause();
    if (d.el.src) { d.el.removeAttribute('src'); d.el.load(); }
  }
  async function fill(d: Deck, { token, track }: Prepared, position: number) {
    const run = ++d.run;
    d.token = token; d.track = track; d.live = false; d.startAt = position;
    try {
      const url = await deps.resolve.resolve(track.id);
      if (run === d.run) d.el.src = url;
    } catch (e) {
      if (run !== d.run) return;
      if (d === active) fail(e instanceof SourceError ? e.reason : 'network'); else empty(d);
    }
  }
  function broken(d: Deck) {
    if (!d.track || !d.el.error) return;
    deps.resolve.forget(d.track.id);
    if (d !== active) { empty(d); return; }
    if (d.el.error.code === 2) { fail('network'); return; }
    if (d.renewed) { fail('unavailable'); return; }
    // An address that has run out looks like a file that cannot be read. A new one settles which it was.
    const { track, token } = d, at = d.live ? d.el.currentTime : d.startAt;
    d.renewed = true;
    if (wanted) watchStall();
    void fill(d, { token, track }, at);
  }
  function fail(reason: Failure) {
    calmStall();
    if (!active) return;
    const { token, track } = active;
    if (reason === 'network' && track) deps.resolve.forget(track.id);
    empty(active);
    emit({ token, type: 'error', reason });
  }

  function becomeReady(d: Deck) {
    emit({ token: d.token, type: 'ready', duration: d.el.duration });
    if (wanted) start(d); else calmStall();
  }
  function start(d: Deck) {
    void d.el.play().catch((e: Error) => {
      if (e.name !== 'NotAllowedError' || d !== active || !wanted) return;
      wanted = false; calmStall();
      emit({ token: d.token, type: 'paused', by: 'system' });
    });
  }
  function swap() { const was = active!; active = spare; spare = was; empty(was); return active!; }

  function ended() {
    calmStall();
    const from = active!.token;
    if (!wanted || hold || !spare?.live) { emit({ token: from, type: 'ended' }); return; }
    const d = swap();
    start(d);
    emit({ token: from, type: 'moved', to: d.token });
  }

  return {
    load({ token, track, position, play }) {
      const [, waiting] = both();
      calmStall(); stopFade();
      wanted = play; hold = false;
      if (play) watchStall();
      if (waiting.live && waiting.track?.id === track.id && position === 0) {
        const d = swap();
        d.token = token;
        void Promise.resolve().then(() => { if (d === active && d.token === token) becomeReady(d); });
        return;
      }
      empty(active!); empty(waiting);
      void fill(active!, { token, track }, position);
    },
    prepare({ next, hold: stop }) {
      hold = stop;
      const [, d] = both();
      if (!next) { empty(d); return; }
      if (d.track?.id === next.track.id) { d.token = next.token; return; }
      empty(d);
      void fill(d, next, 0);
    },
    play() { wanted = true; stopFade(); if (active?.live) { if (active.el.paused) watchStall(); start(active); } },
    pause() { wanted = false; calmStall(); active?.el.pause(); },
    seek(seconds) { if (active?.live) active.el.currentTime = seconds; },
    setVolume(v) { volume = v; if (spare) spare.el.volume = v; if (active && !cancelFade) active.el.volume = v; },
    fadeOut(ms) {
      calmStall(); stopFade();
      wanted = false;
      const d = active;
      if (!d) return;
      const steps = Math.max(1, Math.round(ms / FADE_STEP));
      const step = (n: number) => {
        if (n >= steps) { d.el.pause(); cancelFade = null; d.el.volume = volume; return; }
        d.el.volume = volume * (1 - n / steps);
        cancelFade = schedule(() => step(n + 1), FADE_STEP);
      };
      step(0);
    },
    unload() { wanted = false; calmStall(); stopFade(); if (active) empty(active); if (spare) empty(spare); },
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
  };
}
