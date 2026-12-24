import { memo, useCallback, useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';

import type { Context } from '@/features/soundtracks/core/queue';
import type { Track } from '@/features/soundtracks/core/types';
import { MOODS } from '@/features/soundtracks/library';
import { soundtracks, usePlayer } from '@/features/soundtracks/player';
import { aliasOf, clock, MARKS } from '@/features/soundtracks/ui/words';

import { Link } from '../router/router';

import { addLast, addNext, libraryRoute, useSpotlight } from './desk';
import { Glyph } from './glyphs';
import { Art, Equaliser, FavouriteButton, useMark } from './kit';

interface Table { tracks: readonly Track[]; contextFor: (t: Track) => Context; /** On an album's own page: numbers instead of covers, and no album column. */ album?: boolean }

/** The same table for the library, an album and a collection. Only columns that say something are drawn. */
export function TrackTable({ tracks, contextFor, album }: Table) {
  const list = useRef<HTMLDivElement>(null);
  const latest = useRef(contextFor);
  useLayoutEffect(() => { latest.current = contextFor; });
  const play = useCallback((t: Track) => {
    const now = soundtracks.store.getState();
    if (now.track?.id === t.id && now.status !== 'idle') soundtracks.toggle(); else soundtracks.playFrom(latest.current(t), t.id);
  }, []);
  /** Arrows walk the rows, as in the rest of the app's lists. */
  const walk = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!by || e.ctrlKey || e.altKey || e.metaKey) return;
    const rows = [...list.current!.querySelectorAll<HTMLElement>('.lrow__main')];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault(); rows[at + by]?.focus();
  };
  const moods = tracks.some((t) => t.moods.length);
  return (
    <div className="ltab" data-album={album || undefined} data-moods={moods || undefined}>
      <div className="lrow lrow--head" aria-hidden="true">{album ? <span className="lrow__n">#</span> : null}<span>Title</span>{album ? null : <span className="lrow__album">Album</span>}<span className="lrow__by">Composer</span>{moods ? <span className="lrow__mood">Mood</span> : null}<span className="lrow__time">Length</span><span /></div>
      <div ref={list} onKeyDown={walk}>{tracks.map((t, i) => <Row key={t.id} track={t} n={album ? t.number ?? i + 1 : undefined} moods={moods} play={play} />)}</div>
    </div>
  );
}

const Row = memo(function Row({ track: t, n, moods, play }: { track: Track; n: number | undefined; moods: boolean; play: (t: Track) => void }) {
  const mark = useMark(t.id);
  const queued = usePlayer((s) => s.sessions[t.universe].queue.manual.some((m) => m.trackId === t.id));
  const lit = useSpotlight((s) => (s.id === t.id ? s.at : 0));
  const row = useRef<HTMLDivElement>(null);
  // After the shell has put the new page at its top.
  useEffect(() => {
    if (!lit || Date.now() - lit > 4000) return;
    const f = requestAnimationFrame(() => row.current?.scrollIntoView({ block: 'center' }));
    return () => cancelAnimationFrame(f);
  }, [lit]);
  const on = mark === 'playing' || mark === 'waiting';
  const under = aliasOf(t) ?? t.nativeTitle;
  const sign = <><span className="lrow__still">{mark ? <Equaliser on={mark === 'playing'} /> : n}</span><Glyph name={on ? 'pause' : 'play'} size={15} /></>;
  return (
    <div className="lrow" ref={row} data-mark={mark ?? undefined}>
      {lit ? <span className="lrow__lit" key={lit} aria-hidden="true" /> : null}
      <button type="button" className="lrow__main" aria-current={mark ? true : undefined} aria-label={`${on ? 'Pause' : 'Play'} ${n === undefined ? '' : `${n}. `}${t.title}, ${t.album}, ${clock(t.duration)}${mark ? `. ${MARKS[mark]}` : queued ? '. In Up next' : ''}`} onClick={() => play(t)}>
        {n === undefined ? <span className="lrow__cover"><Art track={t} lazy /><span className="lrow__sign">{sign}</span></span> : <span className="lrow__n lrow__sign">{sign}</span>}
        <span className="lrow__title"><b>{t.title}</b>{mark || queued || under ? <i>{mark ? <em>{MARKS[mark]}</em> : queued ? <em>Up next</em> : null}{under ? <span lang={aliasOf(t) ? undefined : 'ja'}>{under}</span> : null}</i> : null}</span>
      </button>
      {n === undefined ? <span className="lrow__album"><Link to={libraryRoute(t.universe, t.albumId)}>{t.album}</Link></span> : null}
      <span className="lrow__by">{t.artist}</span>
      {moods ? <span className="lrow__mood">{t.moods.map((m) => MOODS.find((x) => x.id === m)!.label).join(', ')}</span> : null}
      <span className="lrow__time">{clock(t.duration)}</span>
      <span className="lrow__acts">
        <FavouriteButton track={t} size={17} />
        <button type="button" className="st-btn" aria-label={`Play ${t.title} next`} data-tip="Play next" onClick={() => addNext(t)}><Glyph name="after" size={17} /></button>
        <button type="button" className="st-btn" aria-label={`Add ${t.title} to Up next`} data-tip="Add to Up next" onClick={() => addLast(t)}><Glyph name="queue" size={17} /></button>
      </span>
    </div>
  );
});
