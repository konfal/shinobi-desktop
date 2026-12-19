/**
 * The Chapter Finder: describe a moment, get the chapters where it happens.
 *
 * Pipeline (all on device; semantic is an optional extra signal):
 *  1. Spoiler pre-filter   — only documents the reader may see (documents.ts).
 *  2. Understanding        — entities (gated, masked), intents, terms (understand.ts).
 *  3. Lexical retrieval    — BM25 over stems + concept tokens, IDF from the
 *                            reader's own document set.
 *  4. Semantic retrieval   — optional embedding hits, fused by reciprocal rank.
 *  5. Structured scoring   — entity overlap, event-type match, event role
 *                            (occurs > continues > referenced), unit precision
 *                            (authored event > summary > cited record > title).
 *  6. Chapter aggregation  — best document per chapter + support from others.
 *  7. Context              — same-thread chapters become earlier context,
 *                            continuation or resolution, only when the data says so.
 *  8. Calibration          — confidence from score, margin and entity coverage;
 *                            nothing is returned below the reliability floor.
 * Explanations are assembled from the stored records — no generated prose.
 */
import { finish } from './steps.ts';
import { chapterSummary } from '../../../database/manga/archive.ts';
import type { EvidenceLink } from '../../../database/manga/evidence.ts';
import type { EventRole } from '../../../database/manga/schema.ts';
import { isChapterRevealed, revealedRanges } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';

import { editDistance } from '../../search/search.ts';

import { allDocuments, readerDocuments, type SearchDocument } from './documents.ts';
import { conceptsOf, normalize, tokens } from './text.ts';
import { SemanticError, type SemanticHit, type SemanticProvider } from './semantic.ts';
import { understand, type Understanding } from './understand.ts';
import type { Lexicon } from './vocabulary.ts';
import type { SearchTrace } from './trace.ts';

export type Confidence = 'high' | 'good' | 'possible' | 'ambiguous';

// Keep a small set of spoiler-filtered chapter IDs for later scene review.
// The reliability floor still controls Finder results. Neither raw documents
// nor hidden search text become part of a response. Memo hits use the same list.
const preliminary = new WeakMap<Understanding, number[]>();
export function preliminaryChapters(query: Understanding): readonly number[] {
  return preliminary.get(query) ?? [];
}
export type GroupKind = 'earlier-context' | 'continuation' | 'resolution' | 'related';

export interface MatchItem {
  chapter: number;
  title: string | null;
  arcTitle: string;
  /** The unit that matched, for highlighting. */
  matchedHeading: string;
  matchedText: string;
  matchedKind: SearchDocument['kind'];
  eventId?: string;
  role?: EventRole | 'evidenced';
  /** Why this chapter matches — assembled from stored data only. */
  why: string;
  score: number;
  /** Signals behind the score, for the UI and for evaluation. */
  signals: { lexical: number; semantic: number; entities: number; type: number };
}

export interface FinderResult {
  query: string;
  understood: Understanding;
  mode: 'jump' | 'hybrid' | 'lexical';
  confidence: Confidence | null;
  best: MatchItem | null;
  groups: { kind: GroupKind; label: string; items: MatchItem[] }[];
  /** Other candidates when the query is ambiguous or a list was asked for. */
  candidates: MatchItem[];
  /** One targeted question when several readings are plausible. */
  clarification?: { question: string; options: { label: string; chapter: number }[] };
  /** The top chapters as ranked, before grouping (for callers that apply their own constraints). */
  ranked?: { chapter: number; eventId?: string; heading: string; score: number }[];
  /** Honest notes: semantic unavailable, unknown names, nothing reliable… */
  notices: string[];
  ms: number;
}

export interface FinderContext {
  lexicon: Lexicon;
  evidence: Map<number, EvidenceLink[]>;
  semantic?: SemanticProvider | null;
}

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

const K1 = 1.2;
const B = 0.6;

const UNIT_WEIGHT: Record<SearchDocument['kind'], number> = { event: 1, summary: 0.8, evidence: 0.62, title: 0.55 };
const ROLE_WEIGHT: Record<EventRole | 'evidenced', number> = { occurs: 1, introduced: 0.95, resolved: 0.95, continues: 0.82, evidenced: 0.78, referenced: 0.55 };

interface Scored { doc: SearchDocument; lexical: number; semantic: number; entities: number; type: number; total: number }

/** Per document set: term frequencies, document frequencies and postings — built once, reused by every query. */
export interface Prepared {
  tf: Map<string, number>[];
  len: number[];
  avg: number;
  df: Map<string, number>;
  postings: Map<string, number[]>;
  /** Entity key → indexes of documents that carry it. */
  entityPostings: Map<string, number[]>;
  vocab: Set<string>;
  byId: Map<string, number>;
  /** Every index token of a chapter's documents together (events, overview, cited records, title). */
  chapterTokens: Map<number, Set<string>>;
}
const preparedCache = new WeakMap<SearchDocument[], Prepared>();

export function prepare(docs: SearchDocument[]): Prepared {
  return finish(prepareSteps(docs));
}

