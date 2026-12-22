/**
 * The deduction engine: evaluates connections, contradictions, findings and
 * hypotheses against the authored case. Feedback explains *why* — it never
 * just says right or wrong — and it never treats opportunity as guilt.
 */
import {
  AXES, CERTAINTY_LABEL, RELATION_LABEL, type Axis, type Bearing, type CaseSpec, type Certainty, type ItemRef, type Relation, type Reliability,
} from './schema.ts';
import {
  allMet, establish, evidenceById, inDifficulty, isEstablished, rank, refAvailable, samePair, withLog,
  type CaseProgress, type Feedback, type Hypothesis, type LinkVerdict, type Step, type WallLink,
} from './state.ts';

/* ------------------------------------------------------------------ */
/* Names                                                               */
/* ------------------------------------------------------------------ */

export function refName(spec: CaseSpec, ref: string): string {
  const [k, id] = ref.includes(':') ? (ref.split(':') as [string, string]) : ['e', ref];
  if (k === 'e') return evidenceById(spec, id)?.title ?? id;
  if (k === 'p') return spec.people.find((p) => p.id === id)?.name ?? id;
  if (k === 'l') return spec.locations.find((l) => l.id === id)?.name ?? id;
  return spec.canon.find((c) => c.id === id)?.title ?? id;
}

/* ------------------------------------------------------------------ */
/* Wall connections                                                    */
/* ------------------------------------------------------------------ */

export interface LinkResult { verdict: LinkVerdict; feedback: string; establishes?: string; basis?: string; contradiction?: string }

const terse = (st: CaseProgress) => rank(st.difficulty) >= rank('anbu');
const brief = (st: CaseProgress) => rank(st.difficulty) >= rank('jonin');

/** Judges what the player says a connection means. Pure. */
export function judgeLink(spec: CaseSpec, st: CaseProgress, a: ItemRef, b: ItemRef, relation: Relation): LinkResult {
  if (relation === 'verify') {
    return { verdict: 'note', feedback: 'Marked for follow-up. It counts as a question, not a conclusion.' };
  }
  // Contradictions between records are judged by the contradiction rules.
  if (relation === 'contradicts' && a.startsWith('e:') && b.startsWith('e:')) {
    const c = judgeContradiction(spec, st, a.slice(2), b.slice(2));
    if (c.verdict !== 'none') {
      const verdict: LinkVerdict = c.verdict === 'found' ? 'accepted' : c.verdict === 'premature' ? 'premature' : 'misread';
      return { verdict, feedback: c.feedback, contradiction: c.verdict === 'premature' ? undefined : c.id };
    }
  }
  const ds = spec.deductions.filter((d) => samePair(d.a, d.b, a, b) && inDifficulty(d.minDifficulty, st.difficulty));
  const exact = ds.find((d) => d.relation === relation);
  if (exact) {
    if (!allMet(st, exact.requires)) {
      return { verdict: 'premature', feedback: terse(st) ? 'Not established yet.' : 'There may be something here, but you have not established it yet. Look more closely at what links them.' };
    }
    return { verdict: 'accepted', feedback: exact.feedback, establishes: exact.establishes, basis: exact.basis };
  }
  const mis = spec.misreads.find((m) => samePair(m.a, m.b, a, b) && m.relation === relation);
  if (mis) return { verdict: 'misread', feedback: terse(st) ? 'Not supported.' : mis.feedback };
  if (ds.length) {
    const other = ds[0]!;
    if (terse(st)) return { verdict: 'related', feedback: 'Related — but not that way.' };
    const nudge = brief(st) ? '' : ` Consider whether it ${RELATION_LABEL[other.relation].toLowerCase()} instead.`;
    return { verdict: 'related', feedback: `These two are connected, but not as "${RELATION_LABEL[relation]}".${nudge}` };
  }
  return { verdict: 'unsupported', feedback: terse(st) ? 'Not established.' : 'Nothing in the case file establishes that relationship. It stays on the wall as your unverified note.' };
}

