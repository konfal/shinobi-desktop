/**
 * Search documents, derived from the canonical chapter records — never stored
 * separately. One document per searchable unit:
 *   event     an authored event (the most precise unit)
 *   summary   an authored chapter overview
 *   evidence  a SHINOBI record that cites the chapter
 *   title     the chapter title (all 700 chapters)
 *
 * `documentsFor(progress)` applies spoiler rules BEFORE anything is scored:
 * a locked chapter, a later-gated event or an unrevealed evidence fact never
 * enters the candidate set, so it cannot influence ranking or explanations.
 */
import { allChapterSummaries, editorialChapters } from '../../../database/manga/archive.ts';
import type { EvidenceLink } from '../../../database/manga/evidence.ts';
import type { ChapterContent, EventRole, EventType, Importance } from '../../../database/manga/schema.ts';
import { isChapterRevealed, isPointRevealed } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';

import { finish } from './steps.ts';
import { tokens } from './text.ts';

export type DocKind = 'event' | 'summary' | 'evidence' | 'title';

export interface SearchDocument {
  id: string;
  kind: DocKind;
  chapter: number;
  revealAt: number;
  /** Short label shown as the "matching event". */
  heading: string;
  text: string;
  /** Entity keys (character:/jutsu:/place:), with masked identities as mask:<id>. Built per reader. */
  entities: string[];
  /** Identities masked in this document until a chapter: character id → reveal chapter. */
  masks: Record<string, number>;
  eventType?: EventType;
  /** Who the event happens TO (the one who dies, is revived, is revealed…) — first character by authoring convention. */
  subject?: string;
  role?: EventRole | 'evidenced';
  importance?: Importance;
  threadId?: string;
  eventId?: string;
  evidence?: EvidenceLink;
  /**
   * Characters the chapter shows on the page (involvement "appears"). An event
   * also lists people it only mentions; those count for less when ranking.
   */
  present?: string[];
  /** Index tokens (stems + concepts), title words counted twice. */
  tokens: string[];
  /** Content hash input for embeddings (stable text). */
  embedText: string;
}

const keyOf = (prefix: 'character' | 'jutsu' | 'place', id: string) => `${prefix}:${id}`;

const presentIn = (c: ChapterContent) => c.characters.filter((x) => x.involvement === 'appears').map((x) => keyOf('character', x.characterId));

// The score weights headings and keywords twice. Duplicate the tokens,
// not the normalization, stemming and concept lookup that produced them.
function doubled(text: string) {
  const words = tokens(text);
  return [...words, ...words];
}

function eventDocs(c: ChapterContent, keywords: string[]): SearchDocument[] {
  const present = presentIn(c);
  return c.events.map((e) => {
    const masks: Record<string, number> = {};
    for (const m of e.masks ?? []) masks[m.characterId] = m.revealedAt;
    const text = [e.description, e.consequence ?? '', e.setting ? `Setting: ${e.setting}.` : ''].join(' ').trim();
    return {
      id: `event:${c.number}:${e.id}`, kind: 'event', chapter: c.number, revealAt: e.revealAt ?? c.number,
      heading: e.title, text,
      entities: [...e.characterIds.map((id) => keyOf('character', id)), ...e.jutsuIds.map((id) => keyOf('jutsu', id)), ...e.locationIds.map((id) => keyOf('place', id))],
      masks, eventType: e.eventType, subject: e.characterIds[0] ? keyOf('character', e.characterIds[0]) : undefined, role: e.eventRole, importance: e.importance, threadId: e.threadId, eventId: e.id, present,
      tokens: [...doubled(e.title), ...tokens(text), ...e.keywords.flatMap(doubled), ...keywords],
      embedText: `${e.title}. ${text}${e.keywords.length ? ` Also described as: ${e.keywords.join('; ')}.` : ''}`,
    };
  });
}

function summaryDoc(c: ChapterContent, title: string | null, keywords: string[]): SearchDocument {
  const masks: Record<string, number> = {};
  for (const ch of c.characters) if (ch.mask) masks[ch.characterId] = ch.mask.revealedAt;
  return {
    id: `summary:${c.number}`, kind: 'summary', chapter: c.number, revealAt: c.number, heading: title ?? `Chapter ${c.number}`,
    text: c.summary,
    entities: [...c.characters.filter((x) => x.involvement === 'appears').map((x) => keyOf('character', x.characterId)), ...c.jutsuIds.map((id) => keyOf('jutsu', id)), ...c.locationIds.map((id) => keyOf('place', id))],
    masks,
    tokens: [...tokens(c.summary), ...keywords, ...c.themes.flatMap((t) => tokens(t))],
    embedText: c.summary,
  };
}

