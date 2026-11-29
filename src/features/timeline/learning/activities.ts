/**
 * Lesson builder: turns an event's revealed dossier into the five-stage
 * learning sequence — Discover, Understand, Connect, Apply, Recall.
 *
 * Activities are chosen to fit what is being taught, not to fill a quiz:
 * ordering for sequences, cause-versus-consequence for causal reasoning,
 * matching for who-did-what, and a written explanation at the end. Every
 * question is built from content the reader is allowed to see (the same
 * spoiler-filtered views the screens use), and wrong answers come with an
 * explanation of the concept, not just the right option.
 */
import { eventView, historyIndex, type EventView, ROLE } from '../engine/history.ts';
import { isFactRevealed } from '../../spoilers/spoilers.ts';
import type { ReaderProgress } from '../engine/types.ts';

export type Skill = 'recall' | 'chronology' | 'causal' | 'interpretation' | 'relationship' | 'comparison';
export type Stage = 'connect' | 'apply' | 'recall';

interface Base { id: string; stage: Stage; skill: Skill; prompt: string; explain: string }
export type Activity =
  | (Base & { kind: 'choice'; options: string[]; answer: number })
  | (Base & { kind: 'order'; items: { id: string; label: string }[]; answer: string[] })
  | (Base & { kind: 'match'; left: { id: string; label: string }[]; right: { id: string; label: string }[]; pairs: Record<string, string> })
  | (Base & { kind: 'explain'; model: string; points: string[] });

export interface Lesson {
  conceptId: string;
  title: string;
  scale: 'major' | 'minor';
  discover: { intro: string[]; keyIdeas: string[]; when?: string };
  understand: { context: string[]; causes: string[]; consequences: string[] };
  connect: { links: EventView['links']; activities: Activity[] };
  apply: Activity[];
  recall: Activity[];
}

