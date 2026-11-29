import { useState } from 'react';

import { examine, inDifficulty, objectAvailable, openLeads } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';

import { play } from './audio';
import { CaseScaffold, EvidenceRow, goto, Label, LayerTag, Sheet } from './kit';
import { NoCase } from './parts';

const ASPECT = 1.15;

/** The scene of the incident as a floor plan (mobile /intel/[caseId]/scene). */
export function Scene({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const [sel, setSel] = useState<string | null>(null);
  if (!spec || !st) return <NoCase caseId={caseId} />;

  const objects = spec.objects.filter((o) => inDifficulty(o.minDifficulty, st.difficulty));
  const o = objects.find((x) => x.id === sel);
  const revealed = o ? o.reveals.filter((id) => st.discovered.includes(id)).map((id) => spec.evidence.find((e) => e.id === id)!) : [];
  const leads = st.difficulty === 'initiate' ? openLeads(spec, st).filter((l) => l.kind === 'object') : [];

  return (
    <CaseScaffold spec={spec} title="Third Records Annex" kanji="現場" active="scene" wide
      subtitle="The annex is held as it was found. Click a marked place to examine it.">
      <div className="i-split i-split--plan">
        <div className="i-plan" style={{ aspectRatio: `1 / ${ASPECT}` }}>
          <svg width="100%" height="100%" viewBox={`0 0 1 ${ASPECT}`} aria-hidden="true">
            <defs>
              <pattern id="i-grid" width="0.05" height="0.05" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0.05" y2="0" stroke="#203148" strokeWidth={0.002} />
                <line x1="0" y1="0" x2="0" y2="0.05" stroke="#203148" strokeWidth={0.002} />
              </pattern>
              <linearGradient id="i-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0F1A28" /><stop offset="1" stopColor="#0B131D" /></linearGradient>
            </defs>
            <rect x={0} y={0} width={1} height={ASPECT} fill="url(#i-floor)" />
            <rect x={0} y={0} width={1} height={ASPECT} fill="url(#i-grid)" />
            {spec.rooms.map((r) => (
              <g key={r.id}>
                <rect x={r.rect.x} y={r.rect.y * ASPECT} width={r.rect.w} height={r.rect.h * ASPECT} fill="rgba(120,185,255,0.05)" stroke="#78B9FF" strokeWidth={0.006} />
                <text x={r.rect.x + 0.015} y={r.rect.y * ASPECT + 0.035} fontSize={0.028} fill="#78B9FF" opacity={0.85}>{r.label.toUpperCase()}</text>
              </g>
            ))}
            <line x1={0.2} y1={0.96 * ASPECT} x2={0.32} y2={0.96 * ASPECT} stroke={intel.lamp} strokeWidth={0.012} />
            <text x={0.2} y={0.99 * ASPECT + 0.01} fontSize={0.024} fill={intel.lamp}>STAFF DOOR</text>
            <line x1={0.6} y1={0.28 * ASPECT} x2={0.72} y2={0.28 * ASPECT} stroke="#0B131D" strokeWidth={0.012} />
            <line x1={0.6} y1={0.28 * ASPECT} x2={0.72} y2={0.28 * ASPECT} stroke="#E0616A" strokeWidth={0.005} strokeDasharray="0.012 0.008" />
            <line x1={0.04} y1={0.08 * ASPECT} x2={0.04} y2={0.18 * ASPECT} stroke="#9CC07A" strokeWidth={0.012} />
            <text x={0.055} y={0.255 * ASPECT} fontSize={0.022} fill="#9CC07A">REAR HATCH</text>
            <line x1={0.2} y1={0.69 * ASPECT} x2={0.32} y2={0.69 * ASPECT} stroke="#0B131D" strokeWidth={0.012} />
            <line x1={0.2} y1={0.28 * ASPECT} x2={0.32} y2={0.28 * ASPECT} stroke="#0B131D" strokeWidth={0.012} />
          </svg>
          {objects.map((ob) => {
            const done = st.examined.includes(ob.id);
            const avail = objectAvailable(spec, st, ob.id);
            return (
              <button key={ob.id} type="button" className="i-marker" data-done={done || undefined} data-dim={!avail || undefined}
                aria-pressed={sel === ob.id} aria-label={`${ob.label}${done ? ', examined' : ''}`} title={ob.label}
                style={{ left: `${ob.at.x * 100}%`, top: `${(ob.at.y) * 100}%` }}
                onClick={() => { play('pin'); setSel(ob.id); }}>
                <span className="i-marker__dot jp-small">{ob.kanji}</span>
                <span className="i-marker__label caption">{ob.label}</span>
              </button>
            );
          })}
        </div>
        <aside className="stack-4">
          <div className="i-meta"><LayerTag layer="fiction" /><span className="caption muted">Floor plan of a fictional building, drawn for this case.</span></div>
          {leads.length ? (
            <div className="stack-2">
              <Label tint="var(--c-accent-bright)">Not yet examined</Label>
              <span className="caption secondary">{leads.map((l) => l.label).join(' · ')}</span>
            </div>
          ) : null}
          <div className="stack-2">
            <Label>Places in the annex</Label>
            <div className="i-list">
              {objects.map((ob) => (
                <button key={ob.id} type="button" className="i-row" data-on={sel === ob.id || undefined} onClick={() => { play('pin'); setSel(ob.id); }}>
                  <span className="i-row__kanji" style={{ borderColor: intel.lamp, color: intel.lamp }}>{ob.kanji}</span>
                  <span className="i-row__text"><span className="small">{ob.label}</span></span>
                  <span className="caption muted">{st.examined.includes(ob.id) ? 'Examined' : objectAvailable(spec, st, ob.id) ? '' : 'Not yet'}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="stack-2">
            <Label>Beyond the annex</Label>
            <div className="i-links">
              <button type="button" className="i-link" onClick={() => goto(`/intel/${caseId}/map`)}>地図 · District map</button>
              <button type="button" className="i-link" onClick={() => goto(`/intel/${caseId}/interviews`)}>問 · Interviews</button>
            </div>
          </div>
        </aside>
      </div>

      <Sheet visible={!!o} onClose={() => setSel(null)} title={o?.label ?? ''}>
        {o ? (
          <>
            <p className="small secondary">{o.description}</p>
            {!st.examined.includes(o.id) ? (
              <button type="button" className="i-accept"
                onClick={() => { play(o.id === 'archivist-desk' || o.id === 'guard-post' ? 'paper' : 'drawer'); run(caseId, (s) => examine(spec, s, o.id, Date.now())); }}>
                {o.prompt}
              </button>
            ) : null}
            {revealed.map((e) => (
              <EvidenceRow key={e.id} spec={spec} st={st} e={e} onPress={() => { setSel(null); goto(`/intel/${caseId}/evidence/${e.id}`); }} />
            ))}
          </>
        ) : null}
      </Sheet>
    </CaseScaffold>
  );
}
