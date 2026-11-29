import { useState } from 'react';

import { getVisibleEntity } from '@/database/repository';
import { measureRoute, pairKey } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';
import { pinToWall } from '@/features/intel/ui/wallOps';
import { useUser } from '@/store/user';

import { Link, navigate } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { play } from './audio';
import { CaseScaffold, Label, LayerTag, Note } from './kit';
import { NoCase } from './parts';

const W = 1000;
const H = 950;

/** The intelligence map (mobile /intel/[caseId]/map): district sketch and route measurement. */
export function IntelMap({ caseId, focus }: { caseId: string; focus?: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const progress = useUser((s) => s.progress);
  const [sel, setSel] = useState<string | null>(focus ?? null);
  const [measure, setMeasure] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  if (!spec || !st) return <NoCase caseId={caseId} />;

  const loc = spec.locations.find((l) => l.id === sel);
  const pos = (id: string) => { const l = spec.locations.find((x) => x.id === id)!.sketch!; return { x: l.x * W, y: l.y * H }; };
  const measured = spec.routes.filter((r) => st.routes.includes(pairKey(r.from, r.to)));
  const name = (id: string) => spec.locations.find((l) => l.id === id)!.name;
  const canonEntity = loc?.canonRef ? getVisibleEntity(loc.canonRef, progress) : undefined;

  const tap = (id: string) => {
    play('pin');
    if (measure && measure !== id) {
      const r = spec.routes.find((x) => (x.from === measure && x.to === id) || (x.to === measure && x.from === id));
      run(caseId, (s) => measureRoute(spec, s, measure, id, Date.now()));
      setLast(r ? `${name(measure)} ↔ ${name(id)}: about ${r.minutes} minutes. ${r.note}` : 'No measured route between those two places.');
      setMeasure(null);
      return;
    }
    setSel(id);
  };

  return (
    <CaseScaffold spec={spec} title="Intelligence map" kanji="地図" active="scene" wide>
      <div className="i-meta"><LayerTag layer="fiction" /><span className="caption secondary">District sketch for this case — not canon geography. Distances are scenario estimates.</span></div>
      <div className="i-split i-split--plan">
        <div className="i-map" style={{ aspectRatio: `${W} / ${H}` }} data-measuring={measure || undefined}>
          <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <rect width={W} height={H} fill="#121A12" />
            {[0.15, 0.38, 0.62, 0.84].map((y) => <path key={y} d={`M0 ${y * H} Q${W * 0.5} ${y * H + 14} ${W} ${y * H - 6}`} stroke="#2C3A2A" strokeWidth={10} fill="none" />)}
            {[0.12, 0.33, 0.7, 0.92].map((x) => <line key={x} x1={x * W} y1={0} x2={x * W + 10} y2={H} stroke="#2C3A2A" strokeWidth={8} />)}
            {Array.from({ length: 34 }, (_, i) => (
              <rect key={i} x={((i * 71) % 100) / 100 * W} y={((i * 37) % 100) / 100 * H} width={18 + (i % 4) * 6} height={14 + (i % 3) * 5} fill="#1C261B" />
            ))}
            {measured.map((r) => {
              const a = pos(r.from); const b = pos(r.to);
              return (
                <g key={`${r.from}-${r.to}`}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={intel.lamp} strokeWidth={2.5} strokeDasharray="7 6" />
                  <rect x={(a.x + b.x) / 2 - 42} y={(a.y + b.y) / 2 - 17} width={84} height={34} fill="#0B0F0B" stroke={intel.lamp} />
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 7} fontSize={20} fill={intel.lamp} textAnchor="middle">{`${r.minutes} min`}</text>
                </g>
              );
            })}
            {spec.locations.filter((l) => l.sketch).map((l) => {
              const p = pos(l.id);
              return (
                <g key={l.id}>
                  <circle cx={p.x} cy={p.y} r={sel === l.id || measure === l.id ? 22 : 15} fill={l.layer === 'canon' ? 'var(--c-canon)' : intel.seal} opacity={0.9} stroke={measure === l.id ? intel.lamp : '#0B0F0B'} strokeWidth={3} />
                  <text x={p.x} y={p.y + 44} fontSize={23} fill="var(--c-text)" textAnchor="middle">{l.name.length > 26 ? `${l.name.slice(0, 24)}…` : l.name}</text>
                </g>
              );
            })}
          </svg>
          {spec.locations.filter((l) => l.sketch).map((l) => {
            const p = pos(l.id);
            return <button key={l.id} type="button" className="i-map__hit" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
              aria-pressed={sel === l.id} aria-label={`${l.name}${measure ? ', measure to here' : ''}`} title={l.name} onClick={() => tap(l.id)} />;
          })}
        </div>
        <aside className="stack-4">
          <button type="button" className="i-secondary" data-on={measure || undefined} disabled={!sel && !measure} onClick={() => { setMeasure(measure ? null : sel); setLast(null); }}>
            {measure ? 'Click the destination…' : 'Measure from here'}
          </button>
          {last ? <Note tint={intel.lamp} title="Route"><span className="small">{last}</span></Note> : null}
          {loc ? (
            <div className="i-card stack-2">
              <div className="i-row-between"><h2 className="subheading">{loc.name}</h2><LayerTag layer={loc.layer} /></div>
              <p className="small secondary">{loc.description}</p>
              {loc.approx ? <span className="caption muted">{loc.approx}</span> : null}
              <div className="i-actions">
                {loc.atlasPlace ? <button type="button" className="i-accept i-accept--inline" onClick={() => navigate({ name: 'world', focus: loc.atlasPlace! })}>Show on the World Atlas</button> : null}
                {loc.canonRef && canonEntity ? <Link to={recordRoute(loc.canonRef)} className="i-secondary">{`Archive: ${canonEntity.name}`}</Link> : null}
                <button type="button" className="i-secondary" onClick={() => { pinToWall(caseId, `l:${loc.id}`); play('pin'); }}>{st.wall.cards.some((c) => c.ref === `l:${loc.id}`) ? 'On the wall' : 'Pin'}</button>
              </div>
            </div>
          ) : <span className="caption muted">Click a place for details. Select one, then “Measure from here” and click another to time the route.</span>}
          <div className="stack-2">
            <Label>Measured routes</Label>
            {measured.length ? measured.map((r) => (
              <span key={`${r.from}${r.to}`} className="small secondary">{`${name(r.from)} ↔ ${name(r.to)} · ~${r.minutes} min`}</span>
            )) : <span className="caption muted">None yet.</span>}
          </div>
          <button type="button" className="i-secondary" onClick={() => navigate({ name: 'world', focus: 'konoha' })}>Konoha on the World Atlas</button>
        </aside>
      </div>
    </CaseScaffold>
  );
}
