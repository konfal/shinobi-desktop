/**
 * Intelligence Division — case format.
 *
 * A case is authored data, validated at load. Everything the player can
 * learn, every deduction the engine accepts and the intended solution live
 * here, so the engine stays deterministic and testable and the UI never
 * hard-codes a mystery.
 *
 * Three content layers are kept apart everywhere:
 * - `canon`     established in the Naruto source material (cited, spoiler-gated);
 * - `fiction`   invented for this case (people, incidents, records);
 * - `inference` conclusions drawn from canon and case evidence.
 */
import { z } from 'zod';

import { entityRef, spoilerGate } from '../../../database/schema.ts';

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'ids are lowercase slugs');

export const contentLayer = z.enum(['canon', 'fiction', 'inference']);
export const difficulty = z.enum(['initiate', 'chunin', 'jonin', 'anbu']);
export const DIFFICULTIES = difficulty.options;

/** How far a piece of evidence can be trusted as a record (not whether its claims are true). */
export const reliability = z.enum(['verified', 'partial', 'unverified', 'contradicted', 'inconclusive']);
export const evidenceCategory = z.enum(['physical', 'documentary', 'testimonial', 'environmental', 'technical']);
/** How the inspector renders it. */
export const evidenceForm = z.enum(['document', 'object', 'statement', 'measurement', 'intercept', 'analysis']);
/** Status of a conclusion. */
export const certainty = z.enum(['confirmed', 'strong', 'plausible', 'unverified', 'contradicted']);
/** What the player says a connection on the wall means. */
export const relation = z.enum(['supports', 'contradicts', 'chronology', 'identifies', 'opportunity', 'location', 'method', 'verify']);

/**
 * Something the player must already have for an item to become available.
 * `detail` is `evidenceId/detailId`, `topic` is `witnessId/topicId`.
 */
export const condition = z.union([
  z.object({ evidence: id }),
  z.object({ detail: z.string() }),
  z.object({ finding: id }),
  z.object({ topic: z.string() }),
  z.object({ object: id }),
]);

/** A wall card reference: e:evidence, p:person, l:location, c:canon note. */
export const itemRef = z.string().regex(/^[epcl]:[a-z0-9-]+$/);

const gated = { gate: spoilerGate.optional() };
const requirements = { requires: z.array(condition).default([]) };
const minDifficulty = { minDifficulty: difficulty.optional() };

export const person = z.object({
  id,
  name: z.string(),
  role: z.string(),
  layer: contentLayer,
  kanji: z.string(),
  summary: z.string(),
  dossier: z.array(z.string()).default([]),
  /** Link to the canonical record when the person is a canon character. */
  canonRef: entityRef.optional(),
  /** Person of interest — appears in the report's role assessment. */
  ofInterest: z.boolean().default(false),
  ...gated,
  ...minDifficulty,
});

export const location = z.object({
  id,
  name: z.string(),
  layer: contentLayer,
  description: z.string(),
  /** Position on the scenario district sketch (0–1). Fictional unless `atlasPlace` is set. */
  sketch: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
  /** A canonical place to show on the World Atlas (archive / atlas id). */
  atlasPlace: z.string().optional(),
  canonRef: entityRef.optional(),
  /** Honest note about what is approximate. */
  approx: z.string().optional(),
});

/** A tappable region of a document line or an object face. */
export const detail = z.object({
  id,
  label: z.string(),
  /** What the player learns when they inspect it. */
  reveals: z.string(),
  unlocks: z.array(id).default([]),
  establishes: id.optional(),
  /** Independent line of evidence it rests on (two steps on one basis count once). */
  basis: z.string().optional(),
});

export const docLine = z.object({
  text: z.string(),
  /** Handwriting key — rendering only, never shown as a label. */
  hand: z.string().optional(),
  margin: z.string().optional(),
  detail: id.optional(),
});

export const objectFace = z.object({
  id,
  label: z.string(),
  description: z.string(),
  /** Glyph drawn on the face (rendering). */
  motif: z.enum(['case-front', 'case-side', 'case-open', 'scroll', 'seal-fragment', 'hatch', 'pad', 'prints']),
  details: z.array(id).default([]),
});