/** Places (or re-labels) a connection on the wall and applies what it establishes. */
export function connect(spec: CaseSpec, st: CaseProgress, a: ItemRef, b: ItemRef, relation: Relation, now: number): Step & { link?: WallLink } {
  if (a === b || !refAvailable(spec, st, a) || !refAvailable(spec, st, b)) return { state: st, feedback: [] };
  const r = judgeLink(spec, st, a, b, relation);
  const existing = st.wall.links.find((l) => samePair(l.a, l.b, a, b));
  const link: WallLink = { id: existing?.id ?? `k${now.toString(36)}${st.wall.links.length}`, a, b, relation, verdict: r.verdict, feedback: r.feedback };
  const links = existing ? st.wall.links.map((l) => (l.id === existing.id ? link : l)) : [...st.wall.links, link];
  let next: CaseProgress = { ...st, wall: { ...st.wall, links } };
  const feedback: Feedback[] = [{ kind: r.verdict === 'accepted' ? 'info' : r.verdict === 'note' ? 'info' : 'warning', text: r.feedback }];
  if (r.contradiction) {
    const c = applyContradiction(spec, next, r.contradiction, now);
    next = c.state; feedback.push(...c.feedback);
  }
  if (r.verdict === 'accepted' && r.establishes) {
    const e = establish(spec, next, r.establishes, r.basis ?? `link:${[link.a, link.b].sort().join('|')}`);
    next = e.state; feedback.push(...e.feedback);
  }
  return { state: withLog(next, feedback.filter((f) => f.kind === 'finding' || f.kind === 'contradiction'), now), feedback, link };
}

export function disconnect(st: CaseProgress, linkId: string): CaseProgress {
  // Findings stay established: the evidence did not stop saying what it says.
  return { ...st, wall: { ...st.wall, links: st.wall.links.filter((l) => l.id !== linkId) } };
}

/* ------------------------------------------------------------------ */
/* Contradictions                                                      */
/* ------------------------------------------------------------------ */

export interface ContradictionResult { verdict: 'found' | 'discrepancy' | 'compatible' | 'premature' | 'none'; feedback: string; id?: string }

export function judgeContradiction(spec: CaseSpec, st: CaseProgress, a: string, b: string): ContradictionResult {
  const c = spec.contradictions.find((x) => inDifficulty(x.minDifficulty, st.difficulty) && (samePair(x.a, x.b, a, b) || (x.events.length === 2 && samePair(x.events[0]!, x.events[1]!, a, b))));
  if (!c) return { verdict: 'none', feedback: terse(st) ? 'No contradiction established.' : 'As far as the evidence shows, these two records can both be accurate.' };
  if (!allMet(st, c.requires)) return { verdict: 'premature', id: c.id, feedback: terse(st) ? 'Not established yet.' : 'You suspect a conflict, but you have not yet pinned down the detail that proves it. Inspect both closely.' };
  if (c.kind === 'contradiction') return { verdict: 'found', id: c.id, feedback: c.explain };
  return { verdict: c.kind, id: c.id, feedback: c.explain };
}

function applyContradiction(spec: CaseSpec, st: CaseProgress, id: string, now: number): Step {
  const c = spec.contradictions.find((x) => x.id === id);
  if (!c) return { state: st, feedback: [] };
  if (c.kind !== 'contradiction') {
    return { state: st.noted.includes(id) ? st : { ...st, noted: [...st.noted, id] }, feedback: [] };
  }
  if (st.contradictions.includes(id)) return { state: st, feedback: [] };
  let next: CaseProgress = { ...st, contradictions: [...st.contradictions, id] };
  const feedback: Feedback[] = [{ kind: 'contradiction', text: c.explain, ref: c.id }];
  if (c.establishes) {
    const r = establish(spec, next, c.establishes, c.basis ?? `contradiction:${c.id}`);
    next = r.state; feedback.push(...r.feedback);
  }
  return { state: withLog(next, feedback, now), feedback };
}

