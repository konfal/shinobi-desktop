/**
 * Ask the Manga Archive — grounded answers to questions about the whole manga.
 *
 * Pipeline (all on device, deterministic, inspectable):
 *  1. Conversation   — pronouns and "what about X?" are resolved against the
 *                      previous question; nothing else is carried over.
 *  2. Scope          — film/filler/novel material and questions the records
 *                      cannot answer by nature are refused up front (scope.ts).
 *  3. Understanding  — entities via the shared lexicon (typos, aliases,
 *                      family-name order, descriptions), with shared names and
 *                      bare titles ("the Hokage") kept ambiguous.
 *  4. Decomposition  — relation chains ("Naruto's father", "the person who
 *                      killed Jiraiya") are resolved first from relationship
 *                      records and milestones; compound questions ("who dies
 *                      first, A or B") split into one retrieval per part.
 *  5. Retrieval      — structured (death/revival/first-appearance records,
 *                      event involvement) first, the Finder's hybrid ranking
 *                      for everything else.
 *  6. Composition    — every statement carries the stored text it rests on.
 *                      Headlines are assembled from record fields (chapter
 *                      numbers, names, event types) and marked "derived";
 *                      quoted event text is "canon". No prose is generated.
 *  7. Checks         — false premises are corrected from the records, missing
 *                      evidence is said plainly, ambiguity asks one question.
 */
import { chapterSummary } from '../../../database/manga/archive.ts';
import type { ReaderProgress } from '../../../database/types.ts';
import { isFactRevealed } from '../../spoilers/spoilers.ts';

import { allDocuments, readerDocuments } from '../finder/documents.ts';
import { findChaptersMemo, prepare, type FinderResult } from '../finder/finder.ts';
import { understand } from '../finder/understand.ts';
import { detectEntities, type EntityMatch } from '../finder/vocabulary.ts';
import {
  deathOf, eventCredits, eventText, eventUsesJutsu, fightThread, firstAppearance, firstMeeting, lastBattle, matchScene, mentions, milestoneMatch, readerIndex, relatives, RELATION_WORDS,
  type EventRec, type QaContext, type RecordFact, type Relation,
} from './knowledge.ts';
import { outOfCanon, unanswerableKind } from './scope.ts';
import { readIntent, requestsOutcome } from './intent.ts';

export type { QaContext } from './knowledge.ts';

/**
 * Lower-cased words for intent patterns. Unlike the search normalize(), there
 * is no romanisation folding, so "brought" stays "brought" (normalize turns
 * "ou" into "o" for Ōtsutsuki/Otsutsuki, which breaks English verb patterns).
 */
const simp = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]s\b/g, ' s').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

export type AnswerKind = 'answer' | 'refuse' | 'premise' | 'clarify';
export type Basis = 'canon' | 'derived' | 'interpretation' | 'note';

export interface Citation {
  /** Chapter the quote comes from (0 for a character record). */
  chapter: number;
  title: string | null;
  /** Event heading, "Chapter overview", or the record's name. */
  heading: string;
  /** Stored text, verbatim. */
  quote: string;
  eventId?: string;
  /** Set when the quote comes from a character record rather than a chapter. */
  record?: { characterId: string };
}

export interface Statement { text: string; basis: Basis; cites: Citation[] }

export interface Understood {
  entities: { key: string; label: string; matched: string; corrected?: string; descriptive?: boolean }[];
  /** The question as it was answered, after pronouns and relations were resolved. */
  resolved: string;
  /** Inspectable reasoning steps ("Naruto's father → Minato Namikaze (relationship record)"). */
  steps: string[];
}

export interface ArchiveAnswer {
  question: string;
  /** The citations locate a related scene without establishing the claimed outcome. */
  uncertain?: boolean;
  kind: AnswerKind;
  headline: string;
  statements: Statement[];
  understood: Understood;
  clarification?: { question: string; options: { label: string; query: string }[] };
  /** Characters and chapters the answer touches, for navigation. */
  related: { characters: { key: string; label: string }[]; chapters: number[] };
  /** Spelling corrections to offer ("Did you mean Jiraiya?"). */
  didYouMean?: string;
  /** The chapter that best answers it, when one does (the record's own chapter over its neighbours). */
  primary?: number;
  /** Where the answer came from: scope rules, structured records (milestones, relationships, events), or the Finder's ranking. */
  via: 'scope' | 'records' | 'finder';
  /** Other questions the archive can answer here. */
  alternatives: string[];
  notices: string[];
  ms: number;
}

