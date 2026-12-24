import { isBorutoRevealed, type BorutoProgress } from '../../../boruto/content/spoilers.ts';
import type { ReaderProgress } from '../../../database/types.ts';
import { borutoAccess } from '../../../universe/access.ts';
import { isRevealed } from '../../spoilers/spoilers.ts';
import type { Track } from '../core/types.ts';

import { HIDDEN_ALBUM } from './hidden.ts';
import type { Album, CatalogueTrack, SoundtrackCatalogue } from './schema.ts';

export interface Reader { naruto: ReaderProgress; boruto: BorutoProgress }

const revealed = (t: CatalogueTrack, r: Reader) =>
  t.universe === 'boruto' ? isBorutoRevealed(t.gate, r.boruto) : isRevealed(t.gate, r.naruto);

/**
 * The track as this reader may see it. Both worlds' own spoiler engines
 * decide; this only composes them. A disguised track keeps its sound and its
 * length and loses every word and picture that could tell.
 */
export function present(track: CatalogueTrack, reader: Reader): Track | null {
  if (track.universe === 'boruto' && !borutoAccess(reader.naruto).open) return null;
  const { rights: _rights, gate: _gate, safeTitle, ...open } = track;
  if (revealed(track, reader)) return open;
  if (!safeTitle) return null;
  return {
    id: track.id, universe: track.universe, title: safeTitle, artist: track.artist,
    albumId: track.albumId, album: HIDDEN_ALBUM, series: track.series, duration: track.duration, moods: [],
    ...(track.number ? { number: track.number } : {}),
  };
}

export function presentCatalogue(c: SoundtrackCatalogue, reader: Reader): { tracks: Track[]; albums: Album[] } {
  const seen = new Map<string, Track>();
  const open = new Set<string>();
  const home = new Map(c.albums.map((a) => [a.id, a]));
  for (const t of c.tracks) {
    const shown = present(t, reader);
    if (!shown) continue;
    if (!revealed(t, reader)) { seen.set(t.id, shown); continue; }
    open.add(t.albumId);
    const cover = shown.art ? undefined : home.get(t.albumId);
    seen.set(t.id, cover?.art ? { ...shown, art: cover.art, ...(cover.tint ? { tint: cover.tint } : {}) } : shown);
  }
  const albums = c.albums.flatMap((a): Album[] => {
    const trackIds = a.trackIds.filter((id) => seen.has(id));
    if (!trackIds.length) return [];
    // An album known only through disguised tracks is disguised too: its name and cover can tell as much as a title.
    return [open.has(a.id) ? { ...a, trackIds } : { id: a.id, universe: a.universe, title: HIDDEN_ALBUM, trackIds }];
  });
  // Album order is the catalogue's order, so "Play all" follows the records.
  const order = new Map(albums.flatMap((a) => a.trackIds).map((id, i) => [id, i]));
  const tracks = [...seen.values()].sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9));
  return { tracks, albums };
}
