/**
 * Battle Intelligence view model — everything the screens show, decided here.
 *
 * Pure (no React, no app aliases) and tested under Node. Entity names come
 * from SHINOBI's own records through a `Lookup`, and every visibility
 * decision goes through the app's one spoiler rule (`isRevealed` /
 * `isFactRevealed`), applied line by line:
 *  - a battle appears once its premise is revealed (its first chapter);
 *  - each progression entry, observation, interaction, consequence, related
 *    link and source appears at its own derived reveal point;
 *  - a masked participant is shown by the name the reader knows, unlinked,
 *    and cannot be found by their real name, until the reveal.
 */
import { compareText } from '../../utils/compare.ts';
import { ARCS } from '../../database/manga/catalog.ts';
import type { EntityRef, Gated, GateStatus, ReaderProgress, SpoilerGate } from '../../database/types.ts';
import { battleGate, chapterGate, chaptersOf, episodeFor, gateOf, joinGate, maskLifted, revealedItem } from '../../database/battles/gates.ts';
import {
  REVIEWED_STATUSES, type Battle, type BattleClaim, type BattleParticipant, type BattleSource, type BattleType, type ClaimConfidence,
  type Interaction, type ProgressionEntry, type Tactic, type TacticCategory,
} from '../../database/battles/schema.ts';
import { relatedGate } from '../../database/battles/validate.ts';
import { normalize, scoreTerm } from '../search/search.ts';
import { isFactRevealed, isRevealed } from '../spoilers/spoilers.ts';

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

/** The bits of a SHINOBI record the model needs. */
export interface EntityInfo { name: string; gate?: SpoilerGate; gateStatus?: GateStatus; aliases?: Gated<string>[] }
export type Lookup = (ref: EntityRef) => EntityInfo | undefined;

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

export const TYPE_LABEL: Record<BattleType, string> = {
  'one-on-one': 'One-on-one', team: 'Team battle', 'large-scale': 'Large-scale conflict', tactical: 'Tactical', ideological: 'Ideological',
};
export const SERIES_LABEL = { naruto: 'Naruto', shippuden: 'Naruto Shippūden' } as const;
export const CATEGORY_LABEL: Record<TacticCategory, string> = {
  strategy: 'Strategy', information: 'Information', adaptation: 'Adaptation', counter: 'Counters', limitation: 'Limitations', decisive: 'Decisive moments',
};
export const CONFIDENCE_LABEL: Record<ClaimConfidence, string> = {
  explicit: 'Established', supported: 'Strongly supported', interpretation: 'Interpretation',
};
export const KIND_LABEL: Record<ProgressionEntry['kind'], string> = {
  opening: 'Opening', strategy: 'Strategy', exchange: 'Exchange', tactical: 'Tactical development', reveal: 'Reveal',
  'turning-point': 'Turning point', decisive: 'Decisive moment', resolution: 'Resolution',
};

export const arcTitle = (id: string) => ARCS.find((a) => a.id === id)?.title ?? id;

/** Plain statement of the research state, never dressed up. */
export function reviewLabel(b: Battle): { reviewed: boolean; label: string } {
  return REVIEWED_STATUSES.includes(b.editorial.status)
    ? { reviewed: true, label: `Reviewed by an editor${b.editorial.lastVerifiedAt ? ` · ${b.editorial.lastVerifiedAt}` : ''}` }
    : { reviewed: false, label: 'Researched · awaiting editor review' };
}

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

export interface PersonView {
  id: string;
  name: string;
  /** Link target; absent while the identity is masked or the record is beyond the reader. */
  ref?: EntityRef;
  masked: boolean;
  /** The character's own record is beyond the reader (e.g. no anime placement yet): listed nowhere by name. */
  unknown?: boolean;
  side: BattleParticipant['side'];
  role: BattleParticipant['role'];
}

