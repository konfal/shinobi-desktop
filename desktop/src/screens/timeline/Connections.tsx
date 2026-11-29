import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { refOf } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { kindLabels } from '@/features/search/search';
import { EDGE, focusedGraph, historicalPath, refKey, type EdgeKind, type GraphEdge } from '@/features/timeline/engine/graph';
import { eraSummaries, visibleEntity } from '@/features/timeline/engine/history';
import { useUser } from '@/store/user';

import { markOf } from '../../lib/entities';
import { navigate } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Art } from '../../ui/Art';
import { Button } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { EmptyState } from '../../ui/States';

const EDGE_STYLE: Record<EdgeKind, { stroke: string; dash?: string; width: number }> = {
  causal: { stroke: 'var(--c-accent-bright)', width: 2 },
  sequence: { stroke: 'var(--c-estimate)', dash: '6 4', width: 1.5 },
  related: { stroke: 'var(--c-speculation)', dash: '2 4', width: 1.5 },
  participant: { stroke: 'var(--c-text-secondary)', width: 1 },
  place: { stroke: 'var(--c-canon)', dash: '1 3', width: 1.5 },
  era: { stroke: 'var(--c-paper)', dash: '10 4', width: 1 },
  membership: { stroke: 'var(--c-text-muted)', dash: '1 3', width: 1 },
};
const singular = (k: EntityRef['kind']) => kindLabels[k].replace(/s$/, '');

/**
 * Historical Connections: a focused graph around one event, era or entity.
 * It starts small and grows only when the reader expands a node. Desktop:
 * drag to pan, wheel or +/− to zoom, 0 to reset; click a node for its
 * details beside the graph; a list view gives the same content as text.
 */
export function TimelineConnectionsScreen({ focus }: { focus?: EntityRef }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  // Without a focus (the feature's own link), start from the first era the reader can see.
  const first = eraSummaries(progress).eras[0]?.era;
  const start = focus ?? (first ? { kind: 'era' as const, id: first.id } : undefined);
  if (!start) return <div className="page"><EmptyState kanji="縁" title="Nothing to connect yet">No historical period is revealed at your spoiler setting yet.</EmptyState></div>;
  return <ConnectionsGraph key={refKey(start)} initial={start} />;
}

