import type { ReaderProgress } from '../../../database/types.ts';
import { isChapterRevealed } from '../../../database/manga/visibility.ts';
import type { SearchDocument } from '../finder/documents.ts';
import { preliminaryChapters, type MatchItem } from '../finder/finder.ts';
import { semanticChapters, documentVector, encode, loadSemanticTable } from '../finder/localSemantic.ts';
import type { SearchTrace } from '../finder/trace.ts';
import { readIntent, type SceneIntent } from './intent.ts';
import { detailWords, readerIndex, relatedWords, type Index, type QaContext } from './knowledge.ts';
import type { MomentResult } from './moments.ts';
import { agreement, checkPassage, passage, type SupportMap } from './support.ts';
import { outOfCanon } from './scope.ts';
import { card } from './private.ts';
import { scenePilot } from './scenePilot.generated.ts';
import { predicate } from './predicates.ts';

export interface Shortlist { focus: number[]; scenes: number[] }
interface Review {
  doc: SearchDocument;
  support: SupportMap;
  value: number;
  score: number;
  features: number[];
}
function union(seed: number[], routes: (readonly number[])[], limit: number) {
  const sums = new Map<number, number>();
  for (const [j, ns] of routes.entries()) {
    for (const [i,n] of ns.entries()) sums.set(n, (sums.get(n) ?? 0) + (j === 3 ? 0.7 : 1) / (4 + i));
  }
  const ranked = [...sums].sort((a,b) => b[1] - a[1]).map(([n]) => n);
  return [...new Set([...seed, ...ranked])].slice(0, limit);
}

const countCache = new WeakMap<Index, Map<string, number>>();
function frequency(index: Index) {
  const cached = countCache.get(index);
  if (cached) return cached;
  const counts = new Map<string, number>();
  for (const rec of index.events) for (const t of new Set(rec.doc.tokens)) counts.set(t, 1 + (counts.get(t) ?? 0));
  countCache.set(index, counts);
  return counts;
}
function similarity(a: Float32Array, b: Float32Array) {
  let total = 0;
  for (let i = 0; i < a.length; i++) total += a[i] * b[i];
  return total;
}
const frac = (x: number, y: number) => y ? x / y : 0;
const rank = (ns: readonly number[], chapter: number) => {
  const i = ns.indexOf(chapter);
  return i < 0 ? 0 : 1 / (1 + i * 0.65);
};

export async function reviewScenes(r: MomentResult, ctx: QaContext, progress: ReaderProgress, shortlist: Shortlist,
  trace?: SearchTrace, signal?: AbortSignal): Promise<MomentResult> {
  const start = trace ? Date.now() : 0;
  const q = r.query;
  if (r.mode === 'jump' || !q.trim() || outOfCanon(q) || signal?.aborted) return r;
  const u = r.understood;
  const idx = readerIndex(ctx, progress);
  const reading = readIntent(q, u.entities);
  const clues = [...detailWords(q, false)];
  const counts = frequency(idx);
  const terms = clues.map(w => ({ w, alts: relatedWords(w),
    weight: counts.has(w) ? Math.min(7, 1 + Math.log(idx.events.length / counts.get(w)!)) : 3 }));
  const total = terms.reduce((sum,t) => sum + t.weight, 0);
  const named = u.entities.map(e => e.key);
  const seed = [...new Set([r.best, ...r.groups.flatMap(g => g.items), ...r.candidates].flatMap(m => m ? [m.chapter] : []))];
  const base = preliminaryChapters(u);
  const table = await loadSemanticTable();
  const vector = table && encode(table, q);
  const semantic = (await semanticChapters(q, progress, ctx.evidence, 50))?.map(s => s.chapter) ?? [];
  if (signal?.aborted) return r;
  const routes = [base, shortlist.focus, shortlist.scenes, semantic];
  const chapters = union(seed, routes, 50).filter(n => isChapterRevealed(n, progress)
    && (!u.period || n >= u.period.from && n <= u.period.to));
  const rows: Review[] = [];
  const events: Review[] = [];
  for (const n of chapters) {
    if (!trace && rows.length === 12) break;
    const priors = [seed, ...routes].map(route => rank(route, n));
    const recs = idx.byChapter.get(n) ?? [];
    const summary = idx.summaries.get(n);
    const docs = recs.map(e => e.doc);
    if (summary) docs.push(summary);
    let best: Review | undefined;
    for (const doc of docs) {
      if (doc.entities.some(k => k.startsWith('mask:'))) continue;
      const p = passage(doc, idx, ctx.lexicon);
      const support = checkPassage(reading, doc, p);
      let direct = 0, related = 0, full = 0, hits = 0, heading = 0;
      for (const { w, alts, weight } of terms) {
        if (p.text.has(w)) { direct += weight; hits++; }
        if (p.heading.has(w)) heading += weight;
        if (p.text.has(w) || p.heading.has(w) || p.terms.has(w)) full += weight;
        if (p.text.has(w) || alts.some(x => p.text.has(x))) related += weight;
      }
      const similarityScore = table && vector ? similarity(vector, documentVector(table, doc)) : 0;
      const names = frac(named.filter(k => p.explicit.has(k)).length, named.length);
      const cover = frac(direct, total);
      const alignment = agreement(support);
      const publicScore = 0.24 * cover + 0.13 * frac(related, total) + 0.07 * frac(full, total) + 0.04 * frac(heading, total)
        + 0.34 * similarityScore + 0.08 * names + 0.1 * (reading.main ? alignment : 0)
        - (support.action === 'contradicted' || support.depiction === 'contradicted' ? 0.25 : 0);
      const score = publicScore + priors[0] * 0.10 + priors[1] * 0.036 + priors[2] * 0.051 + priors[3] * 0.025;
      const features = [...priors, cover, frac(related, total), frac(full, total), frac(heading,total), hits, names,
        similarityScore, alignment, publicScore, +!!reading.main, +!!named.length, +!!doc.eventId, terms.length,
        +(r.best?.chapter === n && (r.confidence === 'high' || r.confidence === 'good')),
        +(r.best?.chapter === n && r.archive?.via === 'records')];
      const current = { doc, support, features, value: publicScore, score };
      if (doc.eventId) events.push(current);
      if (!best || best.value < publicScore) best = current;
    }
    if (best) rows.push(best);
  }
  trace?.({ stage: 'pool', ms: Date.now() - start, rows: rows.map(x => ({
    chapter: x.doc.chapter, id: x.doc.eventId, source: x.doc.kind, support: x.support,
    features: x.features.map(v => Math.round(v*10000)/10000), score: x.score,
  })) });
  const decisions = rows.slice(0, 12);
  const keep = new Set(decisions.map(x => x.doc.chapter));
  const result = decide(r, reading, decisions, events.filter(e => keep.has(e.doc.chapter)), progress.mode === 'full');
  trace?.({ stage: 'verification', reason: result.verification?.state, details: result.verification,
    rows: result.best ? [{ chapter: result.best.chapter, id: result.best.eventId }] : [] });
  return result;
}


