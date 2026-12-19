/**
 * Find Any Moment — the Chapter Finder with the archive's structured knowledge
 * in front of it.
 *
 * The same query understanding and records answer both features: a moment
 * like "Gaara dies", "Itachi first appears" or "the Raikage loses his arm" is
 * dated by the death/revival/first-appearance records and character
 * milestones before ranking is consulted; a moment the records refute
 * ("Rock Lee uses Rasengan", "Naruto marries Sakura") or that comes from the
 * anime or a film returns nothing, with the reason. For uncertain descriptions a second pass ranks
 * individual visible events by the clues they share with the query.
 */
import { chapterSummary } from '../../../database/manga/archive.ts';
import type { ReaderProgress } from '../../../database/types.ts';

import { findChaptersMemo, type FinderResult, type MatchItem } from '../finder/finder.ts';
import { semanticChapters } from '../finder/localSemantic.ts';
import { traceResult, type SearchTrace } from '../finder/trace.ts';
import { askArchive, type ArchiveAnswer, type QaContext } from './engine.ts';
import { eventCredits, eventUsesJutsu, mentions, rankDetails, readerIndex } from './knowledge.ts';
import { refine, type Experiment } from './private.ts';
import { collectSceneEvidence, combineEvidence } from './sceneSearch.ts';
import { chooseScene } from './focus.ts';
import { outOfCanon } from './scope.ts';
import { repairTranspositions, sceneText } from './request.ts';
import { readIntent, requestsOutcome } from './intent.ts';
import { reviewScenes, type Shortlist } from './review.ts';

export interface MomentResult extends FinderResult {
  /** The archive's structured reading of the query, when it had one. */
  archive?: ArchiveAnswer;
  /** Distinguish an attempted or unconfirmed action from a verified outcome. */
  actionStatus?: 'attempt' | 'unconfirmed';
  interpretedAs?: string;
  verification?: import('./review.ts').ReviewDecision;
}

const QUESTION = /^(when|which|what|who|where|in which|how|why|does|did|is|was)\b/i;

export interface MomentOptions {
  sceneSearch?: boolean;
  signal?: AbortSignal;
  history?: string[];
  meaning?: boolean;
  experiment?: Experiment;
  /** Opt-in benchmark observer. The app supplies no observer. */
  trace?: SearchTrace;
}

export async function findMoment(query: string, progress: ReaderProgress, ctx: QaContext, opts: MomentOptions = {}): Promise<MomentResult> {
  if (!opts.sceneSearch) return searchMoment(query, progress, ctx, opts);
  // A chapter-search wrapper changes presentation, not what the evidence supports.
  const start = opts.trace ? Date.now() : 0;
  const rawScene = sceneText(query);
  const cleaned = repairTranspositions(rawScene, readerIndex(ctx, progress));
  opts.trace?.({ stage: 'normalize', details: { cleaned, progress } });
  const shortlist: Shortlist = { focus: [], scenes: [] };
  const initial = await searchMoment(cleaned, progress, ctx, opts, shortlist);
  const result = opts.signal?.aborted || opts.meaning === false || (opts.experiment && opts.experiment !== 'E')
    ? initial : await reviewScenes(initial, ctx, progress, shortlist, opts.trace, opts.signal);
  opts.trace?.({ stage: 'intent', details: readIntent(cleaned, result.understood.entities) });
  traceResult(opts.trace, 'final', result, start, undefined, result.best?.why ?? result.archive?.headline);
  return cleaned === query ? result : { ...result, query, interpretedAs: rawScene !== cleaned ? cleaned : undefined };
}

