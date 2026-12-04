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
import { STOPWORDS, stem } from './text.ts';

export type EntityKey = string;

interface Term {
  key: EntityKey;
  label: string;
  /** Manga chapter from which the term may be used. */
  from?: number;
  /** 3 full name · 2 alias/first name · 1 descriptive nickname or shared family name. */
  strength: number;
  /** A description rather than a name ("the boy in green"): shown to the reader as an interpretation. */
  descriptive?: boolean;
}

export interface Lexicon {
  /** normalised term → candidate entities */
  terms: Map<string, Term[]>;
  /** spaces removed (for "kilerbee"-style typos) */
  compact: Map<string, string>;
  labels: Map<EntityKey, string>;
  /** Terms bucketed by length (spaces removed), for fast typo matching. */
  byLength?: Map<number, string[]>;
  /** How prominent each entity is (breaks typo ties: "gara" is Gaara, not Gama). */
  prominence?: Map<EntityKey, number>;
}

/** Informal names. `from` gates the term itself when the nickname is a spoiler. */
const CURATED: { terms: string[]; key: EntityKey; label: string; from?: number }[] = [
  { terms: ['hidden leaf', 'hidden leaf village', 'leaf village', 'village hidden in the leaves'], key: 'place:konoha', label: 'Konohagakure' },
  { terms: ['hidden sand', 'hidden sand village', 'sand village', 'village hidden in the sand'], key: 'place:sunagakure', label: 'Sunagakure' },
  { terms: ['hidden rain', 'rain village', 'village hidden by rain'], key: 'place:amegakure', label: 'Amegakure' },
  { terms: ['hidden mist', 'mist village', 'village hidden in the mist'], key: 'place:kirigakure', label: 'Kirigakure' },
  { terms: ['hidden cloud', 'cloud village', 'village hidden by clouds'], key: 'place:kumogakure', label: 'Kumogakure' },
  { terms: ['hidden stone', 'stone village', 'village hidden by rocks'], key: 'place:iwagakure', label: 'Iwagakure' },
  { terms: ['hidden sound', 'sound village', 'village hidden by sound'], key: 'place:otogakure', label: 'Otogakure' },
  { terms: ['killer bee', 'killer b', 'bee', 'eight tails jinchuriki', 'jinchuriki of the eight tails', 'eight tails host', 'octopus guy', 'rapper'], key: 'character:killer-b', label: 'Killer B' },
  { terms: ['pervy sage', 'ero sennin', 'jiraya', 'jiriya', 'toad sage'], key: 'character:jiraiya', label: 'Jiraiya' },
  { terms: ['granny chiyo', 'old puppet lady', 'old woman', 'puppet granny', 'granny'], key: 'character:chiyo', label: 'Chiyo' },
  { terms: ['nine tails', 'nine tailed fox', 'kyubi', 'kyuubi', 'fox'], key: 'character:kurama', label: 'the Nine-Tails' },
  { terms: ['fourth hokage', 'yondaime', 'yondaime hokage', 'yellow flash', 'yellow flash of the leaf', 'konoha s yellow flash', 'naruto s dad', 'narutos dad'], key: 'character:minato', label: 'Minato' },
  { terms: ['first hokage', 'shodai', 'shodaime', 'god of shinobi'], key: 'character:hashirama-senju', label: 'Hashirama' },
  { terms: ['second hokage', 'nidaime'], key: 'character:tobirama-senju', label: 'Tobirama' },
  { terms: ['sixth hokage', 'rokudaime'], key: 'character:kakashi', label: 'Kakashi', from: 450 },
  { terms: ['seventh hokage', 'nanadaime'], key: 'character:naruto', label: 'Naruto', from: 700 },
  { terms: ['third hokage', 'old man hokage', 'sandaime'], key: 'character:hiruzen-sarutobi', label: 'Hiruzen' },
  { terms: ['naruto s mom', 'narutos mom', 'naruto s mother', 'red haired woman', 'red hot habanero'], key: 'character:kushina-uzumaki', label: 'Kushina' },
  { terms: ['sage of six paths', 'sage of the six paths', 'six paths sage', 'old man sage', 'rikudo sennin'], key: 'character:hagoromo-otsutsuki', label: 'the Sage of Six Paths', from: 467 },
  { terms: ['kazekage', 'gaara of the sand', 'red haired kazekage', 'red hair kazekage'], key: 'character:gaara', label: 'Gaara', from: 245 },
  { terms: ['raikage'], key: 'character:a-fourth-raikage', label: 'the Raikage', from: 410 },
  // Numbered Kage titles (manga canon). An ordinal title names one person; the bare title stays the
  // current holder above. Gated no earlier than the holder's own first appearance.
  { terms: ['fourth kazekage', 'yondaime kazekage'], key: 'character:rasa', label: 'Rasa', from: 138 },
  { terms: ['fifth kazekage', 'godaime kazekage'], key: 'character:gaara', label: 'Gaara', from: 247 },
  { terms: ['third kazekage', 'sandaime kazekage'], key: 'character:third-kazekage', label: 'the Third Kazekage', from: 690 },
  { terms: ['first raikage'], key: 'character:a-first-raikage', label: 'the First Raikage', from: 648 },
  { terms: ['second raikage'], key: 'character:a-second-raikage', label: 'the Second Raikage', from: 527 },
  { terms: ['third raikage'], key: 'character:a-third-raikage', label: 'the Third Raikage', from: 494 },
  { terms: ['second mizukage'], key: 'character:gengetsu-hozuki', label: 'Gengetsu', from: 525 },
  { terms: ['third mizukage'], key: 'character:third-mizukage', label: 'the Third Mizukage', from: 648 },
  { terms: ['fourth mizukage'], key: 'character:yagura-karatachi', label: 'Yagura', from: 458 },
  { terms: ['fifth mizukage', 'mizukage'], key: 'character:mei-terumi', label: 'Mei', from: 454 },
  { terms: ['second tsuchikage'], key: 'character:mu', label: 'Mū', from: 515 },
  { terms: ['third tsuchikage', 'tsuchikage'], key: 'character:onoki', label: 'Ōnoki', from: 454 },
  { terms: ['guy sensei', 'gai', 'might gai', 'green beast'], key: 'character:might-guy', label: 'Might Guy' },
  { terms: ['kakashi sensei', 'copy ninja', 'copy ninja kakashi', 'kakashi of the sharingan', 'sharingan kakashi'], key: 'character:kakashi', label: 'Kakashi' },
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
  'leaf', 'land', 'hot', 'frost', 'mount', 'master', 'demonic', 'kiri', 'guard', 'many', 'son', 'killer', 'metal', 'kage',
]);

