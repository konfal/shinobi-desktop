/**
 * The archive's structured knowledge for question answering, read from the
 * same spoiler-filtered documents the Finder searches — never from anything
 * the reader has not reached.
 *
 * Sources, in order of authority:
 *  - chapter events (the written breakdowns): who is involved, what kind of
 *    event, its role in the chapter, its thread;
 *  - character milestones (death, revival, first appearance), each gated;
 *  - character relationships (family, teachers, partners), each gated.
 *
 * Every fact returned here carries the record it came from, so the engine can
 * cite it. Nothing is inferred beyond what those records state; where the
 * records are silent the functions return nothing.
 */
import { editorialChapters, type SnapshotLike } from '../../../database/manga/archive.ts';
import type { ChapterEvent } from '../../../database/manga/schema.ts';
import type { Character, ReaderProgress } from '../../../database/types.ts';
import { normalize } from '../../search/search.ts';
import { isFactRevealed } from '../../spoilers/spoilers.ts';

import { allDocuments, readerDocuments, type SearchDocument } from '../finder/documents.ts';
import type { FinderContext } from '../finder/finder.ts';
import { tokens } from '../finder/text.ts';
import type { Lexicon } from '../finder/vocabulary.ts';

export interface QaContext extends FinderContext {
  /** Characters (relationships, milestones). Optional: without it, relationship questions are refused. */
  snapshot?: SnapshotLike | null;
}

/** One authored event the reader may see, with the raw record it came from. */
export interface EventRec {
  doc: SearchDocument;
  event: ChapterEvent;
  chapter: number;
}

export interface RecordFact {
  /** The character record the fact is stored on. */
  characterId: string;
  /** The stored text (a milestone label or relationship note), quoted as-is. */
  quote: string;
  chapter?: number;
}

/* ------------------------------------------------------------------ */
/* Index (memoised per reader document set)                            */
/* ------------------------------------------------------------------ */

interface Index {
  events: EventRec[];
  byEntity: Map<string, EventRec[]>;
  byChapter: Map<number, EventRec[]>;
  summaries: Map<number, SearchDocument>;
}
const indexCache = new WeakMap<SearchDocument[], Index>();

export function readerIndex(ctx: QaContext, progress: ReaderProgress): Index {
  const docs = readerDocuments(allDocuments(ctx.evidence), progress);
  const hit = indexCache.get(docs);
  if (hit) return hit;
  const raw = new Map<string, ChapterEvent>();
  for (const c of editorialChapters()) for (const e of c.events) raw.set(`${c.number}:${e.id}`, e);
  const events: EventRec[] = [];
  const byEntity = new Map<string, EventRec[]>();
  const byChapter = new Map<number, EventRec[]>();
  const summaries = new Map<number, SearchDocument>();
  for (const d of docs) {
    if (d.kind === 'summary') summaries.set(d.chapter, d);
    if (d.kind !== 'event' || !d.eventId) continue;
    const event = raw.get(`${d.chapter}:${d.eventId}`);
    if (!event) continue;
    const rec: EventRec = { doc: d, event, chapter: d.chapter };
    events.push(rec);
    for (const k of new Set(d.entities)) byEntity.set(k, [...(byEntity.get(k) ?? []), rec]);
    byChapter.set(d.chapter, [...(byChapter.get(d.chapter) ?? []), rec]);
  }
  events.sort((a, b) => a.chapter - b.chapter);
  const idx = { events, byEntity, byChapter, summaries };
  indexCache.set(docs, idx);
  return idx;
}

/* ------------------------------------------------------------------ */
/* Names                                                               */
/* ------------------------------------------------------------------ */

const namesCache = new WeakMap<Lexicon, Map<string, string[]>>();

/** Every name (not description) the lexicon knows for an entity key, normalised. */
export function namesOf(lex: Lexicon, key: string): string[] {
  let m = namesCache.get(lex);
  if (!m) {
    m = new Map();
    for (const [term, list] of lex.terms) {
      for (const t of list) {
        if (t.strength < 2) continue;
        m.set(t.key, [...(m.get(t.key) ?? []), term]);
      }
    }
    namesCache.set(lex, m);
  }
  return m.get(key) ?? [];
}

