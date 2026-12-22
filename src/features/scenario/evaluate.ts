/**
 * Judging a finished scenario. Conclusions are measured only against what
 * the player actually discovered, and every verdict comes with a reason.
 */
import { prove } from './content/proof.ts';
import { clueById, interactionById, rulesOf, type Play, type ReportDraft } from './engine.ts';
import type { Investigation, Trial } from './schema.ts';

export type Mark = 'good' | 'weak' | 'wrong';
export interface ResultLine { label: string; mark: Mark; text: string }

export type InvestigationOutcome = 'success' | 'partial' | 'incomplete' | 'incorrect';

export interface InvestigationResult {
  outcome: InvestigationOutcome;
  headline: string;
  lines: ResultLine[];
  epilogue?: string;
  truth: string[];
  /** Key discoveries the player never made. */
  missed: { id: string; title: string }[];
  /** What pointed the wrong way, explained. */
  misleading: { title: string; note: string }[];
  bonuses: string[];
  /** Genin may reconsider a wrong conclusion once. */
  canRetry: boolean;
}

const HEADLINE: Record<InvestigationOutcome, string> = {
  success: 'Case solved',
  partial: 'Partly solved',
  incomplete: 'Right idea, not proven',
  incorrect: 'Conclusion not supported',
};

/** What the report still needs before it can be filed (empty = ready). */
export function missingFromDraft(sc: Investigation, p: Play, d: ReportDraft = p.draft): string[] {
  const r = rulesOf(sc, p);
  const out: string[] = [];
  if (!d.theory) out.push('Say what happened.');
  if (r.supports && new Set(d.supports.filter(Boolean)).size < r.supports) out.push(`Choose ${r.supports} supporting discover${r.supports > 1 ? 'ies' : 'y'}.`);
  if (r.misled && !d.misled) out.push('Say what misled the investigation.');
  if(p.proofVersion===2){
    if(r.misled&&(!d.rebuttal||!d.reason))out.push('Choose counterevidence and explain it.');
    if(p.difficulty==='anbu'&&!d.limit)out.push('State what remains uncertain.');
    if(p.difficulty==='anbu'&&!p.desk?.theories.some(t=>t.support.length||t.against.length))out.push('Attach a test result to a prediction.');
  }
  if (!d.recommendation) out.push('Make a recommendation.');
  return out;
}

