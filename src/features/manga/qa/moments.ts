/**
 * Find Any Moment — the Chapter Finder with the archive's structured knowledge
 * in front of it.
 *
 * The same query understanding and records answer both features: a moment
 * like "Gaara dies", "Itachi first appears" or "the Raikage loses his arm" is
 * dated by the death/revival/first-appearance records and character
 * milestones before ranking is consulted; a moment the records refute
 * ("Rock Lee uses Rasengan", "Naruto marries Sakura") or that comes from the
 * anime or a film returns nothing, with the reason. Everything else is the
 * Finder's hybrid ranking, unchanged — so a structured answer can only move
 * the right chapter to the top, never invent one: every chapter it promotes is
 * a record the reader may see.
 */
import { chapterSummary } from '../../../database/manga/archive.ts';
import type { ReaderProgress } from '../../../database/types.ts';

import { findChaptersMemo, type FinderResult, type MatchItem } from '../finder/finder.ts';
import { askArchive, type ArchiveAnswer, type QaContext } from './engine.ts';
import { outOfCanon } from './scope.ts';

export interface MomentResult extends FinderResult {
  /** The archive's structured reading of the query, when it had one. */
  archive?: ArchiveAnswer;
}

const QUESTION = /^(when|which|what|who|where|in which|how|why|does|did|is|was)\b/i;

export async function findMoment(query: string, progress: ReaderProgress, ctx: QaContext, opts: { signal?: AbortSignal; history?: string[] } = {}): Promise<MomentResult> {
  const first = await findChaptersMemo(query, progress, ctx, { signal: opts.signal });
  if (first.mode === 'jump' || !query.trim()) return first;
  // Moments are described, not asked: read them as "when does …" for the archive.
  const asked = QUESTION.test(query.trim()) ? query : `When does ${query.trim()}?`;
  const a = await askArchive(asked, progress, ctx, { signal: opts.signal, history: opts.history });
  // A follow-up ("who killed him?") or a relation ("Naruto's father") is ranked as the question it resolved to.
  const resolved = a.understood.resolved;
  const r = resolved && resolved !== asked ? { ...(await findChaptersMemo(resolved, progress, ctx, { signal: opts.signal })), query } : first;

  // Refuted by the records, or not in the manga at all: nothing to find. The archive's other scope
  // refusals ("the records do not cover what someone eats") are about questions; a described scene
  // that merely mentions eating ("eats the red pill") is still searched.
  if (a.kind === 'premise' || (a.kind === 'refuse' && a.via === 'scope' && (outOfCanon(query) || QUESTION.test(query.trim())))) {
    return { ...r, archive: a, confidence: null, best: null, groups: [], candidates: [], clarification: undefined, notices: [a.headline, ...a.statements.filter((s) => s.basis === 'note').map((s) => s.text)] };
  }
  // A described moment is re-ordered only by structured records; a question by whatever answered it.
  // When the Finder found nothing for the whole description but the archive, reading it in parts
  // ("Gaara apologises …" / "after losing to Naruto"), found a cited chapter, that chapter is offered,
  // as a possible match only.
  const partial = a.kind === 'answer' && a.via !== 'records' && !QUESTION.test(query.trim()) && !r.best && !r.candidates.length;
  if (a.kind !== 'answer' || (a.via !== 'records' && !QUESTION.test(query.trim()) && !partial)) return { ...r, archive: a };

  // Dated by the records: their chapter leads; the Finder's matches follow.
  const dated = [...new Set(a.statements.flatMap((s) => s.cites.filter((c) => c.chapter > 0).map((c) => c.chapter)))];
  if (!dated.length) return { ...r, archive: a };
  const lead = a.primary && dated.includes(a.primary) ? a.primary : dated[0];
  const cite = a.statements.flatMap((s) => s.cites).find((c) => c.chapter === lead)!;
  const s = chapterSummary(lead);
  if (!s) return { ...r, archive: a };
  const best: MatchItem = {
    chapter: lead, title: s.title, arcTitle: s.arcTitle,
    matchedHeading: cite.heading, matchedText: cite.quote, matchedKind: cite.eventId ? 'event' : 'summary', eventId: cite.eventId,
    why: partial ? `Part of the description matches: ${a.headline}` : `SHINOBI's records date this moment: ${a.headline}`,
    score: Math.max(r.best?.score ?? 1, 1), signals: { lexical: r.best?.signals.lexical ?? 0, semantic: 0, entities: 1, type: 1 },
  };
  const rest = [r.best, ...r.groups.flatMap((g) => g.items), ...r.candidates].filter((x): x is MatchItem => !!x && x.chapter !== lead);
  const others = dated.filter((n) => n !== lead).map((n) => rest.find((x) => x.chapter === n) ?? itemFor(n, a)).filter((x): x is MatchItem => !!x);
  const seen = new Set([lead, ...others.map((x) => x.chapter)]);
  const related = rest.filter((x) => !seen.has(x.chapter) && (seen.add(x.chapter), true)).slice(0, 4);
  const groups: FinderResult['groups'] = [];
  if (others.length) groups.push({ kind: 'continuation', label: 'Also shown in', items: others });
  if (related.length) groups.push({ kind: 'related', label: 'Related moments', items: related });
  return { ...r, ...(partial ? { notices: [] } : {}), archive: a, best, confidence: partial ? 'possible' : 'high', groups, candidates: [], clarification: undefined, ranked: [{ chapter: lead, eventId: cite.eventId, heading: cite.heading, score: best.score }, ...(r.ranked ?? []).filter((x) => x.chapter !== lead)] };
}

function itemFor(n: number, a: ArchiveAnswer): MatchItem | null {
  const s = chapterSummary(n);
  const cite = a.statements.flatMap((x) => x.cites).find((c) => c.chapter === n);
  if (!s || !cite) return null;
  return {
    chapter: n, title: s.title, arcTitle: s.arcTitle, matchedHeading: cite.heading, matchedText: cite.quote, matchedKind: cite.eventId ? 'event' : 'summary',
    eventId: cite.eventId, why: 'The same moment continues here, per the records.', score: 0, signals: { lexical: 0, semantic: 0, entities: 1, type: 1 },
  };
}
