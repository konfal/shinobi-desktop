import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

import { BORUTO_CATALOGUE } from '@/boruto/content/catalogue';
import { NETWORK_KINDS } from '@/boruto/network/bonds';
import { useBoruto } from '@/boruto/store';
import { useContentVersion } from '@/database/contentStore';
import { getVisibleEntity, hiddenRelationships } from '@/database/repository';
import type { Character, RelationshipType } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { emphasis, paintOrder } from '@/features/relationships/focus';
import { egoGraph, type GraphNode } from '@/features/relationships/graph';
import { fitCamera, halfExtents } from '@/features/relationships/layout';
import { relStyle } from '@/features/relationships/relStyle';
import { kindLabels } from '@/features/search/search';
import { useEntityVisit } from '@/hooks/useEntityVisit';
import { useUser } from '@/store/user';
import { borutoCounterpart } from '@/universe/access';
import { markFor } from '@/utils/mark';

import { Link, navigate } from '../router/router';
import { recordRoute } from '../router/routes';
import { Art } from '../ui/Art';
import { Button } from '../ui/Button';
import { EditorialLabel } from '../ui/Editorial';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../ui/States';

const MIN_FIT = 0.6;
const MIN_ZOOM = 0.45;
const MAX_ZOOM = 2.5;
const REVEAL = 60;
const keyOf = (n: Pick<GraphNode, 'ref'>) => `${n.ref.kind}:${n.ref.id}`;

