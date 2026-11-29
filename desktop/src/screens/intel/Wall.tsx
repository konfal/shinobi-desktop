import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';

import { connect, disconnect, refName, reliabilityOf, saveHypothesis } from '@/features/intel/engine/reasoning';
import { RELATION_LABEL, type CaseSpec, type ItemRef, type Relation } from '@/features/intel/engine/schema';
import { inDifficulty, type CaseProgress, type WallCard, type WallLink, type WallZone } from '@/features/intel/engine/state';
import { addZone, arrange, BOARD, CARD, move, pin, removeZone, unpin, updateZone } from '@/features/intel/engine/wall';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { CATEGORY, intel, RELATION_HELP, RELATION_KANJI, RELIABILITY_TINT, VERDICT_STYLE } from '@/features/intel/ui/theme';

import { play } from './audio';
import { CaseScaffold, goto, Note, Sheet } from './kit';
import { NoCase } from './parts';

/**
 * The investigation wall (mobile /intel/[caseId]/wall). Drag the cork to pan,
 * scroll to zoom, drag cards to arrange them; click a card for its actions or
 * right-click it to start a string. Every string says what it claims and the
 * deduction engine judges each claim.
 */
const RELATIONS = Object.keys(RELATION_LABEL) as Relation[];
const ZONE_TONES = ['rgba(120,185,255,0.12)', 'rgba(242,184,107,0.14)', 'rgba(195,139,224,0.13)', 'rgba(111,207,151,0.12)'];
type View = { s: number; x: number; y: number };
type Drag = { ref: ItemRef; x: number; y: number } | null;

/** Shared pointer-drag helper: calls back with the board-space delta; reports whether it moved. */
function startDrag(e: RPointerEvent, scale: number, onMove: (dx: number, dy: number) => void, onEnd: (moved: boolean) => void, threshold = 4) {
  if (e.button !== 0) return;
  e.stopPropagation();
  const x0 = e.clientX, y0 = e.clientY;
  let moved = false;
  const mv = (ev: PointerEvent) => {
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!moved && Math.hypot(dx, dy) < threshold) return;
    moved = true;
    onMove(dx / scale, dy / scale);
  };
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); onEnd(moved); };
  window.addEventListener('pointermove', mv);
  window.addEventListener('pointerup', up);
}