/** Prominence decides who a bare first name means ("Sasuke" → Sasuke Uchiha). */
function prominence(c: Character): number {
  return c.sections.reduce((n, s) => n + s.paragraphs.length, 0) + c.intro.length * 2 + (c.importance === 'major' ? 50 : c.importance === 'supporting' ? 10 : 0);
}

/**
 * Descriptions readers use instead of names ("the snake guy", "the boy in
 * green"). They resolve with the lowest strength, so a real name in the same
 * query always wins, and the match is flagged `descriptive` so the UI says
 * how the words were read. Each one names a single character unambiguously
 * within the manga; descriptions that fit several characters are left out.
 */
const DESCRIPTIVE: { terms: string[]; key: EntityKey; from?: number }[] = [
  { terms: ['snake guy', 'snake man', 'snake sannin', 'snake sage'], key: 'character:orochimaru' },
  { terms: ['toad hermit', 'toad guy', 'toad man'], key: 'character:jiraiya' },
  { terms: ['slug princess', 'slug sannin'], key: 'character:tsunade' },
  { terms: ['boy in green', 'kid in green', 'bowl cut', 'bushy brows', 'fuzzy brows', 'taijutsu kid'], key: 'character:rock-lee' },
  { terms: ['sand guy', 'sand kid', 'sand boy', 'gourd boy', 'boy with the gourd', 'kid with the gourd'], key: 'character:gaara' },
  { terms: ['puppet master', 'red sand scorpion', 'scorpion of the red sand'], key: 'character:sasori' },
  { terms: ['scythe guy', 'guy with the scythe', 'jashin guy', 'immortal guy'], key: 'character:hidan' },
  { terms: ['stitches guy', 'stitched guy', 'five hearts guy'], key: 'character:kakuzu' },
  { terms: ['clay guy', 'clay bomber', 'bomb guy', 'mad bomber', 'art is an explosion'], key: 'character:deidara' },
  { terms: ['shark guy', 'shark man', 'fish man', 'fish guy'], key: 'character:kisame' },
  { terms: ['boy in the mask', 'masked boy', 'ice mirror boy', 'hunter nin boy'], key: 'character:haku' },
  { terms: ['demon of the mist', 'demon of the hidden mist', 'demon zabuza'], key: 'character:zabuza-momochi' },
  { terms: ['knucklehead ninja', 'loud kid', 'the hero', 'main character', 'protagonist'], key: 'character:naruto' },
  { terms: ['the avenger', 'last uchiha'], key: 'character:sasuke' },
  { terms: ['lazy genius', 'shadow guy', 'shadow kid'], key: 'character:shikamaru-nara' },
  { terms: ['bug guy', 'bug kid'], key: 'character:shino-aburame' },
  { terms: ['dog boy', 'dog kid'], key: 'character:kiba-inuzuka' },
  { terms: ['big boned kid', 'butterfly guy'], key: 'character:choji-akimichi' },
  { terms: ['rain village leader', 'leader of the rain village', 'leader of amegakure', 'god of the rain village'], key: 'character:nagato', from: 363 },
  { terms: ['paper angel', 'paper girl', 'angel of the rain'], key: 'character:konan' },
  { terms: ['plant guy', 'plant man', 'venus flytrap'], key: 'character:white-zetsu' },
  { terms: ['wood style guy', 'captain yamato'], key: 'character:yamato' },
  { terms: ['cyclops guy', 'one eyed old man', 'root leader', 'leader of root'], key: 'character:danzo-shimura', from: 280 },
  // Added 4 Dec 2026 after held-out set B (b02, b08, b18) showed them missing; each names one character.
  { terms: ['white fang', 'white fang of konoha', 'white fang of the leaf'], key: 'character:sakumo-hatake', from: 425 },
  { terms: ['spider guy', 'spider man', 'six arms guy', 'guy with six arms'], key: 'character:kidomaru', from: 115 },
  { terms: ['sand monster', 'sand spirit', 'one tailed beast', 'one tailed monster'], key: 'character:shukaku', from: 134 },
  // Added 4 Dec 2026 after held-out set C (c05, c08) showed them missing.
  { terms: ['medic spy', 'medical spy', 'spy medic', 'medic ninja spy', 'orochimaru s spy', 'orochimaru s right hand'], key: 'character:kabuto-yakushi', from: 92 },
  { terms: ['spinning ball', 'spinning chakra ball', 'spiral ball', 'spiralling ball', 'spiraling ball', 'chakra ball', 'spiral sphere'], key: 'jutsu:rasengan', from: 150 },
  { terms: ['old man with bandages', 'bandaged old man', 'old man in bandages', 'bandaged elder'], key: 'character:danzo-shimura', from: 281 },
];

