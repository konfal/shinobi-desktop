/**
 * Final report evaluation. Grades reasoning, not answer-picking: a correct
 * name with no evidence earns little, an honest incomplete reconstruction
 * earns real credit, and over-claiming certainty costs points.
 */
import { gaps } from '../cases/proof.ts';
import { gradeChronology, type Placement } from './chronology.ts';
import { findingsView, refName } from './reasoning.ts';
import { CERTAINTY_LABEL, ROLE_LABEL, type CaseSpec, type Certainty, type Difficulty } from './schema.ts';
import { evidenceById, inDifficulty, isEstablished, rank, type CaseProgress, type ReportDraft } from './state.ts';

export interface Criterion { id: string; label: string; score: number; max: number; notes: string[] }

export interface Evaluation {
  score: number;
  grade: string;
  gradeKanji: string;
  verdict: string;
  criteria: Criterion[];
  correct: string[];
  unsupported: string[];
  missed: { evidence: string[]; findings: string[]; contradictions: string[] };
  placement: Placement;
  counts: { findings: number; contradictions: number; accepted: number; unsupported: number };
}

const ORDER: Certainty[] = ['contradicted', 'unverified', 'plausible', 'strong', 'confirmed'];
const lvl = (c: Certainty | undefined) => (c ? ORDER.indexOf(c) : -1);

export const MIN_EVIDENCE: Record<Difficulty, number> = { initiate: 1, chunin: 2, jonin: 2, anbu: 3 };

function round(n: number) { return Math.round(n * 10) / 10; }
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Credit for a claim: right answer × how well it is evidenced. */
function claim(
  spec: CaseSpec, d: Difficulty, label: string, max: number,
  chosen: string | undefined, expected: string, attached: string[], key: string[], optionLabel: (id: string) => string,
): Criterion {
  const notes: string[] = [];
  if (!chosen) return { id: label.toLowerCase(), label, score: 0, max, notes: ['Left blank.'] };
  if (chosen !== expected) {
    notes.push(`"${optionLabel(chosen)}" is not supported by the evidence as a whole.`);
    return { id: label.toLowerCase(), label, score: 0, max, notes };
  }
  const need = MIN_EVIDENCE[d];
  const hits = attached.filter((e) => key.includes(e)).length;
  if (hits === 0) {
    notes.push('Correct, but none of the attached evidence establishes it. A conclusion without support is a guess.');
    return { id: label.toLowerCase(), label, score: round(max * 0.3), max, notes };
  }
  const factor = 0.3 + 0.7 * Math.min(1, hits / need);
  notes.push(hits >= need ? `Correct, and established by ${hits} decisive item${hits > 1 ? 's' : ''}.` : `Correct, but this difficulty expects ${need} decisive items; you attached ${hits}.`);
  return { id: label.toLowerCase(), label, score: round(max * factor), max, notes };
}