export interface AskOptions { sceneSearch?: boolean; history?: string[]; signal?: AbortSignal }

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const titleOf = (n: number) => chapterSummary(n)?.title ?? null;
const chLabel = (n: number) => { const t = titleOf(n); return t ? `chapter ${n} (“${t}”)` : `chapter ${n}`; };
const chList = (ns: number[]) => {
  const u = [...new Set(ns)].sort((a, b) => a - b);
  if (u.length === 1) return chLabel(u[0]);
  if (u.length === 2 && u[1] === u[0] + 1) return `chapters ${u[0]}–${u[1]}`;
  return `chapters ${u.join(', ')}`;
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const uniq = <T>(xs: T[]) => [...new Set(xs)];

function citeEvent(r: EventRec): Citation {
  return { chapter: r.chapter, title: titleOf(r.chapter), heading: r.event.title, quote: r.event.description, eventId: r.event.id };
}
function citeRecord(f: RecordFact, name: string): Citation {
  return { chapter: 0, title: null, heading: `${name} · character record`, quote: f.quote, record: { characterId: f.characterId } };
}

/* ------------------------------------------------------------------ */
/* The engine                                                          */
/* ------------------------------------------------------------------ */

class Session {
  sceneSearch = false;
  readonly steps: string[] = [];
  readonly notices: string[] = [];
  readonly entities = new Map<string, Understood['entities'][number]>();
  readonly chapters = new Set<number>();
  didYouMean?: string;
  via: ArchiveAnswer['via'] = 'records';
  /** Names records use for someone ("Pain" for Nagato), shown alongside the person. */
  readonly aka = new Map<string, string>();

  readonly ctx: QaContext;
  readonly progress: ReaderProgress;
  readonly signal?: AbortSignal;
  // Written out: the test runner strips types without transforming parameter properties.
  constructor(ctx: QaContext, progress: ReaderProgress, signal?: AbortSignal) {
    this.ctx = ctx;
    this.progress = progress;
    this.signal = signal;
  }

  label(key: string): string {
    return this.ctx.lexicon.labels.get(key) ?? (key.startsWith('mask:') ? 'the masked man' : key.split(':')[1]);
  }
  /** The label, with the name the records used for them when it differs ("Pain (Nagato)"). */
  display(key: string): string {
    const aka = this.aka.get(key);
    return aka ? `${aka} (${this.label(key)})` : this.label(key);
  }
  /** Short name for headlines ("Jiraiya", "Itachi Uchiha" → "Itachi"). */
  short(key: string): string {
    const l = this.label(key);
    if (key.startsWith('mask:') || /^the /i.test(l) || /\(/.test(l)) return l.replace(/^A \((.+)\)$/, 'the $1');
    // "Rock Lee" is Lee, "Might Guy" is Guy: a first word that is an ordinary word is not the short name.
    const [first, second] = l.split(' ');
    return second && /^(rock|might|metal|killer)$/i.test(first) && first !== 'Killer' ? second : first;
  }

  detect(text: string) {
    const m = detectEntities(text, this.ctx.lexicon, this.progress, this.vocab());
    for (const e of m.matches) this.note(e);
    return m;
  }
  vocab(): Set<string> {
    // The Finder's prepared vocabulary is per reader; understand() builds it through findChapters, so reuse it.
    return vocabFor(this.ctx, this.progress);
  }
  note(e: EntityMatch) {
    if (!this.entities.has(e.key)) this.entities.set(e.key, { key: e.key, label: this.label(e.key), matched: e.matched, ...(e.corrected ? { corrected: e.corrected } : {}), ...(e.descriptive ? { descriptive: true } : {}) });
    if (e.corrected && !this.didYouMean) this.didYouMean = this.label(e.key);
  }

  async find(text: string): Promise<FinderResult> {
    return findChaptersMemo(text, this.progress, this.ctx, { signal: this.signal });
  }

  /** The best event behind a Finder result, if it matched an authored event. */
  eventOf(r: FinderResult, which = r.best): EventRec | null {
    if (!which?.eventId) return null;
    const idx = readerIndex(this.ctx, this.progress);
    return (idx.byChapter.get(which.chapter) ?? []).find((e) => e.event.id === which.eventId) ?? null;
  }
  summaryCite(n: number): Citation | null {
    const s = readerIndex(this.ctx, this.progress).summaries.get(n);
    return s ? { chapter: n, title: titleOf(n), heading: 'Chapter overview', quote: s.text } : null;
  }
}

/* vocabulary per reader (shared with the Finder's index) */
const vocabFor = (ctx: QaContext, p: ReaderProgress) => prepare(readerDocuments(allDocuments(ctx.evidence), p)).vocab;

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export async function askArchive(question: string, progress: ReaderProgress, ctx: QaContext, opts: AskOptions = {}): Promise<ArchiveAnswer> {
  const t0 = Date.now();
  const s = new Session(ctx, progress, opts.signal);
  s.sceneSearch = !!opts.sceneSearch;
  const q0 = question.trim();
  const done = (a: Omit<ArchiveAnswer, 'question' | 'understood' | 'related' | 'ms' | 'notices' | 'alternatives' | 'via'> & { alternatives?: string[] }, resolved = q0): ArchiveAnswer => {
    for (const st of a.statements) for (const c of st.cites) if (c.chapter) s.chapters.add(c.chapter);
    // Same words whether the topic is unknown or simply later than the reader, so the reply cannot spoil.
    if ((a.kind === 'refuse' || a.kind === 'premise') && progress.mode !== 'full' && s.via !== 'scope') {
      s.notices.push('Answers only cover the chapters your spoiler setting allows. Raise it in Settings to ask about later events.');
    }
    return {
      question: q0, ...a, alternatives: a.alternatives ?? [],
      understood: { entities: [...s.entities.values()], resolved, steps: s.steps },
      related: { characters: [...s.entities.values()].filter((e) => e.key.startsWith('character:')).map((e) => ({ key: e.key, label: e.label })), chapters: [...s.chapters].sort((x, y) => x - y) },
      didYouMean: s.didYouMean, via: s.via, notices: s.notices, ms: Date.now() - t0,
    };
  };
  if (!q0) return done({ kind: 'refuse', headline: 'Ask about a character, an event or a chapter.', statements: [] });

  // 1. Conversation.
  const conv = await resolveConversation(q0, opts.history ?? [], s);
  if (conv.answer) return done(conv.answer, conv.q);
  const q = conv.q;

  // 2. Scope.
  const oc = outOfCanon(q);
  if (oc) {
    s.via = 'scope';
    return done({ kind: 'refuse', headline: `${cap(oc.what === 'that' || oc.what === 'that character' || oc.what === 'that story' ? 'That' : oc.what)} is not in the Naruto manga — it comes from ${oc.source}.`, statements: [{ text: 'The Manga Archive only covers the 700 chapters of the manga, so it has no chapter to point to.', basis: 'note', cites: [] }], alternatives: ['When does Naruto return to Konoha?', 'When does Jiraiya die?'] }, q);
  }
  const why = unanswerableKind(q);
  if (why) { s.via = 'scope'; }
  if (why) return done({ kind: 'refuse', headline: why, statements: [], alternatives: ['Which chapter is this moment in?', 'Who is involved in it?'] }, q);

  const scene = matchScene(q, ctx, progress);
  if (scene) {
    s.detect(q).matches.forEach(m => s.note(m));
    const premise = await checkPremises(q, simp(q), s);
    if (premise?.kind === 'premise') return done(premise, q);
    return done({
      kind: 'answer', primary: scene.chapter,
      headline: `${scene.event.title} — ${chLabel(scene.chapter)}.`,
      statements: [{ text: scene.event.description, basis: 'canon', cites: [citeEvent(scene)] }],
    }, q);
  }
  const out = await answerQuestion(q, s);
  return done(out, out.resolved ?? q);
}

type Partial = Omit<ArchiveAnswer, 'question' | 'understood' | 'related' | 'ms' | 'notices' | 'alternatives' | 'via'> & { alternatives?: string[]; resolved?: string };

/* ------------------------------------------------------------------ */
/* 1. Conversation                                                     */
/* ------------------------------------------------------------------ */

const PRONOUN = /\b(he|him|his|she|her|hers|they|them|their|it|its)\b/i;

interface Focus { question: string; keys: string[]; answer: ArchiveAnswer }

async function resolveConversation(q: string, history: string[], s: Session): Promise<{ q: string; answer?: Partial }> {
  if (!history.length) {
    if (PRONOUN.test(q) && !s.detect(q).matches.length && !/\b(naruto|sasuke)\b/i.test(q) && /^(when|who|where|what|how|why|which)\b/i.test(q) && /^(\w+ ){0,3}(do|does|did|is|was) (they|he|she|it)\b/i.test(q)) {
      return { q, answer: { kind: 'clarify', headline: 'Who do you mean?', statements: [], clarification: { question: 'Name the characters or the event you are asking about.', options: [] } } };
    }
    return { q };
  }
  const prevQ = history[history.length - 1];
  const prev = await askArchive(prevQ, s.progress, s.ctx, { history: history.slice(0, -1) });
  const focus: Focus = { question: prev.understood.resolved, keys: prev.understood.entities.map((e) => e.key), answer: prev };
  const n = simp(q);
  const own = s.detect(q).matches;

  // "What chapter was that?" — the previous answer, restated.
  if (/^(what|which) chapter (was|is) (that|it|this)|^where (was|is) (that|it)|^which one/.test(n)) {
    s.steps.push(`“that” → the previous question: “${prevQ}”`);
    return { q: prevQ, answer: { kind: prev.kind, headline: prev.headline, statements: prev.statements, clarification: prev.clarification, resolved: prev.understood.resolved } };
  }
  // "What about Sasuke?" / "And Sasuke?" — the previous question with its first person swapped.
  const about = q.match(/^(?:and |but )?(?:what|how) about (.+?)\??$/i) ?? q.match(/^and (?!when|who|how|what|why|where)(.+?)\??$/i);
  if (about && own.length) {
    const first = detectEntities(prevQ, s.ctx.lexicon, s.progress).matches.filter((e) => e.key.startsWith('character:')).sort((x, y) => x.start - y.start)[0];
    if (first) {
      const swapped = replaceWords(prevQ, first.matched, own[0].label.split(' ')[0]);
      s.steps.push(`“${q}” → “${swapped}”`);
      return { q: swapped };
    }
  }
  // Elliptical follow-ups with no name ("Who wins?"): about the previous answer's own event.
  if (!own.length && !PRONOUN.test(q) && q.split(/\s+/).length <= 5) {
    const subject = focus.keys.find((k) => k.startsWith('character:') || k.startsWith('mask:'));
    if (subject) {
      const a = await followUp(q, q, focus, subject, s);
      if (a) { s.steps.push(`“${q}” → about the previous question: “${prevQ}”`); return { q, answer: a }; }
    }
  }
  // Pronouns → the previous question's main character.
  if (PRONOUN.test(q)) {
    const people = focus.keys.filter((k) => k.startsWith('character:') || k.startsWith('mask:'));
    const subject = people[0];
    if (subject) {
      const label = s.short(subject);
      const replaced = q.replace(/\b(him|her|them)\b/i, label).replace(/\b(he|she|they)\b/i, label).replace(/\b(his|their)\b/i, `${label}'s`);
      s.steps.push(`“${q.match(PRONOUN)![0]}” → ${s.label(subject)} (from the previous question)`);
      s.note({ key: subject, label: s.label(subject), matched: q.match(PRONOUN)![0], fuzzy: false, start: 0, end: 0 });
      return { q: replaced, answer: await followUp(replaced, q, focus, subject, s) ?? undefined };
    }
  }
  return { q };
}

function replaceWords(text: string, from: string, to: string): string {
  const words = text.split(/(\s+)/);
  const target = simp(from);
  return words.map((w) => (simp(w) === target ? to : w)).join('');
}

/**
 * Follow-ups that ask about the previous answer's own event ("who was he
 * protecting?", "who wins?", "who brought him back?"): answered from the
 * events that answer cited, not by a fresh search.
 */
async function followUp(replaced: string, original: string, focus: Focus, subject: string, s: Session): Promise<Partial | null> {
  const n = simp(original);
  const cited = focus.answer.statements.flatMap((st) => st.cites).filter((c) => c.eventId);
  const idx = readerIndex(s.ctx, s.progress);
  const recs = uniq(cited.map((c) => (idx.byChapter.get(c.chapter) ?? []).find((e) => e.event.id === c.eventId)).filter((x): x is EventRec => !!x));
  if (!recs.length) return null;
  // Who wins: the fight's thread ends with one side's death.
  if (/\b(who (wins|won|win)|winner|who comes out on top)\b/.test(n)) {
    const people = focus.keys.filter((k) => k.startsWith('character:'));
    // The fight between the two people asked about, as one storyline; else the cited events' thread.
    const byPair = people.length === 2 ? fightThread(s.ctx, people[0], people[1], s.progress) : [];
    const thread = recs.find((r) => r.event.threadId)?.event.threadId;
    const fight = byPair.length ? byPair : thread ? idx.events.filter((e) => e.event.threadId === thread) : recs;
    for (const p of people) {
      const d = deathOf(s.ctx, p, s.progress);
      const lastFight = Math.max(...fight.map((f) => f.chapter));
      if (d?.events.length && d.events.some((e) => e.chapter <= lastFight + 1 && e.chapter >= Math.min(...fight.map((f) => f.chapter)))) {
        const others = people.filter((x) => x !== p).map((x) => s.short(x));
        return {
          kind: 'answer',
          headline: `${list(others)} ${others.length > 1 ? 'survive' : 'survives'} — the fight ends with ${s.short(p)}'s death in ${chList(d.events.map((e) => e.chapter))}.`,
          statements: d.events.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })),
          resolved: replaced,
        };
      }
    }
    const last = fight.sort((a, b) => b.chapter - a.chapter)[0];
    return { kind: 'answer', headline: `The records do not name a winner; the fight's last recorded moment is in ${chLabel(last.chapter)}.`, statements: [{ text: last.event.description, basis: 'canon', cites: [citeEvent(last)] }], resolved: replaced };
  }
  // Who was he protecting / who brought him back / who saved him: the other people the event names.
  if (/^(who|whom) (was|were|is|did|does)?\s*\w* ?(protecting|protect|shielding|saving|save|guarding|with)\b|^who (brought|brings|revived|revives|reanimated|summoned) |^who did (it|that)/.test(n)) {
    const main = recs[0];
    const people = main.doc.entities.filter((k) => (k.startsWith('character:') || k.startsWith('mask:')) && k !== subject && mentions(s.ctx.lexicon, eventText(main.event), k));
    if (people.length) {
      people.forEach((k) => s.note({ key: k, label: s.label(k), matched: s.short(k), fuzzy: false, start: 0, end: 0 }));
      return {
        kind: 'answer',
        headline: `${list(people.map((k) => s.label(k)))} — as the record of ${chLabel(main.chapter)} tells it.`,
        statements: [{ text: main.event.description, basis: 'canon', cites: [citeEvent(main)] }],
        resolved: replaced,
      };
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* 3–7. Answering                                                      */
/* ------------------------------------------------------------------ */

const TITLES = ['hokage', 'kazekage', 'raikage', 'mizukage', 'tsuchikage'] as const;
/** Holders of each Kage title in the manga, in order (manga canon). */
const TITLE_HOLDERS: Record<string, string[]> = {
  hokage: ['hashirama-senju', 'tobirama-senju', 'hiruzen-sarutobi', 'minato', 'tsunade', 'kakashi', 'naruto'],
  kazekage: ['rasa', 'gaara'],
  raikage: ['a-first-raikage', 'a-second-raikage', 'a-third-raikage', 'a-fourth-raikage'],
  mizukage: ['mei-terumi'],
  tsuchikage: ['onoki'],
};
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];

async function answerQuestion(q: string, s: Session): Promise<Partial> {
  // Relation chains first: "Naruto's father", "the person who killed Jiraiya", "Asuma's killer".
  const chain = await resolveRelations(q, s);
  if (chain.answer) return chain.answer;
  const text = chain.q;

  // Ambiguous names: a bare title ("the Hokage") or a shared family name.
  // An office being sought is not another participant. Disambiguating
  // "become the Mizukage" as "become Mei" destroys the predicate.
  const appointment = /\b(?:becomes?|becoming|became|named|appointed|elected|promoted to|takes? over as|made) (?:the )?(?:(?:first|second|third|fourth|fifth|sixth|seventh) )?(?:ho|kaze|rai|mizu|tsuchi)kage\b/i.test(text);
  const amb = appointment ? { q: text, answer: undefined } : await disambiguate(text, s);
  if (amb.answer) return amb.answer;
  const qq = amb.q;
  const nn = simp(qq);

  // False premise: "X becomes the Fifth Hokage".
  const titleClaim = nn.match(/\b(\w+) (?:become|becomes|became|named|made|appointed|elected|promoted to) (?:the )?(first|second|third|fourth|fifth|sixth|seventh) hokage\b/);
  if (titleClaim) {
    const who = s.detect(qq).matches.find(m => m.key.startsWith('character:') && m.matched.split(' ').at(-1) === titleClaim[1]);
    const holder = TITLE_HOLDERS.hokage[ORDINALS.indexOf(titleClaim[2])];
    if (who && holder && who.key !== `character:${holder}`) {
      if (s.progress.mode !== 'full') return { kind: 'premise', headline: 'The available chapters do not show that appointment.', statements: [], resolved: qq };
      const real = TITLE_HOLDERS.hokage.indexOf(who.key.replace('character:', ''));
      const own = real >= 0 ? await s.find(`${s.short(who.key)} becomes Hokage`) : null;
      const ev = own ? s.eventOf(own) : null;
      return {
        kind: 'premise',
        headline: `That premise is mistaken: the ${cap(titleClaim[2])} Hokage is ${s.label(`character:${holder}`)}.${real >= 0 ? ` ${s.short(who.key)} becomes the ${cap(ORDINALS[real])} Hokage.` : ''}`,
        statements: ev ? [{ text: ev.event.description, basis: 'canon', cites: [citeEvent(ev)] }] : [],
        resolved: qq,
      };
    }
  }

  const premise = await checkPremises(qq, nn, s);
  if (premise) return { ...premise, resolved: qq };

  // Ordering and comparison.
  const order = await answerOrder(qq, s);
  if (order) return { ...order, resolved: qq };

  // "What happens (right) after X?"
  const after = nn.match(/^what (happens|happened) (right |just |immediately |soon )?(after|before) (.+)$/);
  if (after) return { ...(await answerNeighbour(after[4], after[3] as 'after' | 'before', s)), resolved: qq };

  // "B is killed by A" is "A kills B", not B killing A.
  const killedBy = nn.match(/^(?:(?:when|which chapter|in which chapter|what chapter) (?:is|was|does|did|do) )?(.+?) (?:is |was |gets |got |being )?(?:killed|murdered|slain) by (.+)$/);
  const dateDeath = !s.sceneSearch || requestsOutcome(readIntent(qq, s.detect(qq).matches));
  if (killedBy && dateDeath) {
    const r = await answerKill(killedBy[2], killedBy[1], s);
    if (r) return { ...r, resolved: qq };
  }
  // "B dies fighting A": the same premise as "A kills B" (A is the killer or the one B dies fighting).
  const diesTo = nn.match(/^(?:(?:when|which chapter|in which chapter|what chapter) (?:is|was|does|did|do) )?(.+?) (?:dies?|died|dying|gets killed|is killed) (?:while )?(?:fighting|fighting against|against|at the hands of|in (?:the|a|his|her) fight (?:with|against)) (.+)$/);
  if (diesTo && dateDeath) {
    const r = await answerKill(diesTo[2], diesTo[1], s);
    // Dying in a fight against A does not need A to land the blow (Neji, in the battle against
    // Obito): when A takes part in a battle on the pages around the death, it is not a false premise.
    const a = s.detect(diesTo[2]).matches.find((m) => m.key.startsWith('character:') || m.key.startsWith('mask:'));
    const b = s.detect(diesTo[1]).matches.find((m) => m.key.startsWith('character:') || m.key.startsWith('mask:'));
    const death = b ? deathOf(s.ctx, b.key, s.progress) : null;
    if (r?.kind === 'premise' && a && b && death?.events.length) {
      const at = death.events.map((e) => e.chapter);
      const keys = [a.key, a.key.replace('character:', 'mask:')];
      const fight = readerIndex(s.ctx, s.progress).events.filter((e) => e.chapter >= Math.min(...at) - 3 && e.chapter <= Math.max(...at)
        && e.event.eventType === 'battle' && e.event.eventRole !== 'referenced' && keys.some((k) => e.doc.entities.includes(k)));
      if (fight.length) {
        return { kind: 'answer', resolved: qq, headline: `${s.short(b.key)} dies in ${chList(at)}, during the battle in which ${s.short(a.key)} also fights.`,
          statements: [...death.events, ...fight.slice(-2)].map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })) };
      }
    }
    if (r?.kind === 'premise' && a && b && r.headline) r.headline = r.headline.replace(`${s.short(a.key)} does not kill ${s.short(b.key)}`, `${s.short(b.key)} does not die fighting ${s.short(a.key)}`);
    if (r) return { ...r, resolved: qq };
  }
  // "When does A kill B?" — check the premise against B's death.
  const kill = nn.match(/^(?:(?:when|which chapter|in which chapter|what chapter) (?:does|did|do) )?(.+?) (?:kill|kills|killed|murder|murders|slay|slays) (.+)$/);
  // An attempt, threat, purpose or counterfactual is not a recorded death.
  if (kill && dateDeath) {
    const r = await answerKill(kill[1], kill[2], s);
    if (r) return { ...r, resolved: qq };
  }

  // "Who kills X?", "Who seals X?", "Who avenged X?"
  // "When is Hidan defeated?" — their death, else their last fight.
  const beaten = nn.match(/^(?:when|which chapter|in which chapter|what chapter) (?:is|was|does|did|do) (.+?) (?:get |gets |finally )?(?:defeated|beaten|beat|stopped|taken down)$/);
  if (beaten) {
    const who1 = s.detect(beaten[1]).matches.find((m) => m.key.startsWith('character:'));
    const ev = who1 ? defeatOf(who1.key, s) : null;
    if (who1 && ev) {
      const seq = defeatSequence(ev, who1.key, s);
      const by = uniq(seq.flatMap((e) => e.doc.entities.filter((x) => x !== who1.key && x.startsWith('character:') && mentions(s.ctx.lexicon, eventText(e.event), x))));
      return { kind: 'answer', resolved: qq, headline: `${s.label(who1.key)} is defeated in ${chList(seq.map((e) => e.chapter))}${by.length ? `, by ${list(by.map((x) => s.label(x)))}` : ''}.`, statements: seq.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })) };
    }
  }
  const who = nn.match(/^who (kills|killed|kill|murders|murdered|seals|sealed|seal|defeats|defeated|beats|beat|avenges|avenged|avenge|revives|revived|reanimates|reanimated|saves|saved|captures|captured|kidnaps|kidnapped) (.+)$/);
  if (who) {
    const r = await answerAgent(who[1], who[2], s);
    if (r) return { ...r, resolved: qq };
  }

  // "Compare how A and B die" / "Compare the deaths of A and B"
  const cmp = nn.match(/^compare (?:how )?(?:the deaths of )?(.+?) and (.+?)(?: die| died| deaths?)?$/);
  if (cmp) {
    const r = await answerCompare(cmp[1], cmp[2], s);
    if (r) return { ...r, resolved: qq };
  }

  // Single-character life events: death, revival, first appearance.
  const u = understand(qq, s.ctx.lexicon, s.progress, s.vocab());
  u.entities.forEach((e) => s.note(e));
  const people = u.entities.filter((e) => e.key.startsWith('character:') || e.key.startsWith('mask:')).sort((a, b) => a.start - b.start);
  const isWhen = /^(when|which chapter|what chapter|in which chapter|in what chapter|at what point|where in the manga)\b/.test(nn) || /\bwhich chapter\b/.test(nn);
  // Not a death: a negated one ("why the cultist won't die"), an intention ("arranged to die by his
  // hand"), or someone else's ("Sasuke accepts his brother arranged to die": the relative dies).
  const deathQ = dateDeath && /\b(die|dies|died|death|dying|killed|perish|perishes)\b/.test(nn) && !/\b(kill|kills)\b/.test(nn)
    && !/\b(?:won ?t|wont|will not|doesn ?t|does not|didn ?t|did not|can ?t|cannot|can not|never|not|refuses? to|unable to|couldn ?t|wouldn ?t|n ?t) (?:\w+ )?(?:die|dies|died|perish)\b/.test(nn)
    && !/\b(?:arranged|arranges|planned|plans|wanted|wants|chose|chooses|ready|willing|prepared|meant|means) to die\b/.test(nn)
    && !/\b(?:his|her|their) (?:\w+ )?(?:brother|sister|father|mother|dad|mom|son|daughter|teacher|master|student|friend|wife|husband|uncle|grandfather)\b.*\b(?:die|dies|died|dying)\b/.test(nn)
    // A technique's name ("the Reaper Death Seal"), or a death that is told or felt ("tells Kakashi how Rin's death changed him").
    && !/\bdeath (?:seal|god|reaper|gate|wave|blade|technique)\b/.test(nn)
    && !/\b(?:tell|tells|told|explain|explains|explained|remember|remembers|recall|recalls|mourn|mourns|grieve|grieves|avenge|avenges)\b.*\b\w+ s death\b|\b\w+ s death (?:changed|changes|affected|affects|haunts|haunted)\b/.test(nn);
  // A reanimation is its own question, unless it is ruled out ("back to life for real, not as a reanimation").
  const reviveQ = /\b(revive[sd]?|revival|brought back|comes? back|back to life|resurrect\w*|saved|rescued)\b/.test(nn) && !/\breanimat/.test(nn.replace(/\b(?:not|rather than|instead of)(?: as)?(?: a| an)? reanimat\w*/g, ''))
    // "Orochimaru revives the four Hokage": the subject brings others back.
    && !/\b(?:revives|revive|resurrects|resurrect|brings back|bring back) (?!him|her|them|himself|herself)\w+/.test(nn);
  // "When do Minato and Kushina die?" — each death, side by side.
  if (people.length >= 2 && deathQ && !/\b(after|before|first|later|or)\b/.test(nn)) {
    const parts = people.map((p) => lifeEvent(p.key, 'death', s)).filter((x): x is Partial => !!x);
    if (parts.length === people.length) {
      return {
        kind: 'answer', resolved: qq,
        headline: `${parts.map((x) => x.headline.replace(/\.$/, '')).join('; ')}.`,
        statements: parts.flatMap((x) => x.statements).filter((st, i, a) => a.findIndex((y) => y.text === st.text) === i),
      };
    }
  }
  // Don't interpret "A meets someone to help B" as A meeting B.
  const meeting = nn.match(/\b(?:meet|meets|met|meeting|first see|encounter|encounters)\b/);
  const objectStarts = meeting && meeting.index !== undefined
    ? nn.slice(0, meeting.index + meeting[0].length).split(' ').length : -1;
  const placed = u.entities.some((e) => e.key.startsWith('place:')) || /\b(?:face to face|again|disguise|disguised)\b/.test(nn) || /\b(?:meet|meets|met|meeting) .*\b(?:in|at) the \w+ (?:hideout|base|bridge|hospital|village|summit|forest|valley)\b/.test(nn);
  const directMeeting = people.length === 2 && meeting && !placed && (
    people[1].end < objectStarts || (people[1].start >= objectStarts &&
      !/\b(?:to|after|before|while|against|for)\b/.test(nn.split(' ').slice(objectStarts, people[1].start).join(' ')))
  );
  if (directMeeting) {
    const m = firstMeeting(s.ctx, people[0].key, people[1].key, s.progress);
    if (m) {
      return {
        kind: 'answer', resolved: qq,
        headline: `${s.label(people[0].key)} and ${s.label(people[1].key)} first appear together in ${chLabel(m.chapter)}.`,
        statements: [
          { text: m.event.description, basis: 'canon', cites: [citeEvent(m)] },
          { text: 'This is the first scene in the records that involves both; a meeting told only in a later flashback is not counted.', basis: 'note', cites: [] },
        ],
      };
    }
  }
  // A fight thread establishes a date. Verify the winner separately.
  // "When does Shikamaru beat Hidan?" — the decisive blow at the end of their fight.
  if (people.length === 2 && /\b(beat|beats|beaten|defeat|defeats|defeated|wins against|win against|overpowers)\b/.test(nn)) {
    if (/\b(?:defeated|beaten) by\b/.test(nn)) people.reverse();
    const t = fightThread(s.ctx, people[0].key, people[1].key, s.progress);
    const loser = people[1].key;
    if (t.length) {
      const last = [...t].reverse().find((e) => e.event.eventRole === 'resolved') ?? t.at(-1)!;
      const seq = defeatSequence(last, loser, s);
      const victory = /\b(?:beats?|defeats?|overpowers?|defeated|knocks? out|wins? against)\b/;
      const credited = seq.some(e => !/\b(?:would|could|might|tries to|wants to|defeated by|beaten by)\b/i.test(e.event.description) && eventCredits(s.ctx.lexicon, e.event, people[0].key.slice('character:'.length), loser, victory));
      if (!credited) {
        s.via = 'records';
        return {
          kind: 'answer', resolved: qq, uncertain: true,
          headline: `The records show ${s.label(people[0].key)} and ${s.label(loser)} fighting in ${chList(seq.map(e => e.chapter))}. They do not confirm that result.`,
          statements: seq.map(e => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })),
        };
      }
      return {
        kind: 'answer', resolved: qq, primary: seq[0].chapter,
        headline: `${s.label(people[0].key)} defeats ${s.label(loser)} in ${chList(seq.map((e) => e.chapter))}, at the end of their fight (from chapter ${t[0].chapter}).`,
        statements: seq.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })),
      };
    }
  }
  // "When does Naruto's fight with Pain end?" — the last event of the fight's storyline.
  if (people.length === 2 && /\b(fight|battle|duel|clash)\b/.test(nn) && /\b(end|ends|ended|over|finish|finishes|finished|conclude|concludes)\b/.test(nn)) {
    const t = fightThread(s.ctx, people[0].key, people[1].key, s.progress);
    if (t.length) {
      const last = [...t].reverse().find((e) => e.event.eventRole === 'resolved') ?? t.at(-1)!;
      return {
        kind: 'answer', resolved: qq,
        headline: `The fight ends in ${chLabel(last.chapter)}; in the records it runs from chapter ${t[0].chapter} to ${t.at(-1)!.chapter}.`,
        statements: [{ text: last.event.description, basis: 'canon', cites: [citeEvent(last)] }],
      };
    }
  }
  if (people.length === 1 && (deathQ || reviveQ) && !/\b(after|before)\b/.test(nn)) {
    const key = people[0].key;
    const kind = deathQ ? 'death' : 'revival';
    const r = lifeEvent(key, kind, s);
    if (r) return { ...r, resolved: qq };
    if (deathQ) return { ...noDeath(key, s), resolved: qq };
  }
  const plainAppear = /^(when|which chapter|in which chapter|what chapter) (does|do|did) [\w ]+ (appear|show up|turn up)$/.test(nn);
  if (people.length === 1 && (/\bfirst (appear|appears|appearance|shows up|show up)|\bdebut/.test(nn) || plainAppear)) {
    const f = firstAppearance(s.ctx, people[0].key, s.progress);
    if (f) {
      const statements: Statement[] = f.events.slice(0, 1).map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] }));
      if (!statements.length) { const sc = s.summaryCite(f.chapter); if (sc) statements.push({ text: sc.quote, basis: 'canon', cites: [sc] }); }
      if (f.record) statements.push({ text: `SHINOBI's character record: “${f.record.quote}”.`, basis: 'derived', cites: [citeRecord(f.record, s.label(people[0].key))] });
      else statements.push({ text: `SHINOBI's character record gives chapter ${f.chapter} as their manga debut.`, basis: 'note', cites: [] });
      return { kind: 'answer', resolved: qq, primary: f.chapter, headline: `${s.label(people[0].key)} first appears in ${chLabel(f.chapter)}.`, statements };
    }
  }
  if (/^tell me about\b/.test(nn) && people.length) {
    const key = people[0].key;
    const f = firstAppearance(s.ctx, key, s.progress);
    const st: Statement[] = [];
    if (f) st.push({ text: `First appears in ${chLabel(f.chapter)}${f.record ? ` — “${f.record.quote}”` : ''}.`, basis: f.events.length ? 'canon' : 'note', cites: [...(f.record ? [citeRecord(f.record, s.label(key))] : []), ...f.events.slice(0, 1).map(citeEvent)] });
    return { kind: 'answer', resolved: qq, headline: `${s.label(key)}: open their profile for the full record. The archive can tell you when they appear, fight, die or return.`, statements: st, alternatives: [`When does ${s.short(key)} die?`, `Who is ${s.short(key)}'s teacher?`] };
  }

  // One character, and a milestone of theirs that says what is asked ("loses his arm",
  // "revealed as the masked man"): the character record dates it, the chapter shows it.
  if (people.length === 1 && isWhen) {
    const key = people[0].key.replace('mask:', 'character:');
    const identity = /\b(turns? out to be|turned out to be|revealed to be|revealed as|real identity|true identity|is really|was really|unmasked|unmasks)\b/.test(nn);
    const QWORDS = new Set(['when', 'chapter', 'does', 'turn', 'out', 'be', 'get', 'gets', 'his', 'her']);
    const words = identity ? ['reveal'] : u.terms.filter((t) => !t.startsWith('~') && !QWORDS.has(t));
    const m = words.length >= 2 || identity ? milestoneMatch(s.ctx, key, words, s.progress) : null;
    if (m && (!identity || m.kind === 'revelation')) {
      return {
        kind: 'answer', resolved: qq,
        headline: `${s.label(key)} — ${chLabel(m.fact.chapter)}: “${m.fact.quote}”.`,
        statements: [
          ...m.events.slice(0, 2).map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })),
          { text: `SHINOBI's character record: “${m.fact.quote}”.`, basis: 'derived', cites: [citeRecord(m.fact, s.label(key))] },
        ],
      };
    }
  }
  // Unknown names ("Menma") or nothing answerable.
  if (u.unknownNames.length) {
    s.via = 'scope';
    const names = `“${u.unknownNames.join('”, “')}”`;
    // Behind a spoiler setting a real name is hidden too, so the message must not call it anime-only.
    // It reads the same whether or not the name exists later, so it reveals nothing.
    if (s.progress.mode !== 'full') {
      return { kind: 'refuse', resolved: qq, headline: `SHINOBI has no record of ${names} up to your spoiler setting.`, statements: [{ text: 'It may come later in the manga than you have read, or be anime-only or film material.', basis: 'note', cites: [] }] };
    }
    return { kind: 'refuse', resolved: qq, headline: `SHINOBI has no record of ${names} in the manga.`, statements: [{ text: 'If that is an anime-only or film character, the manga archive has no chapter for it.', basis: 'note', cites: [] }] };
  }

  // Everything else: the Finder, with a support check.
  return { ...(await answerByFinder(qq, s, isWhen)), resolved: qq };
}

