/**
 * Player progress through one case, and the pure actions that change it.
 * Every action takes the case spec and a state and returns a new state plus
 * the feedback to show — no I/O, no randomness, no clock except `now` passed in.
 */
import type { Certainty, CaseSpec, Condition, Difficulty, Evidence, ItemRef, Relation, RoleOption } from './schema.ts';
import { DIFFICULTIES } from './schema.ts';

export type LinkVerdict = 'accepted' | 'related' | 'misread' | 'unsupported' | 'premature' | 'note';

export interface WallCard { ref: ItemRef; x: number; y: number }
export interface WallLink { id: string; a: ItemRef; b: ItemRef; relation: Relation; verdict: LinkVerdict; feedback: string }
export interface WallZone { id: string; label: string; x: number; y: number; w: number; h: number; tone: number }

export interface Hypothesis {
  id: string;
  title: string;
  culprit?: string;
  method?: string;
  window?: string;
  confidence: 'low' | 'medium' | 'high';
  status: 'open' | 'rejected';
  supports: string[];
  contradicts: string[];
  tested: boolean;
}

export type ChronoTag = 'genuine' | 'corroborated' | 'falsified' | 'false-claim';

export interface ChronoState {
  /** Unknown-time event → the known events it sits between. */
  placements: Record<string, { after: string | null; before: string | null }>;
  tags: Record<string, ChronoTag>;
}

export interface ReportDraft {
  basis?:string; challenge?:string; alternative?:string;
  culprit?: string;
  culpritConfidence?: Certainty;
  culpritEvidence: string[];
  method?: string;
  methodConfidence?: Certainty;
  methodEvidence: string[];
  window?: string;
  windowEvidence: string[];
  technique?: string;
  techniqueConfidence?: Certainty;
  motive?: string;
  motiveConfidence?: Certainty;
  roles: Record<string, RoleOption>;
  contradictions: string[];
  uncertainties: string[];
  summary: string;
}

export interface Feedback {
  kind: 'discovery' | 'finding' | 'contradiction' | 'detail' | 'info' | 'warning' | 'lead';
  text: string;
  ref?: string;
}

export interface LogEntry { at: number; kind: Feedback['kind']; text: string; ref?: string }

export interface CaseProgress {
  proofVersion?:2;
  desk?:import('../../investigation/desk.ts').Desk;
  caseId: string;
  difficulty: Difficulty;
  startedAt: number;
  updatedAt: number;
  briefingRead: boolean;
  examined: string[];
  /** In order of discovery. */
  discovered: string[];
  /** Evidence the player has opened at least once (for "new" markers). */
  opened: string[];
  details: string[];
  topics: string[];
  requests: string[];
  comparisons: string[];
  routes: string[];
  /** Finding id → number of independent establishing steps. */
  findings: Record<string, string[]>;
  contradictions: string[];
  /** Non-contradictions the player marked (discrepancy / compatible), for feedback only. */
  noted: string[];
  wall: { cards: WallCard[]; links: WallLink[]; zones: WallZone[] };
  hypotheses: Hypothesis[];
  chrono: ChronoState;
  hintsUsed: string[];
  report: ReportDraft;
  submitted?: { at: number; score: number; grade: string; review?: import('./report.ts').Evaluation };
  log: LogEntry[];
}

export interface Step { state: CaseProgress; feedback: Feedback[] }

export const emptyReport = (): ReportDraft => ({
  culpritEvidence: [], methodEvidence: [], windowEvidence: [], roles: {}, contradictions: [], uncertainties: [], summary: '',
});

export function newProgress(spec: CaseSpec, difficulty: Difficulty, now: number): CaseProgress {
  const st: CaseProgress = {
    proofVersion:2,caseId: spec.id, difficulty, startedAt: now, updatedAt: now, briefingRead: false,
    examined: [], discovered: [], opened: [], details: [], topics: [], requests: [], comparisons: [], routes: [],
    findings: {}, contradictions: [], noted: [],
    wall: { cards: [], links: [], zones: [] }, hypotheses: [], chrono: { placements: {}, tags: {} },
    hintsUsed: [], report: emptyReport(), log: [],
  };
  const briefing = spec.evidence.filter((e) => e.via === 'briefing' && inDifficulty(e.minDifficulty, difficulty)).map((e) => e.id);
  return reveal(spec, st, briefing, now).state;
}

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

export const rank = (d: Difficulty) => DIFFICULTIES.indexOf(d);
export const inDifficulty = (min: Difficulty | undefined, d: Difficulty) => !min || rank(d) >= rank(min);

export function evidenceById(spec: CaseSpec, id: string): Evidence | undefined {
  return spec.evidence.find((e) => e.id === id);
}

export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export const samePair = (a: string, b: string, x: string, y: string) => (a === x && b === y) || (a === y && b === x);