/** Whether a record's text names the entity (any of its names, whole words). */
export function mentions(lex: Lexicon, text: string, key: string): boolean {
  const t = ` ${normalize(text)} `;
  return namesOf(lex, key).some((n) => t.includes(` ${n} `));
}

export const eventText = (e: ChapterEvent) => `${e.title}. ${e.description}${e.consequence ? ` ${e.consequence}` : ''}`;

/** Where in a normalised clause an entity is first named (Infinity if not). */
function firstAt(lex: Lexicon, clause: string, key: string): number {
  const t = ` ${clause} `;
  return Math.min(...namesOf(lex, key).map((n) => { const i = t.indexOf(` ${n} `); return i < 0 ? Infinity : i; }));
}

/**
 * Whether an event's own text has this character use the technique: in the
 * clause that names the technique, the character is the first person named
 * ("Sasuke engulfs Kaguya in Amaterasu" is Sasuke's, not Kaguya's, and not
 * that of Naruto, who is merely in the scene). Being listed first on a crowded
 * event is not using its technique.
 *
 * A clause with only a pronoun ("He uses Kamui", "… as he uses Kamui") is
 * read the way the records are written: a sentence that opens with the
 * pronoun continues the previous sentence's subject; a pronoun later in a
 * sentence points to the person named just before it. Records carry no
 * gender, so nothing else is guessed; a clause with neither credits no one.
 */
export function eventUsesJutsu(lex: Lexicon, e: ChapterEvent, characterId: string, jutsuId: string): boolean {
  if (!e.jutsuIds.includes(jutsuId)) return false;
  return eventCredits(lex, e, characterId, `jutsu:${jutsuId}`);
}

/**
 * Who does it, by the same reading as eventUsesJutsu, for a target that is itself a character or
 * a technique: "Jiraiya summons Gamabunta while Tsunade summons Katsuyu" credits Gamabunta's
 * summoning to Jiraiya only. With \`verb\`, the clause must also contain it.
 */
export function eventCredits(lex: Lexicon, e: ChapterEvent, characterId: string, target: string, verb?: RegExp): boolean {
  if (!e.characterIds.includes(characterId)) return false;
  if (target.startsWith('character:') && !e.characterIds.includes(target.slice('character:'.length))) return false;
  const jutsu = target;
  const targetId = target.startsWith('character:') ? target.slice('character:'.length) : undefined;
  let credited = false;
  // A masked identity is named by its mask ("Tobi") until it is revealed; both count as naming the person.
  const named = (c: string) => e.characterIds.filter((id) => id !== targetId).map((id) => ({ id, i: Math.min(firstAt(lex, c, `character:${id}`), firstAt(lex, c, `mask:${id}`)) })).filter((x) => x.i !== Infinity).sort((a, b) => a.i - b.i);
  let previousSubject: string | undefined;
  for (const sentence of `${e.title}. ${e.description}`.split(/(?<=[.!?])\s+/)) {
    const clauses = sentence.split(/[;:,—–]+|\b(?:as|while|but|until|when|whereas|which|who)\b/i).map((c) => normalize(c)).filter(Boolean);
    let lastNamed: string | undefined;
    let subject: string | undefined;
    clauses.forEach((c, k) => {
      const people = named(c);
      const usedHere = firstAt(lex, c, jutsu) !== Infinity && (!verb || verb.test(c));
      if (usedHere && !credited) {
        // "Naruto's clones and Kakashi's Kamui": a possessive right before the technique names its owner.
        const at = firstAt(lex, c, jutsu);
        const owner = people
          .map((p) => ({ id: p.id, i: Math.max(...[...namesOf(lex, `character:${p.id}`), ...namesOf(lex, `mask:${p.id}`)].map((n) => ` ${c} `.lastIndexOf(` ${n} s `, at))) }))
          .filter((x) => x.i >= 0)
          .sort((a, b) => b.i - a.i)[0];
        const between = owner ? named(c).filter((p) => p.i > owner.i && p.i < at) : [];
        let user: string | undefined = owner && !between.length ? owner.id : people[0]?.id;
        if (!user && /^(he|she|his|her)\b/.test(c)) user = k === 0 ? previousSubject : lastNamed;
        if (user === characterId) credited = true;
      }
      if (people.length) { subject ??= people[0].id; lastNamed = people.at(-1)!.id; }
    });
    previousSubject = subject ?? previousSubject;
  }
  return credited;
}

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */

const characterOf = (ctx: QaContext, key: string): Character | undefined =>
  key.startsWith('character:') ? ctx.snapshot?.characters.find((c) => c.id === key.slice('character:'.length)) : undefined;

export function milestone(ctx: QaContext, key: string, kind: 'death' | 'revival' | 'first-appearance', progress: ReaderProgress): (RecordFact & { chapter: number }) | null {
  const c = characterOf(ctx, key);
  // A reanimation (Impure World Reincarnation) is not a return to life: "revived" means the real one.
  const m = c?.milestones?.find((x) => x.value.kind === kind && x.gate?.manga && isFactRevealed(x, progress) && !(kind === 'revival' && /reanimat/i.test(x.value.label)));
  return m && c ? { characterId: c.id, quote: m.value.label, chapter: m.gate!.manga! } : null;
}

const KILL_VERBS = '(?:kills|killed|slays|slew|murders|murdered|executes)';
const DIE_VERBS = '(?:dies|died|is killed|was killed|gives (?:his|her) life|giving (?:his|her) life|gave (?:his|her) life|sacrifices (?:him|her)self|sacrificing (?:him|her)self|perishes|passes away|breathes (?:his|her) last|turns to ash|crumbles)';

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whether the text says the character dies (as subject) or is killed (as object) — not merely near a death. */
function textSaysDies(lex: Lexicon, text: string, key: string): boolean {
  const t = normalize(text);
  return namesOf(lex, key).some((n) => {
    const name = esc(n);
    return new RegExp(`\\b${name}(?: s)?(?: (?:then|finally|also|soon|eventually|quietly|peacefully|instead|himself|herself))? ${DIE_VERBS}\\b`).test(t) || new RegExp(`\\b${KILL_VERBS} ${name}\\b`).test(t) || new RegExp(`\\b(?:killing|death of) ${name}\\b`).test(t) || new RegExp(`\\b${name} s (?:death|last moments|final moments)\\b`).test(t);
  });
}
/**
 * Whether the text says the character themself is brought back — not merely named in a sentence
 * that mentions a revival ("Nagato used the revival technique … Jiraiya's teachings gave them hope").
 */
function textSaysRevived(lex: Lexicon, text: string, key: string): boolean {
  const t = normalize(text);
  return namesOf(lex, key).some((n) => {
    const name = esc(n);
    return new RegExp(`\\b${name} (?:is|was|are|were|gets|got) (?:revived|resurrected|brought back)\\b`).test(t)
      || new RegExp(`\\b${name} (?:comes|came|returns|returned) (?:back )?to life\\b`).test(t)
      || new RegExp(`\\b${name} (?:revives|is reborn|was reborn|wakes up alive|is alive again)\\b`).test(t)
      || new RegExp(`\\b(?:revives?|revived|resurrects?|resurrected|reviving) ${name}\\b`).test(t)
      || new RegExp(`\\b(?:brings?|brought|bringing) ${name} back\\b`).test(t)
      || new RegExp(`\\b${name} s (?:revival|resurrection|return to life)\\b`).test(t);
  });
}

/** Whether the text names the character as the one who kills. */
function textSaysKills(lex: Lexicon, text: string, key: string): boolean {
  const t = normalize(text);
  return namesOf(lex, key).some((n) => new RegExp(`\\b${esc(n)} ${KILL_VERBS}\\b`).test(t));
}

/** The characters an event happens TO (death, revival): named in its title, else its first character — never one named as the killer. */
function subjectsOf(rec: EventRec, lex: Lexicon): string[] {
  const keys = rec.doc.entities.filter((k) => (k.startsWith('character:') || k.startsWith('mask:')) && !textSaysKills(lex, rec.event.title, k));
  const inTitle = keys.filter((k) => mentions(lex, rec.event.title, k));
  return inTitle.length ? inTitle : keys.slice(0, 1);
}