/** Deterministic shuffle (seeded), so a lesson is stable within an attempt. */
export function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function shuffle<T>(xs: T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** Places the correct option at a random index. */
function choice(correct: string, wrong: string[], rnd: () => number): { options: string[]; answer: number } {
  const options = shuffle([correct, ...wrong.slice(0, 3)], rnd);
  return { options, answer: options.indexOf(correct) };
}

const short = (s: string, n = 140) => (s.length > n ? `${s.slice(0, s.lastIndexOf(' ', n))}…` : s);

/** Build a lesson. `attempt` varies the shuffles between tries. */
export function buildLesson(id: string, progress: ReaderProgress, attempt = 0): Lesson | undefined {
  const v = eventView(id, progress);
  if (!v) return undefined;
  const rnd = seeded(`${id}:${attempt}`);
  const name = v.event.name;
  const scale = v.event.history?.scale ?? 'minor';
  const idx = historyIndex();
  // Visible events for distractors and comparisons.
  const others = idx.events.filter((e) => e.id !== id && isFactRevealed(e, progress)).map((e) => eventView(e.id, progress)!).filter(Boolean);

  const connect: Activity[] = [];
  const apply: Activity[] = [];
  const recall: Activity[] = [];

  // Connect: how is this event related to another? (explanations from other links as distractors)
  const out = v.links.filter((l) => l.type !== 'related' || l.explanation.length > 40);
  if (out.length) {
    const l = out[Math.floor(rnd() * out.length)];
    const wrong = others.flatMap((o) => o.links).filter((x) => x.explanation !== l.explanation && x.event.id !== l.event.id).map((x) => x.explanation);
    if (wrong.length >= 2) {
      connect.push({
        id: `${id}:link:${l.event.id}`, kind: 'choice', stage: 'connect', skill: 'relationship',
        prompt: `How is “${name}” connected to “${l.event.name}”?`,
        ...choice(l.explanation, shuffle([...new Set(wrong)], rnd), rnd),
        explain: `${l.label}: ${l.explanation}${l.basis !== 'canon' ? ' (This is an interpretation, not something the story states outright.)' : ''}`,
      });
    }
  }

  // Apply: cause versus consequence — the distractors are the event's own effects.
  if (v.causes.length && v.consequences.length >= 2) {
    const c = v.causes[Math.floor(rnd() * v.causes.length)];
    const effects = shuffle(v.consequences.map((x) => x.text), rnd);
    const otherCauses = shuffle(others.flatMap((o) => o.causes.map((x) => x.text)), rnd);
    apply.push({
      id: `${id}:cause`, kind: 'choice', stage: 'apply', skill: 'causal',
      prompt: `Which of these helped bring about “${name}” — rather than following from it?`,
      ...choice(c.text, [...effects.slice(0, 2), ...otherCauses.slice(0, 1)], rnd),
      explain: `${c.text} That is a ${c.kind === 'long-term' ? 'long-term' : c.kind} cause. The other options describe what came after, or belong to a different event.`,
    });
  }
  if (v.consequences.length && v.causes.length >= 1) {
    const c = v.consequences[Math.floor(rnd() * v.consequences.length)];
    const wrong = [...v.causes.map((x) => x.text), ...shuffle(others.flatMap((o) => o.consequences.map((x) => x.text)), rnd).slice(0, 2)];
    apply.push({
      id: `${id}:effect`, kind: 'choice', stage: 'apply', skill: 'causal',
      prompt: `What followed from “${name}”?`,
      ...choice(c.text, shuffle(wrong, rnd), rnd),
      explain: `${c.text}${c.basis !== 'canon' ? ' — an inference from what the story shows.' : ''}`,
    });
  }
  // Apply: sequence the event's confirmed stages.
  const stages = v.stages.filter((s) => s.order === 'confirmed');
  if (stages.length >= 3) {
    const pick = stages.slice(0, 5);
    apply.push({
      id: `${id}:stages`, kind: 'order', stage: 'apply', skill: 'chronology',
      prompt: `Put the stages of “${name}” in order.`,
      items: shuffle(pick.map((s, i) => ({ id: `s${i}`, label: s.title })), rnd),
      answer: pick.map((_, i) => `s${i}`),
      explain: pick.map((s, i) => `${i + 1}. ${s.title} — ${s.text}`).join('\n'),
    });
  }
  // Authored checks: interpretation/causal/comparison go to Apply, recall to Recall.
  for (const [i, c] of (v.event.id ? reveal(idx.eventById.get(id)?.history?.checks ?? [], progress) : []).entries()) {
    const shuffled = shuffle(c.options.map((o, j) => ({ o, j })), rnd);
    const a: Activity = {
      id: `${id}:check:${i}`, kind: 'choice', stage: c.skill === 'recall' ? 'recall' : 'apply', skill: c.skill,
      prompt: c.prompt, options: shuffled.map((x) => x.o), answer: shuffled.findIndex((x) => x.j === c.answer), explain: c.explain,
    };
    (a.stage === 'recall' ? recall : apply).push(a);
  }

  // Recall: who did what — match people to their part.
  const people = v.participants.filter((p) => p.ref.kind === 'character' && p.note.length > 10);
  if (people.length >= 3) {
    const pick = shuffle(people, rnd).slice(0, 4);
    recall.push({
      id: `${id}:roles`, kind: 'match', stage: 'recall', skill: 'relationship',
      prompt: `Match each person to their part in “${name}”.`,
      left: pick.map((p, i) => ({ id: `p${i}`, label: p.entity.name })),
      right: shuffle(pick.map((p, i) => ({ id: `r${i}`, label: short(p.note, 90) })), rnd),
      pairs: Object.fromEntries(pick.map((_, i) => [`p${i}`, `r${i}`])),
      explain: pick.map((p) => `${p.entity.name} (${ROLE[p.role]}): ${p.note}`).join('\n'),
    });
  }
  // Recall: place the event among neighbours whose order is established by evidence.
  const anchors = v.links.filter((l) => {
    const rel = idx.chronology.relation(id, l.event.id);
    return rel.basis === 'evidence' && (rel.relation === 'before' || rel.relation === 'after');
  });
  if (anchors.length >= 2) {
    const set = [{ id, name }, ...shuffle(anchors, rnd).slice(0, 3).map((l) => ({ id: l.event.id, name: l.event.name }))];
    const ordered = [...set].sort((a, b) => (idx.chronology.rank.get(a.id) ?? 0) - (idx.chronology.rank.get(b.id) ?? 0));
    // Only ask if every adjacent pair is ordered by evidence (no guessing from editorial placement).
    const firm = ordered.every((x, i) => i === 0 || idx.chronology.relation(ordered[i - 1].id, x.id).basis === 'evidence');
    if (firm) {
      recall.push({
        id: `${id}:sequence`, kind: 'order', stage: 'recall', skill: 'chronology',
        prompt: 'Put these events in the order they happened.',
        items: shuffle(set.map((x) => ({ id: x.id, label: x.name })), rnd),
        answer: ordered.map((x) => x.id),
        explain: ordered.map((x, i) => `${i + 1}. ${x.name}`).join('\n') + '\nThis order is established by the story\'s own links between these events.',
      });
    }
  }
  // Recall: a short written explanation, self-assessed against a model answer.
  if (v.significance.length) {
    recall.push({
      id: `${id}:explain`, kind: 'explain', stage: 'recall', skill: 'interpretation',
      prompt: `In two or three sentences: why does “${name}” matter to the wider story?`,
      model: v.significance.join(' '),
      points: v.keyIdeas.length ? v.keyIdeas : v.significance.slice(0, 2),
      explain: 'Compare your answer with the points above. A good answer names what changed and who it affected.',
    });
  }

  return {
    conceptId: id, title: name, scale,
    discover: { intro: v.overview.slice(0, 2), keyIdeas: v.keyIdeas, when: v.when[0] },
    understand: { context: v.context.slice(0, 2), causes: v.causes.map((c) => c.text), consequences: v.consequences.map((c) => c.text) },
    connect: { links: v.links.slice(0, 4), activities: connect },
    apply: apply.slice(0, 4),
    recall: recall.slice(0, 4),
  };
}

function reveal<T>(items: { value: T; gate?: { manga: number }; gateStatus?: string }[], progress: ReaderProgress): T[] {
  return items.filter((i) => isFactRevealed(i as never, progress)).map((i) => i.value);
}

/** Score for one activity, 0–1. `response` shape depends on the kind. */
export function scoreActivity(a: Activity, response: unknown): number {
  switch (a.kind) {
    case 'choice':
      return response === a.answer ? 1 : 0;
    case 'order': {
      const r = response as string[];
      if (!Array.isArray(r) || r.length !== a.answer.length) return 0;
      // Partial credit: share of adjacent pairs in the right relative order.
      let ok = 0;
      for (let i = 1; i < r.length; i++) if (a.answer.indexOf(r[i - 1]) < a.answer.indexOf(r[i])) ok++;
      return ok / (r.length - 1);
    }
    case 'match': {
      const r = response as Record<string, string>;
      const keys = Object.keys(a.pairs);
      return keys.filter((k) => r?.[k] === a.pairs[k]).length / keys.length;
    }
    case 'explain':
      return response === 'covered' ? 1 : response === 'partly' ? 0.5 : 0;
  }
}