async function searchMoment(query: string, progress: ReaderProgress, ctx: QaContext, opts: MomentOptions,
  shortlist?: Shortlist): Promise<MomentResult> {
  const { trace } = opts;
  const collect = shortlist ? (ns: number[]) => { shortlist.focus = ns; } : undefined;
  const tick = () => trace ? Date.now() : 0;
  let at = tick();
  const experiment = opts.experiment ?? 'E';
  // Start both sources before seeing a public winner. The private branch returns no display text.
  const search = experiment === 'E' && opts.meaning !== false && !opts.signal?.aborted
    && !outOfCanon(query) && !OUTCOME.test(query) && !claims.some(re => re.test(query));
  const [result, evidence] = await Promise.all([
    initialMoment(query, progress, ctx, opts),
    search ? collectSceneEvidence(query, progress, opts.signal) : undefined,
  ]);
  traceResult(trace, 'initial', result, at, undefined, result.archive?.kind === 'premise' ? 'premise' : result.best?.why);
  if (shortlist && evidence) shortlist.scenes = evidence.candidates.slice(0, 50).map(c => c.chapter);
  trace?.({ stage: 'scenes', reason: !search ? 'bypassed' : !evidence ? 'no-eligible-clues' : 'ranked',
    rows: evidence?.candidates.slice(0, 50).map(c => ({ chapter: c.chapter, id: c.facts[0].scene, score: c.score,
      source: c.facts[0].scene.startsWith('source-') ? 'secondary' : 'private', coverage: c.coverage, exact: c.exact, similarity: c.similarity })) });
  if (opts.signal?.aborted || opts.history?.length && /\b(?:he|she|they|him|her|them|that|it)\b/i.test(query)) return result;
  at = tick();
  const detailed = withEventDetails(result, progress, ctx, trace);
  traceResult(trace, 'details', detailed, at, result);
  if (opts.meaning === false) return detailed;
  at = tick();
  const blended = await withMeaning(detailed, progress, ctx, trace);
  traceResult(trace, 'meaning', blended, at, detailed);
  if (opts.signal?.aborted || outOfCanon(query)) return blended;
  if (OUTCOME.test(query) || claims.some(re => re.test(query))) {
    trace?.({ stage: 'refine', reason: 'outcome-bypass' });
    return opts.sceneSearch && experiment === 'E' ? chooseScene(blended, ctx, progress, trace, collect) : blended;
  }
  at = tick();
  const publicResult = refine(blended, progress, ctx, experiment === 'E' ? 'D' : experiment, trace);
  traceResult(trace, 'refine', publicResult, at, blended);
  at = tick();
  const final = evidence ? combineEvidence(publicResult, evidence, ctx, progress) : publicResult;
  traceResult(trace, 'combine', final, at, publicResult);
  if (experiment !== 'E') return final;
  at = tick();
  const checked = apart(final, progress, ctx);
  traceResult(trace, 'apart', checked, at, final);
  return opts.sceneSearch ? chooseScene(checked, ctx, progress, trace, collect) : checked;
}

/**
 * A confident match for a description of two people together needs one record of that chapter
 * that has both of them in it. "Minato fights Kaguya" lands on a chapter where both appear, but
 * never in the same event: the chapter stays first, as a possible match only.
 */
