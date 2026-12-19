import type { CaseSpec } from '../engine/schema.ts';
import type { CaseProgress, ReportDraft } from '../engine/state.ts';
import { isEstablished } from '../engine/state.ts';
import { evaluateHypothesis } from '../engine/reasoning.ts';
export const bases = [
  { id: 'custody', label: 'Trace an item to its holder and check its use.' },
  { id: 'presence', label: 'Cross-check a statement against movements.' },
  { id: 'access', label: 'Treat authorized access as proof of responsibility.' },
];
export const challenges = [
  { id: 'signature', label: 'A familiar appearance cannot authenticate an entry.' },
  { id: 'absence', label: 'An independent log conflicts with a claimed alibi.' },
  { id: 'ledger', label: 'A written entry conflicts with the physical record.' },
  { id: 'rank', label: 'The highest ranking witness settles the disagreement.' },
];
export function gaps(spec: CaseSpec, st: CaseProgress, r: ReportDraft) {
  const out: string[] = [];
  if (st.difficulty === 'initiate') return out;
  const has = (id: string) => r.culpritEvidence.includes(id);
  const chain =
    r.basis === 'custody' &&
    has('haruto-pad') &&
    (has('vault-case') || has('tag-issuance')) &&
    isEstablished(st, 'tag-haruto-pad');
  const alibi = r.basis === 'presence' && has('night-log') && has('haruto-statement') && isEstablished(st, 'haruto-lied');
  if (!chain && !alibi)
    out.push(
      'Connect your responsibility claim to two cited records and establish their link through analysis or the wall.',
    );
  if (st.difficulty === 'chunin') return out;
  const pairs = { signature: ['x-visitor'], absence: ['x-haruto'], ledger: ['x-ledger-pad', 'x-ledger-case'] };
  if (
    !Object.entries(pairs).some(
      ([k, ids]) =>
        r.challenge === k &&
        ids.some((id) => {
          const c = spec.contradictions.find((x) => x.id === id);
          return (
            c &&
            st.discovered.includes(c.a) &&
            st.discovered.includes(c.b) &&
            st.contradictions.includes(id) &&
            r.contradictions.includes(id)
          );
        }),
    )
  )
    out.push('Cite a contradiction you established and explain which inference it overturns.');
  if (st.difficulty === 'jonin') return out;
  const tested = st.hypotheses.some(
    (h) =>
      h.id === r.alternative &&
      h.tested &&
      h.culprit &&
      h.method &&
      h.window &&
      (h.culprit !== r.culprit || h.method !== r.method || h.window !== r.window) &&
      evaluateHypothesis(spec, st, h).attachments.some(
        (x) => x.side === 'contradicts' && x.ok && !h.supports.includes(x.evidence),
      ),
  );
  if (!tested)
    out.push('Test a competing reconstruction in Analysis with a relevant conflicting attachment. Select it in the report.');
  if (!['prints-explained', 'tip-baseless', 'hatch-unused'].some((id) => isEstablished(st, id)))
    out.push('Investigate a competing route or challenge an unsupported allegation using linked evidence.');
  if (!r.techniqueConfidence || !['plausible', 'unverified'].includes(r.techniqueConfidence))
    out.push('Distinguish a possible technique from a verified fact.');
  return out;
}
