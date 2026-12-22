/**
 * The scenario engine: a player's progress through one scenario and the pure
 * actions that change it. No React, no I/O, no randomness — the clock is
 * passed in — so every path can be tested and solved (integrity.ts).
 */
import type { Choice, Clue, Condition, Difficulty, DifficultyRules, Interaction, Investigation, Scenario, Scene, Text, Trial } from './schema.ts';
import { DIFFICULTIES } from './schema.ts';

export type Phase = 'briefing' | 'explore' | 'report' | 'done';

/** What the player just did and what came of it. */
export interface Narration {
  title: string;
  text: string;
  /** Clues added by this step. */
  clues: string[];
  tone: 'scene' | 'result' | 'tip' | 'warning';
  /** Meter changes, for the challenge HUD. */
  meters?: Record<string, number>;
}

export interface ReportDraft { rebuttal?:string; reason?:string; limit?:string;  theory?: string; supports: string[]; misled?: string; recommendation?: string }

export interface Play {
  proofVersion?:2;
  desk?:import('../investigation/desk.ts').Desk;
  scenarioId: string;
  kind: Scenario['kind'];
  /** Investigations only — chosen before starting, never changed during the case. */
  difficulty?: Difficulty;
  phase: Phase;
  scene: string;
  visited: string[];
  /** Interactions used. */
  done: string[];
  /** Choices taken, as `interactionId/choiceId`, in order. */
  choices: string[];
  /** Discoveries in the order found. */
  clues: string[];
  flags: string[];
  meters: Record<string, number>;
  spent: number;
  tipsUsed: string[];
  /** Interaction whose choices are on screen. */
  pending?: string;
  last?: Narration;
  draft: ReportDraft;
  /** Reports filed (Genin may reconsider once). */
  attempts: number;
  startedAt: number;
  updatedAt: number;
}

export interface Step { play: Play; narration?: Narration }

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

const rank = (d: Difficulty) => DIFFICULTIES.indexOf(d);

/** Difficulty used for difficulty-dependent content (rank challenges have none: treated as Chūnin wording, all elements). */
export const levelOf = (p: Pick<Play, 'difficulty'>): Difficulty | undefined => p.difficulty;

export function inBand(band: { min?: Difficulty; max?: Difficulty } | undefined, d: Difficulty | undefined): boolean {
  if (!band || !d) return true;
  if (band.min && rank(d) < rank(band.min)) return false;
  if (band.max && rank(d) > rank(band.max)) return false;
  return true;
}

export function say(t: Text, d: Difficulty | undefined): string {
  if (typeof t === 'string') return t;
  return (d && t[d]) || t.default;
}

export function sceneById(sc: Scenario, id: string): Scene | undefined {
  return sc.scenes.find((s) => s.id === id);
}

export function interactionById(sc: Scenario, id: string): { scene: Scene; interaction: Interaction } | undefined {
  for (const scene of sc.scenes) {
    const interaction = scene.interactions.find((i) => i.id === id);
    if (interaction) return { scene, interaction };
  }
  return undefined;
}

export const clueById = (sc: Scenario, id: string): Clue | undefined => sc.clues.find((c) => c.id === id);

export function rulesOf(sc: Investigation, p: Pick<Play, 'difficulty'|'proofVersion'>): DifficultyRules {
  const r=sc.rules[p.difficulty ?? 'genin'];
  if(p.proofVersion!==2&&r.supports>0&&(!p.difficulty||p.difficulty==='genin'||p.difficulty==='chunin'))return {...r,supports:r.supports-1};
  return r;
}

export function met(p: Play, c: Condition): boolean {
  if ('clue' in c) return p.clues.includes(c.clue);
  if ('flag' in c) return p.flags.includes(c.flag);
  if ('not' in c) return !p.flags.includes(c.not);
  if ('did' in c) return p.done.includes(c.did);
  if ('visited' in c) return p.visited.includes(c.visited);
  return c.any.some((x) => met(p, x));
}

export const allMet = (p: Play, cs: Condition[]) => cs.every((c) => met(p, c));

/* ------------------------------------------------------------------ */
/* Time                                                                */
/* ------------------------------------------------------------------ */

export function clockOf(sc: Scenario, p: Play): number | undefined {
  return sc.kind === 'investigation' ? rulesOf(sc, p).clock : undefined;
}

export function timeLeft(sc: Scenario, p: Play): number | undefined {
  const c = clockOf(sc, p);
  return c === undefined ? undefined : Math.max(0, c - p.spent);
}

/** Time an effect costs: investigations default to one unit, challenges have no clock. */
export function costOf(sc: Scenario, e: { cost?: number }): number {
  if (sc.kind !== 'investigation') return 0;
  return e.cost ?? 1;
}

/* ------------------------------------------------------------------ */
/* Availability                                                        */
/* ------------------------------------------------------------------ */

export const choicesTaken = (p: Play, i: Interaction) => i.choices.filter((c) => p.choices.includes(`${i.id}/${c.id}`));

