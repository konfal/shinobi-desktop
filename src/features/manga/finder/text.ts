/**
 * Text normalisation for the Chapter Finder. Builds on the app-wide
 * `normalize` (accents, macrons, romanisation variants) and adds light
 * stemming and a small, explicit thesaurus — so "dies", "died" and "death"
 * meet, and "mum" finds "mother", without any opaque model.
 */
import { normalize } from '../../search/search.ts';

export { normalize };

/** Words that carry no retrieval signal in questions like "which chapter does X…". */
const STOPWORD_LIST = [
  'a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'from', 'with', 'by', 'about', 'into', 'as', 'is', 'are', 'was', 'were',
  'be', 'been', 'being', 'do', 'does', 'did', 'done', 'has', 'have', 'had', 'it', 'its', 'this', 'that', 'these', 'those', 'there', 'their',
  'his', 'her', 'him', 'he', 'she', 'they', 'them', 'i', 'me', 'my', 'we', 'you', 'your', 'who', 'whom', 'whose', 'what', 'which', 'when', 'where',
  'why', 'how', 'chapter', 'chapters', 'scene', 'scenes', 'moment', 'moments', 'part', 'find', 'show', 'tell', 'me', 'please', 'happen', 'happens',
  'happened', 'manga', 'naruto s', 'can', 'could', 'would', 'will', 'some', 'any', 'one', 'guy', 'person', 'character', 'thing', 'something', 'someone',
  'remember', 'think', 'like', 'kind', 'sort', 'just', 'really', 'very', 'up', 'out', 'again', 'then', 'than', 'so', 'if', 'but', 'not', 'no',
];
/** Normalised the same way as queries ("about" → "abot"), so the list always matches. */
export const STOPWORDS = new Set(STOPWORD_LIST.map((w) => normalize(w)));

/** Minimal suffix stemmer — enough to align inflections in English summaries. */
export function stem(w: string): string {
  if (w.length <= 3) return w;
  if (/(ss|us|is)$/.test(w)) return w;
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('ied') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('ing') && w.length > 5) return trimDouble(w.slice(0, -3));
  if (w.endsWith('ed') && w.length > 4) return trimDouble(w.slice(0, -2));
  if (w.endsWith('es') && /(ches|shes|sses|xes|zes)$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}
const trimDouble = (w: string) => (/([bdgmnprt])\1$/.test(w) ? w.slice(0, -1) : w);

/**
 * Concept groups: each word maps to a shared concept token added to both the
 * query and the documents. Explicit, reviewable, and easy to extend.
 */