/** "These cannot both be true" — from the analysis desk or the chronology. */
export function markContradiction(spec: CaseSpec, st: CaseProgress, a: string, b: string, now: number): Step & { result: ContradictionResult } {
  const result = judgeContradiction(spec, st, a, b);
  if (result.verdict === 'none' || result.verdict === 'premature' || !result.id) return { state: st, feedback: [{ kind: 'info', text: result.feedback }], result };
  const r = applyContradiction(spec, st, result.id, now);
  // Already established: nothing changes, but the answer is still "yes".
  if (result.verdict === 'found' && !r.feedback.length) return { ...r, feedback: [{ kind: 'contradiction', text: result.feedback, ref: result.id }], result };
  return { ...r, feedback: result.verdict === 'found' ? r.feedback : [{ kind: 'info', text: result.feedback }], result };
}

/* ------------------------------------------------------------------ */
/* Reliability                                                         */
/* ------------------------------------------------------------------ */

export interface ReliabilityView { level: Reliability; note: string; assessed: boolean; changed: boolean }

/** A record's reliability as the player currently knows it. */
export function reliabilityOf(spec: CaseSpec, st: CaseProgress, evidenceId: string): ReliabilityView {
  const e = evidenceById(spec, evidenceId);
  if (!e) return { level: 'unverified', note: '', assessed: false, changed: false };
  let level = e.reliability;
  let note = e.reliabilityNote;
  let changed = false;
  for (const cid of st.contradictions) {
    const c = spec.contradictions.find((x) => x.id === cid);
    for (const u of c?.updates ?? []) if (u.evidence === evidenceId) { level = u.to; note = u.note; changed = true; }
  }
  // At ANBU you assess records yourself: labels appear once the record has been tested.
  const touched = changed || st.wall.links.some((l) => l.verdict === 'accepted' && (l.a === `e:${evidenceId}` || l.b === `e:${evidenceId}`));
  const assessed = rank(st.difficulty) < rank('anbu') || touched;
  return { level, note, assessed, changed };
}

/* ------------------------------------------------------------------ */
/* Findings                                                            */
/* ------------------------------------------------------------------ */

export interface FindingView { id: string; statement: string; status: Certainty; label: string; support: number; needed: number; explain: string }

const weaker: Record<Certainty, Certainty> = { confirmed: 'strong', strong: 'plausible', plausible: 'unverified', unverified: 'unverified', contradicted: 'contradicted' };

export function findingsView(spec: CaseSpec, st: CaseProgress): FindingView[] {
  return spec.findings
    .filter((f) => isEstablished(st, f.id))
    .map((f) => {
      const n = st.findings[f.id]!.length;
      const status = n >= f.support ? f.status : weaker[f.status];
      const label = n >= f.support ? CERTAINTY_LABEL[status] : `${CERTAINTY_LABEL[status]} — needs corroboration (${n}/${f.support})`;
      return { id: f.id, statement: f.statement, status, label, support: n, needed: f.support, explain: f.explain };
    });
}

/* ------------------------------------------------------------------ */
/* Hypotheses                                                          */
/* ------------------------------------------------------------------ */

export type HypothesisStatus = 'contradicted' | 'strong' | 'plausible' | 'unsupported' | 'incomplete';

export interface HypothesisEvaluation {
  status: HypothesisStatus;
  message: string;
  conflicts: { evidence: string; note: string }[];
  supports: { evidence: string; note: string; axis: Axis[] }[];
  voided: { evidence: string; note: string }[];
  /** Axes nothing you hold supports. */
  gaps: Axis[];
  attachments: { evidence: string; side: 'supports' | 'contradicts'; ok: boolean; note: string }[];
  /** How much of this the player is allowed to see at their difficulty. */
  disclosure: 'full' | 'conflicts' | 'counts';
}

function matches(b: Bearing, h: Pick<Hypothesis, Axis>): boolean {
  return AXES.every((ax) => !b.when[ax] || b.when[ax] === h[ax]);
}

function bearingLive(st: CaseProgress, b: Bearing) {
  return st.discovered.includes(b.evidence) && (!b.needsDetail || st.details.includes(b.needsDetail));
}