export function isEstablished(st: CaseProgress, findingId: string): boolean {
  return (st.findings[findingId]?.length ?? 0) > 0;
}

export function met(st: CaseProgress, c: Condition): boolean {
  if ('evidence' in c) return st.discovered.includes(c.evidence);
  if ('detail' in c) return st.details.includes(c.detail);
  if ('finding' in c) return isEstablished(st, c.finding);
  if ('topic' in c) return st.topics.includes(c.topic);
  return st.examined.includes(c.object);
}

export const allMet = (st: CaseProgress, cs: Condition[]) => cs.every((c) => met(st, c));

/** Which wall refs exist for this player right now. */
export function refAvailable(spec: CaseSpec, st: CaseProgress, ref: ItemRef): boolean {
  const [k, id] = ref.split(':') as [string, string];
  if (k === 'e') return st.discovered.includes(id);
  if (k === 'p') return spec.people.some((p) => p.id === id && inDifficulty(p.minDifficulty, st.difficulty));
  if (k === 'l') return spec.locations.some((l) => l.id === id);
  return spec.canon.some((c) => c.id === id);
}

/* ------------------------------------------------------------------ */
/* Bookkeeping                                                         */
/* ------------------------------------------------------------------ */

const LOG_CAP = 60;

function withLog(st: CaseProgress, fb: Feedback[], now: number): CaseProgress {
  const keep = fb.filter((f) => f.kind !== 'info');
  if (!keep.length) return { ...st, updatedAt: now };
  const entries = keep.map((f) => ({ at: now, kind: f.kind, text: f.text, ref: f.ref }));
  return { ...st, updatedAt: now, log: [...entries.reverse(), ...st.log].slice(0, LOG_CAP) };
}

/** Adds a step towards a finding, then any findings derived from it. */
export function establish(spec: CaseSpec, st: CaseProgress, findingId: string, via: string): { state: CaseProgress; feedback: Feedback[] } {
  const f = spec.findings.find((x) => x.id === findingId);
  if (!f || !inDifficulty(f.minDifficulty, st.difficulty)) return { state: st, feedback: [] };
  const prev = st.findings[findingId] ?? [];
  if (prev.includes(via)) return { state: st, feedback: [] };
  const feedback: Feedback[] = [];
  let next: CaseProgress = { ...st, findings: { ...st.findings, [findingId]: [...prev, via] } };
  if (!prev.length) feedback.push({ kind: 'finding', text: f.statement, ref: f.id });
  else if (prev.length + 1 === f.support) feedback.push({ kind: 'finding', text: `Corroborated: ${f.statement}`, ref: f.id });
  // Derived findings: established once every parent is.
  for (const d of spec.findings) {
    if (!d.derivedFrom.length || isEstablished(next, d.id)) continue;
    if (d.derivedFrom.every((p) => isEstablished(next, p))) {
      const r = establish(spec, next, d.id, 'derived');
      next = r.state;
      feedback.push(...r.feedback);
    }
  }
  return { state: next, feedback };
}

/** Puts evidence into the case file (respecting difficulty). */
export function reveal(spec: CaseSpec, st: CaseProgress, ids: string[], now: number): Step {
  const feedback: Feedback[] = [];
  let discovered = st.discovered;
  for (const id of ids) {
    const e = evidenceById(spec, id);
    if (!e || discovered.includes(id) || !inDifficulty(e.minDifficulty, st.difficulty)) continue;
    discovered = [...discovered, id];
    if (e.via !== 'briefing') feedback.push({ kind: 'discovery', text: `Added to the case file: ${e.title}`, ref: e.id });
  }
  return { state: withLog({ ...st, discovered }, feedback, now), feedback };
}

/* ------------------------------------------------------------------ */
/* Investigation actions                                               */
/* ------------------------------------------------------------------ */

export function readBriefing(st: CaseProgress, now: number): CaseProgress {
  return st.briefingRead ? st : { ...st, briefingRead: true, updatedAt: now };
}

export function objectAvailable(spec: CaseSpec, st: CaseProgress, objectId: string): boolean {
  const o = spec.objects.find((x) => x.id === objectId);
  return !!o && inDifficulty(o.minDifficulty, st.difficulty) && allMet(st, o.requires);
}

export function examine(spec: CaseSpec, st: CaseProgress, objectId: string, now: number): Step {
  const o = spec.objects.find((x) => x.id === objectId);
  if (!o || !objectAvailable(spec, st, objectId)) return { state: st, feedback: [{ kind: 'info', text: 'Nothing to examine here yet.' }] };
  const base = st.examined.includes(o.id) ? st : { ...st, examined: [...st.examined, o.id] };
  const r = reveal(spec, base, o.reveals, now);
  return r.feedback.length ? r : { state: r.state, feedback: [{ kind: 'info', text: `${o.label}: nothing new.` }] };
}

