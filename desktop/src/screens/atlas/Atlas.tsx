import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import { timeline } from '@/database/repository';
import { TERRAIN_LABELS, TERRITORIES } from '@/features/atlas/data/places';
import { placeDetails, type PlaceDetails } from '@/features/atlas/details';
import { bandFor } from '@/features/atlas/geo/style';
import { boundsOf, computeLayout, hitTest } from '@/features/atlas/layout';
import { buildAtlas, CATEGORY_LABEL, type AtlasModel } from '@/features/atlas/model';
import { summarize, useAtlasPerf } from '@/features/atlas/perf';
import { searchPlaces } from '@/features/atlas/search';
import { useAtlasPrefs } from '@/features/atlas/store';
import type { AtlasCategory, AtlasPlace } from '@/features/atlas/types';
import { clampView, fitBounds, fitScale, focusOn, HOME_BOUNDS, mixView, zoomAbout, ZOOM, type View } from '@/features/atlas/viewport';
import '@/features/diagnostics/store';
import { useEntityVisit } from '@/hooks/useEntityVisit';
import { useUser } from '@/store/user';

import reliefUrl from '../../../../assets/atlas/relief.webp?url';
import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Glyph, MARK, MarkerLayer } from './Markers';
import { AtlasRenderer } from './render';

const ZOOM_STEP = Math.log(1.15);
const LAYERS: { key: AtlasCategory; label: string }[] = [
  { key: 'major-village', label: 'Great hidden villages' },
  { key: 'village', label: 'Other hidden villages' },
  { key: 'landmark', label: 'Natural landmarks & bridges' },
  { key: 'special', label: 'Special locations' },
  { key: 'historical', label: 'Historical sites' },
  { key: 'settlement', label: 'Settlements' },
];
const PRECISION_NOTE: Record<AtlasPlace['spec']['precision'], string> = {
  established: 'Position as on canon maps', approximate: 'Approximate position', schematic: 'Illustrative position', unknown: 'Location unknown',
};
const PANEL_W = 400;
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/**
 * The World Atlas. Same model, layout, hit testing and camera maths as
 * mobile (features/atlas); the map is drawn with Canvas 2D. Desktop: drag to
 * pan, wheel or +/− to zoom, double-click to zoom in, arrows to pan, 0 to
 * reset, / to search, Esc to close; place details dock on the right.
 * `focus` opens on a place; `bench` runs the frame-timing flight used by the
 * Device report.
 */
