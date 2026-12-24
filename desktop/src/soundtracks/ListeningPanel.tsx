import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

import type { Track } from '@/features/soundtracks/core/types';
import { placeOfContext } from '@/features/soundtracks/library';
import { soundtracks, usePlayer, useQueue } from '@/features/soundtracks/player';
import { usePanelLibrary } from '@/features/soundtracks/ui/panelLibrary';
import { aliasOf, clock, MARKS, nativeOf, somethingFollows } from '@/features/soundtracks/ui/words';

import { COMPACT, floats, MAX, MIN, panelAt, panelWidth, type Panel } from '../lib/listening';
import { Link, navigate } from '../router/router';
import { Select } from '../ui/Select';

import { libraryRoute, setDesk, useDesk, useWindowWidth, type Tab } from './desk';
import { Glyph } from './glyphs';
import { Art, Equaliser, FavouriteButton, Notice, useMark } from './kit';
import { MusicSettings } from './MusicSettings';
import { QueueList } from './QueueList';
import { SearchBox } from './SearchBox';

/** What is playing and what comes next: beside the page wherever there is room, over its edge where there is not. */
export function ListeningPanel() {
  const { panel, width } = useDesk();
  const track = usePlayer((s) => s.track);
  const over = usePlayer((s) => (s.status === 'ended' ? s.over : null));
  const context = useQueue().context;
  const windowWidth = useWindowWidth();
  const [pull, setPull] = useState<number | null>(null);
  const size = pull === null ? panelWidth({ panel, width }, windowWidth) : Math.min(Math.max(pull, COMPACT), MAX, windowWidth - 40);
  const floating = floats(windowWidth, size);
  useEffect(() => {
    if (panel === 'closed' || !floating) return;
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) setDesk({ panel: 'closed' }); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [panel, floating]);
  if (panel === 'closed' || !track) return null;
  const compact = pull === null ? panel === 'compact' : panelAt(pull, windowWidth).panel !== 'expanded';
  const place = placeOfContext(context?.id);
  return (
    <aside className="listen" aria-label="Listening panel" data-compact={compact || undefined} data-floating={floating || undefined} data-closing={(pull !== null && panelAt(pull, windowWidth).panel === 'closed') || undefined} style={{ width: size }}>
      <Edge panel={panel} size={size} windowWidth={windowWidth} pull={pull} setPull={setPull} />
      <div className="listen__scroll">
        <header>
          <span><small>Playing from</small>{context ? <Link to={libraryRoute(track.universe, place ?? undefined)}>{context.label}</Link> : <b>Your additions</b>}</span>
          {compact ? null : <MusicSettings />}
          <button type="button" className="st-btn" aria-label={compact ? 'Expand panel' : 'Compact panel'} data-tip={compact ? 'Expand' : 'Compact'} onClick={() => setDesk({ panel: compact ? 'expanded' : 'compact' })}><Glyph name={compact ? 'unfold' : 'fold'} size={17} /></button>
          <button type="button" className="st-btn" aria-label="Close panel" data-tip="Close" onClick={() => setDesk({ panel: 'closed' })}><Glyph name="close" size={17} /></button>
        </header>
        <div className="listen__art"><Art track={track} big />{track.universe === 'naruto' ? <span lang="ja" aria-hidden="true">{nativeOf(track)}</span> : null}</div>
        <div className="listen__name">
          <div><h2>{track.title}</h2>{aliasOf(track) ? <p>{aliasOf(track)}</p> : null}<p>{track.artist}</p><Link to={libraryRoute(track.universe, track.albumId)}>{track.album}</Link></div>
          <FavouriteButton track={track} size={21} />
        </div>
        <Notice />
        {over ? <Over over={over} /> : null}
        <Tabs key={track.universe} compact={compact} />
        <button type="button" className="listen__stop" onClick={soundtracks.stop}><Glyph name="stop" size={16} />Stop music and close the player</button>
      </div>
    </aside>
  );
}

/** The panel's left edge: drag it, or focus it and use the arrow keys. A double click folds and unfolds. */
function Edge({ panel, size, windowWidth, pull, setPull }: { panel: Panel; size: number; windowWidth: number; pull: number | null; setPull: (w: number | null) => void }) {
  const from = useRef(0);
  const at = (e: PointerEvent) => from.current - e.clientX;
  const done = () => { if (pull !== null) setDesk(panelAt(pull, windowWidth)); setPull(null); };
  const key = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowLeft' ? 20 : e.key === 'ArrowRight' ? -20 : 0;
    if (!by || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    if (panel === 'compact') { if (by > 0) setDesk({ panel: 'expanded', width: MIN }); } else if (size + by < MIN) setDesk({ panel: 'compact' }); else setDesk(panelAt(size + by, windowWidth));
  };
  return (
    <div className="listen__edge" role="separator" aria-orientation="vertical" aria-label="Panel width" aria-valuemin={COMPACT} aria-valuemax={MAX} aria-valuenow={size} tabIndex={0} data-held={pull !== null || undefined}
      onKeyDown={key} onDoubleClick={() => setDesk({ panel: panel === 'compact' ? 'expanded' : 'compact' })}
      onPointerDown={(e) => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); from.current = e.clientX + size; }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setPull(at(e)); }} onPointerUp={done} onPointerCancel={() => setPull(null)} />
  );
}

