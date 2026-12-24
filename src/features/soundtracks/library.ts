import type { Album } from './catalogue/schema.ts';
import type { Context } from './core/queue.ts';
import { searchTracks } from './core/search.ts';
import type { Mood, Track, Universe } from './core/types.ts';

export type Filter = 'all' | 'favourites' | 'recent' | Mood | `album:${string}`;
export type Sort = 'default' | 'title' | 'recent' | 'added';
export const MOODS: readonly { id: Mood; label: string }[] = [
  { id: 'peaceful', label: 'Peaceful' }, { id: 'emotional', label: 'Emotional' }, { id: 'battle', label: 'Battle' }, { id: 'mystery', label: 'Mystery' },
];
export const SORTS: readonly { id: Sort; label: string }[] = [
  { id: 'default', label: 'Album order' }, { id: 'title', label: 'A to Z' }, { id: 'recent', label: 'Recently played' }, { id: 'added', label: 'Recently added' },
];

export interface LibraryInput {
  universe: Universe;
  tracks: readonly Track[];
  albums: readonly Album[];
  filter: Filter;
  sort: Sort;
  query: string;
  favourites: readonly string[];
  history: readonly string[];
}
export interface LibraryView {
  shown: Track[];
  context: Context;
  /** The collection a tap on this track starts. */
  contextFor(track: Track): Context;
}

export const allContext = (universe: Universe, tracks: readonly Track[]): Context =>
  ({ id: `all:${universe}`, label: 'All soundtracks', trackIds: tracks.filter((t) => t.universe === universe).map((t) => t.id) });
export const albumContext = (a: Album): Context => ({ id: `album:${a.id}`, label: a.title, trackIds: a.trackIds });

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
const rank = (ids: readonly string[]) => { const m = new Map(ids.map((id, i) => [id, i])); return (t: Track) => m.get(t.id) ?? Infinity; };

/** What the library shows and what playing from it means. Never touches the queue. */
export function selectLibrary(input: LibraryInput): LibraryView {
  const { universe, filter, sort, query } = input;
  const all = input.tracks.filter((t) => t.universe === universe);
  const album = filter.startsWith('album:') ? input.albums.find((a) => `album:${a.id}` === filter) : undefined;
  let list: Track[];
  if (filter === 'all') list = all;
  else if (filter === 'favourites') {
    const at = rank(input.favourites);
    list = all.filter((t) => at(t) !== Infinity).sort((a, b) => at(a) - at(b));
  } else if (filter === 'recent') {
    const at = rank([...new Set(input.history)]);
    list = all.filter((t) => at(t) !== Infinity).sort((a, b) => at(a) - at(b));
  } else if (filter.startsWith('album:')) list = album ? all.filter((t) => album.trackIds.includes(t.id)) : [];
  else list = all.filter((t) => t.moods.includes(filter as Mood));

  if (sort === 'title') list = [...list].sort((a, b) => collator.compare(a.title, b.title));
  if (sort === 'recent') { const at = rank(input.history); list = [...list].sort((a, b) => (at(a) === at(b) ? 0 : at(a) - at(b))); }
  if (sort === 'added') list = [...list].sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? ''));

  const context: Context = {
    ...(filter === 'all' ? allContext(universe, all) : album ? albumContext(album)
      : { id: `${filter}:${universe}`, label: filter === 'favourites' ? 'Favourites' : filter === 'recent' ? 'Recently played' : MOODS.find((m) => m.id === filter)?.label ?? 'Album' }),
    trackIds: list.map((t) => t.id),
  };
  const searching = query.trim().length > 0;
  return {
    shown: searching ? searchTracks(list, query) : list,
    context,
    // A half-typed word's matches are not a collection, so a hit plays on through its album.
    contextFor(track) {
      if (!searching || filter !== 'all') return context;
      const home = input.albums.find((a) => a.id === track.albumId);
      return home ? albumContext(home) : context;
    },
  };
}

/** Moods worth offering: those some track really has. */
export const moodsIn = (tracks: readonly Track[], universe: Universe) => {
  const has = new Set(tracks.flatMap((t) => (t.universe === universe ? t.moods : [])));
  return MOODS.filter((m) => has.has(m.id));
};

export interface AlbumFacts { count: number; seconds: number; /** Most of the album first. */ composers: string[]; series: string }
export function albumFacts(album: Album, tracks: readonly Track[]): AlbumFacts {
  const ids = new Set(album.trackIds), own = tracks.filter((t) => ids.has(t.id)), by = new Map<string, number>();
  for (const t of own) by.set(t.artist, (by.get(t.artist) ?? 0) + 1);
  return { count: own.length, seconds: own.reduce((s, t) => s + t.duration, 0), composers: [...by].sort((a, b) => b[1] - a[1]).map(([name]) => name), series: own[0]?.series ?? '' };
}

/** What an address like /soundtracks/<id> shows. */
export interface Collection { id: string; filter: Filter; title: string; album?: Album }
export function collectionOf(id: string, universe: Universe, albums: readonly Album[]): Collection | null {
  if (id === 'favourites' || id === 'recent') return { id, filter: id, title: id === 'recent' ? 'Recently played' : 'Favourites' };
  const mood = id.startsWith('mood-') ? MOODS.find((m) => `mood-${m.id}` === id) : undefined;
  if (mood) return { id, filter: mood.id, title: mood.label };
  const album = albums.find((a) => a.id === id && a.universe === universe);
  return album ? { id, filter: `album:${album.id}`, title: album.title, album } : null;
}
/** The address of the collection a queue came from; null for the whole library. */
export function placeOfContext(id: string | undefined): string | null {
  const [kind, rest] = (id ?? '').split(':');
  if (kind === 'album') return rest || null;
  if (kind === 'favourites' || kind === 'recent') return kind;
  return MOODS.some((m) => m.id === kind) ? `mood-${kind}` : null;
}

/** Where the listener is taken to see the current track in its list. Always somewhere that holds it, and never through a search or filter. */
export function whereToShow(track: Track, contextId: string | undefined, favourites: readonly string[]): string | null {
  const place = placeOfContext(contextId);
  if (place === 'favourites' && favourites.includes(track.id)) return place;
  if (place?.startsWith('mood-') && track.moods.some((m) => place === `mood-${m}`)) return place;
  return track.albumId || null;
}

/** Albums whose name, in either language, answers a search. */
export function findAlbums(query: string, albums: readonly Album[], universe: Universe): Album[] {
  if (!query.trim()) return [];
  const own = albums.filter((a) => a.universe === universe), byId = new Map(own.map((a) => [a.id, a]));
  const names = own.map((a): Track => ({ id: a.id, universe, title: a.title, ...(a.nativeTitle ? { nativeTitle: a.nativeTitle } : {}), artist: '', albumId: '', album: '', series: '', duration: 0, moods: [] }));
  return searchTracks(names, query).flatMap((t) => byId.get(t.id) ?? []);
}

/** Whether a world has anything to hear for this reader. */
export const soundtracksAvailable = (tracks: readonly Track[], universe: Universe) => tracks.some((t) => t.universe === universe);
/** A search that is asking for music. */
export const musicQuery = (query: string) => {
  const q = query.trim().toLowerCase();
  return q.length >= 3 && ['music', 'ost', 'soundtracks', 'songs', 'score'].some((w) => w.startsWith(q));
};
