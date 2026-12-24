import { useMemo, useRef, useState, type CSSProperties } from 'react';

import type { Track, Universe } from '@/features/soundtracks/core/types';
import { albumFacts, collectionOf, selectLibrary, type Collection } from '@/features/soundtracks/library';
import { usePlayer, useVisible } from '@/features/soundtracks/player';
import { tintOf } from '@/features/soundtracks/ui/sleeve';
import { length, tracksCount } from '@/features/soundtracks/ui/words';

import { Link, navigate } from '../router/router';

import { AlbumCard } from './AlbumCard';
import { libraryRoute, lightUp, useKeptScroll } from './desk';
import { Empty } from './Empty';
import { Glyph } from './glyphs';
import { Art, pictureOf, PlayButtons } from './kit';
import { MusicSettings } from './MusicSettings';
import { TrackTable } from './TrackTable';

/** One album, Favourites, Recently played, a mood, or every album. A page of its own, so the library behind it stays as it was left. */
export function CollectionPage({ universe, id }: { universe: Universe; id: string }) {
  const { albums } = useVisible();
  const found = useMemo(() => collectionOf(id, universe, albums), [id, universe, albums]);
  if (id === 'albums') return <AllAlbums universe={universe} />;
  if (found) return <Tracks key={found.id} collection={found} universe={universe} />;
  return (
    <div className="dlib"><Back universe={universe} />
      <Empty mark="無" title="This album isn’t here" body="It may have been taken down, or belong to a later part of the story." action={{ label: 'All soundtracks', run: () => navigate(libraryRoute(universe), { replace: true }) }} />
    </div>
  );
}

const Back = ({ universe }: { universe: Universe }) => <Link className="st-link dcol__back" to={libraryRoute(universe)}><Glyph name="back" size={15} />Soundtracks</Link>;

function AllAlbums({ universe }: { universe: Universe }) {
  const { albums } = useVisible();
  const own = albums.filter((a) => a.universe === universe);
  const page = useRef<HTMLDivElement>(null);
  useKeptScroll(page);
  return (
    <div className="dlib" ref={page}>
      <Back universe={universe} />
      <header className="dlib__head"><div><h1>Albums</h1><p>{universe === 'naruto' ? 'Naruto' : 'Boruto'} · {own.length}</p></div></header>
      <div className="dcol__grid">{own.map((a) => <AlbumCard key={a.id} album={a} />)}</div>
    </div>
  );
}

const EMPTY = {
  favourites: ['印', 'No favourites yet', 'Choose the heart beside any track to keep it here. Favourites are saved on this computer.'],
  recent: ['跡', 'Nothing played yet', 'Tracks appear here once you have listened for half a minute.'],
  other: ['音', 'Nothing here yet', 'No track has been given this mood.'],
} as const;

function Tracks({ collection, universe }: { collection: Collection; universe: Universe }) {
  const { tracks, albums } = useVisible();
  const favourites = usePlayer((s) => s.favourites), live = usePlayer((s) => s.history[universe]);
  // A list that reorders itself under the pointer cannot be used: Recently played stays as it was when the page opened.
  const [opened, setOpened] = useState(live);
  if (!opened.length && live.length) setOpened(live); // what was heard before arrives a moment after the page
  const history = opened;
  const page = useRef<HTMLDivElement>(null);
  useKeptScroll(page);
  const { album, filter } = collection;
  const view = useMemo(() => selectLibrary({ universe, tracks, albums, filter, sort: 'default', query: '', favourites, history }), [universe, tracks, albums, filter, favourites, history]);
  const facts = useMemo(() => (album ? albumFacts(album, tracks) : null), [album, tracks]);
  const current = usePlayer((s) => (s.status !== 'idle' ? s.track?.id : undefined));
  const cover = album ? pictureOf(album) : view.shown[0];
  const seconds = facts?.seconds ?? view.shown.reduce((s, t) => s + t.duration, 0);
  const near = useMemo(() => {
    if (!album) return [];
    const own = albums.filter((a) => a.universe === universe), at = own.findIndex((a) => a.id === album.id);
    return [own[at + 1], own[at - 1], own[at + 2], own[at - 2]].filter((a) => a !== undefined);
  }, [album, albums, universe]);
  const [mark, title, body] = EMPTY[filter === 'favourites' || filter === 'recent' ? filter : 'other'];
  return (
    <div className="dcol" ref={page} style={cover ? { '--tint': tintOf(cover) } as CSSProperties : undefined}><div className="dlib">
      <Back universe={universe} />
      <header className="dcol__head">
        {cover ? <Front cover={view.shown} own={album ? cover : undefined} /> : null}
        <div>
          <h1 data-long={collection.title.length > 34 || undefined}>{collection.title}</h1>
          {album?.nativeTitle ? <p lang="ja">{album.nativeTitle}</p> : null}
          {facts?.composers.length ? <Composers names={facts.composers} /> : null}
          {view.shown.length ? <p>{[album?.year, tracksCount(view.shown.length), length(seconds)].filter(Boolean).join(' · ')}</p> : null}
          {view.shown.length ? <div className="dcol__go"><PlayButtons context={view.context} name={album ? 'Play album' : 'Play'} />
            {current && view.shown.some((t) => t.id === current) ? <button type="button" className="st-link" onClick={() => lightUp(current)}><Glyph name="locate" size={16} />Current track</button> : null}<MusicSettings /></div> : null}
        </div>
      </header>
      {view.shown.length ? <TrackTable tracks={view.shown} contextFor={() => view.context} album={!!album} />
        : <Empty mark={mark} title={title} body={body} action={{ label: 'Browse all soundtracks', run: () => navigate(libraryRoute(universe)) }} />}
      {near.length ? <section className="dcol__near" aria-label="Next to this album"><div className="dlib__line"><h2>Next to this album</h2></div><div className="dcol__grid">{near.map((a) => <AlbumCard key={a.id} album={a} />)}</div></section> : null}
    </div></div>
  );
}

/** The cover; for a list drawn from several albums, four of theirs. */
function Front({ cover, own }: { cover: readonly Track[]; own: Parameters<typeof Art>[0]['track'] | undefined }) {
  const four = useMemo(() => {
    const by = new Map<string, Track>();
    if (!own) for (const t of cover) { if (!by.has(t.albumId)) by.set(t.albumId, t); if (by.size === 4) break; }
    return by.size === 4 ? [...by.values()] : null;
  }, [cover, own]);
  return <div className="dcol__cover" data-four={four ? true : undefined}>{four ? four.map((t) => <Art key={t.id} track={t} />) : <Art track={own ?? cover[0]!} big />}</div>;
}

/** Two names are read at a glance; the rest wait behind a click. */
function Composers({ names }: { names: readonly string[] }) {
  const [all, setAll] = useState(false);
  const rest = names.length - 2;
  return <p className="dcol__by">{(all ? names : names.slice(0, 2)).join(', ')}{rest > 0 && !all ? <button type="button" className="st-link" aria-label={`Show ${rest} more`} onClick={() => setAll(true)}>+{rest}</button> : null}</p>;
}
