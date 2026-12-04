/**
 * Query understanding: what the reader is describing, in structured form.
 * Deterministic and inspectable — the UI shows what was understood, so a
 * wrong reading is visible rather than silently shaping results.
 */
import type { EventType } from '../../../database/manga/schema.ts';
import { isPointRevealed } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';

import { editDistance } from '../../search/search.ts';
import { FOUR, FOUR_TOKEN, isConceptWord, normalize, STOPWORDS, stem, tokens } from './text.ts';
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
  /** "the final battle", "the last time" — prefer the latest of near-equal candidates. */
  wantsLast: boolean;
  /** A rough place in the story the reader gave ("at the very end", "in Part I", "during the war"). */
  period?: Period;
  /** Words the reader ruled out ("for real, not as a reanimation"): not searched for, and held against a match. */
  excluded: string[];
  /** The ruled-out words as the reader wrote them, for display. */
  excludedWords: string[];
  /** Content tokens left after entities (stems + concepts). */
  terms: string[];
  /** Capitalised or unknown words that look like names we do not have. */
  unknownNames: string[];
}

export interface Period { from: number; to: number; label: string }

/**
 * Rough references to when something happens. Chapter bounds are the manga's own structure:
 * Part I is 1–244 and Part II 245–700; the Fourth Shinobi World War is fought from 515 (the
 * armies set out) to 699; "the end" is the closing arc (from 675). "At the end of the exams" is
 * about the exams, not the story, so "end"/"start" only count when nothing follows them.
 */
const PERIODS: { re: RegExp; period: Period }[] = [
  { re: /\b(part (1|one|i)|first part|before the time ?skip|original series)\b/, period: { from: 1, to: 244, label: 'Part I' } },
  { re: /\b(part (2|two|ii)|shipp?uu?den|after the time ?skip)\b/, period: { from: 245, to: 700, label: 'Part II' } },
  { re: /\b(during|in) the (fourth )?((great|shinobi|ninja) )*(world )?war\b(?! (is|was|be|begin|begins|began|start|starts|started|breaks|declared))/, period: { from: 515, to: 699, label: 'the Fourth Shinobi World War' } },
  { re: /\b(at|by|near|towards?) the (very )?end\b(?! of)|\bin the end\b|\bend of the (series|manga|story)\b|\bepilogue\b|\bthe finale\b|\blast chapters?\b/, period: { from: 675, to: 700, label: 'the end of the story' } },
  { re: /\b(at|near) the (very )?(start|beginning)\b(?! of)|\bearly on\b|\b(start|beginning) of the (series|manga|story)\b|\bfirst chapters\b/, period: { from: 1, to: 50, label: 'the start of the story' } },
];

/** Identities the Finder masks, and the chapter that reveals each. */
export const MASK_REVEALS: Record<string, number> = { 'obito-uchiha': 599 };

const INTENTS: { re: RegExp; type: EventType }[] = [
  { re: /\b(first meet|meets?|met|meeting|encounter|first time .* (see|sees|saw))\b/, type: 'first-meeting' },
  // Not "could kill him", "nearly dies", "tries to kill": a death that does not happen is not a death scene.
  // Nor "back from the dead": that is a revival.
  // ("cold"/"wold"/"shold": normalize() folds "ou" to "o", and intents are matched on the folded text too.)
  { re: /\b(?<!(?:could|cold|might|would|wold|should|shold|almost|nearly|tries to|try to|tried to|trying to|wants to|want to|wanted to|not|from the|raises? the|raised the) )(die|dies|died|death|dead|dying|killed|kills?|finish(?:es|ed)? off|turns? to ash|turned to ash|crumbles|crumbling)\b/, type: 'death' },
  { re: /\b(fight|fights|fought|battle|vs|versus|against|clash|duel)\b/, type: 'battle' },
  { re: /\b(truth|reveal|reveals|revealed|secret|learns?|discovers?|finds out|identity|unmask|turns? out|true face|is really|was really)/, type: 'revelation' },
  { re: /\b(talk|talks|talking|conversation|speak|speaks|tells|speech|says|farewell|goodbye)\b/, type: 'conversation' },
  { re: /\b(master|masters|mastered|training|trains|learn to|first use|uses .* first)\b/, type: 'training' },
  { re: /\b(revive|revives|revived|resurrect|resurrects|resurrected|brought back|back to life|from the dead|raises? the dead|raised the dead)\b/, type: 'revival' },
  // "Comes back to Konoha" is an arrival; "comes back to life" is a revival (above).
  { re: /\b(comes? back|came back|coming back|gets? back|got back|returns?|returned|returning|comes? home|came home|arrives?|arrived)\b(?! (to life|alive|from the dead))/, type: 'arrival' },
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
    // Two edits is a different word as often as a typo ("artist" is not "assist"): only when the
    // first two letters agree, as they do in most slips ("vilage", "kidnaped", "confeses").
    if (d === 2 && v[1] !== word[1]) continue;
    if (d < bestD) { bestD = d; best = v; }
  }
  return best;
}