/* ---------------- relations ---------------- */

async function resolveRelations(q: string, s: Session): Promise<{ q: string; answer?: Partial }> {
  let text = q;
  // "the person who killed X", "the one who killed X", "X's killer"
  const killerOf = text.match(/\b(?:the (?:person|man|one|guy|woman|ninja) (?:who|that) (?:killed|kills|murdered))\s+([A-Z][\w'’-]*(?: [A-Z][\w'’-]*)?)/) ?? text.match(/\b([A-Z][\w-]*(?: [A-Z][\w-]*)?)['’]s killer\b/);
  if (killerOf) {
    const victim = s.detect(killerOf[1]).matches[0];
    if (victim) {
      const k = killersOf(victim.key, s);
      if (!k.keys.length) return { q, answer: { kind: 'refuse', headline: `The records do not say who killed ${s.label(victim.key)}.`, statements: [] } };
      if (k.keys.length > 1) return { q, answer: clarifyAmong(k.keys, s, `Who killed ${s.short(victim.key)} is shared between several people in the records. Which one do you mean?`, (lab) => q.replace(killerOf[0], lab)) };
      const lab = s.short(k.keys[0]);
      s.steps.push(`${killerOf[0]} → ${s.label(k.keys[0])} (${k.how})`);
      s.note({ key: k.keys[0], label: s.label(k.keys[0]), matched: killerOf[0], fuzzy: false, start: 0, end: 0 });
      text = text.replace(killerOf[0], lab);
    }
  }
  // "X's father", "his mother" (X from the same clause)
  // A named owner needs the possessive ("Lee's teacher", also typed in lower case); "Kakashi
  // sensei" is a way of saying Kakashi, not a relation.
  const rx = /\b(?:([A-Za-z][\w-]*)['’]s|(his|her)) (father|dad|mother|mom|mum|brother|sister|son|daughter|wife|husband|cousin|uncle|aunt|grandfather|grandmother|godfather|teacher|sensei|mentor|master|student|pupil|partner|rival)\b/i;
  // "He is his son", "she was her teacher": the relation is what someone is said to be, not a
  // reference to a third person — "tells Naruto he is his son" is not about Naruto's son.
  const PREDICATE = /\b(he|she|they|i|you|we|it) (is|was|are|am|were|'s|’s)\s*$/i;
  const nextRelation = (t: string) => [...t.matchAll(new RegExp(rx.source, 'g'))].find((x) => !PREDICATE.test(t.slice(0, x.index)));
  for (let guard = 0; guard < 3; guard++) {
    const m = nextRelation(text);
    if (!m) break;
    let ownerKey: string | undefined;
    const owner = m[1] ?? m[2];
    const relWord = m[3].toLowerCase();
    if (!m[1]) {
      // "Naruto meeting his father": the owner is the person named before it.
      const before = s.detect(text.slice(0, m.index)).matches.filter((x) => x.key.startsWith('character:'));
      ownerKey = before.at(-1)?.key;
    } else {
      ownerKey = s.detect(owner).matches.filter((x) => x.key.startsWith('character:')).at(-1)?.key;
    }
    if (!ownerKey) break;
    const rel = RELATION_WORDS[relWord] as Relation;
    const found = relatives(s.ctx, ownerKey, rel, s.progress);
    const phrase = m[0];
    if (!found.length) {
      return { q, answer: { kind: 'refuse', headline: `SHINOBI's records do not name ${s.short(ownerKey)}'s ${relWord} at your spoiler setting.`, statements: [], alternatives: [`Who is ${s.short(ownerKey)}?`] } };
    }
    if (found.length > 1) {
      return { q, answer: clarifyAmong(found.map((f) => f.key), s, `${s.short(ownerKey)} has more than one ${relWord} in the records. Which one do you mean?`, (lab) => text.replace(phrase, lab)) };
    }
    const r = found[0];
    s.steps.push(`${s.short(ownerKey)}'s ${relWord} → ${s.label(r.key)} (relationship record: “${r.fact.quote}”)`);
    s.note({ key: r.key, label: s.label(r.key), matched: phrase, fuzzy: false, start: 0, end: 0 });
    // "Naruto meeting his father" → keep the owner, swap the relation.
    text = text.replace(phrase, s.label(r.key));
  }
  return { q: text };
}

function clarifyAmong(keys: string[], s: Session, question: string, make: (label: string) => string): Partial {
  return {
    kind: 'clarify',
    headline: question,
    statements: [],
    clarification: { question, options: keys.map((k) => ({ label: s.label(k), query: make(s.label(k)) })) },
  };
}

/* ---------------- ambiguity ---------------- */

async function disambiguate(q: string, s: Session): Promise<{ q: string; answer?: Partial }> {
  const n = simp(q);
  let options: string[] | null = null;
  let phrase = '';
  // "The Hokage faces", "the Hokage's office": a thing named after the title, not a person to pick.
  const title = TITLES.find((t) => new RegExp(`\\bthe ${t}\\b(?! (?:s )?(?:faces?|monument|rock|mountain|heads?|carvings?|office|tower|residence|building|robes?|hat|cloak|seat|chair)\\b)`).test(n) && !new RegExp(`\\b(${ORDINALS.join('|')}) ${t}\\b`).test(n));
  if (title) {
    options = TITLE_HOLDERS[title].map((id) => `character:${id}`).filter((k) => s.ctx.lexicon.labels.has(k));
    phrase = `the ${title}`;
  } else {
    const m = s.detect(q).matches.find((x) => x.alternatives?.length);
    if (m) { options = [m.key, ...m.alternatives!.map((a) => a.key)]; phrase = m.matched; }
  }
  if (!options?.length) return { q };
  // Try each reading; keep those the records can actually answer.
  let viable: { key: string; q: string; score: number }[] = [];
  for (const k of options) {
    const candidateQ = replacePhrase(q, phrase, s.short(k));
    const score = await answerable(candidateQ, k, s);
    if (score > 0) viable.push({ key: k, q: candidateQ, score });
  }
  // One reading far better supported than the rest (a milestone that says it outright): take it.
  viable.sort((a, b) => b.score - a.score);
  if (viable.length > 1 && viable[0].score >= viable[1].score * 1.5) viable = viable.slice(0, 1);
  if (viable.length === 1) {
    s.steps.push(`“${phrase}” → ${s.label(viable[0].key)} (the only reading the records support)`);
    s.note({ key: viable[0].key, label: s.label(viable[0].key), matched: phrase, fuzzy: false, start: 0, end: 0 });
    return { q: viable[0].q };
  }
  if (viable.length > 1) {
    return { q, answer: { kind: 'clarify', headline: `“${cap(phrase)}” could mean ${list(viable.map((v) => s.label(v.key)))}. Which one?`, statements: [], clarification: { question: `Which ${phrase.replace(/^the /, '')} do you mean?`, options: viable.map((v) => ({ label: s.label(v.key), query: v.q })) } } };
  }
  return { q, answer: { kind: 'refuse', headline: `No record answers that for any ${phrase.replace(/^the /, '')}.`, statements: [] } };
}

function replacePhrase(q: string, phrase: string, by: string): string {
  const re = new RegExp(`\\b(the )?${phrase.replace(/^the /, '').split(' ').join('\\s+')}\\b`, 'i');
  return q.replace(re, by);
}

/** Whether a reading of an ambiguous name has support in the records. */
/** How well the records support one reading of an ambiguous name: 0 = not at all, higher = stronger. */
async function answerable(q: string, key: string, s: Session): Promise<number> {
  const n = simp(q);
  if (/\b(die|dies|died|death)\b/.test(n)) { const d = deathOf(s.ctx, key, s.progress); return d?.events.length || d?.record ? 1 : 0; }
  const u = understand(q, s.ctx.lexicon, s.progress, s.vocab());
  const words = u.terms.filter((t) => !t.startsWith('~') && !['when', 'chapter', 'does', 'get', 'gets', 'his', 'her'].includes(t));
  if (words.length >= 2 && milestoneMatch(s.ctx, key, words, s.progress)) return 3;
  const r = await s.find(q);
  const ok = !!r.best && (r.confidence === 'high' || r.confidence === 'good' || r.confidence === 'ambiguous' || (r.confidence === 'possible' && r.best.signals.lexical >= 0.5))
    && r.best.signals.entities >= 0.99 && (r.best.signals.type >= 1 || r.best.signals.lexical >= 0.5);
  return ok ? r.best!.score : 0;
}

/* ---------------- life events ---------------- */

function lifeEvent(key: string, kind: 'death' | 'revival', s: Session): Partial | null {
  const d = deathOf(s.ctx, key, s.progress, kind);
  if (!d) return null;
  const chs = d.events.length ? d.events.map((e) => e.chapter) : [d.record!.chapter];
  const verb = kind === 'death' ? 'dies' : 'is brought back';
  const statements: Statement[] = d.events.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] }));
  if (kind === 'revival') {
    // How they come back is often told in a neighbouring event of the same chapter ("Nagato revives everyone").
    const idx = readerIndex(s.ctx, s.progress);
    for (const ch of chs) for (const e of idx.byChapter.get(ch) ?? []) {
      if (e.event.eventType === 'revival' && !d.events.includes(e)) statements.push({ text: e.event.description, basis: 'canon', cites: [citeEvent(e)] });
    }
  }
  if (d.record) statements.push({ text: `SHINOBI's character record: “${d.record.quote}”.`, basis: 'derived', cites: [citeRecord(d.record, s.label(key))] });
  const flash = d.events.some((e) => e.event.eventType === 'flashback' || /flashback|years earlier|years ago|the night|sixteen years/i.test(eventText(e.event)));
  if (flash) statements.push({ text: 'This is shown in a flashback, so it happens earlier in the story than the chapter it appears in.', basis: 'note', cites: [] });
  if (d.record && d.events.length && Math.abs(d.record.chapter - chs.at(-1)!) > 1) statements.push({ text: `The character record dates this to chapter ${d.record.chapter}, the written breakdown to ${chList(chs)}; both are shown.`, basis: 'note', cites: [] });
  const primary = d.record && chs.includes(d.record.chapter) ? d.record.chapter : chs.at(-1);
  return { kind: 'answer', primary, headline: `${s.label(key)} ${verb} in ${chList(chs)}.`, statements, alternatives: kind === 'death' ? [`Who kills ${s.short(key)}?`, `What happens right after ${s.short(key)} dies?`] : [] };
}

