import { useEffect, useState } from 'react';

import { reliabilityOf } from '@/features/intel/engine/reasoning';
import { inDifficulty, inspectDetail, markOpened, topicAvailable } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { CATEGORY, intel } from '@/features/intel/ui/theme';
import { pinToWall } from '@/features/intel/ui/wallOps';

import { play } from './audio';
import { ObjectViewer, PaperDoc, ZoomBox } from './EvidenceView';
import { CaseScaffold, CategoryTag, goto, Label, LayerTag, ReliabilityTag } from './kit';
import { NoCase } from './parts';

/** A record in the hand (mobile /intel/[caseId]/evidence/[id]). */
export function EvidenceScreen({ caseId, id }: { caseId: string; id: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    if (st && st.discovered.includes(id) && !st.opened.includes(id)) {
      run(caseId, (s) => markOpened(s, id));
      play('paper');
    }
  }, [caseId, id, st, run]);
  if (!spec || !st) return <NoCase caseId={caseId} />;
  const e = spec.evidence.find((x) => x.id === id);
  if (!e || !st.discovered.includes(id)) {
    return (
      <CaseScaffold spec={spec} title="Not in your case file" kanji="資料" active="file">
        <p className="body secondary">You have not obtained this record.</p>
      </CaseScaffold>
    );
  }

  const rel = reliabilityOf(spec, st, id);
  const onWall = st.wall.cards.some((c) => c.ref === `e:${id}`);
  const onDetail = (d: string) => run(caseId, (s) => inspectDetail(spec, s, id, d, Date.now()));
  const witnesses = spec.witnesses.flatMap((w) => w.topics.filter((t) => t.present === id && inDifficulty(t.minDifficulty, st.difficulty)).map((t) => ({ w, t })));
  const mentions = e.mentions.map((m) => {
    const [k, mid] = m.split(':');
    if (k === 'p') return { m, label: spec.people.find((p) => p.id === mid)?.name ?? mid!, go: spec.witnesses.some((w) => w.person === mid) ? `/intel/${caseId}/interview/${mid}` : null };
    if (k === 'l') return { m, label: spec.locations.find((l) => l.id === mid)?.name ?? mid!, go: `/intel/${caseId}/map?focus=${mid}` };
    return { m, label: mid!, go: null };
  });
  const marked = e.details.some((d) => e.lines.some((l) => l.detail === d.id) || e.faces.some((f) => f.details.includes(d.id)));

  return (
    <CaseScaffold spec={spec} title={e.title} kanji={CATEGORY[e.category].kanji} active="file" wide>
      <div className="i-split">
        <div className="stack-3">
          {e.form === 'object' ? <ObjectViewer e={e} st={st} onDetail={onDetail} /> : <ZoomBox><PaperDoc spec={spec} st={st} e={e} onDetail={onDetail} /></ZoomBox>}
          {marked ? <span className="caption muted">Marked points (●) can be inspected closely. Ctrl + scroll or double-click to zoom.</span> : null}
        </div>
        <aside className="stack-4">
          <div className="i-meta"><CategoryTag category={e.category} /><LayerTag layer={e.layer} /><ReliabilityTag spec={spec} st={st} id={id} /></div>
          <div className="stack-1">
            <span className="caption muted">{`Source: ${e.source}`}</span>
            <span className="caption secondary">{rel.assessed ? rel.note : 'Reliability unassessed — test it against other records.'}</span>
            <span className="caption muted">Who produced a record is not the same as whether it is true.</span>
          </div>
          <div className="i-actions">
            <button type="button" className={onWall ? 'i-secondary' : 'i-accept'}
              onClick={() => { if (!onWall) { pinToWall(caseId, `e:${id}`); play('pin'); setPinned(true); } else goto(`/intel/${caseId}/wall`); }}>
              {onWall ? (pinned ? 'Pinned · open wall' : 'On the wall') : 'Pin to the wall'}
            </button>
            <button type="button" className="i-secondary" onClick={() => goto(`/intel/${caseId}/analysis?compare=${id}`)}>Compare…</button>
          </div>
          {witnesses.length ? (
            <div className="stack-2">
              <Label tint={intel.lamp}>Present to a witness</Label>
              {witnesses.map(({ w, t }) => {
                const avail = topicAvailable(spec, st, w.person, t.id);
                const asked = st.topics.includes(`${w.person}/${t.id}`);
                const name = spec.people.find((p) => p.id === w.person)?.name;
                return (
                  <button key={`${w.person}/${t.id}`} type="button" className="i-record" onClick={() => goto(`/intel/${caseId}/interview/${w.person}`)}>
                    <span className="small">{name}</span>
                    <span className={`caption ${asked || !avail ? 'muted' : 'accent'}`}>{asked ? 'Asked' : avail ? 'Ready to put to them' : 'Inspect it closely first'}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
          {mentions.length ? (
            <div className="stack-2">
              <Label>Mentioned</Label>
              <div className="i-links">
                {mentions.map((x) => <button key={x.m} type="button" className="i-link caption" disabled={!x.go} onClick={() => x.go && goto(x.go)}>{x.label}</button>)}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </CaseScaffold>
  );
}
