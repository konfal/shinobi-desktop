import type { ReaderProgress } from '../../../database/types.ts';
import { askChapter, classifyQuestion, type AnswerPart } from '../ask.ts';
import type { Story } from './story.ts';

export interface Passage extends AnswerPart {
  moment?: string;
}
export interface Prompt {
  question: string;
  passages: Passage[];
  note?: string;
}
function part(n: number, text: string, basis: Passage['basis'] = 'canon', moment?: string): Passage {
  return { chapter: n, from: 'this', text, basis, moment };
}
const normalize = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Derive prompts from visible records only. Chronology makes no causal claims. */
export function prompts(s: Story): Prompt[] {
  const { moments, ch, keys } = s;
  const n = ch.number;
  const result: Prompt[] = [];
  const turn =
    keys.find((m) => m.e.consequence) ?? keys[0] ?? moments.find((m) => m.e.importance === 'major') ?? moments[0];
  if (turn) {
    const { e, number } = turn;
    const before = moments[number - 2]?.e;
    const after = moments[number]?.e;
    if (e.consequence)
      result.push({
        question: 'What changes as a result of “' + e.title + '”?',
        passages: [part(n, e.consequence, 'canon', e.id)],
      });
    else if (before)
      result.push({
        question: 'What happens just before “' + e.title + '”?',
        passages: [part(n, before.description, 'canon', before.id)],
      });
    else if (after)
      result.push({
        question: 'What follows “' + e.title + '”?',
        passages: [part(n, after.description, 'canon', after.id)],
      });
  }
  const ability = s.techniques.find((t) => t.detail && t.moments.length);
  if (ability)
    result.push({
      question: 'How does ' + ability.name + ' work?',
      passages: [part(n, ability.detail!, 'linked-record', ability.moments[0].id)],
    });
  const related = s.related.find((r) => r.chapter < n);
  if (related)
    result.push({
      question: 'How does this connect to chapter ' + related.chapter + '?',
      passages: [{ chapter: related.chapter, from: 'other', text: related.note, basis: 'canon' }],
    });
  if (ch.content) {
    const sig = ch.content.significance;
    const passages = [part(n, sig.canon)];
    if (sig.interpretation) passages.push(part(n, sig.interpretation, 'interpretation'));
    result.push({ question: 'Why does this chapter matter in ' + ch.arcTitle + '?', passages });
  }
  const source = s.connections[0];
  if (source)
    result.push({
      question: 'What does the ' + source.name + ' record cite here?',
      passages: source.references.map((r) => part(n, r.text, 'linked-record')),
    });
  return result.slice(0, 4);
}

export function answer(s: Story, question: string, progress: ReaderProgress): Prompt {
  const n = s.ch.number;
  const text = normalize(question);
  const preset = prompts(s).find((x) => normalize(x.question) === text);
  if (preset) return preset;
  const unsupported = {
    question,
    passages: [],
    note: 'I couldn’t find that in the visible chapter records. Try a moment title or one of the suggested questions.',
  };
  const intent = classifyQuestion(question);
  const topic = text
    .split(' ')
    .filter(
      (w) =>
        w.length > 2 &&
        !/^(?:and|the|who|why|what|when|was|were|how|which|about|that|does|this|did|can|you|explain|his|her|from|happened|happens|during|chapter|matter|with|for|there|tell|have|has|into|use|used|work|using|please|here|happen)$/.test(
          w,
        ),
    );
  const match = (str: string) => {
    const words = new Set(normalize(str).split(' '));
    return topic.length && topic.every((w) => words.has(w));
  };
  // A chapter-level question should never resolve to a passage just because
  // a word such as 'before' also happens to be in its description.
  const broad = topic.every((w) =>
    /^(?:important|significant|significance|point|before|previous|earlier|prior|after|changed|changes|change|consequence|next|then|involved|appear|appears|characters|end|ending|ends|conclude|last|other|chapters|storyline|develop|continue|related|arc|overview|recap|summary|summarize|immediately|story|events|one|leads|led|result|main|are|just|afterwards|finish|leading|lead)$/.test(
      w,
    ),
  );
  if (topic.length && !broad) {
    const jutsu = s.techniques.find((t) => t.detail && match(t.name));
    if (jutsu && /\b(how|work|explain|technique)\b/.test(text))
      return {
        question,
        passages: [part(n, jutsu.detail!, 'linked-record', jutsu.moments[0]?.id)],
      };
    const moments = s.moments.filter((m) => match([m.e.title, m.e.description, m.e.consequence].join(' ')));
    if (moments.length)
      return {
        question,
        note: 'These passages mention your topic. The chapter may leave part of your question open.',
        passages: moments.map(({ e }) =>
          part(n, [e.description, e.consequence].filter(Boolean).join(' '), 'canon', e.id),
        ),
      };
  }
  // Restrict broad intents to chapter-level requests. A keyword such as “why”
  // alone cannot establish that the record answers an arbitrary specific question.
  if (!s.ch.content || intent === 'unknown' || !broad) return unsupported;
  const response = askChapter(n, question, progress);
  return { question, passages: response.parts, note: response.unanswerable };
}
