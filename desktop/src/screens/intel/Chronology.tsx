import { useEffect, useRef, useState } from 'react';

import { clock, placeEvent, tagEvent, timeLabel, unplaceEvent, visibleEvents, visiblePresence, TAG_LABEL } from '@/features/intel/engine/chronology';
import { contradictionTitle, markContradiction } from '@/features/intel/engine/reasoning';
import type { ChronoEvent } from '@/features/intel/engine/schema';
import type { ChronoTag } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';

import { Link } from '../../router/router';
import { play } from './audio';
import { CaseScaffold, goto, Label, LayerTag, Note, Sheet } from './kit';
import { NoCase } from './parts';

const TAGS: { id: ChronoTag; label: string; tint: string; help: string }[] = [
  { id: 'genuine', label: TAG_LABEL.genuine, tint: 'var(--c-canon)', help: 'It happened as the record says.' },
  { id: 'corroborated', label: TAG_LABEL.corroborated, tint: '#9CC07A', help: 'Two independent sources agree.' },
  { id: 'falsified', label: TAG_LABEL.falsified, tint: '#E0616A', help: 'Someone wrote something false into a record.' },
  { id: 'false-claim', label: TAG_LABEL['false-claim'], tint: 'var(--c-estimate)', help: 'A person\'s account that is not true — a lie or an honest mistake.' },
];

const START = 18 * 60;
const END = 24 * 60 + 6 * 60 + 40;
const PX = 1.2;

