import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { Album } from '@/features/soundtracks/catalogue/schema';
import type { Universe } from '@/features/soundtracks/core/types';
import { findAlbums, moodsIn, SORTS, type Filter } from '@/features/soundtracks/library';
import { usePlayer, useVisible } from '@/features/soundtracks/player';
import { changeView, useLibrary, useLibraryView } from '@/features/soundtracks/ui/libraryView';
import { tracksCount } from '@/features/soundtracks/ui/words';

import { Link } from '../router/router';
import { formatRoute } from '../router/routes';
import { Select } from '../ui/Select';

import { AlbumCard } from './AlbumCard';
import { libraryRoute, lightUp, showCurrent, useKeptScroll } from './desk';
import { Empty } from './Empty';
import { Glyph } from './glyphs';
import { PlayButtons } from './kit';
import { MusicSettings } from './MusicSettings';
import { SearchBox } from './SearchBox';
import { TrackTable } from './TrackTable';

const ORDERS = SORTS.map((s) => ({ value: s.id, label: s.label }));

/** One world's soundtracks. Browsing never touches the music; only Play, Shuffle and choosing a track do. */
export function LibraryPage({ universe }: { universe: Universe }) {
  const lib = useLibrary(universe);
  const view = useLibraryView((s) => s[universe]);
  const everything = useVisible();
  const own = useMemo(() => everything.albums.filter((a) => a.universe === universe), [everything, universe]);
  const total = useMemo(() => everything.tracks.filter((t) => t.universe === universe).length, [everything, universe]);
  const moods = useMemo(() => moodsIn(everything.tracks, universe), [everything, universe]);
  const query = view.query.trim();
  const albums = useMemo(() => (query ? findAlbums(query, own, universe) : own), [query, own, universe]);
  const current = usePlayer((s) => (s.status !== 'idle' && s.universe === universe ? s.track?.id : undefined));
  const page = useRef<HTMLDivElement>(null);
  useKeptScroll(page, formatRoute(libraryRoute(universe)));
  const set = (v: Parameters<typeof changeView>[1]) => changeView(universe, v);
  return (
    <div className="dlib" ref={page}>
      <header className="dlib__head">
        <div><h1>Soundtracks</h1>{total ? <p>{universe === 'naruto' ? 'Naruto' : 'Boruto'} · {own.length} {own.length === 1 ? 'album' : 'albums'} · {tracksCount(total)}</p> : null}</div>
        {total ? <PlayButtons context={lib.context} name={view.filter === 'all' ? 'Play all' : 'Play'} /> : null}
        <MusicSettings />
      </header>
      {total ? <>
        <SearchBox value={view.query} onChange={(query) => set({ query })} placeholder="Title, composer, album or mood" />
        {query ? null : <Yours universe={universe} />}
        {albums.length ? <Shelf albums={albums} universe={universe} found={!!query} /> : null}
        <div className="dlib__line">
          <h2 aria-live="polite">{query ? `${tracksCount(lib.shown.length)} found` : 'All tracks'}</h2>
          {moods.length ? <div className="st-chips" role="group" aria-label="Mood">{[{ id: 'all' as Filter, label: 'All moods' }, ...moods].map((f) => <button type="button" key={f.id} aria-pressed={view.filter === f.id} onClick={() => set({ filter: f.id })}>{view.filter === f.id ? <Glyph name="check" size={13} /> : null}{f.label}</button>)}</div> : null}
          <span className="dlib__end">
            {current ? <button type="button" className="st-link" onClick={() => (lib.shown.some((t) => t.id === current) ? lightUp(current) : showCurrent())}><Glyph name="locate" size={16} />Current track</button> : null}
            <Select label="Sort tracks" value={view.sort} options={ORDERS} onChange={(sort) => set({ sort })} className="dlib__sort" />
          </span>
        </div>
      </> : null}
      {lib.shown.length ? <TrackTable tracks={lib.shown} contextFor={lib.contextFor} />
        : query && total ? <Empty mark="無" title={`No tracks match “${query}”`} body="Try a composer, an album, or a Japanese title." action={{ label: 'Clear search', run: () => set({ query: '' }) }} />
          : total ? <Empty mark="音" title="Nothing here yet" body="No track has been given this mood." action={{ label: 'Show all moods', run: () => set({ filter: 'all' }) }} />
            : <Empty mark="音" title="No soundtracks here yet" body="Music will appear here as it is added." />}
    </div>
  );
}

/** The listener's own two collections. Always there, so they can be found before there is anything in them. */
function Yours({ universe }: { universe: Universe }) {
  const { tracks } = useVisible();
  const favourites = usePlayer((s) => s.favourites), history = usePlayer((s) => s.history[universe]);
  const [liked, heard] = useMemo(() => {
    const own = new Set(tracks.filter((t) => t.universe === universe).map((t) => t.id));
    return [favourites.filter((id) => own.has(id)).length, history.filter((id) => own.has(id)).length];
  }, [tracks, favourites, history, universe]);
  return (
    <div className="dlib__yours">
      {([['favourites', 'heartOn', 'Favourites', liked], ['recent', 'replay', 'Recently played', heard]] as const).map(([id, glyph, label, n]) => (
        <Link key={id} to={libraryRoute(universe, id)} data-id={id}><Glyph name={glyph} size={20} /><span><b>{label}</b><i>{n ? tracksCount(n) : 'Nothing yet'}</i></span></Link>
      ))}
    </div>
  );
}

const COVER = 168, GAP = 20;
/** One full row of covers, however wide the page is; the rest are a click away. */
function Shelf({ albums, universe, found }: { albums: readonly Album[]; universe: Universe; found: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(6);
  useLayoutEffect(() => {
    const el = row.current!;
    const measure = () => setFit(Math.max(2, Math.floor((el.clientWidth + GAP) / (COVER + GAP))));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <section aria-label="Albums">
      <div className="dlib__line"><h2>Albums</h2>{!found && albums.length > fit ? <span className="dlib__end"><Link className="st-link" to={libraryRoute(universe, 'albums')}>All {albums.length}<Glyph name="arrow" size={15} /></Link></span> : null}</div>
      <div ref={row} className="dlib__shelf" style={{ gridTemplateColumns: `repeat(${fit}, minmax(0, 1fr))` }}>{(found ? albums : albums.slice(0, fit)).map((a) => <AlbumCard key={a.id} album={a} />)}</div>
    </section>
  );
}