export function AtlasScreen({ focus, bench }: { focus?: string; bench?: boolean }) {
  const progress = useUser((s) => s.progress);
  const version = useContentVersion();
  const hidden = useAtlasPrefs((s) => s.hidden);
  const toggleLayer = useAtlasPrefs((s) => s.toggle);
  const showAll = useAtlasPrefs((s) => s.showAll);

  const [era, setEra] = useState<string | null>(null);
  const [nationFilter, setNationFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(focus ?? null);
  const [panel, setPanel] = useState<'none' | 'search' | 'layers' | 'list'>('none');
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  /* data */
  const eras = useMemo(() => timeline(progress).eras, [progress, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const model = useMemo(() => buildAtlas(content().snapshot.archive, progress, eras, era), [progress, eras, era, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const selected = selectedId ? model.byId.get(selectedId) ?? null : null;
  useEntityVisit(selected ? selected.ref : null);
  const eraName = era ? model.eras.find((e) => e.id === era)?.name : undefined;

  /* stage & camera */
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
  const frameHook = useRef<((dt: number) => void) | null>(null);
  const lastFrame = useRef(0);
  const fit = fitScale(size);
  const [zoomStep, setZoomStep] = useState(0);
  const zoom = Math.min(ZOOM.max, Math.max(ZOOM.min, Math.exp(zoomStep * ZOOM_STEP)));
  const band = bandFor(zoom);
  const insets = useCallback((open: boolean) => ({ top: 64, bottom: 24, left: 0, right: open ? PANEL_W + 24 : 0 }), []);

  /* what is drawn */
  const hiddenSet = useMemo(() => new Set(hidden), [hidden]);
  const territories = useMemo(() => model.territories.map((t) => ({ id: t.id, label: t.label, labelAt: t.labelAt })), [model]);
  const terrain = useMemo(() => TERRAIN_LABELS.filter((t) => model.byId.has(t.placeId)), [model]);
  const map = useMemo(() => computeLayout({ places: model.places, scale: fit * zoom, zoom, selectedId, hidden: hiddenSet, nation: nationFilter, territories, terrain }),
    [model, fit, zoom, selectedId, hiddenSet, nationFilter, territories, terrain]);
  const lit = useMemo(() => new Set(era ? model.places.filter((p) => p.events.some((e) => e.era === era)).map((p) => p.spec.id) : []), [model, era]);
  const highlight = useMemo(() => {
    if (nationFilter) return nationFilter;
    if (!selected) return null;
    if (selected.category === 'great-nation' || selected.category === 'nation') return selected.spec.id;
    return TERRITORIES.find((t) => t.seatId === selected.spec.id)?.id ?? selected.nationId ?? null;
  }, [nationFilter, selected]);
  const details = useMemo(() => (selected ? placeDetails(selected, model, progress, era) : null), [selected, model, progress, era]);
  const highlightRef = useRef(highlight);
  highlightRef.current = highlight;
  const bandRef = useRef(band);
  bandRef.current = band;

  /* drawing */
  const draw = useCallback(() => {
    raf.current = 0;
    const now = performance.now();
    if (frameHook.current && lastFrame.current) frameHook.current(now - lastFrame.current);
    lastFrame.current = now;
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
          if (!settled && !moving) { /* draw once more after settling so the sharp layer replaces the scaled one */ window.setTimeout(() => request(), 140); }
        } catch (e) { console.warn('[atlas] map failed', e); setFailed(true); return; }
      }
    }
    if (moving || frameHook.current) raf.current = requestAnimationFrame(draw);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const request = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(draw); }, [draw]);
  const setView = useCallback((v: View) => { flight.current = null; view.current = clampView(v, sizeRef.current); settledAt.current = performance.now(); request(); }, [request]);
  const flyTo = useCallback((target: View, dur = 650) => {
    const goal = clampView(target, sizeRef.current);
    if (reduced() || dur === 0) { setView(goal); return; }
    flight.current = { from: view.current, to: goal, start: performance.now(), dur };
    request();
  }, [request, setView]);

  // Size, renderer, first view.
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
        // Keep the map point at the centre when the window is resized.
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

  /* selection & focus */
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
  const select = useCallback((id: string | null, opts: { focus?: boolean } = { focus: true }) => {
    setSelectedId(id);
    setPanel('none');
    if (!id) return;
    const p = model.byId.get(id);
    if (p && opts.focus !== false) frame(p);
  }, [model, frame]);
  const focused = useRef(false);
  useEffect(() => {
    if (!ready || focused.current || !focus) return;
    focused.current = true;
    const p = model.byId.get(focus);
    if (p) frame(p);
  }, [ready, focus, model, frame]);

  /* pointer & keyboard */
  const mapRef = useRef(map);
  mapRef.current = map;
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const local = (e: { clientX: number; clientY: number }) => { const r = stageRef.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const onClickAt = (x: number, y: number) => {
    if (panel !== 'none') { setPanel('none'); return; }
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
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016));
      setView(zoomAbout(view.current, factor, p.x, p.y, sizeRef.current));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [setView]);
  const zoomBy = (f: number) => { const sz = sizeRef.current; const right = selected ? PANEL_W + 24 : 0; flyTo(zoomAbout(view.current, f, (sz.width - right) / 2, sz.height / 2, sz), 320); };
  const reset = () => { setSelectedId(null); setNationFilter(null); flyTo(fitBounds(HOME_BOUNDS, sizeRef.current, insets(false))); };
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
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea');
      if (e.key === 'Escape') { if (panel !== 'none') setPanel('none'); else if (selectedId) setSelectedId(null); else return; e.preventDefault(); }
      else if (e.key === '/' && !typing) { e.preventDefault(); e.stopPropagation(); document.getElementById('atlas-search')?.focus(); }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [panel, selectedId]);

  /* search */
  const results = useMemo(() => (query.trim() ? searchPlaces(content().snapshot.archive, query, progress) : null), [query, progress, version]); // eslint-disable-line react-hooks/exhaustive-deps

  /* benchmark (Device report) */
  const perfStart = useAtlasPerf((st) => st.start);
  const perfFinish = useAtlasPerf((st) => st.finish);
  const perf = useAtlasPerf((st) => st);
  useEffect(() => {
    if (!bench || !ready) return;
    perfStart();
    const deltas: number[] = [];
    frameHook.current = (dt) => deltas.push(dt);
    lastFrame.current = 0;
    request();
    const stops: [number, number, number][] = [[0.6, 1.2, 3], [-5.4, 3.8, 2.4], [4.9, -4.4, 3.5], [7.6, 2.0, 5], [0.62, 1.2, 10], [0, 0, 1.2]];
    const timers = stops.map(([x, y, z], i) => window.setTimeout(() => {
      const v = focusOn({ x, y }, z, sizeRef.current, { top: 0, bottom: 0 });
      flight.current = { from: view.current, to: clampView(v, sizeRef.current), start: performance.now(), dur: 1300 };
    }, i * 1450));
    const done = window.setTimeout(() => {
      frameHook.current = null;
      perfFinish({ ...summarize(deltas.slice(2)), durationS: 8.7, device: `Desktop ${sizeRef.current.width}×${sizeRef.current.height} @${Math.min(2, window.devicePixelRatio || 1)}x`, at: new Date().toISOString() });
    }, stops.length * 1450 + 300);
    return () => { timers.forEach(clearTimeout); clearTimeout(done); frameHook.current = null; };
  }, [bench, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtersOn = hidden.length + (nationFilter ? 1 : 0) + (era ? 1 : 0);

  return (
    <div className="atlas" data-panel={selected && details ? 'open' : undefined}>
      <div className="atlas__stage" ref={stageRef} tabIndex={0} role="application"
        aria-label="World Atlas of the shinobi world. Drag to pan, use the wheel or + and − to zoom, click a place to open its details. Every place is also listed under Places, and can be searched."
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
          <div className="atlas__failed"><Icon name="explore" size={28} /><span className="subheading">The map could not be drawn on this computer</span><span className="small secondary">Every place is still available from Places and search.</span></div>
        )}
        <div className="atlas__markers" ref={layerRef} aria-hidden="true">
          {ready ? <MarkerLayer markers={map.markers} clusters={map.clusters} areas={map.areas} byId={model.byId} selectedId={selectedId} highlightArea={highlight} lit={lit} /> : null}
        </div>
        {!ready ? <div className="atlas__loading"><span className="jp-large">忍界</span><span className="small secondary">Charting the world…</span></div> : null}
      </div>

      <div className="atlas__header">
        <div className="atlas__search glass" data-active={panel === 'search' || undefined}>
          <Icon name="search" size={16} />
          <input id="atlas-search" value={query} onChange={(e) => { setQuery(e.target.value); setPanel('search'); }} onFocus={() => setPanel('search')}
            onKeyDown={(e) => { if (e.key === 'Enter' && results?.hits[0]) select(results.hits[0].id); }}
            placeholder="Search places — Konoha, Oto, Leaf…  ( / )" aria-label="Search places on the atlas" autoComplete="off" />
          {query ? <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setQuery('')}><Icon name="close" size={14} /></button> : null}
        </div>
        <button type="button" className="atlas__btn glass" aria-label="Layers, eras and filters" aria-expanded={panel === 'layers'} data-on={(panel === 'layers' || filtersOn > 0) || undefined}
          onClick={() => setPanel(panel === 'layers' ? 'none' : 'layers')}>
          <Icon name="panel" size={18} />{filtersOn ? <i className="atlas__dot" /> : null}
        </button>
        <button type="button" className="atlas__btn glass" aria-label="List of places" aria-expanded={panel === 'list'} onClick={() => setPanel(panel === 'list' ? 'none' : 'list')}><Icon name="outline" size={18} /></button>
      </div>

      {(era || nationFilter) && panel === 'none' ? (
        <div className="atlas__context">
          {era ? <button type="button" className="glass atlas__chip" onClick={() => setEra(null)} aria-label={`Era ${eraName}. Click to clear.`}>{`Era · ${eraName}`}<Icon name="close" size={12} /></button> : null}
          {nationFilter ? <button type="button" className="glass atlas__chip" onClick={() => setNationFilter(null)} aria-label={`${model.byId.get(nationFilter)?.name}. Click to clear.`}>{model.byId.get(nationFilter)?.name}<Icon name="close" size={12} /></button> : null}
        </div>
      ) : null}

      {!failed ? (
        <div className="atlas__controls">
          <button type="button" className="atlas__btn glass" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoomBy(1.8)}>+</button>
          <button type="button" className="atlas__btn glass" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoomBy(1 / 1.8)}>−</button>
          <button type="button" className="atlas__btn glass" aria-label="Reset view" title="Reset view (0)" onClick={reset}><Icon name="explore" size={18} /></button>
        </div>
      ) : null}

      {panel === 'search' && query.trim() && results ? <SearchResults results={results} model={model} query={query} onPick={(id) => select(id)} /> : null}
      {panel === 'layers' ? (
        <div className="atlas__panel glass">
          <span className="label muted">Era</span>
          <div className="chips">
            <button type="button" className="toggle-chip" aria-pressed={!era} onClick={() => setEra(null)}>Present</button>
            {model.eras.map((e) => <button key={e.id} type="button" className="toggle-chip" aria-pressed={era === e.id} onClick={() => setEra(e.id)}>{e.name}</button>)}
          </div>
          <p className="caption muted">Places show how they stood in that era where the story says so; events of the era are marked.</p>
          <span className="label muted">Show</span>
          {LAYERS.map((l) => (
            <label key={l.key} className="atlas__toggle">
              <Glyph category={l.key} size={l.key === 'major-village' ? 14 : 11} />
              <span className="small" data-off={hidden.includes(l.key) || undefined}>{l.label}</span>
              <input type="checkbox" className="switch" checked={!hidden.includes(l.key)} onChange={() => toggleLayer(l.key)} />
            </label>
          ))}
          <span className="label muted">Country</span>
          <div className="chips">
            <button type="button" className="toggle-chip" aria-pressed={!nationFilter} onClick={() => setNationFilter(null)}>All</button>
            {model.places.filter((p) => (p.category === 'great-nation' || p.category === 'nation') && p.at).map((n) => (
              <button key={n.spec.id} type="button" className="toggle-chip" aria-pressed={nationFilter === n.spec.id} onClick={() => {
                setNationFilter(n.spec.id);
                setPanel('none');
                const r = n.spec.extent?.radius ?? 1.5;
                flyTo(fitBounds({ minX: n.at!.x - r, minY: n.at!.y - r, maxX: n.at!.x + r, maxY: n.at!.y + r }, sizeRef.current, insets(false), 4));
              }}>{n.name}</button>
            ))}
          </div>
          {filtersOn ? <button type="button" className="link-btn caption accent-link" onClick={() => { showAll(); setEra(null); setNationFilter(null); }}>Clear filters</button> : null}
        </div>
      ) : null}
      {panel === 'list' ? <PlaceList model={model} onPick={(id) => select(id)} onClose={() => setPanel('none')} /> : null}

      {selected && details ? (
        <LocationPanel place={selected} details={details} eraName={eraName} onClose={() => setSelectedId(null)} onSelect={(id) => select(id)} />
      ) : ready && panel === 'none' ? (
        <p className="atlas__hint caption">Drag to explore · wheel or double-click to zoom · click a place</p>
      ) : null}
      {bench ? <p className="atlas__bench caption">{perf.running ? 'Measuring frame times…' : perf.result ? `Done: ${perf.result.avgFps} fps average · see the Device report` : 'Preparing the benchmark…'}</p> : null}
    </div>
  );
}

