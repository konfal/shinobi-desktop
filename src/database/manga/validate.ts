/**
 * Integrity checks for the Manga Archive. Used by tests, the admin dashboard
 * and the bulk importer. The archive is not "complete" until `errors` is empty
 * AND all 700 numbered records exist; missing breakdowns are reported as
 * coverage, never papered over.
 */
import type { ChapterSummary } from './archive.ts';
import { ARCS, TOTAL_CHAPTERS, partFor } from './catalog.ts';
import { chapterContentSchema, type ChapterContent } from './schema.ts';

export interface Issue { chapter?: number; level: 'error' | 'warning'; code: string; message: string }

export interface KnownIds {
  characters: Set<string>;
  jutsu: Set<string>;
  /** Locations, villages and lands. */
  places: Set<string>;
  /**
   * The chapter each record unlocks at ("character:sasuke" → 3). A chapter
   * that tags an entity before that point would reveal it early.
   */
  gates?: Map<string, number>;
}

/** Structural checks on the 700 catalog records (numbering, titles, arcs, neighbours). */
export function validateCatalog(chapters: ChapterSummary[]): Issue[] {
  const issues: Issue[] = [];
  const seen = new Map<number, number>();
  for (const c of chapters) seen.set(c.number, (seen.get(c.number) ?? 0) + 1);
  for (let n = 1; n <= TOTAL_CHAPTERS; n++) {
    if (!seen.has(n)) issues.push({ chapter: n, level: 'error', code: 'missing-chapter', message: `Chapter ${n} has no record.` });
  }
  for (const [n, count] of seen) {
    if (count > 1) issues.push({ chapter: n, level: 'error', code: 'duplicate-chapter', message: `Chapter ${n} appears ${count} times.` });
    if (n < 1 || n > TOTAL_CHAPTERS) issues.push({ chapter: n, level: 'error', code: 'invalid-number', message: `Chapter ${n} is outside 1–${TOTAL_CHAPTERS}.` });
  }
  if (chapters.length !== TOTAL_CHAPTERS) issues.push({ level: 'error', code: 'count', message: `Expected ${TOTAL_CHAPTERS} records, found ${chapters.length}.` });

  for (const c of chapters) {
    if (!c.title) issues.push({ chapter: c.number, level: 'error', code: 'missing-title', message: `Chapter ${c.number} has no title.` });
    else if (c.titleStatus === 'needs-review') issues.push({ chapter: c.number, level: 'warning', code: 'title-needs-review', message: `Title of chapter ${c.number} awaits confirmation: ${c.titleEvidence ?? ''}` });
    const arc = ARCS.find((a) => a.id === c.arcId);
    if (!arc) issues.push({ chapter: c.number, level: 'error', code: 'invalid-arc', message: `Chapter ${c.number} points at unknown arc "${c.arcId}".` });
    else if (c.number < arc.range[0] || c.number > arc.range[1]) issues.push({ chapter: c.number, level: 'error', code: 'arc-range', message: `Chapter ${c.number} lies outside its arc ${arc.title}.` });
    if (c.part !== partFor(c.number)) issues.push({ chapter: c.number, level: 'error', code: 'part', message: `Chapter ${c.number} is in the wrong part.` });
    const prev = c.number > 1 ? c.number - 1 : null;
    const next = c.number < TOTAL_CHAPTERS ? c.number + 1 : null;
    if (c.previous !== prev || c.next !== next) issues.push({ chapter: c.number, level: 'error', code: 'neighbours', message: `Chapter ${c.number} has wrong previous/next links.` });
  }

  // Every chapter in exactly one arc; arcs contiguous and non-overlapping.
  const sorted = [...ARCS].sort((a, b) => a.range[0] - b.range[0]);
  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    if (a.range[0] > a.range[1]) issues.push({ level: 'error', code: 'arc-range', message: `Arc ${a.title} has an inverted range.` });
    const b = sorted[i + 1];
    if (b && b.range[0] !== a.range[1] + 1) issues.push({ level: 'error', code: 'arc-gap', message: `Gap or overlap between ${a.title} and ${b.title}.` });
  }
  if (sorted[0]?.range[0] !== 1 || sorted[sorted.length - 1]?.range[1] !== TOTAL_CHAPTERS) issues.push({ level: 'error', code: 'arc-coverage', message: 'Arcs do not cover 1–700.' });
  return issues;
}

