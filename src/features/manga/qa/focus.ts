/** Rank events and research sentences as separate pieces of evidence.
 * Only public cards may enter the response. A search hit is not a verified claim.
 */
import type { ReaderProgress } from '../../../database/types.ts';
import type { MatchItem } from '../finder/finder.ts';
import { traceResult, type SearchTrace } from '../finder/trace.ts';
import { documentVector, encode, loadSemanticTable } from '../finder/localSemantic.ts';
import { eventCredits, detailWords, readerIndex, relatedWords, type EventRec, type QaContext } from './knowledge.ts';
import type { MomentResult } from './moments.ts';
import { card } from './private.ts';
import { atlas } from './sceneAtlas.ts';
import { sourceFacts } from './source.generated.ts';

interface Piece {
  n: number;
  sourceId?: number;
  rec?: EventRec;
  text: string;
  vector?: Float32Array;
  publicEvent?: boolean;
  topic?: Set<string>[];
  clauses?: Set<string>[];
}
type Index = { postings: Map<string, Piece[]> };
const frames = new Map(
  atlas.map(([n, id, phase, actor, verb, target, context]) => [
    id,
    {
      n,
      phase,
      actor: detailWords(actor),
      verb: detailWords(verb),
      target: detailWords(target),
      description: [actor, verb, target, context].join(' '),
    },
  ]),
);
// Separate caches even for readers who happen to see all public events.
const fullCache = new WeakMap<EventRec[], Promise<Index>>();
const gatedCache = new WeakMap<EventRec[], Promise<Index>>();
function build(events: EventRec[], full: boolean) {
  const cache = full ? fullCache : gatedCache;
  const previous = cache.get(events);
  if (previous) return previous;
  const pending = makeIndex(events, full);
  cache.set(events, pending);
  void pending.catch(() => cache.delete(events));
  return pending;
}
async function makeIndex(events: EventRec[], full: boolean) {
  const postings = new Map<string, Piece[]>();
  let since = Date.now();
  // Chunk the one-time build so touch handling and the activity indicator can run.
  async function pause() {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    since = Date.now();
  }

  function add(p: Piece) {
    for (const w of detailWords(p.text)) {
      const list = postings.get(w);
      if (list) list.push(p);
      else postings.set(w, [p]);
    }
  }
  for (const rec of events) {
    if (rec.doc.entities.some((k) => k.startsWith('mask:'))) continue;
    const piece = { n: rec.chapter, rec, text: rec.doc.embedText, publicEvent: true };
    add(piece);
    if (Date.now() - since >= 12) await pause();
    const frame = frames.get(rec.event.id);
    if (full && frame && frame.n === rec.chapter) {
      const detail = { n: rec.chapter, rec, text: frame.description };
      add(detail);
    }
    for (const id of rec.doc.entities) {
      const list = postings.get(id);
      if (list) list.push(piece);
      else postings.set(id, [piece]);
    }
  }
  if (full)
    for (const [sourceId, [n, , text]] of sourceFacts.entries()) {
      add({ n, text, sourceId });
      if (Date.now() - since >= 12) await pause();
    }
  return { postings };
}
function similarity(a: Float32Array, b: Float32Array) {
  let score = 0;
  for (let i = 0; i < a.length; i++) score += a[i] * b[i];
  return score;
}
type Hit = { piece: Piece; score: number; exact: number; count: number };
function rank(
  { postings: index }: Index,
  query: string,
  u: MomentResult['understood'],
  table: Awaited<ReturnType<typeof loadSemanticTable>>,
) {
  const [main, ...context] = query.split(
    /\b(?:after|before|while|following|so that|in order to|during|so (?:he|she|they))\b/i,
  );
  const words = detailWords(query, true);
  if (words.size < 2 || words.size > 26) return [];
  const focus = context.length ? detailWords(main, true) : words;
  const entity = new Map<string, string>();
  for (const e of u.entities) {
    const key = [...detailWords(e.matched, true)][0];
    if (key) entity.set(key, e.key);
    if (e.corrected) for (const w of detailWords(e.corrected)) words.add(w);
  }
  const variants = new Map([...focus].map((t) => [t, new Set(relatedWords(t))]));
  const found = new Map<Piece, Hit>();
  let total = 0;
  for (const word of words) {
    const literal = index.get(word);
    const hits = new Map<Piece, number>();
    const weight = focus.size >= 2 && !focus.has(word) ? 0.35 : 1;
    function vote(list: Piece[] | undefined, factor: number) {
      if (!list) return;
      const rarity = Math.max(2.6, Math.min(6.6, Math.log(11000 / list.length)));
      for (const p of list) hits.set(p, Math.max(hits.get(p) ?? 0, rarity * factor));
    }
    vote(literal, 1);
    for (const alias of new Set(relatedWords(word))) if (alias !== word) vote(index.get(alias), 0.66);
    const id = entity.get(word);
    if (id) vote(index.get(id), literal ? 0.76 : 1);
    const exact = new Set(literal ?? (id ? index.get(id) : undefined));
    total += weight * (literal ? Math.max(2.6, Math.min(6.6, Math.log(11000 / literal.length))) : 3.5);
    for (const [piece, s] of hits) {
      let h = found.get(piece);
      if (!h) {
        h = { piece, score: 0, exact: 0, count: 0 };
        found.set(piece, h);
      }
      h.score += weight * s;
      h.exact += +exact.has(piece);
      h.count++;
    }
  }
  const vector = table && encode(table, context.length && focus.size >= 2 ? main : query);
  const byChapter = new Map<number, { n: number; event?: Hit; source?: Hit }>();
  // Keep vector work bounded, including for very common names. One word
  // alone never admits a new scene, even with high semantic similarity.
  const shortlist = [...found.values()]
    .filter((h) => h.count >= 2 && h.exact >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 96);
  for (const h of shortlist) {
    const p = h.piece;
    if (p.publicEvent && p.rec && !p.topic) {
      const event = p.rec.event;
      p.topic = [event.title, ...event.keywords].map((t) => detailWords(t));
      p.clauses = event.description
        .split(/[.!?;]+/)
        .filter(Boolean)
        .map((t) => detailWords(t));
    }
    const sim =
      table && vector
        ? similarity(vector, p.rec && p.topic ? documentVector(table, p.rec.doc) : (p.vector ??= encode(table, p.text)))
        : 0;
    h.score = ((h.score / total) * 0.43 + sim * 0.57) * (p.rec?.event.eventRole === 'referenced' ? 0.77 : 1);
    if (p.topic && h.exact >= 2) {
      let peak = 0;
      for (const topic of p.topic) {
        if (topic.size < 2) continue;
        let count = 0;
        for (const t of topic) if (words.has(t)) count++;
        if (count >= 2) peak = Math.max(peak, (count / topic.size) * Math.min(1, count / 3));
      }
      h.score += peak * 0.065;
    }
    if (p.clauses && h.count >= 2) {
      let strongest = 0;
      for (const clause of p.clauses) {
        let match = 0;
        for (const [w, alts] of variants) {
          if (clause.has(w)) match++;
          else
            for (const t of alts)
              if (clause.has(t)) {
                match += 0.55;
                break;
              }
        }
        strongest = Math.max(strongest, match);
      }
      if (strongest >= 2) h.score += (0.12 * strongest) / Math.max(3, focus.size);
    }
    const frame = p.rec && frames.get(p.rec.event.id);
    if (frame && !p.topic && frame.description === p.text) {
      const matches = (tokens: Set<string>) => [...tokens].some((w) => words.has(w));
      const role = matches(frame.actor) && matches(frame.target);
      const action = matches(frame.verb);
      const namedActor = u.entities.some(
        (e) => e.key.startsWith('character:') && [...detailWords(e.matched)].some((w) => frame.actor.has(w)),
      );
      const relation = /\b(?:son|daughter|mother|father|brother|sister)\b/i.test(query);
      if (relation && namedActor && !matches(frame.actor) && h.exact >= 3) h.score += 0.48;
      const ordered = [...words];
      const actor = ordered.findIndex((w) => frame.actor.has(w)),
        target = ordered.findIndex((w) => frame.target.has(w));
      if (role && action && target < actor && !/\bby\b/i.test(query)) {
        h.score *= 0.5;
      }

      const stage =
        frame.phase === 'report'
          ? /\b(news|told|report|learn|hear)\b/i
          : frame.phase === 'plan'
            ? /\b(plan|decide|intend|announce|vow|threat|will)\w*\b/i
            : null;
      const ordinal = /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+([a-z]{3,})\b/i.exec(query);
      if (
        ordinal &&
        new RegExp(
          '\\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) ' + ordinal[2] + '\\b',
          'i',
        ).test(frame.description) &&
        !frame.description.toLowerCase().includes(ordinal[0].toLowerCase())
      )
        h.score *= 0.35;
      else if (stage && !stage.test(query)) h.score *= 0.68;
      else if (h.exact >= 3 && (role || action)) h.score += role && action ? 0.26 : action ? 0.16 : 0.07;
      else h.score *= 0.86;
    }
    let group = byChapter.get(p.n);
    if (!group) {
      group = { n: p.n };
      byChapter.set(p.n, group);
    }
    const kind = p.rec ? 'event' : 'source';
    if (h.score > (group[kind]?.score ?? 0)) group[kind] = h;
  }
  return [...byChapter.values()]
    // A group with only non-positive similarities has no selected evidence.
    .filter(({ event, source }) => event || source)
    .map(({ n, event, source }) => {
      const e = event?.score ?? 0,
        s = (source?.score ?? 0) * 0.85;
      return { n, score: Math.max(e, s) + Math.min(e, s) * 0.14, hit: (e >= s ? event : source)! };
    })
    .sort((a, b) => b.score - a.score);
}

