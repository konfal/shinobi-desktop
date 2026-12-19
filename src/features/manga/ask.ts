/**
 * "Ask about this chapter" — grounded, deterministic answers.
 *
 * Every answer is assembled from the chapter record the reader may see
 * (already spoiler-filtered by `getChapter`) and, where the question asks for
 * it, from neighbouring records the reader may also see. Each part of an
 * answer says where it comes from — this chapter, or another one — so
 * context is never mistaken for the chapter's own content. Nothing is
 * generated: when the records cannot answer, the reply says so and offers
 * what they can answer.
 */
import { activeMasks, chapterSummary, getChapter, relatedChapters, type Chapter } from '../../database/manga/archive.ts';
import { isPointRevealed } from '../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../database/types.ts';

export type AskIntent = 'why' | 'before' | 'after' | 'who' | 'ending' | 'storyline' | 'summary' | 'unknown';

export interface AnswerPart {
  text: string;
  /** Which chapter the text comes from. */
  chapter: number;
  /** 'this' = the open chapter; 'other' = context from another chapter. */
  from: 'this' | 'other';
  /** What kind of record: canon text, an editor's interpretation, a linked SHINOBI record. */
  basis: 'canon' | 'interpretation' | 'linked-record' | 'metadata';
}

export interface ChapterAnswer {
  intent: AskIntent;
  parts: AnswerPart[];
  /** Set when the records cannot answer the question. */
  unanswerable?: string;
  /** Questions this chapter's records can answer. */
  suggestions: string[];
}

export const SUGGESTED_QUESTIONS: { q: string; intent: AskIntent }[] = [
  { q: 'Why is this chapter important?', intent: 'why' },
  { q: 'What happened immediately before this?', intent: 'before' },
  { q: 'Which characters are involved?', intent: 'who' },
  { q: 'What changed after this?', intent: 'after' },
  { q: 'Explain the ending.', intent: 'ending' },
  { q: 'Which other chapters develop this storyline?', intent: 'storyline' },
];

const RULES: { re: RegExp; intent: AskIntent }[] = [
  { re: /\b(why|important|matter|significan|point of)\b/, intent: 'why' },
  { re: /\b(before|previous|leading up|lead up|earlier|prior)\b/, intent: 'before' },
  { re: /\b(after|changed?|consequence|result|afterwards|next|then what)\b/, intent: 'after' },
  { re: /\b(who|which characters|characters|involved|appear)\b/, intent: 'who' },
  { re: /\b(end|ending|finish|conclude|last)\b/, intent: 'ending' },
  { re: /\b(other chapters|storyline|develop|continue|related|arc)\b/, intent: 'storyline' },
  { re: /\b(what happens|what happened|summary|summarise|summarize|about|overview|recap)\b/, intent: 'summary' },
];

export function classifyQuestion(q: string): AskIntent {
  const n = q.toLowerCase();
  return RULES.find((r) => r.re.test(n))?.intent ?? 'unknown';
}

/** Event text. The validator guarantees event text never names an identity the event masks. */
function eventLine(ch: Chapter, i: number): string {
  const e = ch.content!.events[i];
  return `${e.title}: ${e.description}${e.consequence ? ` ${e.consequence}` : ''}`.replace(/\s+/g, ' ').trim();
}

export function askChapter(n: number, question: string, progress: ReaderProgress): ChapterAnswer {
  const intent = classifyQuestion(question);
  const suggestions = SUGGESTED_QUESTIONS.map((s) => s.q);
  const r = getChapter(n, progress);
  if (r.status !== 'ok') return { intent, parts: [], unanswerable: 'This chapter is not available at your spoiler setting.', suggestions: [] };
  const ch = r.chapter;
  const c = ch.content;
  const parts: AnswerPart[] = [];
  const own = (text: string, basis: AnswerPart['basis'] = 'canon') => parts.push({ text, chapter: n, from: 'this', basis });
  const other = (chapter: number, text: string, basis: AnswerPart['basis'] = 'canon') => parts.push({ text, chapter, from: 'other', basis });

  if (!c) {
    // No breakdown yet: only linked records and metadata can answer.
    if (intent === 'before' && ch.previous) {
      const p = getChapter(ch.previous, progress);
      if (p.status === 'ok' && p.chapter.content) other(ch.previous, p.chapter.content.summary);
    }
    for (const e of ch.evidence.slice(0, 4)) own(`${e.sourceName}: ${e.text}`, 'linked-record');
    if (!parts.length) {
      return { intent, parts, unanswerable: 'This chapter has no written breakdown yet, and no other SHINOBI record answers that.', suggestions: [] };
    }
    return { intent, parts, suggestions: [] };
  }

  switch (intent) {
    case 'why':
      own(c.significance.canon);
      if (c.significance.interpretation) own(c.significance.interpretation, 'interpretation');
      break;
    case 'summary':
      own(c.summary);
      break;
    case 'who': {
      const groups: [string, string[]][] = [
        ['Appear', []], ['Discussed or mentioned', []], ['Referenced from the past', []],
      ];
      const masks = new Map(c.events.flatMap(e => [...activeMasks(e, progress)]));
      for (const x of c.characters) {
        const label = x.mask && !isPointRevealed(x.mask.revealedAt, progress) ? x.mask.shownAs : masks.get(x.characterId) ?? nameLookup(x.characterId, progress);
        if (!label) continue;
        groups[x.involvement === 'appears' ? 0 : x.involvement === 'historicallyReferenced' ? 2 : 1][1].push(label);
      }
      for (const [g, names] of groups) if (names.length) own(`${g}: ${names.join(', ')}.`, 'canon');
      break;
    }
    case 'ending':
      if (c.events.length) own(eventLine(ch, c.events.length - 1));
      break;
    case 'before': {
      const ctx = c.related.filter((x) => x.kind === 'earlier-context');
      if (ch.previous) {
        const p = getChapter(ch.previous, progress);
        if (p.status === 'ok' && p.chapter.content) other(ch.previous, p.chapter.content.summary);
        else if (p.status === 'ok') other(ch.previous, `Chapter ${ch.previous}, “${p.chapter.title ?? 'untitled'}”, has no written breakdown yet.`, 'metadata');
      }
      for (const x of ctx) if (x.chapter !== ch.previous) other(x.chapter, x.note);
      break;
    }
    case 'after':
      for (const d of c.developments) own(d);
      for (const e of c.events) if (e.consequence) own(e.consequence);
      for (const x of c.related.filter((y) => y.kind === 'later-consequence' || y.kind === 'continuation')) other(x.chapter, x.note);
      break;
    case 'storyline':
      for (const x of relatedChapters(n, progress)) other(x.chapter, `${x.title ? `“${x.title}” — ` : ''}${x.note}`);
      break;
    default:
      return { intent, parts: [], unanswerable: 'SHINOBI can only answer from this chapter’s records. Try one of these questions.', suggestions };
  }
  if (!parts.length) {
    return { intent, parts, unanswerable: 'This chapter’s records do not cover that yet.', suggestions: suggestions.filter((s) => classifyQuestion(s) !== intent) };
  }
  return { intent, parts, suggestions: [] };
}

/* Names come from the live snapshot; injected so this module stays testable. */
type NameLookup = (id: string, progress: ReaderProgress) => string | undefined;
let nameLookup: NameLookup = () => undefined;
export function setNameLookup(fn: NameLookup) { nameLookup = fn; }

/** For tests: the chapter a part refers to always exists. */
export const titleOf = (n: number) => chapterSummary(n)?.title ?? null;