const isReanimation = (rec: EventRec) => /reanimat|impure world|edo tensei|summoned back|spirit|afterlife|soul|pure land/i.test(eventText(rec.event));
const APPARENT = /\b(seems to die|appears to die|apparently dead|seemingly dead|presumed dead|believed dead|thought (?:to be )?dead|feigns? death|faked? (?:his|her) death|near death|almost dies|nearly dies)\b/i;
const DEATH_TITLE = /\b(dies|died|death|dead|sacrifice|last words|last request|last breath|killed|laid to rest|farewell)\b/;
const ACTING = new Set(['battle', 'technique', 'conversation', 'decision', 'training', 'arrival', 'departure', 'transformation', 'first-meeting', 'mission', 'political']);
const NOT_ALIVE =/memory|memories|recalls|remembers|flashback|years earlier|years ago|as a child|body|corpse|lifeless|remains|grave|funeral|mourn|spirit|afterlife/i;

/**
 * When a character dies (or is revived), as the records show it.
 *
 * Candidates: events of that type ABOUT the character — its subject (named in
 * the title, else the first character, never the one named as killer) — or
 * any non-referenced event whose text says the character dies ("Minato giving
 * his life"). A death milestone, when present, picks the nearest candidate.
 * Otherwise apparent deaths are skipped: if the character is later seen alive
 * (not reanimated, not remembered, not as a body) before any revival, that
 * death was not real. Adjacent chapters showing the same death come together.
 */
export function deathOf(ctx: QaContext, key: string, progress: ReaderProgress, kind: 'death' | 'revival' = 'death'): { events: EventRec[]; record: (RecordFact & { chapter: number }) | null } | null {
  const idx = readerIndex(ctx, progress);
  const lex = ctx.lexicon;
  const keys = key.startsWith('character:') ? [key, `mask:${key.slice('character:'.length)}`] : [key];
  const pool = keys.flatMap((k) => idx.byEntity.get(k) ?? []);
  const about = (r: EventRec) => keys.some((k) => subjectsOf(r, lex).includes(k));
  let cands = pool
    .filter((r) => r.event.eventType === kind && r.event.eventRole !== 'referenced')
    .filter((r) => (kind === 'death'
      ? (about(r) && !textSaysKills(lex, eventText(r.event), key)) || textSaysDies(lex, eventText(r.event), key)
      : about(r) || textSaysRevived(lex, eventText(r.event), key)));
  if (!cands.length) {
    // Deaths told inside another kind of event (a flashback, a sealing): the text must say they die.
    cands = pool.filter((r) => (kind === 'death' ? textSaysDies(lex, eventText(r.event), key) : textSaysRevived(lex, eventText(r.event), key)) && !isReanimation(r));
  }
  cands = [...new Set(cands)].sort((a, b) => a.chapter - b.chapter);
  const record = milestone(ctx, key, kind, progress);
  let chosen: EventRec | undefined;
  if (record) {
    chosen = [...cands].sort((a, b) => Math.abs(a.chapter - record.chapter) - Math.abs(b.chapter - record.chapter))[0];
    if (chosen && Math.abs(chosen.chapter - record.chapter) > 4) chosen = undefined;
  } else if (cands.length) {
    if (kind === 'death') {
      // Explicit: the text says they die, the title marks their death, or the event resolves with them as its subject.
      const explicit = (c: EventRec) => textSaysDies(lex, eventText(c.event), key)
        || (mentions(lex, c.event.title, key) && DEATH_TITLE.test(c.event.title.toLowerCase()))
        || (c.event.eventRole === 'resolved' && about(c));
      // Seen acting later: the first character of a later scene of an active kind, not reanimated or remembered.
      const reanimatedFrom = Math.min(...pool.filter((r) => isReanimation(r) && mentions(lex, eventText(r.event), key)).map((r) => r.chapter), Infinity);
      const actsLater = (c: EventRec) => pool.some((r) => r.chapter > c.chapter + 1 && r.chapter < reanimatedFrom && ACTING.has(r.event.eventType) && r.event.eventRole !== 'referenced'
        && keys.includes(r.doc.entities.find((k) => k.startsWith('character:') || k.startsWith('mask:')) ?? '') && !isReanimation(r) && !NOT_ALIVE.test(eventText(r.event)));
      const revivals = deathOf(ctx, key, progress, 'revival')?.events.map((e) => e.chapter) ?? [];
      const undone = (c: EventRec) => revivals.some((x) => x > c.chapter && x - c.chapter <= 30);
      // A death the records state outright; else one nobody walks away from; else the death a
      // revival soon undoes (Gaara, Kakashi); else none — every candidate was only apparent.
      // A death is real unless the text calls it apparent, or the character is later seen acting
      // (before any reanimation) without a revival in between.
      const real = (c: EventRec) => !APPARENT.test(eventText(c.event)) && (!actsLater(c) || undone(c));
      const usable = cands.filter((c) => !isReanimation(c) && real(c));
      chosen = usable.find(explicit) ?? usable[0];
    } else {
      chosen = cands[0];
    }
  }
  if (!chosen && !record) return null;
  if (!chosen && record) {
    // Only the character record dates it: cite what that chapter shows of them.
    const there = (idx.byChapter.get(record.chapter) ?? []).filter((r) => keys.some((k) => r.doc.entities.includes(k)));
    return { events: there.slice(-1), record };
  }
  const events = chosen ? cands.filter((c) => Math.abs(c.chapter - chosen.chapter) <= 1 && !isReanimation(c)) : [];
  if (chosen && !events.includes(chosen)) events.push(chosen);
  events.sort((a, b) => a.chapter - b.chapter);
  return { events, record };
}