export function choiceAvailable(p: Play, i: Interaction, c: Choice): boolean {
  return inBand(c.band, p.difficulty) && allMet(p, c.requires) && !p.choices.includes(`${i.id}/${c.id}`);
}

/** A path to another scene stays open: walking it again takes its time again. */
const leadsAway = (p: Play, i: Interaction) => i.kind === 'move' && !!i.goto && i.goto !== p.scene;

/** Everything the interaction could still offer has been taken. */
export function exhausted(p: Play, i: Interaction): boolean {
  if (!p.done.includes(i.id)) return false;
  if (!i.choices.length) return !leadsAway(p, i);
  if (i.exclusive) return choicesTaken(p, i).length > 0;
  return !i.choices.some((c) => choiceAvailable(p, i, c));
}

export function available(p: Play, i: Interaction): boolean {
  return inBand(i.band, p.difficulty) && allMet(p, i.requires);
}

/** Shown in the scene: available, or deliberately shown locked. */
export function visible(p: Play, i: Interaction): boolean {
  return inBand(i.band, p.difficulty) && (available(p, i) || !i.hidden);
}

export function interactionsHere(sc: Scenario, p: Play): Interaction[] {
  return sceneById(sc, p.scene)?.interactions.filter((i) => visible(p, i)) ?? [];
}

/** Genin highlight: worthwhile and not yet used up. */
export function isLead(sc: Scenario, p: Play, i: Interaction): boolean {
  if (sc.kind !== 'investigation' || !rulesOf(sc, p).highlight) return false;
  return i.lead && available(p, i) && !exhausted(p, i);
}

/* ------------------------------------------------------------------ */
/* Lifecycle                                                           */
/* ------------------------------------------------------------------ */

export function newPlay(sc: Scenario, difficulty: Difficulty | undefined, now: number): Play {
  return {
    proofVersion:2,scenarioId: sc.id, kind: sc.kind, difficulty: sc.kind === 'investigation' ? difficulty ?? 'genin' : undefined,
    phase: 'briefing', scene: sc.start, visited: [], done: [], choices: [], clues: [], flags: [],
    meters: sc.kind === 'trial' ? Object.fromEntries(sc.meters.map((m) => [m.id, m.start])) : {},
    spent: 0, tipsUsed: [], draft: { supports: [] }, attempts: 0, startedAt: now, updatedAt: now,
  };
}

function arrival(sc: Scenario, p: Play, sceneId: string): Narration {
  const s = sceneById(sc, sceneId);
  return { title: s?.title ?? '', text: s ? say(s.description, p.difficulty) : '', clues: [], tone: 'scene' };
}