const ORDINAL = '(?:first|second|third|fourth|fifth|sixth|seventh)';
const COORDINATED = new RegExp(`\\b${ORDINAL}(?:(?:,? and |, )${ORDINAL})+ (?:hokage|kazekage|raikage|mizukage|tsuchikage)\\b`, 'gi');

/** "The first and second Hokage" names two people: read it as "the first Hokage and second Hokage". */
export function distributeTitles(q: string): string {
  return q.replace(COORDINATED, (whole) => {
    const title = whole.slice(whole.lastIndexOf(' ') + 1);
    return whole.slice(0, whole.lastIndexOf(' ')).split(/,? and |, /).map((o) => `${o} ${title}`).join(' and ');
  });
}

/** `vocab`: index tokens of the reader's documents — used for typo correction and to tell unknown names apart. */
export function understand(raw: string, lex: Lexicon, progress: ReaderProgress, vocab?: Set<string>): Understanding {
  const q = raw.trim();
  const jump = q.match(/^\s*(?:#|ch(?:apter)?\.?\s*)(\d{1,3})\s*$/i) ?? q.match(/^\s*(\d{1,3})\s*$/);
  const chapterNumber = jump ? Number(jump[1]) : undefined;

  const { matches, rest: restRaw } = detectEntities(distributeTitles(q), lex, progress, vocab);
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
  // "First" inside a name ("the First Hokage", "the first and second Hokage") is not "the first time".
  const unnamed = matches.reduce((acc, m) => acc.replace(m.matched, ' '), normalize(distributeTitles(q)));
  const wantsFirst = /\bfirst\b/.test(unnamed) && /\bfirst\b/.test(n) || /\b(discover|discovers|find out|finds out|learn about|learns about|officially)\b/.test(n) || learnsTechnique || intents.some((i) => i.type === 'first-meeting');
  const wantsAll = /\b(every|all) (the )?(chapters?|scenes?|times?|moments?)\b|\bshow me every\b|\bfind all\b/.test(n);
  // "The last battle between…", "the final fight": the latest of the candidates, as "first" is the earliest.
  const wantsLast = !wantsFirst && /\b(final|last) (battle|fight|clash|duel|confrontation|showdown|meeting|time)\b/.test(plain);
  const period = PERIODS.find((p) => p.re.test(plain))?.period;
  // "not as a reanimation", "rather than the anime version", "instead of Naruto": the word after is ruled out.
  const excludedWords = [...plain.matchAll(/\b(?:not|rather than|instead of)(?: as)?(?: a| an| the| his| her)? ([a-z]{4,})\b/g)].map((m) => m[1]);
  const excluded = excludedWords.flatMap((w) => tokens(w));

  // "Back from the dead" is about a revival: "dead" must not pull in death scenes.
  const revivalOnly = intents.some((i) => i.type === 'revival') && !intents.some((i) => i.type === 'death');

  // Words that look like names (capitalised in the original, not a known term, not a stopword).
  const original = q.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}'-]/gu, ''));
  const unknownNames = original.filter((w, i) => i > 0 && /^\p{Lu}/u.test(w) && w.length > 2)
    .map((w) => normalize(w))
    .filter((w) => restRaw.includes(w) && !STOPWORDS.has(w) && !DOMAIN_WORDS.has(w) && !(vocab?.has(stem(w))));

  return {
    raw: q, chapterNumber, entities: matches, entityKeys, intents, wantsFirst, wantsAll, wantsLast, period, excluded, excludedWords,
    terms: [...new Set([...tokens(rest.join(' ')), ...(FOUR.test(q) ? [FOUR_TOKEN] : [])])].filter((t) => !STOPWORDS.has(t) && t.length > 1 && !excluded.includes(t) && !(revivalOnly && (t === 'dead' || t === '~death'))),
    unknownNames: [...new Set(unknownNames.map(stem))],
  };
}