/** First appearance: the milestone, cited to an event of that chapter that involves the character. */
export function firstAppearance(ctx: QaContext, key: string, progress: ReaderProgress): { chapter: number; events: EventRec[]; record: RecordFact | null } | null {
  const m = milestone(ctx, key, 'first-appearance', progress);
  // Without a milestone, the character's debut chapter (every record has one).
  const c = characterOf(ctx, key);
  const debut = c?.debut?.manga && isFactRevealed({ gate: c.debut }, progress) ? c.debut.manga : null;
  const chapter = m?.chapter ?? debut;
  if (!chapter) return null;
  const idx = readerIndex(ctx, progress);
  const keys = [key, key.replace('character:', 'mask:')];
  const events = (idx.byChapter.get(chapter) ?? []).filter((r) => keys.some((k) => r.doc.entities.includes(k)));
  return { chapter, events, record: m };
}

/* ------------------------------------------------------------------ */
/* Relationships                                                       */
/* ------------------------------------------------------------------ */

export type Relation =
  | 'father' | 'mother' | 'parent' | 'brother' | 'sister' | 'sibling' | 'son' | 'daughter' | 'child' | 'wife' | 'husband' | 'spouse'
  | 'cousin' | 'uncle' | 'aunt' | 'grandfather' | 'grandmother' | 'godfather' | 'teacher' | 'student' | 'partner' | 'teammate' | 'rival';

export const RELATION_WORDS: Record<string, Relation> = {
  father: 'father', dad: 'father', mother: 'mother', mom: 'mother', mum: 'mother', parent: 'parent', parents: 'parent',
  brother: 'brother', sister: 'sister', sibling: 'sibling', son: 'son', daughter: 'daughter', child: 'child', kid: 'child',
  wife: 'wife', husband: 'husband', spouse: 'spouse', cousin: 'cousin', uncle: 'uncle', aunt: 'aunt',
  grandfather: 'grandfather', grandpa: 'grandfather', grandmother: 'grandmother', grandma: 'grandmother', godfather: 'godfather',
  teacher: 'teacher', sensei: 'teacher', mentor: 'teacher', master: 'teacher', student: 'student', pupil: 'student', apprentice: 'student',
  partner: 'partner', teammate: 'teammate', rival: 'rival',
};

const INVERSE_TYPE: Record<string, string> = { parent: 'child', child: 'parent', mentor: 'student', student: 'mentor', leader: 'subordinate', subordinate: 'leader' };