function noDeath(key: string, s: Session): Partial {
  const idx = readerIndex(s.ctx, s.progress);
  const keys = [key, key.replace('character:', 'mask:')];
  const last = [...(idx.events)].reverse().find((e) => keys.some((k) => e.doc.entities.includes(k)) && e.event.eventRole !== 'referenced');
  const st: Statement[] = [];
  if (last) st.push({ text: `${s.label(key)}'s last recorded appearance at your spoiler setting is in ${chLabel(last.chapter)}: ${last.event.description}`, basis: 'canon', cites: [citeEvent(last)] });
  return { kind: 'premise', headline: `No chapter you have reached shows ${s.label(key)} dying.`, statements: st };
}

/* ---------------- killers and agents ---------------- */

function killersOf(victim: string, s: Session): { explicit?: boolean; keys: string[]; how: string; cites: Citation[]; death: ReturnType<typeof deathOf> } {
  const death = deathOf(s.ctx, victim, s.progress);
  if (!death) return { keys: [], how: '', cites: [], death };
  // A subject-verb-object keyword is stronger than co-occurrence in the
  // same battle. Only credit unambiguous, named actors in the death record.
  for (const e of death.events) {
    for (const phrase of e.event.keywords) {
      const parts = phrase.split(/\s+(?:kills|slays|finishes(?: off)?)\s+/i);
      if (parts.length !== 2 || !mentions(s.ctx.lexicon, parts[1], victim)) continue;
      const actors = e.doc.entities.filter(k => k.startsWith('character:') && k !== victim && mentions(s.ctx.lexicon, parts[0], k));
      if (actors.length === 1) return { keys: actors, explicit: true, how: 'named in the death event', cites: [citeEvent(e)], death };
    }
  }
  // 1. The death milestone names the killer ("Killed by Hidan").
  if (death.record) {
    const by = death.record.quote.match(/\b(?:killed|defeated|murdered|slain|sealed|struck down) by (.+)$/i)?.[1] ?? death.record.quote.match(/\bby ([\w ]+?)['’]s hand\b/i)?.[1];
    if (by) {
      const found = detectEntities(by, s.ctx.lexicon, s.progress).matches.filter((m) => m.key !== victim && (m.key.startsWith('character:') || m.key.startsWith('mask:')));
      // The name the record uses ("Pain") is kept for display next to the person it resolves to (Nagato).
      for (const m of found) if (simp(m.matched) !== simp(s.label(m.key)) && !simp(s.label(m.key)).startsWith(simp(m.matched))) s.aka.set(m.key, cap(m.matched));
      const ks = found.map((m) => m.key);
      if (ks.length) return { keys: ks, how: `character record: “${death.record.quote}”`, cites: [citeRecord(death.record, s.label(victim))], death };
    }
  }
  // 2. The fight: people named in the death event and the same-thread events just before it.
  const idx = readerIndex(s.ctx, s.progress);
  const deathEvents = death.events;
  if (!deathEvents.length) return { keys: [], how: '', cites: [], death };
  const last = deathEvents.at(-1)!;
  const window = idx.events.filter((e) => e.chapter <= last.chapter && e.chapter >= last.chapter - 8 && e.event.eventType === 'battle' && e.doc.entities.some((k) => k === victim));
  const score = new Map<string, number>();
  const where = new Map<string, EventRec>();
  for (const e of [...window, ...deathEvents]) {
    for (const k of e.doc.entities) {
      if (k === victim || !(k.startsWith('character:') || k.startsWith('mask:')) || !mentions(s.ctx.lexicon, eventText(e.event), k)) continue;
      score.set(k, (score.get(k) ?? 0) + (deathEvents.includes(e) ? 1 : 2));
      if (!where.has(k) || deathEvents.includes(e)) where.set(k, e);
    }
  }
  const ranked = [...score].sort((a, b) => b[1] - a[1]);
  if (!ranked.length || ranked[0][1] < 2 || (ranked[1] && ranked[1][1] * 1.5 > ranked[0][1])) return { keys: [], how: '', cites: [], death };
  const k = ranked[0][0];
  return { keys: [k], how: `named in the record of the fight, ${chLabel(where.get(k)!.chapter)}`, cites: [citeEvent(where.get(k)!)], death };
}

async function answerKill(aText: string, bText: string, s: Session): Promise<Partial | null> {
  const a = s.detect(aText).matches.find((m) => m.key.startsWith('character:') || m.key.startsWith('mask:'));
  const b = s.detect(bText).matches.find((m) => m.key.startsWith('character:') || m.key.startsWith('mask:'));
  if (!a || !b) return null;
  const k = killersOf(b.key, s);
  if (!k.death || (!k.death.events.length && !k.death.record)) {
    return { kind: 'premise', headline: `That premise is mistaken: no chapter you have reached shows ${s.label(b.key)} dying, so ${s.short(a.key)} never kills ${s.short(b.key)}.`, statements: noDeath(b.key, s).statements };
  }
  const deathCh = k.death.events.map((e) => e.chapter);
  const evStatements: Statement[] = k.death.events.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] }));
  if (k.keys.includes(a.key)) {
    return { kind: 'answer', headline: `${s.short(a.key)} kills ${s.short(b.key)} in ${chList(deathCh.length ? deathCh : [k.death.record!.chapter])}.`, statements: [...evStatements, ...k.cites.filter((c) => c.record).map((c) => ({ text: `SHINOBI's character record: “${c.quote}”.`, basis: 'derived' as const, cites: [c] }))] };
  }
  // Not a false premise when A is the one B dies fighting ("Orochimaru kills the Third Hokage"):
  // the records name A in the death itself or in the fight just before it.
  const idx = readerIndex(s.ctx, s.progress);
  const firstDeath = Math.min(...(deathCh.length ? deathCh : [k.death.record!.chapter]));
  const fight = idx.events.filter((e) => e.chapter >= firstDeath - 3 && e.chapter <= firstDeath && e.doc.entities.includes(b.key) && e.doc.entities.includes(a.key) && ['battle', 'death', 'technique'].includes(e.event.eventType) && mentions(s.ctx.lexicon, eventText(e.event), a.key));
  if (fight.length && !k.explicit) {
    const st = [...evStatements];
    for (const e of fight) if (!st.some((x) => x.cites[0]?.quote === e.event.description)) st.push({ text: e.event.description, basis: 'canon', cites: [citeEvent(e)] });
    return { kind: 'answer', headline: `${s.short(b.key)} dies in ${chList(deathCh.length ? deathCh : [k.death.record!.chapter])}, in the fight against ${s.short(a.key)}. The records below show how.`, statements: st };
  }
  const killer = k.keys.length ? ` — the records name ${list(k.keys.map((x) => s.label(x)))}` : '';
  return {
    kind: 'premise',
    headline: `That premise is mistaken: ${s.short(a.key)} does not kill ${s.short(b.key)}. ${s.short(b.key)} dies in ${chList(deathCh.length ? deathCh : [k.death.record!.chapter])}${killer}.`,
    statements: [...evStatements, ...k.cites.filter((c) => !evStatements.some((e) => e.cites[0].quote === c.quote)).map((c) => ({ text: c.record ? `SHINOBI's character record: “${c.quote}”.` : c.quote, basis: (c.record ? 'derived' : 'canon') as Basis, cites: [c] }))],
  };
}