/** Leaves the briefing and enters the first scene. */
export function begin(sc: Scenario, p: Play, now: number): Play {
  if (p.phase !== 'briefing') return p;
  return { ...p, phase: 'explore', visited: [p.scene], last: arrival(sc, p, p.scene), updatedAt: now };
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

interface Effect { clues: string[]; flags: string[]; meters: Record<string, number>; goto?: string; cost?: number }

function apply(sc: Scenario, p: Play, e: Effect, title: string, body: string, now: number): Step {
  const fresh = e.clues.filter((c) => !p.clues.includes(c));
  const meters = { ...p.meters };
  const delta: Record<string, number> = {};
  if (sc.kind === 'trial') {
    for (const [k, v] of Object.entries(e.meters)) {
      const m = sc.meters.find((x) => x.id === k);
      if (!m) continue;
      const before = meters[k] ?? m.start;
      meters[k] = Math.max(0, Math.min(m.max, before + v));
      if (meters[k] !== before) delta[k] = meters[k] - before;
    }
  }
  let next: Play = {
    ...p,
    clues: [...p.clues, ...fresh],
    flags: [...p.flags, ...e.flags.filter((f) => !p.flags.includes(f))],
    meters,
    spent: p.spent + costOf(sc, e),
    pending: undefined,
    updatedAt: now,
  };
  let text = body;
  if (e.goto && e.goto !== p.scene) {
    next = { ...next, scene: e.goto, visited: next.visited.includes(e.goto) ? next.visited : [...next.visited, e.goto] };
    const a = arrival(sc, next, e.goto);
    text = body ? `${body}\n\n${a.text}` : a.text;
    title = a.title;
  }
  const narration: Narration = { title, text, clues: fresh, tone: 'result', meters: Object.keys(delta).length ? delta : undefined };
  next = { ...next, last: narration };
  if (sc.kind === 'trial' && next.flags.includes(sc.finish)) next = { ...next, phase: 'done' };
  return { play: next, narration };
}

function warn(p: Play, title: string, text: string): Step {
  const narration: Narration = { title, text, clues: [], tone: 'warning' };
  return { play: { ...p, last: narration }, narration };
}

/** Uses an interaction: shows its choices, or applies its effect. */
export function interact(sc: Scenario, p: Play, interactionId: string, now: number): Step {
  if (p.phase !== 'explore') return { play: p };
  const found = interactionById(sc, interactionId);
  if (!found || found.scene.id !== p.scene) return { play: p };
  const i = found.interaction;
  if (!available(p, i)) return warn(p, i.label, i.locked ?? 'Not yet.');
  const d = p.difficulty;

  if (i.choices.length) {
    if (exhausted(p, i)) return { play: { ...p, pending: undefined, last: { title: i.label, text: i.again ?? say(i.text, d), clues: [], tone: 'result' } } };
    const open = i.choices.some((c) => choiceAvailable(p, i, c));
    if (!open) return warn(p, i.label, i.locked ?? 'Nothing more to decide here yet.');
    const done = p.done.includes(i.id) ? p.done : [...p.done, i.id];
    return { play: { ...p, done, pending: i.id, last: { title: i.label, text: say(i.text, d), clues: [], tone: 'result' }, updatedAt: now } };
  }

  const again = p.done.includes(i.id);
  if (again && !leadsAway(p, i)) {
    return { play: { ...p, pending: undefined, last: { title: i.label, text: i.again ?? say(i.text, d), clues: [], tone: 'result' } } };
  }
  const left = timeLeft(sc, p);
  if (left !== undefined && costOf(sc, i) > left) return warn(p, i.label, outOfTime(sc));
  if (again) return apply(sc, p, { clues: [], flags: [], meters: {}, goto: i.goto, cost: i.cost }, i.label, i.again ?? say(i.text, d), now);
  const marked = { ...p, done: [...p.done, i.id] };
  return apply(sc, marked, i, i.label, say(i.text, d), now);
}

/** Takes one of the choices on screen. */
export function choose(sc: Scenario, p: Play, interactionId: string, choiceId: string, now: number): Step {
  if (p.phase !== 'explore') return { play: p };
  const found = interactionById(sc, interactionId);
  if (!found || found.scene.id !== p.scene) return { play: p };
  const i = found.interaction;
  const c = i.choices.find((x) => x.id === choiceId);
  if (!c || !available(p, i) || !choiceAvailable(p, i, c)) return { play: p };
  if (i.exclusive && choicesTaken(p, i).length) return { play: p };
  const left = timeLeft(sc, p);
  if (left !== undefined && costOf(sc, c) > left) return warn(p, c.label, outOfTime(sc));
  const marked: Play = {
    ...p,
    done: p.done.includes(i.id) ? p.done : [...p.done, i.id],
    choices: [...p.choices, `${i.id}/${c.id}`],
  };
  return apply(sc, marked, c, c.label, say(c.text, p.difficulty), now);
}

export function closeChoices(p: Play): Play {
  return p.pending ? { ...p, pending: undefined } : p;
}

function outOfTime(sc: Scenario): string {
  return sc.kind === 'investigation' ? sc.clock.out : 'There is no time left for that.';
}

/* ------------------------------------------------------------------ */
/* Guidance                                                            */
/* ------------------------------------------------------------------ */

export function tipsLeft(sc: Scenario, p: Play): number {
  if (sc.kind !== 'investigation') return 0;
  const budget = rulesOf(sc, p).tips;
  return budget < 0 ? Infinity : Math.max(0, budget - p.tipsUsed.length);
}

export function nextTip(sc: Scenario, p: Play) {
  if (sc.kind !== 'investigation') return undefined;
  // Repeating a tip already given costs nothing; it stays until its question is answered.
  return sc.tips.find((t) => allMet(p, t.requires) && !allMet(p, t.until));
}

/** Asks the team for a steer. Free in time; limited by difficulty. */
export function askTip(sc: Scenario, p: Play, now: number): Step {
  const t = nextTip(sc, p);
  if (!t) return warn(p, 'Your team', 'Nobody has a better idea than what you are already doing. Trust your notes.');
  const name = castName(sc, t.actor);
  if (p.tipsUsed.includes(t.id)) return { play: { ...p, last: { title: name, text: t.text, clues: [], tone: 'tip' } } };
  if (tipsLeft(sc, p) <= 0) return warn(p, 'Your team', 'Your team is waiting for your call.');
  const narration: Narration = { title: name, text: t.text, clues: [], tone: 'tip' };
  return { play: { ...p, tipsUsed: [...p.tipsUsed, t.id], last: narration, updatedAt: now }, narration };
}

export function castName(sc: Scenario, castId: string): string {
  const x = sc.extras.find((e) => e.id === castId);
  if (x) return x.name;
  return sc.cast.find((c) => c.id === castId)?.role ?? castId;
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

export function openReport(p: Play, now: number): Play {
  if (p.phase !== 'explore' || p.kind !== 'investigation') return p;
  return { ...p, phase: 'report', pending: undefined, updatedAt: now };
}

export function backToScene(p: Play, now: number): Play {
  return p.phase === 'report' ? { ...p, phase: 'explore', updatedAt: now } : p;
}

export function editDraft(p: Play, patch: Partial<ReportDraft>, now: number): Play {
  return { ...p, draft: { ...p.draft, ...patch }, updatedAt: now };
}

/** Questions in the notebook, open or answered. */
export function questions(sc: Scenario, p: Play) {
  return sc.questions.map((q) => ({ ...q, closed: q.closedBy.some((c) => met(p, c)) }));
}

export type { Trial };
