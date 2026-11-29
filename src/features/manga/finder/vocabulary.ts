/**
 * The Finder's entity lexicon: every name, alias and nickname a reader might
 * use for a character, technique or place — spoiler-gated.
 *
 * Built from the live SHINOBI records (names and gated aliases) plus a short
 * curated list of informal names ("pervy sage", "killer bee", "the masked
 * man"). Each term resolves to an entity key:
 *   character:<id>, jutsu:<id>, place:<id>
 * or to a MASK key (`mask:<id>`) for identities the story hides. A masked
 * key only ever matches events where that identity is still masked for the
 * reader, so asking about "Obito" before chapter 599 cannot surface the
 * masked man's scenes, and "the masked man" never prints a name too early.
 */
import { isFactRevealed } from '../../spoilers/spoilers.ts';
import type { ArchiveEntry, Character, Jutsu, ReaderProgress } from '../../../database/types.ts';

import { editDistance, normalize } from '../../search/search.ts';
import { STOPWORDS } from './text.ts';

export type EntityKey = string;

interface Term { key: EntityKey; label: string; /** Manga chapter from which the term may be used. */ from?: number; strength: number }

export interface Lexicon {
  /** normalised term → candidate entities */
  terms: Map<string, Term[]>;
  /** spaces removed (for "kilerbee"-style typos) */
  compact: Map<string, string>;
  labels: Map<EntityKey, string>;
}

/** Informal names. `from` gates the term itself when the nickname is a spoiler. */
const CURATED: { terms: string[]; key: EntityKey; label: string; from?: number }[] = [
  { terms: ['killer bee', 'killer b', 'bee', 'eight tails jinchuriki', 'octopus guy', 'rapper'], key: 'character:killer-b', label: 'Killer B' },
  { terms: ['pervy sage', 'ero sennin', 'jiraya', 'jiriya', 'toad sage'], key: 'character:jiraiya', label: 'Jiraiya' },
  { terms: ['granny chiyo', 'old puppet lady', 'old woman', 'puppet granny', 'granny'], key: 'character:chiyo', label: 'Chiyo' },
  { terms: ['nine tails', 'nine tailed fox', 'kyubi', 'kyuubi', 'fox'], key: 'character:kurama', label: 'the Nine-Tails' },
  { terms: ['fourth hokage', 'yondaime', 'yellow flash', 'naruto s dad', 'narutos dad'], key: 'character:minato', label: 'Minato' },
  { terms: ['third hokage', 'old man hokage', 'sandaime'], key: 'character:hiruzen-sarutobi', label: 'Hiruzen' },
  { terms: ['naruto s mom', 'narutos mom', 'naruto s mother', 'red haired woman', 'red hot habanero'], key: 'character:kushina-uzumaki', label: 'Kushina' },
  { terms: ['sage of six paths', 'six paths sage', 'old man sage'], key: 'character:hagoromo-otsutsuki', label: 'the Sage of Six Paths', from: 467 },
  { terms: ['kazekage', 'gaara of the sand', 'red haired kazekage', 'red hair kazekage'], key: 'character:gaara', label: 'Gaara', from: 245 },
  { terms: ['raikage'], key: 'character:a-fourth-raikage', label: 'the Raikage', from: 410 },
  { terms: ['guy sensei', 'gai', 'might gai', 'green beast'], key: 'character:might-guy', label: 'Might Guy' },
  { terms: ['kakashi sensei', 'copy ninja'], key: 'character:kakashi', label: 'Kakashi' },
  { terms: ['granny tsunade', 'fifth hokage', 'lady tsunade'], key: 'character:tsunade', label: 'Tsunade' },
  { terms: ['pain', 'pein', 'six paths of pain'], key: 'character:nagato', label: 'Pain', from: 363 },
  { terms: ['goddess', 'rabbit goddess', 'kaguya'], key: 'character:kaguya-otsutsuki', label: 'Kaguya', from: 679 },
  // Hidden identity: always available as a masked key; the true name only after the reveal.
  { terms: ['masked man', 'masked guy', 'mask guy', 'masked character', 'man in the mask', 'tobi', 'orange mask', 'masked ninja'], key: 'mask:obito-uchiha', label: 'the masked man' },
];