const CONCEPTS: Record<string, string[]> = {
  '~death': ['die', 'dies', 'died', 'death', 'dead', 'dying', 'killed', 'kill', 'kills', 'perish', 'falls', 'fall', 'last breath', 'collapse', 'turns to ash', 'turn to ash', 'turning to ash', 'crumbling', 'crumbles', 'disintegrates'],
  '~meet': ['meet', 'meets', 'met', 'meeting', 'encounter', 'encounters', 'first time', 'introduced', 'face to face'],
  '~fight': ['fight', 'fights', 'fought', 'battle', 'battles', 'vs', 'versus', 'against', 'clash', 'duel', 'combat', 'attack'],
  '~reveal': ['reveal', 'reveals', 'revealed', 'revelation', 'truth', 'secret', 'learn', 'learns', 'learned', 'discover', 'discovers', 'find out', 'finds out', 'realise', 'realize', 'identity', 'unmasked'],
  '~talk': ['talk', 'talks', 'talking', 'conversation', 'speak', 'speaks', 'tells', 'told', 'says', 'explains', 'speech', 'words', 'farewell', 'goodbye'],
  '~mother': ['mother', 'mom', 'mum', 'mama', 'mommy'],
  '~father': ['father', 'dad', 'papa', 'daddy'],
  '~parent': ['parents', 'parent', 'mother', 'father', 'mom', 'mum', 'dad'],
  '~love': ['love', 'loves', 'confess', 'confesses', 'confession', 'crush', 'feelings'],
  '~revive': ['revive', 'revives', 'revived', 'revival', 'resurrect', 'resurrected', 'brought back', 'back to life', 'reincarnation', 'from the dead', 'raises the dead', 'raised the dead'],
  '~train': ['train', 'training', 'trains', 'master', 'masters', 'mastered', 'learn technique', 'practice', 'practise'],
  '~war': ['war', 'warfare', 'great ninja war', 'shinobi world war', 'fourth war'],
  '~begin': ['begin', 'begins', 'began', 'start', 'starts', 'started', 'declare', 'declares', 'declared', 'declaration', 'breaks out', 'officially'],
  '~seal': ['seal', 'seals', 'sealed', 'sealing'],
  '~hokage': ['hokage', 'leader of the village'],
  '~end': ['end', 'ends', 'final', 'last', 'finale', 'conclusion', 'epilogue'],
  '~cry': ['cry', 'cries', 'crying', 'tears', 'weep', 'weeps', 'grief'],
  '~sacrifice': ['sacrifice', 'gives her life', 'gives his life', 'gave her life', 'gave his life', 'trades her life', 'cost of her life', 'cost of his life'],
  '~brother': ['brother', 'brothers', 'sibling'],
  '~clan': ['clan', 'massacre', 'family'],
  '~interact': ['interact', 'interacts', 'interacting', 'interaction', 'interactions', 'together', 'face each other', 'scenes with', 'share a scene'],
  '~return': ['return', 'returns', 'returned', 'returning', 'come back', 'comes back', 'came back', 'homecoming', 'home', 'back home', 'back to the village'],
  '~leave': ['leave', 'leaves', 'left', 'leaving', 'defect', 'defects', 'defected', 'desert', 'deserts', 'abandon', 'abandons', 'runs away', 'run away'],
  '~protect': ['protect', 'protects', 'protected', 'protecting', 'shield', 'shields', 'shielded', 'shielding', 'guard', 'guards', 'takes the blow', 'jumps in front', 'covers for'],
  '~capture': ['capture', 'captures', 'captured', 'kidnap', 'kidnaps', 'kidnapped', 'kidnaped', 'abduct', 'abducts', 'abducted', 'taken', 'is taken', 'taken away', 'carried off', 'snatched'],
  '~extract': ['extract', 'extracts', 'extracted', 'extraction', 'pulled out', 'ripped out', 'torn out', 'drawn out', 'removed from him'],
  '~unmask': ['unmask', 'unmasks', 'unmasked', 'mask cracks', 'mask breaks', 'mask shatters', 'his face', 'true face', 'behind the mask'],
  '~reanimate': ['reanimate', 'reanimates', 'reanimated', 'reanimation', 'impure world', 'edo tensei', 'summoned from the dead'],
  '~friend': ['friend', 'friends', 'befriend', 'befriends', 'friendship', 'bond', 'bonds', 'make up', 'makes up', 'reconcile', 'reconciles', 'reconciliation'],
  '~marry': ['marry', 'marries', 'married', 'marriage', 'wedding', 'wife', 'husband'],
  '~defeat': ['defeat', 'defeats', 'defeated', 'beat', 'beats', 'beaten', 'overpower', 'overpowers', 'bury', 'buries', 'buried', 'finishes off', 'wins against', 'victory over'],
  '~give': ['give', 'gives', 'gave', 'given', 'get', 'gets', 'got', 'receive', 'receives', 'received', 'gift', 'gifts', 'transplant', 'transplanted', 'implant', 'implanted', 'inherit', 'inherits'],
  '~sever': ['lose an arm', 'loses an arm', 'lost an arm', 'loses his arm', 'lose his arm', 'lost his arm', 'lost her arm', 'lose their arms', 'lost their arms', 'lost their dominant arms', 'remove his arm', 'arm lost', 'cut off', 'cuts off', 'severed', 'sever', 'severs', 'amputate', 'amputated', 'chopped off', 'slices off'],
  '~stab': ['stab', 'stabs', 'stabbed', 'stabbing', 'pierce', 'pierces', 'pierced', 'impale', 'impales', 'impaled', 'skewer', 'skewered', 'run through', 'runs through', 'struck down', 'is struck down'],
  '~repel': ['push', 'pushes', 'pushed', 'repel', 'repels', 'repelled', 'repulsive', 'repulsion', 'blast away', 'blasts away', 'almighty push'],
  '~destroy': ['wipe out', 'wipes out', 'wiped out', 'flatten', 'flattens', 'flattened', 'raze', 'razes', 'razed', 'obliterate', 'obliterates', 'obliterated', 'destroy', 'destroys', 'destroyed', 'level the village', 'levels the village', 'in ruins', 'ruins'],
  '~absorb': ['absorb', 'absorbs', 'absorbed', 'absorption', 'swallow', 'swallows', 'consume', 'consumes'],
  '~punch': ['punch', 'punches', 'punched', 'smash', 'smashes', 'smashed', 'shatter', 'shatters', 'shattered', 'break', 'breaks', 'broke', 'destroy', 'destroys', 'destroyed'],
};

const phraseConcepts: { phrase: string; concept: string }[] = [];
const wordConcepts = new Map<string, string[]>();
for (const [concept, words] of Object.entries(CONCEPTS)) {
  for (const w of words) {
    const n = normalize(w);
    if (n.includes(' ')) phraseConcepts.push({ phrase: ` ${n} `, concept });
    else {
      const k = stem(n);
      wordConcepts.set(k, [...(wordConcepts.get(k) ?? []), concept]);
    }
  }
}

/** Concept tokens a single (stemmed) word belongs to. */
export function conceptsOf(stemmed: string): string[] {
  return wordConcepts.get(stemmed) ?? [];
}

/**
 * normalize() folds "ou" to "o" for romanised names, which turns "four" into the stopword "for":
 * "all four Hokage" and "the Sound Four" would lose the number. It is recovered from the raw
 * text as its own token, on both sides (documents here, queries in understand()).
 */
export const FOUR = /\bfour\b/i;
export const FOUR_TOKEN = 'n4';

/** Whether a word belongs to the thesaurus (so typo correction must leave it alone). */
export function isConceptWord(word: string): boolean {
  return wordConcepts.has(stem(normalize(word)));
}

/** Tokens for indexing or querying: stems (minus stopwords) plus concept tokens. */
export function tokens(text: string, keepStopwords = false): string[] {
  const n = normalize(text);
  const out: string[] = [];
  if (FOUR.test(text)) out.push(FOUR_TOKEN);
  for (const raw of n.split(' ')) {
    if (!raw || (!keepStopwords && STOPWORDS.has(raw))) continue;
    const s = stem(raw);
    out.push(s);
    for (const c of wordConcepts.get(s) ?? []) out.push(c);
  }
  if (n.includes(' ')) {
    const padded = ` ${n} `;
    for (const { phrase, concept } of phraseConcepts) if (padded.includes(phrase)) out.push(concept);
  }
  return out;
}
