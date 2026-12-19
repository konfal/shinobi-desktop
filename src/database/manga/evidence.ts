/**
 * Chapter evidence derived from the rest of SHINOBI.
 *
 * Thousands of facts elsewhere in the app (character milestones and profile
 * paragraphs, Living Timeline stages and consequences, technique links) cite
 * the manga chapter that supports them. This module inverts those citations:
 * for each chapter, which existing records point at it, and what they say.
 *
 * Nothing here is new prose. Each link quotes a SHINOBI record that already
 * has its own provenance, its own spoiler gate and its own verification
 * status. A citation means "this chapter supports the claim" — not that the
 * claim's whole event happens in the chapter — so the Finder ranks these
 * below authored events, and the chapter page labels them as linked records.
 */
import type { ArchiveEntry, Character, Citation, EntityRef, Gated, Jutsu, SpoilerGate } from '../types.ts';

import type { EventType } from './schema.ts';

export type EvidenceKind = 'debut' | 'milestone' | 'profile' | 'timeline' | 'technique' | 'relationship';

export interface EvidenceLink {
  id: string;
  chapter: number;
  kind: EvidenceKind;
  /** Display text — taken from the source record, never written here. */
  text: string;
  /** Where it comes from; the chapter page links back to it. */
  source: EntityRef;
  sourceName: string;
  /** Section of the source record (e.g. "Milestones", "Timeline · stages"). */
  where: string;
  eventType: EventType;
  characterIds: string[];
  jutsuIds: string[];
  locationIds: string[];
  /** Spoiler point: the later of the chapter and the source fact's own gate. */
  revealAt: number;
  /**
   * Characters listed here whose own involvement is revealed later than the
   * link itself (character id → chapter). Until then they must be treated as
   * unknown — e.g. a timeline stage about "the masked man" lists the
   * initiator, whose identity is gated at chapter 599.
   */
  hidden?: Record<string, number>;
  /** Every source chapter must be visible, including non-contiguous anime gates. */
  supportingChapters?: number[];
  verification: Citation['verification'];
}

interface SnapshotLike { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] }

const PLACE_KINDS = new Set(['location', 'village']);

function mangaChapters(cites: Citation[] | undefined): { chapter: number; verification: Citation['verification'] }[] {
  return (cites ?? []).flatMap((c) => (c.canon === 'manga' && c.chapter ? [{ chapter: c.chapter, verification: c.verification }] : []));
}

const milestoneType: Record<string, EventType> = {
  'first-appearance': 'introduction', 'first-named': 'introduction', 'first-substantial': 'introduction',
  death: 'death', revival: 'revival', revelation: 'revelation', battle: 'battle', betrayal: 'decision',
  joined: 'decision', left: 'departure', return: 'arrival', promotion: 'political', leader: 'political',
};