/**
 * Ordinary English words that also start a character's name ("First Animal
 * Path", "Third Kazekage", "White Zetsu"). A bare occurrence is far more
 * likely to be the word than the character, so they never become a
 * first-name shortcut. The full name still matches.
 */
const COMMON_FIRST_WORDS = new Set([
  'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'human', 'animal', 'white', 'black', 'blue', 'red', 'green', 'giant', 'head', 'king', 'lady', 'lord', 'madam',
  'old', 'young', 'great', 'little', 'big', 'water', 'fire', 'wind', 'earth', 'lightning', 'sand', 'sound', 'rock', 'stone', 'mist', 'cloud',
  'leaf', 'land', 'hot', 'frost', 'mount', 'master', 'demonic', 'kiri', 'guard', 'many',
]);

/** Prominence decides who a bare first name means ("Sasuke" → Sasuke Uchiha). */
function prominence(c: Character): number {
  return c.sections.reduce((n, s) => n + s.paragraphs.length, 0) + c.intro.length * 2 + (c.importance === 'major' ? 50 : c.importance === 'supporting' ? 10 : 0);
}

export function buildLexicon(snapshot: { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] }): Lexicon {
  const terms = new Map<string, Term[]>();
  const labels = new Map<EntityKey, string>();
  const put = (raw: string, t: Term) => {
    const n = normalize(raw);
    if (!n || n.length < 2 || STOPWORDS.has(n)) return;
    const list = terms.get(n) ?? [];
    if (!list.some((x) => x.key === t.key)) list.push(t);
    terms.set(n, list);
  };

  const firstNames = new Map<string, { key: string; label: string; p: number; from?: number }[]>();
  for (const c of snapshot.characters) {
    const key = `character:${c.id}`;
    const from = c.gate?.manga;
    labels.set(key, c.name);
    put(c.name, { key, label: c.name, from, strength: 3 });
    // "Naruto Uzumaki" → "Naruto"; "A (Fourth Raikage)" → skipped (one letter).
    const first = normalize(c.name.replace(/\(.*\)/, '')).split(' ')[0];
    if (first && first.length >= 3 && first !== normalize(c.name) && !COMMON_FIRST_WORDS.has(first)) {
      firstNames.set(first, [...(firstNames.get(first) ?? []), { key, label: c.name, p: prominence(c), from }]);
    }
    for (const a of c.aliases) {
      if (!a.value || (a.gateStatus === 'unverified' && !a.gate)) continue;
      put(a.value, { key, label: a.value, from: a.gate?.manga, strength: 2 });
    }
  }
  for (const [first, list] of firstNames) {
    if (terms.has(first)) continue; // someone is literally called this
    const best = [...list].sort((a, b) => b.p - a.p)[0];
    const runnerUp = [...list].sort((a, b) => b.p - a.p)[1];
    if (!runnerUp || best.p >= runnerUp.p * 2) put(first, { key: best.key, label: best.label, from: best.from, strength: 2 });
  }
  for (const j of snapshot.jutsu) {
    const key = `jutsu:${j.id}`;
    labels.set(key, j.name);
    put(j.name, { key, label: j.name, from: j.gate?.manga, strength: 3 });
    const short = normalize(j.name).replace(/ technique$/, '');
    if (short !== normalize(j.name)) put(short, { key, label: j.name, from: j.gate?.manga, strength: 2 });
  }
  for (const a of snapshot.archive) {
    if (a.kind !== 'location' && a.kind !== 'village') continue;
    const key = `place:${a.id}`;
    labels.set(key, a.name);
    put(a.name, { key, label: a.name, from: a.gate?.manga, strength: 2 });
  }
  for (const c of CURATED) {
    labels.set(c.key, labels.get(c.key) ?? c.label);
    for (const t of c.terms) put(t, { key: c.key, label: c.label, from: c.from, strength: 2 });
  }
  labels.set('mask:obito-uchiha', 'the masked man');

  const compact = new Map<string, string>();
  for (const k of terms.keys()) if (k.includes(' ')) compact.set(k.replace(/ /g, ''), k);
  return { terms, compact, labels };
}

