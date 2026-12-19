/** Assess one public passage. Chapter tags, embeddings, retrieval hints and
 * other passages cannot fill a role in this one. This is a conservative
 * approximation, not an inference that absent facts did not happen. */
import type { SearchDocument } from '../finder/documents.ts';
import { normalize } from '../finder/text.ts';
import type { Lexicon } from '../finder/vocabulary.ts';
import { readIntent, type ActionFrame, type Mention, type SceneIntent } from './intent.ts';
import { detailWords, type Index } from './knowledge.ts';

export type Support = 'supported' | 'unknown' | 'contradicted' | 'na';
export interface SupportMap {
  actor: Support;
  target: Support;
  action: Support;
  technique: Support;
  location: Support;
  modality: Support;
  polarity: Support;
  depiction: Support;
  time: Support;
  order: Support;
}
export interface Passage {
  text: Set<string>;
  heading: Set<string>;
  terms: Set<string>;
  explicit: Set<string>;
  reading: SceneIntent;
}

// Only exact, non-descriptive, unambiguous aliases already available when
// this passage opens. Include repeated mentions to avoid assigning a role
// to the same name in another sentence.
function mentioned(doc: SearchDocument, lex: Lexicon): Mention[] {
  const tokens = normalize(doc.text).split(' ');
  const mentions: Mention[] = [];
  for (let i = 0; i < tokens.length; i++) {
    for (let n = Math.min(5, tokens.length-i); n > 0; n--) {
      const phrase = tokens.slice(i, i+n).join(' ');
      const candidates = lex.terms.get(phrase);
      if (!candidates || phrase.length < 2) continue;
      const visible = candidates.filter(t => !t.descriptive && (!t.from || t.from <= doc.chapter)
        && (t.strength >= 2 || doc.entities.includes(t.key)));
      if (!visible.length) continue;
      const best = Math.max(...visible.map(t => t.strength));
      const keys = new Set(visible.filter(t => t.strength === best).map(t => t.key));
      if (keys.size > 1) continue;
      const key = [...keys][0];
      if (doc.masks && key.startsWith('character:') && doc.masks[key.slice(10)] > doc.chapter) continue;
      mentions.push({ key, start: i, end: i+n });
      i += n - 1;
      break;
    }
  }
  return mentions;
}

const cache = new WeakMap<Index, WeakMap<SearchDocument, Passage>>();
export function passage(doc: SearchDocument, index: Index, lex: Lexicon): Passage {
  let passages = cache.get(index);
  if (!passages) { passages = new WeakMap(); cache.set(index, passages); }
  const found = passages.get(doc);
  if (found) return found;
  const mentions = mentioned(doc, lex);
  const rec: Passage = {
    text: detailWords(doc.text, false), heading: detailWords(doc.heading, false),
    terms: new Set(doc.tokens), explicit: new Set(mentions.map(m => m.key)),
    reading: readIntent(doc.text, mentions),
  };
  passages.set(doc, rec);
  return rec;
}

const required = (need: unknown, found: boolean): Support => !need ? 'na' : found ? 'supported' : 'unknown';
const compatible = (names: string[], offered: string[]) => names.every(x => offered.includes(x));
const reciprocal = (verb?: string) => verb === 'meet' || verb === 'fight' || verb === 'marry';

function checkFrame(want: ActionFrame, have: ActionFrame | undefined) {
  const common = have?.verb === want.verb;
  const reverse = !!(common && want.actors.length && want.targets.length && compatible(want.actors, have.targets)
    && compatible(want.targets, have.actors));
  const swap = reverse && reciprocal(want.verb);
  const actor = required(want.actors.length, common && (swap || compatible(want.actors, have.actors)));
  const target = required(want.targets.length, common && (swap || compatible(want.targets, have.targets)));
  const rolesFit = actor !== 'unknown' && target !== 'unknown' && !!common;
  const mode = have?.mode ?? 'actual';
  const polarity: Support = !rolesFit ? 'unknown' : want.negative === have?.negative ? 'supported' : 'contradicted';
  const modality: Support = !rolesFit ? 'unknown'
    : want.mode === mode || (want.mode === 'attempt' && (mode === 'failure' || mode === 'prevented')) ? 'supported'
    : want.mode === 'actual' && (mode === 'failure' || mode === 'prevented') ? 'contradicted' : 'unknown';
  return { actor, target, action: reverse && !swap ? 'contradicted' as const : required(true, !!common),
    modality, polarity };
}

const weights = { supported: 1, unknown: 0, contradicted: -2, na: 0 };
export function agreement(map: SupportMap) {
  const values = Object.values(map) as Support[];
  return values.reduce((n, k) => n + weights[k], 0) / Math.max(1, values.filter(s => s !== 'na').length);
}

export function checkPassage(request: SceneIntent, doc: SearchDocument, facts: Passage): SupportMap {
  const reading = facts.reading;
  const want = request.main;
  const common = reading.actions.filter(a => a.verb === want?.verb);
  const all: (ActionFrame | undefined)[] = common.length ? common : [undefined];
  const claim = (have?: ActionFrame): SupportMap => {
    const phase = doc.role === 'referenced' ? 'report'
      : have?.depiction && have.depiction !== 'scene' ? have.depiction
      : doc.eventType === 'flashback' ? 'memory' : 'scene';
    const explicitReport = request.depiction !== 'scene';
    const depiction: Support = explicitReport
      ? required(true, phase === request.depiction || reading.depiction === request.depiction)
      : phase === 'scene' ? 'supported' : phase === 'report' || phase === 'forecast' ? 'contradicted' : 'unknown';
    const link = request.anchor;
    const time = required(link, !!link?.action && link.relation === reading.anchor?.relation
      && link.action.verb === reading.anchor.action?.verb && !!have && reading.main === have
      && compatible(link.action.actors, reading.anchor.action.actors));
    return {
      ...(want ? checkFrame(want, have) : {
        actor: 'na', target: 'na', action: 'na', polarity: request.negative ? 'unknown' : 'na', modality: 'na',
      }),
      technique: required(request.technique, facts.explicit.has(request.technique ?? '')),
      location: required(request.place, facts.explicit.has(request.place ?? '')),
      time, order: required(request.order, !!have && reading.order === request.order && reading.main === have),
      depiction,
    };
  };
  // No splicing actor evidence from one clause onto a verb in another.
  const checks = all.map(claim);
  const best = checks.reduce((best, c) => agreement(c) > agreement(best) ? c : best);
  // A death record can refer back to its sole named subject by pronoun.
  // This cannot supply a killer, an instrument or a second participant.
  if (want?.verb === 'die' && want.actors.length === 1 && !want.targets.length && !want.negative
    && want.mode === 'actual' && doc.eventType === 'death' && doc.role !== 'referenced'
    && doc.subject === want.actors[0] && facts.explicit.has(doc.subject)
    && /\b(?:dies|died|dying|dead|last breath)\b/i.test(doc.text)
    && !/\b(?:nearly|almost|never|not|claims?|seemingly|apparently|might|would)\b/i.test(doc.text)) {
    return { ...best, actor:'supported', action:'supported', modality:'supported', polarity:'supported' };
  }
  return best;
}

