/**
 * How an archive answer is presented — shared by the Android and desktop
 * screens so both say the same thing in the same words. No UI code here.
 */
import type { Understanding } from '../finder/understand.ts';
import type { ArchiveAnswer, Basis, Citation } from './engine.ts';

export type Tone = 'canon' | 'estimate' | 'speculation' | 'muted' | 'accent';

export const KIND_COPY: Record<ArchiveAnswer['kind'], { label: string; tone: Tone }> = {
  answer: { label: 'From the records', tone: 'canon' },
  premise: { label: 'The question assumes something the records contradict', tone: 'estimate' },
  refuse: { label: 'The records cannot answer this', tone: 'muted' },
  clarify: { label: 'Which one do you mean?', tone: 'speculation' },
};

export const BASIS_COPY: Record<Basis, string> = {
  canon: 'What the chapter shows',
  derived: 'Worked out from the records',
  interpretation: 'Interpretation, not stated in the manga',
  note: 'Note',
};

export interface UnderstoodChip { text: string; kind: 'entity' | 'correction' | 'description' | 'step' }

/** What the question was understood to be about, in the reader's terms. */
export function understoodChips(a: ArchiveAnswer): UnderstoodChip[] {
  const out: UnderstoodChip[] = [];
  for (const e of a.understood.entities) {
    if (e.corrected) out.push({ text: `Read “${e.matched}” as ${e.label}`, kind: 'correction' });
    else if (e.descriptive) out.push({ text: `Read “${e.matched}” as ${e.label}`, kind: 'description' });
    else out.push({ text: e.label, kind: 'entity' });
  }
  for (const s of a.understood.steps) out.push({ text: s, kind: 'step' });
  return out;
}

/** What a described moment was read as, for the "Looking for" line (both screens). */
export function lookingFor(u: Understanding): string[] {
  return [
    ...u.entities.map((e) => e.label),
    ...u.intents.map((i) => i.type.replace('-', ' ')),
    ...(u.wantsFirst ? ['the first time'] : []),
    ...(u.wantsLast ? ['the last time'] : []),
    ...(u.wantsAll ? ['every chapter'] : []),
    ...(u.period ? [`around ${u.period.label}`] : []),
    ...u.excludedWords.map((w) => `not “${w}”`),
  ];
}

export function citeLabel(c: Citation): string {
  if (c.record) return c.heading;
  return `Ch. ${c.chapter}${c.title ? ` · ${c.title}` : ''}`;
}

const QUESTION = /^(when|which|what|who|whom|where|why|how|does|did|do|is|was|are|were|can|tell me|compare|put|order|list)\b/i;
export const isQuestion = (q: string) => QUESTION.test(q.trim()) || q.trim().endsWith('?');

/**
 * Whether the answer panel should lead: always for questions; for a described
 * moment only when the records dated it, corrected it, or ruled it out.
 */
export function showArchiveAnswer(query: string, a: ArchiveAnswer | undefined): a is ArchiveAnswer {
  if (!a) return false;
  if (isQuestion(query)) return true;
  return a.kind === 'premise' || (a.kind === 'refuse' && a.via === 'scope') || (a.kind === 'answer' && a.via === 'records');
}

/** Short memory for follow-up questions: the last few questions asked, oldest first. */
export function nextHistory(history: string[], asked: string, a: ArchiveAnswer | undefined): string[] {
  if (!a || !isQuestion(asked)) return history;
  return [...history, a.understood.resolved || asked].slice(-3);
}
