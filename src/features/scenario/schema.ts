/**
 * SHINOBI scenarios — one small, authored format shared by the Investigation
 * Division and the Ninja Rank Challenges.
 *
 * A scenario is a handful of scenes. Each scene is a place with things in it
 * (interactions): something to examine, someone to talk to, a teammate's
 * ability, a path to follow. An interaction either has an immediate effect or
 * offers a few choices. Effects add discoveries (clues), set flags, move
 * meters, spend time, or change scene. That is the whole mechanic.
 *
 * Rules the format enforces (see integrity.ts and scenario.test.ts):
 * - Characters are canonical and referenced by their SHINOBI entity id; the
 *   scenario only says what they do here. Nothing here is canon: every
 *   scenario is a "SHINOBI Original Scenario" and lives outside the content
 *   pipeline (src/database), so it can never enter a timeline or profile.
 * - Difficulty never changes the facts. It changes how obvious a discovery
 *   is, what it costs, how much guidance teammates give, and what the final
 *   report must justify.
 */
import { z } from 'zod';

import { spoilerGate } from '../../database/schema.ts';

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'ids are lowercase slugs');

/** Investigation difficulty — chosen freely before a case starts, never earned. */
export const difficulty = z.enum(['genin', 'chunin', 'jonin', 'anbu']);
export const DIFFICULTIES = difficulty.options;

/** The rank a challenge is written for (Ninja Rank Challenges). */
export const rankTier = z.enum(['genin', 'chunin', 'jonin', 'anbu']);

export const storyPeriod = z.enum(['before-series', 'part-1', 'part-2', 'epilogue']);

/** Text that may be worded differently per difficulty (same facts, different explicitness). */
export const text = z.union([
  z.string(),
  z.object({ default: z.string(), genin: z.string().optional(), chunin: z.string().optional(), jonin: z.string().optional(), anbu: z.string().optional() }),
]);

/** Which difficulties an element exists at (inclusive). Absent = all. */
const band = z.object({ min: difficulty.optional(), max: difficulty.optional() });

/** Something that must hold for an element to be available. */
const leaf = z.union([
  z.object({ clue: id }),
  z.object({ flag: id }),
  z.object({ not: id }),
  z.object({ did: id }),
  z.object({ visited: id }),
]);
/** A single requirement, or `any` of several. */
export const condition = z.union([leaf, z.object({ any: z.array(leaf).min(1) })]);

const effect = {
  clues: z.array(id).default([]),
  flags: z.array(id).default([]),
  /** Meter changes (rank challenges). */
  meters: z.record(z.string(), z.number()).default({}),
  /** Scene to move to afterwards. */
  goto: id.optional(),
  /** Time spent (investigations with a clock). */
  cost: z.number().int().min(0).optional(),
};

export const choice = z.object({
  id,
  label: z.string(),
  /** What happens, told to the player. */
  text,
  requires: z.array(condition).default([]),
  band: band.optional(),
  /** Why this decision mattered — shown in the debrief when it was taken. */
  debrief: z.string().optional(),
  ...effect,
});

export const interactionKind = z.enum(['look', 'talk', 'ability', 'move', 'action']);

export const interaction = z.object({
  id,
  kind: interactionKind,
  /** Short name of the thing ("Broken axle", "Ask Kiba to track"). */
  label: z.string(),
  /** Button text in the panel ("Examine", "Talk", "Follow"). */
  verb: z.string(),
  kanji: z.string(),
  /** Position on the scene illustration (0–1). Absent: listed under the scene instead. */
  at: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
  /** The cast member who acts or is spoken to. */
  actor: id.optional(),
  /** One line shown before the player commits. */
  prompt: z.string().optional(),
  /** Narration the first time (or the setup line when there are choices). */
  text,
  /** Narration on a revisit. */
  again: z.string().optional(),
  choices: z.array(choice).default([]),
  /** With choices: true = one decision, then closed; false = each choice can be taken once. */
  exclusive: z.boolean().default(false),
  requires: z.array(condition).default([]),
  /** Hidden entirely until requirements are met (otherwise shown, locked, with `locked`). */
  hidden: z.boolean().default(true),
  locked: z.string().optional(),
  band: band.optional(),
  /** Genin highlights it as worth a look. */
  lead: z.boolean().default(false),
  ...effect,
});

export const scene = z.object({
  id,
  title: z.string(),
  /** Fictional place name inside a canonical region. */
  place: z.string(),
  /** Illustration preset (ui/SceneArt). */
  art: z.enum(['forest-road', 'river', 'forest-deep', 'camp', 'trailhead', 'bridge', 'far-bank', 'ford']),
  description: text,
  /** Cast present in this scene (portrait strip). */
  cast: z.array(id).default([]),
  interactions: z.array(interaction),
});