/** Reconstruction of the night (mobile /intel/[caseId]/chronology). Scenario time only. */
export function Chronology({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const [placing, setPlacing] = useState<string | null>(null);
  const [tagFor, setTagFor] = useState<ChronoEvent | null>(null);
  const [conflict, setConflict] = useState<string[] | null>(null);
  const [result, setResult] = useState<{ tint: string; title: string; text: string } | null>(null);
  if (!spec || !st) return <NoCase caseId={caseId} />;

  const { known, unknown } = visibleEvents(spec, st);
  const placements = st.chrono.placements;
  const win = placements[spec.solution.theft.event];
  const idx = (id: string | null) => (id ? known.findIndex((e) => e.id === id) : -1);
  const inWindow = (i: number) => !!win && i > idx(win.after) && (win.before ? i < idx(win.before) : true) && idx(win.after) >= -1;
  const at = (id: string | null, fallback: string) => { const k = known.find((x) => x.id === id); return k?.at !== undefined ? clock(k.at) : fallback; };

  const toggleConflict = (id: string) => {
    if (!conflict) return;
    const next = conflict.includes(id) ? conflict.filter((x) => x !== id) : [...conflict, id];
    if (next.length < 2) { setConflict(next); return; }
    run(caseId, (s) => {
      const r = markContradiction(spec, s, next[0]!, next[1]!, Date.now());
      const { verdict, feedback } = r.result;
      setResult({ tint: verdict === 'found' ? '#E0616A' : verdict === 'premature' ? 'var(--c-estimate)' : 'var(--c-text-muted)', title: contradictionTitle(verdict), text: feedback });
      return r;
    });
    setConflict(null);
  };
  const place = (after: string | null, before: string | null) => {
    if (!placing) return;
    run(caseId, (s) => placeEvent(s, placing, after, before, Date.now()));
    play('pin');
    setPlacing(null);
  };
  const slot = (after: string | null, before: string | null) => placing ? (
    <button key={`slot-${after}-${before}`} type="button" className="i-slot caption" onClick={() => place(after, before)}>Place here</button>
  ) : null;
  const placedAt = (afterId: string | null) => unknown.filter((u) => placements[u.id] && placements[u.id]!.after === afterId);

  return (
    <CaseScaffold spec={spec} title="Reconstruct the night" kanji="時" active="time" wide subtitle="Who was where, what the records say, and what nobody recorded.">
      <div className="i-meta"><LayerTag layer="fiction" /><span className="caption secondary">Case chronology. It is kept apart from the canonical Living Timeline, and nothing here is added to it.</span></div>

      <div className="stack-2">
        <Label tint={intel.lamp}>Whereabouts</Label>
        <Lanes caseId={caseId} />
      </div>

      <div className="i-split">
        <div className="stack-3">
          <div className="i-row-between">
            <Label>Recorded entries</Label>
            <button type="button" className="i-small caption" data-on={conflict ? 'conflict' : undefined} onClick={() => { setConflict(conflict ? null : []); setResult(null); }}>
              {conflict ? `Choose ${2 - conflict.length} more…` : 'Cannot both be true…'}
            </button>
          </div>
          {result ? <Note tint={result.tint} title={result.title}><span className="small">{result.text}</span></Note> : null}
          <div>
            {slot(null, known[0]?.id ?? null)}
            {placedAt(null).map((u) => <Placed key={u.id} e={u} />)}
            {known.map((e, i) => {
              const tag = TAGS.find((t) => t.id === st.chrono.tags[e.id]);
              return (
                <div key={e.id}>
                  <div className="i-entry" data-window={inWindow(i) || undefined} data-sel={conflict?.includes(e.id) || undefined} data-span={e.until !== undefined || undefined}>
                    <button type="button" className="i-entry__main" onClick={() => (conflict ? toggleConflict(e.id) : setTagFor(e))}
                      aria-label={`${timeLabel(e)}, ${e.label}${tag ? `, judged ${tag.label}` : ''}`}>
                      <span className="small i-time">{timeLabel(e)}</span>
                      <span className="small i-entry__label">{e.label}</span>
                      {tag ? <span className="i-tagdot caption" style={{ borderColor: tag.tint, color: tag.tint }}>{tag.label.split(' ')[0]}</span> : <span className="caption muted">judge</span>}
                    </button>
                    <span className="i-sources">
                      {e.sources.filter((s) => st.discovered.includes(s)).map((s) => (
                        <button key={s} type="button" className="i-plain caption accent" onClick={() => goto(`/intel/${caseId}/evidence/${s}`)}>{spec.evidence.find((x) => x.id === s)?.title}</button>
                      ))}
                    </span>
                  </div>
                  {placedAt(e.id).map((u) => <Placed key={u.id} e={u} />)}
                  {slot(e.id, known[i + 1]?.id ?? null)}
                </div>
              );
            })}
          </div>
        </div>
        <aside className="stack-4">
          {unknown.length ? (
            <div className="stack-2">
              <Label tint="var(--c-accent-bright)">Events nobody recorded</Label>
              <span className="caption secondary">Choose one, then click where it must belong between the recorded entries. Place it as tightly as the evidence allows.</span>
              <div className="i-chips">
                {unknown.map((u) => {
                  const p = placements[u.id];
                  const on = placing === u.id;
                  return (
                    <button key={u.id} type="button" className="i-chip" aria-pressed={on} data-placed={p ? true : undefined} onClick={() => setPlacing(on ? null : u.id)}>
                      <span className="caption">{u.label}</span>
                      {p ? <span className="caption muted">{`after ${at(p.after, 'start')} · before ${at(p.before, 'end')}`}</span> : null}
                    </button>
                  );
                })}
              </div>
              {placing && placements[placing] ? (
                <button type="button" className="i-small caption accent" onClick={() => { run(caseId, (s) => unplaceEvent(s, placing, Date.now())); setPlacing(null); }}>Remove its placement</button>
              ) : null}
              {win ? <span className="caption" style={{ color: intel.lamp }}>{`Theft window: after "${known.find((k) => k.id === win.after)?.label ?? 'start'}", before "${known.find((k) => k.id === win.before)?.label ?? 'end'}".`}</span> : null}
            </div>
          ) : null}
          <Link to={{ name: 'timeline' }} className="i-living">
            <span className="jp-small" style={{ color: 'var(--c-canon)' }}>歴史</span>
            <span><span className="small">The Living Timeline</span><span className="caption secondary">Canonical history of the shinobi world — for context. This case adds nothing to it.</span></span>
          </Link>
        </aside>
      </div>

      <Sheet visible={!!tagFor} onClose={() => setTagFor(null)} title={tagFor ? `${timeLabel(tagFor)} · ${tagFor.label}` : ''}>
        <p className="small secondary">How far can this entry be trusted? Untagged entries are read as accurate.</p>
        {TAGS.map((t) => (
          <button key={t.id} type="button" className="i-tagrow" style={st.chrono.tags[tagFor?.id ?? ''] === t.id ? { borderColor: t.tint } : undefined}
            onClick={() => { if (tagFor) run(caseId, (s) => tagEvent(s, tagFor.id, t.id, Date.now())); setTagFor(null); }}>
            <i style={{ background: t.tint }} />
            <span><span className="small">{t.label}</span><span className="caption muted">{t.help}</span></span>
          </button>
        ))}
        <button type="button" className="i-tagrow small muted" onClick={() => { if (tagFor) run(caseId, (s) => tagEvent(s, tagFor.id, null, Date.now())); setTagFor(null); }}>Clear</button>
      </Sheet>
    </CaseScaffold>
  );
}

function Placed({ e }: { e: ChronoEvent }) {
  return <div className="i-placed" aria-label={`Placed: ${e.label}`}><span className="small i-time">??:??</span><span className="small">{e.label}</span></div>;
}

const PLACE_TINT: Record<string, string> = {
  Annex: intel.lamp, 'Hokage Building': 'var(--c-canon)', 'Cryptanalysis office': 'var(--c-speculation)', 'Dispatch office': '#7FA7D9',
  'Unaccounted for': '#8A8F98', 'Guard post': '#B8913F', 'Out of the post': '#E0616A',
};

function Lanes({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { if (scroller.current) scroller.current.scrollLeft = (20 * 60 - START) * PX; }, []);
  if (!spec || !st) return null;
  const lanes = visiblePresence(spec, st);
  if (!lanes.length) return <span className="caption muted">No whereabouts on record yet.</span>;
  const W = (END - START) * PX + 16;
  const H = lanes.length * 34 + 30;
  const x = (m: number) => 8 + (m - START) * PX;
  return (
    <div className="i-lanes">
      <div className="i-lanes__names">{lanes.map((l) => <span key={l.lane} className="caption secondary" title={l.lane}>{l.lane}</span>)}</div>
      <div className="i-lanes__scroll" ref={scroller} onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && scroller.current) scroller.current.scrollLeft += e.deltaY; }}>
        <svg width={W} height={H} role="img" aria-label="Whereabouts by person, 18:00 to 06:40">
          {Array.from({ length: 13 }, (_, i) => START + i * 60).map((m) => (
            <g key={m}>
              <line x1={x(m)} y1={14} x2={x(m)} y2={H} stroke="var(--c-hairline)" />
              <text x={x(m) + 2} y={10} fontSize={9} fill="var(--c-text-muted)">{clock(m)}</text>
            </g>
          ))}
          {lanes.map((l, i) => (
            <g key={l.lane}>
              {l.spans.map((sp, j) => {
                const w = Math.max(6, (sp.to - sp.from) * PX);
                const tint = PLACE_TINT[sp.place.replace(' (his account)', '')] ?? 'var(--c-accent)';
                return (
                  <g key={j}>
                    <title>{`${l.lane}: ${sp.place}, ${clock(sp.from)}–${clock(sp.to)}${sp.claim ? ' (claimed)' : ''}`}</title>
                    <rect x={x(sp.from)} y={(sp.claim ? 18 : 24) + i * 34} width={w} height={sp.claim ? 6 : 14} rx={2}
                      fill={sp.claim ? 'none' : tint} fillOpacity={0.75} stroke={tint} strokeDasharray={sp.claim ? '4 3' : undefined} />
                    {!sp.claim && w > 70 ? <text x={x(sp.from) + 4} y={35 + i * 34} fontSize={9} fill="var(--c-bg-deep)">{sp.place}</text> : null}
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
