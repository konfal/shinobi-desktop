import type { ReaderProgress } from '../../../database/types.ts';
import { chapterSummary } from '../../../database/manga/archive.ts';
import { isPointRevealed } from '../../../database/manga/visibility.ts';
import type { MatchItem } from '../finder/finder.ts';
import type { SearchTrace } from '../finder/trace.ts';
import { tokens } from '../finder/text.ts';
import { rankDetails, relatedDetail, type QaContext } from './knowledge.ts';
import { hints } from './private.generated.ts';
import type { MomentResult } from './moments.ts';

export type Experiment = 'A' | 'B' | 'C' | 'D' | 'E';

const words = (s: string) => tokens(s).filter(w => w.length > 1 && !w.startsWith('~'));
const memory = /\b(?:flashbacks?|remembers?|memories|recalls?)\b/i;

// No text, ids, provenance or feature weights from the research layer go to a card.
export function card(n: number): MatchItem | undefined {
  const s = chapterSummary(n);
  if (!s) return;
  return {
    chapter: n, title: s.title, arcTitle: s.arcTitle, matchedKind: 'summary',
    matchedHeading: s.title ?? 'Chapter ' + n, matchedText: s.teaser ?? '',
    why: 'A possible match for the scene you described.', score: 0,
    signals: { lexical: 0, semantic: 0, entities: 0, type: 0 }
  };
}

type Hint = (typeof hints)[number];
const postings = new Map<string, Hint[]>();
const verbs = new Map<string, string[]>();

function candidates(terms: Set<string>) {
  if (!postings.size) {
    for (const hint of hints) {
      const action = hint[4];
      const forms = words(action);
      verbs.set(action, forms);
      for (const word of new Set([...hint[6], ...forms])) {
        const bucket = postings.get(word);
        if (bucket) bucket.push(hint);
        else postings.set(word, [hint]);
      }
    }
  }
  return new Set([...terms].flatMap(word => postings.get(word) ?? []));
}

export function hintMatches(r: MomentResult, progress: ReaderProgress) {
  // Secondary references may use retrospective names even in early chapters.
  if (progress.mode !== 'full') return [];
  const u = r.understood;
  const people = u.entities.filter(e => e.key.startsWith('character:')).sort((a, b) => a.start - b.start)
    .map(e => e.key.slice(10));
  const terms = new Set(words(r.query));
  // An alias counts as one participant, not several independent text clues.
  for (const entity of u.entities) {
    if (entity.key.startsWith('character:')) {
      for (const w of words(entity.matched)) terms.delete(w);
    }
  }
  const matches = new Map<number, number>();
  for (const [n, gate, actors, targets, action, mode, tags] of candidates(terms)) {
    if (!isPointRevealed(gate, progress) || u.period && (n < u.period.from || n > u.period.to)) continue;
    if (memory.test(r.query) && mode === 'present') continue;
    if (people.length && actors.length && !actors.includes(people[0])) continue;
    if (people.length > 1 && (!actors.length || !targets.includes(people[1]))) continue;
    if (people.some(p => ![...actors, ...targets].includes(p))) continue;
    if (people.length > 1 && !verbs.get(action)?.some(w => terms.has(w))) continue;
    const clues = new Set([...tags, ...(verbs.get(action) ?? [])]);
    // Require a direct anchor before trying the same synonym families as rankDetails.
    // Never spend a tag twice or substitute a synonym for a directional verb.
    const hit = [...terms].filter(w => clues.has(w));
    if (!hit.some(w => w.length >= 4 || (people.length === 2 && verbs.get(action)?.includes(w)))) continue;
    const unused = new Set(tags.filter(w => !terms.has(w)));
    let related = 0;
    for (const term of terms) {
      if (clues.has(term)) continue;
      for (const tag of unused) {
        if (!relatedDetail(term, tag)) continue;
        unused.delete(tag);
        related++;
        break;
      }
    }
    const exact = hit.length + people.length;
    if (exact < 2 && !related) continue;
    const total = terms.size + people.length;
    const fraction = (exact + 0.6 * related) / Math.max(total, 2);
    // A rare literal plus two corroborating clues can survive extra filler.
    const distinctive = hit.some(w => (postings.get(w)?.length ?? Infinity) <= 5);
    const bonus = distinctive && exact >= 3 && fraction >= 0.5 ? 0.18 : 0;
    const coverage = exact < 2 ? Math.min(0.65, fraction) : Math.min(1, fraction + bonus);
    if (coverage < 0.4) continue;
    matches.set(n, Math.max(matches.get(n) ?? 0, coverage));
  }
  return [...matches].sort((a, b) => b[1] - a[1]);
}