/** A canonical character taking part. Only the role in this scenario is written here. */
export const castMember = z.object({
  id,
  /** SHINOBI character entity id — the profile, portrait, rank and abilities come from there. */
  character: z.string(),
  role: z.string(),
  /** What they can contribute here, in one line. */
  contributes: z.string().optional(),
  teammate: z.boolean().default(false),
});

/** A person invented for the scenario. */
export const extra = z.object({ id, name: z.string(), role: z.string(), kanji: z.string() });

export const clueKind = z.enum(['physical', 'testimony', 'observation', 'record', 'ability']);

export const clue = z.object({
  id,
  title: z.string(),
  kind: clueKind,
  text: z.string(),
  /** Who or what it comes from (a person, a teammate's ability, an object). */
  source: z.string(),
  /** False: the account is wrong or overstated. Never shown before the result. */
  reliable: z.boolean().default(true),
  /** True: genuine, but points the wrong way. Explained in the result. */
  misleading: z.boolean().default(false),
  /** Explanation shown in the result when reliable=false or misleading=true. */
  note: z.string().optional(),
});

/** Open questions shown in the notebook; each closes when a condition holds. */
export const question = z.object({ id, text: z.string(), closedBy: z.array(condition).min(1), answer: z.string() });

/** Teammate guidance — offered at difficulties that allow it, in authored order. */
export const tip = z.object({ id, actor: id, text: z.string(), requires: z.array(condition).default([]), until: z.array(condition).min(1) });

export const option = z.object({ id, label: z.string(), detail: z.string().optional() });

/** Investigation conclusion: what happened, what proves it, what misled, what to do. */
export const report = z.object({
  theory: z.object({
    prompt: z.string(),
    options: z.array(option.extend({ verdict: z.enum(['correct', 'partial', 'wrong']), explain: z.string() })).min(2),
  }),
  /** Clues that genuinely establish the correct theory. */
  keyEvidence: z.array(id).min(1),
  recommendation: z.object({
    prompt: z.string(),
    options: z.array(option.extend({ verdict: z.enum(['correct', 'partial', 'wrong']), explain: z.string(), epilogue: z.string() })).min(2),
    /** Clues that justify the correct recommendation. */
    basis: z.array(id).min(1),
  }),
});

export const difficultyRules = z.object({
  /** Time units (investigations). */
  clock: z.number().int().positive(),
  /** Teammate tips allowed. -1 = unlimited. */
  tips: z.number().int().min(-1),
  /** Genin: worthwhile interactions glow. */
  highlight: z.boolean(),
  /** Supporting discoveries the report must cite. */
  supports: z.number().int().min(0),
  /** Must say what misled the investigation. */
  misled: z.boolean(),
  /** May reconsider a wrong conclusion once before it is final. */
  retry: z.boolean(),
});

export const meter = z.object({ id, label: z.string(), start: z.number().int(), max: z.number().int().positive() });

export const ending = z.object({
  id,
  title: z.string(),
  grade: z.enum(['exemplary', 'success', 'partial', 'costly']),
  /** All must hold; meters compared with >=. First match wins. */
  when: z.object({ flags: z.array(id).default([]), not: z.array(id).default([]), min: z.record(z.string(), z.number()).default({}) }),
  text: z.string(),
});

export const scenarioBase = {
  id,
  code: z.string(),
  title: z.string(),
  kanji: z.string(),
  premise: z.string(),
  /** General location, e.g. "Forest east of Konoha, Land of Fire". */
  location: z.string(),
  /** Canonical period the scenario is set in — character ranks and abilities are read for this period. */
  period: storyPeriod,
  /** When in that period, in plain words. */
  when: z.string(),
  minutes: z.string(),
  /** Spoiler threshold: the latest canon point the scenario relies on. */
  gate: spoilerGate,
  cast: z.array(castMember),
  extras: z.array(extra).default([]),
  briefing: z.object({ from: z.string(), situation: z.array(z.string()).min(1), objective: z.string(), why: z.string() }),
  start: id,
  scenes: z.array(scene).min(1),
  clues: z.array(clue).default([]),
  questions: z.array(question).default([]),
  tips: z.array(tip).default([]),
  /** What really happened, told in the result. */
  truth: z.array(z.string()).min(1),
};

export const investigationSchema = z.object({
  ...scenarioBase,
  kind: z.literal('investigation'),
  clock: z.object({ label: z.string(), unit: z.string(), out: z.string() }),
  rules: z.object({ genin: difficultyRules, chunin: difficultyRules, jonin: difficultyRules, anbu: difficultyRules }),
  report,
  /** Optional discoveries worth celebrating ("unexpected discovery"). */
  bonuses: z.array(z.object({ when: condition, text: z.string() })).default([]),
});