export function evaluateInvestigation(sc: Investigation, p: Play, d: ReportDraft = p.draft): InvestigationResult {
  const rules = rulesOf(sc, p);
  const held = new Set(p.clues);
  const lines: ResultLine[] = [];

  const theory = sc.report.theory.options.find((o) => o.id === d.theory);
  const tv = theory?.verdict ?? 'wrong';
  lines.push({ label: 'What happened', mark: tv === 'correct' ? 'good' : tv === 'partial' ? 'weak' : 'wrong', text: theory?.explain ?? 'No conclusion was given.' });

  const key = new Set(sc.report.keyEvidence);
  const heldKey = sc.report.keyEvidence.filter((k) => held.has(k));
  if (rules.supports > 0) {
    const chosen = d.supports.filter((s) => held.has(s));
    const proof = prove(sc,p,d);
    const good = [...new Set(chosen)].filter((s) => !p.proofVersion||rules.supports===1 ? key.has(s) : (s===d.supports[0] && proof.motion) || (s===d.supports[1] && proof.intent));
    const bad = chosen.filter((s) => !good.includes(s));
    const enough = good.length >= rules.supports;
    const names = (ids: string[]) => ids.map((i) => clueById(sc, i)?.title ?? i).join(', ');
    lines.push({
      label: 'Your evidence',
      mark: enough && !bad.length ? 'good' : good.length ? 'weak' : 'wrong',
      text: [
        good.length ? `${names(good)} ${good.length > 1 ? 'support' : 'supports'} what really happened.` : '',
        bad.length ? `${names(bad)} ${bad.length > 1 ? "don't" : "doesn't"} establish it.` : '',
        !enough ? `The report needed ${rules.supports} discoveries that establish what happened.` : '',
      ].filter(Boolean).join(' '),
    });
  }

  let misledOk = true;
  if (rules.misled) {
    const c = d.misled ? clueById(sc, d.misled) : undefined;
    misledOk = !!c && held.has(c.id) && (!c.reliable || c.misleading);
    lines.push({
      label: 'What misled you',
      mark: misledOk ? 'good' : 'wrong',
      text: misledOk ? (c?.note ?? 'Correct.') : c ? `${c.title} was sound. ${pointers(sc, held)}` : `Nothing was named. ${pointers(sc, held)}`,
    });
  }

  const rec = sc.report.recommendation.options.find((o) => o.id === d.recommendation);
  const recBasis = sc.report.recommendation.basis.some((b) => held.has(b));
  const rv = rec?.verdict ?? 'wrong';
  const recSupported = rv !== 'correct' || recBasis;
  lines.push({
    label: 'Your recommendation',
    mark: rv === 'correct' && recSupported ? 'good' : rv === 'wrong' ? 'wrong' : 'weak',
    text: (rec?.explain ?? 'No recommendation was made.') + (rv === 'correct' && !recBasis ? ' You made the right call, but nothing you found showed why it was needed.' : ''),
  });

  const checks=prove(sc,p,d);
  const supportOk=p.proofVersion===2?Object.values(checks).every(Boolean):new Set(d.supports.filter(id=>held.has(id)&&key.has(id))).size>=rules.supports;
  const mark=(label:string,ok:boolean,yes:string,no:string)=>lines.push({label,mark:ok?'good':'weak',text:ok?yes:no});
  if(p.proofVersion===2&&rules.supports===2){
    mark('Direction',checks.motion,'Your first citation establishes the route.','Use tracks, scent, a marker or direct testimony to establish direction.');
    mark('Purpose',checks.intent,'Your second citation supports the reason for leaving.','A second route clue cannot prove purpose. Corroborate cargo records with illness or seek a direct account.');
  }
  if(p.proofVersion===2&&rules.misled) mark('Rebuttal',checks.rebuttal,'The counterevidence addresses the inference you challenged.','Identify the misleading claim, a counterexample and why it weakens that claim.');
  if(p.proofVersion===2&&p.difficulty==='anbu'){
    mark('Prediction',checks.independent,'You tested an earlier prediction with new evidence and used separate sources.','Record a prediction before a new observation, attach the result on the appropriate side, and use two other sources for direction and purpose.');
    mark('Limits',checks.limit,'You distinguished observation from intent.','Separate what the trail shows from what it cannot establish.');
  }
  let outcome: InvestigationOutcome;
  if (tv === 'wrong') outcome = 'incorrect';
  else if (tv === 'correct' && !heldKey.length) outcome = 'incomplete';
  else if (tv === 'correct' && supportOk && misledOk && rv === 'correct' && recSupported) outcome = 'success';
  else outcome = 'partial';

  const misleading = sc.clues.filter((c) => held.has(c.id) && (!c.reliable || c.misleading) && c.note).map((c) => ({ title: c.title, note: c.note ?? '' }));
  const missed = sc.report.keyEvidence.filter((k) => !held.has(k)).map((k) => ({ id: k, title: clueById(sc, k)?.title ?? k }));
  const bonuses = sc.bonuses.filter((b) => ('clue' in b.when ? held.has(b.when.clue) : 'flag' in b.when ? p.flags.includes(b.when.flag) : false)).map((b) => b.text);

  return {
    outcome,
    headline: HEADLINE[outcome],
    lines,
    epilogue: rec?.epilogue,
    truth: sc.truth,
    missed,
    misleading,
    bonuses,
    canRetry: rules.retry && outcome === 'incorrect' && p.attempts === 0,
  };
}

function pointers(sc: Investigation, held: Set<string>): string {
  const m = sc.clues.filter((c) => held.has(c.id) && (!c.reliable || c.misleading));
  return m.length ? `Look again at: ${m.map((c) => c.title).join(', ')}.` : 'You never found what pointed the investigation the wrong way.';
}

/* ------------------------------------------------------------------ */
/* Rank challenges                                                     */
/* ------------------------------------------------------------------ */

export interface TrialResult {
  ending: Trial['endings'][number];
  /** The decisions that mattered, in the order taken. */
  decisions: { label: string; note: string }[];
  meters: { id: string; label: string; value: number; max: number }[];
}

export function evaluateTrial(sc: Trial, p: Play): TrialResult {
  const ending = sc.endings.find((e) =>
    e.when.flags.every((f) => p.flags.includes(f))
    && e.when.not.every((f) => !p.flags.includes(f))
    && Object.entries(e.when.min).every(([k, v]) => (p.meters[k] ?? 0) >= v),
  ) ?? sc.endings[sc.endings.length - 1];
  const decisions: { label: string; note: string }[] = [];
  for (const key of p.choices) {
    const [iid, cid] = key.split('/') as [string, string];
    const c = interactionById(sc, iid)?.interaction.choices.find((x) => x.id === cid);
    if (c?.debrief) decisions.push({ label: c.label, note: c.debrief });
  }
  return {
    ending,
    decisions,
    meters: sc.meters.map((m) => ({ id: m.id, label: m.label, value: p.meters[m.id] ?? m.start, max: m.max })),
  };
}