export function refine(r: MomentResult, progress: ReaderProgress, ctx: QaContext, variant: Experiment, trace?: SearchTrace): MomentResult {
  const u = r.understood, a = r.archive;
  if (progress.mode !== 'full' || variant === 'A' || r.mode === 'jump' || r.clarification ||
    u.wantsAll || u.wantsFirst || u.wantsLast || u.excluded.length || u.excludedWords.length || u.unknownNames.length ||
    r.confidence === 'good' || r.confidence === 'high' ||
    a && (a.kind === 'premise' || a.kind === 'clarify' || a.via === 'records' || a.via === 'scope') ||
    /\b(?:never|not|before|after|first|last|if|would|could|imagine|dream|illusion|anime|movie)\b/i.test(r.query)) return r;

  const listed = [r.best, ...r.groups.flatMap(g => g.items), ...r.candidates].filter((x): x is MatchItem => !!x);
  const items = new Map(listed.map(x => [x.chapter, x]));
  let lead = listed[0]?.chapter;
  const extra: number[] = [];
  if (variant !== 'B' && !memory.test(r.query)) {
    const rows = rankDetails(r.query, ctx, progress, u, true);
    const top = rows[0];
    if (top && top.matched >= 2 && top.exact && top.coverage >= 0.4) {
      for (const x of rows) {
        if (x.score < top.score * 0.52 || !x.exact || x.coverage < 0.35) continue;
        if (u.entities.some(e => e.key.startsWith('character:') && !x.rec.doc.entities.includes(e.key))) continue;
        if (u.period && (x.rec.chapter < u.period.from || x.rec.chapter > u.period.to)) continue;
        extra.push(x.rec.chapter);
      }
      if (extra[0] === top.rec.chapter && top.matched >= 3 && top.exact >= 2 && top.coverage >= 0.6 &&
        !u.entities.some(e => e.fuzzy) &&
        top.score > 1.2 * (rows[1]?.score ?? 0) && !r.best?.why.startsWith('Several details')) lead = extra[0];
    }
  }
  const clues = variant === 'C' ? [] : hintMatches(r, progress);
  trace?.({ stage: 'hints', rows: clues.map(([chapter, score]) => ({ chapter, score, source: 'private' })) });
  trace?.({ stage: 'event-local', rows: extra.map(chapter => ({ chapter, source: 'event' })) });
  if (clues.length && clues[0][1] >= 0.75 && clues[0][1] > (clues[1]?.[1] ?? 0)) lead = clues[0][0];
  if (!extra.length && !clues.length) return r;
  const order = [...new Set([lead, ...listed.slice(0, 2).map(x => x.chapter), ...clues.filter(([, score]) => score >= 0.75).map(([n]) => n), ...items.keys(), ...clues.map(([n]) => n), ...extra])];
  const out = order.flatMap(n => n ? [items.get(n) ?? card(n)] : []).filter((x): x is MatchItem => !!x).slice(0, 10);
  if (!out.length || out.length === listed.length && out.every((x, i) => x.chapter === listed[i].chapter)) return r;
  const [best, ...others] = out;
  const changed = best.chapter !== r.best?.chapter;
  const ambiguous = r.confidence === 'ambiguous';
  return {
    ...r, best, confidence: ambiguous ? 'ambiguous' : 'possible', archive: changed ? undefined : a,
    notices: changed ? [] : r.notices, candidates: ambiguous ? others : [],
    groups: !ambiguous && others.length ? [{ kind: 'related', label: 'Related moments', items: others }] : [],
    ranked: out.map(x => ({ chapter: x.chapter, eventId: x.eventId, heading: x.matchedHeading, score: x.score }))
  };
}
