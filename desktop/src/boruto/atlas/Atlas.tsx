import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { atlasIdOf, buildBorutoAtlas, nationName, placeLinks, type BorutoAtlas } from '@/boruto/atlas/model';
import { BORUTO_MARKERS } from '@/boruto/atlas/palette';
import { borutoEntry } from '@/boruto/content/catalogue';
import { KIND_LABEL, type Connection } from '@/boruto/content/repository';
import { useBoruto } from '@/boruto/store';
import { content, useContentVersion } from '@/database/contentStore';
import { TERRAIN_LABELS, TERRITORIES } from '@/features/atlas/data/places';
import { bandFor } from '@/features/atlas/geo/style';
import { boundsOf, computeLayout, hitTest } from '@/features/atlas/layout';
import { CATEGORY_LABEL } from '@/features/atlas/model';
import type { AtlasPlace } from '@/features/atlas/types';
import { clampView, fitBounds, fitScale, focusOn, HOME_BOUNDS, mixView, zoomAbout, ZOOM, type View } from '@/features/atlas/viewport';

import reliefUrl from '../../../../assets/atlas/relief.webp?url';
import { Link } from '../../router/router';
import { recordRoute, type Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { MarkerLayer } from '../../screens/atlas/Markers';
import { AtlasRenderer } from '../../screens/atlas/render';
import { entryRoute } from '../ui/Cards';
import { BorutoImage } from '../ui/Picture';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });
const ZOOM_STEP = Math.log(1.15);
const PANEL_W = 400;
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/**
 * The Boruto Atlas (phone: AtlasScreen): the shared world map, same
 * geography, renderer, layout, hit testing and camera maths as the Naruto
 * Atlas, drawn in Boruto's celestial marker colours. Places with a Boruto
 * entry carry a blue mark and open their Boruto profile; every other place
 * links to its Naruto record. `focus` takes a Boruto entry id or a map id.
 * Desktop: drag to pan, wheel or +/− to zoom, double-click to zoom in,
 * arrows to pan, 0 to reset, Esc to close the panel.
 */