function matchesRelation(rel: Relation, type: string, note: string): boolean {
  const n = note.toLowerCase();
  const noPrefix = !/grand|god|step|adoptive|sworn|great/.test(n);
  switch (rel) {
    case 'father': return /\bfather\b/.test(n) && noPrefix;
    case 'mother': return /\bmother\b/.test(n) && noPrefix;
    case 'parent': return (type === 'parent' || /\b(father|mother)\b/.test(n)) && noPrefix;
    case 'brother': return /\bbrother\b/.test(n) && noPrefix;
    case 'sister': return /\bsister\b/.test(n) && noPrefix;
    case 'sibling': return (type === 'sibling' || /\b(brother|sister|sibling)\b/.test(n)) && noPrefix;
    case 'son': return /\bson\b/.test(n) && noPrefix;
    case 'daughter': return /\bdaughter\b/.test(n) && noPrefix;
    case 'child': return (type === 'child' || /\b(son|daughter)\b/.test(n)) && noPrefix;
    case 'wife': return /\bwife\b/.test(n);
    case 'husband': return /\bhusband\b/.test(n);
    case 'spouse': return type === 'spouse' || /\b(wife|husband|spouse)\b/.test(n);
    case 'cousin': return /\bcousin\b/.test(n);
    case 'uncle': return /\buncle\b/.test(n) && !/grand/.test(n);
    case 'aunt': return /\baunt\b/.test(n) && !/grand/.test(n);
    case 'grandfather': return /\bgrandfather\b/.test(n) && !/great/.test(n);
    case 'grandmother': return /\bgrandmother\b/.test(n) && !/great/.test(n);
    case 'godfather': return /\bgodfather\b/.test(n);
    case 'teacher': return type === 'mentor' || /\b(teacher|sensei|team leader|team \d+ leader|master)\b/.test(n);
    case 'student': return type === 'student' || /\b(student|pupil|apprentice)\b/.test(n);
    case 'partner': return /\bpartner\b/.test(n);
    case 'teammate': return type === 'teammate';
    case 'rival': return type === 'rival' || /\brival\b/.test(n);
  }
}

/**
 * Who stands in a relation to a character, from both directions of every
 * gated relationship record: a record on A naming B ("Father") says B is A's
 * father; its inverse note says what A is to B.
 */
export function relatives(ctx: QaContext, key: string, rel: Relation, progress: ReaderProgress): { key: string; fact: RecordFact }[] {
  const id = key.startsWith('character:') ? key.slice('character:'.length) : null;
  if (!id || !ctx.snapshot) return [];
  const out = new Map<string, RecordFact>();
  for (const c of ctx.snapshot.characters) {
    if (!isFactRevealed(c, progress)) continue;
    for (const r of c.relationships) {
      if (!isFactRevealed(r, progress) || r.value.target.kind !== 'character') continue;
      const { target, type, note, inverseNote } = r.value;
      if (c.id === id && matchesRelation(rel, type, note)) out.set(`character:${target.id}`, { characterId: c.id, quote: note });
      if (target.id === id) {
        const inv = inverseNote ?? '';
        const invType = INVERSE_TYPE[type] ?? type;
        if ((inv && matchesRelation(rel, invType, inv)) || (!inv && matchesRelation(rel, invType, ''))) out.set(`character:${c.id}`, { characterId: c.id, quote: inv || note });
      }
    }
  }
  out.delete(key);
  return [...out].map(([k, fact]) => ({ key: k, fact }));
}

/** Text of a character record, for verifying record citations. */
export const characterRecordText = (c: Character) => JSON.stringify({ milestones: c.milestones, relationships: c.relationships });

/** Whether a character is on the page in the event's chapter (not only mentioned). */
const onPage = (e: EventRec, keys: string[]) => !e.doc.present || keys.some((k) => e.doc.present!.includes(k.replace('mask:', 'character:')));

/**
 * When two characters first share a scene: the earliest event typed as a first
 * meeting that involves both, else the earliest event that involves both while
 * both are on the page — never a flashback or a mere reference. (A meeting told
 * in memory happened earlier in the story; the archive reports where the reader
 * sees it.)
 */
export function firstMeeting(ctx: QaContext, a: string, b: string, progress: ReaderProgress): EventRec | null {
  const idx = readerIndex(ctx, progress);
  const ka = [a, a.replace('character:', 'mask:')];
  const kb = [b, b.replace('character:', 'mask:')];
  const both = idx.events.filter((e) => e.event.eventType !== 'flashback' && e.event.eventRole !== 'referenced'
    && ka.some((k) => e.doc.entities.includes(k)) && kb.some((k) => e.doc.entities.includes(k)) && onPage(e, ka) && onPage(e, kb));
  const typed = both.find((e) => e.event.eventType === 'first-meeting');


  const principal = (e: EventRec, keys: string[]) => e.event.characterIds.slice(0, 3).some((id) => keys.includes(`character:${id}`));
  return typed ?? both.find((e) => principal(e, ka) && principal(e, kb)) ?? both[0] ?? null;
}