function personOf(b: Battle, id: string, progress: ReaderProgress, lookup: Lookup): PersonView {
  const p = b.participants.find((x) => x.character === id);
  const side = p?.side ?? 'third';
  const role = p?.role ?? 'ally';
  if (b.mask?.characterId === id && !maskLifted(b, progress)) return { id, name: b.mask.shownAs, masked: true, side, role };
  if (p?.squad) {
    const village: EntityRef = { kind: 'village', id: p.squad.village };
    const entry = lookup(village);
    return { id, name: p.squad.name, ref: entry && isFactRevealed(entry, progress) ? village : undefined, masked: false, side, role };
  }
  const ref: EntityRef = { kind: 'character', id };
  const e = lookup(ref);
  if (!e || !isFactRevealed(e, progress)) {
    // The battle can reveal an identity before its archive profile is available in this medium.
    if (e && b.mask?.characterId === id) return { id, name: e.name, masked: false, side, role };
    return { id, name: 'Another shinobi', masked: true, unknown: true, side, role };
  }
  return { id, name: e.name, ref, masked: false, side, role };
}

function abilityOf(id: string, progress: ReaderProgress, lookup: Lookup): { id: string; name: string; ref?: EntityRef } {
  const ref: EntityRef = { kind: 'jutsu', id };
  const e = lookup(ref);
  return e && isFactRevealed(e, progress) ? { id, name: e.name, ref } : { id, name: 'A technique', ref: undefined };
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

export interface BattleCard {
  id: string;
  title: string;
  kanji: string;
  element: Battle['element'];
  series: string;
  arc: string;
  arcId: string;
  types: BattleType[];
  /** The two principal sides, as the reader may know them. */
  sides: { a: PersonView[]; b: PersonView[] };
  teaser: string;
  firstChapter: number;
  reviewed: boolean;
  reviewLabel: string;
  priority: number;
}

export function isBattleVisible(b: Battle, progress: ReaderProgress): boolean {
  const g = battleGate(b);
  return !!g && isRevealed(g, progress);
}

export function titleOf(b: Battle, progress: ReaderProgress): string {
  return b.mask && !maskLifted(b, progress) ? b.mask.title : b.title;
}

export function cardOf(b: Battle, progress: ReaderProgress, lookup: Lookup): BattleCard {
  const principals = b.participants.filter((p) => p.role === 'principal' && isRevealed(joinGate(b, p.joins), progress));
  const side = (s: 'a' | 'b') => principals.filter((p) => p.side === s).map((p) => personOf(b, p.character, progress, lookup));
  const blurb = b.editorial.featured?.blurb;
  const r = reviewLabel(b);
  return {
    id: b.id, title: titleOf(b, progress), kanji: b.kanji, element: b.element,
    series: b.series.map((s) => SERIES_LABEL[s]).join(' · '), arc: arcTitle(b.arc), arcId: b.arc, types: b.types,
    sides: { a: side('a'), b: side('b') },
    teaser: blurb && revealedItem(b, blurb, progress) ? blurb.text : b.overview.premise.text,
    firstChapter: b.span.from, reviewed: r.reviewed, reviewLabel: r.label, priority: b.editorial.priority,
  };
}

/* ------------------------------------------------------------------ */
/* Catalogue: filters, search, browse                                  */
/* ------------------------------------------------------------------ */

export interface BattleFilters {
  q?: string;
  series?: 'naruto' | 'shippuden';
  arc?: string;
  type?: BattleType;
  character?: string;
  ability?: string;
}

/** Characters the reader can find this battle by: visible participants, never a masked one's real id. */
function findableCharacters(b: Battle, progress: ReaderProgress, lookup: Lookup): PersonView[] {
  return b.participants
    .filter((p) => isRevealed(joinGate(b, p.joins), progress))
    .map((p) => personOf(b, p.character, progress, lookup))
    .filter((p) => !p.masked && p.ref?.kind === 'character');
}

/** Abilities meaningfully involved: analysed in an interaction or observation, or central to a turning point. */
export function meaningfulAbilities(b: Battle, progress: ReaderProgress): string[] {
  const ids = new Set<string>();
  for (const x of b.interactions) if (revealedItem(b, x, progress)) {
    if ('jutsu' in x.ability) ids.add(x.ability.jutsu);
    if (x.against.jutsu) ids.add(x.against.jutsu);
  }
  for (const t of b.tactics) if (revealedItem(b, t, progress)) t.abilities.forEach((a) => ids.add(a));
  for (const p of b.progression) if ((p.kind === 'decisive' || p.kind === 'turning-point' || p.kind === 'tactical') && revealedItem(b, p, progress)) p.abilities.forEach((a) => ids.add(a));
  return [...ids];
}

interface Term { value: string; weight: number }

function termsOf(b: Battle, progress: ReaderProgress, lookup: Lookup): Term[] {
  const out: Term[] = [{ value: titleOf(b, progress), weight: 1 }];
  if (b.mask) out.push({ value: b.mask.title, weight: 1 });
  for (const a of b.aliases) if (isRevealed(chapterGate(b, a.from), progress)) out.push({ value: a.text, weight: 1 });
  for (const p of findableCharacters(b, progress, lookup)) {
    out.push({ value: p.name, weight: 0.95 });
    const e = p.ref ? lookup(p.ref) : undefined;
    for (const al of e?.aliases ?? []) if (isFactRevealed(al, progress)) out.push({ value: al.value, weight: 0.9 });
  }
  const masked = b.participants.find((p) => p.character === b.mask?.characterId);
  if (b.mask && masked && !maskLifted(b, progress)) out.push({ value: b.mask.shownAs, weight: 0.95 });
  out.push({ value: arcTitle(b.arc), weight: 0.8 });
  for (const x of b.interactions) {
    if ('label' in x.ability && revealedItem(b, x, progress)) out.push({ value: x.ability.label, weight: 0.85 });
  }
  for (const id of meaningfulAbilities(b, progress)) {
    const a = abilityOf(id, progress, lookup);
    if (a.ref) out.push({ value: a.name, weight: 0.85 });
    const e = lookup({ kind: 'jutsu', id });
    for (const al of e?.aliases ?? []) if (isFactRevealed(al, progress)) out.push({ value: al.value, weight: 0.8 });
  }
  return out;
}

export interface BattleHit { card: BattleCard; score: number; matched: string }

/** Search over the battles the reader can see. Reuses the app's normaliser and scorer (aliases, typos, macrons). */
export function searchBattles(battles: Battle[], query: string, progress: ReaderProgress, lookup: Lookup): BattleHit[] {
  return createBattleSearch(battles, progress, lookup)(query);
}

/** One screen and one spoiler snapshot. Build on first use, then reuse the visible terms and cards. */
export function createBattleSearch(battles: Battle[], progress: ReaderProgress, lookup: Lookup) {
  const prepare = () => battles.filter((b) => isBattleVisible(b, progress)).map((b) => ({
    card: cardOf(b, progress, lookup),
    terms: termsOf(b, progress, lookup).map((t) => ({ ...t, norm: normalize(t.value) })),
  }));
  let index: ReturnType<typeof prepare> | undefined;
  return (query: string): BattleHit[] => {
    const q = normalize(query);
    if (!q) return [];
    index ??= prepare();
    const scores = new Map<string, number>();
    const hits: BattleHit[] = [];
    for (const { card, terms } of index) {
      let best = 0; let matched = '';
      for (const t of terms) {
        if (best >= 100 * t.weight) continue;
        let score = scores.get(t.norm);
        if (score === undefined) {
          score = scoreTerm(q, t.norm);
          scores.set(t.norm, score);
        }
        const weighted = score * t.weight;
        if (weighted > best) { best = weighted; matched = t.value; }
      }
      if (best > 0) hits.push({ card, score: best, matched });
    }
    return rankHits(hits, q);
  };
}

function rankHits(hits: BattleHit[], q: string): BattleHit[] {
  // A complete word match takes precedence over unrelated spelling guesses.
  const direct = hits.some((hit) => normalize(hit.matched).split(' ').includes(q));
  let results = direct ? hits.filter((hit) => normalize(hit.matched).includes(q)) : hits;
  // When every hit is a spelling guess, keep the closest spellings across all term weights.
  if (hits.length > 1 && !hits.some((hit) => normalize(hit.matched).includes(q))) {
    const scores = hits.map((hit) => scoreTerm(q, normalize(hit.matched)));
    const closest = Math.max(...scores);
    results = hits.filter((_, index) => scores[index] === closest);
  }
  return results.sort((x, y) => y.score - x.score || x.card.priority - y.card.priority);
}

export function catalogue(battles: Battle[], filters: BattleFilters, progress: ReaderProgress, lookup: Lookup, hits?: BattleHit[]): BattleCard[] {
  const matches = filters.q?.trim() ? hits ?? searchBattles(battles, filters.q, progress, lookup) : null;
  const pool = matches && new Map(matches.map((h, rank) => [h.card.id, { rank, card: h.card }]));
  return battles
    .filter((b) => isBattleVisible(b, progress))
    .filter((b) => !pool || pool.has(b.id))
    .filter((b) => !filters.series || b.series.includes(filters.series))
    .filter((b) => !filters.arc || b.arc === filters.arc)
    .filter((b) => !filters.type || b.types.includes(filters.type))
    .filter((b) => !filters.character || findableCharacters(b, progress, lookup).some((p) => p.id === filters.character))
    .filter((b) => !filters.ability || meaningfulAbilities(b, progress).includes(filters.ability))
    .sort((x, y) => (pool ? pool.get(x.id)!.rank - pool.get(y.id)!.rank : 0) || x.editorial.priority - y.editorial.priority || x.span.from - y.span.from)
    .map((b) => pool?.get(b.id)?.card ?? cardOf(b, progress, lookup));
}

export interface Facet { id: string; label: string; count: number }
export type BrowseBy = 'character' | 'arc' | 'ability' | 'type';

/** What the reader can browse by, built from the battles they can see — never a copy of an archive. */
export function browseIndex(battles: Battle[], by: BrowseBy, progress: ReaderProgress, lookup: Lookup): Facet[] {
  const counts = new Map<string, Facet>();
  const add = (id: string, label: string) => {
    const f = counts.get(id) ?? { id, label, count: 0 };
    f.count++;
    counts.set(id, f);
  };
  for (const b of battles) {
    if (!isBattleVisible(b, progress)) continue;
    if (by === 'character') for (const p of findableCharacters(b, progress, lookup)) add(p.id, p.name);
    if (by === 'arc') add(b.arc, arcTitle(b.arc));
    if (by === 'type') for (const t of b.types) add(t, TYPE_LABEL[t]);
    if (by === 'ability') for (const id of meaningfulAbilities(b, progress)) { const a = abilityOf(id, progress, lookup); if (a.ref) add(id, a.name); }
  }
  return [...counts.values()].sort((x, y) => y.count - x.count || compareText(x.label, y.label));
}

export function featuredBattle(battles: Battle[], progress: ReaderProgress, lookup: Lookup): BattleCard | undefined {
  const pick = battles
    .filter((b) => b.editorial.featured && isBattleVisible(b, progress))
    .sort((x, y) => x.editorial.featured!.rank - y.editorial.featured!.rank)[0];
  return pick ? cardOf(pick, progress, lookup) : undefined;
}

/** Arcs and series present in the visible catalogue, for filter chips (no empty filters). */
export function filterOptions(battles: Battle[], progress: ReaderProgress) {
  const vis = battles.filter((b) => isBattleVisible(b, progress));
  return {
    series: (['naruto', 'shippuden'] as const).filter((s) => vis.some((b) => b.series.includes(s))),
    arcs: [...new Set(vis.map((b) => b.arc))].map((id) => ({ id, label: arcTitle(id) })),
    types: (Object.keys(TYPE_LABEL) as BattleType[]).filter((t) => vis.some((b) => b.types.includes(t))),
  };
}

/* ------------------------------------------------------------------ */
/* The battle itself                                                   */
/* ------------------------------------------------------------------ */

export interface RefView { chapters: number[]; episodes: { series: 'naruto' | 'shippuden'; episode: number }[] }

function refsOf(b: Battle, sources: readonly string[]): RefView {
  const chapters = [...new Set(chaptersOf(b, sources))].sort((x, y) => x - y);
  const eps = new Map<string, { series: 'naruto' | 'shippuden'; episode: number }>();
  for (const c of chapters) { const e = episodeFor(b, c); if (e) eps.set(`${e.series}:${e.episode}`, e); }
  return { chapters, episodes: [...eps.values()].sort((x, y) => x.episode - y.episode) };
}

type Shown<T> = T & { refs: RefView };

export interface ClaimView { text: string; confidence: ClaimConfidence; refs: RefView }

export interface BattleView {
  battle: Battle;
  title: string;
  masked: boolean;
  card: BattleCard;
  people: PersonView[];
  /** Phases the reader has reached (a phase opens at its first chapter). */
  phases: { id: string; title: string; where: string; from: number; to: number | null }[];
  overview: { premise: ClaimView; context: ClaimView[]; conditions: ClaimView[]; significance: ClaimView[]; hidden: number };
  objectives: { person: PersonView; text: string; refs: RefView }[];
  notes: { person: PersonView; text: string; refs: RefView }[];
  progression: { items: Shown<Omit<ProgressionEntry, 'abilities'> & { people: PersonView[]; abilities: ReturnType<typeof abilityOf>[] }>[]; hidden: number };
  tactics: { items: Shown<Omit<Tactic, 'abilities'> & { people: PersonView[]; abilities: ReturnType<typeof abilityOf>[] }>[]; hidden: number };
  interactions: { items: Shown<Omit<Interaction, 'ability'> & { user: PersonView; unlisted: boolean; ability: ReturnType<typeof abilityOf>; opponent?: PersonView; counter?: ReturnType<typeof abilityOf> }>[]; hidden: number };
  outcome: {
    result?: ClaimView;
    immediate: ClaimView[];
    later: ClaimView[];
    characters: (ClaimView & { person: PersonView })[];
    hidden: number;
  };
  sources: {
    manga: (BattleSource & { title: string | null })[];
    anime: { episode: { series: 'naruto' | 'shippuden'; episode: number }; chapters: number[]; source: string; verification: string }[];
    hidden: number;
  };
  related: {
    entities: { ref: EntityRef; name: string; reason: string }[];
    abilities: { ref: EntityRef; name: string }[];
    events: { ref: EntityRef; name: string }[];
    hidden: number;
  };
  review: { reviewed: boolean; label: string; limitations: string[]; method: string; status: Battle['editorial']['status'] };
}

function claimView(b: Battle, c: BattleClaim): ClaimView {
  return { text: c.text, confidence: c.confidence, refs: refsOf(b, c.sources) };
}

function partition<T extends { sources: readonly string[]; revealAt?: { manga?: number } }>(b: Battle, list: readonly T[], progress: ReaderProgress) {
  const shown = list.filter((x) => revealedItem(b, x, progress));
  return { shown, hidden: list.length - shown.length };
}

export function battleView(b: Battle, progress: ReaderProgress, lookup: Lookup, titleForChapter: (n: number) => string | null): BattleView | null {
  if (!isBattleVisible(b, progress)) return null;
  const person = (id: string) => personOf(b, id, progress, lookup);
  const ability = (id: string) => abilityOf(id, progress, lookup);

  const people = b.participants.filter((p) => isRevealed(joinGate(b, p.joins), progress)).map((p) => person(p.character)).filter((p) => !p.unknown);

  const ctx = partition(b, b.overview.context, progress);
  const cond = partition(b, b.overview.conditions, progress);
  const sig = partition(b, b.overview.significance, progress);
  const objectives = partition(b, b.objectives, progress);
  const notes = b.participants.filter((p) => p.note && isRevealed(joinGate(b, p.joins), progress) && revealedItem(b, p.note, progress));

  const prog = partition(b, b.progression, progress);
  const tac = partition(b, b.tactics, progress);
  const int = partition(b, b.interactions, progress);
  const imm = partition(b, b.outcome.immediate, progress);
  const lat = partition(b, b.outcome.later, progress);
  const chr = partition(b, b.outcome.characters, progress);
  const result = b.outcome.result && revealedItem(b, b.outcome.result, progress) ? claimView(b, b.outcome.result) : undefined;

  // Sources: a chapter reference is itself a spoiler, so only revealed ones are listed.
  const manga = b.sources.filter((s) => s.medium === 'manga' && s.chapter && isRevealed(chapterGate(b, s.chapter), progress))
    .sort((x, y) => x.chapter! - y.chapter!)
    .map((s) => ({ ...s, title: titleForChapter(s.chapter!) }));
  const mangaHidden = b.sources.filter((s) => s.medium === 'manga').length - manga.length;
  const shownChapters = new Set(manga.map((s) => s.chapter!));
  const anime = b.adaptation
    .map((a) => ({ episode: a.episode, chapters: a.chapters.filter((c) => shownChapters.has(c)), source: a.source, verification: a.verification }))
    .filter((a) => a.chapters.length && isRevealed({ manga: Math.max(...a.chapters), anime: a.episode }, progress))
    // An episode is listed once, with the cited chapters it adapts.
    .sort((x, y) => x.episode.episode - y.episode.episode);

  const relShown = b.related.entities.filter((r) => { const g = relatedGate(b, r); return (!g || isRevealed(g, progress)) && (() => { const e = lookup(r.ref); return !!e && isFactRevealed(e, progress); })(); });
  const events = b.events.map((id) => ({ kind: 'event' as const, id })).filter((ref) => { const e = lookup(ref); return e && isFactRevealed(e, progress); })
    .map((ref) => ({ ref, name: lookup(ref)!.name }));
  const abilities = meaningfulAbilities(b, progress).map(ability).filter((a) => a.ref).map((a) => ({ ref: a.ref!, name: a.name }));

  const phases = b.phases.filter((p) => isRevealed(chapterGate(b, p.from), progress))
    // The phase's last chapter is shown only once reached: its length is a spoiler too.
    .map((p) => ({ id: p.id, title: p.title, where: p.where, from: p.from, to: isRevealed(chapterGate(b, p.to), progress) ? p.to : null }));

  const r = reviewLabel(b);
  return {
    battle: b,
    title: titleOf(b, progress),
    masked: !!b.mask && !maskLifted(b, progress),
    card: cardOf(b, progress, lookup),
    people,
    phases,
    overview: {
      premise: claimView(b, b.overview.premise),
      context: ctx.shown.map((c) => claimView(b, c)),
      conditions: cond.shown.map((c) => claimView(b, c)),
      significance: sig.shown.map((c) => claimView(b, c)),
      hidden: ctx.hidden + cond.hidden + sig.hidden + objectives.hidden,
    },
    objectives: objectives.shown.map((o) => ({ person: person(o.participant), text: o.text, refs: refsOf(b, o.sources) })),
    notes: notes.map((p) => ({ person: person(p.character), text: p.note!.text, refs: refsOf(b, p.note!.sources) })).filter((n) => !n.person.unknown),
    progression: {
      items: prog.shown.map((p) => ({ ...p, refs: refsOf(b, p.sources), people: p.participants.map(person).filter((x) => !x.unknown), abilities: p.abilities.map(ability).filter((a) => a.ref) })),
      hidden: prog.hidden,
    },
    tactics: {
      items: tac.shown.map((t) => ({ ...t, refs: refsOf(b, t.sources), people: t.participants.map(person).filter((x) => !x.unknown), abilities: t.abilities.map(ability).filter((a) => a.ref) })),
      hidden: tac.hidden,
    },
    interactions: {
      items: int.shown.map((x) => ({
        ...x, refs: refsOf(b, x.sources), user: person(x.ability.user), unlisted: 'label' in x.ability,
        ability: 'jutsu' in x.ability ? ability(x.ability.jutsu) : { id: b.id + '/' + x.id, name: x.ability.label },
        opponent: x.against.user ? person(x.against.user) : undefined, counter: x.against.jutsu ? ability(x.against.jutsu) : undefined,
      })),
      hidden: int.hidden,
    },
    outcome: {
      result,
      immediate: imm.shown.map((c) => claimView(b, c)),
      later: lat.shown.map((c) => claimView(b, c)),
      characters: chr.shown.map((c) => ({ ...claimView(b, c), person: person(c.character) })),
      hidden: imm.hidden + lat.hidden + chr.hidden + (b.outcome.result && !result ? 1 : 0),
    },
    sources: { manga, anime, hidden: mangaHidden },
    related: {
      entities: relShown.map((x) => ({ ref: x.ref, name: lookup(x.ref)!.name, reason: x.reason })),
      abilities,
      events,
      hidden: b.related.entities.length - relShown.length,
    },
    review: { ...r, limitations: b.editorial.research.limitations, method: b.editorial.research.method, status: b.editorial.status },
  };
}

/** Everything a reader at `progress` can read in a battle, flattened — used by the spoiler sweep tests. */
export function visibleText(v: BattleView): string {
  const parts: string[] = [v.title, v.card.teaser, ...v.people.map((p) => p.name), ...v.phases.map((p) => `${p.title} ${p.where}`)];
  const o = v.overview;
  parts.push(o.premise.text, ...o.context.map((c) => c.text), ...o.conditions.map((c) => c.text), ...o.significance.map((c) => c.text));
  parts.push(...v.objectives.map((x) => `${x.person.name} ${x.text}`), ...v.notes.map((x) => `${x.person.name} ${x.text}`));
  parts.push(...v.progression.items.map((p) => `${p.title} ${p.what} ${p.why} ${p.people.map((x) => x.name).join(' ')}`));
  parts.push(...v.tactics.items.map((t) => `${t.title} ${t.explanation} ${t.condition ?? ''} ${t.people.map((x) => x.name).join(' ')}`));
  parts.push(...v.interactions.items.map((x) => [x.title, x.ability.name, x.against.label, x.mechanics, x.conditions, x.limitations, x.result, x.significance, x.user.name, x.opponent?.name].join(' ')));
  if (v.outcome.result) parts.push(v.outcome.result.text);
  parts.push(...v.outcome.immediate.map((c) => c.text), ...v.outcome.later.map((c) => c.text), ...v.outcome.characters.map((c) => `${c.person.name} ${c.text}`));
  parts.push(...v.sources.manga.map((s) => `${s.chapter} ${s.title ?? ''} ${s.evidence}`));
  parts.push(...v.related.entities.map((e) => `${e.name} ${e.reason}`), ...v.related.events.map((e) => e.name));
  parts.push(v.review.method, ...v.review.limitations);
  return parts.join('\n');
}

/** Latest chapter referenced anywhere a reader at `progress` can see (spoiler sweep). */
export function latestVisibleChapter(v: BattleView): number {
  const all: number[] = [
    ...v.overview.premise.refs.chapters,
    ...[...v.overview.context, ...v.overview.conditions, ...v.overview.significance].flatMap((c) => c.refs.chapters),
    ...v.progression.items.flatMap((p) => p.refs.chapters), ...v.tactics.items.flatMap((t) => t.refs.chapters),
    ...v.interactions.items.flatMap((x) => x.refs.chapters),
    ...(v.outcome.result?.refs.chapters ?? []), ...v.outcome.immediate.flatMap((c) => c.refs.chapters), ...v.outcome.later.flatMap((c) => c.refs.chapters),
    ...v.outcome.characters.flatMap((c) => c.refs.chapters), ...v.sources.manga.map((s) => s.chapter!),
    ...v.phases.flatMap((p) => [p.from, p.to ?? p.from]),
  ];
  return Math.max(0, ...all);
}

/** The gate of a single line — exposed for tests and the dashboard preview. */
export { gateOf };
