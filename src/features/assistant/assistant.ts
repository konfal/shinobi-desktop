/**
 * Shinobi Assistant — retrieval-grounded, on-device.
 *
 * It answers only from the knowledge base, after the spoiler filter has run:
 *   1. find the entities a question is about (names, aliases, given names);
 *   2. collect the revealed passages about them (profile text, overviews,
 *      relationships, Mystery Archive lines);
 *   3. rank sentences against the question and quote the best ones with
 *      their source, labelled canon / unresolved / theory / not canon.
 *
 * It never writes new lore. Hypothetical match-ups are answered as "the story
 * doesn't settle this" plus each side's documented record. When nothing
 * relevant is revealed it says so — with the same wording whether the topic
 * is unknown or beyond the reader, so the reply itself cannot spoil.
 *
 * A generative model can later rephrase these passages (see AnswerEngine),
 * but it must only ever receive what `retrieve` returns.
 */
import { MYSTERIES } from '../../database/content/mysteries.ts';
import type { ArchiveEntry, Character, ContentSnapshot, EntityRef, Gated, Jutsu, ReaderProgress } from '../../database/types.ts';
import { rankSentence, rankTimeline } from '../../database/ranks.ts';
import { viewMysteries } from '../mysteries/mysteries.ts';
import { isFactRevealed } from '../spoilers/spoilers.ts';

type Entity = Character | Jutsu | ArchiveEntry;
export type Label = 'canon' | 'open' | 'theory' | 'speculation' | 'note';

export interface Passage { text: string; source: EntityRef | { kind: 'mystery'; id: string }; sourceName: string; label: Label }
export interface Answer {
  intent: 'explain' | 'relationship' | 'compare' | 'versus' | 'none';
  /** Entities the question was understood to be about. */
  about: { ref: EntityRef; name: string }[];
  passages: Passage[];
  /** Read-more links, all visible to the reader. */
  links: EntityRef[];
}

export interface AnswerEngine {
  answer(question: string, snapshot: ContentSnapshot, progress: ReaderProgress): Promise<Answer>;
}

export const NOT_FOUND = 'I couldn’t find anything about that in the archive within your current spoiler setting. Try another name, or adjust spoiler protection in Profile.';

const STOP = new Set(('a an the of to in on and or is are was were be been do does did why how what who whom which when where '
  + 'can could would should will about between explain tell me with from that this it its his her their they he she as at by for '
  + 'than more most into vs versus difference differences differ different compare relationship related').split(' '));