async function answerAgent(verb: string, objText: string, s: Session): Promise<Partial | null> {
  const obj = s.detect(objText).matches.find((m) => m.key.startsWith('character:') || m.key.startsWith('mask:'));
  if (!obj) return null;
  const v = verb.replace(/(ed|s)$/, '').replace(/^kil$/, 'kill');
  if (/^(kill|murder)/.test(v)) {
    const k = killersOf(obj.key, s);
    if (!k.death) return { ...noDeath(obj.key, s), headline: `No chapter you have reached shows ${s.label(obj.key)} being killed.` };
    if (!k.keys.length) {
      const chs = k.death.events.map((e) => e.chapter);
      return { kind: 'answer', headline: `${s.label(obj.key)} dies in ${chList(chs.length ? chs : [k.death.record!.chapter])}; the records do not single out one killer.`, statements: k.death.events.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })) };
    }
    k.keys.forEach((x) => s.note({ key: x, label: s.label(x), matched: s.short(x), fuzzy: false, start: 0, end: 0 }));
    const chs = k.death.events.map((e) => e.chapter);
    const statements: Statement[] = [];
    for (const c of k.cites) statements.push({ text: c.record ? `SHINOBI's character record: “${c.quote}”.` : c.quote, basis: c.record ? 'derived' : 'canon', cites: [c] });
    for (const e of k.death.events) if (!statements.some((st) => st.cites[0].quote === e.event.description)) statements.push({ text: e.event.description, basis: 'canon', cites: [citeEvent(e)] });
    // The death itself may not name the killer: cite the fight's events that do.
    const idx = readerIndex(s.ctx, s.progress);
    const firstCh = Math.min(...(chs.length ? chs : [k.death.record!.chapter]));
    const fight = idx.events.filter((e) => e.chapter >= firstCh - 5 && e.chapter <= firstCh + 1 && e.doc.entities.includes(obj.key) && k.keys.some((x) => mentions(s.ctx.lexicon, eventText(e.event), x)) && e.event.eventType !== 'flashback');
    for (const e of fight.slice(-2)) if (!statements.some((st) => st.cites[0].quote === e.event.description)) statements.push({ text: e.event.description, basis: 'canon', cites: [citeEvent(e)] });
    return { kind: 'answer', headline: `${list(k.keys.map((x) => s.display(x)))} — ${s.short(obj.key)} dies in ${chList(chs.length ? chs : [k.death.record!.chapter])}.`, statements };
  }
  if (/^aveng/.test(v)) {
    const k = killersOf(obj.key, s);
    if (k.keys.length !== 1) return null;
    const killer = k.keys[0];
    s.steps.push(`${s.short(obj.key)}'s killer → ${s.label(killer)}`);
    s.note({ key: killer, label: s.label(killer), matched: s.short(killer), fuzzy: false, start: 0, end: 0 });
    const ev = defeatOf(killer, s) ?? s.eventOf(await s.find(`${s.short(killer)} defeated`));
    if (!ev) return null;
    const seq = defeatSequence(ev, killer, s);
    const agents = uniq(seq.flatMap((e) => e.doc.entities.filter((x) => x !== killer && x !== obj.key && (x.startsWith('character:')) && mentions(s.ctx.lexicon, eventText(e.event), x))));
    return {
      kind: 'answer',
      headline: `${agents.length ? list(agents.map((x) => s.label(x))) : 'The records do not single anyone out'} — ${s.short(killer)}, who killed ${s.short(obj.key)}, is defeated in ${chList(seq.map((e) => e.chapter))}.`,
      statements: [...seq.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })), ...k.cites.filter((c) => c.record).map((c) => ({ text: `SHINOBI's character record: “${c.quote}”.`, basis: 'derived' as const, cites: [c] }))],
    };
  }
  // seal / defeat / revive / save / capture: find the event, name the others it names.
  const phrase: Record<string, string> = { seal: 'sealed', defeat: 'defeated', beat: 'defeated', revive: 'revived', reanimate: 'reanimated', save: 'saved', captur: 'captured', capture: 'captured', kidnapp: 'captured', kidnap: 'captured' };
  const r = await s.find(`${s.short(obj.key)} ${phrase[v] ?? v}`);
  const ev = s.eventOf(r);
  if (!ev || !(r.confidence === 'high' || r.confidence === 'good' || r.confidence === 'ambiguous')) return null;
  const agents = ev.doc.entities.filter((x) => x !== obj.key && (x.startsWith('character:') || x.startsWith('mask:')) && mentions(s.ctx.lexicon, eventText(ev.event), x));
  agents.forEach((x) => s.note({ key: x, label: s.label(x), matched: s.short(x), fuzzy: false, start: 0, end: 0 }));
  return {
    kind: 'answer',
    headline: agents.length ? `${list(agents.map((x) => s.label(x)))} — in ${chLabel(ev.chapter)}.` : `The record of ${chLabel(ev.chapter)} does not name who did it.`,
    statements: [{ text: ev.event.description, basis: 'canon', cites: [citeEvent(ev)] }],
  };
}

