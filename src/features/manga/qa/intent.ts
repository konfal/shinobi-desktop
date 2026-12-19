import type { EntityMatch } from '../finder/vocabulary.ts';
import { modality, predicate, type Modality, type Predicate } from './predicates.ts';

export type Mention = Pick<EntityMatch, 'key' | 'start' | 'end'>;
export type Depiction = 'scene' | 'report' | 'memory' | 'consequence' | 'forecast';
type Temporal = 'before' | 'after' | 'during' | 'while' | 'when' | 'until';

export interface ActionFrame {
  at: number;
  verb: Predicate;
  actors: string[];
  targets: string[];
  passive: boolean;
  mode: Modality;
  negative: boolean;
  depiction: Depiction;
}
export interface SceneIntent {
  main?: ActionFrame;
  actions: ActionFrame[];
  technique?: string;
  place?: string;
  relationship?: string;
  object?: string;
  anchor?: { relation: Temporal; action?: ActionFrame; phrase: string };
  order?: 'first' | 'last' | 'next' | 'previous';
  boundary?: 'start' | 'end' | 'span';
  depiction: Depiction;
  negative: boolean;
}

const timeWords = new Set(['after', 'before', 'during', 'while', 'when', 'until']);
const roles = new Set('father dad mother mom brother sister parents son daughter student teacher mentor teammate master wife husband friend'.split(' '));
const negation = new Set('never not without cannot neither nor t'.split(' '));
const noSubject = new Set('he she they it who someone'.split(' '));
const aux = new Set('is are was were being be been gets get got'.split(' '));
const report = new Set('tell tells told report reports reported news hears heard learns learned informed announces announced explains explained'.split(' '));
const memory = new Set('remember remembers remembered recall recalls recalled memory flashback recounts'.split(' '));
const consequence = new Set('aftermath consequence funeral mourns grieves grave'.split(' '));
const forecast = new Set('foresees predicts prediction prophecy'.split(' '));
const derived = (w: string): Depiction =>
  memory.has(w) ? 'memory' : report.has(w) ? 'report' : consequence.has(w) ? 'consequence' : forecast.has(w) ? 'forecast' : 'scene';
const isPerson = (m: Mention) => m.key.startsWith('character:') || m.key.startsWith('mask:');

/** Use the same word positions as the entity lexicon. Keep punctuation for
 * scope and keep vowel pairs intact here ("four", "out", "could"). */
export function tokenizeClause(text: string) {
  const words: string[] = [];
  const stops = new Set<number>();
  const commas = new Set<number>();
  for (const [part] of text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').matchAll(/[\p{L}\p{N}]+|[.?!;,:—]/gu)) {
    if (part === ',' || part === '—') commas.add(words.length);
    else if (/^[.?!;:]$/.test(part)) stops.add(words.length);
    else words.push(part);
  }
  return { words, stops, commas };
}

function status(words: string[], start: number, at: number) {
  let mode: Modality = 'actual';
  let negative = false;
  let depiction: Depiction = 'scene';
  for (let i = start; i < at; i++) {
    const w = words[i];
    if (negation.has(w) && words[i + 1] !== 'only') negative = true;
    const candidate = modality(w);
    if (candidate && mode === 'actual') mode = candidate;
    if (derived(w) !== 'scene') depiction = derived(w);
    if (w === 'to' && (words[i-1] === 'has' || words[i-1] === 'have' || words[i-1] === 'had' || words[i-1] === 'going')) mode = 'hypothetical';
  }
  return { mode, negative, depiction };
}

/** A conservative clause parser. Missing participants stay empty. In particular
 * being tagged elsewhere in the chapter never assigns someone to a role. */