function SearchResults({ results, model, query, onPick }: { results: ReturnType<typeof searchPlaces>; model: AtlasModel; query: string; onPick: (id: string) => void }) {
  const { hits, hiddenMatches } = results;
  return (
    <div className="atlas__panel atlas__panel--search glass" role="listbox" aria-label="Places">
      {hits.map((h) => {
        const p = model.byId.get(h.id);
        const nation = p?.nationId ? model.byId.get(p.nationId)?.name : p?.parentId ? model.byId.get(p.parentId)?.name : undefined;
        const alias = h.matched !== h.name ? `“${h.matched}” · ` : '';
        return (
          <button key={h.id} type="button" role="option" aria-selected={false} className="atlas__result" onClick={() => onPick(h.id)}>
            {p ? <Glyph category={p.category === 'great-nation' || p.category === 'nation' ? 'special' : p.category} size={11} /> : null}
            <span><span className="bodyStrong">{h.name}</span><span className="caption muted">{`${alias}${h.category}${nation ? ` · ${nation}` : ''}${h.precision === 'unknown' ? ' · location unknown' : h.precision === 'approximate' ? ' · approximate' : ''}`}</span></span>
          </button>
        );
      })}
      {!hits.length ? (
        <div className="atlas__empty">
          <span className="small">{hiddenMatches ? 'Not yet in your story' : `No place called “${query.trim()}”`}</span>
          <span className="caption muted">{hiddenMatches ? `${hiddenMatches === 1 ? 'A place matching this appears' : `${hiddenMatches} places matching this appear`} later than your spoiler setting allows.` : 'Try another spelling, a village nickname (Leaf, Sand, Mist…), or a country.'}</span>
        </div>
      ) : hiddenMatches ? <p className="caption muted atlas__more">{`${hiddenMatches} more beyond your spoiler setting`}</p> : null}
    </div>
  );
}