/**
 * A fight between two characters as one storyline: the thread both take part
 * in most; without a thread, the longest run of battle events involving both
 * (gaps of at most three chapters).
 */
export function fightThread(ctx: QaContext, a: string, b: string, progress: ReaderProgress): EventRec[] {
  const idx = readerIndex(ctx, progress);
  const has = (e: EventRec, k: string) => e.doc.entities.includes(k) || e.doc.entities.includes(k.replace('character:', 'mask:'));
  const count = new Map<string, number>();
  for (const e of idx.events) {
    if (!e.event.threadId || !(['battle', 'death', 'technique'].includes(e.event.eventType) || e.event.eventRole === 'resolved')) continue;
    if (has(e, a) && has(e, b)) count.set(e.event.threadId, (count.get(e.event.threadId) ?? 0) + 1);
  }
  const best = [...count].sort((x, y) => y[1] - x[1])[0];
  if (best && best[1] >= 2) return idx.events.filter((e) => e.event.threadId === best[0]);
  const battles = idx.events.filter((e) => ['battle', 'death', 'technique'].includes(e.event.eventType) && e.event.eventRole !== 'referenced' && has(e, a) && has(e, b));
  const runs: EventRec[][] = [];
  for (const e of battles) {
    const run = runs.at(-1);
    if (run && e.chapter - run.at(-1)!.chapter <= 3) run.push(e); else runs.push([e]);
  }
  return runs.sort((x, y) => new Set(y.map((e) => e.chapter)).size - new Set(x.map((e) => e.chapter)).size)[0] ?? [];
}

/** A character's last fight: their final battle event, when they are not seen acting afterwards. */
export function lastBattle(ctx: QaContext, key: string, progress: ReaderProgress): EventRec | null {
  const idx = readerIndex(ctx, progress);
  const keys = [key, key.replace('character:', 'mask:')];
  const mine = idx.events.filter((e) => keys.some((k) => e.doc.entities.includes(k)) && e.event.eventRole !== 'referenced' && e.event.eventType !== 'flashback');
  const battle = [...mine].reverse().find((e) => e.event.eventType === 'battle');
  if (!battle) return null;
  const later = mine.filter((e) => e.chapter > battle.chapter + 2 && onPage(e, keys));
  return later.length > 3 ? null : battle;
}

/**
 * A character's milestone whose label says what the question asks ("Loses his
 * arm fighting Sasuke" for "when does the Raikage lose his arm", "Revealed as
 * the masked man Tobi" for "when does Tobi turn out to be Obito"). Matched on
 * word stems; every content word of the question must be in the label, or all
 * but one when there are four or more.
 */
export function milestoneMatch(ctx: QaContext, key: string, words: string[], progress: ReaderProgress): { fact: RecordFact & { chapter: number }; kind: string; events: EventRec[] } | null {
  const c = characterOf(ctx, key);
  if (!c?.milestones || !words.length) return null;
  const stems = (t: string) => new Set(tokens(t));
  let best: { fact: RecordFact & { chapter: number }; kind: string; hit: number } | null = null;
  for (const m of c.milestones) {
    if (!m.gate?.manga || !isFactRevealed(m, progress) || m.value.kind === 'anime-debut' || m.value.kind === 'first-appearance') continue;
    const label = stems(m.value.label);
    const hit = words.filter((w) => label.has(w)).length;
    const need = words.length >= 4 ? words.length - 1 : words.length;
    if (hit >= need && (!best || hit > best.hit)) best = { fact: { characterId: c.id, quote: m.value.label, chapter: m.gate.manga }, kind: m.value.kind, hit };
  }
  if (!best) return null;
  const idx = readerIndex(ctx, progress);
  const keys = [key, key.replace('character:', 'mask:')];
  const events = (idx.byChapter.get(best.fact.chapter) ?? []).filter((r) => keys.some((k) => r.doc.entities.includes(k)));
  return { fact: best.fact, kind: best.kind, events };
}
