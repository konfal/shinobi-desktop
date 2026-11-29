import { useState } from 'react';

import { getVisibleEntity } from '@/database/repository';
import type { EvidenceCategory } from '@/features/intel/engine/schema';
import { fileRequest, inDifficulty, requestAvailable } from '@/features/intel/engine/state';
import { visibleCanon, visibleRefs } from '@/features/intel/engine/visibility';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { CATEGORY, intel } from '@/features/intel/ui/theme';
import { pinToWall } from '@/features/intel/ui/wallOps';
import { useUser } from '@/store/user';

import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { play } from './audio';
import { CaseScaffold, EvidenceRow, goto, Label, LayerTag, Seal } from './kit';
import { CanonCard, NoCase } from './parts';

type Tab = 'file' | 'requests' | 'people' | 'canon';
const ORDER: EvidenceCategory[] = ['physical', 'documentary', 'testimonial', 'environmental', 'technical'];

/** Intelligence archives (mobile /intel/[caseId]/archives): case file, requests, dossiers, canon. */
export function Archives({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const progress = useUser((s) => s.progress);
  const [tab, setTab] = useState<Tab>('file');
  const [filed, setFiled] = useState<string | null>(null);
  if (!spec || !st) return <NoCase caseId={caseId} />;

  const requests = spec.requests.filter((r) => inDifficulty(r.minDifficulty, st.difficulty));
  const ready = requests.filter((r) => !st.requests.includes(r.id) && requestAvailable(spec, st, r.id));
  const done = requests.filter((r) => st.requests.includes(r.id));
  const hidden = requests.length - ready.length - done.length;
  const related = visibleRefs(spec.related, (r) => !!getVisibleEntity(r, progress));
  const title = (id: string) => spec.evidence.find((e) => e.id === id)?.title;

  return (
    <CaseScaffold spec={spec} title="Intelligence archives" kanji="資料" active="file">
      <div className="i-tabs" role="tablist">
        {([['file', 'Case file'], ['requests', `Requests${ready.length ? ` · ${ready.length}` : ''}`], ['people', 'Dossiers'], ['canon', 'Canon']] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="i-tab caption" onClick={() => { play('drawer'); setTab(k); }}>{l}</button>
        ))}
      </div>

      {tab === 'file' ? (
        <div className="stack-5">
          <span className="caption secondary">{`${st.discovered.length} records. Reliability describes the record, not whether its claims are true.`}</span>
          {ORDER.map((cat) => {
            const items = st.discovered.map((id) => spec.evidence.find((e) => e.id === id)!).filter((e) => e?.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat} className="stack-2">
                <Label tint={CATEGORY[cat].tint}>{`${CATEGORY[cat].label} · ${items.length}`}</Label>
                <div className="i-list">{items.map((e) => <EvidenceRow key={e.id} spec={spec} st={st} e={e} onPress={() => goto(`/intel/${caseId}/evidence/${e.id}`)} />)}</div>
              </div>
            );
          })}
        </div>
      ) : null}

      {tab === 'requests' ? (
        <div className="stack-3">
          <span className="caption secondary">Offices release records only when you can justify the request with what you already hold.</span>
          {ready.map((r) => (
            <div key={r.id} className="i-drawer">
              <span className="i-file__text">
                <span className="label" style={{ color: intel.lamp }}>{r.office}</span>
                <span className="small">{r.label}</span>
                <span className="caption muted">{r.description}</span>
              </span>
              <button type="button" className="i-accept i-accept--inline" onClick={() => { play('drawer'); run(caseId, (s) => fileRequest(spec, s, r.id, Date.now())); setFiled(r.id); }}>File</button>
            </div>
          ))}
          {!ready.length ? <span className="small muted">Nothing you can justify requesting right now.</span> : null}
          {hidden > 0 ? <span className="caption muted">{`${hidden} further request${hidden > 1 ? 's' : ''} will become justifiable as the investigation develops.`}</span> : null}
          {done.length ? <Label>Received</Label> : null}
          {done.map((r) => (
            <div key={r.id} className="i-drawer" style={{ opacity: filed === r.id ? 1 : 0.75 }}>
              <span className="i-file__text">
                <span className="small">{r.label}</span>
                {r.reveals.filter((id) => st.discovered.includes(id)).map((id) => (
                  <button key={id} type="button" className="i-plain caption accent" onClick={() => goto(`/intel/${caseId}/evidence/${id}`)}>{`→ ${title(id)}`}</button>
                ))}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'people' ? (
        <div className="i-grid">
          {spec.people.filter((p) => inDifficulty(p.minDifficulty, st.difficulty)).map((p) => (
            <div key={p.id} className="i-paper i-dossier-card">
              <div className="i-person">
                <Seal kanji={p.kanji} size={42} />
                <span style={{ flex: 1 }}><span className="subheading i-ink">{p.name}</span><span className="caption i-ink-soft">{p.role}</span></span>
                <LayerTag layer={p.layer} />
              </div>
              {p.dossier.map((d) => <p key={d} className="small i-ink">{`· ${d}`}</p>)}
              <div className="i-actions">
                {spec.witnesses.some((w) => w.person === p.id) ? <button type="button" className="i-paper-btn" onClick={() => goto(`/intel/${caseId}/interview/${p.id}`)}>Interview</button> : null}
                <button type="button" className="i-paper-btn" onClick={() => { pinToWall(caseId, `p:${p.id}`); play('pin'); }}>{st.wall.cards.some((c) => c.ref === `p:${p.id}`) ? 'On the wall' : 'Pin'}</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'canon' ? (
        <div className="stack-3">
          <span className="caption secondary">Canon from the source material, cited — and kept apart from what the case invents.</span>
          <div className="i-grid">{visibleCanon(spec, progress).map((n) => <CanonCard key={n.id} note={n} />)}</div>
          {related.length ? (
            <>
              <Label tint="var(--c-canon)">In the SHINOBI archive</Label>
              {related.map((r) => (
                <Link key={`${r.kind}:${r.id}`} to={recordRoute(r)} className="i-record">
                  <span className="small">{getVisibleEntity(r, progress)!.name}</span><span className="caption muted">{r.kind}</span>
                </Link>
              ))}
            </>
          ) : null}
          {spec.related.length > related.length ? (
            <span className="caption muted">{`${spec.related.length - related.length} related record${spec.related.length - related.length > 1 ? 's are' : ' is'} sealed at your spoiler setting.`}</span>
          ) : null}
        </div>
      ) : null}
    </CaseScaffold>
  );
}
