import { useMemo, useState } from 'react';

import type { Track } from '../core/types';
import { selectLibrary } from '../library';
import { soundtracks, usePlayer, useVisible } from '../player';

/** The player's own library: browses the visible catalogue independently of the queue and of the full page's filters. */
export function usePanelLibrary() {
  const { tracks, albums: every } = useVisible();
  const universe = usePlayer((s) => s.universe);
  const playing = usePlayer((s) => (s.status === 'idle' ? null : s.track));
  const favourites = usePlayer((s) => s.favourites);
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState(false);
  const [album, setAlbum] = useState<string | null>(null);
  const albums = useMemo(() => every.filter((a) => a.universe === universe), [every, universe]);
  // An album can be taken down, or hidden by a spoiler setting, while it is chosen here.
  const chosen = album && albums.some((a) => a.id === album) ? album : null;
  const lib = useMemo(() => selectLibrary({
    universe, tracks, albums, favourites, history: [], sort: 'default', filter: saved ? 'favourites' : chosen ? `album:${chosen}` : 'all', query,
  }), [universe, tracks, albums, favourites, saved, chosen, query]);
  const current = playing?.id;
  const at = useMemo(() => (current ? lib.shown.findIndex((t) => t.id === current) : -1), [lib, current]);
  function play(track: Track) {
    if (soundtracks.store.getState().track?.id === track.id) {
      soundtracks.seek(0);
      soundtracks.play();
    } else soundtracks.playFrom(lib.contextFor(track), track.id);
  }
  return {
    tracks: lib.shown, context: lib.context, current, /** Its row here; -1 when this list leaves it out. */ at, play, query, setQuery, /** Whether its album may be named here. */ found: !!playing?.albumId, saved, albums, album: chosen,
    setSaved: (on: boolean) => { setSaved(on); if (on) setAlbum(null); },
    setAlbum: (id: string | null) => { setAlbum(id); setSaved(false); },
    /** The listener asked to see the current track here, so what hid it steps aside. */
    showCurrent: () => { if (!playing?.albumId) return; setQuery(''); setSaved(false); setAlbum(playing.albumId); },
  };
}