export const evidence = z.object({
  id,
  title: z.string(),
  category: evidenceCategory,
  form: evidenceForm,
  layer: contentLayer,
  /** Who produced the record — the source of a claim is not its truth. */
  source: z.string(),
  summary: z.string(),
  lines: z.array(docLine).default([]),
  faces: z.array(objectFace).default([]),
  details: z.array(detail).default([]),
  reliability,
  reliabilityNote: z.string(),
  /** Shown in the resolution when the evidence pointed the wrong way. */
  misleading: z.string().optional(),
  /** Essential to the intended reconstruction (integrity tests prove reachability). */
  essential: z.boolean().default(false),
  mentions: z.array(itemRef).default([]),
  /** Where it comes from in the game. */
  via: z.enum(['briefing', 'scene', 'archive', 'interview', 'analysis', 'map', 'intercept']),
  ...requirements,
  ...gated,
  ...minDifficulty,
});

export const sceneObject = z.object({
  id,
  location: id,
  label: z.string(),
  kanji: z.string(),
  prompt: z.string(),
  description: z.string(),
  /** Position on the floor plan (0–1). */
  at: z.object({ x: z.number(), y: z.number() }),
  reveals: z.array(id),
  ...requirements,
  ...minDifficulty,
});

export const room = z.object({
  id: id,
  label: z.string(),
  rect: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
});

export const archiveRequest = z.object({
  id,
  label: z.string(),
  office: z.string(),
  description: z.string(),
  reveals: z.array(id),
  ...requirements,
  ...minDifficulty,
});

export const topic = z.object({
  id,
  label: z.string(),
  kind: z.enum(['time', 'location', 'clarify', 'present']),
  /** For `present`: the evidence shown to the witness. */
  present: id.optional(),
  answer: z.array(z.string()),
  reveals: z.array(id).default([]),
  /** Adds an inspectable note to existing evidence: `evidenceId/detailId`. */
  addsDetail: z.array(z.string()).default([]),
  ...requirements,
  ...minDifficulty,
});

export const witness = z.object({
  person: id,
  statement: id,
  setting: z.string(),
  topics: z.array(topic),
});

export const comparison = z.object({
  a: id,
  b: id,
  result: z.string(),
  outcome: z.enum(['match', 'mismatch', 'inconclusive', 'related']),
  reveals: z.array(id).default([]),
  establishes: id.optional(),
  basis: z.string().optional(),
  ...requirements,
});

export const route = z.object({
  from: id,
  to: id,
  minutes: z.number().positive(),
  note: z.string(),
  reveals: z.array(id).default([]),
});

export const chronoEvent = z.object({
  id,
  label: z.string(),
  /** Minutes after midnight of the incident day; > 1440 is the next day. Unknown-time events omit it. */
  at: z.number().optional(),
  /** For claims covering a span. */
  until: z.number().optional(),
  /** Hidden: when an unknown-time event really happened (used only to grade placement). */
  trueAt: z.number().optional(),
  sources: z.array(id),
  /** What the player should conclude about this entry. */
  truth: z.enum(['genuine', 'corroborated', 'falsified', 'false-claim', 'unknown-time']),
  explain: z.string(),
  ...minDifficulty,
});

/** Who was where, as the records show it — drawn as lanes on the chronology. */
export const presence = z.object({
  lane: z.string(),
  place: z.string(),
  from: z.number(),
  to: z.number(),
  source: id,
  claim: z.boolean().default(false),
  ...minDifficulty,
});

export const finding = z.object({
  id,
  statement: z.string(),
  status: certainty,
  /** How many independent establishing steps it takes to reach `status`. */
  support: z.number().int().min(1).default(1),
  /** Established automatically once all of these are established. */
  derivedFrom: z.array(id).default([]),
  explain: z.string(),
  ...minDifficulty,
});

export const deduction = z.object({
  id,
  a: itemRef,
  b: itemRef,
  relation,
  feedback: z.string(),
  establishes: id.optional(),
  basis: z.string().optional(),
  ...requirements,
  ...minDifficulty,
});

export const misread = z.object({
  a: itemRef,
  b: itemRef,
  relation,
  feedback: z.string(),
});

export const contradiction = z.object({
  id,
  a: id,
  b: id,
  /** `discrepancy`/`compatible`: marking it teaches, but it is not a contradiction. */
  kind: z.enum(['contradiction', 'discrepancy', 'compatible']),
  explain: z.string(),
  /** The same contradiction seen on the chronology (event ids). */
  events: z.array(id).default([]),
  establishes: id.optional(),
  basis: z.string().optional(),
  /** Reliability changes once the player has found it. */
  updates: z.array(z.object({ evidence: id, to: reliability, note: z.string() })).default([]),
  /** Counts toward the report's contradiction section. */
  key: z.boolean().default(false),
  ...requirements,
  ...minDifficulty,
});