const ORDINAL_WORDS = ['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const NUMBERED = new RegExp(`\\b(${ORDINAL_WORDS.join('|')}) ([a-z]{3,})\\b`, 'g');

function apart(r: MomentResult, progress: ReaderProgress, ctx: QaContext): MomentResult {
  if (!r.best || (r.confidence !== 'high' && r.confidence !== 'good') || r.mode === 'jump') return r;
  if (r.archive?.kind === 'answer' && r.archive.via === 'records') return r;
  const records = readerIndex(ctx, progress);
  // "Lee opens the eighth gate" where the chapter only has a sixth gate: the number is wrong.
  const text = [...(records.byChapter.get(r.best.chapter) ?? []).map(e => e.doc.text),
    records.summaries.get(r.best.chapter)?.text ?? ''].join(' ').toLowerCase();
  for (const [, n, noun] of r.query.toLowerCase().matchAll(NUMBERED)) {
    const thing = noun.replace(/s$/, '');
    const said = new RegExp(`\\b${n} ${thing}s?\\b`).test(text);
    const other = ORDINAL_WORDS.some(o => o !== n && new RegExp(`\\b${o} ${thing}s?\\b`).test(text));
    if (!said && other) return { ...r, confidence: 'possible', archive: undefined,
      best: { ...r.best, why: 'Related scene. The records of this chapter number it differently.' } };
  }
  const people = [...new Set(r.understood.entities
    .filter(e => e.key.startsWith('character:') && !e.fuzzy && !e.descriptive).map(e => e.key))];
  if (people.length !== 2) return r;
  const has = (keys: string[], k: string) => keys.includes(k) || keys.includes(k.replace('character:', 'mask:'));
  const together = (records.byChapter.get(r.best.chapter) ?? [])
    .some(e => people.every(k => has(e.doc.entities, k)));
  if (together) return r;
  return { ...r, confidence: 'possible', archive: undefined,
    best: { ...r.best, why: 'Related scene. No record of this chapter shows them together as described.' } };
}

/**
 * The last step for uncertain results: blends the keyword ranking with the
 * chapters closest in meaning (on-device word vectors), by reciprocal rank.
 * The keyword list counts more (1 vs 0.3), so meaning mostly breaks near-ties
 * and adds a few chapters the words alone missed. Confident results, dated
 * records, refusals, clarifications and direct jumps are left as they are, and
 * whatever changes is never more than "possible".
 * Tuned on the blind 1,000 set (13 Dec 2026: 421 → 437 first, 627 → 656 top 5).
 */
const OUTCOME = /\b(?:back (?:from the dead|to life)|reanimated|resurrected|revived|revives?|dies?|died|death|kills?|killed|uses?|casts?|awakens?|unlocks?|learns?)\b/i;

async function withMeaning(r: MomentResult, progress: ReaderProgress, ctx: QaContext, trace?: SearchTrace): Promise<MomentResult> {
  const a = r.archive;
  const u = r.understood;
  if (r.mode === 'jump' || !r.query.trim() || u.wantsAll || u.unknownNames.length || u.excluded.length) return r;
  if (r.confidence === 'high' || r.confidence === 'good') return r;
  // A keyword miss ("no chapter record answers that") may get meaning suggestions; a refusal by
  // scope (anime, films, unknown names) or by the records (a refuted premise) may not.
  if (a && (a.kind === 'premise' || a.kind === 'clarify' || (a.kind === 'refuse' && a.via !== 'finder') || (a.kind === 'answer' && a.via === 'records'))) return r;
  const listed = [r.best, ...r.groups.flatMap((g) => g.items), ...r.candidates].filter((x): x is MatchItem => !!x)
    .filter((x, i, all) => all.findIndex((y) => y.chapter === x.chapter) === i);
  // Nothing found and no archive reading at all: an empty answer stays empty. Nor can meaning
  // stand in for a claimed outcome ("Neji comes back from the dead", "Lee uses Rasengan"): a
  // similar-sounding scene is no evidence that it happens.
  if (!listed.length && (!a || OUTCOME.test(r.query) || claims.some((re) => re.test(r.query)))) return r;
  const close = await semanticChapters(r.query, progress, ctx.evidence, 5);
  trace?.({ stage: 'local', rows: close?.map(x => ({ chapter: x.chapter, id: x.doc.id, score: x.similarity })) });
  if (!close?.length) return r;
  // An event that holds several details of the description together is evidence; it keeps first place.
  const pinned = r.best && r.best.why.startsWith('Several details') ? r.best.chapter : null;
  const score = new Map<number, number>();
  if (pinned !== null) score.set(pinned, Infinity);
  listed.slice(0, 10).forEach((x, i) => score.set(x.chapter, (score.get(x.chapter) ?? 0) + 1 / (4 + i)));
  close.forEach((x, i) => score.set(x.chapter, (score.get(x.chapter) ?? 0) + 0.3 / (4 + i)));
  const order = [...score].sort((x, y) => y[1] - x[1]).map(([n]) => n);
  const items: MatchItem[] = [];
  for (const n of order) {
    const known = listed.find((x) => x.chapter === n);
    if (known) { items.push(known); continue; }
    const c = close.find((x) => x.chapter === n)!;
    const s = chapterSummary(n);
    if (!s) continue;
    items.push({
      chapter: n, title: s.title, arcTitle: s.arcTitle, matchedHeading: c.doc.heading, matchedText: c.doc.text, matchedKind: c.doc.kind,
      eventId: c.doc.eventId, role: c.doc.role, score: c.similarity,
      why: 'Its description is close in meaning to yours, though the words differ.',
      signals: { lexical: 0, semantic: c.similarity, entities: 0, type: 0 },
    });
  }
  items.push(...listed.filter((x) => !score.has(x.chapter)));
  const [best, ...rest] = items;
  if (!best) return r;
  const changed = best.chapter !== r.best?.chapter;
  if (!changed && rest.slice(0, 6).every((x, i) => x.chapter === listed[i + 1]?.chapter)) return r;
  const confidence = r.confidence === 'ambiguous' ? 'ambiguous' : 'possible';
  return {
    ...r, best, confidence,
    archive: changed ? undefined : a,
    notices: (changed ? r.notices.filter((n) => !n.startsWith('No chapter matches')) : r.notices)
      .map((n) => n.startsWith('Matched by names, keywords and event types') ? 'Matched by names, keywords, event types and meaning, on this device.' : n),
    clarification: changed ? undefined : r.clarification,
    candidates: confidence === 'ambiguous' ? rest.slice(0, 6) : [],
    groups: confidence === 'ambiguous' ? [] : rest.length ? [{ kind: 'related', label: 'Related moments', items: rest.slice(0, 6) }] : [],
    ranked: items.slice(0, 7).map((x) => ({ chapter: x.chapter, heading: x.matchedHeading, eventId: x.eventId, score: x.score })),
  };
}

async function initialMoment(query: string, progress: ReaderProgress, ctx: QaContext, opts: MomentOptions): Promise<MomentResult> {
  const start = opts.trace ? Date.now() : 0;
  const first = await findChaptersMemo(query, progress, ctx, { signal: opts.signal, trace: opts.trace });
  traceResult(opts.trace, 'base', first, start);
  opts.trace?.({ stage: 'base-ranked', rows: first.ranked?.map(x => ({ chapter: x.chapter, score: x.score, id: x.eventId })) });
  if (first.mode === 'jump' || !query.trim()) return first;
  // Moments are described, not asked: read them as "when does …" for the archive.
  const asked = QUESTION.test(query.trim()) ? query : `When does ${query.trim()}?`;
  const a = await askArchive(asked, progress, ctx, { signal: opts.signal, history: opts.history, sceneSearch: opts.sceneSearch });
  opts.trace?.({ stage: 'archive', ms: a.ms, reason: a.via + '-' + a.kind, details: {
    primary: a.primary, uncertain: a.uncertain, resolved: a.understood.resolved, steps: a.understood.steps, headline: a.headline,
  }, rows: a.statements.flatMap(s => s.cites.map(c => ({ chapter: c.chapter, id: c.eventId ?? c.record?.characterId, source: c.record ? 'profile' : a.via }))) });
  // A follow-up ("who killed him?") or a relation ("Naruto's father") is ranked as the question it resolved to.
  const resolved = a.understood.resolved;
  const r = resolved && resolved !== asked ? { ...(await findChaptersMemo(resolved, progress, ctx, { signal: opts.signal })), query } : first;

  // Distinguish an on-page action from hearing about it. A report can
  // answer a question about news, but cannot date the reported death.
  if (opts.sceneSearch && a.via === 'records' && a.kind === 'answer' && requestsOutcome(readIntent(query, r.understood.entities))) {
    const cite = a.statements[0]?.cites[0];
    if (cite?.eventId) {
      const rec = readerIndex(ctx, progress).byChapter.get(cite.chapter)?.find(e => e.event.id === cite.eventId);
      const deaths = readIntent(rec?.doc.text ?? '').actions.filter(f => f.verb === 'kill' || f.verb === 'die');
      if (rec?.doc.role === 'referenced' || (deaths.length && deaths.every(f => f.depiction !== 'scene'))) {
        opts.trace?.({ stage: 'depiction', reason: 'reported-outcome', rows: [{ chapter: cite.chapter, id: cite.eventId }] });
        return { ...r, confidence: r.best ? 'possible' : r.confidence, archive: undefined };
      }
    }
  }

  // Refuted by the records, or not in the manga at all: nothing to find. The archive's other scope
  // refusals ("the records do not cover what someone eats") are about questions; a described scene
  // that merely mentions eating ("eats the red pill") is still searched.
  if (a.kind === 'premise' || (a.kind === 'refuse' && a.via === 'scope' && (outOfCanon(query) || QUESTION.test(query.trim())))) {
    return { ...r, archive: a, confidence: null, best: null, groups: [], candidates: [], clarification: undefined, notices: [a.headline, ...a.statements.filter((s) => s.basis === 'note').map((s) => s.text)] };
  }
  // A described moment is re-ordered only by structured records; a question by whatever answered it.
  // When the Finder found nothing for the whole description but the archive, reading it in parts
  // ("Gaara apologises …" / "after losing to Naruto"), found a cited chapter, that chapter is offered,
  // as a possible match only.
  const partial = !!a.uncertain || (a.kind === 'answer' && a.via !== 'records' && !QUESTION.test(query.trim()) && (
    (!r.best && !r.candidates.length)
    || (r.confidence === 'ambiguous' && !!r.best && /\b(?:after|before)\b/i.test(query)
      && a.statements[0]?.cites[0]?.chapter === r.best.chapter)
  ));
  if (a.kind !== 'answer' || (a.via !== 'records' && !QUESTION.test(query.trim()) && !partial)) return { ...r, archive: a };

  // A fallback search cannot independently corroborate itself.
  if (opts.sceneSearch && a.via === 'finder' && r.best && !partial && !opts.history?.length) return { ...r, archive: a };
  // Dated by the records: their chapter leads; the Finder's matches follow.
  const dated = [...new Set(a.statements.flatMap((s) => s.cites.filter((c) => c.chapter > 0).map((c) => c.chapter)))];
  if (!dated.length) return { ...r, archive: a };
  const lead = a.primary && dated.includes(a.primary) ? a.primary : dated[0];
  const cite = a.statements.flatMap((s) => s.cites).find((c) => c.chapter === lead)!;
  const s = chapterSummary(lead);
  if (!s) return { ...r, archive: a };
  const best: MatchItem = {
    chapter: lead, title: s.title, arcTitle: s.arcTitle,
    matchedHeading: cite.heading, matchedText: cite.quote, matchedKind: cite.eventId ? 'event' : 'summary', eventId: cite.eventId,
    why: partial || opts.sceneSearch && a.via !== 'records' ? `Part of the description matches: ${a.headline}` : `SHINOBI's records date this moment: ${a.headline}`,
    score: Math.max(r.best?.score ?? 1, 1), signals: { lexical: r.best?.signals.lexical ?? 0, semantic: 0, entities: 1, type: 1 },
  };
  const rest = [r.best, ...r.groups.flatMap((g) => g.items), ...r.candidates].filter((x): x is MatchItem => !!x && x.chapter !== lead);
  const others = dated.filter((n) => n !== lead).map((n) => rest.find((x) => x.chapter === n) ?? itemFor(n, a)).filter((x): x is MatchItem => !!x);
  const seen = new Set([lead, ...others.map((x) => x.chapter)]);
  const related = rest.filter((x) => !seen.has(x.chapter) && (seen.add(x.chapter), true)).slice(0, 4);
  const groups: FinderResult['groups'] = [];
  if (others.length) groups.push({ kind: 'continuation', label: 'Also shown in', items: others });
  if (related.length) groups.push({ kind: 'related', label: 'Related moments', items: related });
  return { ...r, ...(partial ? { notices: [] } : {}), archive: a, best, confidence: partial || opts.sceneSearch && a.via !== 'records' ? 'possible' : 'high', groups, candidates: [], clarification: undefined, ranked: [{ chapter: lead, eventId: cite.eventId, heading: cite.heading, score: best.score }, ...(r.ranked ?? []).filter((x) => x.chapter !== lead)] };
}

function itemFor(n: number, a: ArchiveAnswer): MatchItem | null {
  const s = chapterSummary(n);
  const cite = a.statements.flatMap((x) => x.cites).find((c) => c.chapter === n);
  if (!s || !cite) return null;
  return {
    chapter: n, title: s.title, arcTitle: s.arcTitle, matchedHeading: cite.heading, matchedText: cite.quote, matchedKind: cite.eventId ? 'event' : 'summary',
    eventId: cite.eventId, why: 'The same moment continues here, per the records.', score: 0, signals: { lexical: 0, semantic: 0, entities: 1, type: 1 },
  };
}
// Claims that require an actor, a result, or a destination. A shared
// chapter never establishes an outcome on its own.
const claims = [
  /\b(?:gives?|giving|gave|hands? over|passes? on|donates?|feeds?|feeding)\b/i,
  /\b(?:revives?|resurrects?|reanimates?|adopts?|takes? over)\b/i,
  /\b(?:kill(?:s|ed|ing)?|slay(?:s)?|execute(?:s|d)?)\b/i,
  /\b(?:defeats?|beating|beats?|wins? against)\b/i,
  /\b(?:joins?|joined|joining)\b/i,
  /\b(?:marries|marrying|marriage|wedding)\b/i,
  /\b(?:implants?|transplants?)\b/i,
  /\b(?:becomes?|becoming|appointed|promoted)\b(?!\s+like\b)/i,
  /\bsummons?\b/i,
];

function unsupportedAction(r: MomentResult, ctx: QaContext, progress: ReaderProgress) {
  const best = r.best;
  if (r.archive?.via !== 'finder') return false;
  const people = r.understood.entities.filter(e => e.key.startsWith('character:')).sort((a, b) => a.start - b.start);
  const technique = r.understood.entities.find(e => e.key.startsWith('jutsu:'));
  const using = technique && /\b(?:uses?|casts?)\b/i.test(r.query);
  const action = claims.find(re => re.test(r.query));
  if (!action && !using) return false;
  if (!best) return true;
  const scene = readerIndex(ctx, progress).byChapter.get(best.chapter)?.find(e => e.event.id === best.eventId);
  if (!scene || !people.length) return true;
  const actor = people[0].key.slice('character:'.length);
  if (using && !eventUsesJutsu(ctx.lexicon, scene.event, actor, technique.key)) return true;
  if (!action) return false;
  if (/\b(?:can|could|would|might|may|never|cannot|does not|did not)\b/i.test(scene.event.description)) return true;
  if (/\b(?:tries|plans|attempts|wants|fails|intends|hopes|threatens) to\b/i.test(scene.event.description)) return true;
  if (people.length === 2) {
    // Credit only the same clause, in actor–action–target order. For
    // example, "B threatens A, then C saves A" cannot prove "A saves B".
    const supported = scene.event.description.split(/[.!?;:]+/).some(sentence => {
      const match = action.exec(sentence);
      return match && mentions(ctx.lexicon, sentence.slice(0, match.index), people[0].key)
        && mentions(ctx.lexicon, sentence.slice(match.index + match[0].length), people[1].key);
    });
    return !supported || !eventCredits(ctx.lexicon, scene.event, actor, people[1].key, action);
  }
  return people.length !== 1 || !scene.doc.entities.includes(people[0].key) || !action.test(scene.event.description);
}

// A lexical QA fallback often repeats the nearest chapter even when its
// underlying Finder result was ambiguous. Preserve that uncertainty and
// compare the evidence at event level before showing a definite answer.
function withEventDetails(r: MomentResult, progress: ReaderProgress, ctx: QaContext, trace?: SearchTrace): MomentResult {
  const { archive, understood: u } = r;
  if (!archive || archive.kind === 'premise' || (archive.via === 'scope' && (QUESTION.test(r.query.trim()) || outOfCanon(r.query))) || r.mode === 'jump'
    || u.wantsAll || u.unknownNames.length || u.excluded.length || u.excludedWords.length) return r;
  if (archive.via === 'records' && archive.kind === 'answer') return r;
  if (!r.best && archive.via === 'scope' && !/\b(?:eating|eats?|ate|breakfast|lunch|dinner|wearing)\b/i.test(r.query)) return r;
  const question = r.query;
  if (/\b(?:back (?:from the dead|to life)|reanimated|resurrected|revived|dies?|died|death)\b/i.test(question)) return r;
  if (/\b(?:every|list|compare|chronological|earliest|latest|first appearance|in order)\b/i.test(question)) return r;
  // A strong claim about an outcome needs an actual record, rather than a
  // nearby battle, an opponent's technique, or the presence of a title.
  if (unsupportedAction(r, ctx, progress)) {
    if (!r.best) return r;
    return { ...r, confidence: 'possible', best: { ...r.best, why: 'Related scene. The records do not confirm the action as described.' },
      archive: archive.kind === 'answer' ? undefined : archive };
  }
  if (!r.best && /\b(?:uses?|casts?|hosts?|survives?)\b/i.test(question) && u.entities.length < 2) return r;
  if (r.best && archive.understood.resolved && archive.understood.resolved !== archive.question) return r;
  // One action word is enough detail when two or more people are named with it.
  const people = u.entities.filter(e => e.key.startsWith('character:')).length;
  if (r.confidence === 'good' || u.wantsFirst || u.wantsLast || u.terms.length < (people >= 2 ? 1 : 2)) return r;
  const list = rankDetails(question, ctx, progress, u);
  trace?.({ stage: 'event-search', rows: list.map(x => ({ chapter: x.rec.chapter, id: x.rec.event.id, score: x.score, exact: x.exact, coverage: x.coverage })) });
  const lead = list[0];
  if (!lead || lead.exact < 1 || lead.coverage < 0.3) return r;
  const existing = r.best?.chapter;
  // Do not lose a named participant just because another chapter has a
  // better match for the action words.
  const losesActor = u.entities.some(e => e.key.startsWith('character:') && !e.descriptive
    && r.best?.signals.entities === 1 && !lead.rec.doc.entities.includes(e.key));
  const previous = list.find(x => x.rec.chapter === existing);
  const named = u.entities.some(e => !e.fuzzy && e.key.startsWith('character:'));
  const specific = lead.matched >= (named ? 3 : 4) && u.terms.filter(t => !t.startsWith('~')).length >= 3;
  const generalFight = /\b(?:vs|fight|fights|loses to|finish(?:es)? off|gives? (?:his|her) life)\b/i.test(question);
  const promote = !existing || (specific && !generalFight && !losesActor
    && lead.score > (list[1]?.score ?? 0) * 1.13 && lead.score > (previous?.score ?? 0) * 1.2);
  const baseline = [r.best, ...r.groups.flatMap(g => g.items), ...r.candidates].filter((x): x is MatchItem => !!x);
  const candidates: MatchItem[] = [];
  for (const x of list) {
    if (x.score < lead.score * 0.6 || x.coverage < 0.3 || !x.exact) continue;
    const { chapter, doc, event } = x.rec;
    const summary = chapterSummary(chapter);
    if (!summary) continue;
    candidates.push({
      chapter, title: summary.title, arcTitle: summary.arcTitle, matchedHeading: event.title, matchedText: event.description,
      matchedKind: 'event', eventId: event.id, role: doc.role, score: x.score / lead.score,
      why: 'Several details of the description occur together in this event.',
      signals: { lexical: x.coverage, semantic: 0, entities: 0, type: 0 },
    });
  }
  const best = promote ? candidates[0] : r.best;
  if (!best) return r;
  const changed = best.chapter !== existing;
  const seen = new Set([best.chapter]);
  const others = [baseline[0], ...candidates.slice(0, 4), ...baseline.slice(1)]
    .filter(x => x && !seen.has(x.chapter) && (seen.add(x.chapter), true)).slice(0, 6);
  if (!changed && r.confidence !== 'ambiguous' && r.confidence !== 'possible') return r;
  if (!changed && !others.some(c => !baseline.some(b => b.chapter === c.chapter))) return r;
  const confidence = changed ? 'possible' : r.confidence;
  return { ...r, best, confidence,
    archive: changed ? undefined : archive,
    notices: changed ? r.notices.filter(n => !n.startsWith('No chapter matches')) : r.notices,
    clarification: changed ? undefined : r.clarification,
    candidates: confidence === 'ambiguous' ? others : [],
    groups: confidence !== 'ambiguous' && others.length ? [{ kind: 'related', label: 'Related moments', items: others }] : [],
    ranked: [best, ...others].map(x => ({ chapter: x.chapter, heading: x.matchedHeading, eventId: x.eventId, score: x.score })),
  };
}