export function* prepareSteps(docs: SearchDocument[]): Generator<void, Prepared> {
  const hit = preparedCache.get(docs);
  if (hit) return hit;
  const tf: Map<string, number>[] = [];
  const len: number[] = [];
  const df = new Map<string, number>();
  const postings = new Map<string, number[]>();
  const entityPostings = new Map<string, number[]>();
  const byId = new Map<string, number>();
  const chapterTokens = new Map<number, Set<string>>();
  for (let i = 0; i < docs.length; i++) {
    if (i && i % 24 === 0) yield;
    const d = docs[i]!;
    byId.set(d.id, i);
    let ct = chapterTokens.get(d.chapter);
    if (!ct) { ct = new Set(); chapterTokens.set(d.chapter, ct); }
    for (const t of d.tokens) ct.add(t);
    const m = new Map<string, number>();
    for (const t of d.tokens) m.set(t, (m.get(t) ?? 0) + 1);
    tf.push(m);
    len.push(d.tokens.length);
    for (const t of m.keys()) {
      df.set(t, (df.get(t) ?? 0) + 1);
      const p = postings.get(t);
      if (p) p.push(i); else postings.set(t, [i]);
    }
    for (const k of new Set(d.entities)) {
      const p = entityPostings.get(k);
      if (p) p.push(i); else entityPostings.set(k, [i]);
    }
  }
  const avg = len.reduce((s, x) => s + x, 0) / (docs.length || 1) || 1;
  const p: Prepared = { tf, len, avg, df, postings, entityPostings, vocab: new Set(df.keys()), byId, chapterTokens };
  preparedCache.set(docs, p);
  return p;
}

function bm25(docs: SearchDocument[], terms: string[]): Map<string, number> {
  const out = new Map<string, number>();
  if (!terms.length) return out;
  const P = prepare(docs);
  const N = docs.length || 1;
  const acc = new Map<number, number>();
  for (const t of new Set(terms)) {
    const n = P.df.get(t);
    if (!n) continue;
    const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
    // Concept tokens (~death…) are broad: count them at half weight.
    const w = t.startsWith('~') ? 0.5 : 1;
    for (const i of P.postings.get(t)!) {
      const f = P.tf[i].get(t)!;
      acc.set(i, (acc.get(i) ?? 0) + w * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + B * (P.len[i] / P.avg)))));
    }
  }
  for (const [i, s] of acc) if (s > 0) out.set(docs[i].id, s);
  return out;
}

function entityScore(doc: SearchDocument, u: Understanding): number {
  if (!u.entityKeys.length) return 0;
  const have = new Set(doc.entities);
  let hits = 0;
  let total = 0;
  for (const alts of u.entityKeys) {
    // A place adds candidates and its name counts as a word, but it is not scored like a
    // person: events rarely tag where they happen, so requiring it would penalise the scene.
    const w = alts.every((k) => k.startsWith('place:')) ? 0 : 1;
    total += w;
    if (!alts.some((k) => have.has(k))) continue;
    // Asked about "the masked man": a scene where that person is unmasked fits only partly.
    const mask = alts.find((k) => k.startsWith('mask:'));
    // Not when the question also names the person outright ("the masked man is revealed to be Obito").
    const person = mask ? `character:${mask.slice('mask:'.length)}` : '';
    const named = !!mask && u.entityKeys.some((g) => g !== alts && g.includes(person));
    let credit = mask && !named && !have.has(mask) && !(mask.slice('mask:'.length) in doc.masks) ? 0.6 : 1;
    // Only mentioned in that chapter, not on the page: the scene is about them, not with them.
    const ch = alts.find((k) => k.startsWith('character:'));
    if (ch && doc.present && !alts.some((k) => doc.present!.includes(k))) credit = Math.min(credit, 0.5);
    hits += credit * w;
  }
  return total ? hits / total : 0;
}

