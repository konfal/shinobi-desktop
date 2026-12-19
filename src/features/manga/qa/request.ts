import { STOPWORDS } from '../finder/text.ts';
import type { Index } from './knowledge.ts';

/**
 * Remove only location requests. Preserve every word of the event, including
 * negation, ordinals, pronouns and time anchors. Never strip "who", "why",
 * "what happens after", "when is/was", or "does X really ...".
 */
const locator = /^(?:(?:please\s+)?(?:(?:can|could|would) you (?:please )?)?(?:(?:find|show|give)(?: me)?|(?:i(?:['’]m| am) (?:looking|searching) for|i(?:['’]d like| want) to find)) (?:the |a )?(?:chapter|scene|moment) (?:where|when|in which|that shows)|(?:in )?(?:which|what) (?:manga )?chapter (?:shows?|features?|has|depicts?|contains?|covers?)|(?:(?:in )?(?:which|what) (?:manga )?chapter|when) (?:does|did|do)|(?:the )?(?:scene|moment|chapter) (?:where|in which))\s+(?:this scene\?\s*)?/i;

export function sceneText(raw: string): string {
  const clean = raw.trim().replace(/\s+/g, ' ');
  const unwrapped = clean.replace(locator, '').replace(/\?+$/, '').trim() || clean;
  // All-caps input is emphasis, not evidence that every term is a proper
  // name. Preserve the lexicon's distinction between Guy and "a guy".
  if (unwrapped.length > 3 && !/\p{Ll}/u.test(unwrapped) && /\p{Lu}/u.test(unwrapped)) {
    return unwrapped.toLowerCase().replace(/\bguy\b/g, 'Guy');
  }
  return unwrapped;
}

// Exact spellings only. Stemming and romanisation folding can merge different
// words, e.g. four/for, or destroy the very transposition we want to repair.
const visibleWords = new WeakMap<Index, Set<string>>();

function spellings(index: Index) {
  const cached = visibleWords.get(index);
  if (cached) return cached;
  const words = new Set<string>();
  const add = (s: string) => {
    for (const w of s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{5,}/g) ?? []) words.add(w);
  };
  for (const { doc } of index.events) { add(doc.heading); add(doc.text); }
  for (const doc of index.summaries.values()) add(doc.text);
  visibleWords.set(index, words);
  return words;
}

/** Reuse a single interpretation across retrieval and verification. Only
 * allow internal adjacent swaps with exactly one visible expansion. Keep
 * abbreviations, short words, existing words, and ambiguous input intact. */
export function repairTranspositions(query: string, index: Index) {
  const words = spellings(index);
  return query.replace(/\b[A-Za-z][a-z]{4,23}\b/g, raw => {
    const word = raw.toLowerCase();
    if (words.has(word) || STOPWORDS.has(word)) return raw;
    let hit = '';
    for (let i = 1; i < word.length - 1; i++) {
      const swapped = word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2);
      if (!words.has(swapped) || STOPWORDS.has(swapped)) continue;
      if (hit && hit !== swapped) return raw;
      hit = swapped;
    }
    return hit ? raw[0] + hit.slice(1) : raw;
  });
}