export function BorutoAtlasMap({ focus }: { focus?: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const version = useContentVersion();
  const atlas = useMemo(() => buildBorutoAtlas(content().snapshot.archive, spoilers), [spoilers, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const { model } = atlas;
  const focusId = useMemo(() => {
    if (!focus) return null;
    const e = borutoEntry(focus);
    return (e && atlasIdOf(e)) ?? (model.byId.has(focus) ? focus : null);
  }, [focus, model]);
  const [selectedId, setSelectedId] = useState<string | null>(focusId);
  const [onlyBoruto, setOnlyBoruto] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const selected = selectedId ? model.byId.get(selectedId) ?? null : null;

  /* stage & camera (as the Naruto Atlas) */
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1200, height: 800 });
  const sizeRef = useRef(size);
  const view = useRef<View>({ s: 1, tx: 0, ty: 0 });
  const flight = useRef<{ from: View; to: View; start: number; dur: number } | null>(null);
  const settledAt = useRef(0);
  const raf = useRef(0);
  const renderer = useRef<AtlasRenderer | null>(null);
  const fit = fitScale(size);
  const [zoomStep, setZoomStep] = useState(0);
  const zoom = Math.min(ZOOM.max, Math.max(ZOOM.min, Math.exp(zoomStep * ZOOM_STEP)));
  const band = bandFor(zoom);
  const insets = useCallback((open: boolean) => ({ top: 72, bottom: open ? 24 : 120, left: 0, right: open ? PANEL_W + 24 : 0 }), []);

  /* what is drawn */
  const places = useMemo(() => (onlyBoruto ? model.places.filter((p) => atlas.lit.has(p.spec.id) || p.category === 'great-nation') : model.places), [model, atlas, onlyBoruto]);
  const territories = useMemo(() => model.territories.map((t) => ({ id: t.id, label: t.label, labelAt: t.labelAt })), [model]);
  const terrain = useMemo(() => TERRAIN_LABELS.filter((t) => model.byId.has(t.placeId)), [model]);
  const map = useMemo(() => computeLayout({ places, scale: fit * zoom, zoom, selectedId, territories, terrain }), [places, fit, zoom, selectedId, territories, terrain]);
  const highlight = useMemo(() => {
    if (!selected) return null;
    if (selected.category === 'great-nation' || selected.category === 'nation') return selected.spec.id;
    return TERRITORIES.find((t) => t.seatId === selected.spec.id)?.id ?? selected.nationId ?? null;
  }, [selected]);
  const highlightRef = useRef(highlight);
  highlightRef.current = highlight;

  const draw = useCallback(() => {
    raf.current = 0;
    const now = performance.now();
    const f = flight.current;
    let moving = false;
    if (f) {
      const t = Math.min(1, (now - f.start) / f.dur);
      view.current = mixView(f.from, f.to, ease(t), sizeRef.current);
      if (t >= 1) { flight.current = null; view.current = f.to; settledAt.current = now; } else moving = true;
    }
    const v = view.current;
    const { width: w, height: h } = sizeRef.current;
    const step = Math.round(Math.log(v.s / fitScale(sizeRef.current)) / ZOOM_STEP);
    setZoomStep((cur) => (cur === step ? cur : step));
    const layer = layerRef.current;
    if (layer) { layer.style.setProperty('--s', String(v.s)); layer.style.setProperty('--tx', `${v.tx}px`); layer.style.setProperty('--ty', `${v.ty}px`); }
    const canvas = canvasRef.current;
    const r = renderer.current;
    if (canvas && r) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      const ctx = canvas.getContext('2d');
      if (ctx) {
        try {
          const settled = !moving && now - settledAt.current > 120;
          r.draw(ctx, v, bandFor(v.s / fitScale(sizeRef.current)), fitScale(sizeRef.current), w, h, dpr, highlightRef.current, settled);
          if (!settled && !moving) window.setTimeout(() => request(), 140);
        } catch (e) { console.warn('[boruto atlas] map failed', e); setFailed(true); return; }
      }
    }
    if (moving) raf.current = requestAnimationFrame(draw);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const request = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(draw); }, [draw]);
  const setView = useCallback((v: View) => { flight.current = null; view.current = clampView(v, sizeRef.current); settledAt.current = performance.now(); request(); }, [request]);
  const flyTo = useCallback((target: View, dur = 650) => {
    const goal = clampView(target, sizeRef.current);
    if (reduced() || dur === 0) { setView(goal); return; }
    flight.current = { from: view.current, to: goal, start: performance.now(), dur };
    request();
  }, [request, setView]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    renderer.current = new AtlasRenderer(reliefUrl, () => request());
    let first = true;
    const ro = new ResizeObserver(([e]) => {
      const next = { width: Math.max(1, Math.round(e.contentRect.width)), height: Math.max(1, Math.round(e.contentRect.height)) };
      const prev = sizeRef.current;
      sizeRef.current = next;
      setSize(next);
      renderer.current?.invalidate();
      if (first) { first = false; view.current = fitBounds(HOME_BOUNDS, next, insets(false)); setZoomStep(Math.round(Math.log(view.current.s / fitScale(next)) / ZOOM_STEP)); }
      else {
        const c = { x: (prev.width / 2 - view.current.tx) / view.current.s, y: (prev.height / 2 - view.current.ty) / view.current.s };
        const s = view.current.s * fitScale(next) / fitScale(prev);
        view.current = clampView({ s, tx: next.width / 2 - c.x * s, ty: next.height / 2 - c.y * s }, next);
      }
      request();
    });
    ro.observe(el);
    const t = window.setTimeout(() => setReady(true), 60);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; window.clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { request(); }, [highlight, band, map, request]);

  /* selection */
  const frame = useCallback((p: AtlasPlace) => {
    if (!p.at) return;
    const sz = sizeRef.current;
    const inset = insets(true);
    const z = view.current.s / fitScale(sz);
    if (p.category === 'great-nation' || p.category === 'nation') {
      const r = p.spec.extent?.radius ?? 1.5;
      flyTo(fitBounds({ minX: p.at.x - r, minY: p.at.y - r, maxX: p.at.x + r, maxY: p.at.y + r }, sz, inset, 4));
      return;
    }
    const target = p.parentId ? Math.max(z, 9) : p.category === 'major-village' ? Math.max(z, 2.6) : Math.max(z, 3.4);
    const v = focusOn(p.at, target, sz, inset);
    flyTo({ ...v, tx: v.tx - inset.right / 2 });
  }, [flyTo, insets]);
  const select = useCallback((id: string | null) => {
    setSelectedId(id);
    const p = id ? model.byId.get(id) : undefined;
    if (p) frame(p);
  }, [model, frame]);
  const framed = useRef(false);
  useEffect(() => {
    if (!ready || framed.current || !focusId) return;
    framed.current = true;
    const p = model.byId.get(focusId);
    if (p) frame(p);
  }, [ready, focusId, model, frame]);

  /* pointer & keyboard */
  const mapRef = useRef(map);
  mapRef.current = map;
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const local = (e: { clientX: number; clientY: number }) => { const r = stageRef.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const onClickAt = (x: number, y: number) => {
    const hit = hitTest(mapRef.current, view.current, x, y);
    if (!hit) { if (selectedId) setSelectedId(null); return; }
    if (hit.kind === 'place' || hit.kind === 'area') { select(hit.id); return; }
    const pts = hit.members.map((id) => model.byId.get(id)?.at).filter((p): p is NonNullable<typeof p> => !!p);
    flyTo(fitBounds(boundsOf(pts, 0.25), sizeRef.current, insets(!!selectedId)));
  };
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = local(e);
      setView(zoomAbout(view.current, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), p.x, p.y, sizeRef.current));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [setView]);
  const zoomBy = (f: number) => { const sz = sizeRef.current; const right = selected ? PANEL_W + 24 : 0; flyTo(zoomAbout(view.current, f, (sz.width - right) / 2, sz.height / 2, sz), 320); };
  const reset = () => { setSelectedId(null); flyTo(fitBounds(HOME_BOUNDS, sizeRef.current, insets(false))); };
  const onKey = (e: React.KeyboardEvent) => {
    const step = 80;
    const v = view.current;
    if (e.key === 'ArrowLeft') setView({ ...v, tx: v.tx + step });
    else if (e.key === 'ArrowRight') setView({ ...v, tx: v.tx - step });
    else if (e.key === 'ArrowUp') setView({ ...v, ty: v.ty + step });
    else if (e.key === 'ArrowDown') setView({ ...v, ty: v.ty - step });
    else if (e.key === '+' || e.key === '=') zoomBy(1.8);
    else if (e.key === '-') zoomBy(1 / 1.8);
    else if (e.key === '0') reset();
    else if (e.key === 'Escape' && selectedId) setSelectedId(null);
    else return;
    e.preventDefault();
  };

  const boruto = [...atlas.entryAt.values()];

  return (
    <div className="atlas b-atlas" data-panel={selected ? 'open' : undefined}>
      <div className="atlas__stage" ref={stageRef} tabIndex={0} role="application"
        aria-label="Atlas of the shinobi world. Drag to pan, use the wheel or + and − to zoom, click a place for its details. Places in the Boruto archive carry a blue mark and are also listed below the map."
        onKeyDown={onKey}
        onPointerDown={(e) => { if (e.button !== 0) return; flight.current = null; drag.current = { ...local(e), moved: false }; }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const p = local(e);
          const dx = p.x - d.x; const dy = p.y - d.y;
          if (!d.moved && Math.hypot(dx, dy) < 3) return;
          if (!d.moved) { d.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
          d.x = p.x; d.y = p.y;
          setView({ ...view.current, tx: view.current.tx + dx, ty: view.current.ty + dy });
        }}
        onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved) { const p = local(e); onClickAt(p.x, p.y); } }}
        onPointerCancel={() => { drag.current = null; }}
        onDoubleClick={(e) => { const p = local(e); flyTo(zoomAbout(view.current, 2.2, p.x, p.y, sizeRef.current), 380); }}>
        {!failed ? <canvas ref={canvasRef} className="atlas__canvas" /> : (
          <div className="atlas__failed"><Icon name="explore" size={28} /><span className="b-subheading">The map could not be drawn on this computer</span><span className="b-small b-muted">Every place is still listed under Villages &amp; Locations.</span></div>
        )}
        <div className="atlas__markers" ref={layerRef} aria-hidden="true">
          {ready ? <MarkerLayer markers={map.markers} clusters={map.clusters} areas={map.areas} byId={model.byId} selectedId={selectedId} highlightArea={highlight} lit={atlas.lit} palette={BORUTO_MARKERS} /> : null}
        </div>
        <div className="b-atlas__wash" aria-hidden="true" />
        {!ready ? <div className="atlas__loading"><span className="b-jp" style={{ fontSize: 30 }}>地図</span><span className="b-small b-muted">Charting the world…</span></div> : null}
      </div>

      <div className="b-atlas__header">
        <div className="b-atlas__title glass"><span className="b-mono-sm b-accent">World · 地図</span><h1 className="b-subheading">Atlas</h1></div>
        <button type="button" role="switch" aria-checked={onlyBoruto} className="b-atlas__toggle glass" data-on={onlyBoruto || undefined} onClick={() => setOnlyBoruto((v) => !v)}>
          <i aria-hidden="true" /><span className="b-mono-sm">Only Boruto places</span>
        </button>
      </div>

      {!failed ? (
        <div className="atlas__controls">
          <button type="button" className="atlas__btn glass" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoomBy(1.8)}>+</button>
          <button type="button" className="atlas__btn glass" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoomBy(1 / 1.8)}>−</button>
          <button type="button" className="atlas__btn glass" aria-label="Show the whole world" title="Reset view (0)" onClick={reset}><Icon name="explore" size={18} /></button>
        </div>
      ) : null}

      {selected ? (
        <PlacePanel key={selected.spec.id} place={selected} atlas={atlas} onClose={() => setSelectedId(null)} onSelect={select} />
      ) : (
        <div className="b-atlas__strip glass">
          <span className="b-label b-muted">In the Boruto archive · {boruto.length}</span>
          <ul className="b-atlas__chips">
            {boruto.map((e) => <li key={e.id}><button type="button" className="b-atlas__chip" onClick={() => select(atlasIdOf(e) ?? null)} aria-label={`Show ${e.name} on the map`}><i aria-hidden="true" />{e.name}</button></li>)}
            {atlas.unplaced.map((e) => <li key={e.id}><Link to={entryRoute(e.id)} className="b-atlas__chip" data-unplaced aria-label={`${e.name}, not on the map yet. Opens its profile.`}>{e.name} · not mapped</Link></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

/** The selected place, docked on the right; its own content scrolls. */
function PlacePanel({ place, atlas, onClose, onSelect }: { place: AtlasPlace; atlas: BorutoAtlas; onClose: () => void; onSelect: (id: string) => void }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const entry = atlas.entryAt.get(place.spec.id);
  const links = useMemo(() => placeLinks(entry, spoilers), [entry, spoilers]);
  const nation = nationName(atlas, place);
  const children = atlas.model.places.filter((p) => p.parentId === place.spec.id || (!p.parentId && p.nationId === place.spec.id && p.spec.id !== place.spec.id));
  const borutoChildren = children.filter((p) => atlas.entryAt.has(p.spec.id));
  return (
    <aside className="atlas__place b-atlas__panel glass b-appear" aria-label={entry?.name ?? place.name}>
      <div className="b-atlas__panelhead">
        {entry ? <BorutoImage entry={entry} placement="thumbnail" framed={false} className="b-atlas__panelart" decorative /> : null}
        <div className="b-stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
          <span className="b-mono-sm b-accent">{CATEGORY_LABEL[place.category]}{nation ? ` · ${nation}` : ''}</span>
          <h2 className="b-heading">{entry?.name ?? place.name}</h2>
          {place.nameJp ? <span className="b-mono-sm b-muted">{place.nameJp}</span> : null}
        </div>
        <button type="button" className="b-iconbtn" aria-label="Close" onClick={onClose}><Icon name="close" size={16} /></button>
      </div>
      <p className="b-body b-ice">{entry?.tagline ?? place.tagline}</p>
      {entry ? (
        <Link to={entryRoute(entry.id)} className="b-btn" data-variant="primary"><span>Open {KIND_LABEL[entry.kind].toLowerCase()} profile</span><Icon name="arrow" size={15} /></Link>
      ) : (
        <div className="b-stack" style={{ gap: 8 }}>
          <p className="b-small b-muted">Not covered by the Boruto archive yet. Its history so far is in the Naruto archive.</p>
          <Link to={recordRoute(place.ref)} className="b-cross" aria-label={`Open ${place.name} in the Naruto universe`}>
            <span className="b-jp" style={{ fontSize: 16, color: '#D9CDB4' }} aria-hidden="true">忍</span><span className="b-small b-ice" style={{ flex: 1 }}>See {place.name} in the Naruto archive</span><Icon name="arrow" size={14} />
          </Link>
        </div>
      )}
      <Group title="People" items={links.people} />
      <Group title="Events here" items={links.events} />
      <Group title="Groups" items={links.groups} />
      {borutoChildren.length ? (
        <div className="b-stack" style={{ gap: 6 }}>
          <h3 className="b-label b-muted">Within {place.name}</h3>
          <ul className="b-atlas__links">
            {borutoChildren.map((p) => {
              const e = atlas.entryAt.get(p.spec.id)!;
              return <li key={p.spec.id}><button type="button" className="b-atlas__link" onClick={() => onSelect(p.spec.id)}><span className="b-strong b-clamp1">{e.name}</span><span className="b-small b-muted b-clamp1">{e.tagline}</span></button></li>;
            })}
          </ul>
        </div>
      ) : null}
      <div className="b-stack" style={{ gap: 2 }}>
        <span className="b-mono-sm b-faint">Position · {place.spec.precision}</span>
        <span className="b-small b-faint">{place.spec.placement}</span>
      </div>
      <Link to={b({ screen: 'world', section: 'atlas' })} className="b-action"><span>Every Boruto place, by region</span><Icon name="arrow" size={13} /></Link>
    </aside>
  );
}

function Group({ title, items }: { title: string; items: Connection[] }) {
  if (!items.length) return null;
  return (
    <div className="b-stack" style={{ gap: 6 }}>
      <h3 className="b-label b-muted">{title}</h3>
      <ul className="b-atlas__links">
        {items.slice(0, 8).map((l) => (
          <li key={l.entry.id}><Link to={entryRoute(l.entry.id)} className="b-atlas__link" aria-label={`${l.entry.name}. ${l.note}`}><span className="b-strong b-clamp1">{l.entry.name}</span><span className="b-small b-muted b-clamp1">{l.note}</span></Link></li>
        ))}
      </ul>
    </div>
  );
}