/* ---------------- ordering ---------------- */

interface Located { label: string; chapters: number[]; statements: Statement[]; flashback: boolean }

async function locate(clause: string, s: Session, predicate?: string): Promise<Located | null> {
  const c = clause.replace(/^(the|a) /i, '').trim();
  const n = simp(c);
  const ents = s.detect(c).matches.filter((m) => m.key.startsWith('character:') || m.key.startsWith('mask:'));
  const deathish = /\b(die|dies|died|dying|death|deaths|killed)\b/.test(n) || (predicate && /\b(die|dies|died|death)\b/.test(predicate));
  const reviveish = /\b(revival|revived|revive|brought back|back to life)\b/.test(n);
  // "Naruto defeats Pain": the end of their fight.
  if (ents.length === 2 && /\b(beat|beats|defeat|defeats|defeated|wins against)\b/.test(n)) {
    const t = fightThread(s.ctx, ents[0].key, ents[1].key, s.progress);
    if (t.length) {
      const last = [...t].reverse().find((e) => e.event.eventRole === 'resolved') ?? t.at(-1)!;
      const seq = defeatSequence(last, ents[1].key, s);
      return { label: cap(c.replace(/\?$/, '')), chapters: seq.map((e) => e.chapter), statements: seq.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] })), flashback: false };
    }
  }
  // "Naruto meeting his father" (already resolved to a name): the first scene with both.
  if (ents.length === 2 && /\b(meet|meets|met|meeting|encounter)\b/.test(n)) {
    const m = firstMeeting(s.ctx, ents[0].key, ents[1].key, s.progress);
    if (m) return { label: cap(c.replace(/\?$/, '')), chapters: [m.chapter], statements: [{ text: m.event.description, basis: 'canon', cites: [citeEvent(m)] }], flashback: false };
  }
  if (ents.length === 1 && (deathish || reviveish)) {
    const d = deathOf(s.ctx, ents[0].key, s.progress, deathish ? 'death' : 'revival');
    if (d && (d.events.length || d.record)) {
      const chapters = d.events.length ? d.events.map((e) => e.chapter) : [d.record!.chapter];
      const statements: Statement[] = d.events.map((e) => ({ text: e.event.description, basis: 'canon' as const, cites: [citeEvent(e)] }));
      if (!d.events.length && d.record) statements.push({ text: `SHINOBI's character record: “${d.record.quote}”.`, basis: 'derived', cites: [citeRecord(d.record, s.label(ents[0].key))] });
      return { label: `${s.short(ents[0].key)}'s ${deathish ? 'death' : 'revival'}`, chapters, statements, flashback: d.events.some((e) => e.event.eventType === 'flashback') };
    }
    if (deathish) return null;
  }
  const r = await s.find(predicate && !n.includes(simp(predicate)) ? `${c} ${predicate}` : c);
  if (!r.best || !(r.confidence === 'high' || r.confidence === 'good' || r.confidence === 'ambiguous' || (r.confidence === 'possible' && r.best.signals.entities >= 0.99))) return null;
  const ev = s.eventOf(r);
  const statements: Statement[] = ev
    ? [{ text: ev.event.description, basis: 'canon', cites: [citeEvent(ev)] }]
    : (() => { const sc = s.summaryCite(r.best!.chapter); return sc ? [{ text: sc.quote, basis: 'canon' as const, cites: [sc] }] : []; })();
  return { label: cap(c.replace(/\?$/, '')), chapters: [r.best.chapter], statements, flashback: !!ev && (ev.event.eventType === 'flashback' || ev.event.eventRole === 'referenced') };
}

function splitOr(text: string): string[] {
  return text.split(/\s*(?:,\s*or|\bor\b|,|;)\s*/i).map((x) => x.trim()).filter(Boolean);
}

