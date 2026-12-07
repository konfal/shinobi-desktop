import { checkHistory } from './historical/integrity.ts';
import { bondKey } from './relationships.ts';
import { snapshotSchema } from './schema.ts';
import type { Citation, ContentSnapshot, EntityKind, EntityRef, SpoilerGate } from './types.ts';

/**
 * Editorial integrity checks beyond the schema: every reference resolves,
 * ids are unique, nested spoiler gates never precede the entity they belong
 * to, and only fully licensed assets can be marked approved.
 */
export interface Issue {
  level: 'error' | 'warning';
  where: string;
  message: string;
}

const EPISODES = { naruto: 220, shippuden: 500 } as const;
const MAX_CHAPTER = 700;
const SIMULATIONS = new Set(['rasengan', 'chidori']);

/**
 * A cached or published snapshot built before the bundle's canon revision
 * would bring corrected facts back: the app refuses it (services/content/sync.ts).
 */
export function isStaleSnapshot(snapshot: { canonRevision?: number }, required: number): boolean {
  return (snapshot.canonRevision ?? 0) < required;
}

export function checkSnapshot(input: unknown): { snapshot?: ContentSnapshot; issues: Issue[] } {
  const parsed = snapshotSchema.safeParse(input);
  if (!parsed.success) {
    return {
      issues: parsed.error.issues.map((i) => ({ level: 'error', where: i.path.join('.'), message: i.message })),
    };
  }
  const s = parsed.data;
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => issues.push({ level: 'warning', where, message });

  // Index + duplicate ids per kind.
  const index = new Map<string, { gate?: SpoilerGate }>();
  const add = (kind: EntityKind, id: string, gate: SpoilerGate | undefined) => {
    const key = `${kind}:${id}`;
    if (index.has(key)) err(key, 'duplicate id');
    index.set(key, { gate });
  };
  s.characters.forEach((c) => add('character', c.id, c.gate));
  s.jutsu.forEach((j) => add('jutsu', j.id, j.gate));
  s.archive.forEach((a) => add(a.kind, a.id, a.gate));

  const resolve = (where: string, ref: EntityRef) => {
    if (!index.has(`${ref.kind}:${ref.id}`)) err(where, `unresolved reference ${ref.kind}:${ref.id}`);
  };

  const before = (a: SpoilerGate, b: SpoilerGate) => a.manga < b.manga;
  type Fact = { gate?: SpoilerGate; gateStatus?: string; cites?: Citation[] };
  let reviewed = false; // set per entity: may facts claim editor verification?
  /**
   * Fact-level rules: honest gate status, gate never earlier than the fact's
   * own cited chapter, no "verified" claims without editorial review, and no
   * manga gate on facts that only non-manga media establish.
   */
  const checkFact = (where: string, f: Fact) => {
    if (f.gateStatus === 'unverified' && f.gate) err(where, `gate status is "unverified" but a chapter is set (${f.gate.manga}). Unverified facts must not carry placeholder chapters — remove the gate or verify the chapter and mark it "cited"/"verified".`);
    if ((f.gateStatus === 'verified' || f.gateStatus === 'sourced' || f.gateStatus === 'cited' || f.gateStatus === 'inferred') && !f.gate) err(where, `gate status "${f.gateStatus}" without a gate — add the chapter/episode the status refers to.`);
    if (!f.cites?.length) return;
    const manga = f.cites.filter((x) => x.canon === 'manga' && x.chapter).map((x) => x.chapter!);
    if (f.gate && manga.length && f.gate.manga < Math.min(...manga)) {
      err(where, `revealed at chapter ${f.gate.manga} but its earliest manga citation is chapter ${Math.min(...manga)} — the gate leaks the fact early. Raise the gate or re-check the citation.`);
    }
    for (const x of f.cites) {
      if (x.verification === 'verified' && !reviewed) err(where, 'citation marked "verified" on an entry that is not editor-reviewed — use "cross-checked" until an editor checks the primary source.');
      if (x.verification === 'verified' && !x.chapter && !x.episode && !x.work) err(where, 'verified citation without a chapter, episode or work — say what was checked.');
      if (x.canon === 'manga' && !x.chapter) warn(where, 'manga citation without a chapter number — find the chapter or downgrade the canon type.');
    }
    const media = new Set(f.cites.map((x) => x.canon));
    if (f.gate && f.gateStatus !== 'unverified' && !media.has('manga') && (media.has('anime-only') || media.has('novel') || media.has('game') || media.has('movie'))) {
      warn(where, `only ${[...media].join('/')} sources support this fact, yet it is gated by manga chapter ${f.gate.manga} — mark it non-manga or find a manga reference.`);
    }
  };

  const checkGate = (where: string, gate: SpoilerGate | undefined, parent: SpoilerGate | undefined) => {
    if (!gate) return;
    if (gate.manga > MAX_CHAPTER) err(where, `chapter ${gate.manga} is beyond the manga`);
    if (gate.anime && gate.anime.episode > EPISODES[gate.anime.series]) {
      err(where, `${gate.anime.series} episode ${gate.anime.episode} does not exist`);
    }
    if (parent && before(gate, parent)) warn(where, 'gate precedes its entity gate (redundant or mis-dated)');
  };
  const gatedList = <T>(where: string, items: ({ value: T } & Fact)[], parent: SpoilerGate | undefined, each?: (v: T, w: string) => void) =>
    items.forEach((item, i) => {
      const w = `${where}[${i}]`;
      checkGate(w, item.gate, parent);
      checkFact(w, item);
      each?.(item.value, w);
    });

  /**
   * Rank rules (canon audit): ranks are time-aware records, never free text;
   * a record's verification status must be backed by what it claims; office
   * and rank stay separate; nothing after the manga is gated as if it were in it.
   */
  const claimIds = new Set<string>();
  const PERIOD_START: Record<string, number> = { 'part-2': 245, epilogue: 700 };
  const checkRanks = (w: string, c: (typeof s.characters)[number]) => {
    gatedList(`${w}.ranks`, c.ranks ?? [], c.gate, (r, ww) => {
      if (claimIds.has(r.claim)) err(ww, `duplicate claim id "${r.claim}"`);
      claimIds.add(r.claim);
      if (r.verification === 'rejected') err(ww, 'rejected claims must not ship — remove the record (the audit report keeps it).');
      if (r.verification === 'verified' && !r.reviewedBy) err(ww, 'rank marked "verified" without a reviewer — only an editorial decision (admin › Canon audit) may verify a claim.');
      if (r.rank === 'kage' && !r.position && r.basis !== 'source-listing') warn(ww, 'Kage rank without the office held (e.g. "Fifth Hokage").');
      if (r.basis === 'source-listing' && r.verification !== 'unverified' && !r.reviewedBy) err(ww, 'a bare source listing cannot be more than "unverified" until an editor reviews it.');
      if (r.continuity === 'boruto' && r.period !== 'post-series') err(ww, 'sequel-continuity rank placed inside the original story.');
    });
    for (const item of c.ranks ?? []) {
      if (item.value.period === 'post-series' && item.gate) err(`${w}.ranks`, `${item.value.claim}: after-the-manga rank carries a manga gate — post-series facts are shown only with spoiler protection off.`);
      const start = PERIOD_START[item.value.period];
      if (start && item.gate && item.gate.manga < start) err(`${w}.ranks`, `${item.value.claim}: ${item.value.period} rank revealed at chapter ${item.gate.manga}, before that period begins (ch. ${start}).`);
      const needsEvidence = item.value.verification === 'needs_review' || item.value.verification === 'verified' || item.value.verification === 'disputed';
      if (needsEvidence && !item.cites?.length) err(`${w}.ranks`, `${item.value.claim}: "${item.value.verification}" rank without any citation.`);
    }
    for (const [i, o] of c.occupations.entries()) {
      if (/^(?:academy student|genin|ch[uū]nin|j[oō]nin|tokubetsu j[oō]nin)$/i.test(o.value.trim())) warn(`${w}.occupations[${i}]`, `"${o.value}" is a ninja rank, not an occupation — ranks belong in \`ranks\`, per period.`);
    }
    for (const [i, a] of c.affiliations.entries()) {
      if (/^(?:genin|ch[uū]nin|j[oō]nin)$/i.test(a.value.role.trim())) warn(`${w}.affiliations[${i}]`, `role "${a.value.role}" is a rank — it reads as permanent; use \`ranks\`.`);
    }
  };

  for (const c of s.characters) {
    const w = `character:${c.id}`;
    reviewed = c.provenance.status === 'reviewed' || c.provenance.status === 'verified';
    checkGate(`${w}.gate`, c.gate, undefined);
    gatedList(`${w}.facts`, c.facts ?? [], c.gate);
    gatedList(`${w}.milestones`, c.milestones ?? [], c.gate, (m, ww) => { if (m.event) resolve(ww, { kind: 'event', id: m.event }); });
    if (c.importance === 'major' && !c.intro.length) warn(`${w}.intro`, 'major character without a biography — research and write one (chronological, gated per paragraph, with chapter citations).');
    if (c.importance === 'major' && !c.relationships.length) warn(`${w}.relationships`, 'major character defines no relationships of its own — check family, mentors, teams and rivals.');
    // Revealing an entity before it appears is suspicious; revealing it later (e.g. once named) is fine.
    if (c.gate && c.gate.manga < c.debut.manga) warn(`${w}.debut`, 'entity gate precedes its debut');
    if (c.clan) { checkGate(`${w}.clan`, c.clan.gate, c.gate); resolve(`${w}.clan`, { kind: 'clan', id: c.clan.value }); }
    if (c.village) { checkGate(`${w}.village`, c.village.gate, c.gate); resolve(`${w}.village`, { kind: 'village', id: c.village.value }); }
    gatedList(`${w}.aliases`, c.aliases, c.gate);
    gatedList(`${w}.intro`, c.intro, c.gate);
    gatedList(`${w}.occupations`, c.occupations, c.gate);
    gatedList(`${w}.natures`, c.natures, c.gate);
    c.sections.forEach((sec) => gatedList(`${w}.sections.${sec.key}`, sec.paragraphs, c.gate));
    gatedList(`${w}.affiliations`, c.affiliations, c.gate, (a, ww) => resolve(ww, a.ref));
    gatedList(`${w}.techniques`, c.techniques, c.gate, (id, ww) => resolve(ww, { kind: 'jutsu', id }));
    gatedList(`${w}.events`, c.events, c.gate, (id, ww) => resolve(ww, { kind: 'event', id }));
    gatedList(`${w}.relationships`, c.relationships, c.gate, (r, ww) => {
      resolve(ww, r.target);
      if (r.target.kind === 'character' && r.target.id === c.id) err(ww, 'relationship to self');
    });
    checkRanks(w, c);
    // Empty intros are a completeness gap (reported separately), not an integrity error.
    if (c.intro.length && !c.intro.some((p) => !p.gate || (c.gate && !before(c.gate, p.gate)))) {
      warn(`${w}.intro`, 'no intro paragraph is visible when the character first appears');
    }
  }

  // The same pair must not be described twice (once from each side).
  const pairs = new Map<string, string>();
  for (const c of s.characters) {
    for (const r of c.relationships) {
      if (r.value.target.kind !== 'character') continue;
      // Same pair + same class (e.g. family/parent) = the same bond, whichever side defines it.
      const key = bondKey(c.id, r.value.target.id, r.value.type);
      const other = pairs.get(key);
      if (other) err(`character:${c.id}`, other === c.id
        ? `relationship with ${r.value.target.id} is defined twice`  
        : `relationship with ${r.value.target.id} is also defined on ${other}; define it once (use inverseNote)`);
      pairs.set(key, c.id);
    }
  }

  // A technique has at most one recorded creator unless sources disagree (then document it).
  const creators = new Map<string, string[]>();
  for (const c of s.characters) for (const t of c.techniques) if (t.role === 'created') creators.set(t.value, [...(creators.get(t.value) ?? []), c.id]);
  for (const [jid, who] of creators) if (who.length > 1) warn(`jutsu:${jid}`, `several characters are recorded as its creator (${who.join(', ')}) — keep one and record the disagreement in provenance.conflicts.`);

  for (const j of s.jutsu) {
    const w = `jutsu:${j.id}`;
    reviewed = j.provenance.status === 'reviewed' || j.provenance.status === 'verified';
    checkFact(`${w}.gate`, j);
    checkGate(`${w}.gate`, j.gate, undefined);
    gatedList(`${w}.description`, j.description, j.gate);
    gatedList(`${w}.aliases`, j.aliases ?? [], j.gate);
    gatedList(`${w}.facts`, j.facts ?? [], j.gate);
    gatedList(`${w}.related`, j.related ?? [], j.gate, (r, ww) => { resolve(ww, r); if (r.kind === 'jutsu' && r.id === j.id) err(ww, 'a technique cannot be related to itself'); });
    (j.sections ?? []).forEach((sec) => gatedList(`${w}.sections.${sec.key}`, sec.paragraphs, j.gate));
    if (j.simulation && !SIMULATIONS.has(j.simulation)) err(`${w}.simulation`, 'unknown simulation preset');
    const users = s.characters.filter((c) => c.techniques.some((t) => t.value === j.id));
    if (!users.length) warn(w, 'no character lists this technique');
  }

  for (const a of s.archive) {
    const w = `${a.kind}:${a.id}`;
    reviewed = a.provenance.status === 'reviewed' || a.provenance.status === 'verified';
    checkFact(`${w}.gate`, a);
    checkGate(`${w}.gate`, a.gate, undefined);
    gatedList(`${w}.overview`, a.overview, a.gate);
    gatedList(`${w}.facts`, a.facts, a.gate);
    gatedList(`${w}.related`, a.related, a.gate, (r, ww) => resolve(ww, r));
    gatedList(`${w}.aliases`, a.aliases ?? [], a.gate);
    (a.sections ?? []).forEach((sec) => gatedList(`${w}.sections.${sec.key}`, sec.paragraphs, a.gate));
    if (a.kind === 'event' && (!a.chronology || !a.era)) err(w, 'events need an era and chronology');
    if (a.kind === 'era' && !a.period) err(w, 'eras need a period');
    if (a.kind !== 'event' && a.chronology) warn(w, 'chronology is only used for events');
  }
  const orders = s.archive.filter((a) => a.chronology).map((a) => a.chronology!.order);
  if (new Set(orders).size !== orders.length) err('timeline', 'two events share the same chronology order');

  // Living Timeline: eras, dossiers, evidence-based chronology (see historical/integrity.ts).
  for (const a of s.archive) {
    const h = a.history;
    if (!h) continue;
    const w = `${a.kind}:${a.id}.history`;
    const paras = { when: h.when, context: h.context, origins: h.origins, developments: h.developments, significance: h.significance, keyIdeas: h.keyIdeas };
    for (const [k, list] of Object.entries(paras)) gatedList(`${w}.${k}`, list ?? [], a.gate);
    gatedList(`${w}.stages`, h.stages ?? [], a.gate);
    gatedList(`${w}.causes`, h.causes ?? [], a.gate);
    gatedList(`${w}.consequences`, h.consequences ?? [], a.gate);
    gatedList(`${w}.participants`, h.participants ?? [], a.gate, (p, ww) => resolve(ww, p.ref));
    gatedList(`${w}.explore`, h.explore ?? [], a.gate, (x, ww) => resolve(ww, x.ref));
    gatedList(`${w}.links`, h.links ?? [], a.gate);
    gatedList(`${w}.checks`, h.checks ?? [], a.gate);
  }
  issues.push(...checkHistory(s));

  const assetIds = new Set<string>();
  for (const asset of s.assets) {
    const w = `asset:${asset.id}`;
    if (assetIds.has(asset.id)) err(w, 'duplicate asset id');
    assetIds.add(asset.id);
    resolve(w, asset.entity);
    if (asset.status === 'approved' && !(asset.uri && asset.source && asset.licence && asset.attribution)) {
      err(w, 'approved assets need uri, source, licence and attribution');
    }
  }

  return { snapshot: s, issues };
}

export function errorsOf(issues: Issue[]): Issue[] {
  return issues.filter((i) => i.level === 'error');
}
