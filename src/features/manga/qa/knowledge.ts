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
import { editDistance, normalize } from '../../search/search.ts';
import { isFactRevealed } from '../../spoilers/spoilers.ts';

import { allDocuments, readerDocuments, type SearchDocument } from '../finder/documents.ts';
import type { FinderContext } from '../finder/finder.ts';
import type { Understanding } from '../finder/understand.ts';
import { STOPWORDS, stem, tokens } from '../finder/text.ts';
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

export interface Index {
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
    for (const k of new Set(d.entities)) {
      const list = byEntity.get(k);
      if (list) list.push(rec); else byEntity.set(k, [rec]);
    }
    const chapter = byChapter.get(d.chapter);
    if (chapter) chapter.push(rec); else byChapter.set(d.chapter, [rec]);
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
  const lead = both.find((e) => principal(e, ka) && principal(e, kb));
  // A "first-meeting" record can be a later reunion (Naruto and Itachi, 365): an earlier
  // scene comes first when both are principals, it is an encounter (not a decision or a
  // council about someone), and one sentence of it names both (not "Elsewhere, B …").
  const together = (e: EventRec) => e.event.description.split(/(?<=[.!?])\s+/).some((s) => mentions(ctx.lexicon, s, a) && mentions(ctx.lexicon, s, b));
  const encounter = both.find((e) => principal(e, ka) && principal(e, kb) && ['arrival', 'battle', 'conversation', 'introduction', 'revelation'].includes(e.event.eventType) && together(e));
  if (typed && encounter && encounter.chapter < typed.chapter) return encounter;
  return typed ?? lead ?? both[0] ?? null;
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

/**
 * Extra search vocabulary for events that share a cast or have sparse
 * descriptions. Each field describes a different facet of the scene.
 * These are retrieval hints only. Display and cite the original record.
 */
export const sceneFacets: Record<string, string[]> = {
  'ch1-clones': ['Naruto loud kid', 'Mizuki traitor teacher Iruka', 'headband protector graduates graduation earns gets receives stops'],
  'ch4-bells': ['bell', 'test challenge training', 'new teacher first original introductions team seven Kakashi'],
  'ch5-thousand-years': ['Kakashi teacher sensei', 'poke jab fingers butt backside thousand years', 'Naruto death'],
  'ch17-deduction': ['Kakashi', 'suspects realizes deduction hunter fake', 'Zabuza death body needles senbon'],
  'ch25-dream': ['Zabuza', 'bridge Waves', 'Kakashi Naruto Sasuke team fight Haku'],
  'ch33-farewell': ['Zabuza huge sword swordsman', 'snow beside next Haku boy protected', 'dies dying burial laid rest'],
  'ch41-trick': ['Sasuke examinees', 'cheating cheat caught information figures point', 'written test exam answers'],
  'ch49-mark': ['Orochimaru snake', 'Sasuke neck', 'mark curse cursed seal bite bites'],
  'ch85-assault': ['green boy Lee', 'gates open lotus', 'Gaara sand kid'],
  'ch95-fox': ['Naruto', 'fox Kurama Nine Tails', 'fall falling cliff ravine', 'asks help chakra saves'],
  'ch122-attack': ['Hiruzen third Sarutobi Hokage', 'Orochimaru', 'fight rooftop barrier battle'],
  'ch135-fox': ['toad Gamabunta giant', 'fox Kurama', 'transform turns becomes fight sand monster Shukaku'],
  'ch136-headbutt': ['Naruto', 'Gaara sand', 'headbutt forehead head butt end wake'],
  'ch137-death': ['old man third Hokage Hiruzen Sarutobi', 'seal reaper sacrifice life costs arms', 'snake Orochimaru stop'],
  'ch159-bet': ['Tsunade princess slug', 'bet wager necklace week', 'Naruto Rasengan master learning'],
  'ch167-rasengan': ['Naruto', 'Rasengan', 'first completed lands hits Kabuto'],
  'ch182-mission': ['Tsunade', 'Shikamaru', 'leader leads puts charge appoints assigns', 'squad team genin mission'],
  'ch192-neji': ['Hyuga genius Neji', 'Kidomaru spider six arms', 'fight web cocoon'],
  'ch234-carry': ['Kakashi', 'carry carries carried rain home retrieves', 'Naruto Sasuke leaves valley after'],
  'ch246-spoiler': ['Sakura Naruto', 'Kakashi', 'train rematch second spoiler book ending Gaara rescue before'],
  'ch265-smash': ['Sakura', 'Hiruko', 'punch smash break destroy puppet Sasori'],
  'ch270-poison': ['Sakura', 'third Kazekage', 'puppet punch smash destroy Sasori'],
  'ch272-punch': ['Sakura', 'Sasori', 'punch smash shatter pieces', 'puppet body'],
  'ch283-lion': ['Sai', 'attack ambush ink lion', 'Naruto first meet Shikamaru Choji'],
  'ch339-buried': ['scythe Hidan immortal', 'buried bury burial pit', 'alive forest Shikamaru'],
  'ch343-attack': ['Sasuke', 'Orochimaru', 'fight hideout sick bed turns betrays attacks'],
  'ch346-suigetsu': ['Sasuke', 'Suigetsu', 'tank frees release laboratory captive'],
  'ch362-c0': ['Deidara clay artist', 'explodes blows himself suicide blast C0', 'Sasuke take explosion'],
  'ch366-talk': ['Itachi', 'Naruto', 'conversation talk encounter forest', 'before prewar Sasuke'],
  'ch368-capture': ['Jiraiya', 'Rain village Amegakure', 'sneak sneaks infiltrate enters intruder captures interrogation'],
  'ch400-the-order': ['Sasuke', 'Itachi', 'truth discovers finds learns order massacre clan Uchiha'],
  'ch403-gift': ['Itachi', 'Naruto', 'crow power', 'gives gave gift shares'],
  'ch418-sage': ['Naruto', 'sage', 'mode', 'first enters achieves masters training himself'],
  'ch429-destroyed': ['Pain Rain Nagato', 'Konoha leaf village', 'push almighty flatten destroy wipes shinra tensei'],
  'ch430-asura': ['Naruto', 'Pain', 'fight arrival arrives attack Asura'],
  'ch437-six-tails': ['six 6', 'tails tailed form transformation', 'Naruto Pain Hinata'],
  'ch440-son': ['Fourth Hokage Minato', 'Naruto', 'son father dad parent tells reveals'],
  'ch448-book': ['Naruto', 'Nagato', 'book novel Jiraiya words talk hatred gutsy'],
  'ch458-table': ['five 5', 'Kage', 'summit meeting', 'begins opens starts table'],
  'ch462-jugo': ['Raikage', 'Jugo', 'beats defeats overpowers'],
  'ch475-arm': ['Danzo old man bandages', 'arm right', 'eyes Sharingan full reveals shows'],
  'ch496-tug': ['Killer Bee B', 'Naruto', 'train teaches control chakra Nine Tails Kurama tug'],
  'ch504-farewell': ['Minato Fourth Hokage', 'Naruto baby newborn', 'seal seals sealing', 'Kurama Nine Tails fox'],
  'ch508-death': ['Kisame shark', 'man cannot suicide himself secrets information', 'dies kills read memories'],
  'ch510-body': ['Obito Tobi masked', 'Nagato', 'body corpse steals takes retrieves Rinnegan'],
  'ch523-haku': ['Zabuza demon hidden mist fight', 'Kakashi copy ninja', 'reanimated revived war swordsmen'],
  'ch533-vow': ['Ino Choji Shikamaru', 'Asuma teacher', 'fight reanimated war team'],
  'ch546-one-tail': ['Rasa fourth Kazekage', 'Gaara son', 'meets dead reanimated revived war father back'],
  'ch548-meet': ['Itachi', 'Nagato', 'together reanimated'],
  'ch589-children': ['Itachi', 'reanimation reanimated Edo Tensei', 'ends stops releases undoes cancels jutsu Kabuto'],
  'ch599-unmasked': ['Obito', 'mask unmasked identity face reveal', 'Tobi Kakashi Naruto'],
  'ch615-hinata': ['Hinata', 'Naruto', 'Neji dies death after helps slap encourages hand'],
  'ch626-final': ['Hashirama', 'Madara', 'valley final battle fight end statues'],
  'ch629-rin': ['Obito masked man', 'Rin', 'explains tells died friend truth how'],
  'ch631-barrier': ['Hashirama', 'Madara', 'war fourth great ninja battlefield alliance', 'meet sees reunite reunion waiting arrives'],
  'ch636-kamui-duel': ['Kakashi', 'Obito', 'fight duel Kamui dimension battle war clash'],
  'ch651-combined': ['Naruto', 'Sasuke', 'Susanoo', 'covers wraps armor armour fox Kurama'],
  'ch662-heal': ['Hinata', 'Naruto', 'collapse collapses exhaustion runs heartbeat trying reach'],
  'ch677-tsukuyomi': ['moon Infinite Tsukuyomi', 'everyone world people', 'trapped dream asleep sleeps lights'],
  'ch693-promise': ['Naruto', 'Kakashi', 'Sakura', 'promise reminds old'],
  'ch699-pardon': ['Sasuke', 'Sakura', 'forehead poke tap goodbye farewell leaving before'],
  'ch699-reconciliation': ['Naruto', 'Sasuke', 'reconcile reconciliation make peace friends forgive'],
};

// Keep names and distinctive details separate from broad concept expansions
// (e.g. "fall" and "kill" both expand to death). Only equivalent actions fold.
const sceneTerms = (text: string) => [...new Set(tokens(text
  .replace(/['’]s\b/g, '')
  .replace(/\b(?:features?|between|during|bit|part|sannin|use[sd]?|using|time|great|ninja|shinobi|again|someone)\b/gi, ' ')
  .replace(/\bat the (?:very )?end[?.!]*$/i, '')
  .replace(/\bmake(?:s)? up\b/gi, 'reconcile')
  .replace(/\bgets?\b(?! inside)/gi, ' ')
  .replace(/\b(?:before|after)\b/gi, word => word.toLowerCase() === 'before' ? 'prior' : 'subsequent')
  .replace(/\b(?:discovers?|discovered|finds? out|learns?|learned)\b/gi, 'discover')
  .replace(/\b(?:vs|versus|against|battles?|fought|fighting|duels?)\b/gi, 'fight')
  .replace(/\b(?:says?|tells?|told|said)\b/gi, 'say')
  .replace(/\b(?:gets? inside|enters?|entered)\b/gi, 'enter')
  .replace(/\b(?:talks?|conversation|speaks?|chat)\b/gi, 'talk')
  .replace(/\b(?:reanimated|reanimation|revived|resurrected)\b/gi, 'reanimate')
).filter(t => t.length > 1 && !t.startsWith('~')))];

interface SceneIndex {
  postings: Map<string, EventRec[]>;
  phrases: Map<string, EventRec | null>;
  facets: { rec: EventRec; fields: string[][]; terms: Set<string> }[];
}
const scenes = new WeakMap<Index, SceneIndex>();

function sceneIndex(idx: Index): SceneIndex {
  const cached = scenes.get(idx);
  if (cached) return cached;
  const index: SceneIndex = { postings: new Map(), phrases: new Map(), facets: [] };
  for (const rec of idx.events) {
    if (rec.event.eventRole === 'referenced' || rec.doc.entities.some(k => k.startsWith('mask:'))) continue;
    const phrases = [rec.event.title, ...rec.event.keywords];
    for (const phrase of phrases) {
      const words = sceneTerms(phrase);
      if (words.length < 3) continue;
      const key = words.join(' ');
      const prior = index.phrases.get(key);
      index.phrases.set(key, prior === undefined || prior === rec ? rec : null);
    }
    // Only the event's own words count here. Chapter keywords can refer
    // to other scenes, even when they are attached to this document.
    for (const word of sceneTerms(rec.event.description)) {
      const bucket = index.postings.get(word);
      if (bucket) bucket.push(rec);
      else index.postings.set(word, [rec]);
    }
    const fields = sceneFacets[rec.event.id]?.map(sceneTerms);
    if (fields) index.facets.push({ rec, fields, terms: new Set([...fields.flat(), ...phrases.flatMap(sceneTerms)]) });
  }
  scenes.set(idx, index);
  return index;
}

/** Require corroborating details within a single visible event. Fall back
 * to normal ranking for ties, vague requests and conflicting descriptions. */
export function matchScene(q: string, ctx: QaContext, progress: ReaderProgress): EventRec | null {
  if (/\b(?:part (?:i|ii|1|2)|before or after|after or before|rather than|instead of|first (?:met|meet|fight))\b/i.test(q)) return null;
  if (/\b(?:becomes?|joins?|marries|born|ever|first time they|murdered|defeated by)\b/i.test(q)) return null;
  if (!/^(?:when|where|(?:in )?(?:which|what) chapter)\b/i.test(q)
    || /\b(?:not|never|instead|except|or|earlier|later|first appears?|first appearance|why|what happens)\b/i.test(q)
    || /\b(?:kills?|killed|murders?)\b(?!\s+himself)/i.test(q)) return null;
  const words = sceneTerms(q);
  if (words.length < 3 || words.length > 16) return null;
  const index = sceneIndex(readerIndex(ctx, progress));
  const exact = index.phrases.get(words.join(' '));

  let best: EventRec | null = null;
  let high = 0;
  for (const { rec, fields, terms } of index.facets) {
    const matched = new Set(words.filter(w => terms.has(w)));
    if (!matched.size || words.some(w => (w === 'prior' || w === 'subsequent') && !matched.has(w))) continue;
    // Allow a single edit in a detail when another word already agrees.
    for (const w of words) {
      if (w.length < 3 || matched.has(w)) continue;
      for (const t of terms) {
        if (t[0] === w[0] && t.length >= 4 && editDistance(t, w, 1) <= 1) { matched.add(t); break; }
      }
    }
    if (matched.size < 3 || matched.size / words.length < 0.8 || fields.some(f => !f.some(t => matched.has(t)))) continue;
    const score = matched.size + fields.length / 10;
    if (score === high) best = null;
    if (score > high) { best = rec; high = score; }
  }
  if (high) return best;
  if (exact) return exact;

  // Require a unique event with all the details, including at least one
  // uncommon word. Shorter or ambiguous queries stay with normal ranking.
  if (words.length < 4 || /\b(?:first|last|before|after)\b/i.test(q)) return null;
  const lists = words.map(w => index.postings.get(w) ?? []).sort((a, b) => a.length - b.length);
  if (!lists[0].length || lists[0].length > 20) return null;
  const common = lists[0].filter(rec => lists.every(list => list.includes(rec)));
  return common.length === 1 ? common[0] : null;
}
// Event-local retrieval for descriptions. Chapter-wide tags are useful for
// finding an arc, but can make different scenes in that arc look identical.
// Keep the original stems and give related words partial credit once per clue.
const detailFamilies = [
  'marionette puppet puppeteer', 'suigetsu liquid', 'wager bet gamble gambling', 'shrine temple',
  'young youth children kid boy', 'imprisoned jail prison prisoner captive', 'imitation mimic impersonate disguise pretend',
  'archer arrow bow', 'blade weapon sword', 'location whereabouts place', 'meet meeting rendezvous encounter', 'eye contact gaze look',
  'swaps switches trade exchange replace replacement', 'recover retrieval return rescue', 'slumber sleep sleeping asleep', 'alcohol drunk drunken liquor sake',
  'hostage kidnap capture abduct', 'ritual ceremony rite', 'tree trunk branch wood wooden forest', 'spar practice training', 'training lesson exercise drill',
  'gift present presents', 'magic illusion trick genjutsu', 'drink drug drugged poison', 'memory remember forget recall', 'outsider intruder infiltrate spy',
  'parents parent father mother', 'surprise ambush ambushed sneak', 'throwing shuriken star', 'curse mark', 'fake forged lie false lies', 'intelligence intel information secrets',
  'overwhelm beat defeat', 'carve carved stone monument statue rock', 'novel book reading read', 'bully threaten pick', 'builder bridge tazuna',
  'needle senbon ice', 'inari grandson', 'trap cage prison bubble', 'mouth teeth jaw', 'bandage wrap cover conceal',
  'chasm cliff pit gorge ravine', 'turtle tortoise ningame', 'dog dogs akamaru', 'cats cat tora', 'beast monster spirit demon',
  'rooftop roof hospital', 'zabuza swordsman', 'blade executioner sword', 'crystal mirrors reflection ice frozen',
  'ban disqualify forbidden forbid expel', 'surrender giveup quit', 'examinee candidate applicant contestant', 'draw pairing match matchups',
  'split divide separate group', 'surgery operation surgeon operate', 'love crush affection like', 'same alike similar',
  'barrel coffin container box', 'earth ground soil dirt rock', 'jailer warden prison', 'sound oto orochimaru', 'jiraya jiraiya sage',
  'advice advise tip suggest recommend', 'resolve determination promise vow swear swears', 'cost price pay paid afford',
  'support help aid assist reinforcements backup rescue', 'woman female girl lady', 'whirlwind tornado wind', 'cries cried weep cry',
  'pursuit chase catch track intercept', 'paralyze immobile immobilise move', 'attack assault rush charge strike',
  'team squad unit platoon group', 'leader chief boss commander captain', 'teach train coach instruct tutor lesson training',
  'teacher sensei instructor master mentor tutor', 'student pupil apprentice disciple protege', 'children child kid boy youngster',
  'brother sibling', 'parents mother father mom dad', 'father dad papa', 'mother mom mum mama', 'grandfather grandpa',
  'rival opponent enemy foe adversary', 'friend comrade ally teammate companion', 'friendship bond ties relationship',
  'elder elderly old aged granny', 'kage hokage leader', 'medic medical healer doctor surgeon', 'spy agent informant contact mole',
  'body corpse remains', 'host vessel jinchuriki container', 'brothers twins', 'animal beast creature monster',
  'wounded injured hurt injury damage', 'medicine drug antidote', 'heal cure treat treatment surgery operation repair recover',
  'protect defend save shield guard rescue cover intervention intervene help', 'quit forfeit withdraw surrender abandon resigned',
  'run flee escape retreat withdraw getaway', 'free release unseal liberate rescue', 'lose lost loss losing', 'survive alive live',
  'kill murder execute slay slain kills killed', 'die died dead death dying perish fallen', 'dying final last farewell goodbye',
  'win won beat defeat overpower victory', 'return back home rejoin', 'reappear return arrive arrival reaches enters entrance',
  'revive resurrect restore reanimate reanimation revived resurrection reincarnation', 'travel journey trip leave head set depart departure',
  'search look seek find locate hunt track follow pursue chase pursuit trail', 'steal stolen snatch rob take took',
  'force make makes compel', 'offer propose bargain deal agreement', 'agree accept decide choose choice decision',
  'ask want request begs plead', 'deny reject refuse decline turn', 'admit confess reveal truth disclosure',
  'warn warning threaten threat', 'call summon summoning summons', 'stop prevent interrupt block halt', 'trap caught catch bind pin restrain immobilize',
  'sense detect notice spot recognize recognise realize realise discover learn understand figure deduce suspect',
  'know knew learn learned discover information intel knowledge', 'plan scheme strategy tactic trick idea', 'power strength strong powerful strongest stronger',
  'tell told say said speak speech talk explain describes explanation discussion discuss advice', 'remember recalls flashback memory memories past childhood',
  'angry anger rage furious fury', 'fear scared afraid panic terror', 'cry tears weep mourn grief', 'hate hatred grudge revenge avenge vengeance',
  'friendship friend love affection feelings', 'walk run rush charge lunges jump leap', 'carry carried bring brought take takes',
  'build make made create form invent', 'change transform transformation become turns disguise', 'unconscious collapse faint sleep asleep',
  'injure wound pain damage', 'vandalize paint graffiti deface', 'book novel story picture drawing sketchbook', 'climb climbing tree trunk',
  'home house town', 'hospital medic medical', 'waterfall falls valley', 'tower building', 'stone rock boulder statue monument',
  'chess shogi game', 'food chips snack meal eating eat bite', 'arena stadium roof rooftop', 'jewelry necklace jewel pendant',
  'clothes clothing outfit uniform', 'headband protector forehead', 'shirt coat jacket', 'gate entrance exit', 'barrier wall dome',
  'clone copy copies double duplicate', 'doll puppet puppeteer', 'mark seal curse cursed tattoo', 'curse cursed', 'seal sealing sealed',
  'giant huge massive enormous large gigantic big colossal', 'small tiny little miniature mini', 'fast speed quick faster', 'slow delay stall',
  'attack strike blow hit punch hits struck kick', 'fight fighting battle clash fought duel face faces vs versus against', 'bomb explosive explosion blast explode',
  'break broke broken shatter snap crush smash damage destroy crack', 'blade sword swordsman knife kunai', 'throw thrown throwing toss launch fire',
  'arm hand fist', 'head face forehead', 'mouth teeth bite', 'ice frozen freeze mirror reflection', 'snake serpent reptile', 'dog dogs hound ninken canine',
  'frog toad', 'insect bug swarm', 'spider silk web thread', 'paper tag explosive', 'fire flame burn burning', 'heat hot molten lava',
  'armor armour shell shield defense defence', 'earth dirt mud ground soil underground', 'ocean sea water lake', 'lightning electricity electric',
  'rope string wire thread', 'hair haired', 'mask masked', 'black dark darkness', 'sight blind vision eye see seeing eyes',
  'secret hidden hide hiding invisible', 'impostor imposter fake false disguise pretend', 'exam examination test preliminaries preliminary trial',
  'match fight contest round tournament', 'village villager people residents townspeople', 'council elder elders', 'crowd audience spectators',
  'army alliance allied forces troops soldiers coalition', 'battlefield war front', 'contract summon scroll', 'message letter code clue cipher',
  'leaf konoha konohagakure', 'sand suna sunagakure', 'rain ame amegakure', 'mist kiri kirigakure', 'cloud kumo kumogakure',
  'stone iwa iwagakure', 'sound oto otogakure', 'hawk taka', 'hebi snake', 'sage senjutsu hermit', 'beast monster biju tailed',
  'chakra energy power', 'kurama fox kyubi kyuubi', 'bee rapper octopus', 'shukaku tanuki', 'gyuki ox octopus', 'susanoo susano spectral',
  'rasengan spiral', 'chidori lightning raikiri', 'amaterasu flames', 'shuriken star', 'genjutsu illusion hallucination',
  'akatsuki cloaked cloak', 'naruto blond blonde', 'jiraiya hermit',
  'deidara bomber artist clay', 'sasori puppeteer', 'kisame shark', 'hidan scythe immortal', 'kakuzu bounty hearts',
  'kankuro puppet', 'tazuna builder', 'kiba dog', 'shino insect', 'chiyo granny', 'orochimaru snake', 'kimimaro bone',
  'minato flash', 'anko proctor', 'ibiki examiner', 'neji genius', 'karin sensor',
];
const noiseWords = new Set('also already before after really actually something anything someone thing stuff wants tries trying gets get got goes going still finally just using use scene chapter happens time first last way did does ever girl man woman ninja shinobi jutsu part one two other even takes turn now big little name another start character instead comes right only back during'.split(' ').map(w => stem(normalize(w))));
const familyOf = new Map<string, number[]>();
for (const [i, family] of detailFamilies.entries()) {
  for (const word of new Set(family.split(' ').map(w => stem(normalize(w))))) {
    familyOf.set(word, [...(familyOf.get(word) ?? []), i]);
  }
}

/** Related words are weaker retrieval clues, never identity or action evidence. */
export function relatedDetail(a: string, b: string): boolean {
  return familyOf.get(a)?.some(f => familyOf.get(b)?.includes(f)) ?? false;
}

// Translate idioms before stemming, so e.g. "under the knife" describes
// medical treatment without contributing a literal blade match.
const phrases: [RegExp, string][] = [
  [/\b(?:copy ninja|silver haired teacher)\b/gi, 'Kakashi'],
  [/\b(?:cloud|lightning) (?:chief|boss|leader)\b/gi, 'Raikage'],
  [/\b(?:sand (?:kid|boy|leader|jinchuriki))\b/gi, 'Kazekage'],
  [/\b(?:snake (?:sannin|master)|snake man)\b/gi, 'Orochimaru'],
  [/\b(?:insect user|bug user)\b/gi, 'Shino'],
  [/\b(?:fox boy|blond (?:boy|kid|host))\b/gi, 'Naruto'],
  [/\b(?:go(?:es)?|went|going) under the knife\b/gi, 'surgery'],
  [/\b(?:pass(?:es|ed)? out|knock(?:s|ed)? out|lose[sd]? consciousness)\b/gi, 'unconscious'],
  [/\b(?:out of time|can(?:not|'t) wait|no time left)\b/gi, 'cannot wait'],
  [/\b(?:look(?:s|ing)? after|take(?:s)? care of)\b/gi, 'protect'],
  [/\b(?:off guard|by surprise)\b/gi, 'ambush'],
  [/\b(?:take|takes|taking|took) on\b/gi, 'fight'],
  [/\b(?:calls? in|calls? forth|calls? up)\b/gi, 'summon'],
  [/\b(?:gives?|gave|giving) (?:his|her|their) (?:own )?li(?:fe|ves)\b/gi, 'sacrifice'],
  [/\b(?:fake|false|phony) (?:smile|grin)\b/gi, 'fake smile'],
  [/\b(?:take(?:s)?|took|taking) (?:his|her|their) (?:own )?life\b/gi, 'kill'],
  [/\b(?:side[sd]? with|chooses? to support)\b/gi, 'support'],
  [/\b(?:older|big|elder) brother\b/gi, 'older brother'],
  [/\b(?:hidden (leaf|mist|cloud|sand|stone|rain|sound)) village\b/gi, '$1'],
  [/\b(?:land of waves|waves country)\b/gi, 'Waves'],
  [/\b(?:three|3) (?:legendary )?(?:ninja|sannin)\b/gi, 'sannin'],
  [/\b(?:tailed beast|bijuu?) bomb\b/gi, 'tailed beast ball'],
  [/\b(?:death god|reaper|dead demon consuming)\b/gi, 'reaper'],
  [/\b(?:body transfer|switch(?:es|ing)? (?:bodies|hosts))\b/gi, 'body transfer'],
  [/\b(?:clay|explosive) (?:artist|master)\b/gi, 'Deidara'],
  [/\b(?:water|liquid) swordsman\b/gi, 'Suigetsu'],
  [/\b(?:ink (?:artist|user)|artist of root)\b/gi, 'Sai'],
  [/\b(?:paper (?:woman|lady|angel)|angel of the rain)\b/gi, 'Konan'],
  [/\b(?:green (?:jumpsuit|suit)|bushy brows)\b/gi, 'taijutsu'],
  [/\b(?:the five kage|five village (?:heads|leaders))\b/gi, 'five kage'],
  [/\b(?:wind (?:blade|shuriken)|wind style rasengan)\b/gi, 'rasenshuriken'],
  [/\b(?:red haired|redheaded) (?:medic|sensor)\b/gi, 'Karin'],
  [/\b(?:snake spy|medical spy|silver haired spy)\b/gi, 'Kabuto'],
  [/\b(?:toad sage|pervy sage|toad hermit|perverted hermit)\b/gi, 'Jiraiya'],
  [/\b(?:yellow flash|fourth hokage)\b/gi, 'Minato'],
  [/\b(?:first hokage|god of shinobi)\b/gi, 'Hashirama'],
  [/\b(?:second hokage)\b/gi, 'Tobirama'],
  [/\b(?:third hokage|old hokage)\b/gi, 'Hiruzen'],
  [/\b(?:fifth hokage|slug princess)\b/gi, 'Tsunade'],
  [/\b(?:nine[- ]tails?|nine[- ]tailed fox|nine[- ]tails fox)\b/gi, 'Kurama'],
  [/\b(?:eight[- ]tails?|eight[- ]tailed ox)\b/gi, 'Gyuki'],
  [/\b(?:one[- ]tail|sand (?:spirit|beast|monster))\b/gi, 'Shukaku'],
];

export function detailWords(text: string, expand = false) {
  if (expand) for (const [pattern, replacement] of phrases) text = text.replace(pattern, replacement);
  return new Set(normalize(text.replace(/['’]s\b/g, ' ')
    .replace(/\bteam (seven|ten|eight)\b/gi, (_, n: string) => 'team' + n.toLowerCase())
    .replace(/\bteam (7|10|8)\b/gi, (_, n: string) => n === '7' ? 'teamseven' : n === '8' ? 'teameight' : 'teamten')
    .replace(/\b(?:give|gives|gave|giving) up\b/gi, 'giveup')).split(' ')
    .filter(w => w.length > 1 && !STOPWORDS.has(w)).map(stem).filter(w => !noiseWords.has(w)));
}

type Posting = { record: EventRec; weight: number };
interface Details {
  words: Map<string, Posting[]>;
  families: Map<number, Posting[]>;
  spellings: Map<string, string[]>;
}
const detailCache = new WeakMap<Index, Details>();
function addPosting<K>(map: Map<K, Posting[]>, key: K, record: EventRec, weight: number) {
  const list = map.get(key);
  if (!list) map.set(key, [{ record, weight }]);
  else {
    const last = list[list.length - 1];
    if (last.record === record) last.weight = Math.max(last.weight, weight);
    else list.push({ record, weight });
  }
}
function buildDetails(index: Index) {
  const cached = detailCache.get(index);
  if (cached) return cached;
  const data: Details = { words: new Map(), families: new Map(), spellings: new Map() };
  for (const rec of index.events) {
    // Never use a hidden name or ungated raw keywords to find a masked event.
    if (rec.doc.entities.some(k => k.startsWith('mask:'))) continue;
    const topic = detailWords([rec.event.title, ...rec.event.keywords].join(' '));
    const text = detailWords(rec.doc.text);
    for (const w of new Set([...text, ...topic])) {
      const weight = topic.has(w) ? 1.3 : 1;
      addPosting(data.words, w, rec, weight);
      for (const f of familyOf.get(w) ?? []) addPosting(data.families, f, rec, weight);
    }
    for (const key of rec.doc.entities) addPosting(data.words, key, rec, 1);
  }
  for (const word of data.words.keys()) {
    if (word.length < 5 || word.includes(':')) continue;
    const k = word[0] + word.length;
    const bucket = data.spellings.get(k);
    if (bucket) bucket.push(word);
    else data.spellings.set(k, [word]);
  }
  detailCache.set(index, data);
  return data;
}

export function relatedWords(word: string) {
  return (familyOf.get(word) ?? []).flatMap(i => detailFamilies[i].split(' ').map(w => stem(normalize(w))));
}

function correction(word: string, data: Details) {
  if (word.length < 4 || data.words.has(word) || familyOf.has(word)) return word;
  let best = word;
  let frequency = 0;
  for (const len of [word.length, word.length - 1, word.length + 1]) {
    for (const candidate of data.spellings.get(word[0] + len) ?? []) {
      const count = data.words.get(candidate)!.length;
      if (count > frequency && editDistance(word, candidate, 1) <= 1) {
        best = candidate;
        frequency = count;
      }
    }
  }
  return best;
}

interface DetailScore {
  rec: EventRec;
  score: number;
  matched: number;
  exact: number;
  coverage: number;
}

/** One vote per clue per event, even when both synonyms and literal text
 * agree. A tight cluster of details beats a chapter of disconnected hits. */
export function rankDetails(query: string, ctx: QaContext, progress: ReaderProgress, u: Understanding, localOnly = false): DetailScore[] {
  const idx = readerIndex(ctx, progress);
  const data = buildDetails(idx);
  const terms = new Set([...detailWords(query, progress.mode === 'full')].map(w => correction(w, data)));
  const entities = new Map<string, string>();
  for (const e of u.entities) {
    if (e.fuzzy && !e.corrected) continue;
    const name = [...detailWords(e.corrected ?? e.matched)];
    if (!name.length || !data.words.has(e.key)) continue;
    // Aliases and names are alternative forms of one clue.
    if (e.fuzzy) for (const w of detailWords(e.matched)) terms.delete(correction(w, data));
    terms.add(name[0]);
    entities.set(name[0], e.key);
  }
  if (terms.size < 2 || terms.size > 24) return [];
  let available = 0;
  const totals = new Map<number, number>();
  const scores = new Map<EventRec, DetailScore>();
  for (const w of terms) {
    const direct = data.words.get(w);
    const alias = data.words.get(entities.get(w) ?? '');
    const groups = (familyOf.get(w) ?? []).map(f => data.families.get(f) ?? []);
    const freq = direct?.length ?? alias?.length ?? groups[0]?.length;
    if (!freq) continue;
    available++;
    const rarity = (size: number) => Math.min(6.5, Math.max(2.2, Math.log(1 + idx.events.length / size)));
    const idf = Math.max(entities.has(w) ? 3.2 : 0, rarity(freq));
    const hits = new Map<EventRec, number>();
    const vote = (list: Posting[] | undefined, factor: number) => {
      for (const { record, weight } of list ?? []) {
        const value = factor * weight;
        if (value > (hits.get(record) ?? 0)) hits.set(record, value);
      }
    };
    vote(direct, 1);
    vote(alias, 0.94);
    for (const g of groups) vote(g, 0.78 * Math.min(1, rarity(g.length) / idf));
    const support = new Map<number, number>();
    for (const [rec, strength] of hits) {
      support.set(rec.chapter, Math.max(support.get(rec.chapter) ?? 0, strength));
      let row = scores.get(rec);
      if (!row) {
        row = { rec, score: 0, matched: 0, exact: 0, coverage: 0 };
        scores.set(rec, row);
      }
      row.score += strength * idf;
      row.matched++;
      if (strength >= 0.9) row.exact++;
    }
    for (const [n, strength] of support) totals.set(n, (totals.get(n) ?? 0) + strength * idf);
  }
  const chapters = new Map<number, DetailScore>();
  for (const row of scores.values()) {
    if (row.matched < 2) continue;
    const n = row.rec.chapter;
    row.coverage = row.matched / Math.max(available, terms.size * 0.75);
    row.score = (row.score + (localOnly ? 0 : 0.4) * (totals.get(n) ?? 0)) * (1 + 0.45 * row.coverage) / Math.pow(0.7 + row.rec.doc.text.length / 800, 0.4);
    if (row.rec.event.eventRole === 'referenced') row.score *= 0.75;
    if (u.period) row.score *= n >= u.period.from && n <= u.period.to ? 1.24 : 0.8;
    if ((chapters.get(n)?.score ?? 0) < row.score) chapters.set(n, row);
  }
  return [...chapters.values()].sort((a, b) => b.score - a.score).slice(0, 8);
}
