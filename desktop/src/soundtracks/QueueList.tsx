import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';

import * as Q from '@/features/soundtracks/core/queue';
import type { Track } from '@/features/soundtracks/core/types';
import { soundtracks, usePlayer, useQueue, useVisible } from '@/features/soundtracks/player';
import { clock, dropTarget, endNote } from '@/features/soundtracks/ui/words';

import { editWithUndo, addNext } from './desk';
import { Glyph } from './glyphs';
import { Art } from './kit';

const ROW = 60;
/** How far a press must travel before it is a drag and no longer a click. */
const SLOP = 5;
type Part = 'manual' | 'upcoming';

const place = (part: Part, key: string, by: number) => soundtracks.editQueue((q) => {
  // The queue may have advanced under the pointer: the row is found again by name, never by where it was.
  const at = part === 'manual' ? q.manual.findIndex((m) => m.key === key) : Q.upcoming(q).indexOf(key);
  if (at < 0 || !by) return q;
  return part === 'manual' ? Q.moveManual(q, at, at + by) : Q.moveUpcoming(q, at, at + by);
});

/** What will actually play, in order: your own additions first, then the rest of the collection. */
export function QueueList() {
  const q = useQueue();
  const autoNext = usePlayer((s) => s.autoNext);
  const current = usePlayer((s) => s.track?.id);
  const history = usePlayer((s) => s.history[s.universe]);
  const { tracks } = useVisible();
  const byId = useMemo(() => new Map(tracks.map((t) => [t.id, t])), [tracks]);
  const [past, setPast] = useState(false);
  const next = useMemo(() => Q.upcoming(q).map((id) => ({ key: id, id })), [q]);
  const mine = useMemo(() => q.manual.map((m) => ({ key: m.key, id: m.trackId })), [q.manual]);
  const heard = history.filter((id) => id !== current).slice(0, 12).flatMap((id) => byId.get(id) ?? []);
  return (
    <div className="st-queue">
      {mine.length ? (
        <section aria-label="Next, added by you">
          <h3 className="st-queue__head">Added by you<button type="button" aria-label="Clear what you added" onClick={() => editWithUndo('Your additions were cleared', Q.clearManual)}>Clear</button></h3>
          <Rows part="manual" items={mine} byId={byId} />
        </section>
      ) : null}
      <section aria-label="Up next">
        <h3 className="st-queue__head"><span>{mine.length ? 'Then from' : 'Next from'} {q.context?.label ?? 'your collection'}</span>{q.shuffle ? <em>Shuffled</em> : null}</h3>
        {next.length && !autoNext ? <p className="st-queue__empty">{endNote({ repeat: q.repeat, autoNext })}</p> : null}
        {next.length ? <Rows part="upcoming" items={next} byId={byId} />
          : <p className="st-queue__empty">{endNote({ repeat: q.repeat, autoNext })}</p>}
      </section>
      {heard.length ? (
        <section aria-label="Heard recently">
          <button type="button" className="st-queue__past" aria-expanded={past} onClick={() => setPast(!past)}>Heard recently <Glyph name={past ? 'up' : 'down'} size={14} /></button>
          {past ? heard.map((t) => (
            <button type="button" key={t.id} className="st-qrow st-qrow--past" aria-label={`Play ${t.title} next`} onClick={() => addNext(t)}><Art track={t} lazy /><span className="st-qrow__text"><b>{t.title}</b><i>Click to play next</i></span><Glyph name="after" size={18} /></button>
          )) : null}
        </section>
      ) : null}
    </div>
  );
}

interface Hands { down(e: PointerEvent, key: string): void; start(e: PointerEvent, key: string): void; click(e: MouseEvent): void; move(e: PointerEvent): void; up(): void; cancel(): void; key(e: KeyboardEvent, key: string, at: number, title: string): void }

/**
 * A card is dragged from anywhere on it. A press that stays put is still a
 * click, so it plays. By touch only the handle drags, since a finger on the
 * card scrolls the list. The handle also takes focus, for the arrow keys.
 */
