/** Local evidence competition. Only chapter numbers and public cards cross into presentation. */
import { isChapterRevealed, isPointRevealed } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';
import type { MatchItem } from '../finder/finder.ts';
import { encode, loadSemanticTable } from '../finder/localSemantic.ts';
import { tokens } from '../finder/text.ts';
import { readerIndex, relatedDetail, type QaContext } from './knowledge.ts';
import type { MomentResult } from './moments.ts';
import { card } from './private.ts';
import { incidentalDetailReason, unanswerableKind } from './scope.ts';
import { sceneFacts } from './private.generated.ts';
import { sourceFacts } from './source.generated.ts';

type Fact = (typeof sceneFacts)[number];
const SOURCE_REACH = 3, SOURCE_PRIOR = 0.6, SOURCE_EXACT = 4, SOURCE_COVER = 0.75, SOURCE_SIMILAR = 0.6;
const vectors = new WeakMap<Fact, Float32Array>();
const terms = new WeakMap<Fact, Set<string>>();
const ignored = new Set(['ought', 'somehow', 'start', 'happen', 'way', 'already', 'someone', 'somebody', 'does', 'ever', 'really', 'suddenly', 'actually', 'finally', 'end', 'get', 'go']);
const vocabulary = new Map<string,string>();
// General English variants share one vote. Never expand names or infer outcomes here.
for (const family of [
  'bathroom restroom toilet lavatory', 'meal lunch food', 'pupil student learner',
  'teacher instructor tutor', 'copy clone duplicate', 'tie tied bind bound restrain',
  'trip journey', 'opponent rival adversary', 'book novel', 'ambush surprise',
  'arrive arrival reach', 'shore ashore landing', 'pretend feign fake stage staged',
  'impostor impersonate disguise', 'untie escape free', 'teammate squadmate',
  'exam test examination', 'capture catch caught', 'leave left depart', 'run ran flee fled',
]) {
  const keys = tokens(family).filter(w => !w.startsWith('~'));
  for (const k of keys) vocabulary.set(k, keys[0]);
}
function words(text: string) {
  return new Set(tokens(text.replace(/['’]s\b/g, '')).filter(w => !w.startsWith('~') && w.length > 1 && !ignored.has(w))
    .map(w => vocabulary.get(w) ?? w));
}

function cosine(a: Float32Array, b: Float32Array) {
  let total = 0;
  for (let i = 0; i < a.length; i++) total += a[i] * b[i];
  return total;
}

interface Candidate {
  chapter: number;
  score: number;
  similarity: number;
  coverage: number;
  exact: number;
  facts: Fact[];
}
interface Evidence {
  query: Set<string>;
  candidates: Candidate[];
  weights: Map<string, number>;
}

function overlap(query: Set<string>, pool: Set<string>, weights: Map<string, number>) {
  let sum = 0, matched = 0, exact = 0;
  const unused = new Set([...pool].filter(t => !query.has(t)));
  for (const w of query) {
    const weight = weights.get(w) ?? 1;
    sum += weight;
    if (pool.has(w)) {
      exact++;
      matched += weight;
    } else {
      for (const alternative of unused) {
        if (!relatedDetail(w, alternative)) continue;
        matched += 0.5 * weight;
        unused.delete(alternative);
        break;
      }
    }
  }
  return { exact, coverage: matched / Math.max(1, sum) };
}

function termsOf(f: Fact) {
  let set = terms.get(f);
  if (!set) {
    set = words([f.text, f.terms, f.action].join(' '));
    terms.set(f, set);
  }
  return set;
}
function poolOf(facts: Fact[]) {
  const pool = new Set<string>();
  for (const f of facts) for (const w of termsOf(f)) pool.add(w);
  return pool;
}
interface Scene { facts: Fact[]; pool: Set<string> }
let built: { scenes: Scene[]; postings: Map<string, number[]> } | undefined;
/**
 * Scenes keyed by chapter, scene and mode, in first-fact order, with word → scene postings. Built once.
 * Reviewed scene facts come first; each Narutopedia source sentence is a scene of its own. Source
 * wording is search data only: results carry public chapter cards, never this text.
 */
function sceneIndex() {
  if (built) return built;
  const byKey = new Map<string, Fact[]>();
  const source: Fact[] = sourceFacts.map(([chapter, gate, text], i) =>
    ({ chapter, gate, scene: `source-${i}`, mode: 'present', actors: [], targets: [], action: '', text, terms: '' }));
  for (const f of [...sceneFacts, ...source]) {
    const key = [f.chapter, f.scene, f.mode].join('/');
    const group = byKey.get(key);
    if (group) group.push(f);
    else byKey.set(key, [f]);
  }
  const scenes = [...byKey.values()].map(facts => ({ facts, pool: poolOf(facts) }));
  const postings = new Map<string, number[]>();
  scenes.forEach((s, i) => { for (const w of s.pool) (postings.get(w) ?? postings.set(w, []).get(w)!).push(i); });
  return built = { scenes, postings };
}

export async function collectSceneEvidence(text: string, progress: ReaderProgress, signal?: AbortSignal): Promise<Evidence | undefined> {
  const query = words(text);
  if (query.size < 2 || query.size > 32 || signal?.aborted) return;
  const past = /\b(flashback|memory|remembers?|recalls?)\b/i.test(text);
  const { scenes: all, postings } = sceneIndex();
  // Neither hidden names nor even the frequency of a hidden term can influence the score:
  // a scene's pool holds only the facts this reader may see.
  const shown = new Map<number, boolean>();
  const visible = (f: Fact) => {
    if (past !== (f.mode !== 'present')) return false;
    let ok = shown.get(f.chapter);
    if (ok === undefined) shown.set(f.chapter, ok = isChapterRevealed(f.chapter, progress));
    return ok && (f.gate === f.chapter || isPointRevealed(f.gate, progress));
  };
  const active: (Scene | undefined)[] = all.map(s => {
    const facts = s.facts.filter(visible);
    if (!facts.length) return undefined;
    return facts.length === s.facts.length ? s : { facts, pool: poolOf(facts) };
  });
  const size = active.reduce((n, s) => n + (s ? 1 : 0), 0);
  if (!size) return;
  const table = await loadSemanticTable();
  if (signal?.aborted) return;
  const vector = table && encode(table, text);
  // Document frequency and literal hits only for the query's own words, through the postings.
  const weights = new Map<string, number>();
  const hits = new Map<number, number>();
  for (const w of query) {
    let df = 0;
    for (const i of postings.get(w) ?? []) {
      const s = active[i];
      if (!s || !s.pool.has(w)) continue;
      df++;
      hits.set(i, (hits.get(i) ?? 0) + 1);
    }
    weights.set(w, df ? Math.min(3.5, 1 + Math.log((size + 1) / (df + 1))) : 1.8);
  }
  const candidates: Candidate[] = [];
  // A scene with fewer than two literal hits can never qualify (exact < 2), so only these are scored.
  for (const i of [...hits.keys()].filter(i => hits.get(i)! >= 2).sort((a, b) => a - b)) {
    const { facts, pool } = active[i]!;
    let similarity = 0;
    if (vector && table) {
      for (const f of facts) {
        let v = vectors.get(f);
        if (!v) { v = encode(table, f.text); vectors.set(f, v); }
        similarity = Math.max(similarity, cosine(vector, v));
      }
    }
    const { exact, coverage } = overlap(query, pool, weights);
    if (exact < 2 || coverage < 0.38) continue;
    // At least two literal or normalized clues must co-occur on a single fact.
    const support = Math.max(...facts.map(f => overlap(query, terms.get(f)!, weights).exact));
    if (support < 2) continue;
    const score = 0.62 * coverage + 0.3 * similarity + 0.08 * Math.min(1, support / 4);
    candidates.push({ chapter: facts[0].chapter, score, similarity, coverage, exact, facts });
  }
  return { query, weights, candidates: candidates.sort((a, b) => b.score - a.score) };
}

// Detect an explicit subject/verb mismatch only for a simple active clause.
// Relationships in adjoining facts cannot prove that a specific person acted.
function relationship(r: MomentResult, facts: Fact[]) {
  const people = r.understood.entities.filter(e => e.key.startsWith('character:') && !e.fuzzy && !e.descriptive)
    .sort((a,b) => a.start - b.start);
  if (people.length !== 2 || /\b(by|and|while|after|before|during|when he|when she)\b/i.test(r.query)) return 'unknown';
  const [a,b] = people;
  const start = r.query.toLowerCase().indexOf(a.matched.toLowerCase());
  const end = r.query.toLowerCase().indexOf(b.matched.toLowerCase(), start + a.matched.length);
  if (start < 0 || end <= start) return 'unknown';
  const verbs = words(r.query.slice(start + a.matched.length, end));
  const actions = facts.filter(f => f.actors.length && f.targets.length && [...words(f.action)].some(v => verbs.has(v)));
  if (!actions.length) return 'unknown';
  const source = a.key.slice(10), target = b.key.slice(10);
  if (actions.some(f => f.actors.includes(source) && f.targets.includes(target))) return 'supported';
  return actions.some(f => f.targets.includes(target) || f.actors.includes(target) && f.targets.includes(source)) ? 'conflict' : 'unknown';
}

export function combineEvidence(r: MomentResult, e: Evidence, ctx: QaContext, progress: ReaderProgress): MomentResult {
  const u = r.understood, a = r.archive;
  // A broad QA refusal about daily activities may be contradicted by a dated,
  // eligible event. Never bypass an entity gate, canon refusal or author question.
  const incidental = progress.mode === 'full' && a?.kind === 'refuse' && a.via === 'scope'
    && a.headline === incidentalDetailReason && unanswerableKind(r.query) === a.headline && /\b(?:lunch|dinner|breakfast|wearing|eating)\b/i.test(r.query);
  const contextual = /\b(?:after|before)\b/i.test(r.query);
  if (r.mode === 'jump' || u.wantsAll || u.wantsFirst || u.wantsLast || u.excluded.length ||
    u.excludedWords.length || u.unknownNames.length || a && (a.kind === 'premise' || a.kind === 'clarify' && !!a.alternatives.length ||
      a.via === 'scope' && !incidental || a.kind === 'answer' && a.via === 'records') ||
    /\b(?:never|first|last|if|would|could|imagine|dream|illusion|anime|movie)\b/i.test(r.query)) return r;
  const confident = r.confidence === 'high' || r.confidence === 'good';
  const candidates = e.candidates.filter(c => !u.period || c.chapter >= u.period.from && c.chapter <= u.period.to);
  const conflict = confident && candidates.some(c => {
    if (c.chapter !== r.best?.chapter) return false;
    if (relationship(r, c.facts) === 'conflict') return true;
    // A close match with an opposite outcome is a related episode only.
    const reversals = [['pass','fail'], ['accept','reject'], ['approve','disapprove'], ['win','lose']];
    return c.facts.some(f => {
      const row = words(f.text);
      return reversals.some(([x,y]) => e.query.has(x) && row.has(y) && !row.has(x)
        || e.query.has(y) && row.has(x) && !row.has(y));
    });
  });
  if (conflict && r.best) {
    return { ...r, confidence: 'possible', archive: undefined,
      best: { ...r.best, why: 'Related scene. The records do not confirm the action as described.' } };
  }
  const valid = candidates.filter(c => relationship(r,c.facts) !== 'conflict');
  const lead = valid[0];
  if (!lead || lead.score < 0.48 || contextual && lead.score < 0.7) return r;
  if (incidental && (lead.score < 0.6 || lead.exact < 3)) return r;
  const gap = lead.score - (valid.find(x => x.chapter !== lead.chapter)?.score ?? 0);
  if (r.clarification && (lead.score < 0.62 || gap < 0.1 || lead.exact < 3)) return r;
  const listed = [r.best, ...r.groups.flatMap(g => g.items), ...r.candidates].filter((x): x is MatchItem => !!x);
  const current = r.best?.chapter;
  const records = readerIndex(ctx,progress).byChapter;
  function publicSupport(n: number) {
    return Math.max(0, ...(records.get(n) ?? []).map(rec => overlap(e.query, words(rec.doc.text), e.weights).coverage));
  }
  const prior = current ? publicSupport(current) : 0;
  // Source sentences recap and look back. Alone, they re-order the public top three, never displace
  // a first answer the public records already support, and bring in a new chapter only on a strong,
  // close-in-meaning match.
  if (lead.facts.every(f => f.scene.startsWith('source-')) && (prior >= SOURCE_PRIOR ||
    !listed.slice(0, SOURCE_REACH).some(x => x.chapter === lead.chapter) &&
    !(lead.exact >= SOURCE_EXACT && lead.coverage >= SOURCE_COVER && lead.similarity >= SOURCE_SIMILAR))) return r;
  const directional = relationship(r, lead.facts);
  const people = u.entities.filter(x => x.key.startsWith('character:'));
  const precise = !contextual && lead.exact >= 3 && lead.coverage >= 0.78 && gap >= 0.12 && lead.similarity >= 0.54 &&
    (people.length < 2 || directional === 'supported') && !u.entities.some(x => x.fuzzy) &&
    !/\b(not|without|didn't|doesn't|won't|no)\b/i.test(r.query);
  const independent = lead.facts.some(f => {
    const support = overlap(e.query, words(f.text), e.weights);
    return support.coverage >= 0.9 && support.exact >= 4 && directional === 'supported';
  });
  const strong = precise && (publicSupport(lead.chapter) >= 0.5 || independent);
  if (confident && (lead.chapter === current || !strong || prior >= lead.coverage - 0.15)) return r;
  const promote = !current || confident || (lead.score >= 0.57 && gap >= 0.06 &&
    (lead.coverage > prior + 0.04 || lead.similarity >= 0.65 && lead.coverage >= prior - 0.07) && lead.exact >= 3);
  const first = promote ? lead.chapter : current;
  if (!first) return r;
  const changed = first !== current;
  const certify = first === lead.chapter && strong;
  if (!changed && !certify && listed.some(x => x.chapter === lead.chapter)) return r;
  if (r.clarification && !changed && !certify) return r;
  const byChapter = new Map(listed.map(item => [item.chapter, item]));
  const order = new Set([first, ...listed.slice(0, 3).map(x => x.chapter), lead.chapter, ...byChapter.keys()]);
  const items = [...order].map(n => byChapter.get(n) ?? card(n)).filter((x): x is MatchItem => !!x).slice(0, 10);
  const [best, ...rest] = items;
  if (!best || best.chapter !== first) return r;
  const confidence = certify ? 'good' : changed ? 'possible' : r.confidence ?? 'possible';
  return { ...r, best, confidence, archive: changed ? undefined : a,
    notices: changed ? [] : r.notices, clarification: undefined,
    candidates: confidence === 'ambiguous' ? rest : [],
    groups: confidence !== 'ambiguous' && rest.length ? [{kind:'related', label:'Related moments', items:rest}] : [],
    ranked: items.map(x => ({chapter:x.chapter, heading:x.matchedHeading, eventId:x.eventId, score:x.score})) };
}

