/**
 * Battle Intelligence validator — shared by the tests, the publish check and
 * the dashboard, so the three can never disagree about what may ship.
 *
 * Errors block a battle from reaching readers; warnings are the editor's
 * checklist (missing anime placement, unverified sources, unused evidence).
 * Every issue carries a `group` the dashboard uses to answer the questions an
 * editor asks: is anything unsupported, unlinked, inconsistent or a spoiler?
 */
import { ARCS, titleFor } from '../manga/catalog.ts';
import type { ContentSnapshot, EntityKind, SpoilerGate } from '../types.ts';

import { battleGate, chaptersOf, gateOf } from './gates.ts';
import { battleRecord, READER_STATUSES, REVIEWED_STATUSES, type Battle } from './schema.ts';

export type IssueGroup = 'schema' | 'unsupported' | 'references' | 'participants' | 'abilities' | 'completeness' | 'continuity' | 'spoilers' | 'review';

export interface BattleIssue {
  battle?: string;
  level: 'error' | 'warning';
  group: IssueGroup;
  code: string;
  message: string;
  /** The line concerned, e.g. "progression:kamui-on-the-statue". */
  where?: string;
}

export interface KnownIds {
  characters: Set<string>;
  jutsu: Set<string>;
  archive: Map<EntityKind, Set<string>>;
}

export function knownIdsFrom(s: Pick<ContentSnapshot, 'characters' | 'jutsu' | 'archive'>): KnownIds {
  const archive = new Map<EntityKind, Set<string>>();
  for (const a of s.archive) {
    const set = archive.get(a.kind) ?? new Set<string>();
    set.add(a.id);
    archive.set(a.kind, set);
  }
  return { characters: new Set(s.characters.map((c) => c.id)), jutsu: new Set(s.jutsu.map((j) => j.id)), archive };
}

function refExists(known: KnownIds, kind: EntityKind, id: string): boolean {
  if (kind === 'character') return known.characters.has(id);
  if (kind === 'jutsu') return known.jutsu.has(id);
  return known.archive.get(kind)?.has(id) ?? false;
}

const earlier = (a: SpoilerGate | undefined, b: SpoilerGate) => {
  if (!a) return false;
  if (a.manga < b.manga) return true;
  if (a.anime && b.anime) return a.anime.series === b.anime.series ? a.anime.episode < b.anime.episode : a.anime.series === 'naruto';
  return false;
};

/** Every reader-visible text of a battle, with the reveal point it is shown at. */
export function visibleTexts(b: Battle): { where: string; text: string; gate: SpoilerGate | undefined }[] {
  const out: { where: string; text: string; gate: SpoilerGate | undefined }[] = [];
  const g = (x: { sources: readonly string[]; revealAt?: { manga?: number; anime?: { series: 'naruto' | 'shippuden'; episode: number } } }) => gateOf(b, x);
  const base = battleGate(b);
  const add = (where: string, text: string | undefined, gate: SpoilerGate | undefined) => { if (text) out.push({ where, text, gate }); };
  for (const a of b.aliases) add(`alias:${a.text}`, a.text, { manga: a.from });
  add('overview:premise', b.overview.premise.text, g(b.overview.premise));
  for (const k of ['context', 'conditions', 'significance'] as const) b.overview[k].forEach((c, i) => add(`overview:${k}:${i}`, c.text, g(c)));
  b.objectives.forEach((o, i) => add(`objective:${i}`, o.text, g(o)));
  for (const p of b.participants) if (p.squad) add('squad:' + p.character, p.squad.name, base);
  for (const p of b.participants) if (p.note) add(`participant:${p.character}`, p.note.text, g(p.note));
  for (const p of b.progression) { const gate = g(p); add(`progression:${p.id}`, `${p.title} ${p.what} ${p.why}`, gate); }
  for (const t of b.tactics) add(`tactic:${t.id}`, `${t.title} ${t.explanation} ${t.condition ?? ''}`, g(t));
  for (const x of b.interactions) add(`interaction:${x.id}`, [x.title, 'label' in x.ability ? x.ability.label : undefined, x.against.label, x.mechanics, x.conditions, x.limitations, x.result, x.significance].join(' '), g(x));
  if (b.outcome.result) add('outcome:result', b.outcome.result.text, g(b.outcome.result));
  b.outcome.immediate.forEach((c, i) => add(`outcome:immediate:${i}`, c.text, g(c)));
  b.outcome.later.forEach((c, i) => add(`outcome:later:${i}`, c.text, g(c)));
  b.outcome.characters.forEach((c, i) => add(`outcome:character:${i}`, c.text, g(c)));
  for (const s of b.sources) add(`source:${s.id}`, s.evidence, s.medium === 'manga' && s.chapter ? gateOf(b, { sources: [s.id] }) : s.episode ? { manga: b.span.to, anime: s.episode } : base);
  b.phases.forEach((p) => add(`phase:${p.id}`, `${p.title} ${p.where}`, gateOf(b, { sources: [], revealAt: { manga: p.from } }) ?? { manga: p.from }));
  if (b.editorial.featured) add('featured', b.editorial.featured.blurb.text, g(b.editorial.featured.blurb));
  for (const r of b.related.battles) add(`related:${r.id}`, r.note, base);
  for (const r of b.related.entities) add(`related:${r.ref.kind}:${r.ref.id}`, r.reason, relatedGate(b, r));
  // The research note is shown on the Sources section from the battle's first chapter.
  add('research:method', b.editorial.research.method, base);
  b.editorial.research.limitations.forEach((l, i) => add(`research:limitation:${i}`, l, base));
  return out;
}