export function evaluateReport(spec: CaseSpec, st: CaseProgress, r: ReportDraft = st.report): Evaluation {
  const held=(ids:string[])=>[...new Set(ids)].filter(id=>st.discovered.includes(id));
  r={...r,culpritEvidence:held(r.culpritEvidence),methodEvidence:held(r.methodEvidence),windowEvidence:held(r.windowEvidence),
    contradictions:[...new Set(r.contradictions)],uncertainties:[...new Set(r.uncertainties)]};
  const sol = spec.solution;
  const d = st.difficulty;
  const axisLabel = (ax: 'culprit' | 'method' | 'window') => (id: string) => spec.axes[ax].find((o) => o.id === id)?.label ?? id;
  const criteria: Criterion[] = [];
  const correct: string[] = [];
  const unsupported: string[] = [];

  // 1–3. Who, how, when.
  const who = claim(spec, d, 'Responsible party', 14, r.culprit, sol.culprit, r.culpritEvidence, sol.keyEvidence.culprit, axisLabel('culprit'));
  const how = claim(spec, d, 'Method', 12, r.method, sol.method, r.methodEvidence, sol.keyEvidence.method, axisLabel('method'));
  const when = claim(spec, d, 'Window', 6, r.window, sol.window, r.windowEvidence, sol.keyEvidence.window, axisLabel('window'));
  criteria.push(who, how, when);
  for (const [c, choice, lab] of [[who, r.culprit, axisLabel('culprit')], [how, r.method, axisLabel('method')], [when, r.window, axisLabel('window')]] as const) {
    if (!choice) continue;
    if (c.score >= c.max * 0.6) correct.push(`${c.label}: ${lab(choice)}`);
    else unsupported.push(`${c.label}: ${lab(choice)}`);
  }

  // 4. Technique — the honest answer is a plausible inference, not a fact.
  const tech: Criterion = { id: 'technique', label: 'Means of impersonation', score: 0, max: 3, notes: [] };
  const techOpt = sol.techniques.find((t) => t.id === r.technique);
  if (!r.technique) tech.notes.push('Left blank.');
  else if (r.technique === sol.technique || r.technique === 'undetermined') {
    const over = lvl(r.techniqueConfidence) > lvl(sol.confidence.technique);
    tech.score = over ? 1.5 : 3;
    tech.notes.push(over ? `${techOpt?.label ?? r.technique} fits, but the evidence cannot make it more than "${CERTAINTY_LABEL[sol.confidence.technique]}".` : `${techOpt?.label ?? r.technique} — appropriately qualified.`);
  } else tech.notes.push(`${techOpt?.label ?? r.technique} does not fit the evidence.`);
  criteria.push(tech);

  // 5. Evidence relevance across all sections.
  const offAxis = (['culprit','method','window'] as const).flatMap(axis=>{
    const valid=new Set([...sol.keyEvidence[axis],...sol.acceptable[axis]])
    return r[(axis+'Evidence') as 'methodEvidence'].filter(id=>!valid.has(id))
  });
  const relevant = new Set([...Object.values(sol.keyEvidence).flat(), ...Object.values(sol.acceptable).flat()]);
  const attached = [...r.culpritEvidence, ...r.methodEvidence, ...r.windowEvidence];
  const rel: Criterion = { id: 'relevance', label: 'Evidence selection', score: 0, max: 10, notes: [] };
  if (!attached.length) rel.notes.push('No evidence attached to any conclusion.');
  else {
    const good = st.proofVersion===2?attached.length-offAxis.length:attached.filter((e) => relevant.has(e)).length;
    const keyUsed = new Set(attached.filter((e) => Object.values(sol.keyEvidence).flat().includes(e))).size;
    const keyAll = new Set(Object.values(sol.keyEvidence).flat()).size;
    rel.score = round(10 * (0.5 * (good / attached.length) + 0.5 * Math.min(1, keyUsed / Math.max(1, Math.ceil(keyAll * 0.6)))));
    const off = st.proofVersion===2?offAxis:attached.filter((e) => !relevant.has(e));
    if (off.length) rel.notes.push(`Not relevant to what you attached them to: ${[...new Set(off)].map((e) => refName(spec, e)).join(', ')}.`);
    rel.notes.push(`${keyUsed} of the ${keyAll} decisive items are cited.`);
  }
  criteria.push(rel);

  // 6. Logical consistency.
  const logic: Criterion = { id: 'logic', label: 'Logical consistency', score: 10, max: 10, notes: [] };
  const responsible = Object.entries(r.roles).filter(([, v]) => v === 'responsible').map(([k]) => k);
  if (r.culprit && r.culprit !== 'outsider' && r.roles[r.culprit] && r.roles[r.culprit] !== 'responsible') {
    logic.score -= 4; logic.notes.push(`You name ${axisLabel('culprit')(r.culprit)} as responsible, but your role assessment says otherwise.`);
  }
  const others = responsible.filter((p) => p !== r.culprit);
  if (others.length) { logic.score -= 4; logic.notes.push(`Your role assessment also holds ${others.map((p) => refName(spec, `p:${p}`)).join(', ')} responsible, which your reconstruction does not support.`); }
  if (r.method && r.window && !(sol.compatible[r.method] ?? []).includes(r.window)) {
    logic.score -= 4; logic.notes.push('Your method and your window cannot both be true: that route was not open at that time.');
  }
  for (const [lab, conf, ev] of [['who', r.culpritConfidence, r.culpritEvidence], ['method', r.methodConfidence, r.methodEvidence]] as const) {
    if (lvl(conf) >= lvl('strong') && ev.length < MIN_EVIDENCE[d]) { logic.score -= 2; logic.notes.push(`A ${CERTAINTY_LABEL[conf!].toLowerCase()} claim about ${lab} needs at least ${MIN_EVIDENCE[d]} supporting items.`); }
  }
  logic.score = clamp(logic.score, 0, 10);
  if (logic.score === 10) logic.notes.push('Your conclusions fit together without contradiction.');
  criteria.push(logic);

  // 7. Chronology.
  const cg = gradeChronology(spec, st);
  const chrono: Criterion = { id: 'chronology', label: 'Chronological reasoning', score: 0, max: 10, notes: [] };
  chrono.score += cg.placement === 'tight' ? 6 : cg.placement === 'loose' ? 3 : 0;
  chrono.notes.push(cg.placement === 'tight' ? 'You placed the theft in the narrowest window the records allow.'
    : cg.placement === 'loose' ? 'Your theft window is true but wider than the records allow.'
      : cg.placement === 'wrong' ? 'Your theft window excludes the time it actually happened.'
        : 'You did not place the theft on the chronology.');
  if (cg.considered) {
    const part = clamp((cg.correct - 0.5 * cg.wrongTags.length) / cg.considered, 0, 1);
    chrono.score += round(4 * part);
    chrono.notes.push(`${cg.correct} of ${cg.considered} untrustworthy entries identified on the chronology.`);
    if (cg.wrongTags.length) chrono.notes.push(`${cg.wrongTags.length} entr${cg.wrongTags.length > 1 ? 'ies' : 'y'} judged wrongly.`);
  }
  chrono.score = round(chrono.score);
  criteria.push(chrono);

  // 8. Contradictions.
  const keyC = spec.contradictions.filter((c) => c.key && inDifficulty(c.minDifficulty, d));
  const cited = r.contradictions.filter((id) => st.contradictions.includes(id));
  const contra: Criterion = { id: 'contradictions', label: 'Contradiction detection', score: 0, max: 10, notes: [] };
  // An alternative contradiction proving the same thing counts for the key one.
  const proves = (id: string) => spec.contradictions.find((x) => x.id === id)?.establishes;
  const hitC = keyC.filter((c) => cited.some((id) => id === c.id || (!!c.establishes && proves(id) === c.establishes))).length;
  contra.score = round(10 * (hitC / Math.max(1, keyC.length)));
  contra.notes.push(`${hitC} of ${keyC.length} key contradictions identified and cited.`);
  criteria.push(contra);

  // 9. Handling of uncertainty.
  const unc: Criterion = { id: 'uncertainty', label: 'Handling of uncertainty', score: 0, max: 15, notes: [] };
  const calib = (label: string, mine: Certainty | undefined, want: Certainty, relevantChoice: boolean) => {
    if (!mine) { unc.notes.push(`No confidence stated for ${label}.`); return 0; }
    if (!relevantChoice) return 0;
    const diff = lvl(mine) - lvl(want);
    if (diff === 0) return 2;
    const over = diff > 0;
    unc.notes.push(over ? `Over-claimed ${label}: "${CERTAINTY_LABEL[mine]}" where the evidence supports "${CERTAINTY_LABEL[want]}".` : `Under-claimed ${label}: the evidence supports "${CERTAINTY_LABEL[want]}".`);
    const pen = (rank(d) >= rank('anbu') ? 1.5 : 1) * (over ? 1 : 0.5);
    return Math.max(0, 2 - pen * Math.abs(diff));
  };
  unc.score += calib('who', r.culpritConfidence, sol.confidence.culprit, r.culprit === sol.culprit);
  unc.score += calib('the method', r.methodConfidence, sol.confidence.method, r.method === sol.method);
  unc.score += calib('the technique', r.techniqueConfidence, sol.confidence.technique, r.technique === sol.technique || r.technique === 'undetermined');
  unc.score += calib('the motive', r.motiveConfidence, sol.confidence.motive, r.motive === sol.motive || r.motive === 'undetermined');
  const genuine = sol.uncertainties.filter((u) => u.genuine);
  const tp = r.uncertainties.filter((u) => genuine.some((g) => g.id === u)).length;
  const fp = r.uncertainties.filter((u) => sol.uncertainties.some((g) => g.id === u && !g.genuine));
  const fpWeight = d === 'initiate' ? 0.5 : 1;
  unc.score += clamp(7 * ((tp - fpWeight * fp.length) / genuine.length), 0, 7);
  unc.notes.push(`${tp} of ${genuine.length} genuine unknowns acknowledged.`);
  for (const f of fp) unc.notes.push(`Not actually uncertain: ${sol.uncertainties.find((u) => u.id === f)!.explain}`);
  unc.score = round(clamp(unc.score, 0, 15));
  criteria.push(unc);

  // 10. Opportunity versus responsibility.
  const roles: Criterion = { id: 'roles', label: 'Opportunity vs. responsibility', score: 0, max: 10, notes: [] };
  const people = spec.people.filter((p) => p.ofInterest && inDifficulty(p.minDifficulty, d));
  let ok = 0;
  for (const p of people) {
    const mine = r.roles[p.id];
    const want = sol.roles[p.id] ?? ['unknown'];
    if (mine && want.includes(mine)) ok++;
    else if (mine) roles.notes.push(`${p.name}: "${ROLE_LABEL[mine]}" — the evidence supports "${ROLE_LABEL[want[0]!]}".`);
    else roles.notes.push(`${p.name}: not assessed.`);
  }
  roles.score = round(10 * ok / Math.max(1, people.length));
  if (ok === people.length) roles.notes.push('Everyone with access was assessed on the evidence, not on opportunity alone.');
  criteria.push(roles);

  const missing=st.proofVersion===2?gaps(spec,st,r):[];
  if(missing.length){
    const penalty=Math.min(24,missing.length*8,Math.floor(criteria.reduce((sum,c)=>sum+c.score,0)));
    criteria.push({id:'proof',label:'Unresolved reasoning',max:0,score:-penalty,notes:missing});
  }
  const score = Math.round(criteria.reduce((n, c) => n + c.score, 0));
  const [grade, gradeKanji, verdict] = score >= 90 && !missing.length && (!st.proofVersion||[who,how,when].every(c=>c.score===c.max)) ? ['Exemplary', '秀', 'A reconstruction the division can act on.']
    : score >= 75 ? ['Commended', '優', 'Sound and well supported, with minor gaps.']
      : score >= 55 ? ['Sound but incomplete', '良', 'The core is right, but parts rest on too little.']
        : score >= 35 ? ['Insufficient', '可', 'Some correct leads, but the case is not made.']
          : ['Unsupported', '否', 'The report does not follow from the evidence.'];

  // What was missed.
  const essential = spec.evidence.filter((e) => e.essential && inDifficulty(e.minDifficulty, d)).map((e) => e.id);
  const reached = new Set(findingsView(spec, st).map((f) => f.id));
  const importantFindings = spec.findings.filter((f) => f.status !== 'plausible' && inDifficulty(f.minDifficulty, d) && !reached.has(f.id)).map((f) => f.id);
  return {
    score, grade, gradeKanji, verdict, criteria, correct, unsupported,
    missed: {
      evidence: essential.filter((e) => !st.discovered.includes(e)),
      findings: importantFindings.filter((f) => !isEstablished(st, f)),
      contradictions: keyC.filter((c) => !st.contradictions.includes(c.id)).map((c) => c.id),
    },
    placement: cg.placement,
    counts: {
      findings: reached.size,
      contradictions: st.contradictions.length,
      accepted: st.wall.links.filter((l) => l.verdict === 'accepted').length,
      unsupported: st.wall.links.filter((l) => l.verdict === 'misread' || l.verdict === 'unsupported').length,
    },
  };
}

/** Evidence the player could attach (their own case file only). */
export function attachable(spec: CaseSpec, st: CaseProgress) {
  return st.discovered.map((id) => evidenceById(spec, id)!).filter(Boolean);
}

/** Closes the case. The evaluation is kept, so exploring afterwards cannot change it. */
export function fileReport(spec: CaseSpec, st: CaseProgress, now: number): CaseProgress {
  const review = evaluateReport(spec, st);
  return { ...st, submitted: { at: now, score: review.score, grade: review.grade, review } };
}
/** The evaluation as filed. Cases filed before it was kept are evaluated as they stand. */
export const filedEvaluation = (spec: CaseSpec, st: CaseProgress): Evaluation => st.submitted?.review ?? evaluateReport(spec, st);