/** Very light stemming so "join" meets "joined" and "orders" meets "ordered". */
const stem = (w: string) => (w.length > 5 ? w.replace(/(ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w);
const words = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) ?? [];
const norm = (s: string) => words(s).join(' ');
const refOf = (e: Entity): EntityRef => ('techniques' in e ? { kind: 'character', id: e.id } : 'classification' in e ? { kind: 'jutsu', id: e.id } : { kind: e.kind, id: e.id });
const keyOf = (r: EntityRef) => `${r.kind}:${r.id}`;
const revealed = <T>(xs: Gated<T>[], p: ReaderProgress) => xs.filter((x) => isFactRevealed(x, p)).map((x) => x.value);
const sentences = (t: string) => t.replace(/^[-•]\s*/, '').split(/(?<=[.!?])\s+(?=[A-Z“"])/).map((x) => x.trim()).filter((x) => x.length > 12);

interface Index { entities: Entity[]; byKey: Map<string, Entity>; names: { phrase: string; e: Entity; weight: number }[] }

function buildIndex(snapshot: ContentSnapshot, p: ReaderProgress): Index {
  const entities: Entity[] = [...snapshot.characters, ...snapshot.jutsu, ...snapshot.archive].filter((e) => isFactRevealed(e, p));
  const names: Index['names'] = [];
  const firstNames = new Map<string, Entity[]>();
  for (const e of entities) {
    // A one-line entry (a background figure) does not make a character prominent: otherwise "Sasuke" would
    // become ambiguous with Sasuke Sarutobi, whose record is a single sentence.
    const prominent = 'techniques' in e
      ? e.importance === 'major' || e.importance === 'supporting' || e.sections.length > 0 || e.intro.length > 1
      : true;
    names.push({ phrase: norm(e.name), e, weight: prominent ? 3 : 1 });
    const bare = norm(e.name.replace(/\s+(clan|village)$/i, ''));
    if (bare !== norm(e.name)) names.push({ phrase: bare, e, weight: 2 });
    if ('aliases' in e) for (const a of revealed(e.aliases ?? [], p)) names.push({ phrase: norm(a), e, weight: prominent ? 2 : 1 });
    if ('techniques' in e && prominent) {
      const given = norm(e.name.split(/\s+/)[0]);
      if (given.length > 2) firstNames.set(given, [...(firstNames.get(given) ?? []), e]);
    }
  }
  // A given name ("Itachi") resolves only when it is unambiguous among prominent characters.
  for (const [given, es] of firstNames) if (es.length === 1) names.push({ phrase: given, e: es[0], weight: 2 });
  names.sort((a, b) => b.phrase.length - a.phrase.length || b.weight - a.weight);
  return { entities, byKey: new Map(entities.map((e) => [keyOf(refOf(e)), e])), names };
}

/** Entities named in the question, longest phrase first, without overlaps. */
function link(question: string, idx: Index): Entity[] {
  let q = ` ${norm(question)} `;
  const found: Entity[] = [];
  for (const n of idx.names) {
    if (n.phrase.length < 3) continue;
    const needle = ` ${n.phrase} `;
    const at = q.indexOf(needle);
    if (at < 0) continue;
    if (!found.includes(n.e)) found.push(n.e);
    q = q.slice(0, at) + ' '.repeat(needle.length) + q.slice(at + needle.length);
  }
  return found;
}

/** Revealed passages about an entity, labelled. */
function passagesFor(e: Entity, p: ReaderProgress, idx: Index): Passage[] {
  const source = refOf(e);
  const out: Passage[] = [];
  const add = (text: string, label: Label = 'canon') => { for (const s of sentences(text)) out.push({ text: s, source, sourceName: e.name, label }); };
  if (e.tagline.length >= 30) add(e.tagline); // short taglines are placeholders ("Technique on record")
  if ('intro' in e) {
    revealed(e.intro, p).forEach((t) => add(t));
    for (const s of e.sections) revealed(s.paragraphs, p).forEach((t) => add(t));
    // Ranks come from the same time-aware records as the profile; anything not editor-verified carries its qualifier.
    for (const r of rankTimeline(e, p, { includePostSeries: p.mode === 'full' })) {
      out.push({ text: `Rank — ${rankSentence(e.name, r)}`, source, sourceName: e.name, label: r.verification === 'verified' ? 'canon' : 'note' });
    }
    for (const r of e.relationships) {
      if (!isFactRevealed(r, p)) continue;
      const t = idx.byKey.get(keyOf(r.value.target));
      if (t) out.push({ text: `${t.name} — ${r.value.note}`, source, sourceName: e.name, label: 'canon' });
    }
  } else if ('description' in e) {
    revealed(e.description, p).forEach((t) => add(t));
    for (const s of e.sections ?? []) revealed(s.paragraphs, p).forEach((t) => add(t));
    for (const f of revealed(e.facts ?? [], p)) out.push({ text: `${f.label}: ${f.value}.`, source, sourceName: e.name, label: 'canon' });
  } else {
    revealed(e.overview, p).forEach((t) => add(t));
    for (const s of e.sections ?? []) revealed(s.paragraphs, p).forEach((t) => add(t));
    for (const f of revealed(e.facts, p)) out.push({ text: `${f.label}: ${f.value}.`, source, sourceName: e.name, label: 'canon' });
  }
  return out;
}

function mysteryPassages(snapshot: ContentSnapshot, p: ReaderProgress, about: Set<string>): Passage[] {
  const out: Passage[] = [];
  for (const v of viewMysteries(snapshot, p, MYSTERIES)) {
    const src = { kind: 'mystery' as const, id: v.mystery.id };
    const touches = (basis: EntityRef[]) => basis.some((b) => about.has(keyOf(b)));
    const push = (cs: typeof v.established, label: Label) => {
      for (const c of cs) if (touches(c.basis)) out.push({ text: c.text, source: src, sourceName: `Mystery Archives · ${v.mystery.title}`, label });
    };
    push(v.context, 'canon'); push(v.established, 'canon'); push(v.open, 'open'); push(v.theories, 'theory');
  }
  return out;
}

function rank(passages: Passage[], question: string, names: string[], limit: number): Passage[] {
  const q = new Set(words(question).filter((w) => !STOP.has(w) && w.length > 2).map(stem));
  const nameWords = new Set(names.flatMap((n) => words(n)).map(stem));
  const why = /^\s*why\b|\breason\b/i.test(question);
  const scored = passages.map((ps, i) => {
    const ws = words(ps.text);
    let score = 0;
    for (const w of new Set(ws.map(stem))) if (q.has(w)) score += nameWords.has(w) ? 0.6 : 2; // question words beyond the names matter most
    // "Why" questions favour sentences that give reasons.
    if (why && /\b(because|in order to|to (prevent|protect|stop|watch)|ordered|revealed|so that|reason)\b/i.test(ps.text)) score += 1.5;
    // A passage about one asked-about entity that mentions another links them: worth more.
    const text = norm(ps.text);
    const own = norm(ps.sourceName);
    const cross = names.filter((n) => !own.includes(norm(n)) && text.includes(norm(n).split(' ')[0])).length;
    score += cross * 1.5;
    if (ps.label === 'theory') score -= 0.5;
    return { ps, score, i };
  });
  const top = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit);
  return top.sort((a, b) => a.i - b.i).map((x) => x.ps);
}

const VERSUS = /\b(could|would|can|will)\b.*\b(beat|defeat|win|kill|stop)\b|\bstronger than\b|\bwho (would )?win/i;
const COMPARE = /\b(differen\w*|compare|comparison|versus|vs\.?)\b/i;
const RELATION = /\b(relationship|related|between|connection|bond)\b/i;

export function answer(question: string, snapshot: ContentSnapshot, progress: ReaderProgress): Answer {
  const idx = buildIndex(snapshot, progress);
  const ents = link(question, idx);
  const about = ents.map((e) => ({ ref: refOf(e), name: e.name }));
  const aboutKeys = new Set(about.map((a) => keyOf(a.ref)));
  if (!ents.length) return { intent: 'none', about, passages: [], links: [] };

  const links = [...about.map((a) => a.ref)];
  const chars = ents.filter((e): e is Character => 'techniques' in e);

  // Hypothetical match-ups: never decided, only documented records side by side.
  if (chars.length >= 2 && VERSUS.test(question)) {
    const [a, b] = chars;
    const record = (c: Character) => {
      const tech = c.techniques.filter((t) => isFactRevealed(t, progress)).map((t) => idx.byKey.get(`jutsu:${t.value}`)?.name).filter(Boolean).slice(0, 6);
      const natures = revealed(c.natures, progress);
      const bits = [natures.length ? `natures: ${natures.join(', ')}` : '', tech.length ? `techniques on record: ${tech.join(', ')}` : ''].filter(Boolean);
      return { text: bits.length ? `${c.name} — ${bits.join('; ')}.` : `${c.name} — no abilities recorded at your spoiler setting.`, source: refOf(c), sourceName: c.name, label: 'canon' as const };
    };
    return {
      intent: 'versus', about, links,
      passages: [
        { text: `The story never stages a fight between ${a.name} and ${b.name}, so there is no canon answer. Anything beyond the records below is speculation.`, source: refOf(a), sourceName: 'Assistant', label: 'speculation' },
        record(a), record(b),
      ],
    };
  }

  const names = ents.map((e) => e.name);
  const pool = [...ents.flatMap((e) => passagesFor(e, progress, idx)), ...mysteryPassages(snapshot, progress, aboutKeys)];

  if (ents.length >= 2 && COMPARE.test(question)) {
    const per = ents.slice(0, 2).map((e) => {
      const own = passagesFor(e, progress, idx);
      const ranked = rank(own, question, [e.name], 3);
      const picked = ranked.length ? ranked : own.slice(0, 2);
      return picked.length > 1 || (picked[0] && picked[0].text !== e.tagline) ? picked
        : [...picked, { text: `The archive has no detailed description of ${e.name} yet.`, source: refOf(e), sourceName: e.name, label: 'note' as const }];
    });
    return { intent: 'compare', about, links, passages: per.flat() };
  }

  if (chars.length >= 2 && RELATION.test(question)) {
    const [a, b] = chars;
    const direct: Passage[] = [];
    for (const [x, y] of [[a, b], [b, a]] as const) {
      for (const r of x.relationships) {
        if (r.value.target.id === y.id && isFactRevealed(r, progress)) direct.push({ text: `${x.name} → ${y.name}: ${r.value.note}`, source: refOf(x), sourceName: x.name, label: 'canon' });
      }
    }
    const extra = rank(pool, question, names, 4).filter((ps) => !direct.some((d) => d.text === ps.text));
    return { intent: 'relationship', about, links, passages: [...direct, ...extra].slice(0, 6) };
  }

  const best = rank(pool, question, names, 5);
  // With nothing matching beyond the name, fall back to the lead entity's summary.
  const passages = best.length ? best : passagesFor(ents[0], progress, idx).slice(0, 3);
  for (const ps of passages) if (ps.source.kind !== 'mystery' && !links.some((l) => keyOf(l) === keyOf(ps.source as EntityRef))) links.push(ps.source as EntityRef);
  return { intent: 'explain', about, links, passages };
}

/** The on-device engine; a generative engine must wrap `answer`, never replace it. */
export const localEngine: AnswerEngine = {
  answer: async (q, s, p) => answer(q, s, p),
};
