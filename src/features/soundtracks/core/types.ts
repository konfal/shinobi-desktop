export type Universe = 'naruto' | 'boruto';
export type Mood = 'emotional' | 'battle' | 'peaceful' | 'mystery';

/** One published soundtrack, as the player needs it. Storage and gating live in the catalogue. */
export interface Track {
  id: string;
  universe: Universe;
  title: string;
  /** Japanese or romanised title, and other names people search by. */
  nativeTitle?: string;
  altTitles?: readonly string[];
  artist: string;
  albumId: string;
  album: string;
  series: string;
  number?: number;
  /** Seconds. The engine's own measurement replaces it once loaded. */
  duration: number;
  moods: readonly Mood[];
  art?: string;
  /** The artwork's own colour, as #rrggbb. Pages borrow it for their atmosphere. */
  tint?: string;
  /** Focal point of the artwork, 0–1. */
  focus?: { x: number; y: number };
  addedAt?: string;
}

/**
 * What a platform provides: one audible player. `load` replaces whatever was
 * playing. Every event carries the token of the load it belongs to, so the
 * controller can ignore anything from a track that is no longer wanted.
 */
export interface Prepared { token: number; track: Track }

export interface AudioEngine {
  load(request: { token: number; track: Track; position: number; play: boolean }): void;
  /**
   * What sits either side of the current track, so the engine can move there
   * without a gap, or from the lock screen. Replaces the last answer; a `load`
   * or `unload` clears it. An engine that cannot move by itself may ignore it.
   *
   * `hold`: at the end of the track, stop there and report `ended`. `next` is
   * then only for someone who asks for it, on the lock screen for example.
   */
  prepare(around: { previous: Prepared | null; next: Prepared | null; hold: boolean }): void;
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  setVolume(volume: number): void;
  /** Fade the current sound out and pause it. A later `load` cancels the fade. */
  fadeOut(ms: number): void;
  /** Release the audio. */
  unload(): void;
  /** What the phone's lock screen shows and controls; null takes it away. Where the system has its own way (the desktop), left out. */
  controls?(track: Track | null): void;
  subscribe(listener: (event: EngineEvent) => void): () => void;
}

export type EngineEvent = { token: number } & (
  | { type: 'ready'; duration: number }
  /** `system`: sound that came back without the app asking: a call ended, or Play on the lock screen. */
  | { type: 'playing'; by?: 'system' }
  /**
   * `system`: the lock screen or a media key. `noisy`: headphones or Bluetooth went away.
   * Report only a pause that still holds: a late notice about one already undone would stop the music.
   */
  | { type: 'paused'; by: 'app' | 'system' | 'noisy' }
  | { type: 'buffering' }
  | { type: 'time'; position: number }
  | { type: 'seeked'; position: number }
  | { type: 'ended' }
  /** The engine has already gone to the prepared track whose token is `to`. */
  | { type: 'moved'; to: number }
  | { type: 'interrupted' }
  | { type: 'interruptionEnded' }
  | { type: 'error'; reason: Failure }
);
export type Failure = 'network' | 'unavailable';

/** What the audio is doing. What the listener wants is `intent`, kept apart. */
export type Status = 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'seeking' | 'ended' | 'interrupted' | 'error';