async function answerOrder(q: string, s: Session): Promise<Partial | null> {
  const clean = q.replace(/\?$/, '').trim();
  let clauses: string[] | null = null;
  let mode: 'first' | 'later' | 'before-after' | 'yesno-before' | 'yesno-after' | 'order' | 'why-after' | 'why-before' = 'first';
  let predicate: string | undefined;
  let m: RegExpMatchArray | null;

  if ((m = clean.match(/^(?:who|which(?: \w+)?)\s+(?:is|was)?\s*(dies|died|die|is revealed|was revealed|is unmasked|happens|happened|comes|came|appears|appeared|is|was|occurs)?\s*(first|earlier|later|last|second)\b[,:]?\s*(.+)$/i))) {
    clauses = splitOr(m[3]); predicate = m[1]?.replace(/^(is|was) /, '') ?? undefined; mode = /later|last|second/.test(m[2]) ? 'later' : 'first';
  } else if ((m = clean.match(/^which is (earlier|first|later)[,:]?\s*(.+)$/i))) {
    clauses = splitOr(m[2]); mode = m[1].toLowerCase() === 'later' ? 'later' : 'first';
  } else if ((m = clean.match(/^(?:did|does|do)\s+(.+?)\s+(die|dies|died)\s+(first|earlier|later)$/i))) {
    clauses = splitOr(m[1]); predicate = 'dies'; mode = m[3].toLowerCase() === 'later' ? 'later' : 'first';
  } else if ((m = clean.match(/^(?:does|did|is|was|do)\s+(.+?)\s+(before or after|after or before)\s+(.+)$/i))) {
    clauses = [m[1], m[3]]; mode = 'before-after';
  } else if ((m = clean.match(/^(?:does|did|is|was|do)\s+(.+?)\s+(before|after)\s+(.+)$/i))) {
    clauses = [m[1], m[3]]; mode = m[2].toLowerCase() === 'before' ? 'yesno-before' : 'yesno-after';
  } else if ((m = clean.match(/^why (?:does|did|is|was|do)\s+(.+?)\s+(before|after)\s+(.+)$/i))) {
    clauses = [m[1], m[3]]; mode = m[2].toLowerCase() === 'after' ? 'why-after' : 'why-before';
  } else if ((m = clean.match(/^(?:put|place|list|sort) (?:these|them|the following)?\s*(?:events )?in (?:story |chronological )?order[:,]?\s*(.+)$/i)) || (m = clean.match(/^in what order do (.+?) happen$/i))) {
    clauses = m[1].split(/\s*(?:,|\band\b|;)\s*/i).map((x) => x.trim()).filter(Boolean); mode = 'order';
  }
  if (!clauses || clauses.length < 2) return null;

  // "Asuma die before or after Jiraiya": the second clause borrows the first one's verb.
  const verbOf = (c: string) => c.match(/\b(die|dies|died|dying|is revealed|revealed|unmasked|confesses|revived|dies?)\b/i)?.[0];
  const firstVerb = verbOf(clauses[0]) ?? predicate;
  const located: Located[] = [];
  for (const c of clauses) {
    const needsVerb = s.detect(c).matches.length && c.split(/\s+/).length <= 3 && !verbOf(c);
    const loc = await locate(c, s, needsVerb ? firstVerb ?? predicate : predicate);
    if (!loc) {
      return { kind: 'refuse', headline: `The records do not place “${c}”, so the two cannot be compared.`, statements: [], alternatives: [] };
    }
    located.push(loc);
  }
  const at = (l: Located) => Math.min(...l.chapters);
  const sorted = [...located].sort((a, b) => at(a) - at(b));
  const statements = located.flatMap((l) => l.statements);
  if (located.some((l) => l.flashback)) statements.push({ text: 'Order here is the order of the chapters. One of these moments is told in a flashback, so it happened earlier in the story than where it is shown.', basis: 'note', cites: [] });
  const ch = (l: Located) => chList(l.chapters);
  const same = at(sorted[0]) === at(sorted[1]) && sorted.length === 2;
  if (same) return { kind: 'answer', headline: `Both come in the same chapter: ${ch(sorted[0])}.`, statements };

  const [A, B] = located;
  switch (mode) {
    case 'first':
      return { kind: 'answer', headline: `${sorted[0].label} comes first, in ${ch(sorted[0])}; ${sorted.slice(1).map((l) => `${l.label} follows in ${ch(l)}`).join('; ')}.`, statements };
    case 'later': {
      const late = sorted.at(-1)!;
      return { kind: 'answer', headline: `${late.label} comes later, in ${ch(late)}; ${sorted.slice(0, -1).map((l) => `${l.label} is earlier, in ${ch(l)}`).join('; ')}.`, statements };
    }
    case 'before-after': {
      const rel = at(A) < at(B) ? 'before' : 'after';
      return { kind: 'answer', headline: `${A.label} comes ${rel} ${B.label}: ${ch(A)}, against ${ch(B)}.`, statements };
    }
    case 'yesno-before':
    case 'yesno-after': {
      const truth = at(A) < at(B) ? 'before' : 'after';
      const asked = mode === 'yesno-before' ? 'before' : 'after';
      return { kind: 'answer', headline: `${truth === asked ? 'Yes' : 'No'} — ${A.label} comes ${truth} ${B.label}: ${ch(A)}, against ${ch(B)}.`, statements };
    }
    case 'why-after':
    case 'why-before': {
      const truth = at(A) < at(B) ? 'before' : 'after';
      const asked = mode === 'why-after' ? 'after' : 'before';
      if (truth !== asked) return { kind: 'premise', headline: `That premise is mistaken: ${A.label} comes ${truth} ${B.label}, not ${asked} — ${ch(A)}, against ${ch(B)}.`, statements };
      return { kind: 'answer', headline: `${A.label} does come ${asked} ${B.label} (${ch(A)}, against ${ch(B)}); the records show what happens, not a reason for the order.`, statements };
    }
    case 'order':
      return { kind: 'answer', headline: `In chapter order: ${sorted.map((l) => `${l.label} (${ch(l)})`).join(', then ')}.`, statements };
  }
}

/* ---------------- comparison ---------------- */

async function answerCompare(aText: string, bText: string, s: Session): Promise<Partial | null> {
  const a = await locate(`${aText} death`, s, 'dies');
  const b = await locate(`${bText} death`, s, 'dies');
  if (!a || !b) return null;
  const first = Math.min(...a.chapters) <= Math.min(...b.chapters) ? a : b;
  const second = first === a ? b : a;
  return {
    kind: 'answer',
    headline: `${first.label} comes in ${chList(first.chapters)}; ${second.label} in ${chList(second.chapters)}. Each record is quoted below so the two can be read side by side.`,
    statements: [...a.statements, ...b.statements],
  };
}

/* ---------------- neighbours ---------------- */

async function answerNeighbour(clause: string, dir: 'after' | 'before', s: Session): Promise<Partial> {
  const loc = await locate(clause, s);
  if (!loc) return { kind: 'refuse', headline: `The records do not place “${clause}”.`, statements: [] };
  const anchor = dir === 'after' ? Math.max(...loc.chapters) : Math.min(...loc.chapters);
  const idx = readerIndex(s.ctx, s.progress);
  const statements: Statement[] = [...loc.statements];
  const nextCh = dir === 'after' ? anchor + 1 : anchor - 1;
  // Events of the anchor chapter that come after the located one, then the next chapter's overview.
  const sameChapterLater = dir === 'after' ? (idx.byChapter.get(anchor) ?? []).filter((e) => !statements.some((st) => st.cites[0]?.quote === e.event.description)).slice(-1) : [];
  for (const e of sameChapterLater) statements.push({ text: e.event.description, basis: 'canon', cites: [citeEvent(e)] });
  const sc = s.summaryCite(nextCh);
  if (sc) statements.push({ text: sc.quote, basis: 'canon', cites: [sc] });
  return { kind: 'answer', headline: `${loc.label} is in ${chList(loc.chapters)}. ${dir === 'after' ? 'What follows' : 'What leads up to it'}, from ${chLabel(nextCh)}:`, statements };
}

/* ---------------- default: the Finder ---------------- */

async function answerByFinder(q: string, s: Session, isWhen: boolean): Promise<Partial> {
  s.via = 'finder';
  // "…come back to Konoha after training with Jiraiya": search the main clause, keep the
  // "after/before" part as a constraint on the answer, and drop purpose clauses ("to join Orochimaru").
  const split = q.match(/^(.+?)\s*,?\s+\b(after|before)\b\s+(.{6,})$/i);
  const mainQ = (split ? split[1] : q).replace(/\s+(?:in order )?to (?:join|become|go|find|get|see|meet|save|help|kill|stop)\b.*$/i, '').trim();
  if (split && !/^(when|which|what|in which)\b/i.test(split[3])) {
    const anchor = await locate(split[3], s);
    if (anchor) {
      const r0 = await s.find(mainQ);
      const ok = (n: number) => (split[2].toLowerCase() === 'after' ? n >= Math.min(...anchor.chapters) : n <= Math.max(...anchor.chapters));
      const pick = r0.ranked?.find((x) => ok(x.chapter));
      if (pick) {
        s.steps.push(`“${split[2]} ${split[3]}” → ${chList(anchor.chapters)}; the answer must come ${split[2].toLowerCase()} it`);
        const idx = readerIndex(s.ctx, s.progress);
        const ev = pick.eventId ? (idx.byChapter.get(pick.chapter) ?? []).find((e) => e.event.id === pick.eventId) : null;
        const sc = ev ? null : s.summaryCite(pick.chapter);
        const st: Statement[] = ev ? [{ text: ev.event.description, basis: 'canon', cites: [citeEvent(ev)] }] : sc ? [{ text: sc.quote, basis: 'canon', cites: [sc] }] : [];
        return { kind: 'answer', headline: `${ev ? `${cap(ev.event.title)} — ` : ''}${chLabel(pick.chapter)}, ${split[2].toLowerCase()} ${anchor.label.charAt(0).toLowerCase()}${anchor.label.slice(1)} (${chList(anchor.chapters)}).`, statements: [...st, ...anchor.statements.slice(0, 1)] };
      }
    }
  }
  const r = await s.find(mainQ);
  for (const e of r.understood.entities) s.note(e);
  if (!r.best || r.confidence === null) {
    return { kind: 'refuse', headline: 'No chapter record answers that.', statements: [{ text: r.notices.find((x) => /No chapter/.test(x)) ?? 'Try naming the characters involved or what happens.', basis: 'note', cites: [] }], alternatives: ['Name the characters involved', 'Describe what happens in the scene'] };
  }
  const weak = r.confidence === 'possible' && !(r.best.signals.entities >= 0.99 && (r.best.signals.type >= 1 || r.best.signals.lexical >= 0.4));
  if (r.confidence === 'possible' && !weak) s.notices.push('This is the closest match in the records rather than a certain one.');
  const ev = s.eventOf(r);
  const statements: Statement[] = [];
  if (ev) statements.push({ text: ev.event.description, basis: 'canon', cites: [citeEvent(ev)] });
  else { const sc = s.summaryCite(r.best.chapter); if (sc) statements.push({ text: sc.quote, basis: 'canon', cites: [sc] }); }
  // A moment told across adjacent chapters: cite the neighbour too.
  for (const g of r.groups) for (const it of g.items) {
    if (Math.abs(it.chapter - r.best.chapter) === 1 && it.eventId && statements.length < 3) {
      const e2 = s.eventOf(r, it);
      if (e2) statements.push({ text: e2.event.description, basis: 'canon', cites: [citeEvent(e2)] });
    }
  }
  const alts = r.candidates.slice(0, 3).map((c) => `${c.matchedHeading} (ch. ${c.chapter})`);
  if (weak) {
    return { kind: 'refuse', headline: `The records do not clearly answer that. The closest match is ${chLabel(r.best.chapter)}: “${r.best.matchedHeading}”.`, statements: [], alternatives: alts };
  }
  if (r.confidence === 'ambiguous' && r.clarification) {
    const opts = r.clarification.options.filter((o) => Math.abs(o.chapter - r.best!.chapter) > 2);
    if (opts.length && !isWhen) {
      return { kind: 'clarify', headline: r.clarification.question, statements, clarification: { question: r.clarification.question, options: r.clarification.options.map((o) => ({ label: o.label, query: `What happens in chapter ${o.chapter}?` })) } };
    }
    if (opts.length) s.notices.push(`Other moments also fit: ${opts.map((o) => o.label).join('; ')}.`);
  }
  const head = ev ? `${cap(ev.event.title)} — ${chLabel(r.best.chapter)}.` : `${chLabel(r.best.chapter).replace(/^c/, 'C')}.`;
  return { kind: 'answer', headline: head, statements, alternatives: alts };
}

/** When a character is beaten for good: their death if the records show one, else their last fight. */
function defeatOf(key: string, s: Session): EventRec | null {
  const d = deathOf(s.ctx, key, s.progress);
  if (d?.events.length) return d.events.at(-1)!;
  return lastBattle(s.ctx, key, s.progress);
}

/** The closing sequence of a defeat: the final event plus the same pair's battle events in the chapter before. */
function defeatSequence(last: EventRec, key: string, s: Session): EventRec[] {
  const idx = readerIndex(s.ctx, s.progress);
  const others = last.doc.entities.filter((x) => x !== key && x.startsWith('character:'));
  const before = idx.events.filter((e) => e !== last && e.chapter >= last.chapter - 1 && e.chapter <= last.chapter && e.event.eventType === 'battle'
    && e.doc.entities.includes(key) && others.some((o) => e.doc.entities.includes(o)) && idx.events.indexOf(e) < idx.events.indexOf(last));
  return [...before.slice(-1), last];
}

/* ---------------- premises checked against the records ---------------- */

/**
 * Claims a question takes for granted that the records can refute outright:
 * a technique the character is never recorded using, a spouse who is not
 * theirs, a Hokage who never held the title, an organisation they never
 * joined. Only refuted when the relevant record exists and says otherwise;
 * a missing record is not a refutation.
 */