/** A named participant and a related scene cannot by themselves establish a directed action. */
function verifyAction(r: MomentResult, ctx: QaContext, progress: ReaderProgress) {
  if (!r.best || r.archive?.via === 'records' || r.archive?.via === 'scope' || r.mode === 'jump') return r;
  const action = [
    /\b(?:captures?|captured|capturing|kidnaps?|kidnapped|kidnapping|abducts?|abducted|abducting)\b/i,
    /\b(?:teaches|taught|trains|trained)\b/i,
    /\b(?:defeats?|defeated|beats|kills?|killed)\b/i,
  ].find((re) => re.test(r.query));
  if (!action) return r;
  if (/\b(?:tries|tried|attempts|attempted|trying|fails|wants|plans|in order) to\b/i.test(r.query)) {
    return {
      ...r,
      actionStatus: 'attempt' as const,
      confidence: 'possible' as const,
      archive: undefined,
      best: { ...r.best, why: 'Possible attempt or intention. The outcome is a separate question.' },
    };
  }
  const people = r.understood.entities.filter((e) => e.key.startsWith('character:')).sort((a, b) => a.start - b.start);
  if (people.length !== 2) return r;
  if (/\bby\b/i.test(r.query)) people.reverse();
  const event = readerIndex(ctx, progress)
    .byChapter.get(r.best.chapter)
    ?.find((e) => e.event.id === r.best?.eventId)?.event;
  if (event && eventCredits(ctx.lexicon, event, people[0].key.slice(10), people[1].key, action)) return r;
  return {
    ...r,
    actionStatus: 'unconfirmed' as const,
    confidence: 'possible' as const,
    archive: undefined,
    best: { ...r.best, why: 'Related scene. The evidence does not confirm who did that to whom.' },
  };
}

