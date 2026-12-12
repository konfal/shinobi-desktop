import { useEffect, useMemo, useRef, useState } from 'react';

import { borutoEntry } from '@/boruto/content/catalogue';
import { KIND_LABEL, openEntry as visibleEntry } from '@/boruto/content/repository';
import type { BorutoEntry } from '@/boruto/content/schema';
import { BOND_CATEGORY, BOND_LABEL, describe, NETWORK_KINDS, type Bond, type BondCategory } from '@/boruto/network/bonds';
import { networkGraph, rimSegment, type NetNode } from '@/boruto/network/graph';
import { BOND_STYLE, STAGE } from '@/boruto/network/style';
import { useBoruto } from '@/boruto/store';
import { getVisibleEntity } from '@/database/repository';
import { emphasis, paintOrder } from '@/features/relationships/focus';
import { halfExtents } from '@/features/relationships/layout';
import { useUser } from '@/store/user';
import { narutoCounterpart } from '@/universe/access';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { entryRoute } from '../ui/Cards';
import { StarField } from '../ui/Celestial';
import { BEmpty } from '../ui/Kit';
import { BorutoImage } from '../ui/Picture';

import { stageFit } from './fit';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });
const MIN_ZOOM = 0.45;
/** Above the opening fit (up to 2.2×), so the reader can still zoom in on a face or a name. */
const MAX_ZOOM = 4;
const ARROW = 7;
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Where the reader had walked in each network (keyed by the person it opened
 * on), kept across Back: the trail, the bond filter, and the camera (zoom and
 * pan) with the stage size and centre it was set for, so returning from a
 * profile shows the network exactly as it was left.
 */
interface SavedCamera { scale: number; tx: number; ty: number; w: number; h: number; center: string }
const walks = new Map<string, { trail: string[]; only?: BondCategory; cam?: SavedCamera }>();

