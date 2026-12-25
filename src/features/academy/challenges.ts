/**
 * Knowledge challenges, generated from the knowledge base rather than written
 * by hand, so every question is traceable to a record and respects the
 * reader's spoiler setting:
 *
 * - Only entities and facts the reader may see are used, for the correct
 *   answer and for the distractors alike.
 * - Facts whose value was inferred (e.g. a clan guessed from a surname) are
 *   never used.
 * - Distractors are checked against the record so a "wrong" option can never
 *   also be right.
 *
 * Pure and deterministic for a given snapshot, progress and seed.
 */
import type { ArchiveEntry, Character, ContentSnapshot, EntityRef, Gated, Jutsu, NatureKey, ReaderProgress, RelationshipType } from '../../database/types.ts';
import { isFactRevealed } from '../spoilers/spoilers.ts';

export type Category = 'characters' | 'jutsu' | 'history' | 'clans' | 'natures' | 'lore';

export const CATEGORIES: { key: Category; title: string; kanji: string; blurb: string; minRank?: number }[] = [
  { key: 'characters', title: 'Character knowledge', kanji: '人', blurb: 'Villages, teams and who stands where.' },
  { key: 'jutsu', title: 'Jutsu recognition', kanji: '術', blurb: 'Who uses a technique, and what kind it is.' },
  { key: 'clans', title: 'Clan quiz', kanji: '族', blurb: 'Families, bloodlines and their members.' },
  { key: 'natures', title: 'Chakra natures', kanji: '性', blurb: 'Fire, wind, lightning, earth, water — and who wields them.' },
  { key: 'history', title: 'History', kanji: '史', blurb: 'What happened first in the shinobi world.' },
  { key: 'lore', title: 'Advanced lore examination', kanji: '秘', blurb: 'Bonds between characters. Opens at Chunin.', minRank: 2 },
];

export interface Option { id: string; label: string }
export interface Question {
  /** Stable across sessions: answering it correctly counts once, ever. */
  key: string;
  category: Category;
  prompt: string;
  options: Option[];
  answer: string;
  /** One sentence shown after answering, built only from revealed facts. */
  explain: string;
  /** Where to read more. */
  links: EntityRef[];
  /** Entity whose picture may illustrate the question. */
  subject?: EntityRef;
  /**
   * When that picture may be shown. Only a question that already names the
   * person pictured may show it up front: a technique's art shows somebody
   * using it (often nobody among the answers), and a portrait can carry a
   * clan's crest. Everything else, stored questions from before this
   * included, waits until after the answer.
   */
  art?: 'before';
}