export const trialSchema = z.object({
  ...scenarioBase,
  kind: z.literal('trial'),
  rank: rankTier,
  /** What the challenge tests, in a few words each. */
  tests: z.array(z.string()).min(1),
  meters: z.array(meter).min(1),
  /** Flag that ends the challenge. */
  finish: id,
  endings: z.array(ending).min(1),
});

export const scenarioSchema = z.discriminatedUnion('kind', [investigationSchema, trialSchema]);

export type Difficulty = z.infer<typeof difficulty>;
export type RankTier = z.infer<typeof rankTier>;
export type Text = z.infer<typeof text>;
export type Condition = z.output<typeof condition>;
export type Choice = z.output<typeof choice>;
export type Interaction = z.output<typeof interaction>;
export type InteractionKind = z.infer<typeof interactionKind>;
export type Scene = z.output<typeof scene>;
export type CastMember = z.output<typeof castMember>;
export type Extra = z.output<typeof extra>;
export type Clue = z.output<typeof clue>;
export type ClueKind = z.infer<typeof clueKind>;
export type Question = z.output<typeof question>;
export type Tip = z.output<typeof tip>;
export type DifficultyRules = z.output<typeof difficultyRules>;
export type Investigation = z.output<typeof investigationSchema>;
export type Trial = z.output<typeof trialSchema>;
export type Scenario = z.output<typeof scenarioSchema>;
export type InvestigationInput = z.input<typeof investigationSchema>;
export type TrialInput = z.input<typeof trialSchema>;

export const DIFFICULTY_META: Record<Difficulty, { label: string; kanji: string; level: string; blurb: string; challenge: string; guidance: string; reasoning: string }> = {
  genin: {
    label: 'Genin', kanji: '下', level: 'Beginner',
    blurb: 'A gentle start. Worthwhile places are highlighted and your team offers advice.',
    challenge: 'Clear clues, plenty of time.',
    guidance: 'Highlights and unlimited teammate advice.',
    reasoning: 'Say what happened and what to do next. One chance to reconsider.',
  },
  chunin: {
    label: 'Chūnin', kanji: '中', level: 'Intermediate',
    blurb: 'You decide where to look. Some information is ambiguous.',
    challenge: 'Less time, no highlights.',
    guidance: 'Two pieces of teammate advice.',
    reasoning: 'Back your conclusion with one discovery.',
  },
  jonin: {
    label: 'Jōnin', kanji: '上', level: 'Advanced',
    blurb: 'Incomplete evidence and accounts that conflict. Read carefully.',
    challenge: 'Key details only show up when you look closely, and each costs time.',
    guidance: 'Your team acts when asked, but leaves the thinking to you.',
    reasoning: 'Two supporting discoveries, and name what misled the investigation.',
  },
  anbu: {
    label: 'ANBU', kanji: '暗', level: 'Expert',
    blurb: 'Subtle evidence, unreliable testimony, little time. Every decision counts.',
    challenge: 'The tightest clock; easily missed details.',
    guidance: 'None. Your team follows your orders.',
    reasoning: 'Two supporting discoveries, what misled you, and the right call. No second chance.',
  },
};

export const RANK_META: Record<RankTier, { label: string; kanji: string; focus: string }> = {
  genin: { label: 'Genin', kanji: '下忍', focus: 'Observation, teamwork and sound basic decisions.' },
  chunin: { label: 'Chūnin', kanji: '中忍', focus: 'Leading a squad and weighing risks under pressure.' },
  jonin: { label: 'Jōnin', kanji: '上忍', focus: 'Managing a mission with competing objectives.' },
  anbu: { label: 'ANBU', kanji: '暗部', focus: 'Intelligence, discretion and decisions with lasting consequences.' },
};

export function defineInvestigation(input: InvestigationInput): Investigation {
  return investigationSchema.parse(input);
}

export function defineTrial(input: TrialInput): Trial {
  return trialSchema.parse(input);
}

export const MOBILE_DIFFICULTY_META: typeof DIFFICULTY_META = {
  genin: { ...DIFFICULTY_META.genin, reasoning: 'Cite a discovery and recommend a response. One retry.' },
  chunin: { ...DIFFICULTY_META.chunin, reasoning: 'Prove direction and purpose separately.' },
  jonin: { ...DIFFICULTY_META.jonin, reasoning: 'Prove direction and purpose. Rebut a misleading inference with another clue.' },
  anbu: { ...DIFFICULTY_META.anbu, reasoning: 'Record a prediction before following a lead. Use a third source to test it, rebut a rival account and qualify your conclusion.' },
};
