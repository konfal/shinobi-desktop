import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { StoryPicture } from '@/boruto/content/chapters/momentFrame';
import type { ImageRecord } from '@/database/media';

import { imageSrc } from '../../platform/images';
import { Icon } from '../../ui/Icon';

import { clampView, fitSize, fitWidthView, IDENTITY, MAX_SCALE, moveGesture, STEP, zoomAt, zoomPercent, type Point, type Size, type View } from './viewerModel';
import './viewer.css';

/**
 * The focused manga viewer (desktop). Opens over the chapter when a moment's
 * picture is clicked, so the page underneath never moves or reloads: closing
 * returns to exactly the same scroll position, with focus back on the
 * picture that was opened.
 *
 * - The picture is the registry file itself (the same file the chapter
 *   draws: Boruto pictures ship one full-resolution file each, there is no
 *   thumbnail to magnify), shown whole at its own proportions.
 * - Wheel or trackpad zooms around the pointer; two fingers can pinch and pan;
 *   double-click zooms in on a point or back to fit; buttons for zoom,
 *   fit, fit to width and reset, so nothing depends on a gesture.
 * - Keyboard: Esc closes, + / − zoom, 0 fits, W fits the width, arrows pan
 *   when zoomed and move between pictures when not, Page Up / Page Down
 *   always move between pictures. Focus stays inside the dialog.
 * - Previous / next move only between the chapter's own pictures, in story
 *   order (storyPictures): never a picture the page itself does not show.
 */