/** Route wrapper: a character beyond the reader's setting is not named. */
export function NetworkScreen({ id }: { id: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const resolve = (cid: string) => getVisibleEntity({ kind: 'character', id: cid }, progress) as Character | undefined;
  const c = resolve(id);
  if (!c) {
    const exists = !!getVisibleEntity({ kind: 'character', id }, { mode: 'full' });
    return <div className="page"><EmptyState kanji={exists ? '護' : '迷'} title={exists ? 'Sealed at your spoiler setting' : 'This character isn’t in the archive'}>{exists ? 'This network opens once you have read far enough.' : 'It may have been renamed or removed.'}</EmptyState></div>;
  }
  return <Network key={id} initial={c} resolve={resolve} />;
}

/**
 * Relationship Network: a one-hop graph around a character — bonds, clan,
 * village and organisations — from the shared, spoiler-filtered ego graph.
 * Desktop: drag to pan, wheel or +/− to zoom, 0 resets, Esc clears the
 * selection; details sit beside the graph; recentre to walk the network.
 */
function Network({ initial, resolve }: { initial: Character; resolve: (id: string) => Character | undefined }) {
  const progress = useUser((s) => s.progress);
  const [trail, setTrail] = useState<string[]>([initial.id]);
  const centerId = trail[trail.length - 1];
  const center = resolve(centerId) ?? initial;
  useEntityVisit({ kind: 'character', id: center.id });
  const [only, setOnly] = useState<RelationshipType | undefined>();
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: 900, h: 600 });
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setStage({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const graph = useMemo(() => egoGraph(center, progress, { aspect: stage.w / stage.h, only }), [center, progress, stage.w, stage.h, only]);
  const camera = useMemo(() => fitCamera(graph.bounds, stage.w, stage.h, MIN_FIT), [graph.bounds, stage.w, stage.h]);
  const [view, setView] = useState(camera);
  useEffect(() => { setView(camera); }, [camera]);
  const { hw, hh } = halfExtents(graph.bounds);

  const [picked, setPicked] = useState<GraphNode | null>(null);
  const centerKey = keyOf(graph.center);
  const selected = picked && (keyOf(picked) === centerKey || graph.nodes.some((n) => keyOf(n) === keyOf(picked))) ? picked : null;
  const selectedKey = selected ? keyOf(selected) : null;
  const hidden = hiddenRelationships(center.id, progress);
  // The same person in the Boruto universe (as on the phone): only once Boruto is open and its own settings reveal them.
  const borutoSpoilers = useBoruto((s) => s.spoilers);
  const borutoSelf = borutoCounterpart({ kind: 'character', id: center.id }, progress, borutoSpoilers, BORUTO_CATALOGUE, NETWORK_KINDS);
  const nodeKeys = useMemo(() => graph.nodes.map(keyOf), [graph]);
  const keyedLinks = useMemo(() => graph.links.map((l) => ({ ...l, a: `character:${l.a}`, b: `character:${l.b}` })), [graph]);
  const focus = useMemo(() => emphasis(selectedKey, centerKey, nodeKeys, keyedLinks), [selectedKey, centerKey, nodeKeys, keyedLinks]);
  const order = useMemo(() => paintOrder([centerKey, ...nodeKeys], selectedKey, focus.related), [centerKey, nodeKeys, selectedKey, focus]);
  const byKey = useMemo(() => new Map([graph.center, ...graph.nodes].map((n) => [keyOf(n), n])), [graph]);

  // Wheel zoom around the pointer.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left - r.width / 2;
      const py = e.clientY - r.top - r.height / 2;
      setView((v) => {
        const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.scale * (e.deltaY < 0 ? 1.12 : 0.89)));
        return { scale, tx: px - ((px - v.tx) * scale) / v.scale, ty: py - ((py - v.ty) * scale) / v.scale };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const onPointerDown = (e: ReactPointerEvent) => { if (e.button === 0) drag.current = { x: e.clientX, y: e.clientY, moved: false }; };
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x; const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) { d.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    d.x = e.clientX; d.y = e.clientY;
    setView((v) => ({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
  };
  const onPointerUp = () => { setTimeout(() => { drag.current = null; }, 0); };
  const zoom = (f: number) => setView((v) => { const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.scale * f)); return { scale, tx: (v.tx * scale) / v.scale, ty: (v.ty * scale) / v.scale }; });

  /** Selecting a node near or past the stage edge glides it into view; the nodes never move. */
  const select = (n: GraphNode) => {
    if (drag.current?.moved) return;
    setPicked(n);
    setView((v) => {
      const px = stage.w / 2 + v.tx + n.x * v.scale;
      const py = stage.h / 2 + v.ty + n.y * v.scale;
      const dx = px < REVEAL ? REVEAL - px : px > stage.w - REVEAL ? stage.w - REVEAL - px : 0;
      const dy = py < REVEAL ? REVEAL - py : py > stage.h - REVEAL ? stage.h - REVEAL - py : 0;
      return dx || dy ? { ...v, tx: v.tx + dx, ty: v.ty + dy } : v;
    });
  };
  const recenter = (id: string) => { setPicked(null); setOnly(undefined); setTrail((t) => (t.includes(id) ? t.slice(0, t.indexOf(id) + 1) : [...t, id])); };
  const toggleType = (t: RelationshipType) => { setPicked(null); setOnly((cur) => (cur === t ? undefined : t)); };
  const { node: box, centerBox } = graph;

  return (
    <div className="page network">
      <header className="page-head">
        <EditorialLabel>Network · 絆</EditorialLabel>
        <h1 className="title">{center.name}</h1>
        {trail.length > 1 ? (
          <nav className="conn-trail" aria-label="Where you came from">
            {trail.map((id, i) => {
              const c = resolve(id);
              if (!c) return null;
              const last = i === trail.length - 1;
              return <span key={id} className="trail-item">{i > 0 ? <span className="caption muted">›</span> : null}<button type="button" className="link-btn caption" data-current={last || undefined} disabled={last} onClick={() => recenter(id)}>{c.name}</button></span>;
            })}
          </nav>
        ) : null}
      </header>

      <div className="conn-body">
        <div className="net-stage-wrap">
          <div className="conn-stage net-stage" ref={stageRef} tabIndex={0} aria-label={`Relationship network of ${center.name}. Drag to move, use the wheel or + and − to zoom.`}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
            onKeyDown={(e) => {
              if (e.key === '+' || e.key === '=') zoom(1.2);
              else if (e.key === '-') zoom(0.83);
              else if (e.key === '0') setView(camera);
              else if (e.key === 'Escape') setPicked(null);
              else return;
              e.preventDefault();
            }}>
            <div className="net-layer" style={{ left: stage.w / 2 - hw, top: stage.h / 2 - hh, width: hw * 2, height: hh * 2, transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})` }}>
              <svg className="conn-edges" width={hw * 2} height={hh * 2} aria-hidden="true">
                {graph.nodes.map((n) => {
                  const st = relStyle[n.type ?? 'member'];
                  const k = keyOf(n);
                  const active = selectedKey === k;
                  const quiet = !!selected && !focus.related.has(k);
                  return <line key={`${centerKey}-${k}`} x1={hw} y1={hh} x2={hw + n.x} y2={hh + n.y} stroke={st.tint}
                    strokeOpacity={quiet ? 0.18 : selected && !active && selectedKey !== centerKey ? 0.45 : 0.8} strokeWidth={active ? 2.5 : 1.5} strokeDasharray={st.dashed ? '5 5' : undefined} />;
                })}
                {focus.links.map((l) => {
                  const a = byKey.get(l.a); const b = byKey.get(l.b);
                  if (!a || !b) return null;
                  const st = relStyle[l.type];
                  return <line key={`x-${l.a}-${l.b}`} x1={hw + a.x} y1={hh + a.y} x2={hw + b.x} y2={hh + b.y} stroke={st.tint} strokeOpacity={0.9} strokeWidth={1.5} strokeDasharray={st.dashed ? '5 5' : '2 4'} />;
                })}
              </svg>
              {order.map((k, z) => {
                const n = byKey.get(k)!;
                const isCenter = k === centerKey;
                const f = isCenter ? centerBox : box;
                const ring = n.type ? relStyle[n.type].tint : 'var(--c-accent)';
                return (
                  <button key={`${centerKey}-${k}`} type="button" className="net-node" data-center={isCenter || undefined} data-selected={selectedKey === k || undefined}
                    data-dim={(!!selected && !focus.related.has(k)) || undefined} data-group={n.group || undefined} data-dense={(!isCenter && graph.dense) || undefined}
                    style={{ left: hw + n.x - f.w / 2, top: hh + n.y - f.disc / 2, width: f.w, height: f.h, zIndex: z, ['--disc' as string]: `${f.disc}px`, ['--ring' as string]: ring }}
                    aria-label={`${n.entity.name}${n.note ? `, ${n.note}` : ''}`} aria-pressed={selectedKey === k}
                    onClick={() => select(n)} onDoubleClick={() => { if (n.ref.kind === 'character' && !isCenter) recenter(n.ref.id); }}>
                    <span className="net-node__disc"><Art entity={n.ref} placement="thumbnail" element={n.entity.element} mark={markFor(n.entity.nameJp, elements[n.entity.element].kanji, 2)} className="net-node__art" /></span>
                    <span className="caption net-node__label">{n.entity.name}</span>
                  </button>
                );
              })}
            </div>
            {graph.nodes.length === 0 ? <p className="small muted net-empty">No connections revealed yet at your spoiler setting.</p> : null}
            <div className="conn-zoom">
              <button type="button" className="icon-btn" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoom(1.25)}>+</button>
              <button type="button" className="icon-btn" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoom(0.8)}>−</button>
              <button type="button" className="icon-btn" aria-label="Reset zoom and position" title="Reset view (0)" onClick={() => setView(camera)}>⟲</button>
            </div>
          </div>
          {graph.types.length ? (
            <div className="chips net-legend" role="group" aria-label="Bond types. Click one to show only those connections.">
              {graph.types.map(({ type: t, count }) => {
                const st = relStyle[t];
                return (
                  <button key={t} type="button" className="filter-chip" aria-pressed={only === t} data-off={(!!only && only !== t) || undefined} onClick={() => toggleType(t)}
                    title={only === t ? 'Showing only these; click to show every bond' : 'Show only these'}>
                    <svg width={18} height={6} aria-hidden="true"><line x1={0} y1={3} x2={18} y2={3} stroke={st.tint} strokeWidth={2} strokeDasharray={st.dashed ? '4 3' : undefined} /></svg>
                    {`${st.label} ${count}`}
                  </button>
                );
              })}
            </div>
          ) : null}
          {hidden ? <p className="notice"><Icon name="lock" size={14} />{`${hidden} ${hidden === 1 ? 'detail is' : 'details are'} hidden by spoiler protection`}</p> : null}
          {graph.omitted > 0 ? <p className="caption muted">{`${graph.omitted} more connections are listed on the profile${only ? '' : ' — click a bond type to see each kind in full'}.`}</p> : null}
          <p className="caption muted">Click a node for details · double-click a person to centre on them · click a bond type to isolate it · drag to move · wheel to zoom</p>
          {borutoSelf ? (
            // A visit, not a switch: Back returns to this network as it was.
            <Link to={{ name: 'boruto', page: { screen: 'network', id: borutoSelf.id } }} className="net-boruto" aria-label={`Explore ${center.name} in the Boruto universe. Opens their Boruto-era network; Back returns here.`}>
              <span className="net-boruto__kanji" aria-hidden="true">渦</span>
              <span className="net-boruto__text"><span className="label muted">Same identity · Boruto universe</span><span className="subheading">Explore {center.name} in the Boruto universe</span></span>
              <Icon name="arrow" size={16} />
            </Link>
          ) : null}
        </div>

        <aside className="conn-panel panel" aria-live="polite">
          {selected ? (
            <>
              <div className="conn-panel__head">
                <Art entity={selected.ref} placement="thumbnail" element={selected.entity.element} mark={markFor(selected.entity.nameJp, elements[selected.entity.element].kanji, 1)} className="entity-line__art" />
                <span>
                  <span className="label" style={{ color: selected.type ? relStyle[selected.type].tint : 'var(--c-accent-bright)' }}>
                    {selectedKey === centerKey ? 'Centre' : selected.type ? relStyle[selected.type].label : kindLabels[selected.ref.kind]}
                  </span>
                  <span className="subheading">{selected.entity.name}</span>
                </span>
              </div>
              <p className="small secondary">{selected.note ?? selected.entity.tagline}</p>
              <div className="row-actions">
                {selected.ref.kind === 'character' && selectedKey !== centerKey ? <Button icon="explore" onClick={() => recenter(selected.ref.id)}>Centre here</Button> : null}
                <Button variant="ghost" iconAfter="arrow" onClick={() => navigate(recordRoute(selected.ref))}>Open</Button>
                <Button variant="quiet" onClick={() => setPicked(null)}>Close</Button>
              </div>
            </>
          ) : (
            <>
              <span className="label muted">How to read it</span>
              <p className="small secondary">The centre is {center.name}. Each line is a bond, coloured by its kind; clans, villages and organisations are square. Select someone to see their own bonds with the others on screen.</p>
              <Button variant="ghost" iconAfter="arrow" onClick={() => navigate(recordRoute({ kind: 'character', id: center.id }))}>{`Open ${center.name}`}</Button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
