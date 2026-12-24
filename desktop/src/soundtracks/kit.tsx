import { memo, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { thumbName } from '@/features/soundtracks/artName';
import type { Album } from '@/features/soundtracks/catalogue/schema';
import { artUrl } from '@/features/soundtracks/config';
import type { Context } from '@/features/soundtracks/core/queue';
import type { Track } from '@/features/soundtracks/core/types';
import { soundtracks, usePlayer, useProgress, useQueue } from '@/features/soundtracks/player';
import { sleeveOf } from '@/features/soundtracks/ui/sleeve';
import { useFavourite, useNotice, useWaiting, wantsMusic } from '@/features/soundtracks/ui/state';
import { clock, markOf, spoken } from '@/features/soundtracks/ui/words';

import { modKey } from '../platform/window';

import { Glyph } from './glyphs';

export type Pictured = Pick<Track, 'art' | 'tint' | 'albumId' | 'album' | 'universe'>;
export const pictureOf = (a: Album): Pictured => ({ albumId: a.id, album: a.title, universe: a.universe, ...(a.art ? { art: a.art } : {}), ...(a.tint ? { tint: a.tint } : {}) });
/** A cover, whole and square; without one, the album's drawn sleeve. Rows and shelves take the small copy. */
export const Art = memo(function Art({ track, lazy, big }: { track: Pictured; lazy?: boolean; big?: boolean }) {
  const full = artUrl(track.art), small = track.art ? artUrl(thumbName(track.art)) : undefined;
  const [failed, setFailed] = useState<readonly string[]>([]);
  // Covers added before small copies existed have only the full one.
  const src = [big ? full : small, full].find((x) => x && !failed.includes(x));
  return (
    <span className="st-art" style={{ backgroundColor: track.tint }}>
      {src ? <img src={src} alt="" draggable={false} loading={lazy ? 'lazy' : undefined} decoding="async" onError={() => setFailed((f) => [...f, src])} /> : <Sleeve track={track} />}
    </span>
  );
});
/** What it shows is decided in `sleeve.ts`, which the phone shares. */
function Sleeve({ track }: { track: Pictured }) {
  const s = sleeveOf(track), id = useId();
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={s.ground[0]} /><stop offset="1" stopColor={s.ground[1]} /></linearGradient></defs>
      <rect width="100" height="100" fill={`url(#${id})`} />
      {s.shapes.map((f, i) => ('d' in f
        ? <path key={i} d={f.d} fill={f.fill ?? 'none'} stroke={f.stroke} strokeWidth={f.w} opacity={f.o} />
        : <circle key={i} cx={f.cx} cy={f.cy} r={f.r} fill={f.fill ?? 'none'} stroke={f.stroke} strokeWidth={f.w} opacity={f.o} />))}
      <text x="50" y="66" textAnchor="middle" fontSize="46" fill={s.ink}>{s.glyph}</text>
    </svg>
  );
}

/** Three bars that move only while there is sound. Still bars mean the track is current, but silent. */
export const Equaliser = ({ on, size = 14 }: { on: boolean; size?: number }) => <span className="st-eq" data-on={on || undefined} aria-hidden="true" style={{ width: size, height: size }}><i /><i /><i /></span>;
export const useMark = (id: string) => usePlayer((s) => markOf(s, id));

/** Play and Shuffle for a collection. While it is the one playing, Play is Pause. */
export function PlayButtons({ context, name }: { context: Context; name: string }) {
  const here = usePlayer((s) => s.status !== 'idle' && s.sessions[s.universe].queue.context?.id === context.id);
  const on = usePlayer((s) => here && s.intent === 'play');
  const none = !context.trackIds.length;
  return (
    <div className="st-go">
      <button type="button" className="st-main" disabled={none} aria-label={on ? 'Pause' : `Play ${context.label}`} onClick={() => (here ? soundtracks.toggle() : soundtracks.playFrom(context))}><Glyph name={on ? 'pause' : 'play'} size={16} />{on ? 'Pause' : here ? 'Resume' : name}</button>
      <button type="button" className="st-second" disabled={none} aria-label={`Shuffle ${context.label}`} onClick={() => soundtracks.shuffleAll(context)}><Glyph name="shuffle" size={18} />Shuffle</button>
    </div>
  );
}

