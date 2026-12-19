import type { Play, ReportDraft } from '../engine.ts';
import type { Investigation } from '../schema.ts';

export const direction = ['sandals', 'small-prints', 'scent', 'lantern', 'tomoe-account'];
export const purpose = ['tomoe-account', 'haru', 'observed', 'manifest'];
export const objections = [
  { claim: 'kunai', checks: ['patrol-kunai'], reason: 'origin', label: 'Ownership does not date a confrontation.' },
  { claim: 'report', checks: ['lights', 'harness'], reason: 'cause', label: 'The observation has a different cause.' },
  {
    claim: 'report',
    checks: ['no-chakra', 'sandals', 'scent', 'observed'],
    reason: 'force',
    label: 'The traces undermine the claim of force.',
  },
  {
    claim: 'kunai',
    checks: ['no-chakra', 'sandals', 'scent'],
    reason: 'trace',
    label: 'Other traces weaken the inference of combat.',
  },
];
export const limits = [
  ['intent', 'The trail alone cannot establish intent.'],
  ['count', 'The tracks establish exactly how many people were ill.'],
  ['timing', 'A dropped object dates the incident precisely.'],
];
export const predictions = [
  { id: 'freedom', label: 'Voluntary departure · look for unforced movement', checks: ['scent', 'sandals', 'observed'] },
  { id: 'raid', label: 'Ambush · check for signs of combat', checks: ['no-chakra', 'scent', 'observed'] },
  { id: 'aid', label: 'Medical aid · check for illness', checks: ['outbreak', 'observed', 'haru', 'tomoe-account'] },
];
export function prove(sc: Investigation, p: Play, d: ReportDraft) {
  const has = (id?: string): id is string => !!id && p.clues.includes(id);
  const [a, b] = d.supports;
  const basic = p.difficulty === 'genin' || !p.difficulty;
  const advanced = p.difficulty === 'jonin' || p.difficulty === 'anbu';
  const source = (id: string) => sc.clues.find((c) => c.id === id)?.source;
  const motion = has(a) && (basic ? sc.report.keyEvidence.includes(a) : direction.includes(a));
  const intent =
    basic ||
    (has(b) && purpose.includes(b) && a !== b && (b !== 'manifest' || has('outbreak') || has('observed') || has('haru')));
  const rebuttal =
    !advanced ||
    (has(d.misled) &&
      has(d.rebuttal) &&
      objections.some((o) => o.claim === d.misled && o.reason === d.reason && o.checks.includes(d.rebuttal!)));
  const independent =
    p.difficulty !== 'anbu' ||
    (source(a!) !== source(b!) &&
      !!p.desk?.theories.some(
        (t) =>
          t.idea.trim() &&
          predictions.some(
            (q) =>
              q.label === t.prediction &&
              (q.id === 'raid' ? t.against : t.support).some(
                (id) =>
                  has(id) &&
                  source(id) !== source(a!) &&
                  source(id) !== source(b!) &&
                  !t.atDiscovery.includes(id) &&
                  q.checks.includes(id),
              ),
          ),
      ));
  return { motion, intent, rebuttal, independent, limit: p.difficulty !== 'anbu' || d.limit === 'intent' };
}
