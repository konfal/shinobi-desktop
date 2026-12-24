import type { Player } from '../core/controller.ts';

interface Deps { session?: MediaSession; art: (name: string | undefined) => string | undefined; describe?: (d: MediaMetadataInit) => MediaMetadata }

/** Media keys and the system's own media controls: one more view of the same player. Returns the undo. */
export function bindMediaSession(player: Player, { session = globalThis.navigator?.mediaSession, art, describe = (d) => new MediaMetadata(d) }: Deps): () => void {
  if (!session) return () => {};
  const actions: Partial<Record<MediaSessionAction, MediaSessionActionHandler>> = {
    play: () => player.play(), pause: () => player.pause(), nexttrack: () => player.next(), previoustrack: () => player.previous(),
    seekto: (d) => { if (d.seekTime !== undefined) player.seek(d.seekTime); },
  };
  for (const [name, run] of Object.entries(actions)) session.setActionHandler(name as MediaSessionAction, run);
  const stop = player.store.subscribe((s, was) => {
    if (s.track !== was.track) {
      const src = art(s.track?.art);
      session.metadata = s.track ? describe({ title: s.track.title, artist: s.track.artist, album: s.track.album, artwork: src ? [{ src }] : [] }) : null;
    }
    if (s.status === was.status && s.track === was.track) return;
    session.playbackState = s.status === 'idle' ? 'none' : s.intent === 'play' ? 'playing' : 'paused';
    const { position, duration } = player.progress.getState();
    if (duration > 0) session.setPositionState({ duration, position: Math.max(0, Math.min(position, duration)), playbackRate: 1 });
  });
  return () => { stop(); for (const name of Object.keys(actions)) session.setActionHandler(name as MediaSessionAction, null); };
}