export function markOpened(st: CaseProgress, evidenceId: string): CaseProgress {
  return st.opened.includes(evidenceId) ? st : { ...st, opened: [...st.opened, evidenceId] };
}

/** Details attached to evidence, including those added later by interviews. */
export function detailsOf(spec: CaseSpec, evidenceId: string) {
  return evidenceById(spec, evidenceId)?.details ?? [];
}

/** Details only an interview can add (a witness's answer annotating their statement). */
export function annotationKeys(spec: CaseSpec): Set<string> {
  return new Set(spec.witnesses.flatMap((w) => w.topics.flatMap((t) => t.addsDetail)));
}

function applyDetail(spec: CaseSpec, st: CaseProgress, evidenceId: string, detailId: string, now: number): Step {
  const key = `${evidenceId}/${detailId}`;
  const d = detailsOf(spec, evidenceId).find((x) => x.id === detailId);
  if (!d || st.details.includes(key)) return { state: st, feedback: [] };
  let next: CaseProgress = { ...st, details: [...st.details, key] };
  const feedback: Feedback[] = [{ kind: 'detail', text: d.reveals, ref: key }];
  if (d.establishes) {
    const r = establish(spec, next, d.establishes, d.basis ?? `detail:${key}`);
    next = r.state; feedback.push(...r.feedback);
  }
  const r = reveal(spec, next, d.unlocks, now);
  return { state: withLog(r.state, feedback, now), feedback: [...feedback, ...r.feedback] };
}

/** Close inspection of one marked part of a document or object. */
export function inspectDetail(spec: CaseSpec, st: CaseProgress, evidenceId: string, detailId: string, now: number): Step {
  const key = `${evidenceId}/${detailId}`;
  const d = detailsOf(spec, evidenceId).find((x) => x.id === detailId);
  if (!d || !st.discovered.includes(evidenceId)) return { state: st, feedback: [] };
  if (st.details.includes(key)) return { state: st, feedback: [{ kind: 'info', text: d.reveals }] };
  if (annotationKeys(spec).has(key)) return { state: st, feedback: [] };
  return applyDetail(spec, st, evidenceId, detailId, now);
}

export function requestAvailable(spec: CaseSpec, st: CaseProgress, requestId: string): boolean {
  const r = spec.requests.find((x) => x.id === requestId);
  return !!r && inDifficulty(r.minDifficulty, st.difficulty) && allMet(st, r.requires);
}

export function fileRequest(spec: CaseSpec, st: CaseProgress, requestId: string, now: number): Step {
  const r = spec.requests.find((x) => x.id === requestId);
  if (!r || !requestAvailable(spec, st, requestId)) return { state: st, feedback: [{ kind: 'warning', text: 'That request cannot be justified yet.' }] };
  const base = st.requests.includes(r.id) ? st : { ...st, requests: [...st.requests, r.id] };
  return reveal(spec, base, r.reveals, now);
}

export function topicAvailable(spec: CaseSpec, st: CaseProgress, witnessId: string, topicId: string): boolean {
  const w = spec.witnesses.find((x) => x.person === witnessId);
  const t = w?.topics.find((x) => x.id === topicId);
  if (!w || !t || !inDifficulty(t.minDifficulty, st.difficulty)) return false;
  if (t.present && !st.discovered.includes(t.present)) return false;
  return allMet(st, t.requires);
}

export function ask(spec: CaseSpec, st: CaseProgress, witnessId: string, topicId: string, now: number): Step {
  const w = spec.witnesses.find((x) => x.person === witnessId);
  const t = w?.topics.find((x) => x.id === topicId);
  if (!w || !t || !topicAvailable(spec, st, witnessId, topicId)) return { state: st, feedback: [] };
  const key = `${witnessId}/${topicId}`;
  let next: CaseProgress = st.topics.includes(key) ? st : { ...st, topics: [...st.topics, key] };
  const feedback: Feedback[] = [];
  for (const dk of t.addsDetail) {
    const [eid, did] = dk.split('/') as [string, string];
    const r = applyDetail(spec, next, eid, did, now);
    next = r.state; feedback.push(...r.feedback);
  }
  const r = reveal(spec, next, t.reveals, now);
  return { state: withLog(r.state, feedback, now), feedback: [...feedback, ...r.feedback] };
}

export function measureRoute(spec: CaseSpec, st: CaseProgress, from: string, to: string, now: number): Step & { minutes?: number; note?: string } {
  const r = spec.routes.find((x) => samePair(x.from, x.to, from, to));
  if (!r) return { state: st, feedback: [{ kind: 'info', text: 'No measured route between those places.' }] };
  const key = pairKey(from, to);
  const base = st.routes.includes(key) ? st : { ...st, routes: [...st.routes, key] };
  const out = reveal(spec, base, r.reveals, now);
  return { ...out, minutes: r.minutes, note: r.note };
}