export function Wall({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const [from, setFrom] = useState<ItemRef | null>(null);
  const [menu, setMenu] = useState<ItemRef | null>(null);
  const [pick, setPick] = useState<{ a: ItemRef; b: ItemRef; link?: WallLink } | null>(null);
  const [linkSel, setLinkSel] = useState<WallLink | null>(null);
  const [tray, setTray] = useState(false);
  const [listConnect, setListConnect] = useState(false);
  const [hypFor, setHypFor] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<WallLink | null>(null);
  const [view, setView] = useState<View>({ s: 0.6, x: 0, y: 0 });
  const [drag, setDrag] = useState<Drag>(null);
  const dragRef = useRef<Drag>(null);
  const [zoneDrag, setZoneDrag] = useState<{ id: string; patch: Partial<WallZone> } | null>(null);
  const port = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 600 });

  const ready = !!(spec && st);
  useLayoutEffect(() => {
    const el = port.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => { if (e) setSize({ w: e.contentRect.width, h: e.contentRect.height }); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  const fit = useCallback((cards: WallCard[]) => {
    const xs = cards.length ? cards.map((c) => c.x) : [BOARD.w / 2 - 300];
    const ys = cards.length ? cards.map((c) => c.y) : [BOARD.h / 2 - 250];
    const minX = Math.min(...xs) - 40, maxX = Math.max(...xs) + CARD.w + 40;
    const minY = Math.min(...ys) - 40, maxY = Math.max(...ys) + CARD.h + 40;
    const { w, h } = port.current ? { w: port.current.clientWidth, h: port.current.clientHeight } : size;
    const s = Math.max(0.5, Math.min(1.2, Math.min(w / (maxX - minX), h / (maxY - minY))));
    const nx = (maxX - minX) * s > w ? 8 - minX * s : (w - (maxX - minX) * s) / 2 - minX * s;
    const ny = (maxY - minY) * s > h ? 12 - minY * s : (h - (maxY - minY) * s) / 2 - minY * s;
    setView({ s, x: nx, y: ny });
  }, [size]);
  const fitted = useRef(false);
  useEffect(() => { if (st && !fitted.current && port.current) { fitted.current = true; fit(st.wall.cards); } });

  // Escape cancels a string in progress.
  useEffect(() => {
    if (!from) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setFrom(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [from]);

  if (!spec || !st) return <NoCase caseId={caseId} />;
  const S = spec;

  const onCardTap = (ref: ItemRef) => {
    if (from && from !== ref) { setPick({ a: from, b: ref }); setFrom(null); return; }
    if (from === ref) { setFrom(null); return; }
    setMenu(ref);
  };
  const doConnect = (a: ItemRef, b: ItemRef, rel: Relation) => {
    let made: WallLink | undefined;
    run(caseId, (s) => { const r = connect(S, s, a, b, rel, Date.now()); made = r.link; return r; });
    play(made?.verdict === 'accepted' ? 'pin' : 'paper');
    if (made) setVerdict(made);
    setPick(null);
  };
  const zones = st.wall.zones.map((z0) => (zoneDrag?.id === z0.id ? { ...z0, ...zoneDrag.patch } : z0));
  const center = () => ({ x: (-view.x + size.w / 2) / view.s - CARD.w / 2, y: (-view.y + size.h / 2) / view.s - CARD.h / 2 });
  const available = availableRefs(S, st).filter((r) => !st.wall.cards.some((c) => c.ref === r));
  const zoomAt = (factor: number, cx = size.w / 2, cy = size.h / 2) => setView((v) => {
    const s = Math.min(1.8, Math.max(0.25, v.s * factor));
    const k = s / v.s;
    return { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
  });
  const refit = () => window.setTimeout(() => fit(useIntel.getState().cases[caseId]!.wall.cards), 30);

  const onBoardDown = (e: RPointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, .w-card, .w-zone__tab, .w-zone__grip')) return;
    const v0 = view;
    startDrag(e, 1, (dx, dy) => setView({ ...v0, x: v0.x + dx, y: v0.y + dy }), () => {}, 2);
  };

  return (
    <CaseScaffold spec={S} title="Investigation wall" kanji="壁" active="wall" wide>
      <div className="w-toolbar" role="toolbar" aria-label="Wall tools">
        <Tool label="Pin" kanji="鋲" onClick={() => setTray(true)} badge={available.length} />
        <Tool label="Connect" kanji="糸" onClick={() => setListConnect(true)} />
        <Tool label="Group" kanji="組" onClick={() => run(caseId, (s) => addZone(s, `Group ${s.wall.zones.length + 1}`, center()))} />
        <Tool label="Tidy" kanji="整" onClick={() => { run(caseId, (s) => arrange(S, s)); refit(); }} />
        <Tool label="Fit" kanji="全" onClick={() => fit(st.wall.cards)} />
        <span className="w-toolbar__zoom">
          <button type="button" className="icon-btn" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.2)}>−</button>
          <span className="caption muted">{`${Math.round(view.s * 100)}%`}</span>
          <button type="button" className="icon-btn" aria-label="Zoom in" onClick={() => zoomAt(1.2)}>+</button>
        </span>
      </div>
      {from ? (
        <div className="w-banner">
          <span className="small">{`Connecting from "${refName(S, from)}" — click the second card.`}</span>
          <button type="button" className="btn btn--ghost" onClick={() => setFrom(null)}>Cancel</button>
        </div>
      ) : null}

      <div className="w-port" ref={port} onPointerDown={onBoardDown}
        onWheel={(e) => { const r = port.current!.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); }}
        aria-label="Evidence wall. Drag the background to move around, scroll to zoom, drag cards to arrange them. Right-click a card to start a string.">
        <div className="w-board" style={{ width: BOARD.w, height: BOARD.h, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}>
          <Cork />
          {zones.map((z) => <div key={z.id} className="w-zone" style={{ width: z.w, height: z.h, transform: `translate(${z.x}px, ${z.y}px)`, background: ZONE_TONES[z.tone] }} />)}
          <Links st={st} drag={drag} onSelect={setLinkSel} />
          {st.wall.cards.map((c) => {
            const live = drag?.ref === c.ref ? drag : null;
            return (
              <CardView key={c.ref} card={c} live={live} spec={S} st={st} source={from === c.ref}
                onDown={(e) => startDrag(e, view.s, (dx, dy) => { dragRef.current = { ref: c.ref, x: c.x + dx, y: c.y + dy }; setDrag(dragRef.current); }, (moved) => {
                  if (!moved) { onCardTap(c.ref); return; }
                  const d = dragRef.current;
                  if (d) run(caseId, (s) => move(s, c.ref, d.x, d.y));
                  dragRef.current = null;
                  setDrag(null);
                })}
                onContext={() => { setFrom(c.ref); play('pin'); }}
                onKey={() => onCardTap(c.ref)} />
            );
          })}
          {zones.map((z) => (
              <ZoneBox key={z.id} z={z} scale={view.s}
                onMove={(patch) => setZoneDrag({ id: z.id, patch })}
                onCommit={(patch) => { run(caseId, (s) => updateZone(s, z.id, patch)); setZoneDrag(null); }}
                onRename={(label) => run(caseId, (s) => updateZone(s, z.id, { label }))}
                onTone={() => run(caseId, (s) => updateZone(s, z.id, { tone: (z.tone + 1) % ZONE_TONES.length }))}
                onRemove={() => run(caseId, (s) => removeZone(s, z.id))} />
          ))}
        </div>
        {!st.wall.cards.length ? (
          <div className="w-empty">
            <h2 className="subheading">An empty wall</h2>
            <p className="small secondary">Pin records and people, then tie them together with string — and say what each string means.</p>
            <button type="button" className="i-accept" onClick={() => {
              run(caseId, (s) => S.people.filter((p) => p.ofInterest && inDifficulty(p.minDifficulty, s.difficulty)).reduce((acc, p, i) => pin(S, acc, `p:${p.id}`, { x: 40 + i * 170, y: 40 }), s));
              refit();
            }}>Pin the people of interest</button>
          </div>
        ) : null}
      </div>

      <Sheet visible={!!menu} onClose={() => setMenu(null)} title={menu ? refName(S, menu) : ''}>
        {menu ? <CardMenu spec={S} st={st} refId={menu} caseId={caseId} close={() => setMenu(null)}
          onConnect={() => { setFrom(menu); setMenu(null); }}
          onRemove={() => { run(caseId, (s) => unpin(s, menu)); setMenu(null); }}
          onHyp={() => { setHypFor(menu.slice(2)); setMenu(null); }} /> : null}
      </Sheet>

      <Sheet visible={!!pick} onClose={() => setPick(null)} title="What does this connection mean?">
        {pick ? (
          <>
            <p className="small secondary">{`${refName(S, pick.a)}  ⟷  ${refName(S, pick.b)}`}</p>
            {RELATIONS.map((r) => (
              <button key={r} type="button" className="i-tagrow" onClick={() => doConnect(pick.a, pick.b, r)}>
                <span className="jp-small" style={{ color: intel.lamp, width: 24 }}>{RELATION_KANJI[r]}</span>
                <span><span className="small">{RELATION_LABEL[r]}</span><span className="caption muted">{RELATION_HELP[r]}</span></span>
              </button>
            ))}
          </>
        ) : null}
      </Sheet>

      <Sheet visible={!!verdict} onClose={() => setVerdict(null)} title={verdict ? VERDICT_STYLE[verdict.verdict].label : ''}>
        {verdict ? (
          <>
            <span className="caption muted">{`${refName(S, verdict.a)} · ${RELATION_LABEL[verdict.relation]} · ${refName(S, verdict.b)}`}</span>
            <Note tint={VERDICT_STYLE[verdict.verdict].stroke} title={RELATION_LABEL[verdict.relation]}><p className="body">{verdict.feedback}</p></Note>
          </>
        ) : null}
      </Sheet>

      <Sheet visible={!!linkSel} onClose={() => setLinkSel(null)} title={linkSel ? RELATION_LABEL[linkSel.relation] : ''}>
        {linkSel ? (
          <>
            <span className="caption muted">{`${refName(S, linkSel.a)}  ⟷  ${refName(S, linkSel.b)}`}</span>
            <Note tint={VERDICT_STYLE[linkSel.verdict].stroke} title={VERDICT_STYLE[linkSel.verdict].label}><p className="small">{linkSel.feedback}</p></Note>
            <div className="i-actions">
              <button type="button" className="i-secondary" onClick={() => { setPick({ a: linkSel.a, b: linkSel.b, link: linkSel }); setLinkSel(null); }}>Change meaning</button>
              <button type="button" className="i-secondary" onClick={() => { run(caseId, (s) => disconnect(s, linkSel.id)); setLinkSel(null); }}>Remove</button>
            </div>
          </>
        ) : null}
      </Sheet>

      <Sheet visible={tray} onClose={() => setTray(false)} title="Pin to the wall">
        {available.length ? available.map((r) => (
          <button key={r} type="button" className="i-tagrow" onClick={() => { run(caseId, (s) => pin(S, s, r, center())); play('pin'); }}>
            <span className="jp-small" style={{ color: intel.lamp, width: 24 }}>{refKanji(S, r)}</span>
            <span className="small" style={{ flex: 1 }}>{refName(S, r)}</span>
            <span className="caption accent">Pin</span>
          </button>
        )) : <span className="small muted">Everything you hold is already on the wall.</span>}
      </Sheet>

      <Sheet visible={listConnect} onClose={() => setListConnect(false)} title="Connect two cards">
        {listConnect ? <ListConnectBody spec={S} st={st} onConnect={(a, b) => { setListConnect(false); setPick({ a, b }); }} /> : null}
      </Sheet>

      <Sheet visible={!!hypFor} onClose={() => setHypFor(null)} title="Attach to a hypothesis">
        {hypFor ? (st.hypotheses.length ? st.hypotheses.map((h) => (
          <div key={h.id} className="stack-2 i-divider">
            <span className="small">{h.title}</span>
            <div className="i-actions">
              <button type="button" className="i-secondary" onClick={() => { run(caseId, (s) => saveHypothesis(s, { ...h, supports: [...new Set([...h.supports, hypFor])], contradicts: h.contradicts.filter((x) => x !== hypFor) }, Date.now())); setHypFor(null); }}>Supports it</button>
              <button type="button" className="i-secondary" onClick={() => { run(caseId, (s) => saveHypothesis(s, { ...h, contradicts: [...new Set([...h.contradicts, hypFor])], supports: h.supports.filter((x) => x !== hypFor) }, Date.now())); setHypFor(null); }}>Contradicts it</button>
            </div>
          </div>
        )) : (
          <button type="button" className="i-secondary" onClick={() => { setHypFor(null); goto(`/intel/${caseId}/analysis?tab=hypotheses`); }}>No hypotheses yet — create one</button>
        )) : null}
      </Sheet>
    </CaseScaffold>
  );
}

function availableRefs(spec: CaseSpec, st: CaseProgress): ItemRef[] {
  return [
    ...spec.people.filter((p) => inDifficulty(p.minDifficulty, st.difficulty)).map((p) => `p:${p.id}`),
    ...st.discovered.map((id) => `e:${id}`),
    ...spec.locations.map((l) => `l:${l.id}`),
    ...spec.canon.map((c) => `c:${c.id}`),
  ];
}

function refKanji(spec: CaseSpec, ref: ItemRef): string {
  const [k, id] = ref.split(':');
  if (k === 'p') return spec.people.find((p) => p.id === id)?.kanji ?? '人';
  if (k === 'l') return '地';
  if (k === 'c') return '典';
  const e = spec.evidence.find((x) => x.id === id);
  return e ? CATEGORY[e.category].kanji : '?';
}

function Tool({ label, kanji, onClick, badge }: { label: string; kanji: string; onClick: () => void; badge?: number }) {
  return (
    <button type="button" className="w-tool" onClick={onClick}>
      <span className="jp-small" style={{ color: intel.lamp }}>{kanji}</span><span className="caption">{label}</span>
      {badge ? <span className="w-tool__badge caption">{badge}</span> : null}
    </button>
  );
}

function Cork() {
  return (
    <svg className="w-cork" width={BOARD.w} height={BOARD.h} aria-hidden="true">
      <defs>
        <pattern id="w-corkdots" width={40} height={40} patternUnits="userSpaceOnUse">
          <circle cx={6} cy={8} r={1.6} fill="#3E2E1D" opacity={0.55} />
          <circle cx={26} cy={22} r={1.2} fill="#7C6142" opacity={0.6} />
          <circle cx={14} cy={33} r={1} fill="#2F2215" opacity={0.5} />
        </pattern>
      </defs>
      <rect width={BOARD.w} height={BOARD.h} fill={intel.cork} />
      <rect width={BOARD.w} height={BOARD.h} fill="url(#w-corkdots)" />
      <rect width={BOARD.w} height={BOARD.h} fill="none" stroke={intel.woodDark} strokeWidth={18} />
    </svg>
  );
}

function centerOf(st: CaseProgress, ref: ItemRef, drag: Drag) {
  if (drag && drag.ref === ref) return { x: drag.x + CARD.w / 2, y: drag.y + 12 };
  const c = st.wall.cards.find((x) => x.ref === ref);
  return c ? { x: c.x + CARD.w / 2, y: c.y + 12 } : null;
}

function Links({ st, drag, onSelect }: { st: CaseProgress; drag: Drag; onSelect: (l: WallLink) => void }) {
  const paths = st.wall.links.map((l) => {
    const a = centerOf(st, l.a, drag);
    const b = centerOf(st, l.b, drag);
    if (!a || !b) return null;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 + Math.min(80, Math.hypot(a.x - b.x, a.y - b.y) * 0.12);
    return { l, mx, my, d: `M${a.x} ${a.y} Q${mx} ${my + 20} ${b.x} ${b.y}` };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <>
      <svg className="w-strings" width={BOARD.w} height={BOARD.h} aria-hidden="true">
        {paths.map((p) => {
          const v = VERDICT_STYLE[p.l.verdict];
          return <path key={p.l.id} d={p.d} stroke={v.stroke} strokeWidth={p.l.verdict === 'accepted' ? 3.4 : 2.4} strokeDasharray={v.dash?.join(' ')} fill="none" strokeLinecap="round" />;
        })}
      </svg>
      {paths.map((p) => (
        <button key={`b${p.l.id}`} type="button" className="w-knot jp-small" onClick={() => onSelect(p.l)}
          aria-label={`${RELATION_LABEL[p.l.relation]} between ${p.l.a} and ${p.l.b}: ${VERDICT_STYLE[p.l.verdict].label}`} title={`${RELATION_LABEL[p.l.relation]} · ${VERDICT_STYLE[p.l.verdict].label}`}
          style={{ left: p.mx - 18, top: p.my - 8, borderColor: VERDICT_STYLE[p.l.verdict].stroke, color: VERDICT_STYLE[p.l.verdict].stroke }}>
          {RELATION_KANJI[p.l.relation]}
        </button>
      ))}
    </>
  );
}

function rot(ref: string) {
  let h = 0;
  for (let i = 0; i < ref.length; i++) h = (h * 31 + ref.charCodeAt(i)) % 997;
  return ((h % 7) - 3) * 0.6;
}

function CardView({ card, live, spec, st, source, onDown, onContext, onKey }: {
  card: WallCard; live: Drag; spec: CaseSpec; st: CaseProgress; source: boolean;
  onDown: (e: RPointerEvent) => void; onContext: () => void; onKey: () => void;
}) {
  const { ref } = card;
  const x = live?.x ?? card.x, y = live?.y ?? card.y;
  const [k, id] = ref.split(':') as [string, string];
  const e = k === 'e' ? spec.evidence.find((v) => v.id === id) : undefined;
  const p = k === 'p' ? spec.people.find((v) => v.id === id) : undefined;
  const r = e ? reliabilityOf(spec, st, e.id) : null;
  const fresh = e && !st.opened.includes(e.id);
  return (
    <div className="w-card" data-kind={k} data-source={source || undefined} data-lifted={live ? true : undefined} role="button" tabIndex={0}
      aria-label={`${refName(spec, ref)}. Click for actions, right-click to connect.`}
      style={{ width: CARD.w, height: CARD.h, transform: `translate(${x}px, ${y}px) rotate(${live ? 0 : rot(ref)}deg) scale(${live ? 1.06 : 1})` }}
      onPointerDown={onDown}
      onContextMenu={(ev) => { ev.preventDefault(); onContext(); }}
      onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onKey(); } }}>
      {e ? <i className="w-card__stripe" style={{ background: CATEGORY[e.category].tint }} /> : null}
      <span className="w-card__top">
        <span className="jp-small">{refKanji(spec, ref)}</span>
        {r?.assessed ? <i className="w-card__rel" style={{ background: RELIABILITY_TINT[r.level] }} /> : null}
        {fresh ? <span className="w-card__new">NEW</span> : null}
      </span>
      <span className="w-card__title">{refName(spec, ref)}</span>
      {p ? <span className="w-card__sub">{p.role}</span> : null}
      {k === 'c' ? <span className="w-card__canon">CANON</span> : null}
      <i className="w-card__pin" />
    </div>
  );
}

function ZoneBox({ z, scale, onMove, onCommit, onRename, onTone, onRemove }: {
  z: WallZone; scale: number; onMove: (p: Partial<WallZone>) => void; onCommit: (p: Partial<WallZone>) => void;
  onRename: (l: string) => void; onTone: () => void; onRemove: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const last = useRef<Partial<WallZone>>({});
  return (
    <div className="w-zone w-zone--controls" style={{ width: z.w, height: z.h, transform: `translate(${z.x}px, ${z.y}px)` }}>
      <button type="button" className="w-zone__tab label" aria-label={`Group ${z.label}. Drag to move, click for options.`}
        onPointerDown={(e) => startDrag(e, scale, (dx, dy) => { last.current = { x: z.x + dx, y: z.y + dy }; onMove(last.current); }, (moved) => { if (moved) onCommit(last.current); else setMenu(true); })}>
        {z.label}
      </button>
      <span className="w-zone__grip caption muted" aria-label="Resize group" role="separator"
        onPointerDown={(e) => startDrag(e, scale, (dx, dy) => { last.current = { w: Math.max(200, z.w + dx), h: Math.max(140, z.h + dy) }; onMove(last.current); }, (moved) => { if (moved) onCommit(last.current); })}>◢</span>
      <Sheet visible={menu} onClose={() => setMenu(false)} title={z.label}>
        <p className="small secondary">Groups are your own organisation of the wall. They make no claims.</p>
        <div className="i-actions">{['Who', 'When', 'How', 'Doubtful'].map((l) => <button key={l} type="button" className="i-secondary" onClick={() => { onRename(l); setMenu(false); }}>{l}</button>)}</div>
        <button type="button" className="i-secondary" onClick={onTone}>Change colour</button>
        <button type="button" className="i-secondary" onClick={() => { onRemove(); setMenu(false); }}>Remove group</button>
      </Sheet>
    </div>
  );
}

function CardMenu({ spec, st, refId, close, onConnect, onRemove, onHyp, caseId }: {
  spec: CaseSpec; st: CaseProgress; refId: ItemRef; close: () => void; onConnect: () => void; onRemove: () => void; onHyp: () => void; caseId: string;
}) {
  const [k, id] = refId.split(':');
  const links = st.wall.links.filter((l) => l.a === refId || l.b === refId);
  return (
    <>
      {k === 'p' ? <p className="small secondary">{spec.people.find((p) => p.id === id)?.summary}</p> : null}
      {k === 'l' ? <p className="small secondary">{spec.locations.find((l) => l.id === id)?.description}</p> : null}
      <button type="button" className="i-accept" onClick={onConnect}>Connect from here</button>
      <div className="i-actions">
        {k === 'e' ? <button type="button" className="i-secondary" onClick={() => { close(); goto(`/intel/${caseId}/evidence/${id}`); }}>Inspect</button> : null}
        {k === 'p' && spec.witnesses.some((w) => w.person === id) ? <button type="button" className="i-secondary" onClick={() => { close(); goto(`/intel/${caseId}/interview/${id}`); }}>Interview</button> : null}
        {k === 'l' ? <button type="button" className="i-secondary" onClick={() => { close(); goto(`/intel/${caseId}/map?focus=${id}`); }}>Map</button> : null}
        {k === 'e' ? <button type="button" className="i-secondary" onClick={onHyp}>Hypothesis…</button> : null}
        <button type="button" className="i-secondary" onClick={onRemove}>Unpin</button>
      </div>
      {links.length ? (
        <div className="stack-2">
          <span className="label muted">Strings</span>
          {links.map((l) => (
            <Note key={l.id} tint={VERDICT_STYLE[l.verdict].stroke} title={`${RELATION_LABEL[l.relation]} · ${refName(spec, l.a === refId ? l.b : l.a)}`}>
              <span className="caption secondary">{l.feedback}</span>
            </Note>
          ))}
        </div>
      ) : null}
    </>
  );
}

function ListConnectBody({ spec, st, onConnect }: { spec: CaseSpec; st: CaseProgress; onConnect: (a: ItemRef, b: ItemRef) => void }) {
  const [a, setA] = useState<ItemRef | null>(null);
  const refs = useMemo(() => st.wall.cards.map((c) => c.ref), [st.wall.cards]);
  return (
    <>
      <p className="small secondary">{a ? `From "${refName(spec, a)}" to…` : 'Choose the first card.'}</p>
      {!refs.length ? <span className="small muted">Pin cards to the wall first.</span> : null}
      {refs.filter((r) => r !== a).map((r) => (
        <button key={r} type="button" className="i-tagrow" onClick={() => (a ? onConnect(a, r) : setA(r))}>
          <span className="jp-small" style={{ color: intel.lamp, width: 24 }}>{refKanji(spec, r)}</span>
          <span className="small">{refName(spec, r)}</span>
        </button>
      ))}
    </>
  );
}