/** Checks one editorial record: schema, references, gating, defensible importance. */
export function validateContent(raw: unknown, known: KnownIds): Issue[] {
  const parsed = chapterContentSchema.safeParse(raw);
  const n = typeof (raw as { number?: unknown })?.number === 'number' ? (raw as { number: number }).number : undefined;
  if (!parsed.success) {
    return parsed.error.issues.map((i) => ({ chapter: n, level: 'error' as const, code: 'schema', message: `${i.path.join('.') || 'record'}: ${i.message}` }));
  }
  const c: ChapterContent = parsed.data;
  const issues: Issue[] = [];
  const ref = (kind: string, id: string, set: Set<string>) => {
    if (!set.has(id)) issues.push({ chapter: c.number, level: 'error', code: `unknown-${kind}`, message: `Unknown ${kind} "${id}".` });
  };
  const eventIds = new Set<string>();
  for (const e of c.events) {
    if (eventIds.has(e.id)) issues.push({ chapter: c.number, level: 'error', code: 'duplicate-event', message: `Event id "${e.id}" is repeated.` });
    eventIds.add(e.id);
    e.characterIds.forEach((id) => ref('character', id, known.characters));
    e.jutsuIds.forEach((id) => ref('jutsu', id, known.jutsu));
    e.locationIds.forEach((id) => ref('location', id, known.places));
    if (e.revealAt !== undefined && e.revealAt < c.number) issues.push({ chapter: c.number, level: 'error', code: 'early-gate', message: `Event "${e.id}" is gated before its own chapter.` });
    for (const m of e.masks ?? []) {
      if (!e.characterIds.includes(m.characterId)) issues.push({ chapter: c.number, level: 'error', code: 'mask', message: `Event "${e.id}" masks "${m.characterId}", who is not in the event.` });
      if (/\b(obito|madara|uchiha)\b/i.test(m.shownAs) && m.revealedAt > c.number) issues.push({ chapter: c.number, level: 'warning', code: 'mask-leak', message: `Mask label "${m.shownAs}" may itself reveal the identity.` });
    }
  }
  for (const ch of c.characters) ref('character', ch.characterId, known.characters);
  c.locationIds.forEach((id) => ref('location', id, known.places));
  c.jutsuIds.forEach((id) => ref('jutsu', id, known.jutsu));
  const listed = new Set(c.characters.map((x) => x.characterId));
  for (const e of c.events) for (const id of e.characterIds) {
    if (!listed.has(id)) issues.push({ chapter: c.number, level: 'warning', code: 'unlisted-character', message: `"${id}" is in event "${e.id}" but not in the chapter's character list.` });
  }
  for (const r of c.related) {
    if (r.chapter === c.number) issues.push({ chapter: c.number, level: 'error', code: 'self-related', message: 'A chapter cannot be related to itself.' });
  }
  if (c.narrativeImportance >= 4 && !c.events.some((e) => e.importance === 'critical')) {
    issues.push({ chapter: c.number, level: 'warning', code: 'importance', message: 'Importance 4–5 needs at least one critical event to defend it.' });
  }
  if (!c.provenance.sources.length) issues.push({ chapter: c.number, level: 'error', code: 'sources', message: 'No sources recorded.' });
  if ((c.contentStatus === 'published' || c.contentStatus === 'verified') && (!c.provenance.lastVerifiedAt || !c.provenance.verifiedBy)) {
    issues.push({ chapter: c.number, level: 'error', code: 'unverified-publish', message: 'Verified and published records need the name of the editor who checked them and the date.' });
  }
  // Tagging an entity before the chapter it unlocks at would reveal it early.
  if (known.gates) {
    const early = (kind: string, id: string, at: number, masked: boolean) => {
      const g = known.gates!.get(`${kind}:${id}`);
      if (g != null && g > at && !masked) issues.push({ chapter: c.number, level: 'error', code: 'early-entity', message: `${kind} "${id}" unlocks at chapter ${g} but is tagged in chapter ${at}.` });
    };
    const chMasked = new Set(c.characters.filter((x) => x.mask).map((x) => x.characterId));
    for (const x of c.characters) early('character', x.characterId, c.number, chMasked.has(x.characterId));
    for (const id of c.jutsuIds) early('jutsu', id, c.number, false);
    for (const id of c.locationIds) early('place', id, c.number, false);
    for (const e of c.events) {
      const at = e.revealAt ?? c.number;
      const masked = new Set((e.masks ?? []).map((m) => m.characterId));
      for (const id of e.characterIds) early('character', id, at, masked.has(id) || chMasked.has(id));
      for (const id of e.jutsuIds) early('jutsu', id, at, false);
      for (const id of e.locationIds) early('place', id, at, false);
    }
  }
  // Prose must not leak a masked identity: if an event masks someone, its text may not name them.
  for (const e of c.events) for (const m of e.masks ?? []) {
    const name = m.characterId.split('-')[0];
    if (new RegExp(`\\b${name}\\b`, 'i').test(`${e.title} ${e.description} ${e.consequence ?? ''} ${e.setting ?? ''} ${e.keywords.join(' ')}`)) {
      issues.push({ chapter: c.number, level: 'error', code: 'mask-leak', message: `Event "${e.id}" names "${name}" in its text while masking them.` });
    }
  }
  // The same holds for chapter-level text whenever a listed character is masked here.
  const chapterText = [
    c.summary, ...c.developments, c.significance.canon, c.significance.interpretation ?? '', ...c.keywords, ...c.themes, ...c.related.map((r) => r.note),
    // Sources are shown on the chapter page too.
    ...c.provenance.sources.map((s) => `${s.name} ${s.usedFor ?? ''}`), c.provenance.notes ?? '',
  ].join(' \n ');
  for (const ch of c.characters) {
    if (!ch.mask || ch.mask.revealedAt <= c.number) continue;
    const name = ch.characterId.split('-')[0];
    if (new RegExp(`\\b${name}\\b`, 'i').test(chapterText)) {
      issues.push({ chapter: c.number, level: 'error', code: 'mask-leak', message: `Chapter text names "${name}" while the chapter masks them until ${ch.mask.revealedAt}.` });
    }
  }
  return issues;
}

/** Checks a whole editorial file (records + duplicates). */
export function validateContentFile(chapters: unknown[], known: KnownIds): Issue[] {
  const issues: Issue[] = [];
  const seen = new Set<number>();
  for (const raw of chapters) {
    const n = (raw as { number?: number })?.number;
    if (typeof n === 'number') {
      if (seen.has(n)) issues.push({ chapter: n, level: 'error', code: 'duplicate-chapter', message: `Chapter ${n} has two editorial records.` });
      seen.add(n);
    }
    issues.push(...validateContent(raw, known));
  }
  return issues;
}