export type CompareOutcome = 'match' | 'mismatch' | 'inconclusive' | 'related' | 'premature' | 'nothing' | 'suspicious';

/** Side-by-side examination at the analysis desk. */
export function compare(spec: CaseSpec, st: CaseProgress, a: string, b: string, now: number): Step & { outcome: CompareOutcome; text: string } {
  if (!st.discovered.includes(a) || !st.discovered.includes(b) || a === b) {
    return { state: st, feedback: [], outcome: 'nothing', text: 'Choose two different items from the case file.' };
  }
  const c = spec.comparisons.find((x) => samePair(x.a, x.b, a, b));
  if (c) {
    if (!allMet(st, c.requires)) {
      return { state: st, feedback: [], outcome: 'premature', text: 'Nothing jumps out side by side. Inspect each document closely first — the comparison needs specific details.' };
    }
    let next: CaseProgress = st.comparisons.includes(pairKey(a, b)) ? st : { ...st, comparisons: [...st.comparisons, pairKey(a, b)] };
    const feedback: Feedback[] = [];
    if (c.establishes) {
      const r = establish(spec, next, c.establishes, c.basis ?? `compare:${pairKey(a, b)}`);
      next = r.state; feedback.push(...r.feedback);
    }
    const r = reveal(spec, next, c.reveals, now);
    return { state: withLog(r.state, feedback, now), feedback: [...feedback, ...r.feedback], outcome: c.outcome, text: c.result };
  }
  const contra = spec.contradictions.find((x) => samePair(x.a, x.b, a, b) && x.kind === 'contradiction' && inDifficulty(x.minDifficulty, st.difficulty));
  if (contra && rank(st.difficulty) <= rank('chunin') && allMet(st, contra.requires)) {
    return { state: st, feedback: [], outcome: 'suspicious', text: 'Read side by side, these two do not sit easily together. If you can say why, mark it as a contradiction.' };
  }
  return { state: st, feedback: [], outcome: 'nothing', text: 'No meaningful relationship between these two stands out.' };
}

/* ------------------------------------------------------------------ */
/* Leads and hints                                                     */
/* ------------------------------------------------------------------ */

export interface Lead { kind: 'object' | 'request' | 'topic' | 'detail' | 'route'; id: string; label: string; place: string }

/** Open actions the player has not taken yet. Shown at Initiate; used by tests everywhere. */
export function openLeads(spec: CaseSpec, st: CaseProgress): Lead[] {
  const out: Lead[] = [];
  for (const o of spec.objects) if (!st.examined.includes(o.id) && objectAvailable(spec, st, o.id)) out.push({ kind: 'object', id: o.id, label: o.label, place: 'Scene' });
  for (const r of spec.requests) if (!st.requests.includes(r.id) && requestAvailable(spec, st, r.id)) out.push({ kind: 'request', id: r.id, label: r.label, place: 'Archives' });
  for (const w of spec.witnesses) {
    const name = spec.people.find((p) => p.id === w.person)?.name ?? w.person;
    for (const t of w.topics) {
      if (!st.topics.includes(`${w.person}/${t.id}`) && topicAvailable(spec, st, w.person, t.id)) {
        out.push({ kind: 'topic', id: `${w.person}/${t.id}`, label: `${name}: ${t.label}`, place: 'Interviews' });
      }
    }
  }
  const notes = annotationKeys(spec);
  for (const eid of st.discovered) {
    for (const d of detailsOf(spec, eid)) {
      const key = `${eid}/${d.id}`;
      if (!st.details.includes(key) && !notes.has(key) && (d.unlocks.length || d.establishes)) {
        out.push({ kind: 'detail', id: key, label: evidenceById(spec, eid)?.title ?? eid, place: 'Inspect closely' });
      }
    }
  }
  return out;
}

export function availableHint(spec: CaseSpec, st: CaseProgress) {
  return spec.hints.find((h) => !st.hintsUsed.includes(h.id) && !isEstablished(st, h.until) && allMet(st, h.requires));
}

export function takeHint(spec: CaseSpec, st: CaseProgress, budget: number, now: number): Step {
  if (st.hintsUsed.length >= budget) return { state: st, feedback: [{ kind: 'warning', text: 'No hints left at this difficulty.' }] };
  const h = availableHint(spec, st);
  if (!h) return { state: st, feedback: [{ kind: 'info', text: 'No hint fits where you are. Review what you already have.' }] };
  const fb: Feedback[] = [{ kind: 'lead', text: h.text }];
  return { state: withLog({ ...st, hintsUsed: [...st.hintsUsed, h.id] }, fb, now), feedback: fb };
}

export { withLog };