export async function chooseScene(r: MomentResult, ctx: QaContext, progress: ReaderProgress, trace?: SearchTrace,
  collect?: (chapters: number[]) => void): Promise<MomentResult> {
  const start = trace ? Date.now() : 0;
  const ranked = await rerank(r, ctx, progress, trace, collect);
  traceResult(trace, 'focus', ranked, start, r);
  const at = trace ? Date.now() : 0;
  const checked = verifyAction(ranked, ctx, progress);
  traceResult(trace, 'action', checked, at, ranked);
  return checked;
}

async function rerank(r: MomentResult, ctx: QaContext, progress: ReaderProgress, trace?: SearchTrace,
  collect?: (chapters: number[]) => void): Promise<MomentResult> {
  const a = r.archive,
    u = r.understood;
  // Distinguish a dated result from another action that happens in the same request.
  const multiAction =
    /\b(?:and (?:both|then|they|he|she)|when|while|before|after|during)\b/i.test(r.query.replace(/^\s*when\s+/i, '')) &&
    detailWords(r.query, true).size >= 5;
  const purpose = /\b(?:so|before|while|after|trying|tries)\b/i.test(r.query);
  if (!r.best && !(a?.via === 'finder' && purpose && progress.mode === 'full')) return r;
  if (r.clarification && !r.best) return r;
  if (a?.via === 'records' && (!multiAction || a.kind !== 'answer')) return r;
  if (
    r.mode === 'jump' ||
    a?.via === 'scope' ||
    a?.kind === 'premise' ||
    a?.kind === 'clarify' ||
    (u.wantsFirst && /\b(?:first|debut|earliest)\b/i.test(r.query)) ||
    u.wantsLast ||
    u.wantsAll ||
    u.excluded.length ||
    u.excludedWords.length ||
    u.unknownNames.length ||
    /\b(?:never|not|without|if|would|could|dream|illusion|anime|movie|last)\b/i.test(r.query)
  )
    return r;
  const rows = rank(
    await build(readerIndex(ctx, progress).events, progress.mode === 'full'),
    r.query,
    u,
    await loadSemanticTable(),
  ).filter((x) => !u.period || (x.n >= u.period.from && x.n <= u.period.to));
  collect?.(rows.slice(0, 50).map(x => x.n));
  trace?.({ stage: 'focus-search', rows: rows.slice(0, 50).map(({ n, hit, score }) => ({
    chapter: n, score, exact: hit.exact, id: hit.piece.rec?.event.id ?? 'source-' + hit.piece.sourceId,
    source: hit.piece.publicEvent ? 'event' : hit.piece.rec ? 'atlas' : 'secondary',
  })) });
  const listed = [...(r.best ? [r.best] : []), ...r.groups.flatMap((g) => g.items), ...r.candidates];
  const seen = new Map(listed.map((x) => [x.chapter, x]));
  const lead = rows[0];
  if (!lead) return r;

  const current = rows.find((x) => x.n === r.best?.chapter);
  const confident = r.confidence === 'high' || r.confidence === 'good';
  const recovered = !r.best;
  if (recovered) {
    const rec = lead.hit.piece.rec;
    if (!rec || lead.hit.exact < 3 || lead.score < 0.56 || lead.score < (rows[1]?.score ?? 0) + 0.07) return r;
    if (!card(rec.chapter)) return r;
  }
  const support = lead.hit.exact >= 3 || lead.hit.count >= 4 || seen.has(lead.n);
  // Require agreement with earlier candidates to displace a strong result.
  const focused = purpose || multiAction;
  const margin = lead.score - (rows[1]?.score ?? 0);
  // Ambiguous searches need a clear gap. Preserve a well-supported primary
  // action when a similar later reference merely repeats the same details.
  const protectedLead =
    (confident && (!seen.has(lead.n) || !focused)) ||
    (!focused && r.best?.why.startsWith('Several details') && lead.hit.exact <= (current?.hit.exact ?? 0) + 1) ||
    (!!r.clarification && !focused && (lead.hit.exact < 3 || margin < 0.12)) ||
    (!focused && !seen.has(lead.n) && margin < 0.095);
  const change =
    recovered ||
    (!protectedLead &&
      support &&
      lead.n !== r.best?.chapter &&
      lead.score >= 0.43 &&
      lead.score > (current?.score ?? 0) + (confident ? (purpose ? 0.08 : 0.15) : 0.11) &&
      (!confident || lead.hit.exact >= 3 || /\b(?:before|after|while)\b/i.test(r.query)));
  const additions = rows.filter((x) => x.score >= Math.max(0.33, lead.score * 0.61)).slice(0, 6);
  trace?.({ stage: 'focus-decision', reason: change ? 'stronger-focus' : protectedLead ? 'protected-lead' : 'margin-or-support',
    details: { lead: lead.n, margin, support, focused, current: current?.n, recovered } });
  const order = [
    ...new Set([
      ...(change ? [lead.n] : []),
      ...listed.slice(0, 1).map((x) => x.chapter),
      ...listed.slice(1, 2).map((x) => x.chapter),
      ...additions.slice(0, 2).map((x) => x.n),
      ...listed.slice(2, 3).map((x) => x.chapter),
      ...additions.map((x) => x.n),
      ...seen.keys(),
    ]),
  ];
  function item(n: number): MatchItem | undefined {
    const known = seen.get(n);
    if (known && (!change || n !== lead.n)) return known;
    const base = card(n);
    if (!base) return known;
    const hit = rows.find((x) => x.n === n)?.hit;
    const rec = hit?.piece.rec;
    if (!rec) return known ? { ...known, why: base.why } : base;
    return {
      ...base,
      matchedHeading: rec.doc.heading,
      matchedText: rec.doc.text,
      matchedKind: 'event',
      eventId: rec.doc.eventId,
      role: rec.doc.role,
      why: purpose
        ? 'A possible match for the main action. Check the surrounding events for context.'
        : 'Several clues point to this scene. Check the details against your memory.',
    };
  }
  const [best, ...others] = order
    .map(item)
    .filter((x): x is MatchItem => !!x)
    .slice(0, 10);
  if (!best || (!change && order.every((n, i) => n === listed[i]?.chapter))) return r;
  if (!change && r.clarification && r.confidence !== 'ambiguous') return r;
  const confidence = change ? 'possible' : r.confidence;
  return {
    ...r,
    confidence,
    best,
    archive: change ? undefined : a,
    ranked: [best, ...others].map((x) => ({
      chapter: x.chapter,
      eventId: x.eventId,
      heading: x.matchedHeading,
      score: x.score,
    })),
    clarification: change ? undefined : r.clarification,
    notices: change ? [] : r.notices,
    candidates: confidence === 'ambiguous' ? others : [],
    groups:
      confidence !== 'ambiguous' && others.length ? [{ kind: 'related', label: 'Related moments', items: others }] : [],
  };
}