export function evaluateHypothesis(spec: CaseSpec, st: CaseProgress, h: Hypothesis): HypothesisEvaluation {
  const disclosure = rank(st.difficulty) >= rank('anbu') ? 'counts' : rank(st.difficulty) >= rank('jonin') ? 'conflicts' : 'full';
  const missing = AXES.filter((ax) => !h[ax]);
  const live = spec.bearings.filter((b) => bearingLive(st, b) && matches(b, h));
  const voided = live.filter((b) => b.voidedBy && isEstablished(st, b.voidedBy));
  const active = live.filter((b) => !voided.includes(b));
  const conflicts = active.filter((b) => b.effect === 'contradicts').map((b) => ({ evidence: b.evidence, note: b.note }));
  const supportList = active.filter((b) => b.effect === 'supports').map((b) => ({ evidence: b.evidence, note: b.note, axis: AXES.filter((ax) => !!b.when[ax]) }));
  const covered = new Set(supportList.flatMap((s) => s.axis));
  const gaps = AXES.filter((ax) => h[ax] && !covered.has(ax));
  const culpritSupport = new Set(supportList.filter((s) => s.axis.includes('culprit')).map((s) => s.evidence)).size;

  const attachments = [
    ...h.supports.map((evidence) => ({ evidence, side: 'supports' as const })),
    ...h.contradicts.map((evidence) => ({ evidence, side: 'contradicts' as const })),
  ].map(({ evidence, side }) => {
    const mine = live.filter((b) => b.evidence === evidence);
    const isVoid = mine.length > 0 && mine.every((b) => voided.includes(b));
    const same = mine.find((b) => b.effect === side && !voided.includes(b));
    const opposite = mine.find((b) => b.effect !== side && !voided.includes(b));
    if (same) return { evidence, side, ok: true, note: same.note };
    if (opposite) return { evidence, side, ok: false, note: side === 'supports' ? 'This actually cuts against the hypothesis.' : 'This actually supports the hypothesis.' };
    if (isVoid) return { evidence, side, ok: false, note: 'This record has been undermined — it no longer carries weight here.' };
    return { evidence, side, ok: false, note: 'This does not bear on the hypothesis as stated.' };
  });

  let status: HypothesisStatus;
  let message: string;
  if (missing.length) {
    status = 'incomplete';
    message = `State the ${missing.join(', ')} before testing.`;
  } else if (conflicts.length) {
    status = 'contradicted';
    message = conflicts.length === 1 ? 'Evidence in your case file contradicts this explanation.' : `${conflicts.length} items in your case file contradict this explanation.`;
  } else if (culpritSupport >= 2 && gaps.length === 0) {
    status = 'strong';
    message = `Consistent with everything you hold, and supported on every point — ${culpritSupport} independent items bear on who.`;
  } else if (supportList.length) {
    status = 'plausible';
    const g = gaps.map((ax) => (ax === 'culprit' ? 'who did it' : ax === 'method' ? 'the method' : 'when')).join(' or ');
    message = gaps.length ? `Plausible, but nothing you hold establishes ${g}.` : 'Plausible and uncontradicted, but the case for who did it rests on a single item.';
  } else {
    status = 'unsupported';
    message = 'Nothing in your case file speaks for or against this yet.';
  }
  return { status, message, conflicts, supports: supportList, voided: voided.map((b) => ({ evidence: b.evidence, note: b.note })), gaps, attachments, disclosure };
}

export function saveHypothesis(st: CaseProgress, h: Hypothesis, now: number): CaseProgress {
  const old = st.hypotheses.find((x) => x.id === h.id);
  // A test covers the claim and attachments it was run on; changing either asks for a new one.
  const same = !old || (AXES.every((ax) => old[ax] === h[ax]) && (['supports', 'contradicts'] as const).every((k) => old[k].join() === h[k].join()));
  if (!same) h = { ...h, tested: false };
  return { ...st, updatedAt: now, hypotheses: old ? st.hypotheses.map((x) => (x.id === h.id ? h : x)) : [...st.hypotheses, h] };
}

export function deleteHypothesis(st: CaseProgress, id: string): CaseProgress {
  return { ...st, hypotheses: st.hypotheses.filter((h) => h.id !== id) };
}

/** Heading for the answer to "is this a contradiction?". A hunch that still needs proof is not a "no". */
export const contradictionTitle = (v: ContradictionResult['verdict']) =>
  v === 'found' ? 'Contradiction established' : v === 'premature' ? 'Look closer first' : 'Not a contradiction';