export function PlayButton({ size, className = '' }: { size: number; className?: string }) {
  const on = usePlayer(wantsMusic);
  const waiting = useWaiting();
  return (
    <button type="button" className={`st-play ${className}`} data-waiting={waiting || undefined} aria-label={on ? 'Pause' : 'Play'} data-tip={`${on ? 'Pause' : 'Play'} (${modKey()}+Space)`} aria-busy={waiting || undefined} onClick={soundtracks.toggle}>
      <Glyph name={on ? 'pause' : 'play'} size={size} />
    </button>
  );
}
export function SkipButton({ to, size }: { to: 'next' | 'previous'; size: number }) {
  const label = to === 'next' ? 'Next track' : 'Previous track';
  return <button type="button" className="st-btn" aria-label={label} data-tip={`${label} (${modKey()}+Shift+${to === 'next' ? '→' : '←'})`} onClick={() => soundtracks[to]()}><Glyph name={to} size={size} /></button>;
}
/** On is a mark under the glyph as well as a colour; repeat-one also changes the glyph. */
export function ShuffleButton({ size }: { size: number }) {
  const on = useQueue().shuffle;
  return <button type="button" className="st-btn st-mode" data-on={on || undefined} aria-pressed={on} aria-label="Shuffle" data-tip={`Shuffle: ${on ? 'on' : 'off'}`} onClick={soundtracks.toggleShuffle}><Glyph name="shuffle" size={size} /></button>;
}
export function RepeatButton({ size }: { size: number }) {
  const mode = useQueue().repeat;
  const label = { off: 'Repeat: off', all: 'Repeat: all', one: 'Repeat: this track' }[mode];
  return <button type="button" className="st-btn st-mode" data-on={mode !== 'off' || undefined} aria-label={label} data-tip={label} onClick={soundtracks.cycleRepeat}><Glyph name={mode === 'one' ? 'repeatOne' : 'repeat'} size={size} /></button>;
}
export function FavouriteButton({ track, size }: { track: Track; size: number }) {
  const on = useFavourite(track.id);
  return <button type="button" className="st-btn st-fav" data-on={on || undefined} aria-pressed={on} aria-label={`Favourite: ${track.title}`} data-tip={on ? 'Remove from favourites' : 'Add to favourites'} onClick={() => soundtracks.toggleFavourite(track.id)}><Glyph name={on ? 'heartOn' : 'heart'} size={size} /></button>;
}

/** While the pointer is down it shows where the pointer is, not where the music is; the seek happens once, on release. */
export function Seek() {
  const { position, duration } = useProgress((s) => s);
  const [scrub, setScrub] = useState<number | null>(null);
  const heldOn = useRef<string | undefined>(undefined); // if another track starts meanwhile, letting go must not throw it forward
  const [over, setOver] = useState<number | null>(null);
  const line = useRef<HTMLDivElement>(null);
  const shown = scrub ?? position;
  const f = `${duration ? Math.min(1, shown / duration) * 100 : 0}%`;
  const at = (e: PointerEvent) => { const r = line.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duration; };
  const key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const to = ({ ArrowRight: position + 5, ArrowUp: position + 5, ArrowLeft: position - 5, ArrowDown: position - 5, PageUp: position + 15, PageDown: position - 15, Home: 0, End: duration } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault(); soundtracks.seek(to);
  };
  return (
    <div className="st-seek" data-scrubbing={scrub !== null || undefined}>
      <div ref={line} className="st-seek__hit" role="slider" tabIndex={0} aria-label="Position in track" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(shown)} aria-valuetext={`${spoken(shown)} of ${spoken(duration)}`}
        onKeyDown={key} onPointerDown={(e) => { if (!duration || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); heldOn.current = soundtracks.store.getState().track?.id; setScrub(at(e)); }} onPointerMove={(e) => { const to = at(e); if (scrub !== null) setScrub(to); setOver(to); }} onPointerLeave={() => setOver(null)}
        onPointerUp={(e) => { if (scrub === null) return; if (heldOn.current === soundtracks.store.getState().track?.id) soundtracks.seek(at(e)); setScrub(null); }} onPointerCancel={() => setScrub(null)}>
        <span className="st-seek__line" /><span className="st-seek__done" style={{ width: f }} /><span className="st-seek__thumb" style={{ left: f }} />
        {over !== null && duration ? <span className="st-seek__at" aria-hidden="true" style={{ left: `${(over / duration) * 100}%` }}>{clock(over)}</span> : null}
      </div>
      <div className="st-seek__times" aria-hidden="true"><span>{clock(shown)}</span><span>{clock(duration)}</span></div>
    </div>
  );
}

export function Notice() {
  const n = useNotice();
  return (
    <div className="st-notice" role="status" data-on={n ? true : undefined}>
      {n ? <><span>{n.text}</span>{n.retry ? <button type="button" onClick={soundtracks.retry}>Try again</button> : null}</> : null}
    </div>
  );
}