/** /boruto/network/:id (phone: NetworkRoute): the network around a visible person or group; honest states otherwise. */
export function BorutoNetwork({ id }: { id: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const resolve = (eid: string) => {
    const e = visibleEntry(eid, spoilers);
    return e && NETWORK_KINDS.includes(e.kind) ? e : undefined;
  };
  const entry = resolve(id);
  if (entry) return <Network key={entry.id} initial={entry} resolve={resolve} />;
  const exists = borutoEntry(id);
  return (
    <div className="b-page b-page--narrow">
      {exists && NETWORK_KINDS.includes(exists.kind)
        ? <BEmpty kanji="秘" title="Beyond your progress" body="This network opens once its person is revealed at your spoiler setting." action={{ label: 'Spoiler settings', to: b({ screen: 'spoilers' }) }} />
        : <BEmpty kanji="無" title="No network here" body="Networks are drawn around people, clans, teams and organisations in the Boruto archive." action={{ label: 'Explore', to: b({ screen: 'explore' }) }} />}
    </div>
  );
}

/**
 * The Boruto Character Network (phone: NetworkScreen). Same engine as the
 * Naruto network (features/relationships): one hop around one person, a
 * collision-free deterministic layout, select a node to bring its bonds
 * forward, "Centre here" to walk outward with a trail back, a bond filter
 * and a spoiler-hidden count. Directed bonds carry arrowheads; each
 * category has its own colour, pattern and mark. On the desktop the stage
 * fills the page, drag pans, the wheel zooms, and the selected person's
 * details dock on the right instead of a bottom sheet.
 */
function Network({ initial, resolve }: { initial: BorutoEntry; resolve: (id: string) => BorutoEntry | undefined }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const visit = useBoruto((s) => s.visit);
  const saved = walks.get(initial.id);
  const [trail, setTrail] = useState<string[]>(saved?.trail ?? [initial.id]);
  const [only, setOnly] = useState<BondCategory | undefined>(saved?.only);
  useEffect(() => { walks.set(initial.id, { ...walks.get(initial.id), trail, only }); }, [initial.id, trail, only]);
  const path = trail.filter((id) => !!resolve(id));
  const center = resolve(path[path.length - 1] ?? initial.id) ?? initial;
  const naruto = useUser((s) => s.progress);
  const narutoSelf = narutoCounterpart(center, naruto, getVisibleEntity, ['character']);
  useEffect(() => { visit(center.id); }, [center.id, visit]);

  /* stage size */
  const stageRef = useRef<HTMLDivElement>(null);
  // Unknown until the stage is measured; the camera is fitted (or restored) only for the real size.
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(1, Math.round(e.contentRect.width)), h: Math.max(1, Math.round(e.contentRect.height)) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = size?.w ?? 900;
  const H = size?.h ?? 600;

  const graph = useMemo(() => networkGraph(center, spoilers, { aspect: W / H, only }), [center, spoilers, W, H, only]);
  // Fitted to the desktop stage (fit.ts): the drawing fills the canvas instead of staying at phone size.
  const camera = useMemo(() => stageFit(graph.bounds, W, H), [graph.bounds, W, H]);
  const { hw, hh } = halfExtents(graph.bounds);
  const [picked, setPicked] = useState<string | null>(null);
  const centerKey = center.id;
  const nodeKeys = useMemo(() => graph.nodes.map((n) => n.entry.id), [graph]);
  const selectedKey = picked && (picked === centerKey || nodeKeys.includes(picked)) ? picked : null;
  const focus = useMemo(() => emphasis(selectedKey, centerKey, nodeKeys, graph.links), [selectedKey, centerKey, nodeKeys, graph.links]);
  const order = useMemo(() => paintOrder([centerKey, ...nodeKeys], selectedKey, focus.related), [centerKey, nodeKeys, selectedKey, focus]);
  const byKey = useMemo(() => new Map([graph.center, ...graph.nodes].map((n) => [n.entry.id, n])), [graph]);
  const selected = selectedKey ? byKey.get(selectedKey) ?? null : null;
  const nameOf = (id: string) => byKey.get(id)?.entry.name ?? resolve(id)?.name ?? id;

  /* camera: drag to pan, wheel to zoom, fitted on open */
  const [cam, setCam] = useState(camera);
  const [animate, setAnimate] = useState(false);
  const camRef = useRef(cam);
  camRef.current = cam;
  const restore = useRef(saved?.cam);
  useEffect(() => {
    if (!size) return;
    const r = restore.current;
    restore.current = undefined;
    if (r && r.center === center.id && r.w === size.w && r.h === size.h) { setAnimate(false); setCam({ scale: r.scale, tx: r.tx, ty: r.ty }); return; }
    setAnimate(!reduced());
    setCam(camera);
  }, [camera, !!size]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!size) return;
    const w = walks.get(initial.id);
    if (w) walks.set(initial.id, { ...w, cam: { ...cam, w: size.w, h: size.h, center: center.id } });
  }, [cam, size, center.id, initial.id]);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left - r.width / 2;
      const py = e.clientY - r.top - r.height / 2;
      const c = camRef.current;
      const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, c.scale * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))));
      const k = s / c.scale;
      setAnimate(false);
      setCam({ scale: s, tx: px - (px - c.tx) * k, ty: py - (py - c.ty) * k });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  const zoomBy = (f: number) => { setAnimate(!reduced()); setCam((c) => { const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, c.scale * f)); const k = s / c.scale; return { scale: s, tx: c.tx * k, ty: c.ty * k }; }); };
  const fitAll = () => { setPicked(null); setAnimate(!reduced()); setCam(camera); };

  const recenter = (id: string) => {
    setPicked(null);
    setOnly(undefined);
    setTrail(() => (path.includes(id) ? path.slice(0, path.indexOf(id) + 1) : [...path, id]));
  };
  const toggle = (cat: BondCategory) => { setPicked(null); setOnly((cur) => (cur === cat ? undefined : cat)); };

  const ox = hw;
  const oy = hh;
  const rC = graph.centerBox.disc / 2;
  const rN = graph.node.disc / 2;
  const orbits = useMemo(() => {
    const radii = [...new Set(graph.nodes.map((n) => Math.round(Math.hypot(n.x, n.y) / 24) * 24))].sort((a, c) => a - c);
    return radii.filter((r, i) => i === 0 || r - radii[i - 1]! > 40).slice(0, 4);
  }, [graph]);

  const bondLine = (key: string, a: NetNode, ra: number, bn: NetNode, rb: number, bond: Bond, opacity: number, live: boolean) => {
    const st = BOND_STYLE[BOND_CATEGORY[bond.kind]];
    const [s, rs, t, rt] = bond.from === a.entry.id ? [a, ra, bn, rb] : [bn, rb, a, ra];
    const seg = rimSegment(s, rs + 2, t, rt + (bond.directed ? 3 : 2));
    if (seg.length <= 4) return null;
    const x1 = ox + seg.x1, y1 = oy + seg.y1, x2 = ox + seg.x2, y2 = oy + seg.y2;
    const w = live ? st.width + 0.8 : st.width;
    let head;
    if (bond.directed) {
      const bx = x2 - seg.ux * ARROW, by = y2 - seg.uy * ARROW;
      const px = -seg.uy * ARROW * 0.5, py = seg.ux * ARROW * 0.5;
      head = <polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={st.tint} opacity={opacity} />;
    } else {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = 3.2;
      head = <polygon points={`${mx},${my - d} ${mx + d},${my} ${mx},${my + d} ${mx - d},${my}`} fill={STAGE.base} stroke={st.tint} strokeWidth={1} opacity={opacity} />;
    }
    return (
      <g key={key}>
        <line x1={x1} y1={y1} x2={bond.directed ? x2 - seg.ux * (ARROW - 1) : x2} y2={bond.directed ? y2 - seg.uy * (ARROW - 1) : y2}
          stroke={st.tint} strokeOpacity={opacity} strokeWidth={w} strokeDasharray={st.dash} strokeLinecap="round" />
        {head}
      </g>
    );
  };
  const liveLabel = selected && selectedKey !== centerKey && selected.bond ? { x: selected.x * 0.58, y: selected.y * 0.58, bond: selected.bond } : null;
  const others = focus.links.map((l) => graph.links.find((x) => (x.a === l.a && x.b === l.b) || (x.a === l.b && x.b === l.a))!).filter(Boolean);

  return (
    <div className="b-network">
      <header className="b-network__head">
        <div className="b-stack" style={{ gap: 2, minWidth: 0 }}>
          <span className="b-mono-sm b-accent">Network · 絆</span>
          <h1 className="b-heading b-clamp1">{center.name}</h1>
        </div>
        {path.length > 1 ? (
          <nav className="b-network__trail" aria-label="Your path through the network">
            <ol>
              {path.map((id, i) => {
                const last = i === path.length - 1;
                return (
                  <li key={id}>
                    {i > 0 ? <span className="b-faint" aria-hidden="true">›</span> : null}
                    {last ? <span className="b-small" aria-current="location">{nameOf(id)}</span>
                      : <button type="button" className="b-small b-accent" onClick={() => recenter(id)} aria-label={`Return to ${nameOf(id)}`}>{nameOf(id)}</button>}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}
        <Link to={entryRoute(center.id)} className="b-btn" data-variant="ghost"><span>Open profile</span><Icon name="arrow" size={14} /></Link>
      </header>

      <div className="b-network__body">
        <div className="b-network__main">
          <div className="b-network__stage" ref={stageRef} tabIndex={0} role="group"
            aria-label={`Relationship network of ${center.name}. Drag to move, use the wheel or + and − to zoom, click a person for details. Every person shown is also a button you can reach with Tab.`}
            onKeyDown={(e) => {
              const step = 60;
              if (e.target !== e.currentTarget) { if (e.key === 'Escape' && picked) { setPicked(null); e.preventDefault(); } return; }
              if (e.key === 'ArrowLeft') setCam((c) => ({ ...c, tx: c.tx + step }));
              else if (e.key === 'ArrowRight') setCam((c) => ({ ...c, tx: c.tx - step }));
              else if (e.key === 'ArrowUp') setCam((c) => ({ ...c, ty: c.ty + step }));
              else if (e.key === 'ArrowDown') setCam((c) => ({ ...c, ty: c.ty - step }));
              else if (e.key === '+' || e.key === '=') zoomBy(1.25);
              else if (e.key === '-') zoomBy(1 / 1.25);
              else if (e.key === '0') fitAll();
              else if (e.key === 'Escape' && picked) setPicked(null);
              else return;
              setAnimate(false);
              e.preventDefault();
            }}
            onPointerDown={(e) => { if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return; drag.current = { x: e.clientX, y: e.clientY, moved: false }; }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const dx = e.clientX - d.x; const dy = e.clientY - d.y;
              if (!d.moved && Math.hypot(dx, dy) < 4) return;
              if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
              d.x = e.clientX; d.y = e.clientY;
              setAnimate(false);
              setCam((c) => ({ ...c, tx: c.tx + dx, ty: c.ty + dy }));
            }}
            onPointerUp={() => { const d = drag.current; drag.current = null; if (d && !d.moved) setPicked(null); }}
            onPointerCancel={() => { drag.current = null; }}>
            <StarField width={W} height={H} seed={center.id.length * 13} density={0.00012} className="b-network__stars" />
            <div className="b-network__layer" data-animate={animate || undefined}
              style={{ left: W / 2 - hw, top: H / 2 - hh, width: hw * 2, height: hh * 2, transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale})` }}>
              <svg width={hw * 2} height={hh * 2} className="b-network__svg" aria-hidden="true">
                <circle cx={ox} cy={oy} r={rC + 26} fill={STAGE.core} />
                {orbits.map((r, i) => <circle key={r} cx={ox} cy={oy} r={r} fill="none" stroke={i === 0 ? STAGE.orbitStrong : STAGE.orbit} strokeWidth={1} strokeDasharray={i % 2 ? '2 7' : undefined} />)}
                {graph.nodes.map((n) => {
                  const k = n.entry.id;
                  const live = selectedKey === k;
                  const quiet = !!selected && !focus.related.has(k);
                  const op = quiet ? STAGE.quietLine : live ? STAGE.liveLine : selected && selectedKey !== centerKey ? STAGE.quietLine + 0.1 : STAGE.restLine;
                  return n.bond ? bondLine(`s-${k}`, graph.center, rC, n, rN, n.bond, op, live || selectedKey === centerKey) : null;
                })}
                {focus.links.map((l) => {
                  const a = byKey.get(l.a), c = byKey.get(l.b);
                  const bond = graph.links.find((x) => (x.a === l.a && x.b === l.b) || (x.a === l.b && x.b === l.a))?.bond;
                  return a && c && bond ? bondLine(`x-${l.a}-${l.b}`, a, rN, c, rN, bond, STAGE.liveLine, true) : null;
                })}
              </svg>
              {order.map((k, z) => {
                const n = byKey.get(k)!;
                const isCenter = k === centerKey;
                const f = isCenter ? graph.centerBox : graph.node;
                return (
                  <div key={`${centerKey}-${k}`} className="b-netnode__wrap" style={{ left: ox + n.x - f.w / 2, top: oy + n.y - f.disc / 2, width: f.w, height: f.h, zIndex: z }}>
                    <NodeView node={n} size={f.disc} center={isCenter} dense={!isCenter && graph.dense} selected={selectedKey === k} dim={!!selected && !focus.related.has(k)} onClick={() => setPicked(k)} />
                  </div>
                );
              })}
              {liveLabel ? (() => {
                const st = BOND_STYLE[BOND_CATEGORY[liveLabel.bond.kind]];
                const text = liveLabel.bond.directed ? BOND_LABEL[liveLabel.bond.kind].directed : BOND_LABEL[liveLabel.bond.kind].pair;
                return <span className="b-network__edge" style={{ left: ox + liveLabel.x - 60, top: oy + liveLabel.y - 10, borderColor: st.tint, color: st.tint }} aria-hidden="true">{text.toUpperCase()}</span>;
              })() : null}
            </div>
            {graph.nodes.length === 0 ? <p className="b-small b-muted b-network__empty">{graph.hidden ? 'No connections revealed yet at your spoiler setting.' : 'No recorded connections to people or groups.'}</p> : null}
            <div className="b-network__controls">
              <button type="button" className="atlas__btn glass" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoomBy(1.25)}>+</button>
              <button type="button" className="atlas__btn glass" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoomBy(1 / 1.25)}>−</button>
              <button type="button" className="atlas__btn glass" aria-label="Show the whole network" title="Fit (0)" onClick={fitAll}><Icon name="explore" size={17} /></button>
            </div>
          </div>
          {graph.categories.length ? (
            <div className="b-network__legend" role="group" aria-label="Bond types. Choose one to show only those connections.">
              {graph.categories.map(({ category, count }) => {
                const on = only === category;
                const st = BOND_STYLE[category];
                return (
                  <button key={category} type="button" className="b-legend" aria-pressed={on} data-dim={(only && !on) || undefined} style={on ? { borderColor: st.tint } : undefined} onClick={() => toggle(category)}
                    aria-label={`${st.label}, ${count}. ${on ? 'Showing only these; choose again to show every bond' : 'Show only these'}`}>
                    <svg width={22} height={8} aria-hidden="true"><line x1={1} y1={4} x2={21} y2={4} stroke={st.tint} strokeWidth={2} strokeDasharray={st.dash} strokeLinecap="round" /></svg>
                    <span className="b-small">{st.label}</span><span className="b-mono-sm b-faint">{count}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <aside className="b-network__aside" aria-label={selected ? `Details: ${selected.entry.name}` : 'About this network'}>
          {selected ? (
            <BondPanel key={selected.entry.id} node={selected} isCenter={selectedKey === centerKey} centerName={center.name} others={others} nameOf={nameOf}
              onClose={() => setPicked(null)} onCentre={() => recenter(selected.entry.id)} />
          ) : (
            <div className="b-stack" style={{ gap: 14 }}>
              <p className="b-small b-ice">Click a person for their bonds. The bonds between the people on screen come forward when one of them is selected.</p>
              {narutoSelf ? (
                <Link to={{ name: 'network', id: narutoSelf.ref.id }} className="b-cross" aria-label={`Explore ${center.name} in the Naruto universe. Opens their Naruto-era network; Back returns here.`}>
                  <span className="b-jp" style={{ fontSize: 22, color: '#D9CDB4' }} aria-hidden="true">忍</span>
                  <span className="b-stack" style={{ gap: 2, flex: 1 }}><span className="b-mono-sm b-muted">Same identity · Naruto universe</span><span className="b-strong">Explore {center.name} in the Naruto universe</span></span>
                  <Icon name="arrow" size={15} />
                </Link>
              ) : null}
              {graph.hidden > 0 ? (
                <Link to={b({ screen: 'spoilers' })} className="b-lockednote" aria-label={`${graph.hidden} connections are hidden by spoiler protection. Open spoiler settings.`}>
                  <Icon name="lock" size={13} /><span className="b-small">{graph.hidden} {graph.hidden === 1 ? 'connection' : 'connections'} beyond your progress</span>
                </Link>
              ) : null}
              {graph.omitted > 0 ? <p className="b-small b-faint">{graph.omitted} more are listed on the profile. Choose a bond type to see each kind in full.</p> : null}
              <p className="b-mono-sm b-faint">→ directed bond · ◇ mutual bond</p>
              <p className="b-small b-faint">Drag to move · wheel or + − to zoom · 0 to fit · arrows to pan</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function NodeView({ node, size, center, dense, selected, dim, onClick }: {
  node: NetNode; size: number; center?: boolean; dense?: boolean; selected: boolean; dim: boolean; onClick: () => void;
}) {
  const tint = node.bond ? BOND_STYLE[BOND_CATEGORY[node.bond.kind]].tint : 'var(--b-glow)';
  const r = node.group ? 14 : size / 2;
  const lit = center || selected;
  return (
    <button type="button" className="b-netnode" data-dim={dim || undefined} data-lit={lit || undefined} data-selected={selected || undefined} data-center={center || undefined}
      title={node.entry.name} aria-pressed={selected} aria-label={`${node.entry.name}${node.bond ? `, ${node.bond.note}` : center ? ', centre of the network' : ''}`} onClick={onClick}>
      <span className="b-netnode__disc" style={{ width: size, height: size, borderRadius: r, borderColor: selected ? '#EDF5FF' : center ? 'var(--b-glow)' : tint }}>
        {lit ? <i className="b-netnode__orbit" style={{ borderRadius: node.group ? r + 7 : '50%' }} aria-hidden="true" /> : null}
        <BorutoImage entry={node.entry} placement="thumbnail" framed={false} eager={center} decorative className="b-netnode__art" style={{ borderRadius: Math.max(0, r - 2) }} />
      </span>
      <span className={`b-netnode__label ${dense && !selected ? 'b-clamp1' : 'b-clamp2'}`}>{node.entry.name}</span>
    </button>
  );
}

function BondPanel({ node, isCenter, centerName, others, nameOf, onClose, onCentre }: {
  node: NetNode; isCenter: boolean; centerName: string; others: { bond: Bond }[]; nameOf: (id: string) => string; onClose: () => void; onCentre: () => void;
}) {
  const e = node.entry;
  const naruto = useUser((s) => s.progress);
  const canonical = narutoCounterpart(e, naruto, getVisibleEntity, ['character'])?.ref.id;
  return (
    <div className="b-stack b-appear" style={{ gap: 14 }}>
      <div className="b-tags" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <div className="b-stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
          <span className="b-mono-sm b-accent">{isCenter ? `Centre · ${KIND_LABEL[e.kind]}` : KIND_LABEL[e.kind]}</span>
          <h2 className="b-heading">{e.name}</h2>
          <span className="b-small b-muted">{e.tagline}</span>
        </div>
        <button type="button" className="b-iconbtn" aria-label="Close details" onClick={onClose}><Icon name="close" size={15} /></button>
      </div>
      {!isCenter && node.bond ? <BondRow bond={node.bond} nameOf={nameOf} heading={`Bond with ${centerName}`} /> : null}
      {others.length ? (
        <div className="b-stack" style={{ gap: 8 }}>
          <h3 className="b-label b-muted">Also bound to, on screen</h3>
          {others.map((o, i) => <BondRow key={i} bond={o.bond} nameOf={nameOf} />)}
        </div>
      ) : null}
      <div className="b-tags" style={{ gap: 8 }}>
        {!isCenter ? <button type="button" className="b-btn" data-variant="primary" onClick={onCentre}><Icon name="spark" size={15} /><span>Centre here</span></button> : null}
        <Link to={entryRoute(e.id)} className="b-btn" data-variant="ghost"><span>Open profile</span><Icon name="arrow" size={14} /></Link>
      </div>
      {canonical ? (
        <Link to={{ name: 'network', id: canonical }} className="b-cross" aria-label={`Explore ${e.name} in the Naruto universe. Opens their Naruto-era network; Back returns here.`}>
          <span className="b-jp" style={{ fontSize: 15, color: '#D9CDB4' }} aria-hidden="true">忍</span>
          <span className="b-small b-ice" style={{ flex: 1 }}>Same person in the Naruto universe: see that network</span><Icon name="arrow" size={13} />
        </Link>
      ) : null}
    </div>
  );
}

function BondRow({ bond, nameOf, heading }: { bond: Bond; nameOf: (id: string) => string; heading?: string }) {
  const st = BOND_STYLE[BOND_CATEGORY[bond.kind]];
  const d = describe(bond, nameOf);
  return (
    <div className="b-bondrow" style={{ borderLeftColor: st.tint }} aria-label={`${d.text.replace('→', 'to').replace('↔', 'and')}: ${d.label}. ${bond.note}`} role="group">
      {heading ? <span className="b-mono-sm b-faint">{heading}</span> : null}
      <span className="b-mono-sm" style={{ color: st.tint }}>{d.label.toUpperCase()}</span>
      <span className="b-strong">{d.text}</span>
      <span className="b-small b-muted">“{bond.note}”, as recorded on {nameOf(bond.declaredBy)}’s entry</span>
    </div>
  );
}