/** Accessible list of every visible place, grouped by country; includes uncharted places. */
function PlaceList({ model, onPick, onClose }: { model: AtlasModel; onPick: (id: string) => void; onClose: () => void }) {
  const nations = model.places.filter((p) => p.category === 'great-nation' || p.category === 'nation');
  const placed = new Set<string>();
  const groups = nations.map((n) => {
    const inside = model.places.filter((p) => p.nationId === n.spec.id && p.spec.id !== n.spec.id && !p.parentId);
    inside.forEach((p) => placed.add(p.spec.id));
    placed.add(n.spec.id);
    return { head: n, inside };
  });
  const rest = model.places.filter((p) => !placed.has(p.spec.id) && !p.parentId && p.at);
  const uncharted = model.places.filter((p) => !p.at);
  const Row = ({ p, indent }: { p: AtlasPlace; indent?: boolean }) => (
    <button type="button" className="atlas__list-row" data-indent={indent || undefined} onClick={() => onPick(p.spec.id)}>
      <span className={indent ? 'small secondary' : 'subheading'}>{p.name}</span>
      <span className="caption muted">{CATEGORY_LABEL[p.category]}</span>
    </button>
  );
  return (
    <div className="atlas__panel atlas__panel--list glass">
      <div className="atlas__list-head"><span className="label muted">{`Places · ${model.places.length}`}</span><button type="button" className="icon-btn" aria-label="Close list" onClick={onClose}><Icon name="close" size={16} /></button></div>
      <div className="atlas__list-body">
        {groups.map((g) => <div key={g.head.spec.id}><Row p={g.head} />{g.inside.map((p) => <Row key={p.spec.id} p={p} indent />)}</div>)}
        {rest.length ? <div><span className="label muted">Other places</span>{rest.map((p) => <Row key={p.spec.id} p={p} indent />)}</div> : null}
        {uncharted.length ? <div><span className="label muted">Uncharted</span><p className="caption muted">Canon never places these on the map.</p>{uncharted.map((p) => <Row key={p.spec.id} p={p} indent />)}</div> : null}
      </div>
    </div>
  );
}