/** Builds chapter → evidence links. Pure; memoise per snapshot. */
export function deriveEvidence(snapshot: SnapshotLike): Map<number, EvidenceLink[]> {
  const out = new Map<number, EvidenceLink[]>();
  const seen = new Set<string>();
  const names = new Map<string, string>();
  for (const c of snapshot.characters) names.set(`character:${c.id}`, c.name);
  for (const j of snapshot.jutsu) names.set(`jutsu:${j.id}`, j.name);
  for (const a of snapshot.archive) names.set(`${a.kind}:${a.id}`, a.name);
  const nameOf = (r: EntityRef) => names.get(`${r.kind}:${r.id}`) ?? r.id;

  const add = (
    chapter: number, verification: Citation['verification'], base: Omit<EvidenceLink, 'id' | 'chapter' | 'revealAt' | 'verification'>, gate: SpoilerGate | undefined, cites?: Citation[],
  ) => {
    if (chapter < 1 || chapter > 700) return;
    const key = `${chapter}|${base.source.kind}:${base.source.id}|${base.text}`;
    if (seen.has(key)) return;
    seen.add(key);
    // A profile may cite an early chapter for one sentence and a later
    // chapter for the next. Never expose the whole paragraph at the first cite.
    const supportingChapters = mangaChapters(cites).map(x => x.chapter);
    const revealAt = Math.max(chapter, gate?.manga ?? 0, ...supportingChapters);
    if (revealAt > 700) return;
    const list = out.get(chapter) ?? [];
    const hidden: Record<string, number> = {};
    for (const [id, at] of Object.entries(base.hidden ?? {})) if (at > revealAt) hidden[id] = at;
    list.push({ ...base, supportingChapters: supportingChapters.length > 1 ? supportingChapters : undefined, hidden: Object.keys(hidden).length ? hidden : undefined, id: `ev-${chapter}-${list.length}-${base.source.id}`, chapter, revealAt, verification });
    out.set(chapter, list);
  };

  const fromGated = <T>(g: Gated<T>, fn: (chapter: number, v: Citation['verification']) => void) => {
    if (g.gateStatus === 'unverified') return;
    for (const c of mangaChapters(g.cites)) fn(c.chapter, c.verification);
  };

  for (const ch of snapshot.characters) {
    const source: EntityRef = { kind: 'character', id: ch.id };
    const common = { source, sourceName: ch.name, characterIds: [ch.id], jutsuIds: [] as string[], locationIds: [] as string[] };

    // Debut chapter is a structured, sourced field.
    if (ch.debut?.manga && ch.gateStatus !== 'unverified') {
      add(ch.debut.manga, ch.gateStatus === 'sourced' || ch.gateStatus === 'verified' ? 'cross-checked' : 'needs-review',
        { ...common, kind: 'debut', text: `${ch.name} makes their first appearance in the manga.`, where: 'Debut', eventType: 'introduction' }, ch.gate);
    }
    for (const m of ch.milestones ?? []) {
      if (m.value.kind === 'first-appearance' || m.value.kind === 'anime-debut') continue; // covered by debut / not manga
      fromGated(m, (n, v) => add(n, v, { ...common, kind: 'milestone', text: `${ch.name}: ${m.value.label}`, where: 'Milestones', eventType: milestoneType[m.value.kind] ?? 'other' }, m.gate, m.cites));
    }
    for (const p of ch.intro) fromGated(p, (n, v) => add(n, v, { ...common, kind: 'profile', text: p.value, where: 'Profile · introduction', eventType: 'other' }, p.gate, p.cites));
    for (const s of ch.sections) {
      for (const p of s.paragraphs) fromGated(p, (n, v) => add(n, v, { ...common, kind: 'profile', text: p.value, where: `Profile · ${s.title}`, eventType: 'other' }, p.gate, p.cites));
    }
    for (const t of ch.techniques) {
      fromGated(t, (n, v) => add(n, v, {
        ...common, jutsuIds: [t.value], kind: 'technique',
        text: `${ch.name} — ${nameOf({ kind: 'jutsu', id: t.value })}${t.role ? ` (${t.role})` : ''}.`, where: 'Techniques', eventType: 'technique',
      }, t.gate, t.cites));
    }
    for (const r of ch.relationships) {
      if (!r.value.note) continue;
      const target = r.value.target;
      fromGated(r, (n, v) => add(n, v, {
        ...common, characterIds: target.kind === 'character' ? [ch.id, target.id] : [ch.id], kind: 'relationship',
        text: `${ch.name} and ${nameOf(target)}: ${r.value.note}`, where: 'Relationships', eventType: 'relationship',
      }, r.gate, r.cites));
    }
  }

  for (const a of snapshot.archive) {
    if (!a.history) continue;
    const source: EntityRef = { kind: a.kind, id: a.id };
    const people = (a.history.participants ?? []).filter((p) => p.value.ref.kind === 'character' && p.gateStatus !== 'unverified');
    const participants = people.map((p) => p.value.ref.id);
    // A participant's own gate (an identity, a late reveal) outlives the stage that lists them.
    const hidden = Object.fromEntries(people.filter((p) => p.gate?.manga).map((p) => [p.value.ref.id, p.gate!.manga!]));
    const places = a.related.map((r) => r.value).filter((r) => PLACE_KINDS.has(r.kind)).map((r) => r.id);
    const common = { source, sourceName: a.name, characterIds: participants, jutsuIds: [] as string[], locationIds: places, hidden };
    const type: EventType = a.history.category === 'battle' || a.history.category === 'war' ? 'battle' : 'other';
    for (const s of a.history.stages ?? []) {
      fromGated(s, (n, v) => add(n, v, { ...common, kind: 'timeline', text: `${s.value.title}: ${s.value.text}`, where: 'Timeline · stages', eventType: type }, s.gate, s.cites));
    }
    for (const k of a.history.keyIdeas ?? []) fromGated(k, (n, v) => add(n, v, { ...common, kind: 'timeline', text: k.value, where: 'Timeline · key idea', eventType: type }, k.gate, k.cites));
    for (const c of a.history.consequences ?? []) fromGated(c, (n, v) => add(n, v, { ...common, kind: 'timeline', text: c.value.text, where: 'Timeline · consequences', eventType: 'other' }, c.gate, c.cites));
  }

  for (const list of out.values()) list.sort((x, y) => rank(x.kind) - rank(y.kind));
  return out;
}

const ORDER: EvidenceKind[] = ['timeline', 'milestone', 'debut', 'relationship', 'technique', 'profile'];
const rank = (k: EvidenceKind) => ORDER.indexOf(k);