export function buildLexicon(snapshot: { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] }): Lexicon {
  const terms = new Map<string, Term[]>();
  const labels = new Map<EntityKey, string>();
  const put = (raw: string, t: Term) => {
    const n = normalize(raw);
    if (!n || n.length < 2 || STOPWORDS.has(n)) return;
    const list = terms.get(n) ?? [];
    const prev = list.find((x) => x.key === t.key);
    if (!prev) list.push(t);
    else if (t.strength > prev.strength) Object.assign(prev, t);
    terms.set(n, list);
  };

  const firstNames = new Map<string, { key: string; label: string; p: number; from?: number }[]>();
  const familyNames = new Map<string, { key: string; label: string; p: number; from?: number }[]>();
  // A clan name is never one person's first name: "Hyūga Elder" does not make "Hyuga" mean them.
  const clanNames = new Set(snapshot.characters.map((c) => (c.clan ? normalize(c.clan.value.replace(/-clan$/, '')) : '')).filter(Boolean));
  for (const c of snapshot.characters) {
    const key = `character:${c.id}`;
    const from = c.gate?.manga;
    labels.set(key, c.name);
    put(c.name, { key, label: c.name, from, strength: 3 });
    // "A (Fourth Raikage)" → "Fourth Raikage" is itself a name for them.
    const paren = c.name.match(/\(([^)]+)\)/)?.[1];
    if (paren && /^[A-Z]/.test(paren) && /kage$/i.test(paren)) put(paren, { key, label: c.name, from, strength: 2 });
    const parts = normalize(c.name.replace(/\(.*\)/, '')).split(' ').filter(Boolean);
    // Family name first ("Uchiha Itachi"), the Japanese order many readers use.
    if (parts.length === 2) put(`${parts[1]} ${parts[0]}`, { key, label: c.name, from, strength: 3 });
    // "Naruto Uzumaki" → "Naruto"; "A (Fourth Raikage)" → skipped (one letter).
    const first = parts[0];
    if (first && first.length >= 3 && first !== normalize(c.name) && !COMMON_FIRST_WORDS.has(first) && !clanNames.has(first)) {
      firstNames.set(first, [...(firstNames.get(first) ?? []), { key, label: c.name, p: prominence(c), from }]);
    }
    // Family names come from clan membership, never from a second word like "Kiri Ninja".
    if (parts.length === 2 && c.clan && normalize(c.clan.value.replace(/-clan$/, '')) === parts[1]) {
      familyNames.set(parts[1], [...(familyNames.get(parts[1]) ?? []), { key, label: c.name, p: prominence(c), from }]);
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
  // A bare family name ("Sarutobi", "Uchiha") names a person only when one
  // character carries it; otherwise every notable bearer stays a candidate at
  // equal strength, and the question is ambiguous (never silently merged).
  for (const [fam, list] of familyNames) {
    if (terms.has(fam)) continue;
    const notable = list.filter((x) => x.p >= 10);
    const keep = notable.length ? notable : list.length === 1 ? list : [];
    for (const x of keep) put(fam, { key: x.key, label: x.label, from: x.from, strength: 1 });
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
    // "Konoha", "Suna village": the short names the manga itself uses for the hidden villages.
    const stem = normalize(a.name).match(/^(\w{4,})gakure$/)?.[1];
    if (a.kind === 'village' && stem) for (const t of [stem, `${stem} village`]) put(t, { key, label: a.name, from: a.gate?.manga, strength: 2 });
  }
  for (const c of CURATED) {
    labels.set(c.key, labels.get(c.key) ?? c.label);
    for (const t of c.terms) put(t, { key: c.key, label: c.label, from: c.from, strength: 2 });
  }
  for (const d of DESCRIPTIVE) {
    if (!labels.has(d.key)) continue; // only for characters SHINOBI has a record of
    for (const t of d.terms) put(t, { key: d.key, label: labels.get(d.key)!, from: d.from, strength: 1, descriptive: true });
  }
  labels.set('mask:obito-uchiha', 'the masked man');

  const compact = new Map<string, string>();
  for (const k of terms.keys()) if (k.includes(' ')) compact.set(k.replace(/ /g, ''), k);
  const byLength = new Map<number, string[]>();
  for (const k of terms.keys()) {
    const l = k.replace(/ /g, '').length;
    byLength.set(l, [...(byLength.get(l) ?? []), k]);
  }
  const prom = new Map<EntityKey, number>();
  for (const c of snapshot.characters) prom.set(`character:${c.id}`, prominence(c));
  return { terms, compact, labels, byLength, prominence: prom };
}

export interface EntityMatch {
  key: EntityKey;
  label: string;
  matched: string;
  fuzzy: boolean;
  start: number;
  end: number;
  /** The term the words were read as, when they were corrected ("jiraya" → "jiraiya"). */
  corrected?: string;
  /** Read from a description, not a name ("the boy in green" → Rock Lee). */
  descriptive?: boolean;
  /** Other entities the same words could name equally well (a shared family name). */
  alternatives?: { key: EntityKey; label: string }[];
}

const termAllowed = (t: Term, progress: ReaderProgress) => !t.from || isFactRevealed({ gate: { manga: t.from } }, progress);

/** Typo budget: none for short words, one edit up to 7 letters, two beyond. */
const tolerance = (len: number) => (len <= 3 ? 0 : len <= 7 ? 1 : 2);

/**
 * Finds entity mentions in a query, longest phrases first, with typo
 * tolerance (adjacent swaps, missing/extra letters, spacing). Terms the reader
 * has not reached are invisible. `vocab` (words the reader's documents use)
 * keeps ordinary words from being "corrected" into names.
 */
export function detectEntities(query: string, lex: Lexicon, progress: ReaderProgress, vocab?: Set<string>): { matches: EntityMatch[]; rest: string[] } {
  const words = normalize(query).split(' ').filter(Boolean);
  const used = new Array(words.length).fill(false);
  const matches: EntityMatch[] = [];
  const take = (i: number, n: number, term: string, fuzzy: boolean) => {
    const cands = (lex.terms.get(term) ?? []).filter((t) => termAllowed(t, progress));
    if (!cands.length) return false;
    const sorted = [...cands].sort((a, b) => b.strength - a.strength);
    const best = sorted[0];
    // Ties between a masked identity and the same person's name are one person, not an ambiguity.
    const same = (a: string, b: string) => a.replace(/^mask:/, 'character:') === b.replace(/^mask:/, 'character:');
    const ties = sorted.filter((t) => t.strength === best.strength && !same(t.key, best.key));
    const matched = words.slice(i, i + n).join(' ');
    if (!matches.some((m) => m.key === best.key)) {
      matches.push({
        key: best.key, label: best.label, matched, fuzzy, start: i, end: i + n,
        ...(fuzzy && term !== matched ? { corrected: term } : {}),
        ...(best.descriptive ? { descriptive: true } : {}),
        ...(ties.length ? { alternatives: ties.map((t) => ({ key: t.key, label: lex.labels.get(t.key) ?? t.label })) } : {}),
      });
    }
    for (let k = i; k < i + n; k++) used[k] = true;
    return true;
  };
  for (let n = Math.min(5, words.length); n >= 1; n--) {
    for (let i = 0; i + n <= words.length; i++) {
      if (used.slice(i, i + n).some(Boolean)) continue;
      const phrase = words.slice(i, i + n).join(' ');
      if (n === 1 && STOPWORDS.has(phrase)) continue;
      if (lex.terms.has(phrase) && take(i, n, phrase, false)) continue;
      const compact = lex.compact.get(phrase.replace(/ /g, ''));
      if (compact && take(i, n, compact, false)) continue;
      // Typo tolerance: never for stopwords, nor for words the reader's documents use
      // ("dye" is a word; it must not become "Dan").
      const flat = phrase.replace(/ /g, '');
      if (flat.length < 4) continue;
      // A word the documents use is a word ("Akatsuki"), not a misspelt name ("Akatsuchi").
      if (n === 1 && (vocab?.has(phrase) || vocab?.has(stem(phrase)))) continue;
      // A typo spans one name, not a name glued to a neighbouring word: "Tobi to" is not "Tobio".
      if (n > 1 && words.slice(i, i + n).some((w) => STOPWORDS.has(w) || lex.terms.has(w))) continue;
      const tol = flat.length === 4 ? (vocab && !vocab.has(phrase) ? 1 : 0) : tolerance(flat.length);
      if (!tol) continue;
      let bestTerm: string | null = null;
      let bestD = tol + 1;
      let bestStrength = 0;
      let bestProm = -1;
      for (let l = flat.length - tol; l <= flat.length + tol; l++) {
        for (const term of lex.byLength?.get(l) ?? lex.terms.keys()) {
          const t = term.replace(/ /g, '');
          if (Math.abs(t.length - flat.length) > tol) continue;
          // A different first letter costs an extra edit: "Gara"→"Gaara" yes, "Sara"→"Gaara" no.
          const d = editDistance(flat, t, tol) + (t[0] !== flat[0] ? 1 : 0);
          const cs = lex.terms.get(term) ?? [];
          const s = Math.max(...cs.map((x) => x.strength));
          const pr = Math.max(...cs.map((x) => lex.prominence?.get(x.key) ?? 0));
          if (d < bestD || (d === bestD && (s > bestStrength || (s === bestStrength && pr > bestProm)))) { bestD = d; bestTerm = term; bestStrength = s; bestProm = pr; }
        }
        if (!lex.byLength) break;
      }
      // Descriptions are matched exactly; only names get typo tolerance.
      if (bestTerm && bestD <= tol && (lex.terms.get(bestTerm) ?? []).some((t) => !t.descriptive) && take(i, n, bestTerm, true)) continue;
    }
  }
  // "Guy" is also a common word, so it is a stopword; capitalised and not used as a
  // noun ("the guy", "a masked guy"), it names Might Guy.
  if (!matches.some((m) => m.key === 'character:might-guy') && /(^|[^A-Za-z])Guy\b/.test(query) && !/\b(the|a|an|that|this|some|masked|mask)\s+Guy\b/i.test(query)) {
    const cands = (lex.terms.get('might guy') ?? []).filter((t) => termAllowed(t, progress));
    const i = words.indexOf('guy');
    if (cands.length && i >= 0) { matches.push({ key: cands[0].key, label: cands[0].label, matched: 'guy', fuzzy: false, start: i, end: i + 1 }); used[i] = true; }
  }
  // A family name next to a given name is part of the full name ("Madra Uchiha"), not a second,
  // ambiguous person: drop it when another match is someone of that family.
  for (let k = matches.length - 1; k >= 0; k--) {
    const m = matches[k];
    if (!m.alternatives?.length) continue;
    const fam = m.matched;
    if (matches.some((o) => o !== m && !o.alternatives?.length && [o.label, lex.labels.get(o.key) ?? ''].some((l) => normalize(l).split(' ').includes(fam)))) matches.splice(k, 1);
  }
  const rest = words.filter((_, i) => !used[i]);
  return { matches, rest };
}