/** A related entry is revealed with the battle, or later if its reason cites later chapters. */
export function relatedGate(b: Battle, r: { sources: readonly string[] }): SpoilerGate | undefined {
  const base = battleGate(b);
  if (!r.sources.length) return base;
  return gateOf(b, { sources: [...b.overview.premise.sources, ...r.sources] });
}

const wordRe = (w: string) => new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'iu');

/** Validates one battle record. `raw` may be anything (dashboard input). */
export function validateBattle(raw: unknown, known: KnownIds): BattleIssue[] {
  const parsed = battleRecord.safeParse(raw);
  const id = (raw as { id?: string } | null)?.id;
  if (!parsed.success) {
    return parsed.error.issues.slice(0, 20).map((i) => ({ battle: id, level: 'error' as const, group: 'schema' as const, code: 'schema', message: `${i.path.join('.') || 'record'}: ${i.message}` }));
  }
  const b = parsed.data;
  const issues: BattleIssue[] = [];
  const push = (level: BattleIssue['level'], group: IssueGroup, code: string, message: string, where?: string) => issues.push({ battle: b.id, level, group, code, message, where });
  const strict = READER_STATUSES.includes(b.editorial.status);
  /** Completeness gaps block a battle from readers; while drafting they are only reminders. */
  const gap = (code: string, message: string, where?: string) => push(strict ? 'error' : 'warning', 'completeness', code, message, where);

  /* ---- ids and sources ---------------------------------------------- */
  const seen = new Set<string>();
  for (const [kind, list] of [['progression', b.progression], ['tactic', b.tactics], ['interaction', b.interactions], ['source', b.sources], ['phase', b.phases]] as const) {
    for (const x of list) {
      const k = `${kind}:${x.id}`;
      if (seen.has(k)) push('error', 'schema', 'duplicate-id', `Two ${kind} entries share the id "${x.id}".`, k);
      seen.add(k);
    }
  }
  const sourceIds = new Set(b.sources.map((s) => s.id));
  const cited = new Set<string>();
  const cite = (where: string, ids: readonly string[]) => {
    for (const s of ids) { cited.add(s); if (!sourceIds.has(s)) push('error', 'unsupported', 'unknown-source', `Cites "${s}", which is not in the battle's sources.`, where); }
    if (!chaptersOf(b, ids).length) push('error', 'unsupported', 'no-manga-evidence', 'Every line needs at least one manga chapter among its sources (anime-original material is not supported yet).', where);
  };
  cite('overview:premise', b.overview.premise.sources);
  for (const k of ['context', 'conditions', 'significance'] as const) b.overview[k].forEach((c, i) => cite(`overview:${k}:${i}`, c.sources));
  b.objectives.forEach((o, i) => cite(`objective:${i}`, o.sources));
  for (const p of b.participants) if (p.note) cite(`participant:${p.character}`, p.note.sources);
  for (const p of b.progression) cite(`progression:${p.id}`, p.sources);
  for (const t of b.tactics) cite(`tactic:${t.id}`, t.sources);
  for (const x of b.interactions) cite(`interaction:${x.id}`, x.sources);
  if (b.outcome.result) cite('outcome:result', b.outcome.result.sources);
  b.outcome.immediate.forEach((c, i) => cite(`outcome:immediate:${i}`, c.sources));
  b.outcome.later.forEach((c, i) => cite(`outcome:later:${i}`, c.sources));
  b.outcome.characters.forEach((c, i) => cite(`outcome:character:${i}`, c.sources));
  if (b.editorial.featured) cite('featured', b.editorial.featured.blurb.sources);
  for (const r of b.related.entities) for (const s of r.sources) { cited.add(s); if (!sourceIds.has(s)) push('error', 'unsupported', 'unknown-source', `Cites "${s}", which is not in the battle's sources.`, `related:${r.ref.kind}:${r.ref.id}`); }
  for (const s of b.sources) if (!cited.has(s.id)) push('warning', 'unsupported', 'unused-source', `Source "${s.id}" is not cited by any line.`, `source:${s.id}`);
  // Analysis that rests only on single-description evidence is flagged for the editor.
  const byId = new Map(b.sources.map((s) => [s.id, s]));
  const thin = (where: string, ids: readonly string[]) => {
    if (ids.length && ids.every((s) => byId.get(s)?.verification === 'needs-review')) push('warning', 'unsupported', 'single-source', 'Rests only on sources that one description supports; check the chapter before approval.', where);
  };
  for (const p of b.progression) thin(`progression:${p.id}`, p.sources);
  for (const t of b.tactics) thin(`tactic:${t.id}`, t.sources);
  for (const x of b.interactions) thin(`interaction:${x.id}`, x.sources);

  /* ---- references ---------------------------------------------------- */
  for (const s of b.sources) {
    if (s.medium === 'manga' && s.chapter) {
      const t = titleFor(s.chapter);
      if (!t.title) push('warning', 'references', 'chapter-title', `Chapter ${s.chapter} has no confirmed title in the catalog.`, `source:${s.id}`);
    }
  }
  const arc = ARCS.find((a) => a.id === b.arc);
  if (!arc) push('error', 'references', 'arc', `Arc "${b.arc}" is not in the manga catalog.`);
  else if (b.span.from < arc.range[0] || b.span.from > arc.range[1]) push('warning', 'references', 'arc-range', `The battle starts in chapter ${b.span.from}, outside ${arc.title} (${arc.range[0]}–${arc.range[1]}).`);
  if (b.span.to < b.span.from) push('error', 'references', 'span', 'The battle ends before it starts.');
  for (const e of b.events) if (!refExists(known, 'event', e)) push('error', 'references', 'event', `Event "${e}" does not exist in the timeline.`);
  for (const l of b.setting.locations) if (!refExists(known, l.kind, l.id)) push('error', 'references', 'location', `${l.kind} "${l.id}" does not exist.`);
  for (const r of b.related.entities) if (!refExists(known, r.ref.kind, r.ref.id)) push('error', 'references', 'related', `${r.ref.kind} "${r.ref.id}" does not exist.`);
  for (const p of b.phases) {
    if (p.to < p.from) push('error', 'references', 'phase-span', `Phase "${p.id}" ends before it starts.`, `phase:${p.id}`);
    if (p.from < b.span.from || p.to > b.span.to) push('error', 'references', 'phase-span', `Phase "${p.id}" lies outside the battle (${b.span.from}–${b.span.to}).`, `phase:${p.id}`);
  }

  /* ---- participants and abilities ------------------------------------ */
  const people = new Set(b.participants.map((p) => p.character));
  for (const p of b.participants) {
    if (p.squad) {
      if (!refExists(known, 'village', p.squad.village) || known.characters.has(p.character)) {
        push('error', 'participants', 'squad', 'A squad needs a known village and its own distinct identifier.', 'participant:' + p.character);
      }
    } else if (!known.characters.has(p.character)) push('error', 'participants', 'character', `Participant "${p.character}" is not a SHINOBI character.`, `participant:${p.character}`);
    if (p.joins < b.span.from || p.joins > b.span.to) push('error', 'participants', 'joins', `"${p.character}" joins outside the battle's chapters.`, `participant:${p.character}`);
  }
  if (!b.participants.some((p) => p.side === 'a' && p.role === 'principal') || !b.participants.some((p) => p.side === 'b' && p.role === 'principal')) {
    push('error', 'participants', 'principals', 'Each side needs a principal participant.');
  }
  const checkPeople = (where: string, ids: readonly (string | undefined)[]) => {
    for (const c of ids) if (c && !people.has(c)) push('error', 'participants', 'not-a-participant', `"${c}" is not listed among the participants.`, where);
  };
  const checkAbilities = (where: string, ids: readonly (string | undefined)[]) => {
    for (const j of ids) if (j && !known.jutsu.has(j)) push('error', 'abilities', 'jutsu', `Ability "${j}" is not in the jutsu archive.`, where);
  };
  b.objectives.forEach((o, i) => checkPeople(`objective:${i}`, [o.participant]));
  for (const p of b.progression) { checkPeople(`progression:${p.id}`, p.participants); checkAbilities(`progression:${p.id}`, p.abilities); }
  for (const t of b.tactics) { checkPeople(`tactic:${t.id}`, t.participants); checkAbilities(`tactic:${t.id}`, t.abilities); }
  for (const x of b.interactions) {
    checkPeople(`interaction:${x.id}`, [x.ability.user, x.against.user]);
    checkAbilities(`interaction:${x.id}`, ['jutsu' in x.ability ? x.ability.jutsu : undefined, x.against.jutsu]);
  }
  b.outcome.characters.forEach((c, i) => { if (!known.characters.has(c.character)) push('error', 'participants', 'character', `"${c.character}" is not a SHINOBI character.`, `outcome:character:${i}`); });
  if (b.mask && !people.has(b.mask.characterId)) push('error', 'participants', 'mask', 'The masked character must be a participant.');

  /* ---- completeness ---------------------------------------------------- */
  const phases = new Set(b.phases.map((p) => p.id));
  for (const p of b.progression) if (!phases.has(p.phase)) push('error', 'completeness', 'phase', `Unknown phase "${p.phase}".`, `progression:${p.id}`);
  for (const ph of b.phases) if (!b.progression.some((p) => p.phase === ph.id)) gap('empty-phase', `Phase "${ph.title}" has no progression entries.`, `phase:${ph.id}`);
  for (const p of b.participants.filter((x) => x.role === 'principal')) {
    if (!b.objectives.some((o) => o.participant === p.character)) gap('objective', `No objective is recorded for principal "${p.character}".`);
  }
  if (!b.progression.some((p) => p.kind === 'decisive' || p.kind === 'resolution')) gap('decisive', 'The progression has no decisive moment or resolution.');
  if (b.tactics.length < 3) gap('tactics', 'Fewer than three tactical observations.');
  if (!b.interactions.length) gap('interactions', 'No ability interaction is analysed.');
  if (!b.outcome.result) gap('result', 'The outcome has no result.');
  if (b.outcome.result && b.outcome.result.confidence === 'interpretation') push('error', 'unsupported', 'result-interpretation', 'The battle result must be established by the story, not an interpretation.', 'outcome:result');
  const lastPhase = Math.max(...b.phases.map((p) => p.to));
  if (lastPhase !== b.span.to) gap('span-coverage', `The phases end at chapter ${lastPhase}, but the battle runs to ${b.span.to}.`);

  /* ---- continuity: manga vs. anime ------------------------------------- */
  const adapted = new Set(b.adaptation.flatMap((a) => a.chapters));
  const citedChapters = new Set(b.sources.filter((s) => s.medium === 'manga' && cited.has(s.id)).map((s) => s.chapter!));
  const missing = [...citedChapters].filter((c) => !adapted.has(c)).sort((x, y) => x - y);
  if (missing.length) push('warning', 'continuity', 'no-episode', `No anime episode is recorded for chapter${missing.length > 1 ? 's' : ''} ${missing.join(', ')}: lines citing ${missing.length > 1 ? 'them are' : 'it is'} hidden from anime-only viewers.`);
  for (const s of b.sources) {
    if (s.medium === 'anime' && s.episode && !b.adaptation.some((a) => a.episode.series === s.episode!.series && a.episode.episode === s.episode!.episode)) {
      push('warning', 'continuity', 'episode-unmapped', `Anime source "${s.id}" names an episode that is not in the adaptation table.`, `source:${s.id}`);
    }
  }
  const seenEp = new Set<string>();
  for (const a of b.adaptation) {
    const k = `${a.episode.series}:${a.episode.episode}`;
    if (seenEp.has(k)) push('error', 'continuity', 'episode-duplicate', `Episode ${k} is listed twice in the adaptation table.`);
    seenEp.add(k);
  }

  /* ---- spoilers --------------------------------------------------------- */
  const start = battleGate(b);
  if (start && start.manga !== b.span.from) push('error', 'spoilers', 'premise-gate', `The premise is revealed at chapter ${start.manga}, but the battle starts at ${b.span.from}: cards must be safe at the first chapter.`, 'overview:premise');
  const checkPush = (where: string, item: { sources: readonly string[]; revealAt?: { manga?: number } }) => {
    if (!item.revealAt?.manga) return;
    const base = Math.max(0, ...chaptersOf(b, item.sources));
    if (item.revealAt.manga < base) push('error', 'spoilers', 'reveal-earlier', `revealAt ${item.revealAt.manga} is earlier than the line's own evidence (chapter ${base}).`, where);
  };
  for (const p of b.progression) checkPush(`progression:${p.id}`, p);
  for (const t of b.tactics) checkPush(`tactic:${t.id}`, t);
  for (const x of b.interactions) checkPush(`interaction:${x.id}`, x);
  if (b.editorial.featured && start) {
    const fg = gateOf(b, b.editorial.featured.blurb);
    if (fg && fg.manga > start.manga) push('warning', 'spoilers', 'featured-later', 'The featured blurb is revealed later than the battle: readers in between see the premise instead.', 'featured');
  }
  if (b.mask) {
    const m = b.mask;
    const names = m.hiddenNames.map((n) => ({ n, re: wordRe(n) }));
    if (names.some((x) => x.re.test(m.title) || x.re.test(m.shownAs))) push('error', 'spoilers', 'mask-title', 'The masked title names the hidden identity.');
    for (const t of visibleTexts(b)) {
      if (!t.gate || !earlier(t.gate, m.revealedAt)) continue;
      const hit = names.find((x) => x.re.test(t.text));
      if (hit) push('error', 'spoilers', 'mask-leak', `Names "${hit.n}" before the reveal (chapter ${m.revealedAt.manga}).`, t.where);
    }
  }
  // A chapter number written into the text is a spoiler too: it must not lie beyond the text's own gate.
  for (const t of visibleTexts(b)) {
    const open = t.gate?.manga;
    if (open == null) continue;
    for (const hit of t.text.matchAll(/\b(?:chapters?|ch\.)\s*(\d{1,3})\b/gi)) {
      const n = Number(hit[1]);
      if (n > open) push('error', 'spoilers', 'chapter-leak', `Mentions chapter ${n}, which a reader sees from chapter ${open}.`, t.where);
    }
  }

  /* ---- review ----------------------------------------------------------- */
  if (REVIEWED_STATUSES.includes(b.editorial.status)) {
    if (!b.editorial.reviewedBy || !b.editorial.reviewedAt || !b.editorial.lastVerifiedAt) push('error', 'review', 'reviewer', 'An approved battle records who reviewed it and when.');
    const unchecked = b.sources.filter((s) => s.verification !== 'verified').length;
    if (unchecked) push('warning', 'review', 'unverified-sources', `${unchecked} source${unchecked > 1 ? 's are' : ' is'} not yet checked against the primary material.`);
  }
  const interp = [...b.tactics, ...b.interactions].filter((x) => x.confidence === 'interpretation').length;
  const total = b.tactics.length + b.interactions.length;
  if (total && interp / total > 0.5) push('warning', 'unsupported', 'mostly-interpretation', 'More than half of the analysis is interpretation.');

  return issues;
}

