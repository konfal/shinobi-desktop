/**
 * Integrity and completeness rules for the Living Timeline, run as part of
 * the main content check (src/database/integrity.ts → `npm run content:check`).
 *
 * Errors block publishing: broken references, impossible chronology,
 * spoiler gates that reveal an event before its era or a link before its
 * target, malformed checks. Warnings are editorial gaps a reader would
 * notice: a major event without causes, participants or sources.
 */
import type { ArchiveEntry, ContentSnapshot, SpoilerGate } from '../types.ts';

import { buildChronology, checkEras } from './chronology.ts';

export interface HistoryIssue {
  level: 'error' | 'warning';
  where: string;
  message: string;
}

const manga = (g: SpoilerGate | undefined) => g?.manga ?? 0;

/** What a major event's dossier must contain to count as written. */
export const MAJOR_SECTIONS = ['overview', 'when', 'context', 'origins', 'stages', 'participants', 'causes', 'consequences', 'significance', 'links', 'sources'] as const;
export const MINOR_SECTIONS = ['overview', 'when', 'participants', 'significance', 'sources'] as const;
export type DossierSection = (typeof MAJOR_SECTIONS)[number] | 'checks' | 'keyIdeas';

/** Sections present in an event or era dossier (used by checks and the completeness report). */
export function sectionsPresent(a: ArchiveEntry): Set<DossierSection> {
  const h = a.history;
  const out = new Set<DossierSection>();
  if (a.overview.length) out.add('overview');
  if (!h) return out;
  const has = (k: DossierSection, v: unknown[] | undefined) => { if (v?.length) out.add(k); };
  has('when', h.when);
  has('context', h.context);
  has('origins', h.origins ?? h.developments);
  has('stages', h.stages);
  has('participants', h.participants);
  has('causes', h.causes);
  has('consequences', h.consequences);
  has('significance', h.significance);
  has('links', h.links);
  has('checks', h.checks);
  has('keyIdeas', h.keyIdeas);
  const cited = [...a.overview, ...(h.context ?? []), ...(h.origins ?? []), ...(h.significance ?? [])].some((p) => p.cites?.length);
  if (cited) out.add('sources');
  return out;
}