async function checkPremises(qq: string, nn: string, s: Session): Promise<Partial | null> {
  const ents = s.detect(qq).matches.slice().sort((a, b) => a.start - b.start);
  const people = ents.filter((e) => e.key.startsWith('character:'));
  const jutsu = ents.filter((e) => e.key.startsWith('jutsu:'));
  const snap = s.ctx.snapshot;
  const characterOf = (key: string) => snap?.characters.find((c) => `character:${c.id}` === key);
  const idx = readerIndex(s.ctx, s.progress);

  // A named opponent doesn't make a technique a joint action. Check the
  // subject before the verb, keeping the opponent for retrieval if valid.
  if (people.length === 2 && jutsu.length === 1) {
    const action = nn.match(/\b(?:uses?|used|using|casts?|performs?)\b/);
    const verbAt = action ? nn.slice(0, action.index).trim().split(' ').length : -1;
    if (people[0].end === verbAt && jutsu[0].start > verbAt && people[1].start >= jutsu[0].end) {
      const user = characterOf(people[0].key);
      const ability = jutsu[0].key;
      if (user && !user.techniques.some(t => t.value === ability.slice('jutsu:'.length) && isRevealed(t, s))
        && !idx.events.some(e => eventUsesJutsu(s.ctx.lexicon, e.event, user.id, ability))) {
        return { kind: 'premise', headline: `No available record shows ${s.label(people[0].key)} using ${s.label(ability)}.`, statements: [] };
      }
    }
  }

  // "Rock Lee uses Rasengan", "When does Naruto learn Chidori?"
  if (people.length === 1 && jutsu.length === 1 && /\b(use|uses|used|using|learn|learns|learned|learnt|master|masters|mastered|perform|performs|performed|cast|casts|awaken|awakens|awakened|awakening|activate|activates|activated|unlock|unlocks|unlocked|gain|gains|gained|obtain|obtains|obtained)\b/.test(nn)) {
    // A name following the technique in "X uses Y against Z" is the
    // target. Unknown or masked actors cannot be replaced with that target.
    if (people[0].start >= jutsu[0].end && /\b(?:against|on|to (?:kill|stop|attack|defeat|hit))\b/.test(nn)) {
      s.via = 'scope';
      return { kind: 'refuse', headline: 'I could not identify who performed that technique in the available records.', statements: [] };
    }
    const c = characterOf(people[0].key);
    const jid = jutsu[0].key.slice('jutsu:'.length);
    const known = c?.techniques.some((t) => t.value === jid && isRevealed(t, s));
    // Gaining a technique ("awakens the Sharingan") is like learning it: their technique record must list it.
    const learning = /\b(learn|learns|learned|learnt|master|masters|mastered|awaken|awakens|awakened|awakening|unlock|unlocks|unlocked|gain|gains|gained|obtain|obtains|obtained)\b/.test(nn);
    // Being in a scene with a technique is not using it: the event's own text must have the character
    // use it (eventUsesJutsu), and learning it needs their technique record.
    const pid = people[0].key.slice('character:'.length);
    const shown = learning && !known ? [] : idx.events.filter((e) => eventUsesJutsu(s.ctx.lexicon, e.event, pid, jid));
    if (c && !known && !shown.length) {
      return { kind: 'premise', headline: `The records never show ${s.label(people[0].key)} using ${s.label(jutsu[0].key)}.`, statements: [{ text: `${s.label(people[0].key)}'s technique record does not list it, and no chapter record has them use it.`, basis: 'note', cites: [] }] };
    }
    // "learns the Rasengan by popping water balloons" is the training, not its first use.
    const trained = learning && /\b(?:by|from|with|while|during|through)\b/.test(nn.slice(jutsu[0].end));
    if (shown.length && !trained) {
      const first = shown[0];
      return { kind: 'answer', headline: `${s.label(people[0].key)} first uses ${s.label(jutsu[0].key)} in ${chLabel(first.chapter)}.`, statements: [{ text: first.event.description, basis: 'canon', cites: [citeEvent(first)] }] };
    }
  }
  // "Tsunade summons Gamabunta": refuted only when the records do show the summoning, by someone else.
  // The summoned one is named right after the verb ("summons Gamabunta", "summon the toad Gamabunta");
  // "Tsunade fights Orochimaru with the summons" is not about summoning Orochimaru.
  const summonedAfterVerb = people.length === 2 && new RegExp(`\\bsummon(?:s|ed|ing)? (?:\\w+ ){0,2}${people[1].matched.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(nn);
  if (summonedAfterVerb) {
    const [who, summoned] = people;
    const SUMMON = /\bsummon/;
    const scenes = idx.events.filter((e) => e.event.characterIds.includes(summoned.key.slice('character:'.length)) && SUMMON.test(eventText(e.event).toLowerCase()));
    const by = (id: string) => scenes.filter((e) => eventCredits(s.ctx.lexicon, e.event, id, summoned.key, SUMMON));
    const mine = by(who.key.slice('character:'.length));
    if (mine.length) {
      return { kind: 'answer', headline: `${s.label(who.key)} summons ${s.label(summoned.key)} in ${chLabel(mine[0].chapter)}.`, statements: [{ text: mine[0].event.description, basis: 'canon', cites: [citeEvent(mine[0])] }] };
    }
    const others = uniq(scenes.flatMap((e) => e.event.characterIds.filter((id) => id !== who.key.slice('character:'.length) && by(id).some((x) => x === e)).map((id) => `character:${id}`)));
    if (others.length) {
      const ev = scenes.find((e) => others.some((o) => by(o.slice('character:'.length)).includes(e)))!;
      return { kind: 'premise', headline: `The records never show ${s.label(who.key)} summoning ${s.label(summoned.key)}; ${list(others.slice(0, 3).map((o) => s.label(o)))} ${others.length > 1 ? 'do' : 'does'}.`, statements: [{ text: ev.event.description, basis: 'canon', cites: [citeEvent(ev)] }] };
    }
  }
  // Do not turn a fight into proof of a death. A single named subject
  // followed by "dies fighting" must have a death in the visible records.
  if (people.length === 2 && /\b(?:die|dies|died) (?:while )?(?:fighting|against|battling)\b/.test(nn)
      && !deathOf(s.ctx, people[0].key, s.progress)) return noDeath(people[0].key, s);
  // "Naruto marries Sakura"
  if (people.length === 2 && /\b(marry|marries|married|marrying|wedding|wife|husband)\b/.test(nn)) {
    const spouses = relatives(s.ctx, people[0].key, 'spouse', s.progress);
    if (spouses.length && !spouses.some((x) => x.key === people[1].key)) {
      const sp = spouses[0];
      return { kind: 'premise', headline: `That premise is mistaken: in the records ${s.label(people[0].key)}'s spouse is ${s.label(sp.key)}, not ${s.short(people[1].key)}.`, statements: [{ text: `SHINOBI's character record: “${sp.fact.quote}”.`, basis: 'derived', cites: [citeRecord(sp.fact, s.label(sp.key))] }] };
    }
  }
  // An unverified wedding is not a dated event, even if both people appear together.
  if (people.length === 2 && /\b(?:marry|marries|marrying|wedding)\b/.test(nn)
    && !relatives(s.ctx, people[0].key, 'spouse', s.progress).some(r => r.key === people[1].key)
    && !idx.events.some(e => people.every(p => e.doc.entities.includes(p.key)) && /\b(?:marry|marries|married|wedding)\b/i.test(e.event.description))) {
    s.via = 'scope';
    return { kind: 'refuse', headline: 'I could not verify a marriage between those characters in the available records.', statements: [] };
  }
  // "Sasuke becomes Hokage", "Shikamaru becomes Kazekage"
  // Not the Raikage, Mizukage or Tsuchikage: TITLE_HOLDERS lacks their epilogue successors (ch. 700), so a "never" would be wrong.
  const hk = nn.match(/\b(?:become|becomes|becoming|became|named|made|appointed|elected|promoted to|takes? over as) (?:the )?(hokage|kazekage)\b/);
  // The title word itself may resolve to its holder ("Kazekage" → Gaara): that is not a person being asked about.
  const claimants = hk ? people.filter((p) => simp(p.matched) !== hk[1]) : [];
  if (hk && claimants.length === 1 && !/\b(first|second|third|fourth|fifth|sixth|seventh)\b/.test(nn) && !TITLE_HOLDERS[hk[1]].includes(claimants[0].key.slice('character:'.length))) {
    const title = cap(hk[1]);
    // Only the Hokage list is complete in TITLE_HOLDERS (the others hold just the Kage the story features), and it
    // includes the story's ending (the Sixth and Seventh Hokage): listed only for a reader who has finished.
    const holders = s.progress.mode === 'full' && hk[1] === 'hokage' ? TITLE_HOLDERS[hk[1]].map((id) => `character:${id}`).filter((k) => s.ctx.lexicon.labels.has(k)) : [];
    return { kind: 'premise', headline: `That premise is mistaken: ${s.label(claimants[0].key)} never becomes ${title} in the manga.${holders.length ? ` The ${title} ${holders.length > 1 ? 'are' : 'is'} ${list(holders.map((k) => s.label(k)))}.` : ''}`, statements: [] };
  }
  // Other villages have incomplete succession lists. Require evidence
  // for the title without claiming we know all of its holders.
  const promotion = nn.match(/\b(?:becomes?|becoming|became|named|appointed|elected|promoted to|takes? over as) (?:the )?(raikage|mizukage|tsuchikage)\b/);
  if (promotion && promotion.index !== undefined) {
    const subjects = people.filter(p => p.end <= nn.slice(0, promotion.index).trim().split(' ').length);
    if (subjects.length === 1 && !TITLE_HOLDERS[promotion[1]].includes(subjects[0].key.slice('character:'.length))
      && !idx.events.some(e => e.doc.entities.includes(subjects[0].key)
        && e.event.description.toLowerCase().includes(promotion[1])
        && /\b(?:becomes?|named|appointed|successor|new|succeeds?)\b/i.test(e.event.description))) {
      s.via = 'scope';
      return { kind: 'refuse', headline: `I could not verify that appointment as ${cap(promotion[1])} in the available records.`, statements: [] };
    }
  }
  // "Gaara joins the Akatsuki"
  const join = nn.match(/\b(?:join|joins|joined|becomes a member of)\b(?: the)? (.+)$/);
  if (join && people.length === 1 && snap) {
    const org = snap.archive.find((a) => a.kind === 'organization' && ` ${join[1]} `.includes(` ${simp(a.name)} `));
    const c = characterOf(people[0].key);
    if (org && c) {
      const member = c.affiliations.some((a) => a.value.ref.id === org.id) || snap.characters.some((x) => x.id === c.id && x.relationships.some((r) => r.value.target.id === org.id));
      const inEvents = idx.events.some((e) => e.doc.entities.includes(people[0].key) && mentions(s.ctx.lexicon, eventText(e.event), people[0].key) && simp(eventText(e.event)).includes(`joins ${simp(org.name)}`));
      if (!member && !inEvents) {
        return { kind: 'premise', headline: `The records never show ${s.label(people[0].key)} joining ${org.name}.`, statements: [{ text: `${s.label(people[0].key)}'s affiliations in SHINOBI do not include ${org.name}.`, basis: 'note', cites: [] }] };
      }
    }
  }
  return null;
}

const isRevealed = (f: { gate?: unknown; gateStatus?: string }, s: Session) => isFactRevealed(f as Parameters<typeof isFactRevealed>[0], s.progress);
