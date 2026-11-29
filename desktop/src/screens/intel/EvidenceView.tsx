import { useRef, useState, type ReactNode } from 'react';

import type { CaseSpec, Evidence, ObjectFace } from '@/features/intel/engine/schema';
import type { CaseProgress } from '@/features/intel/engine/state';
import { HANDS, intel } from '@/features/intel/ui/theme';

/**
 * How evidence looks in the hand (desktop port of features/intel/ui/EvidenceView):
 * documents on washi with each writer's hand rendered distinctly, and physical
 * objects you turn over and inspect. Every marked point reveals something
 * recorded in the case data.
 */

/* Zoom: Ctrl+wheel or the +/- buttons; drag to pan when zoomed; double-click toggles. */
export function ZoomBox({ children }: { children: ReactNode }) {
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const set = (s: number) => setZ((p) => (s <= 1.02 ? { s: 1, x: 0, y: 0 } : { ...p, s: Math.min(3, s) }));
  return (
    <div className="i-zoom" data-zoomed={z.s > 1 || undefined}
      onWheel={(e) => { if (!e.ctrlKey) return; e.preventDefault(); set(z.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); }}
      onDoubleClick={(e) => { if ((e.target as HTMLElement).closest('button')) return; set(z.s > 1.1 ? 1 : 2); }}
      onPointerDown={(e) => { if (z.s <= 1 || (e.target as HTMLElement).closest('button')) return; drag.current = { x: e.clientX, y: e.clientY, ox: z.x, oy: z.y }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const d = drag.current; if (d) setZ((p) => ({ ...p, x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y })); }}
      onPointerUp={() => { drag.current = null; }}>
      <div className="i-zoom__inner" style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.s})` }}>{children}</div>
      <div className="i-zoom__tools">
        <button type="button" className="icon-btn" aria-label="Zoom out" onClick={() => set(z.s / 1.25)} disabled={z.s <= 1}>−</button>
        <span className="caption muted">{`${Math.round(z.s * 100)}%`}</span>
        <button type="button" className="icon-btn" aria-label="Zoom in" onClick={() => set(z.s * 1.25)} disabled={z.s >= 3}>+</button>
      </div>
    </div>
  );
}

/* Documents ---------------------------------------------------------------- */

export function PaperDoc({ st, e, onDetail, compact }: {
  spec?: CaseSpec; st: CaseProgress; e: Evidence; onDetail?: (detailId: string) => void; compact?: boolean;
}) {
  const statement = e.form === 'statement';
  const ink = e.form === 'measurement' ? '#CFE3FF' : e.form === 'intercept' ? '#D7F0D2' : intel.ink;
  const annotations = e.details.filter((d) => st.details.includes(`${e.id}/${d.id}`) && !e.lines.some((l) => l.detail === d.id));
  return (
    <div className="i-sheet" data-form={e.form} data-compact={compact || undefined}>
      {e.form === 'document' ? <i className="i-sheet__punch" /> : null}
      {e.lines.map((l, i) => {
        const hand = l.hand ? HANDS[l.hand] : undefined;
        const seen = !!l.detail && st.details.includes(`${e.id}/${l.detail}`);
        const d = l.detail ? e.details.find((x) => x.id === l.detail) : undefined;
        const style: React.CSSProperties = {
          color: hand?.color ?? ink,
          ...(hand ? { fontFamily: `'${hand.fontFamily}'`, fontSize: (hand.size ?? 14) - (compact ? 2 : 0), letterSpacing: hand.spacing ?? 0, transform: hand.skew ? `skewX(${hand.skew})` : undefined, textTransform: hand.upper ? 'uppercase' : undefined } : {}),
        };
        const text = (
          <span className={`${compact ? 'caption' : 'small'} i-line${statement ? ' i-line--quote' : ''}${l.detail && !compact ? ' i-line--marked' : ''}${l.margin ? ' i-line--heading' : ''}`} style={style}>{l.text}</span>
        );
        return (
          <div key={i} className="i-line-wrap">
            {l.margin ? <span className="label i-margin">{l.margin}</span> : null}
            {l.detail && onDetail ? (
              <button type="button" className="i-line-hit" data-seen={seen || undefined} onClick={() => onDetail(l.detail!)} aria-label={`Inspect: ${d?.label}`} title={seen ? 'Already inspected' : 'Look closely at this line'}>
                <i className="i-line-marker" />
                <span>{text}</span>
              </button>
            ) : text}
            {seen && d && !compact ? <div className="i-reveal caption">{d.reveals}</div> : null}
          </div>
        );
      })}
      {annotations.length && !compact ? (
        <div className="i-annotations">
          {annotations.map((d) => <div key={d.id}><span className="label i-margin">{d.label}</span><span className="caption i-ink-soft">{d.reveals}</span></div>)}
        </div>
      ) : null}
    </div>
  );
}

/* Objects ------------------------------------------------------------------ */

const HOTSPOTS: Record<string, [number, number]> = {
  latch: [0.5, 0.64], serial: [0.68, 0.28], stock: [0.5, 0.5], number: [0.34, 0.48], tear: [0.66, 0.42],
  dust: [0.5, 0.42], damp: [0.42, 0.58], stub: [0.5, 0.52], remaining: [0.62, 0.5],
};

export function ObjectViewer({ e, st, onDetail }: { e: Evidence; st: CaseProgress; onDetail: (id: string) => void }) {
  const [index, setIndex] = useState(0);
  const [turning, setTurning] = useState<0 | 1 | -1>(0);
  const face = e.faces[index]!;
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const go = (dir: 1 | -1) => {
    const next = (index + dir + e.faces.length) % e.faces.length;
    if (next === index) return;
    if (reduced) { setIndex(next); return; }
    setTurning(dir);
    window.setTimeout(() => { setIndex(next); setTurning(0); }, 160);
  };
  return (
    <div className="stack-3" onKeyDown={(ev) => { if (ev.key === 'ArrowLeft') go(-1); if (ev.key === 'ArrowRight') go(1); }}>
      <div className="i-stage" data-turn={turning || undefined}>
        <ZoomBox>
          <div className="i-object">
            <Motif face={face} e={e} />
            {face.details.map((id) => {
              const [hx, hy] = HOTSPOTS[id] ?? [0.5, 0.5];
              const d = e.details.find((x) => x.id === id)!;
              const seen = st.details.includes(`${e.id}/${id}`);
              return (
                <button key={id} type="button" className="i-hot" data-seen={seen || undefined} style={{ left: `${hx * 100}%`, top: `${hy * 100}%` }}
                  aria-label={`Inspect ${d.label}`} title={d.label} onClick={() => onDetail(id)}>
                  <i className="i-hot__ring" /><i className="i-hot__dot">{seen ? '✓' : ''}</i>
                </button>
              );
            })}
          </div>
        </ZoomBox>
      </div>
      <div className="i-facebar">
        {e.faces.length > 1 ? <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="Turn the object left">◀</button> : <span />}
        <span className="i-facebar__label">
          <span className="label" style={{ color: intel.lamp }}>{face.label}</span>
          <span className="caption muted">{e.faces.length > 1 ? `${index + 1} of ${e.faces.length} · arrow keys turn it` : 'Ctrl + scroll to look closer'}</span>
        </span>
        {e.faces.length > 1 ? <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="Turn the object right">▶</button> : <span />}
      </div>
      <p className="small secondary">{face.description}</p>
      {face.details.map((id) => {
        const d = e.details.find((x) => x.id === id)!;
        return st.details.includes(`${e.id}/${id}`) ? (
          <div key={id} className="i-objnote"><span className="label" style={{ color: intel.lamp }}>{d.label}</span><span className="small">{d.reveals}</span></div>
        ) : null;
      })}
    </div>
  );
}

const W = 320;
const H = 220;

/** Drawn objects. Every mark that matters to the case is physically drawn. */
export function Motif({ face, e }: { face: ObjectFace; e: Evidence }) {
  const common = { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': true } as const;
  switch (face.motif) {
    case 'case-front':
    case 'case-side':
    case 'case-open':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="i-lacq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A1712" /><stop offset="1" stopColor="#1C0806" /></linearGradient>
            <linearGradient id="i-tube" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5C4632" /><stop offset="0.5" stopColor="#8A6C4E" /><stop offset="1" stopColor="#4A3726" /></linearGradient>
          </defs>
          {face.motif === 'case-open' ? (
            <g>
              <rect x={40} y={90} width={240} height={100} fill="url(#i-lacq)" stroke="#B8913F" strokeWidth={2} />
              <rect x={40} y={36} width={240} height={50} fill="#2A0E0A" stroke="#B8913F" strokeWidth={2} transform="skewX(-12) translate(18 0)" />
              <rect x={70} y={118} width={180} height={34} rx={16} fill="url(#i-tube)" />
              <rect x={88} y={124} width={144} height={22} fill={intel.paper} />
              <line x1={96} y1={135} x2={224} y2={135} stroke={intel.paperEdge} strokeWidth={1} strokeDasharray="2 6" />
            </g>
          ) : (
            <g>
              <rect x={30} y={50} width={260} height={130} fill="url(#i-lacq)" stroke="#B8913F" strokeWidth={2} />
              <line x1={30} y1={92} x2={290} y2={92} stroke="#B8913F" strokeWidth={1.5} />
              {face.motif === 'case-front' ? (
                <g>
                  <rect x={100} y={62} width={120} height={22} fill={intel.paper} />
                  <text x={160} y={78} fontSize={12} fill={intel.ink} textAnchor="middle" fontWeight="bold">K-17 · RESTRICTED</text>
                  <rect x={148} y={128} width={24} height={20} fill="#B8913F" />
                  <circle cx={160} cy={138} r={4} fill="#3A2A1E" />
                </g>
              ) : (
                <g>
                  <rect x={128} y={66} width={64} height={52} fill="#F1E7D2" stroke={intel.seal} strokeWidth={1.5} />
                  <path d="M136 78 h48 M136 86 h40" stroke={intel.seal} strokeWidth={1} />
                  <text x={160} y={108} fontSize={11} fill={intel.ink} textAnchor="middle" fontWeight="bold">C-2290</text>
                </g>
              )}
            </g>
          )}
        </svg>
      );
    case 'scroll':
      return (
        <svg {...common}>
          <rect x={30} y={80} width={260} height={70} fill={intel.paper} />
          <rect x={18} y={74} width={16} height={82} rx={6} fill={intel.woodLight} />
          <rect x={286} y={74} width={16} height={82} rx={6} fill={intel.woodLight} />
          <line x1={40} y1={115} x2={280} y2={115} stroke={intel.paperShade} strokeDasharray="4 8" />
        </svg>
      );
    case 'seal-fragment':
      return (
        <svg {...common}>
          <path d="M50 70 h90 l-8 20 l10 18 l-12 22 l6 20 h-86 z" fill="#F1E7D2" stroke={intel.seal} strokeWidth={1.5} />
          <path d="M180 60 h90 v90 h-80 l6 -20 l-10 -22 l12 -18 z" fill="#F1E7D2" stroke={intel.seal} strokeWidth={1.5} transform="rotate(6 225 105)" />
          <text x={92} y={118} fontSize={13} fill={intel.ink} textAnchor="middle" fontWeight="bold">A-04</text>
          <text x={232} y={112} fontSize={13} fill={intel.ink} textAnchor="middle" fontWeight="bold">17</text>
        </svg>
      );
    case 'hatch':
      return (
        <svg {...common}>
          <rect x={60} y={40} width={200} height={150} fill={intel.wood} stroke={intel.woodDark} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={60} y1={70 + i * 32} x2={260} y2={70 + i * 32} stroke={intel.woodDark} strokeWidth={1.5} />)}
          <rect x={40} y={98} width={240} height={14} fill="#6B6B6B" />
          <rect x={40} y={96} width={240} height={4} fill="#A9A49A" opacity={0.7} />
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={44 + (i * 37) % 232} cy={96 + (i % 3)} r={0.9} fill="#D9D3C4" opacity={0.8} />)}
        </svg>
      );
    case 'pad': {
      const courier = e.id.includes('haruto');
      const tags = courier ? ['2287', '2288', '2289', '', '2291', '2292'] : ['0415', '0416', '0417', '0418', '0419', '0420'];
      const used = courier ? [true, true, true, true, false, false] : [true, true, true, false, false, false];
      return (
        <svg {...common}>
          <rect x={30} y={60} width={260} height={110} fill={intel.paperShade} stroke={intel.paperEdge} />
          {tags.map((t, i) => (
            <g key={i}>
              <rect x={38 + i * 42} y={68} width={36} height={used[i] ? 18 : 94} fill={used[i] ? intel.paperEdge : '#F1E7D2'} stroke={intel.seal} strokeWidth={used[i] ? 0 : 1} />
              {!t && courier ? <path d={`M${38 + i * 42} 86 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6`} stroke={intel.ink} strokeWidth={1} fill="none" /> : null}
              <text x={56 + i * 42} y={used[i] ? 81 : 130} fontSize={9} fill={intel.ink} textAnchor="middle">{t ? `${courier ? 'C' : 'A'}-${t}` : 'torn'}</text>
            </g>
          ))}
        </svg>
      );
    }
    case 'prints':
      return (
        <svg {...common}>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={0} y={i * 38} width={W} height={36} fill={i % 2 ? intel.wood : intel.woodLight} />)}
          {[[90, 170, -8], [130, 140, 6], [165, 112, -6], [200, 86, 8], [180, 60, 172], [150, 92, 186]].map(([x, y, r], i) => (
            <path key={i} d="M0 -14 c6 0 8 6 7 12 c-1 8 -2 14 -7 14 c-5 0 -6 -6 -7 -14 c-1 -6 1 -12 7 -12 z" fill="#2B2018" opacity={0.75}
              transform={`translate(${x} ${y}) rotate(${r})`} />
          ))}
          <rect x={150} y={8} width={170} height={16} fill="#6B6B6B" />
        </svg>
      );
  }
}