export const axisOption = z.object({ id, label: z.string(), detail: z.string().optional() });

export const bearing = z.object({
  evidence: id,
  when: z.object({ culprit: id.optional(), method: id.optional(), window: id.optional() }),
  effect: z.enum(['supports', 'contradicts']),
  note: z.string(),
  /** Once this finding is established the bearing no longer counts (misleading evidence). */
  voidedBy: id.optional(),
  /** Detail that must have been inspected for the bearing to be visible. */
  needsDetail: z.string().optional(),
});

export const canonNote = z.object({
  id,
  title: z.string(),
  kanji: z.string(),
  canon: z.array(z.string()),
  inference: z.array(z.string()).default([]),
  cite: z.string(),
  refs: z.array(entityRef).default([]),
  gate: spoilerGate,
});

export const hint = z.object({
  id,
  text: z.string(),
  until: id,
  ...requirements,
});

export const stage = z.object({
  id,
  title: z.string(),
  kanji: z.string(),
  description: z.string(),
  done: z.array(condition).default([]),
  /** Alternative completion signals tracked by the engine. */
  signal: z.enum(['briefing', 'request', 'contradiction', 'window', 'hypothesis', 'report']).optional(),
});

export const uncertaintyOption = z.object({ id, text: z.string(), genuine: z.boolean(), explain: z.string() });

export const roleOption = z.enum(['responsible', 'impersonated', 'opportunity', 'witness', 'cleared', 'unknown']);

export const solution = z.object({
  culprit: id,
  method: id,
  window: id,
  technique: id,
  /** Expected confidence for each claim — over-claiming is penalised. */
  confidence: z.object({ culprit: certainty, method: certainty, technique: certainty, motive: certainty }),
  motive: id,
  /** Evidence that genuinely establishes each claim. */
  keyEvidence: z.object({ culprit: z.array(id), method: z.array(id), window: z.array(id) }),
  /** Relevant but not decisive. */
  acceptable: z.object({ culprit: z.array(id), method: z.array(id), window: z.array(id) }),
  roles: z.record(z.string(), z.array(roleOption)),
  /** Theft event placed by the player on the chronology: tight and loose bounds (event ids). */
  theft: z.object({ event: id, tight: z.tuple([id, id]), loose: z.tuple([id, id]) }),
  /** Methods compatible with each window (logical consistency). */
  compatible: z.record(z.string(), z.array(id)),
  uncertainties: z.array(uncertaintyOption),
  motives: z.array(axisOption),
  techniques: z.array(axisOption),
});

export const resolutionStep = z.object({ time: z.string(), text: z.string(), evidence: z.array(id) });

export const caseSchema = z.object({
  id,
  code: z.string(),
  title: z.string(),
  kanji: z.string(),
  classification: z.string(),
  tagline: z.string(),
  /** Spoiler threshold: the latest canon point the case relies on. */
  gate: spoilerGate,
  recommended: difficulty,
  disclaimer: z.string(),
  setting: z.string(),
  briefing: z.object({
    from: z.string(),
    incident: z.array(z.string()),
    objectives: z.array(z.string()),
    known: z.array(z.string()),
    unknown: z.array(z.string()),
    resources: z.array(z.string()),
  }),
  people: z.array(person),
  locations: z.array(location),
  rooms: z.array(room),
  objects: z.array(sceneObject),
  evidence: z.array(evidence),
  requests: z.array(archiveRequest),
  witnesses: z.array(witness),
  comparisons: z.array(comparison),
  routes: z.array(route),
  chronology: z.array(chronoEvent),
  presence: z.array(presence).default([]),
  findings: z.array(finding),
  deductions: z.array(deduction),
  misreads: z.array(misread),
  contradictions: z.array(contradiction),
  axes: z.object({ culprit: z.array(axisOption), method: z.array(axisOption), window: z.array(axisOption) }),
  bearings: z.array(bearing),
  canon: z.array(canonNote),
  /** Existing archive records worth consulting (spoiler-filtered at display). */
  related: z.array(entityRef),
  hints: z.array(hint),
  stages: z.array(stage),
  solution,
  resolution: z.object({
    headline: z.string(),
    steps: z.array(resolutionStep),
    why: z.array(z.string()),
    unknown: z.array(z.string()),
    recommendation: z.array(z.string()),
  }),
});