/** Place details, docked on the right (mobile LocationSheet). */
function LocationPanel({ place, details, eraName, onClose, onSelect }: { place: AtlasPlace; details: PlaceDetails; eraName?: string; onClose: () => void; onSelect: (id: string) => void }) {
  const tint = place.category === 'major-village' ? MARK.major : place.category === 'village' ? MARK.village : 'var(--c-text-secondary)';
  const where = [details.parent?.name, details.nation?.name].filter(Boolean).join(' · ');
  return (
    <aside className="atlas__place glass" aria-label={`${place.name} details`}>
      <header className="atlas__place-head">
        <Glyph category={place.category === 'great-nation' || place.category === 'nation' ? 'special' : place.category} selected />
        <div>
          <span className="label" style={{ color: tint }}>{`${CATEGORY_LABEL[place.category]}${where ? ` · ${where}` : ''}`}</span>
          <h2 className="heading">{place.name}</h2>
          <p className="small secondary">{place.tagline}</p>
        </div>
        <button type="button" className="icon-btn" aria-label="Close details" onClick={onClose}><Icon name="close" size={18} /></button>
      </header>
      <div className="chips">
        <span className="chip" data-tone={place.spec.precision === 'established' ? 'canon' : 'estimate'}>{PRECISION_NOTE[place.spec.precision]}</span>
        {place.state === 'ruins' ? <span className="chip">{eraName ? `In ruins · ${eraName}` : 'In ruins'}</span> : null}
        {place.state === 'not-yet' ? <span className="chip">{eraName ? `Not yet founded · ${eraName}` : 'Not yet founded'}</span> : null}
        {place.events.length ? <span className="chip atlas__events-chip">{`${place.events.length} event${place.events.length > 1 ? 's' : ''}`}</span> : null}
      </div>
      <div className="atlas__place-body">
        {details.overview.length ? <Section title="Overview">{details.overview.map((p, i) => <p key={i} className="body secondary">{p}</p>)}</Section> : null}
        <Section title="Geography">
          <p className="small secondary">{place.spec.placement}</p>
          {place.stateNote ? <p className="small muted">{place.stateNote}</p> : null}
          {details.facts.length ? <dl className="facts">{details.facts.map((f) => <div key={f.label} className="facts__row"><dt className="label muted">{f.label}</dt><dd>{f.value}</dd></div>)}</dl> : null}
          <div className="chips">
            {details.nation ? <PlaceChip label={details.nation.name} kind="Nation" onClick={() => onSelect(details.nation!.spec.id)} /> : null}
            {details.parent ? <PlaceChip label={details.parent.name} kind="Inside" onClick={() => onSelect(details.parent!.spec.id)} /> : null}
          </div>
        </Section>
        {details.inside.length ? <Section title={place.ref.kind === 'village' ? 'Places in the village' : 'Places here'}><div className="chips">{details.inside.map((p) => <PlaceChip key={p.spec.id} label={p.name} kind={CATEGORY_LABEL[p.category]} onClick={() => onSelect(p.spec.id)} />)}</div></Section> : null}
        {details.events.length ? (
          <Section title={eraName ? `History here · ${eraName}` : 'History here'}>
            {details.events.map((e) => (
              <Link key={e.id} to={{ name: 'timeline-event', id: e.id }} className="atlas__event">
                <i aria-hidden="true" /><span><span className="small">{e.name}</span>{e.at ? <span className="caption muted">{`at ${e.at}`}</span> : null}</span><Icon name="arrow" size={14} />
              </Link>
            ))}
          </Section>
        ) : null}
        {details.people.length ? (
          <Section title={`People · ${details.peopleTotal}`}>
            <div className="chips">{details.people.map((c) => <Link key={c.id} to={recordRoute({ kind: 'character', id: c.id })} className="entity-chip">{c.name}</Link>)}</div>
            {details.peopleArchive ? (
              <Link to={recordRoute(details.peopleArchive.ref)} className="atlas__all" aria-label={`View all ${details.peopleTotal} people in the ${details.peopleArchive.name} archive`}>
                {`View all ${details.peopleTotal}`}{details.peopleArchive.ref.id !== place.ref.id ? <span className="muted">{` in ${details.peopleArchive.name}`}</span> : null}<Icon name="arrow" size={14} />
              </Link>
            ) : null}
          </Section>
        ) : null}
        {details.clans.length ? <Section title="Clans"><div className="chips">{details.clans.map((c) => <Link key={c.id} to={recordRoute({ kind: 'clan', id: c.id })} className="entity-chip">{c.name}</Link>)}</div></Section> : null}
        {details.organizations.length ? <Section title="Organisations"><div className="chips">{details.organizations.map((o) => <Link key={o.id} to={recordRoute({ kind: 'organization', id: o.id })} className="entity-chip">{o.name}</Link>)}</div></Section> : null}
        {details.nearby.length ? <Section title="Elsewhere in the country"><div className="chips">{details.nearby.map((p) => <PlaceChip key={p.spec.id} label={p.name} onClick={() => onSelect(p.spec.id)} />)}</div></Section> : null}
        {details.related.length ? <Section title="Connected in the archive"><div className="chips">{details.related.map((p) => <PlaceChip key={p.id} label={p.name} onClick={() => onSelect(p.id)} />)}</div></Section> : null}
        {!details.overview.length && !details.people.length && !details.events.length ? <p className="caption muted">Nothing more about this place is revealed at your spoiler setting yet.</p> : null}
        <div className="row-actions">
          <LinkButton to={recordRoute(place.ref)} variant="ghost" iconAfter="arrow">Open archive record</LinkButton>
          <Link to={{ name: 'manga-browse', params: { location: place.ref.id } }} className="btn btn--quiet">Chapters set here<Icon name="arrow" size={16} /></Link>
        </div>
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="atlas__section"><span className="label muted">{title}</span>{children}</section>;
}

function PlaceChip({ label, kind, onClick }: { label: string; kind?: string; onClick: () => void }) {
  return <button type="button" className="entity-chip atlas__place-chip" onClick={onClick} aria-label={kind ? `${label}, ${kind}` : label}>{kind ? <span className="caption muted">{kind}</span> : null}{label}</button>;
}