export function MangaViewer({ pictures, index, record, onIndex, onClose }: {
  pictures: readonly StoryPicture[];
  index: number;
  record: (id: string) => ImageRecord | undefined;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const pic = pictures[index]!;
  const rec = record(pic.recordId);
  const src = rec ? imageSrc(rec) : undefined;
  const natural: Size = { w: rec?.width ?? 0, h: rec?.height ?? 0 };
  const [nat, setNat] = useState<Size>(natural);
  const aspect = nat.w && nat.h ? nat.w / nat.h : natural.w && natural.h ? natural.w / natural.h : 2 / 3;

  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [stage, setStage] = useState<Size>({ w: 0, h: 0 });
  const [view, setView] = useState<View>(IDENTITY);
  const [animate, setAnimate] = useState(false);
  const [failed, setFailed] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const base = fitSize(aspect, stage);
  const viewRef = useRef(view);
  viewRef.current = view;

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setStage({ w: e!.contentRect.width, h: e!.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Changing pictures also ends an unfinished touch gesture.
  useLayoutEffect(() => {
    pointers.current.clear();
    setView(IDENTITY);
    setNat({ w: natural.w, h: natural.h });
    setAnimate(false);
    setFailed(false);
  }, [pic.assetId, natural.w, natural.h, src]);
  // The window was resized: keep the zoom, clamp the pan to the new stage.
  useEffect(() => { setView((v) => clampView(v, base, stage)); }, [stage.w, stage.h]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const app = document.getElementById('root');
    const previous = app?.inert;
    closeRef.current?.focus({ preventScroll: true });
    if (app) app.inert = true;
    return () => { if (app) app.inert = !!previous; };
  }, []);

  const set = useCallback((next: View, smooth: boolean) => { setAnimate(smooth && !reduced); setView(next); }, [reduced]);
  const zoom = (f: number) => set(zoomAt(viewRef.current, f, 0, 0, base, stage), true);
  const fit = () => set(IDENTITY, true);
  const fitWidth = () => set(fitWidthView(base, stage), true);
  const go = (d: number) => { const n = index + d; if (n >= 0 && n < pictures.length) onIndex(n); };
  const zoomed = view.scale > 1.001;

  /* wheel: zoom around the pointer (non-passive, so the chapter behind never scrolls) */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left - r.width / 2;
      const py = e.clientY - r.top - r.height / 2;
      const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      setAnimate(false);
      setView((v) => zoomAt(v, f, px, py, fitSize(aspect, { w: r.width, h: r.height }), { w: r.width, h: r.height }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [aspect]);

  const point = (e: React.PointerEvent<HTMLDivElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };
  const release = (e: React.PointerEvent<HTMLDivElement>) => { pointers.current.delete(e.pointerId); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key;
    const step = 80;
    // Keep application shortcuts from navigating away underneath the modal.
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (k === 'Escape') onClose();
    else if (k === '+' || k === '=') zoom(STEP);
    else if (k === '-' || k === '_') zoom(1 / STEP);
    else if (k === '0') fit();
    else if (k === 'w' || k === 'W') fitWidth();
    else if (k === 'PageDown') go(1);
    else if (k === 'PageUp') go(-1);
    else if (k.startsWith('Arrow') && zoomed) {
      const dx = k === 'ArrowLeft' ? step : k === 'ArrowRight' ? -step : 0;
      const dy = k === 'ArrowUp' ? step : k === 'ArrowDown' ? -step : 0;
      set(clampView({ ...view, x: view.x + dx, y: view.y + dy }, base, stage), false);
    } else if (k === 'ArrowRight') go(1);
    else if (k === 'ArrowLeft') go(-1);
    else if (k === 'Tab') {
      // Keep focus inside the dialog.
      const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]') ?? [])].filter((el) => el.offsetWidth);
      if (!items.length) return;
      const first = items[0]!, last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
      return;
    } else return;
    e.preventDefault();
  };

  const pct = zoomPercent(view, base, nat.w ? nat : { w: base.w, h: base.h });
  const label = `${pic.alt}. Picture ${index + 1} of ${pictures.length}, ${pic.momentIndex ? 'moment ' + pic.momentIndex + ', ' : ''}${pic.momentTitle}.`;

  return createPortal(
    <div className="b-viewer" data-universe="boruto" ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Picture viewer: ${pic.momentTitle}`} onKeyDown={onKeyDown}>
      <div className="b-viewer__bar">
        <div className="b-viewer__title">
          <span className="b-mono-sm b-accent">{pic.momentIndex ? "Moment " + String(pic.momentIndex).padStart(2, '0') : "Chapter artwork"}{pictures.length > 1 ? ` · picture ${index + 1} of ${pictures.length}` : ''}</span>
          <span className="b-strong b-clamp1">{pic.momentTitle}</span>
        </div>
        <div className="b-viewer__tools" role="toolbar" aria-label="Zoom">
          <button type="button" className="b-iconbtn" onClick={() => zoom(1 / STEP)} disabled={!zoomed} aria-label="Zoom out" title="Zoom out (−)"><span aria-hidden="true">−</span></button>
          <span className="b-mono b-viewer__pct" aria-live="polite" aria-label={`Zoom ${pct} percent`}>{pct}%</span>
          <button type="button" className="b-iconbtn" onClick={() => zoom(STEP)} disabled={view.scale >= MAX_SCALE} aria-label="Zoom in" title="Zoom in (+)"><span aria-hidden="true">+</span></button>
          <button type="button" className="b-btn b-viewer__mode" data-variant="ghost" onClick={fit} aria-pressed={!zoomed} title="Fit the whole picture (0)">Fit</button>
          <button type="button" className="b-btn b-viewer__mode" data-variant="ghost" onClick={fitWidth} title="Fit to width (W)">Width</button>
          <button type="button" ref={closeRef} className="b-iconbtn b-viewer__close" onClick={onClose} aria-label="Close the viewer and return to the chapter" title="Close (Esc)"><Icon name="close" size={18} /></button>
        </div>
      </div>
      <div className="b-viewer__stage" ref={stageRef} tabIndex={0} data-zoomed={zoomed || undefined}
        aria-label={`${label} ${zoomed ? 'Drag or use the arrow keys to move around.' : 'Scroll or press + to zoom.'}`}
        onDoubleClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = e.clientX - r.left - r.width / 2, py = e.clientY - r.top - r.height / 2;
          set(zoomed ? IDENTITY : zoomAt(view, 2.5, px, py, base, stage), true);
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || pointers.current.size >= 2) return;
          moved.current = pointers.current.size > 0;
          pointers.current.set(e.pointerId, point(e));
        }}
        onPointerMove={(e) => {
          const from = pointers.current.get(e.pointerId);
          if (!from) return;
          const to = point(e);
          if (!moved.current && Math.hypot(to.x - from.x, to.y - from.y) < 3) return;
          const other = [...pointers.current.values()].find((p) => p !== from);
          moved.current = true;
          pointers.current.set(e.pointerId, to);
          if (!other && !zoomed) return;
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
          setAnimate(false);
          setView((v) => moveGesture(v, from, to, other, base, stage));
        }}
        onPointerUp={release} onPointerCancel={release}
        onLostPointerCapture={(e) => { if (e.target === e.currentTarget) release(e); }}
        onPointerLeave={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) release(e); }}
        onClick={(e) => { if (e.target === e.currentTarget && !zoomed && !moved.current) onClose(); }}>
        {src && !failed ? (
          <img key={pic.assetId} className="b-viewer__img" src={src} alt={pic.alt} draggable={false} decoding="async"
            data-animate={animate || undefined}
            onError={() => setFailed(true)}
            onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth && i.naturalHeight) setNat({ w: i.naturalWidth, h: i.naturalHeight }); }}
            style={{ width: base.w, height: base.h, transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }} />
        ) : <p className="b-small b-ice">{pic.alt}</p>}
      </div>
      {pictures.length > 1 ? (
        <>
          <button type="button" className="b-iconbtn b-viewer__nav" data-side="prev" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous picture in this chapter" title="Previous (Page Up)"><Icon name="back" size={20} /></button>
          <button type="button" className="b-iconbtn b-viewer__nav" data-side="next" onClick={() => go(1)} disabled={index === pictures.length - 1} aria-label="Next picture in this chapter" title="Next (Page Down)"><Icon name="arrow" size={20} /></button>
        </>
      ) : null}
      <p className="b-viewer__hint b-small b-muted" aria-hidden="true">Scroll or pinch to zoom · Drag to move · Double-click to zoom or fit · W for width · 0 to fit · Esc to close</p>
    </div>,
    document.body,
  );
}