export type ContentLayer = z.infer<typeof contentLayer>;
export type Difficulty = z.infer<typeof difficulty>;
export type Reliability = z.infer<typeof reliability>;
export type EvidenceCategory = z.infer<typeof evidenceCategory>;
export type Certainty = z.infer<typeof certainty>;
export type Relation = z.infer<typeof relation>;
export type Condition = z.output<typeof condition>;
export type ItemRef = z.infer<typeof itemRef>;
export type Person = z.output<typeof person>;
export type Location = z.output<typeof location>;
export type Evidence = z.output<typeof evidence>;
export type Detail = z.output<typeof detail>;
export type DocLine = z.output<typeof docLine>;
export type ObjectFace = z.output<typeof objectFace>;
export type SceneObject = z.output<typeof sceneObject>;
export type ArchiveRequest = z.output<typeof archiveRequest>;
export type Witness = z.output<typeof witness>;
export type Topic = z.output<typeof topic>;
export type Comparison = z.output<typeof comparison>;
export type Route = z.output<typeof route>;
export type ChronoEvent = z.output<typeof chronoEvent>;
export type Presence = z.output<typeof presence>;
export type Finding = z.output<typeof finding>;
export type Deduction = z.output<typeof deduction>;
export type Contradiction = z.output<typeof contradiction>;
export type Bearing = z.output<typeof bearing>;
export type CanonNote = z.output<typeof canonNote>;
export type Hint = z.output<typeof hint>;
export type Stage = z.output<typeof stage>;
export type RoleOption = z.infer<typeof roleOption>;
export type CaseSpec = z.output<typeof caseSchema>;
export type CaseInput = z.input<typeof caseSchema>;
export type Axis = 'culprit' | 'method' | 'window';
export const AXES: Axis[] = ['culprit', 'method', 'window'];

export const RELATION_LABEL: Record<Relation, string> = {
  supports: 'Supports',
  contradicts: 'Contradicts',
  chronology: 'Establishes chronology',
  identifies: 'Identifies a person',
  opportunity: 'Establishes opportunity',
  location: 'Establishes location',
  method: 'Establishes method',
  verify: 'Needs verification',
};

export const RELIABILITY_LABEL: Record<Reliability, string> = {
  verified: 'Verified',
  partial: 'Partially verified',
  unverified: 'Unverified',
  contradicted: 'Contradicted',
  inconclusive: 'Inconclusive',
};

export const CERTAINTY_LABEL: Record<Certainty, string> = {
  confirmed: 'Confirmed fact',
  strong: 'Strongly supported',
  plausible: 'Plausible inference',
  unverified: 'Unverified hypothesis',
  contradicted: 'Contradicted claim',
};

export const ROLE_LABEL: Record<RoleOption, string> = {
  responsible: 'Responsible',
  impersonated: 'Impersonated — not responsible',
  opportunity: 'Had opportunity — not responsible',
  witness: 'Witness',
  cleared: 'No opportunity',
  unknown: 'Undetermined',
};

export const DIFFICULTY_META: Record<Difficulty, { label: string; kanji: string; blurb: string; hints: number }> = {
  initiate: { label: 'Initiate', kanji: '初', blurb: 'Reliability shown, detailed feedback, unlimited hints and open leads.', hints: Infinity },
  chunin: { label: 'Chūnin', kanji: '中', blurb: 'Explained feedback, three hints, no lead list.', hints: 3 },
  jonin: { label: 'Jōnin', kanji: '上', blurb: 'An extra red herring, brief feedback, one hint, two pieces of evidence per claim.', hints: 1 },
  anbu: { label: 'ANBU', kanji: '暗', blurb: 'Every red herring, reliability unassessed until tested, terse feedback, no hints, strict justification.', hints: 0 },
};

/** Validates authored data. Throws with the zod issue list on failure. */
export function defineCase(input: CaseInput): CaseSpec {
  return caseSchema.parse(input);
}

export const MOBILE_DIFFICULTY_META: typeof DIFFICULTY_META = {
  initiate: { ...DIFFICULTY_META.initiate, blurb: 'Reliability shown, detailed feedback, unlimited hints and open leads.' },
  chunin: { ...DIFFICULTY_META.chunin, blurb: 'Connect two records to your argument for responsibility. Three hints.' },
  jonin: { ...DIFFICULTY_META.jonin, blurb: 'Establish the link, then explain a contradiction you proved. One hint.' },
  anbu: { ...DIFFICULTY_META.anbu, blurb: 'Test a competing account, investigate another route and qualify uncertainty. No hints.' },
};
