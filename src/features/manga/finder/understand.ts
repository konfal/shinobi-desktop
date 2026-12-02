/**
 * Query understanding: what the reader is describing, in structured form.
 * Deterministic and inspectable — the UI shows what was understood, so a
 * wrong reading is visible rather than silently shaping results.
 */
import type { EventType } from '../../../database/manga/schema.ts';
import { isPointRevealed } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';

import { editDistance } from '../../search/search.ts';
import { isConceptWord, normalize, STOPWORDS, stem, tokens } from './text.ts';
import { detectEntities, type EntityMatch, type Lexicon } from './vocabulary.ts';

export interface Intent { type: EventType; cue: string }

export interface Understanding {
  raw: string;
  /** "#437" / "chapter 437" — a direct jump, no AI needed. */
  chapterNumber?: number;
  entities: EntityMatch[];
  /** Entity keys to look for in documents (masked keys expanded once revealed). */
  entityKeys: string[][];
  intents: Intent[];
  /** "first time", "first meet" — prefer the earliest matching chapter. */
  wantsFirst: boolean;
  /** "every chapter where…", "all chapters" — return a list, not one answer. */
  wantsAll: boolean;
  /** Content tokens left after entities (stems + concepts). */
  terms: string[];
  /** Capitalised or unknown words that look like names we do not have. */
  unknownNames: string[];
}

/** Identities the Finder masks, and the chapter that reveals each. */
export const MASK_REVEALS: Record<string, number> = { 'obito-uchiha': 599 };

const INTENTS: { re: RegExp; type: EventType }[] = [
  { re: /\b(first meet|meets?|met|meeting|encounter|first time .* (see|sees|saw))\b/, type: 'first-meeting' },
  { re: /\b(die|dies|died|death|dead|dying|killed|kills?|turns? to ash|turned to ash|crumbles|crumbling)\b/, type: 'death' },
  { re: /\b(fight|fights|fought|battle|vs|versus|against|clash|duel)\b/, type: 'battle' },
  { re: /\b(truth|reveal|reveals|revealed|secret|learns?|discovers?|finds out|identity|unmask|turns? out|true face|is really|was really)/, type: 'revelation' },
  { re: /\b(talk|talks|talking|conversation|speak|speaks|tells|speech|says|farewell|goodbye)\b/, type: 'conversation' },
  { re: /\b(master|masters|mastered|training|trains|learn to|first use|uses .* first)\b/, type: 'training' },
  { re: /\b(revive|revives|revived|resurrect|brought back|back to life)\b/, type: 'revival' },
  { re: /\b(confess|confesses|confession|love|loves)\b/, type: 'relationship' },
  { re: /\b(war .*(begin|start|declare|break)|declares? war|declaration of war)\b/, type: 'political' },
  { re: /\b(appears?|debut|introduced|first appear)/, type: 'introduction' },
  { re: /\b(punch(es|ed)?|smash(es|ed)?|shatter(s|ed)?|destroys?|breaks?)\b/, type: 'battle' },
];

/** Words that are content-bearing in the domain even though they look generic. */
const DOMAIN_WORDS = new Set(['sage', 'mode', 'hokage', 'war', 'valley', 'end', 'clan', 'seal', 'mask', 'masked', 'puppet', 'eye', 'eyes']);

/** Corrects a misspelt content word to the closest word the reader's documents actually contain. */
function correct(word: string, vocab: Set<string> | undefined): string {
  if (!vocab || word.length < 3 || STOPWORDS.has(word) || isConceptWord(word) || vocab.has(stem(word))) return word;
  const tol = word.length <= 5 ? 1 : 2;
  let best = word;
  let bestD = tol + 1;
  for (const v of vocab) {
    if (v.startsWith('~') || Math.abs(v.length - word.length) > tol || v[0] !== word[0]) continue;
    const d = editDistance(word, v, tol);
    if (d < bestD) { bestD = d; best = v; }
  }
  return best;
}

/** `vocab`: index tokens of the reader's documents — used for typo correction and to tell unknown names apart. */
export function understand(raw: string, lex: Lexicon, progress: ReaderProgress, vocab?: Set<string>): Understanding {
  const q = raw.trim();
  const jump = q.match(/^\s*(?:#|ch(?:apter)?\.?\s*)(\d{1,3})\s*$/i) ?? q.match(/^\s*(\d{1,3})\s*$/);
  const chapterNumber = jump ? Number(jump[1]) : undefined;

  const { matches, rest: restRaw } = detectEntities(q, lex, progress, vocab);
  const rest = restRaw.map((w) => correct(w, vocab));
  const n = normalize([q, ...rest.filter((w, i) => w !== restRaw[i])].join(' '));
  const entityKeys = matches.map((m) => {
    // A shared family name ("Sarutobi") counts for any of its bearers.
    if (m.alternatives?.length) return [m.key, ...m.alternatives.map((a) => a.key)];
    if (!m.key.startsWith('mask:')) return [m.key];
    const id = m.key.slice('mask:'.length);
    const revealed = isPointRevealed(MASK_REVEALS[id] ?? 701, progress);
    return revealed ? [m.key, `character:${id}`] : [m.key];
  });
  const plain = q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ');
  const intents: Intent[] = [];
  for (const { re, type } of INTENTS) {
    // Also against the plain lower-cased question: normalize() folds "ou" to "o" ("turn out" → "turn ot").
    const m = n.match(re) ?? plain.match(re);
    if (m && !intents.some((i) => i.type === type)) intents.push({ type, cue: m[0] });
  }
  // "First", "discover", "find out" and "learn about" all ask for the moment something becomes known.
  // "Naruto learns the shadow clone jutsu": learning a named technique means acquiring it,
  // so the earliest chapter where it is learned answers the question.
  const learnsTechnique = /\b(learn|learns|learned|learnt|learning)\b/.test(n) && matches.some((m) => m.key.startsWith('jutsu:'));
  if (learnsTechnique) {
    // Here "learns" is about acquiring a skill, not uncovering a secret.
    for (let k = intents.length - 1; k >= 0; k--) if (intents[k].type === 'revelation' && /^learn/.test(intents[k].cue)) intents.splice(k, 1);
    if (!intents.some((i) => i.type === 'training')) intents.push({ type: 'training', cue: 'learns' });
  }
  const wantsFirst = /\b(first|discover|discovers|find out|finds out|learn about|learns about|officially)\b/.test(n) || learnsTechnique || intents.some((i) => i.type === 'first-meeting');
  const wantsAll = /\b(every|all) (the )?(chapters?|scenes?|times?|moments?)\b|\bshow me every\b|\bfind all\b/.test(n);

  // Words that look like names (capitalised in the original, not a known term, not a stopword).
  const original = q.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}'-]/gu, ''));
  const unknownNames = original.filter((w, i) => i > 0 && /^\p{Lu}/u.test(w) && w.length > 2)
    .map((w) => normalize(w))
    .filter((w) => restRaw.includes(w) && !STOPWORDS.has(w) && !DOMAIN_WORDS.has(w) && !(vocab?.has(stem(w))));

  return {
    raw: q, chapterNumber, entities: matches, entityKeys, intents, wantsFirst, wantsAll,
    terms: [...new Set(tokens(rest.join(' ')))].filter((t) => !STOPWORDS.has(t) && t.length > 1),
    unknownNames: [...new Set(unknownNames.map(stem))],
  };
}