function evidenceDoc(e: EvidenceLink): SearchDocument {
  return {
    id: `evidence:${e.id}`, kind: 'evidence', chapter: e.chapter, revealAt: e.revealAt, heading: `${e.sourceName} · ${e.where}`, text: e.text,
    entities: [...e.characterIds.map((id) => keyOf('character', id)), ...e.jutsuIds.map((id) => keyOf('jutsu', id)), ...e.locationIds.map((id) => keyOf('place', id))],
    masks: { ...(e.hidden ?? {}) }, eventType: e.eventType, subject: e.source.kind === 'character' ? keyOf('character', e.source.id) : undefined, role: 'evidenced', evidence: e,
    tokens: tokens(`${e.text} ${e.sourceName}`), embedText: e.text,
  };
}

let cache: { key: unknown; docs: SearchDocument[] } | null = null;

/** Every document, unfiltered (for indexing and admin). Rebuilt when the archive's inputs change. */
export function allDocuments(evidence: Map<number, EvidenceLink[]>): SearchDocument[] {
  return finish(documentSteps(evidence));
}

export function* documentSteps(evidence: Map<number, EvidenceLink[]>): Generator<void, SearchDocument[]> {
  const editorial = editorialChapters();
  const key = [editorial, evidence];
  if (cache && cache.key instanceof Array && cache.key[0] === editorial && cache.key[1] === evidence) return cache.docs;
  const titles = allChapterSummaries();
  const docs: SearchDocument[] = [];
  let count = 0;
  for (const s of titles) {
    if (++count % 16 === 0) yield;
    if (!s.title) continue;
    docs.push({
      id: `title:${s.number}`, kind: 'title', chapter: s.number, revealAt: s.number, heading: s.title, text: s.title,
      entities: [], masks: {}, tokens: doubled(s.title), embedText: s.title,
    });
  }
  for (const c of editorial) {
    const keywords = c.keywords.flatMap(k => tokens(k));
    docs.push(summaryDoc(c, titles[c.number - 1]?.title ?? null, keywords));
    docs.push(...eventDocs(c, keywords));
    yield;
  }
  for (const list of evidence.values()) for (const e of list) {
    docs.push(evidenceDoc(e));
    if (++count % 8 === 0) yield;
  }
  cache = { key, docs };
  return docs;
}

const perReader = new WeakMap<SearchDocument[], Map<string, SearchDocument[]>>();
const progressKey = (p: ReaderProgress) => JSON.stringify(p);

/**
 * `documentsFor`, memoised per document set and spoiler setting: the filtered
 * list (and the index built on it) is reused across queries instead of being
 * rebuilt each time. A new content snapshot yields a new `all` array, which
 * drops the old entries with it.
 */
export function readerDocuments(all: SearchDocument[], progress: ReaderProgress): SearchDocument[] {
  return finish(readerSteps(all, progress));
}

export function* readerSteps(all: SearchDocument[], progress: ReaderProgress): Generator<void, SearchDocument[]> {
  let m = perReader.get(all);
  if (!m) { m = new Map(); perReader.set(all, m); }
  const k = progressKey(progress);
  let docs = m.get(k);
  if (!docs) {
    docs = yield* filterSteps(all, progress);
    if (m.size > 8) m.clear(); // a reader changes their setting rarely; keep the cache small
    m.set(k, docs);
  }
  return docs;
}

/** The documents this reader may search, with masked identities swapped for mask keys. */
export function documentsFor(all: SearchDocument[], progress: ReaderProgress): SearchDocument[] {
  return finish(filterSteps(all, progress));
}

function* filterSteps(all: SearchDocument[], progress: ReaderProgress): Generator<void, SearchDocument[]> {
  const out: SearchDocument[] = [];
  let count = 0;
  for (const d of all) {
    if (++count % 64 === 0) yield;
    if (!isChapterRevealed(d.chapter, progress) || !isPointRevealed(d.revealAt, progress)) continue;
    if (d.evidence?.supportingChapters?.some(n => !isPointRevealed(n, progress))) continue;
    const masked = Object.entries(d.masks).filter(([, at]) => !isPointRevealed(at, progress)).map(([id]) => id);
    if (!masked.length) { out.push(d); continue; }
    out.push({
      ...d,
      entities: d.entities.map((k) => (masked.some((id) => k === `character:${id}`) ? `mask:${k.slice('character:'.length)}` : k)),
      subject: d.subject && masked.some((id) => d.subject === `character:${id}`) ? `mask:${d.subject.slice('character:'.length)}` : d.subject,
    });
  }
  return out;
}