export function checkHistory(s: ContentSnapshot): HistoryIssue[] {
  const issues: HistoryIssue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => issues.push({ level: 'warning', where, message });

  const eras = s.archive.filter((a) => a.kind === 'era');
  const events = s.archive.filter((a) => a.kind === 'event');
  const eraById = new Map(eras.map((e) => [e.id, e]));
  const eventById = new Map(events.map((e) => [e.id, e]));
  const known = new Set([
    ...s.characters.map((c) => `character:${c.id}`), ...s.jutsu.map((j) => `jutsu:${j.id}`), ...s.archive.map((a) => `${a.kind}:${a.id}`),
  ]);

  // One id, one record — even across kinds (routes and image folders are keyed by id).
  const seen = new Map<string, string>();
  for (const a of s.archive) {
    const prev = seen.get(a.id);
    if (prev && prev !== a.kind) err(`${a.kind}:${a.id}`, `id is also used by a ${prev}; archive ids must be unique across kinds`);
    seen.set(a.id, a.kind);
  }

  for (const e of eras) {
    const w = `era:${e.id}`;
    if (!e.period) err(w, 'eras need a period (order, span, boundaries, kanji)');
    if (!e.history) err(w, 'eras need a history dossier');
    if (e.chronology) err(w, 'eras are ordered by period, not chronology');
    if (e.overview.length < 2) warn(w, 'an era introduction should explain the world at the time, not just name it (two paragraphs or more)');
    if (e.history && !e.history.context?.length) warn(w, 'era without historical context');
    if (e.history && !e.history.significance?.length) warn(w, 'era without a statement of its significance');
    if (!events.some((ev) => ev.era === e.id)) warn(w, 'era has no events yet');
  }
  for (const i of checkEras(eras.filter((e) => e.period).map((e) => ({ id: e.id, order: e.period!.order, parent: e.period!.parent })))) issues.push(i);

  for (const e of events) {
    const w = `event:${e.id}`;
    const h = e.history;
    if (!e.era || !eraById.has(e.era)) {
      err(w, `unknown era "${e.era ?? ''}"`);
    } else {
      const era = eraById.get(e.era)!;
      // An event must not be visible before the era it sits in.
      if (manga(e.gate) < manga(era.gate)) err(w, `revealed at chapter ${manga(e.gate)}, before its era (${era.id}, chapter ${manga(era.gate)}).`);
    }
    if (!h) { warn(w, 'event without a history dossier'); continue; }
    if (!h.category) err(w, 'events need a category');
    if (!h.scale) warn(w, 'events should state their scale (major or minor)');

    const present = sectionsPresent(e);
    const required = h.scale === 'major' ? MAJOR_SECTIONS : MINOR_SECTIONS;
    const missing = required.filter((k) => !present.has(k));
    if (missing.length) warn(w, `missing ${missing.join(', ')}`);

    for (const [i, p] of (h.participants ?? []).entries()) {
      const ww = `${w}.participants[${i}]`;
      if (!known.has(`${p.value.ref.kind}:${p.value.ref.id}`)) err(ww, `unresolved reference ${p.value.ref.kind}:${p.value.ref.id}`);
      if (p.gateStatus !== 'unverified' && manga(p.gate) < manga(e.gate)) err(ww, 'participant gate precedes the event gate');
    }
    for (const [i, x] of (h.explore ?? []).entries()) {
      if (!known.has(`${x.value.ref.kind}:${x.value.ref.id}`)) err(`${w}.explore[${i}]`, `unresolved reference ${x.value.ref.kind}:${x.value.ref.id}`);
    }
    for (const [i, l] of (h.links ?? []).entries()) {
      const ww = `${w}.links[${i}]`;
      const t = eventById.get(l.value.target);
      if (!t) { err(ww, `links to unknown event ${l.value.target}`); continue; }
      // A link names its target: it must never be visible before the target is.
      if (manga(l.gate ?? e.gate) < manga(t.gate)) err(ww, `link to ${t.id} is revealed at chapter ${manga(l.gate ?? e.gate)}, before ${t.id} itself (chapter ${manga(t.gate)}).`);
      if (['caused', 'triggered'].includes(l.value.type) && l.value.basis !== 'canon') warn(ww, `"${l.value.type}" asserts causation; the basis is "${l.value.basis}". Use "contributed-to" or "related" unless the story shows it.`);
    }
    for (const [i, c] of (h.checks ?? []).entries()) {
      const ww = `${w}.checks[${i}]`;
      if (c.value.answer >= c.value.options.length) err(ww, 'answer index is out of range');
      if (new Set(c.value.options).size !== c.value.options.length) err(ww, 'duplicate options');
      if (manga(c.gate ?? e.gate) < manga(e.gate)) err(ww, 'check gate precedes the event gate');
    }
    for (const [i, st] of (h.stages ?? []).entries()) {
      if (st.gateStatus !== 'unverified' && manga(st.gate) < manga(e.gate)) err(`${w}.stages[${i}]`, 'stage gate precedes the event gate');
    }
    // Paragraphs citing nothing are allowed (legacy prose), but a major event should be mostly cited.
    if (h.scale === 'major') {
      const paras = [...e.overview, ...(h.context ?? []), ...(h.origins ?? []), ...(h.significance ?? [])];
      const cited = paras.filter((p) => p.cites?.length).length;
      if (paras.length && cited / paras.length < 0.6) warn(w, `only ${cited} of ${paras.length} explanatory paragraphs cite a source`);
    }
  }

  // Chronology over the evidence.
  const chrono = buildChronology(
    events.filter((e) => e.chronology).map((e) => ({
      id: e.id, era: e.era, order: e.chronology!.order,
      links: (e.history?.links ?? []).map((l) => ({ target: l.value.target, type: l.value.type })),
    })),
    eras.filter((e) => e.period).map((e) => ({ id: e.id, order: e.period!.order, parent: e.period!.parent })),
  );
  issues.push(...chrono.issues);

  // Duplicate events: same name, or same era with near-identical names.
  const names = new Map<string, string>();
  for (const e of events) {
    const k = e.name.toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]/g, '');
    if (names.has(k)) err(`event:${e.id}`, `looks like a duplicate of ${names.get(k)}`);
    names.set(k, e.id);
  }

  return issues;
}

/** Measurable completeness of the historical archive (for the report and the diagnostics screen). */
export function historyReport(s: ContentSnapshot) {
  const events = s.archive.filter((a) => a.kind === 'event');
  const eras = s.archive.filter((a) => a.kind === 'era');
  const rows = events.map((e) => {
    const present = sectionsPresent(e);
    const required = e.history?.scale === 'major' ? MAJOR_SECTIONS : MINOR_SECTIONS;
    const missing = required.filter((k) => !present.has(k));
    const cites = [
      ...e.overview, ...(e.history?.context ?? []), ...(e.history?.origins ?? []), ...(e.history?.significance ?? []), ...(e.history?.when ?? []),
    ].flatMap((p) => p.cites ?? []);
    return {
      id: e.id, era: e.era, scale: e.history?.scale ?? 'unknown',
      score: (required.length - missing.length) / required.length, missing,
      citations: cites.length, needsReview: cites.filter((c) => c.verification === 'needs-review').length,
      gated: !!e.gate, checks: e.history?.checks?.length ?? 0,
    };
  });
  return { eras: eras.length, events: events.length, rows };
}