function typeScore(doc: SearchDocument, u: Understanding): number {
  if (!u.intents.length || !doc.eventType) return 0;
  const want = new Set(u.intents.map((i) => i.type));
  if (want.has(doc.eventType)) return 1;
  // Near neighbours: a first meeting is often an introduction; a death is often the end of a battle.
  const near: Record<string, string[]> = {
    'first-meeting': ['introduction', 'relationship'], introduction: ['first-meeting'], revelation: ['conversation', 'flashback'],
    conversation: ['revelation', 'relationship'], death: ['battle'], battle: ['death', 'technique'], training: ['technique'], political: ['decision'],
  };
  return [...want].some((w) => near[w]?.includes(doc.eventType!)) ? 0.5 : 0;
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

interface FinderOptions { limit?: number; signal?: AbortSignal; trace?: SearchTrace }

export async function findChapters(query: string, progress: ReaderProgress, ctx: FinderContext, opts: FinderOptions = {}): Promise<FinderResult> {
  const t0 = Date.now();
  // 1. Spoiler pre-filter — before anything else looks at content.
  const docs = readerDocuments(allDocuments(ctx.evidence), progress);
  const u = understand(query, ctx.lexicon, progress, prepare(docs).vocab);
  opts.trace?.({ stage: 'understand', ms: Date.now() - t0, details: {
    entities: u.entities.map(e => ({ key: e.key, span: [e.start, e.end], fuzzy: e.fuzzy })),
    intents: u.intents, terms: u.terms, unknown: u.unknownNames, excluded: u.excludedWords,
    first: u.wantsFirst, last: u.wantsLast, all: u.wantsAll, period: u.period,
  } });
  const notices: string[] = [];
  const base = { query, understood: u, groups: [], candidates: [], notices } as const;

  // 0. Direct jump ("#437") — deterministic, no retrieval.
  if (u.chapterNumber !== undefined) {
    const n = u.chapterNumber;
    if (n < 1 || n > 700) return { ...base, mode: 'jump', confidence: null, best: null, groups: [], candidates: [], notices: [`There is no chapter ${n}. Chapters run from 1 to 700.`], ms: Date.now() - t0 };
    if (!isChapterRevealed(n, progress)) return { ...base, mode: 'jump', confidence: null, best: null, groups: [], candidates: [], notices: [`Chapter ${n} is beyond your spoiler setting.`], ms: Date.now() - t0 };
    const s = chapterSummary(n)!;
    return {
      ...base, mode: 'jump', confidence: 'high', groups: [], candidates: [], notices: [], ms: Date.now() - t0,
      best: { chapter: n, title: s.title, arcTitle: s.arcTitle, matchedHeading: s.title ?? `Chapter ${n}`, matchedText: s.teaser ?? '', matchedKind: 'title', why: `You asked for chapter ${n} directly.`, score: 1, signals: { lexical: 0, semantic: 0, entities: 0, type: 0 } },
    };
  }

  if (!docs.length) return { ...base, mode: 'lexical', confidence: null, best: null, groups: [], candidates: [], notices: ['Nothing is unlocked yet at your spoiler setting.'], ms: Date.now() - t0 };

  // 2–3. Lexical.
  // Names the reader typed count as words too ("Itachi" in a title); nicknames ("Yellow Flash") do not, or a
  // scene that happens to use the nickname would outrank the moment itself.
  const normalizedQuery = normalize(query);
  const typedNames = u.entities.flatMap((e) => {
    const said = e.corrected ?? e.matched; // a misspelt name counts as the name the reader meant
    if (normalize(e.label).includes(said)) return said.split(' ');
    // A title the person takes on is what the question is about ("Naruto becomes the Seventh
    // Hokage", "Gaara is made Kazekage"): there its words describe the scene, not just the person.
    return BECOMES.test(normalizedQuery.replace(said, '\u0000')) ? said.split(' ') : [];
  });
  const lexical = bm25(docs, u.terms.concat(typedNames));
  const maxLex = Math.max(0, ...lexical.values());

  // 4. Semantic (optional; failures fall back silently to lexical, with a notice).
  let semantic = new Map<string, number>();
  let mode: FinderResult['mode'] = 'lexical';
  if (ctx.semantic) {
    try {
      const hits: SemanticHit[] = await ctx.semantic.search(query, revealedRanges(progress), 40, opts.signal);
      const allowed = new Set(docs.map((d) => d.id));
      // Never trust the server blindly: anything outside the reader's documents is dropped.
      semantic = new Map(hits.filter((h) => allowed.has(h.docId)).map((h, i) => [h.docId, Math.max(0, h.similarity) * (1 / (1 + i * 0.02))]));
      mode = 'hybrid';
    } catch (e) {
      // Always fall back to on-device matching, but never hide a broken
      // deployment behind "unavailable right now" (Issue F): a refused key or
      // a missing function will not fix itself by trying again.
      const kind = e instanceof SemanticError ? e.kind : 'network';
      if (kind === 'auth' || kind === 'config') {
        console.warn(`[finder] semantic search is misconfigured (${e instanceof Error ? e.message : String(e)}); using on-device matching`);
        notices.push(kind === 'auth'
          ? 'Semantic matching is switched on but the server refused this app, so results use keyword and entity matching only.'
          : 'Semantic matching is switched on but not set up on the server, so results use keyword and entity matching only.');
      } else {
        notices.push('Semantic matching is unavailable right now, so results use keyword and entity matching only.');
      }
    }
  }

  // 5. Structured scoring.
  const scored: Scored[] = [];
  const ROLE_IN_QUERY = u.wantsFirst;
  const normQuery = normalize(query);
  // "X dies" / "X is revived": the event must happen TO X, not merely involve X.
  const subjectIntent = u.intents.find((i) => SUBJECT_INTENTS.has(i.type));
  const characterKeys = u.entityKeys.filter((alts) => alts.some((k) => k.startsWith('character:') || k.startsWith('mask:')));
  const subjectKeys = subjectIntent && characterKeys.length === 1 ? new Set(characterKeys[0]) : null;
  // "Gaara's uncle tries to kill him": a possessive relative is the one acting, so
  // the named character is not the subject of the death/revival being asked about.
  const relativeActs = /['’]s (uncle|aunt|father|mother|dad|mom|mum|brother|sister|son|daughter|teacher|master|student|grandfather|grandmother)\b/i.test(query);
  // Naming a character whose masked identity the reader has not reached must not
  // surface the masked scenes at all — not even on other grounds — or the
  // result itself would pair the name with the mask.
  const namedButMasked = new Set(u.entityKeys.flat().filter((k) => k.startsWith('character:')).map((k) => `mask:${k.slice('character:'.length)}`));
  // Words of the question that a heading would have to carry: content terms and the names used.
  // The heading must carry every content word and at least one of the names ("Kaguya sealed").
  const headingTerms = [...new Set(u.terms.filter((t) => !t.startsWith('~') && !['first', 'time', 'use', 'uses', 'get', 'gets'].includes(t)))];
  const headingNames = [...new Set(u.entities.flatMap((e) => tokens(e.label).filter((t) => !t.startsWith('~'))))];
  // Only documents with some signal can score: lexical or semantic hits, a named
  // entity, or a chapter title (exact-title matching). Gathered from the index.
  const P = prepare(docs);
  const cand = new Set<number>();
  for (const id of lexical.keys()) cand.add(P.byId.get(id)!);
  for (const id of semantic.keys()) cand.add(P.byId.get(id)!);
  for (const k of u.entityKeys.flat()) for (const i of P.entityPostings.get(k) ?? []) cand.add(i);
  docs.forEach((d, i) => { if (d.kind === 'title') cand.add(i); });
  for (const i of [...cand].sort((a, b) => a - b)) {
    const d = docs[i];
    if (namedButMasked.size && d.entities.some((k) => namedButMasked.has(k))) continue;
    let lex = maxLex ? (lexical.get(d.id) ?? 0) / maxLex : 0;
    // An exact chapter title in the query is a precise signal on its own.
    if (d.kind === 'title' && d.text.length > 6) {
      const t = normalize(d.text);
      if (normQuery === t || normQuery.replace(/^(chapter|the chapter) /, '') === t) lex = 3; // the whole query is a title
      else if (t.split(' ').length >= 3 && normQuery.includes(t)) lex = Math.max(lex, 1.6);
    }
    const sem = semantic.get(d.id) ?? 0;
    let ent = entityScore(d, u);
    let typ = typeScore(d, u);
    if (subjectKeys && d.eventType === subjectIntent!.type && !relativeActs && !(d.subject && subjectKeys.has(d.subject))) { typ = 0; ent *= 0.5; }
    if (subjectKeys && relativeActs && d.eventType === subjectIntent!.type && d.subject && subjectKeys.has(d.subject)) { typ = 0; ent *= 0.5; }
    if (lex === 0 && sem === 0 && ent === 0) continue;
    // Entities matter most; text similarity carries descriptions without names.
    let s = 0.42 * Math.min(lex, 1) + (lex > 1 ? 0.5 * (lex - 1) : 0) + 0.25 * sem + 0.48 * ent + 0.22 * typ;
    if (u.entityKeys.filter((alts) => !alts.every((k) => k.startsWith('place:'))).length >= 2 && ent < 1) s *= 0.75; // "X and Y" wants both
    s *= (lex >= 3 ? 1 : UNIT_WEIGHT[d.kind]) * ROLE_WEIGHT[d.role ?? 'occurs'];
    // The event's own heading says it all ("Kaguya sealed" for "Kaguya is sealed").
    if (d.kind === 'event' && headingTerms.length && headingTerms.every((w) => headingTokens(d).has(w)) && (!headingNames.length || headingNames.some((w) => headingTokens(d).has(w)))) s *= 1.15;
    // Something the reader ruled out ("not as a reanimation") counts against the unit that says it.
    if (u.excluded.length && u.excluded.some((t) => d.tokens.includes(t))) s *= 0.6;
    if (d.importance === 'critical') s *= 1.08;
    else if (d.importance === 'minor') s *= 0.92;
    // An official start is the formal declaration, even if the forces
    // only mobilise later. Ordinary "begins" queries retain their ranking.
    if (d.kind === 'event' && u.terms.includes('officially') && u.terms.includes('~begin')
      && /\b(?:declare[ds]?|declaration)\b/i.test(d.heading) && lex > 0) s *= 1.65;
    if (ROLE_IN_QUERY && d.role === 'referenced') s *= 0.7;
    scored.push({ doc: d, lexical: lex, semantic: sem, entities: ent, type: typ, total: s });
  }

  // 6. Aggregate per chapter: best unit + a little support from the chapter's other matches.
  if (opts.trace) {
    for (const kind of ['lexical', 'entities', 'semantic'] as const) {
      if (kind === 'semantic' && !ctx.semantic) continue;
      const best = new Map<number, Scored>();
      for (const s of scored) if (s[kind] > (best.get(s.doc.chapter)?.[kind] ?? 0)) best.set(s.doc.chapter, s);
      opts.trace({ stage: kind, rows: [...best.values()].sort((a, b) => b[kind] - a[kind]).slice(0, 50)
        .map(s => ({ chapter: s.doc.chapter, source: s.doc.kind, id: s.doc.id, score: s[kind] })) });
    }
  }
  // A remembered scene comes as several details ("tells him she loves him AND gets stabbed"); they are
  // often spread over the chapter's events rather than one. The chapter that has more of them — weighted
  // by how rare each word is — is the likelier scene. A detail counts when the word or one of its
  // thesaurus concepts appears anywhere in the chapter.
  const details = detailUnits(u, P);
  const detailTotal = details.reduce((acc, d) => acc + d.weight, 0);
  const detailCoverage = (n: number) => {
    const have = P.chapterTokens.get(n);
    if (!have || !detailTotal) return 0;
    return details.reduce((acc, d) => acc + (d.tokens.some((t) => have.has(t)) ? d.weight : 0), 0) / detailTotal;
  };
  const byChapter = new Map<number, Scored[]>();
  for (const s of scored) byChapter.set(s.doc.chapter, [...(byChapter.get(s.doc.chapter) ?? []), s]);
  const chapters = [...byChapter.entries()].map(([chapter, list]) => {
    list.sort((a, b) => b.total - a.total);
    const support = list.slice(1, 4).reduce((acc, x) => acc + x.total, 0);
    const base = list[0].total + 0.12 * support;
    return { chapter, top: list[0], base, score: details.length >= 2 && !u.wantsAll ? base * (1 - DETAIL_WEIGHT / 2 + DETAIL_WEIGHT * detailCoverage(chapter)) : base };
  });
  // "At the very end", "in Part I", "during the war": a soft preference for that stretch of the
  // story, not a filter — the reader's sense of when is approximate, and a strong match outside it
  // can still win.
  if (u.period) {
    const { from, to } = u.period;
    for (const c of chapters) c.score *= c.chapter >= from && c.chapter <= to ? PERIOD_IN : PERIOD_OUT;
  }
  chapters.sort((a, b) => b.score - a.score || a.chapter - b.chapter);

  // "The final battle between…": among near-equal candidates for the same entities and kind of
  // event, the latest wins — the mirror of "first" below.
  // As with "first" below, near-equal is judged on each chapter's own match, and a later chapter
  // must match the description's words about as well: one that merely involves the same people
  // ("Hashirama and Madara" as statues at the valley) does not displace the battle itself.
  if (u.wantsLast && chapters.length > 1) {
    const lead = chapters[0];
    const pool = chapters.filter((c) => c.base >= lead.base * 0.75 && c.top.entities >= lead.top.entities && c.top.type >= lead.top.type && c.top.lexical >= lead.top.lexical * 0.5);
    const latest = pool.reduce((a, b) => (b.chapter > a.chapter ? b : a), pool[0]);
    if (latest !== lead) { chapters.splice(chapters.indexOf(latest), 1); chapters.unshift(latest); }
  }

  // "First …": among near-equal candidates for the same entities, the earliest wins.
  if (u.wantsFirst && chapters.length > 1) {
    // Near-equal is judged on each chapter's own match, before detail coverage: coverage orders
    // scenes, but must not decide which earlier chapters are still in the running.
    const lead = chapters[0].base;
    // The earlier chapter must also match the rest of the question about as well:
    // "Kakashi meets his father" is not answered by Kakashi's first appearance.
    const leadLex = chapters[0].top.lexical;
    // When the question is about learning a named technique, the earliest chapter that
    // features it qualifies whatever its event type (it may be first learned mid-battle).
    const learning = u.intents.some((i) => i.type === 'training' && i.cue === 'learns');
    // An earlier chapter must share an actual word of the question with the lead, not only a
    // concept ("secret" is near "truth", but "the Mangekyō's secret" is not "the truth about Itachi").
    const QUESTION_WORDS = new Set(['first', 'time', 'times', 'last', 'ever', 'use', 'uses', 'used', 'learn', 'jutsu', 'techniqu', 'technique']);
    const literal = u.terms.filter((t) => !t.startsWith('~') && !QUESTION_WORDS.has(t));
    const hasLiteral = (n: number) => !literal.length || (byChapter.get(n) ?? []).some((x) => literal.some((t) => x.doc.tokens.includes(t)));
    const leadHasLiteral = hasLiteral(chapters[0].chapter);
    const pool = chapters.filter((c) => c.base >= lead * 0.75 && c.top.entities >= chapters[0].top.entities && (learning || c.top.type >= chapters[0].top.type) && c.top.lexical >= leadLex * 0.5 && (!leadHasLiteral || hasLiteral(c.chapter)));
    const earliest = pool.reduce((a, b) => (b.chapter < a.chapter ? b : a), pool[0]);
    if (earliest !== chapters[0]) {
      chapters.splice(chapters.indexOf(earliest), 1);
      chapters.unshift(earliest);
    }
  }

  // 8. Reliability floor.
  const FLOOR = 0.2;
  preliminary.set(u, chapters.slice(0, 50).map(c => c.chapter));
  if (u.unknownNames.length) notices.push(`SHINOBI has no record matching "${u.unknownNames.join('", "')}".`);
  // "Comes back from the dead" is also how readers describe a reanimation: a record of that person
  // being reanimated meets it (Rasa in 545-547 has no revival, only a reanimation).
  const reanimated = subjectIntent?.type === 'revival' && !!subjectKeys && scored.some((x) => x.doc.tokens.includes('~reanimate') && !!x.doc.subject && subjectKeys.has(x.doc.subject));
  const subjectUnmet = !!subjectKeys && !relativeActs && !reanimated && !scored.some((x) => x.doc.eventType === subjectIntent!.type && x.doc.subject && subjectKeys.has(x.doc.subject));
  opts.trace?.({ stage: 'before-floor', ms: Date.now() - t0, reason: !chapters.length ? 'no-signal'
    : chapters[0].score < FLOOR ? 'weak-lead' : u.unknownNames.length ? 'unrecognized' : subjectUnmet ? 'subject' : 'eligible',
    rows: chapters.slice(0, 50).map(({ chapter, top, score }) => ({
      chapter, score, id: top.doc.id, source: top.doc.kind, lexical: top.lexical, entities: top.entities, type: top.type,
    })) });
  if (!chapters.length || chapters[0].score < FLOOR || u.unknownNames.length > 0 || subjectUnmet) {
    notices.push('No chapter matches that description reliably. Try naming a character, a place or what happens.');
    return { query, understood: u, mode, confidence: null, best: null, groups: [], candidates: [], notices, ms: Date.now() - t0 };
  }

  const toItem = (c: { chapter: number; top: Scored; score: number }): MatchItem => {
    const s = chapterSummary(c.chapter)!;
    return {
      chapter: c.chapter, title: s.title, arcTitle: s.arcTitle,
      matchedHeading: c.top.doc.heading, matchedText: c.top.doc.text, matchedKind: c.top.doc.kind,
      eventId: c.top.doc.eventId, role: c.top.doc.role,
      why: explain(c.top, u, ctx.lexicon), score: Number(c.score.toFixed(3)),
      signals: { lexical: round(c.top.lexical), semantic: round(c.top.semantic), entities: round(c.top.entities), type: round(c.top.type) },
    };
  };

  // Words that only shape the question ("for the first time", "uses") are handled
  // by the intent and ordering logic; they are not description to be found in the text.
  const MODIFIER_TERMS = new Set(['first', 'time', 'times', 'last', 'ever', 'use', 'uses', 'used',
    ...(u.entities.some((e) => e.key.startsWith('jutsu:')) ? ['learn', 'jutsu', 'techniqu', 'technique'] : [])]);
  const contentTerms = u.terms.filter((t) => !t.startsWith('~') && !MODIFIER_TERMS.has(t));
  const coverageOf = (n: number) => contentTerms.filter((t) => (byChapter.get(n) ?? []).some((x) => x.doc.tokens.includes(t))).length;
  // For a nameless description, a chapter that matches several of its words beats one
  // that ranks slightly higher on a single word ("shields" alone is not "the teacher
  // who shields the boy from the traitor"): promote the closest well-covered candidate.
  if (!u.entityKeys.length && contentTerms.length >= 4 && coverageOf(chapters[0].chapter) < 2) {
    const lead = chapters[0].score;
    const better = chapters.slice(1, 10).find((c) => c.score >= lead * 0.6 && coverageOf(c.chapter) >= 2);
    if (better) { chapters.splice(chapters.indexOf(better), 1); chapters.unshift(better); }
  }
  const best = chapters[0];
  const covered = coverageOf(best.chapter);
  const termCoverage = contentTerms.length ? covered / contentTerms.length : 1;
  // "Every chapter where A and B…" is answered by the entities themselves; the
  // connecting verb ("interact", "appear together") need not be in the text.
  const listByEntities = u.wantsAll && u.entityKeys.length > 0 && best.top.entities >= 1;
  // A long description needs at least two of its words to land: one incidental
  // hit ("opens" in "leaves him open to attack") is not a match.
  // A word of the description that no record the reader can see contains ("a ramen restaurant on the
  // moon") is evidence the scene is not there: then half the words landing is not enough.
  // A misspelling ("neji dyes") is not such a word: only one with nothing close to it in the records counts.
  const unseenWords = contentTerms.filter((t) => t.length >= 5 && !P.df.has(t) && ![...P.vocab].some((v) => !v.startsWith('~') && Math.abs(v.length - t.length) <= 2 && editDistance(t, v, 2) <= 2)).length;
  const tooFewTerms = (contentTerms.length >= 4 ? covered < 2 : termCoverage < 0.25) || (unseenWords > 0 && termCoverage <= 0.5);
  if (!listByEntities && contentTerms.length >= 2 && tooFewTerms && best.top.type < 1 && best.top.semantic < 0.6) {
    opts.trace?.({ stage: 'floor', reason: 'insufficient-term-coverage', details: { covered, unseenWords, termCoverage } });
    notices.push('No chapter matches that description reliably. Try naming a character, a place or what happens.');
    return { query, understood: u, mode, confidence: null, best: null, groups: [], candidates: [], notices, ms: Date.now() - t0 };
  }
  let confidence = calibrate(chapters, u);
  if (termCoverage < 0.5 && best.top.type < 1 && confidence !== 'ambiguous') confidence = 'possible';
  // High confidence needs the matched unit's OWN words to carry the description,
  // not just chapter-level keywords ("Boruto becomes Hokage" ≠ "Naruto becomes Hokage").
  const own = new Set(tokens(`${best.top.doc.heading} ${best.top.doc.text}`));
  const ownCoverage = contentTerms.length ? contentTerms.filter((t) => own.has(t)).length / contentTerms.length : 1;
  if (ownCoverage < 0.5 && best.top.type < 1 && best.top.doc.kind !== 'title' && (confidence === 'high' || confidence === 'good')) confidence = 'possible';
  // List questions are answered in story order; with most of the archive written, a
  // pair like Itachi and Sasuke interacts in well over forty chapters.
  const limit = opts.limit ?? (u.wantsAll ? 120 : 8);

  // 7. Context from the event's thread — only categories the data supports.
  const groups: FinderResult['groups'] = [];
  const used = new Set<number>([best.chapter]);
  const thread = best.top.doc.threadId;
  if (thread) {
    const inThread = docs.filter((d) => d.threadId === thread && d.chapter !== best.chapter && d.kind === 'event');
    const pick = (pred: (d: SearchDocument) => boolean) => {
      const chs = [...new Set(inThread.filter(pred).map((d) => d.chapter))].filter((n) => !used.has(n)).sort((a, b) => a - b);
      chs.forEach((n) => used.add(n));
      return chs.map((n) => {
        const top = inThread.filter((d) => d.chapter === n).sort((a, b) => (b.importance === 'critical' ? 1 : 0) - (a.importance === 'critical' ? 1 : 0))[0];
        const sc = byChapter.get(n)?.[0];
        return toItem({ chapter: n, top: sc && sc.doc.threadId === thread ? sc : { doc: top, lexical: 0, semantic: 0, entities: 0, type: 0, total: 0 }, score: sc?.total ?? 0 });
      });
    };
    const earlier = pick((d) => d.chapter < best.chapter);
    const resolution = pick((d) => d.chapter > best.chapter && d.role === 'resolved');
    const continuation = pick((d) => d.chapter > best.chapter);
    if (earlier.length) groups.push({ kind: 'earlier-context', label: 'Earlier context', items: earlier });
    if (continuation.length) groups.push({ kind: 'continuation', label: 'Continues in', items: continuation });
    if (resolution.length) groups.push({ kind: 'resolution', label: 'Resolution', items: resolution });
  }
  // A list request keeps every chapter that contains all the named entities, in story order.
  const others = listByEntities
    ? chapters.filter((c) => !used.has(c.chapter) && c.top.entities >= 1).sort((a, b) => a.chapter - b.chapter).slice(0, limit)
    : chapters.filter((c) => !used.has(c.chapter) && c.score >= best.score * (u.wantsAll ? 0.3 : 0.45)).slice(0, limit);
  const candidates = others.map(toItem);
  if (candidates.length && !u.wantsAll && confidence !== 'ambiguous') {
    groups.push({ kind: 'related', label: 'Related moments', items: candidates.slice(0, 4) });
  }

  let clarification: FinderResult['clarification'];
  if (confidence === 'ambiguous' && !u.wantsAll) {
    const options = [best, ...chapters.slice(1, 3)].map((c) => ({ chapter: c.chapter, label: `${c.top.doc.heading} (ch. ${c.chapter})` }));
    clarification = { question: 'Several moments fit that description. Which one do you mean?', options };
  }
  if (mode === 'lexical' && !ctx.semantic) notices.push('Matched by names, keywords and event types on this device.');

  return {
    query, understood: u, mode, confidence, best: toItem(best), groups,
    candidates: u.wantsAll || confidence === 'ambiguous' ? candidates : [],
    ranked: chapters.slice(0, 20).map((c) => ({ chapter: c.chapter, eventId: c.top.doc.eventId, heading: c.top.doc.heading, score: Number(c.score.toFixed(3)) })),
    clarification, notices, ms: Date.now() - t0,
  };
}

const round = (x: number) => Number(x.toFixed(2));

/** "becomes the <title>": the title sits where the NUL marker replaced it. */
const BECOMES = /\b(become|becomes|became|becoming|named|made|appointed|inaugurated) (the )?\u0000/;

/** A chapter inside the period the reader named, and one outside it. */
const PERIOD_IN = 1.25;
const PERIOD_OUT = 0.8;

/** How much detail coverage can move a chapter: ±DETAIL_WEIGHT/2 around its own score. */
// 0.3 chosen on the benchmark (4 Dec 2026): same Recall@1 as 0, better Recall@5; 0.4 costs a QA case.
const DETAIL_WEIGHT = 0.3;
/** Words that shape the question rather than describe the scene ("the first time he uses…"). */
const NOT_DETAILS = new Set(['first', 'time', 'times', 'last', 'ever', 'use', 'uses', 'used', 'get', 'gets', 'bit', 'finally']);

/**
 * The scene details of a query: each content word with its thesaurus concepts (so "stabbed" is
 * covered by "struck down"), plus concepts that came from a phrase rather than one word ("lose an
 * arm"). Weighted by rarity in the reader's documents; words no document contains are left out,
 * since they cannot tell one chapter from another.
 */
function detailUnits(u: Understanding, P: Prepared): { tokens: string[]; weight: number }[] {
  const N = P.tf.length || 1;
  const idf = (t: string) => { const n = P.df.get(t) ?? 0; return n ? Math.log(1 + (N - n + 0.5) / (n + 0.5)) : 0; };
  const out: { tokens: string[]; weight: number }[] = [];
  const fromWords = new Set<string>();
  for (const t of u.terms) {
    if (t.startsWith('~') || NOT_DETAILS.has(t)) continue;
    const cs = conceptsOf(t);
    cs.forEach((c) => fromWords.add(c));
    const ts = [t, ...cs].filter((x) => P.df.has(x));
    if (!ts.length) continue;
    out.push({ tokens: ts, weight: Math.max(...ts.map((x) => (x.startsWith('~') ? 0.5 * idf(x) : idf(x)))) });
  }
  for (const t of u.terms) {
    if (!t.startsWith('~') || fromWords.has(t) || !P.df.has(t)) continue;
    out.push({ tokens: [t], weight: 0.5 * idf(t) });
  }
  return out;
}

const headingCache = new WeakMap<SearchDocument, Set<string>>();
/** Stems of an event heading, with the names its characters go by expanded to their words. */
function headingTokens(d: SearchDocument): Set<string> {
  let t = headingCache.get(d);
  if (!t) { t = new Set(tokens(d.heading).filter((x) => !x.startsWith('~'))); headingCache.set(d, t); }
  return t;
}

const SUBJECT_INTENTS = new Set(['death', 'revival']);

/**
 * Confidence from retrieval signals, not a magic threshold:
 * - how completely the best unit covers the named entities,
 * - whether it matches the kind of event asked about,
 * - how far it leads the next chapter that is NOT part of the same storyline.
 */
function calibrate(chapters: { chapter: number; top: Scored; score: number }[], u: Understanding): Confidence {
  const best = chapters[0];
  const rival = chapters.find((c) => c.chapter !== best.chapter && (!best.top.doc.threadId || c.top.doc.threadId !== best.top.doc.threadId));
  const margin = rival ? (best.score - rival.score) / best.score : 1;
  const coverage = u.entityKeys.length ? best.top.entities : best.top.lexical;
  const typed = !u.intents.length || best.top.type >= 1;
  const precise = best.top.doc.kind === 'event' || best.top.doc.kind === 'summary';
  if (rival && margin < 0.08 && !u.wantsAll) return 'ambiguous';
  if (coverage >= 0.99 && typed && precise && margin >= 0.2) return 'high';
  if (coverage >= 0.5 && (typed || margin >= 0.25)) return 'good';
  return 'possible';
}

/* ------------------------------------------------------------------ */
/* Explanations (grounded)                                             */
/* ------------------------------------------------------------------ */

const ROLE_TEXT: Record<EventRole | 'evidenced', string> = {
  occurs: 'happens in this chapter',
  introduced: 'begins in this chapter',
  continues: 'continues in this chapter',
  resolved: 'reaches its conclusion in this chapter',
  referenced: 'is recalled here rather than shown',
  evidenced: 'is cited to this chapter by a SHINOBI record',
};

function explain(s: Scored, u: Understanding, lex: Lexicon): string {
  const d = s.doc;
  const parts: string[] = [];
  const names = u.entities.filter((e) => u.entityKeys[u.entities.indexOf(e)].some((k) => d.entities.includes(k))).map((e) => labelFor(e.key, lex));
  if (d.kind === 'event') {
    parts.push(`The event “${d.heading}” ${ROLE_TEXT[d.role ?? 'occurs']}`);
  } else if (d.kind === 'summary') {
    parts.push('This chapter\'s overview describes it');
  } else if (d.kind === 'evidence' && d.evidence) {
    parts.push(`SHINOBI's ${d.evidence.sourceName} record (${d.evidence.where.toLowerCase()}) cites this chapter`);
  } else {
    parts.push('The chapter title matches your words');
  }
  if (names.length) parts.push(`it involves ${list(names)}`);
  if (s.type >= 1 && u.intents.length) parts.push(`it is ${article(d.eventType!)} ${typeLabel(d.eventType!)}`);
  if (s.semantic > 0.5 && !names.length) parts.push('its description closely matches how you described it');
  let out = parts.join(', and ').replace(/, and it/, ' — it');
  out = `${out.charAt(0).toUpperCase()}${out.slice(1)}.`;
  if (d.role === 'referenced') out += ' It is mentioned or recalled here, so the moment itself may be shown elsewhere.';
  return out;
}

function labelFor(key: string, lex: Lexicon): string {
  // Masked identities arrive here only as mask: keys, so a hidden name is never printed.
  return lex.labels.get(key) ?? (key.startsWith('mask:') ? 'a masked figure' : key.split(':')[1]);
}

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const article = (t: string) => (/^[aeiou]/.test(typeLabel(t)) ? 'an' : 'a');
const typeLabel = (t: string) => ({ 'first-meeting': 'first meeting', political: 'political turning point' } as Record<string, string>)[t] ?? t.replace('-', ' ');

/* ------------------------------------------------------------------ */
/* Result memo                                                         */
/* ------------------------------------------------------------------ */

const memo = new WeakMap<FinderContext, Map<string, FinderResult>>();

/**
 * `findChapters` with a small per-context memo of recent results, so one
 * question that consults the Finder several times (the archive engine, then
 * Find Any Moment) ranks each text once. Only used offline: semantic results
 * depend on the network and are never cached here.
 */
export async function findChaptersMemo(query: string, progress: ReaderProgress, ctx: FinderContext, opts: FinderOptions = {}): Promise<FinderResult> {
  if (ctx.semantic || opts.limit !== undefined || opts.trace) return findChapters(query, progress, ctx, opts);
  let m = memo.get(ctx);
  if (!m) { m = new Map(); memo.set(ctx, m); }
  const key = `${JSON.stringify(progress)}|${allDocuments(ctx.evidence).length}|${query}`;
  const hit = m.get(key);
  if (hit) return hit;
  const r = await findChapters(query, progress, ctx, opts);
  if (m.size >= 64) m.delete(m.keys().next().value!);
  m.set(key, r);
  return r;
}
