import { isHiddenAlbum } from './catalogue/hidden.ts';
import type { Album } from './catalogue/schema.ts';
import type { Context } from './core/queue.ts';
import type { Track, Universe } from './core/types.ts';
import { albumContext, allContext } from './library.ts';

export interface HomeInput {
  universe: Universe;
  tracks: readonly Track[];
  albums: readonly Album[];
  /** The track this world's queue stands on. */
  currentId: string | undefined;
  playing: boolean;
  position: number;
  history: readonly string[];
}
export interface HomeMusic {
  /** `empty`: nothing to hear yet. `new`: never listened. `resume`: something to go on with. `playing`: it is on now. */
  state: 'empty' | 'new' | 'resume' | 'playing';
  track?: Track;
  position: number;
  /** The record in front, then the rest of the shelf. */
  albums: Album[];
  /** What the main button starts; null when the player simply goes on. */
  start: { context: Context; trackId: string | null } | null;
}

/** What Home offers this listener. Reads the player and the catalogue, changes neither. */
export function homeMusic(input: HomeInput): HomeMusic {
  const { universe } = input;
  const tracks = input.tracks.filter((t) => t.universe === universe);
  if (!tracks.length) return { state: 'empty', position: 0, albums: [], start: null };
  const own = input.albums.filter((a) => a.universe === universe && !isHiddenAlbum(a.id, a.title));
  const byId = new Map(tracks.map((t) => [t.id, t]));
  const current = input.currentId ? byId.get(input.currentId) : undefined;
  if (current) return { state: input.playing ? 'playing' : 'resume', track: current, position: input.position, albums: shelf(own, current.albumId), start: null };

  const lastId = input.history.find((id) => byId.has(id));
  const last = lastId ? byId.get(lastId) : undefined;
  const all = allContext(universe, tracks);
  if (last) {
    const home = input.albums.find((a) => a.id === last.albumId);
    return { state: 'resume', track: last, position: 0, albums: shelf(own, last.albumId), start: { context: home ? albumContext(home) : all, trackId: last.id } };
  }
  return { state: 'new', position: 0, albums: shelf(own), start: { context: all, trackId: null } };
}

/** The album in front, then those that follow it in the catalogue; albums still without a cover go last. */
function shelf(albums: readonly Album[], front?: string): Album[] {
  const at = Math.max(0, albums.findIndex((a) => a.id === front));
  const turned = [...albums.slice(at), ...albums.slice(0, at)];
  const [first, ...rest] = front && albums[at]?.id === front ? turned : [undefined, ...turned];
  return [...(first ? [first] : []), ...rest.filter((a) => a?.art), ...rest.filter((a) => a && !a.art)] as Album[];
}