function ConnectionsGraph({ initial }: { initial: EntityRef }) {
  const progress = useUser((s) => s.progress);
  const [trail, setTrail] = useState<EntityRef[]>([initial]);
  const focus = trail[trail.length - 1];
  const [expanded, setExpanded] = useState<string[]>([]);
  const [showAll, setShowAll] = useState<string[]>([]);
  const [hidden, setHidden] = useState<EdgeKind[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [asList, setAsList] = useState(false);
  const [stage, setStage] = useState({ w: 900, h: 600 });
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setStage({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [asList]);

  // Wheel zoom around the pointer (non-passive so the page doesn't scroll).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      setView((v) => {
        const k = Math.min(2.4, Math.max(0.5, v.k * (e.deltaY < 0 ? 1.12 : 0.89)));
        return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [asList]);

  const graph = useMemo(() => focusedGraph(focus, expanded, hidden, progress, showAll), [focus, expanded, hidden, progress, showAll]);

  // Radial layout, as on mobile: an ellipse sized to the stage; expanded nodes fan out from their parent.
  const pos = useMemo(() => {
    const out = new Map<string, { x: number; y: number; angle: number }>();
    if (!graph) return out;
    const cx = stage.w / 2;
    const cy = stage.h / 2;
    const rx = Math.min(stage.w / 2 - 70, 380);
    const ry = Math.max(130, Math.min(stage.h / 2 - 70, 300));
    out.set(refKey(focus), { x: cx, y: cy, angle: -Math.PI / 2 });
    const byParent = new Map<string, string[]>();
    for (const [k, n] of graph.nodes) if (n.parent) byParent.set(n.parent, [...(byParent.get(n.parent) ?? []), k]);
    const place = (parent: string, depth: number) => {
      const kids = byParent.get(parent) ?? [];
      const p = out.get(parent)!;
      kids.forEach((k, i) => {
        if (depth === 1) {
          const angle = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(kids.length, 1);
          const inner = kids.length > 8 && i % 2 ? 0.6 : 1;
          out.set(k, { x: cx + Math.cos(angle) * rx * inner, y: cy + Math.sin(angle) * ry * inner, angle });
        } else {
          const spread = Math.min(0.55, 2.6 / Math.max(kids.length, 1));
          const angle = p.angle - (spread * (kids.length - 1)) / 2 + spread * i;
          out.set(k, { x: p.x + Math.cos(angle) * 124, y: p.y + Math.sin(angle) * 124, angle });
        }
        place(k, depth + 1);
      });
    };
    place(refKey(focus), 1);
    return out;
  }, [graph, focus, stage.w, stage.h]);

  const path = useMemo(() => (selected && selected !== refKey(focus) && graph?.nodes.get(selected)
    ? historicalPath(focus, graph.nodes.get(selected)!.ref, progress) : undefined), [selected, focus, graph, progress]);
  const onPath = (e: GraphEdge) => !!path?.some((p) => (p.from === e.from && p.to === e.to) || (p.from === e.to && p.to === e.from));

  if (!graph) return <div className="page"><EmptyState kanji="縁" title="Nothing to connect here">This record isn’t available at your spoiler setting, or it doesn’t exist.</EmptyState></div>;
  const root = graph.nodes.get(refKey(focus))!;
  const sel = selected ? graph.nodes.get(selected) : undefined;
  const selEdge = sel ? graph.edges.find((e) => (e.from === selected && e.to === sel.parent) || (e.to === selected && e.from === sel.parent)) : undefined;
  const kinds = [...new Set([...graph.edges.map((e) => e.kind), ...hidden])];

  const recenter = (r: EntityRef) => { setTrail((t) => [...t, r]); setExpanded([]); setShowAll([]); setSelected(null); setView({ x: 0, y: 0, k: 1 }); };
  const zoom = (f: number) => setView((v) => {
    const k = Math.min(2.4, Math.max(0.5, v.k * f));
    const cx = stage.w / 2; const cy = stage.h / 2;
    return { k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k };
  });
  const toggleExpand = (k: string) => setExpanded((xs) => (xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k]));

  const onPointerDown = (e: ReactPointerEvent) => { if (e.button === 0) drag.current = { x: e.clientX, y: e.clientY, moved: false }; };
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x; const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) { d.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    d.x = e.clientX; d.y = e.clientY;
    setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const onPointerUp = () => { setTimeout(() => { drag.current = null; }, 0); };

  return (
    <div className="page connections">
      <header className="page-head">
        <EditorialLabel>Connections · 縁</EditorialLabel>
        <h1 className="title">{root.entity.name}</h1>
        {trail.length > 1 ? (
          <nav className="conn-trail" aria-label="Where you came from">
            {trail.slice(0, -1).map((t, i) => (
              <button key={`${refKey(t)}-${i}`} type="button" className="link-btn accent-link caption" onClick={() => { setTrail(trail.slice(0, i + 1)); setExpanded([]); setSelected(null); setView({ x: 0, y: 0, k: 1 }); }}>
                {`${visibleEntity(t, progress)?.name ?? ''} ›`}
              </button>
            ))}
          </nav>
        ) : null}
        <div className="conn-bar">
          <div className="chips" role="group" aria-label="Kinds of connection">
            {kinds.map((k) => {
              const off = hidden.includes(k);
              const st = EDGE_STYLE[k];
              return (
                <button key={k} type="button" className="filter-chip" role="checkbox" aria-checked={!off} onClick={() => setHidden(off ? hidden.filter((x) => x !== k) : [...hidden, k])}>
                  <svg width={18} height={6} aria-hidden="true"><line x1={0} y1={3} x2={18} y2={3} stroke={st.stroke} strokeWidth={2} strokeDasharray={st.dash} /></svg>
                  {EDGE[k].label}
                </button>
              );
            })}
          </div>
          <div className="segmented" role="radiogroup" aria-label="View">
            <button type="button" role="radio" className="segmented__item" aria-checked={!asList} onClick={() => setAsList(false)}>Graph</button>
            <button type="button" role="radio" className="segmented__item" aria-checked={asList} onClick={() => setAsList(true)}>List</button>
          </div>
        </div>
      </header>

      <div className="conn-body">
        {asList ? (
          <div className="conn-list">
            {[...graph.nodes.values()].filter((n) => n.depth > 0).map((n) => {
              const e = graph.edges.find((x) => (x.from === refKey(n.ref) && x.to === n.parent) || (x.to === refKey(n.ref) && x.from === n.parent));
              return (
                <button key={refKey(n.ref)} type="button" className="conn-list__row" onClick={() => navigate(recordRoute(n.ref))}>
                  <Art entity={n.ref} placement="thumbnail" element={n.entity.element} mark={markOf(n.entity)} className="entity-line__art" />
                  <span className="entity-line__text">
                    <span className="bodyStrong">{n.entity.name}</span>
                    <span className="caption secondary">{`${e?.label ?? ''}${n.depth > 1 ? ` · via ${graph.nodes.get(n.parent!)?.entity.name}` : ''}`}</span>
                    {e?.explanation ? <span className="caption muted">{e.explanation}</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="conn-stage" ref={stageRef} tabIndex={0} aria-label={`Graph of ${graph.nodes.size} connected records. Switch to the list for a readable version.`}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
            onKeyDown={(e) => {
              if (e.key === '+' || e.key === '=') zoom(1.2);
              else if (e.key === '-') zoom(0.83);
              else if (e.key === '0') setView({ x: 0, y: 0, k: 1 });
              else if (e.key === 'Escape') setSelected(null);
              else return;
              e.preventDefault();
            }}>
            <div className="conn-layer" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
              <svg className="conn-edges" width={stage.w} height={stage.h} aria-hidden="true">
                {graph.edges.map((e) => {
                  const a = pos.get(e.from); const b = pos.get(e.to);
                  if (!a || !b) return null;
                  const st = EDGE_STYLE[e.kind];
                  const lit = !selected || e.from === selected || e.to === selected || onPath(e);
                  return <line key={`${e.from}>${e.to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={onPath(e) ? 'var(--c-accent)' : st.stroke} strokeWidth={onPath(e) ? 3 : st.width} strokeDasharray={st.dash} opacity={lit ? 0.9 : 0.15} />;
                })}
              </svg>
              {[...graph.nodes.entries()].map(([k, n]) => {
                const p = pos.get(k);
                if (!p) return null;
                const isRoot = n.depth === 0;
                const size = isRoot ? 72 : 52;
                const dim = selected && selected !== k && !graph.edges.some((e) => (e.from === k && e.to === selected) || (e.to === k && e.from === selected)) && !path?.some((x) => x.from === k || x.to === k);
                return (
                  <div key={k} className="conn-node" data-kind={n.ref.kind} data-root={isRoot || undefined} data-selected={selected === k || undefined} data-dim={dim || undefined}
                    style={{ left: p.x - 60, top: p.y - size / 2, ['--el' as string]: elements[n.entity.element].primary, ['--size' as string]: `${size}px` }}>
                    <button type="button" className="conn-node__btn" aria-pressed={selected === k}
                      aria-label={`${n.entity.name}, ${singular(n.ref.kind)}${expanded.includes(k) ? ', expanded' : ''}`}
                      onClick={() => { if (!drag.current?.moved) setSelected(selected === k ? null : k); }}
                      onDoubleClick={() => { if (n.depth > 0) toggleExpand(k); }}>
                      <span className="conn-node__shape"><Art entity={n.ref} placement="thumbnail" element={n.entity.element} mark={markOf(n.entity)} className="conn-node__art" /></span>
                    </button>
                    <span className="caption conn-node__label">{n.entity.name}</span>
                    {n.more > 0 ? <span className="caption muted">{`+${n.more}`}</span> : null}
                  </div>
                );
              })}
            </div>
            <div className="conn-zoom">
              <button type="button" className="icon-btn" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoom(1.25)}>+</button>
              <button type="button" className="icon-btn" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoom(0.8)}>−</button>
              <button type="button" className="icon-btn" aria-label="Reset view" title="Reset view (0)" onClick={() => setView({ x: 0, y: 0, k: 1 })}>⟲</button>
            </div>
          </div>
        )}

        <aside className="conn-panel panel" aria-live="polite">
          {sel ? (
            <>
              <div className="conn-panel__head">
                <Art entity={sel.ref} placement="thumbnail" element={sel.entity.element} mark={markOf(sel.entity)} className="entity-line__art" />
                <span><span className="label muted">{singular(sel.ref.kind)}</span><span className="subheading">{sel.entity.name}</span></span>
              </div>
              {selEdge ? <p className="small secondary">{`${selEdge.label}${selEdge.explanation ? ` — ${selEdge.explanation}` : ''}`}</p> : null}
              {path && path.length > 1 ? <p className="caption accent-2">{`Linked to ${root.entity.name} in ${path.length} steps (highlighted).`}</p> : null}
              <div className="row-actions">
                <Button variant="ghost" iconAfter="arrow" onClick={() => navigate(recordRoute(refOf(sel.entity)))}>Open</Button>
                {sel.depth > 0 ? <Button variant="quiet" onClick={() => toggleExpand(selected!)}>{expanded.includes(selected!) ? 'Collapse' : 'Expand'}</Button> : null}
                {sel.more > 0 ? <Button variant="quiet" onClick={() => setShowAll([...showAll, selected!])}>{`Show ${sel.more} more`}</Button> : null}
                {sel.depth > 0 ? <Button variant="quiet" icon="spark" onClick={() => recenter(sel.ref)}>Centre here</Button> : null}
              </div>
            </>
          ) : (
            <>
              <p className="small secondary">Click a node to see how it connects. Expand it (or double-click) to grow the graph. Drag to move around; use the wheel or + and − to zoom.</p>
              {root.more > 0 ? <Button variant="ghost" onClick={() => setShowAll([...showAll, refKey(focus)])}>{`Show ${root.more} more connections`}</Button> : null}
              <Button variant="quiet" icon="info" onClick={() => navigate(recordRoute(focus))}>{`Open ${root.entity.name}`}</Button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