export function readIntent(text: string, entities: Mention[] = []): SceneIntent {
  const { words, stops, commas } = tokenizeClause(text);
  const people = entities.filter(isPerson).sort((a, b) => a.start - b.start);
  const named = new Set<number>();
  for (const m of entities) for (let i = m.start; i < m.end; i++) named.add(i);
  const actions: ActionFrame[] = [];
  const boundary = (i: number) => stops.has(i) || timeWords.has(words[i]) || words[i] === 'but' || words[i] === 'then';
  const time = words.findIndex((w, i) => timeWords.has(w) && (i > 0 || w !== 'when'));
  const verbs: number[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const v = predicate(w);
    if (!v || named.has(i)) continue;
    // Keep an entity, technique or noun from taking a verb's argument slots.
    if (['his', 'her', 'their', 'my', 's', 'a', 'an', 'the'].includes(words[i-1]) && w !== 'death') continue;
    if (w === 'death' && ['seal', 'god', 'gate', 'forest', 'match', 'reaper'].includes(words[i+1])) continue;
    if (w === 'master' && !['to', 'will', 'can', 'must', 'does'].includes(words[i-1])) continue;
    if (w === 'hand' || w === 'hands' && words[i + 1] !== 'over') continue;
    verbs.push(i);
  }
  for (const [n, at] of verbs.entries()) {
    const verb = predicate(words[at])!;
    let start = at;
    while (start && !boundary(start)) start--;
    let end = at + 1;
    while (end < words.length && !boundary(end)) end++;
    const prev = verbs[n-1] ?? -1;
    const next = verbs[n+1] ?? words.length;
    const right = Math.min(end, next);
    const before = people.filter(m => m.start >= start && m.start > prev && m.end <= at);
    const after = people.filter(m => m.start > at && m.end <= right);
    const by = words.indexOf('by', at + 1);
    const passive = (by > at && by < right && words[by-1] !== 'step')
      || (words.slice(Math.max(start, at-3), at).some(w => aux.has(w))
        && /(?:ed|en|slain|taught|met|struck|hit|given|caught|told|lost|brought|fought)$/.test(words[at]));
    const subject = before.at(-1);
    let actors: string[] = [];
    let targets: string[] = [];
    if (subject && !words.slice(subject.end, at).some(w => noSubject.has(w))) {
      actors = [subject.key];
      // Alice and Bob fight Carol. Do not treat "A near B" as co-agents.
      const partner = before.at(-2);
      if (partner && words.slice(partner.end, subject.start).includes('and')) actors.unshift(partner.key);
    } else if (prev >= start && !before.length && words.slice(prev + 1, at).includes('and')
      && !words.slice(prev + 1, at).some(w => noSubject.has(w)) && !actions[n-1]?.passive) {
      actors = actions[n-1].actors;
    }
    const recipient = passive ? after.find(m => by > 0 && m.start > by) : after[0];
    if (recipient && !words.slice(at + 1, recipient.start).some(w => noSubject.has(w))) targets = [recipient.key];
    if (passive) [actors, targets] = [targets, actors];
    const flags = status(words, start, at);
    if (verb === 'die' && words[at] === 'dying' && !aux.has(words[at-1])) flags.mode = 'hypothetical';
    if (verb === 'kill' && ['to', 'for'].includes(words[at - 1]) && flags.mode === 'actual') flags.mode = 'intention';
    actions.push({ at, verb, actors, targets, passive, ...flags });
  }
  const leading = time >= 0 && !actions.some(a => a.at < time);
  let split = time + 1;
  if (leading) {
    const comma = [...commas].find(i => i > time);
    split = comma ?? actions[1]?.at ?? words.length;
  }
  const context = (a: ActionFrame) => time >= 0 && (leading ? a.at < split : a.at > time);
  const main = actions.find(a => !context(a)) ?? actions[0];
  const anchor = time < 0 ? undefined : {
    relation: words[time] as Temporal, action: actions.find(context),
    phrase: words.slice(time + 1, leading ? split : undefined).join(' '),
  };
  const order = words.find((w, i) => !named.has(i) && ['first', 'last', 'next', 'previous'].includes(w)
    && !['hokage', 'kazekage', 'raikage', 'mizukage', 'tsuchikage', 'gate', 'war'].includes(words[i+1])) as SceneIntent['order'];
  const boundaryWord = words.find(w => /^(?:start|begin|end|conclude|span|throughout|chapters)s?$/.test(w));
  const object = main && words.slice(main.at + 1, anchor && !leading ? time : undefined)
    .find((w, j) => w.length >= 4 && !named.has(main.at + 1 + j) && !predicate(w) && !/^(?:with|from|into|that|them|their|himself|herself|then|while|against|after|when|before|during|first|last)$/.test(w));
  const depiction = words.map(derived).find(p => p !== 'scene') ?? 'scene';
  return { main, actions, anchor, order, object,
    technique: entities.find(m => m.key.startsWith('jutsu:'))?.key,
    place: entities.find(m => m.key.startsWith('place:'))?.key,
    relationship: words.find(w => roles.has(w)),
    boundary: !boundaryWord ? undefined : /^(start|begin)/.test(boundaryWord) ? 'start' : /^(end|conclude)/.test(boundaryWord) ? 'end' : 'span',
    negative: main?.negative ?? words.some(w => negation.has(w)), depiction };
}

/** Date an outcome only when it is the user's requested event. */
export function requestsOutcome(intent: SceneIntent) {
  const main = intent.main;
  return !!main && (main.verb === 'kill' || main.verb === 'die') && !main.negative && main.mode === 'actual'
    && main.depiction === 'scene' && (!intent.anchor || intent.anchor.action !== main);
}