function Rows({ part, items, byId }: { part: Part; items: readonly { key: string; id: string }[]; byId: ReadonlyMap<string, Track> }) {
  const [drag, setDrag] = useState<{ key: string; dy: number } | null>(null);
  const [said, say] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const from = drag ? items.findIndex((i) => i.key === drag.key) : -1;
  const to = drag && from >= 0 ? dropTarget(from, drag.dy, ROW, items.length) : -1;
  // Rows keep one set of handlers for life, so dragging one draws again only the rows that move.
  const latest = useRef({ drag, from, to, items, y: 0, now: 0, top: 0, box: null as HTMLElement | null, roll: 0, pressed: null as string | null, x: 0, dragged: false });
  useLayoutEffect(() => { Object.assign(latest.current, { drag, from, to, items }); });
  useEffect(() => { const l = latest.current; return () => cancelAnimationFrame(l.roll); }, []);
  const hands = useMemo<Hands>(() => { const hands: Hands = {
    down(e, key) {
      const l = latest.current, on = e.target as Element, grip = !!on.closest('.st-qrow__grip');
      l.dragged = false;
      if (e.button || on.closest('[data-still]') || (e.pointerType === 'touch' && !grip)) return;
      l.pressed = key; l.x = e.clientX;
      l.box = list.current!.closest<HTMLElement>('.listen__scroll');
      l.y = l.now = e.clientY; l.top = l.box?.scrollTop ?? 0;
    },
    start(e, key) {
      const l = latest.current;
      l.dragged = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({ key, dy: l.now - l.y });
      // Held near an edge, the list rolls on under the row, so a track can go further than what is in view.
      const roll = () => {
        l.roll = requestAnimationFrame(roll);
        const r = l.box?.getBoundingClientRect();
        if (!r || !l.drag) return;
        const past = l.now < r.top + 70 ? l.now - r.top - 70 : l.now > r.bottom - 50 ? l.now - r.bottom + 50 : 0;
        const was = l.box!.scrollTop;
        if (past) l.box!.scrollTop += Math.max(-14, Math.min(14, past / 4));
        if (l.box!.scrollTop !== was) setDrag({ key: l.drag.key, dy: l.now - l.y + l.box!.scrollTop - l.top });
      };
      cancelAnimationFrame(l.roll); roll();
    },
    move(e) {
      const l = latest.current;
      if (!l.pressed) return;
      l.now = e.clientY;
      if (!l.dragged) { if (Math.hypot(e.clientX - l.x, l.now - l.y) >= SLOP) hands.start(e, l.pressed); return; }
      if (l.drag) setDrag({ key: l.drag.key, dy: l.now - l.y + (l.box?.scrollTop ?? 0) - l.top });
    },
    up() { const l = latest.current; l.pressed = null; cancelAnimationFrame(l.roll); if (l.drag && l.from >= 0) place(part, l.drag.key, l.to - l.from); setDrag(null); },
    // The browser still sends a click after a drag; it must not play the track.
    click(e) { const l = latest.current; if (l.dragged) { l.dragged = false; e.preventDefault(); e.stopPropagation(); } },
    cancel() { latest.current.pressed = null; cancelAnimationFrame(latest.current.roll); setDrag(null); },
    key(e, key, at, title) {
      const by = e.ctrlKey || e.altKey || e.metaKey ? 0 : e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      const n = latest.current.items.length;
      if (!by || at + by < 0 || at + by >= n) return;
      e.preventDefault(); place(part, key, by); say(`${title}, now ${at + by + 1} of ${n}`);
      requestAnimationFrame(() => list.current?.querySelectorAll<HTMLElement>('.st-qrow__grip')[at + by]?.focus());
    },
  }; return hands; }, [part]);
  return (
    <ul ref={list}>
      {items.map((it, i) => {
        const t = byId.get(it.id);
        if (!t) return null;
        const held = drag?.key === it.key;
        const y = held ? drag!.dy : from < 0 ? 0 : i > from && i <= to ? -ROW : i < from && i >= to ? ROW : 0;
        return <Row key={it.key} part={part} name={it.key} track={t} at={i} of={items.length} y={y} held={held} dragging={!!drag} hands={hands} />;
      })}
      <li className="st-sr" role="status">{said}</li>
    </ul>
  );
}

const Row = memo(function Row({ part, name, track, at, of, y, held, dragging, hands }: { part: Part; name: string; track: Track; at: number; of: number; y: number; held: boolean; dragging: boolean; hands: Hands }) {
  const play = () => (part === 'manual' ? soundtracks.jumpToManual(name) : soundtracks.jumpToUpcoming(name));
  const remove = () => editWithUndo(`“${track.title}” removed from Up next`, (q) => (part === 'manual' ? Q.removeManual(q, name) : Q.removeUpcoming(q, name)));
  return (
    <li className="st-qrow st-qrow--moves" data-held={held || undefined} onPointerDown={(e) => hands.down(e, name)} onPointerMove={hands.move} onPointerUp={hands.up} onPointerCancel={hands.cancel} onClickCapture={hands.click} style={{ transform: y ? `translateY(${y}px)` : undefined, transition: held || !dragging ? 'none' : undefined }}>
      <button type="button" className="st-qrow__main" onClick={play} aria-label={`Play ${track.title} now`}><Art track={track} lazy /><span className="st-qrow__text"><b>{track.title}</b><i>{track.artist} · {clock(track.duration)}</i></span></button>
      <button type="button" className="st-btn" data-still aria-label={`Remove ${track.title}`} data-tip="Remove" onClick={remove}><Glyph name="close" size={16} /></button>
      <button type="button" className="st-btn st-qrow__grip" aria-label={`Move ${track.title}. Position ${at + 1} of ${of}. Use the arrow keys.`}
        onKeyDown={(e) => hands.key(e, name, at, track.title)}><Glyph name="grip" size={18} /></button>
    </li>
  );
});