export interface ReviewDecision {
  state: 'supported' | 'partial' | 'conflict' | 'uncertain';
  eventId?: string;
  evidence: SupportMap;
}

const keyActions = new Set(['kill','finish','capture','rescue','defend','heal','revive','reanimate','defeat','attack','fight',
  'hit','stab','teach','give','transfer','summon','carry','marry','encourage','meet','seal','use','destroy','free']);
const pilot = new Map(scenePilot.map(([id,a,v,b,phase,hints]) =>
  [id,{ actor: a.split(','), verb: v, target: b.split(','), phase, clues: detailWords([v,hints].join(' '),false) }]));
const partialNote = 'This chapter matches some clues. The passage does not confirm the whole description.';
const nearNote = 'This scene is related. I could not confirm the requested action and participants together.';

function decide(r: MomentResult, reading: SceneIntent, rows: Review[], events: Review[], full: boolean): MomentResult {
  const u = r.understood;
  const old = r.best;
  const a = r.archive;
  const oldRow = events.find(x => x.doc.eventId === old?.eventId) ?? rows.find(x => x.doc.chapter === old?.chapter);
  const words = detailWords(r.query, false);
  const verb = reading.main?.verb;
  const participants = u.entities.filter(e => e.key.startsWith('character:'));
  const roles = reading.main;
  const directed = !!(verb && keyActions.has(verb) && roles?.actors.length && (roles.targets.length || reading.technique));
  const sensitive = directed || !!(verb && ['kill','die','capture','summon','marry','revive','reanimate','defeat','finish','heal','read'].includes(verb))
    || (verb === 'find' && participants.length > 1);
  const question = /^(?:who|why|how|what|whose|which character|did|does|is|was)\b/i.test(r.query);
  const scope = a?.via === 'scope' && a.kind === 'refuse';
  const baseOnly = !!(u.wantsFirst || u.wantsLast || u.wantsAll || u.excluded.length || u.excludedWords.length ||
    reading.negative || question || a?.kind === 'clarify' || a?.kind === 'premise');
  const revival = /\b(?:reviv\w*|resurrect\w*|rebirth|brings? back|brought back|back to life)\b/i.test(r.query);
  const uncertainAction = roles && roles.mode !== 'actual';
  const eligible = !baseOnly && (!scope || (!!u.unknownNames.length && u.unknownNames.length <= 1));
  let winner: Review | undefined;
  let merit = -Infinity;
  let pilotMatch = false;
  if (eligible && words.size >= 2 && participants.length) {
    for (const x of events) {
      const s = x.support;
      if (s.action === 'contradicted' || s.polarity === 'contradicted' || s.depiction === 'contradicted') continue;
      const exact = directed && s.actor === 'supported' && s.action === 'supported' && s.target !== 'unknown'
        && s.modality === 'supported' && s.polarity === 'supported' && s.technique !== 'unknown';
      const rec = full ? pilot.get(x.doc.eventId!) : undefined;
      let hinted = false;
      if (rec && roles && roles.actors.length && roles.actors.every(k => rec.actor.includes(k.slice(10)))) {
        const action = rec.verb === verb || predicate(rec.verb) === verb || (revival && rec.verb === 'revive');
        const target = roles.targets.every(k => rec.target.includes(k.slice(10)));
        const clues = [...rec.clues].filter(w => words.has(w)).length;
        const plausible = rec.phase === 'report' ? reading.depiction === 'report'
          : ['prevented','failure','intention','attempt','threat'].includes(rec.phase) ? !!uncertainAction || rec.verb === 'attack'
          : !uncertainAction || rec.phase === 'consequence';
        hinted = action && plausible && (target && (roles.targets.length > 0 || clues >= 2) || revival && rec.verb === 'revive')
          && !/\b(?:commits?|vows?|swears?|prepares?|promises?) to\b/i.test(r.query);
      }
      const revivalMatch = revival && x.doc.eventType === 'revival' && x.doc.entities.includes(participants[0].key)
        && x.features[9] >= 2 && x.features[5] >= 0.32;
      if (!hinted && !exact && !revivalMatch) continue;
      if (old && old.chapter !== x.doc.chapter && (x.features[10] < 1 && !hinted
        || /\breanimat\w*\b/i.test(r.query) && !/\breanimat\w*\b/i.test(x.doc.text))) continue;
      if (!old && (!revivalMatch && !hinted || x.features[1] < .6)) continue;
      const strength = x.score + (hinted ? .15 : 0) + (exact ? .08 : 0) + (revivalMatch ? .1 : 0);
      if (strength > merit) { merit = strength; winner = x; pilotMatch = hinted; }
    }
  }
  const confident = r.confidence === 'high' || r.confidence === 'good';
  if (!winner && eligible && old && oldRow && !sensitive && !uncertainAction && !confident && !u.unknownNames.length
    && a?.via !== 'records' && !r.clarification) {
    const other = rows.slice().sort((x,y) => y.score-x.score)[0];
    const current = rows.find(x => x.doc.chapter === old.chapter);
    if (other && current && other.doc.chapter !== old.chapter && other.features[9] >= 3 && other.features[5] >= .7
      && other.features[10] === 1 && other.score > current.score + .1 && other.support.depiction !== 'contradicted'
      && other.support.time !== 'unknown' && other.support.action !== 'unknown') winner = other;
  }
  const better = winner && (!old || winner.doc.chapter === old.chapter || !oldRow || pilotMatch
    || winner.score >= oldRow.score - (oldRow.support.action === 'supported' ? .01 : .08));
  const replace = better && winner && (winner.doc.chapter !== old?.chapter || winner.doc.eventId !== old?.eventId);
  const selected = replace ? winner : oldRow;
  if (!selected || (!old && !replace)) return r;
  const doc = selected.doc;
  const s = selected.support;
  const conflict = Object.values(s).includes('contradicted');
  const missing = Object.values(s).includes('unknown');
  const unsupported = sensitive && (missing || conflict || participants.length > 1 && !roles?.targets.length
    && verb !== 'die' && !question);
  const passageGap = (selected.features[5] < .34 && words.size >= 4
    || selected.features[5] < .48 && words.size >= 7)
    && (selected.features[6] < .53 || selected.features[10] < 1);
  const weak = conflict || unsupported || passageGap || reading.negative || uncertainAction || !!u.unknownNames.length;
  const grounded = !weak && !missing && selected.features[5] >= .66 &&
    (!participants.length || selected.features[10] === 1) && !!doc.eventId;
  const verification: ReviewDecision = {
    state: conflict ? 'conflict' : grounded ? 'supported' : weak ? 'partial' : 'uncertain',
    eventId: doc.eventId, evidence: s,
  };
  if (!replace && !weak) return { ...r, verification };
  if (!replace && !confident && !sensitive && !conflict && !uncertainAction && !reading.negative) return { ...r, verification };
  const base = replace ? card(doc.chapter) : old;
  if (!base) return r;
  const why = uncertainAction ? 'This may show the attempt or intention. The outcome needs separate evidence.'
    : conflict || unsupported && directed ? nearNote : grounded ? 'The action and participants match this passage.' : partialNote;
  const best: MatchItem = replace ? { ...base, why, matchedText: doc.text, matchedHeading: doc.heading,
    eventId: doc.eventId, matchedKind: doc.kind, score: selected.score } : { ...base, why };
  const others = [old, ...r.groups.flatMap(g => g.items), ...r.candidates].filter((x): x is MatchItem => !!x && x.chapter !== doc.chapter);
  const archive = replace || weak && !question && a?.kind !== 'clarify' ? undefined : a;
  return { ...r, best, verification, archive,
    confidence: confident && !weak && old?.chapter === doc.chapter ? r.confidence : r.confidence === 'ambiguous' && !replace ? 'ambiguous' : 'possible',
    actionStatus: uncertainAction ? 'attempt' : unsupported && directed || conflict ? 'unconfirmed' : undefined,
    ...(replace ? { groups: others.length ? [{kind:'related', label:'Related moments',items:others}] : [],
      candidates: [], clarification: undefined, notices: [] } : {}),
  };
}