/** Validates the whole file: each battle, plus links between battles. */
export function validateBattles(raw: { battles: unknown[] }, known: KnownIds): BattleIssue[] {
  const issues = raw.battles.flatMap((b) => validateBattle(b, known));
  const ids = new Map<string, number>();
  const matchups = new Map<string, Battle[]>();
  for (const b of raw.battles) { const id = (b as { id?: string }).id; if (id) ids.set(id, (ids.get(id) ?? 0) + 1); }
  for (const [id, n] of ids) if (n > 1) issues.push({ battle: id, level: 'error', group: 'schema', code: 'duplicate-battle', message: `Battle "${id}" appears ${n} times.` });
  for (const b of raw.battles) {
    const rec = battleRecord.safeParse(b);
    if (!rec.success) continue;
    // Side order and titles can change across batches. Separate chapter spans allow real rematches.
    const current = rec.data;
    const matchup = ['a', 'b'].map((side) => current.participants
      .filter((p) => p.side === side && p.role === 'principal')
      .map((p) => p.character).sort().join('+')).sort().join('|');
    const previous = matchups.get(matchup) ?? [];
    for (const prior of previous) {
      if (prior.id !== current.id && prior.span.from <= current.span.to && current.span.from <= prior.span.to) {
        issues.push({ battle: current.id, level: 'warning', group: 'continuity', code: 'overlapping-matchup',
          message: 'Same opposing principals and overlapping chapters as ' + prior.id + '. Check for a repeated encounter.' });
      }
    }
    previous.push(current);
    matchups.set(matchup, previous);
    for (const r of rec.data.related.battles) if (!ids.has(r.id)) issues.push({ battle: rec.data.id, level: 'error', group: 'references', code: 'related-battle', message: `Related battle "${r.id}" does not exist.` });
  }
  return issues;
}
