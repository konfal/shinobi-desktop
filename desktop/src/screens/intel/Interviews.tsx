import type { Topic } from '@/features/intel/engine/schema';
import { ask, inDifficulty, topicAvailable } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';

import { play } from './audio';
import { PaperDoc } from './EvidenceView';
import { CaseScaffold, goto, Label, ReliabilityTag, Seal } from './kit';
import { NoCase } from './parts';

/**
 * Interview rooms (mobile /intel/[caseId]/interviews and /interview/[person]).
 * Questions come from what you know; answers never label anyone a liar.
 */
export function Interviews({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  if (!spec || !st) return <NoCase caseId={caseId} />;
  return (
    <CaseScaffold spec={spec} title="Interview rooms" kanji="問" active="hq" subtitle="Everyone on the roster, and the courier who was due that night.">
      <div className="i-grid">
        {spec.witnesses.map((w) => {
          const p = spec.people.find((x) => x.id === w.person)!;
          const open = w.topics.filter((t) => inDifficulty(t.minDifficulty, st.difficulty) && !st.topics.includes(`${w.person}/${t.id}`) && topicAvailable(spec, st, w.person, t.id)).length;
          return (
            <button key={w.person} type="button" className="i-person-card" onClick={() => { play('paper'); goto(`/intel/${caseId}/interview/${w.person}`); }}
              aria-label={`${p.name}, ${p.role}. ${open} questions available.`}>
              <Seal kanji={p.kanji} size={48} />
              <span className="i-file__text"><span className="subheading">{p.name}</span><span className="caption secondary">{p.role}</span></span>
              {open ? <span className="i-count caption">{open}</span> : null}
            </button>
          );
        })}
      </div>
    </CaseScaffold>
  );
}

const KIND: Record<Topic['kind'], string> = { time: 'Ask about time', location: 'Ask about place', clarify: 'Ask them to clarify', present: 'Put a record to them' };

export function Interview({ caseId, person }: { caseId: string; person: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  if (!spec || !st) return <NoCase caseId={caseId} />;
  const w = spec.witnesses.find((x) => x.person === person);
  const p = spec.people.find((x) => x.id === person);
  if (!w || !p) return <NoCase caseId={caseId} />;
  const statement = spec.evidence.find((e) => e.id === w.statement)!;
  const topics = w.topics.filter((t) => inDifficulty(t.minDifficulty, st.difficulty));
  const asked = topics.filter((t) => st.topics.includes(`${person}/${t.id}`));
  const avail = topics.filter((t) => !st.topics.includes(`${person}/${t.id}`) && topicAvailable(spec, st, person, t.id));
  const locked = topics.length - asked.length - avail.length;
  const kinds = (['time', 'location', 'clarify', 'present'] as const).filter((k) => avail.some((t) => t.kind === k));
  const title = (id: string) => spec.evidence.find((e) => e.id === id)?.title;

  return (
    <CaseScaffold spec={spec} title={p.name} kanji="問" active="hq" subtitle={w.setting} wide>
      <div className="i-split">
        <div className="stack-4">
          <div className="i-person">
            <Seal kanji={p.kanji} size={56} filled />
            <span><span className="small secondary">{p.role}</span><span className="caption muted">{p.summary}</span></span>
          </div>
          <div className="stack-2">
            <div className="i-row-between"><Label tint={intel.lamp}>First statement</Label><ReliabilityTag spec={spec} st={st} id={statement.id} /></div>
            <button type="button" className="i-plain" onClick={() => goto(`/intel/${caseId}/evidence/${statement.id}`)} aria-label="Open the statement">
              <PaperDoc spec={spec} st={st} e={statement} />
            </button>
          </div>
          {asked.length ? (
            <div className="stack-3">
              <Label>Transcript</Label>
              {asked.map((t) => (
                <div key={t.id} className="i-exchange">
                  <div className="i-q small">{t.present ? `You show: ${title(t.present)}` : t.label}</div>
                  {t.answer.map((a) => <div key={a} className="i-a body">{a}</div>)}
                  {t.reveals.filter((id) => st.discovered.includes(id)).map((id) => (
                    <button key={id} type="button" className="i-plain caption accent" onClick={() => goto(`/intel/${caseId}/evidence/${id}`)}>{`Received → ${title(id)}`}</button>
                  ))}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <aside className="stack-3">
          <Label tint="var(--c-accent-bright)">Questions</Label>
          {kinds.map((k) => (
            <div key={k} className="stack-2">
              <span className="caption muted">{KIND[k]}</span>
              {avail.filter((t) => t.kind === k).map((t) => (
                <button key={t.id} type="button" className="i-ask small" onClick={() => { play(t.present ? 'paper' : 'pin'); run(caseId, (s) => ask(spec, s, person, t.id, Date.now())); }}>{t.label}</button>
              ))}
            </div>
          ))}
          {!avail.length ? <span className="small muted">You have nothing new to put to them for now.</span> : null}
          {locked > 0 ? <span className="caption muted">{`${locked} further line${locked > 1 ? 's' : ''} of questioning need something you don't hold yet.`}</span> : null}
        </aside>
      </div>
    </CaseScaffold>
  );
}