/** The end of the music, and what one might want then. */
function Over({ over }: { over: 'track' | 'collection' }) {
  const world = usePlayer((s) => s.universe);
  const follows = usePlayer((s) => somethingFollows(s.sessions[s.universe].queue));
  const choices: [string, () => void][] = over === 'track'
    ? [follows ? ['Play the next one', soundtracks.next] : ['Play again', soundtracks.play]]
    : [['Play again', soundtracks.play], ['Repeat', () => { soundtracks.editQueue((q) => ({ ...q, repeat: 'all' })); soundtracks.play(); }], ['Another album', () => navigate(libraryRoute(world, 'albums'))]];
  return <div className="listen__over"><p>{over === 'track' ? 'Automatic next track is off.' : 'That was the last track.'}</p>{choices.map(([label, run]) => <button type="button" className="st-second" key={label} onClick={run}>{label}</button>)}</div>;
}

const TABS: readonly { id: Tab; label: string }[] = [{ id: 'queue', label: 'Up next' }, { id: 'library', label: 'Library' }];
/** Two different things, one click apart: what will play, and everything there is to choose from. Folded, only the first fits. */
function Tabs({ compact }: { compact: boolean }) {
  const chosen = useDesk((s) => s.tab);
  if (compact) return <div className="listen__only"><h3>Up next</h3><QueueList /></div>;
  const other: Tab = chosen === 'queue' ? 'library' : 'queue';
  return (
    <>
      <div className="listen-tabs" role="tablist" aria-label="Soundtracks">
        {TABS.map(({ id, label }) => (
          <button type="button" role="tab" id={`listen-${id}`} key={id} aria-selected={chosen === id} aria-controls="listen-list" tabIndex={chosen === id ? 0 : -1} onClick={() => setDesk({ tab: id })}
            onKeyDown={(e) => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); setDesk({ tab: other }); document.getElementById(`listen-${other}`)?.focus(); }}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" id="listen-list" aria-labelledby={`listen-${chosen}`}>{chosen === 'queue' ? <QueueList /> : <PanelLibrary />}</div>
    </>
  );
}

function PanelLibrary() {
  const lib = usePanelLibrary();
  const albums = useMemo(() => [{ value: '', label: 'All albums' }, ...lib.albums.map((a) => ({ value: a.id, label: a.title }))], [lib.albums]);
  const list = useRef<HTMLUListElement>(null);
  const asked = useRef(false);
  const goTo = () => list.current?.children[lib.at]?.scrollIntoView({ block: 'center' });
  // Asking for the current track may first have to change what is listed; the scroll follows the new list.
  useEffect(() => { if (asked.current && lib.at >= 0) { asked.current = false; goTo(); } });
  return (
    <>
      <div className="listen-search">
        <SearchBox small value={lib.query} onChange={lib.setQuery} placeholder="Title, composer or album" />
        <button type="button" className="st-btn" data-tip="Favourites only" aria-label="Favourites only" aria-pressed={lib.saved} onClick={() => lib.setSaved(!lib.saved)}><Glyph name={lib.saved ? 'heartOn' : 'heart'} size={18} /></button>
      </div>
      <div className="listen-line">
        <Select label="Album" value={lib.album ?? ''} options={albums} onChange={(id) => lib.setAlbum(id || null)} />
        {lib.current ? <button type="button" className="st-link" onClick={() => { if (lib.at >= 0) goTo(); else { asked.current = true; lib.showCurrent(); } }}><Glyph name="locate" size={15} />{lib.at >= 0 ? 'Current track' : 'Show its album'}</button> : null}
      </div>
      {lib.query.trim() ? <p className="st-queue__empty" role="status">{lib.tracks.length ? `${lib.tracks.length} found` : `Nothing matches “${lib.query.trim()}”.`}</p>
        : lib.tracks.length ? null : <p className="st-queue__empty">{lib.saved ? 'No favourites yet. Choose the heart beside any track.' : 'No tracks here yet.'}</p>}
      <ul ref={list}>{lib.tracks.map((t) => <PanelRow key={t.id} track={t} play={lib.play} />)}</ul>
    </>
  );
}

function PanelRow({ track: t, play }: { track: Track; play: (t: Track) => void }) {
  const mark = useMark(t.id);
  return (
    <li className="st-qrow" data-current={mark ? true : undefined}>
      <button type="button" className="st-qrow__main" aria-current={mark ? true : undefined} aria-label={`${mark ? 'Replay' : 'Play'} ${t.title}${mark ? `. ${MARKS[mark]}` : ''}`} onClick={() => play(t)}>
        <Art track={t} lazy /><span className="st-qrow__text"><b>{t.title}</b><i>{mark ? `${MARKS[mark]} · click to replay` : `${t.album} · ${clock(t.duration)}`}</i></span>{mark ? <Equaliser on={mark === 'playing'} /> : null}
      </button>
      <FavouriteButton track={t} size={16} />
    </li>
  );
}