/** Whether the question's picture may be on screen now, and how to describe it without saying more than the question does. */
export function questionArt(q: Question, answered: boolean): { subject: EntityRef; label?: string } | null {
  if (!q.subject) return null;
  if (answered) return { subject: q.subject };
  return q.art === 'before' ? { subject: q.subject, label: 'The person the question is about' } : null;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function seeded(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function shuffle<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Stable hash for per-question randomness (distractor choice, option order). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Revealed, and not a guess. */
function usable<T>(g: Gated<T> | undefined, p: ReaderProgress): g is Gated<T> {
  return !!g && g.gateStatus !== 'inferred' && isFactRevealed(g, p);
}

const NATURE_LABEL: Record<NatureKey, string> = { fire: 'Fire', wind: 'Wind', lightning: 'Lightning', earth: 'Earth', water: 'Water', yin: 'Yin', yang: 'Yang' };
const BASIC: NatureKey[] = ['fire', 'wind', 'lightning', 'earth', 'water'];
const CLASS_LABEL = { ninjutsu: 'Ninjutsu', genjutsu: 'Genjutsu', taijutsu: 'Taijutsu', dojutsu: 'Dōjutsu', 'kekkei-genkai': 'Kekkei genkai' } as const;
const KNOWN_ROLES = new Set([undefined, 'used', 'inherited', 'created', 'learned']);

/**
 * Clan by birth, judged by the family name: a clan recorded through marriage
 * (true, but a poor quiz question) is skipped.
 */
function bornInto(c: Character, clan: ArchiveEntry): boolean {
  return c.name.toLowerCase().split(/\s+/).includes(clanStem(clan)) && c.name.split(/\s+/).length > 1;
}

/** Characters the reader is likely to know: profiled ones, not every imported extra. */
const notable = (c: Character) => c.importance === 'major' || c.importance === 'supporting' || c.intro.length > 0;

interface World {
  p: ReaderProgress;
  chars: Character[];
  notable: Character[];
  jutsu: Jutsu[];
  archive: Map<string, ArchiveEntry>;
  charById: Map<string, Character>;
}

function world(snapshot: ContentSnapshot, p: ReaderProgress): World {
  const chars = snapshot.characters.filter((c) => isFactRevealed(c, p));
  const archive = new Map(snapshot.archive.filter((a) => isFactRevealed(a, p)).map((a) => [a.id, a]));
  return {
    p,
    chars,
    notable: chars.filter(notable),
    jutsu: snapshot.jutsu.filter((j) => isFactRevealed(j, p)),
    archive,
    charById: new Map(chars.map((c) => [c.id, c])),
  };
}

/** Builds a question from a correct option and a pool of candidate wrong ones. */
function make(
  key: string, category: Category, prompt: string, correct: Option, wrong: Option[], explain: string, links: EntityRef[], subject?: EntityRef, n = 4,
): Question | null {
  const r = seeded(hash(key));
  // First occurrence of each id, minus the answer. (A Set: the pools hold up to every character, and
  // a findIndex per option made the Bond questions alone take most of a second on a phone.)
  const seen = new Set<string>();
  const distinct: Option[] = [];
  for (const w of wrong) {
    if (seen.has(w.id)) continue;
    seen.add(w.id);
    if (w.id !== correct.id) distinct.push(w);
  }
  const picked = shuffle(distinct, r).slice(0, n - 1);
  if (picked.length < Math.min(n - 1, 2)) return null;
  return { key, category, prompt, options: shuffle([correct, ...picked], r), answer: correct.id, explain, links, subject };
}

const ref = (kind: EntityRef['kind'], id: string): EntityRef => ({ kind, id });

/* ------------------------------------------------------------------ */
/* Generators                                                          */
/* ------------------------------------------------------------------ */

function villageQuestions(w: World): Question[] {
  // Distractors are hidden villages only, so the odd one out is never obvious.
  const villages = [...w.archive.values()].filter((a) => a.kind === 'village' && /gakure$/i.test(a.name));
  const out: Question[] = [];
  for (const c of w.notable) {
    if (!usable(c.village, w.p)) continue;
    const v = w.archive.get(c.village.value);
    if (!v || v.kind !== 'village') continue;
    const q = make(
      `village:${c.id}`, 'characters', `Which village is ${c.name} from?`,
      { id: v.id, label: v.name }, villages.map((x) => ({ id: x.id, label: x.name })),
      `${c.name} belongs to ${v.name}.`, [ref('character', c.id), ref('village', v.id)], undefined, // no portrait: a forehead protector would give the answer away
    );
    if (q) out.push(q);
  }
  return out;
}

const clanStem = (clan: ArchiveEntry) => clan.name.replace(/\s*clan$/i, '').replace(/'s$/, '').toLowerCase();

/** The name without the family name, so the question doesn't give itself away. */
function givenName(c: Character, clan: ArchiveEntry): string {
  const stem = clanStem(clan);
  return c.name.split(/\s+/).filter((w) => w.toLowerCase() !== stem).join(' ');
}

function clanQuestions(w: World): Question[] {
  const clans = [...w.archive.values()].filter((a) => a.kind === 'clan');
  const options = clans.map((x) => ({ id: x.id, label: x.name }));
  const out: Question[] = [];
  for (const c of w.notable) {
    if (!usable(c.clan, w.p)) continue;
    const clan = w.archive.get(c.clan.value);
    if (!clan || clan.kind !== 'clan' || !bornInto(c, clan)) continue;
    const q = make(
      `clan:${c.id}`, 'clans', `Which clan was ${givenName(c, clan)} born into?`,
      { id: clan.id, label: clan.name }, options,
      `${c.name} is of the ${clan.name}.`, [ref('character', c.id), ref('clan', clan.id)], ref('character', c.id),
    );
    if (q) out.push(q);
  }
  // Clan abilities recorded on the clan entry (e.g. a dōjutsu).
  for (const clan of clans) {
    for (const r of clan.related) {
      if (r.value.kind !== 'jutsu' || !usable(r, w.p)) continue;
      const j = w.jutsu.find((x) => x.id === r.value.id);
      if (!j) continue;
      const q = make(
        `clan-jutsu:${clan.id}:${j.id}`, 'clans', `Which clan is the ${j.name} associated with?`,
        { id: clan.id, label: clan.name }, options,
        `The ${j.name} is associated with the ${clan.name}.`, [ref('clan', clan.id), ref('jutsu', j.id)], ref('jutsu', j.id),
      );
      if (q) out.push(q);
    }
  }
  return out;
}

function jutsuQuestions(w: World): Question[] {
  const out: Question[] = [];
  // Who is on record as using each technique (any revealed, non-guessed link).
  const users = new Map<string, Character[]>();
  const linked = new Map<string, Set<string>>();
  for (const c of w.chars) {
    for (const t of c.techniques) {
      // Any link at all (even hidden) disqualifies the character as a distractor.
      if (!linked.has(t.value)) linked.set(t.value, new Set());
      linked.get(t.value)?.add(c.id);
      if (usable(t, w.p) && KNOWN_ROLES.has(t.role) && notable(c)) {
        users.set(t.value, [...(users.get(t.value) ?? []), c]);
      }
    }
  }
  const shinobi = w.notable.filter((c) => c.techniques.length > 0);
  for (const j of w.jutsu) {
    const us = users.get(j.id) ?? [];
    if (us.length) {
      const u = us[hash(j.id) % us.length];
      const exclude = linked.get(j.id) ?? new Set();
      const q = make(
        `jutsu-user:${j.id}`, 'jutsu', `Who is known for using ${j.name}?`,
        { id: u.id, label: u.name }, shinobi.filter((c) => !exclude.has(c.id)).map((c) => ({ id: c.id, label: c.name })),
        `${u.name} is on record using ${j.name}.`, [ref('jutsu', j.id), ref('character', u.id)], ref('jutsu', j.id),
      );
      if (q) out.push(q);
    }
    if (j.natures.length === 1) {
      const n = j.natures[0];
      const q = make(
        `jutsu-nature:${j.id}`, 'natures', `Which chakra nature does ${j.name} use?`,
        { id: n, label: NATURE_LABEL[n] }, BASIC.filter((x) => x !== n).map((x) => ({ id: x, label: NATURE_LABEL[x] })),
        `${j.name} is a ${NATURE_LABEL[n]} technique.`, [ref('jutsu', j.id)],
      );
      if (q) out.push(q);
    }
    // Most techniques are ninjutsu, so only the rarer classes make a real question.
    if (j.classification.length === 1 && j.classification[0] !== 'ninjutsu') {
      const k = j.classification[0];
      const q = make(
        `jutsu-class:${j.id}`, 'jutsu', `What kind of technique is ${j.name}?`,
        { id: k, label: CLASS_LABEL[k] }, (['ninjutsu', 'genjutsu', 'taijutsu'] as const).filter((x) => x !== k).map((x) => ({ id: x, label: CLASS_LABEL[x] })),
        `${j.name} is classed as ${CLASS_LABEL[k].toLowerCase()}.`, [ref('jutsu', j.id)], ref('jutsu', j.id),
      );
      if (q) out.push(q);
    }
  }
  return out;
}

function natureQuestions(w: World): Question[] {
  const out: Question[] = [];
  for (const c of w.notable) {
    const all = new Set(c.natures.map((n) => n.value)); // hidden natures still disqualify distractors
    const known = c.natures.filter((n) => usable(n, w.p) && BASIC.includes(n.value)).map((n) => n.value);
    if (!known.length) continue;
    const n = known[hash(c.id) % known.length];
    const q = make(
      `nature:${c.id}`, 'natures', `Which chakra nature is ${c.name} known to have?`,
      { id: n, label: NATURE_LABEL[n] }, BASIC.filter((x) => !all.has(x)).map((x) => ({ id: x, label: NATURE_LABEL[x] })),
      `${c.name} is known to use ${NATURE_LABEL[n]} release.`, [ref('character', c.id)],
    );
    if (q) out.push(q);
  }
  return out;
}

function historyQuestions(w: World): Question[] {
  const events = [...w.archive.values()].filter((a) => a.kind === 'event' && a.chronology && a.chronology.certainty !== 'uncertain');
  const out: Question[] = [];
  for (let i = 0; i < events.length; i++) {
    for (let k = i + 1; k < events.length; k++) {
      const a = events[i]; const b = events[k];
      const oa = a.chronology?.order ?? 0; const ob = b.chronology?.order ?? 0;
      const sure = a.chronology?.certainty === 'established' && b.chronology?.certainty === 'established';
      if (Math.abs(oa - ob) < (sure ? 10 : 20)) continue;
      const [first, second] = oa < ob ? [a, b] : [b, a];
      const [x, y] = hash(a.id + b.id) % 2 ? [a, b] : [b, a];
      out.push({
        key: `order:${[a.id, b.id].sort().join('+')}`,
        category: 'history',
        prompt: `Which happened earlier in the shinobi world's history?`,
        options: [{ id: x.id, label: x.name }, { id: y.id, label: y.name }],
        answer: first.id,
        explain: `${first.name} came before ${second.name}.`,
        links: [ref('event', first.id), ref('event', second.id)],
      });
    }
  }
  return out;
}

const BOND: Partial<Record<RelationshipType, string>> = {
  parent: 'a parent of', child: 'a child of', sibling: 'a sibling of', spouse: 'the spouse of', mentor: 'a mentor to', student: 'a student of',
};

function loreQuestions(w: World): Question[] {
  const out: Question[] = [];
  // Who names each character in their own relationships (the reverse direction), indexed once.
  const bondedFrom = new Map<string, string[]>();
  for (const o of w.chars) {
    for (const r of o.relationships) {
      const list = bondedFrom.get(r.value.target.id);
      if (!list) bondedFrom.set(r.value.target.id, [o.id]);
      else if (list[list.length - 1] !== o.id) list.push(o.id);
    }
  }
  for (const c of w.notable) {
    // Everyone with any bond to c, in either direction, revealed or not: never a distractor.
    const near = new Set<string>([c.id]);
    for (const r of c.relationships) near.add(r.value.target.id);
    for (const id of bondedFrom.get(c.id) ?? []) near.add(id);
    // Built only for characters that get a question (most have no usable bond).
    let pool: Option[] | undefined;
    for (const r of c.relationships) {
      const label = BOND[r.value.type];
      if (!label || r.value.target.kind !== 'character' || !usable(r, w.p)) continue;
      const t = w.charById.get(r.value.target.id);
      if (!t) continue;
      pool ??= w.notable.filter((o) => !near.has(o.id)).map((o) => ({ id: o.id, label: o.name }));
      const q = make(
        `bond:${c.id}:${r.value.type}:${t.id}`, 'lore', `Who is ${label} ${c.name}?`,
        { id: t.id, label: t.name }, pool,
        `${t.name} is ${label} ${c.name}.`, [ref('character', c.id), ref('character', t.id)], ref('character', c.id),
      );
      if (q) out.push({ ...q, art: 'before' });
    }
  }
  return out;
}

/** Every question available at the reader's spoiler setting. */
export function questionPool(snapshot: ContentSnapshot, progress: ReaderProgress): Question[] {
  const w = world(snapshot, progress);
  return [...villageQuestions(w), ...clanQuestions(w), ...jutsuQuestions(w), ...natureQuestions(w), ...historyQuestions(w), ...loreQuestions(w)];
}

/**
 * Picks a quiz: questions not yet mastered first (missed ones before new
 * ones), then mastered ones for review, in a seeded order.
 */
export function drawQuiz(
  pool: Question[], category: Category | 'mixed' | 'any', count: number, seed: number,
  mastered: ReadonlySet<string>, missed: ReadonlySet<string> = new Set(),
): Question[] {
  const r = seeded(seed);
  const inCat = pool.filter((q) => (category === 'any' ? true : category === 'mixed' ? q.category !== 'lore' : q.category === category));
  const tier = (q: Question) => (mastered.has(q.key) ? 2 : missed.has(q.key) ? 0 : 1);
  return shuffle(inCat, r).sort((a, b) => tier(a) - tier(b)).slice(0, count);
}

/* ------------------------------------------------------------------ */
/* Progression                                                         */
/* ------------------------------------------------------------------ */

/**
 * Points: one per distinct entity explored, two per distinct question
 * mastered. Repeating content or quizzes never adds points, so rank reflects
 * knowledge and curiosity, not time spent.
 */
export const pointsFor = (discovered: number, mastered: number) => discovered + mastered * 2;