export interface EntityMatch { key: EntityKey; label: string; matched: string; fuzzy: boolean; start: number; end: number }

const termAllowed = (t: Term, progress: ReaderProgress) => !t.from || isFactRevealed({ gate: { manga: t.from } }, progress);

/**
 * Finds entity mentions in a query, longest phrases first, with typo
 * tolerance on longer words. Terms the reader has not reached are invisible.
 */
export function detectEntities(query: string, lex: Lexicon, progress: ReaderProgress): { matches: EntityMatch[]; rest: string[] } {
  const words = normalize(query).split(' ').filter(Boolean);
  const used = new Array(words.length).fill(false);
  const matches: EntityMatch[] = [];
  const take = (i: number, n: number, term: string, fuzzy: boolean) => {
    const cands = (lex.terms.get(term) ?? []).filter((t) => termAllowed(t, progress));
    if (!cands.length) return false;
    const best = [...cands].sort((a, b) => b.strength - a.strength)[0];
    if (!matches.some((m) => m.key === best.key)) matches.push({ key: best.key, label: best.label, matched: words.slice(i, i + n).join(' '), fuzzy, start: i, end: i + n });
    for (let k = i; k < i + n; k++) used[k] = true;
    return true;
  };
  for (let n = Math.min(4, words.length); n >= 1; n--) {
    for (let i = 0; i + n <= words.length; i++) {
      if (used.slice(i, i + n).some(Boolean)) continue;
      const phrase = words.slice(i, i + n).join(' ');
      if (n === 1 && STOPWORDS.has(phrase)) continue;
      if (lex.terms.has(phrase) && take(i, n, phrase, false)) continue;
      const compact = lex.compact.get(phrase.replace(/ /g, ''));
      if (compact && take(i, n, compact, false)) continue;
      // Typo tolerance: only for reasonably long tokens, never for short common words.
      const flat = phrase.replace(/ /g, '');
      if (flat.length < 5) continue;
      // A typo spans one name, not a name glued to a neighbouring word: "Tobi to" is not "Tobio".
      if (n > 1 && words.slice(i, i + n).some((w) => STOPWORDS.has(w) || lex.terms.has(w))) continue;
      const tol = flat.length <= 7 ? 1 : 2;
      let bestTerm: string | null = null;
      let bestD = tol + 1;
      for (const term of lex.terms.keys()) {
        const t = term.replace(/ /g, '');
        if (Math.abs(t.length - flat.length) > tol || t[0] !== flat[0]) continue;
        const d = editDistance(flat, t, tol);
        if (d < bestD) { bestD = d; bestTerm = term; }
      }
      if (bestTerm && take(i, n, bestTerm, true)) continue;
    }
  }
  // "Guy" is also a common word, so it is a stopword; capitalised and not used as a
  // noun ("the guy", "a masked guy"), it names Might Guy.
  if (!matches.some((m) => m.key === 'character:might-guy') && /(^|[^A-Za-z])Guy\b/.test(query) && !/\b(the|a|an|that|this|some|masked|mask)\s+Guy\b/i.test(query)) {
    const cands = (lex.terms.get('might guy') ?? []).filter((t) => termAllowed(t, progress));
    const i = words.indexOf('guy');
    if (cands.length && i >= 0) { matches.push({ key: cands[0].key, label: cands[0].label, matched: 'guy', fuzzy: false, start: i, end: i + 1 }); used[i] = true; }
  }
  const rest = words.filter((_, i) => !used[i]);
  return { matches, rest };
}
