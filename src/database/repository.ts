import type { Href } from 'expo-router';

import type { SearchDoc } from '@/features/search/search';
import { isFactRevealed } from '@/features/spoilers/spoilers';
import { explorer, ROLE } from '@/features/timeline/engine/history';

import { content } from './contentStore';
import { localImages } from './content/images.generated';
import { COVER_FALLBACK, GALLERY_ROLES, imagesFor, withheldCount, type CoverRole, type ImageRecord } from './media';
import { inverseType, relationshipOrder } from './relationships';
import { compareText } from '../utils/compare.ts';
import type {
  ArchiveEntry, Character, EntityRef, Jutsu, ReaderProgress, RelationshipType, SpoilerGate,
} from './types';

/**
 * Data-access layer. Reads the active content snapshot (bundled → cached →
 * remote, see services/content). Every read that can expose story content
 * takes the reader's progress and applies the spoiler rule.
 */

export type AnyEntity = Character | Jutsu | ArchiveEntry;

export function getCharacter(id: string): Character | undefined {
  return content().characters.get(id);
}

export function getJutsu(id: string): Jutsu | undefined {
  return content().jutsu.get(id);
}

export function getArchive(id: string): ArchiveEntry | undefined {
  return content().archive.get(id);
}

export function getEntity(ref: EntityRef): AnyEntity | undefined {
  if (ref.kind === 'character') return getCharacter(ref.id);
  if (ref.kind === 'jutsu') return getJutsu(ref.id);
  const a = getArchive(ref.id);
  return a?.kind === ref.kind ? a : undefined;
}

/** Entity, but only if the reader is allowed to know it exists. */
export function getVisibleEntity(ref: EntityRef, progress: ReaderProgress): AnyEntity | undefined {
  const e = getEntity(ref);
  return e && isFactRevealed(e, progress) ? e : undefined;
}

export function listCharacters(progress: ReaderProgress): Character[] {
  return content().snapshot.characters.filter((c) => isFactRevealed(c, progress));
}

export function listJutsu(progress: ReaderProgress): Jutsu[] {
  return content().snapshot.jutsu.filter((j) => isFactRevealed(j, progress));
}

export function listArchive(kind: ArchiveEntry['kind'], progress: ReaderProgress): ArchiveEntry[] {
  return content().snapshot.archive.filter((a) => a.kind === kind && isFactRevealed(a, progress));
}

/* ------------------------------------------------------------------ */
/* Derived connections                                                 */
/* ------------------------------------------------------------------ */

export interface RelationView {
  other: EntityRef;
  type: RelationshipType;
  note: string;
}

/**
 * All relationships of a character, whichever side defined them. Hidden if
 * the relationship's gate, or the other character, is beyond the reader.
 */
export function relationshipsFor(characterId: string, progress: ReaderProgress): RelationView[] {
  const c = getCharacter(characterId);
  if (!c) return [];
  const out: RelationView[] = [];
  for (const r of c.relationships) {
    if (!isFactRevealed(r, progress) || !getVisibleEntity(r.value.target, progress)) continue;
    out.push({ other: r.value.target, type: r.value.type, note: r.value.note });
  }
  for (const { sourceId, rel } of content().incoming.get(characterId) ?? []) {
    const other: EntityRef = { kind: 'character', id: sourceId };
    if (!isFactRevealed(rel, progress) || !getVisibleEntity(other, progress)) continue;
    out.push({ other, type: inverseType[rel.value.type], note: rel.value.inverseNote ?? rel.value.note });
  }
  return out.sort((a, b) => relationshipOrder.indexOf(a.type) - relationshipOrder.indexOf(b.type));
}

/**
 * Browsing order: editorially written entries first (they have prose), then
 * imported records, alphabetically within each group.
 */
export function sortForBrowsing<T extends AnyEntity>(items: T[]): T[] {
  const written = (e: AnyEntity) =>
    ('intro' in e ? e.intro.length : 'description' in e ? e.description.length : e.overview.length) > 0 ? 0 : 1;
  return [...items].sort((a, b) => written(a) - written(b) || compareText(a.name, b.name));
}

/** Relationships other characters define towards this one (for completeness). */
export function incomingCount(characterId: string): number {
  return content().incoming.get(characterId)?.length ?? 0;
}

/** Number of relationships currently hidden by spoiler protection. */
export function hiddenRelationships(characterId: string, progress: ReaderProgress, visibleCount?: number): number {
  const c = getCharacter(characterId);
  if (!c) return 0;
  const total = c.relationships.length + (content().incoming.get(characterId)?.length ?? 0);
  return total - (visibleCount ?? relationshipsFor(characterId, progress).length);
}

/** Characters known to use a technique. */
export function usersOf(jutsuId: string, progress: ReaderProgress): Character[] {
  return (content().users.get(jutsuId) ?? [])
    .filter((u) => isFactRevealed(u, progress))
    .map((u) => getVisibleEntity({ kind: 'character', id: u.characterId }, progress))
    .filter((e): e is Character => !!e);
}

/** Members of a clan, village or organisation (one row per character). */
export function membersOf(groupId: string, progress: ReaderProgress): { character: Character; role: string }[] {
  const seen = new Set<string>();
  const out: { character: Character; role: string }[] = [];
  for (const m of content().members.get(groupId) ?? []) {
    if (seen.has(m.characterId) || !isFactRevealed(m, progress)) continue;
    const character = getVisibleEntity({ kind: 'character', id: m.characterId }, progress) as Character | undefined;
    if (!character) continue;
    seen.add(m.characterId);
    out.push({ character, role: m.role });
  }
  return out;
}

/** Characters recorded as taking part in an event. */
export function participantsOf(eventId: string, progress: ReaderProgress): Character[] {
  return (content().participants.get(eventId) ?? [])
    .filter((p) => isFactRevealed(p, progress))
    .map((p) => getVisibleEntity({ kind: 'character', id: p.characterId }, progress) as Character | undefined)
    .filter((c): c is Character => !!c);
}

export interface TimelineEra {
  /** Era display name. */
  era: string;
  eraId: string;
  events: ArchiveEntry[];
}

/**
 * Visible events in chronological order, grouped by era — a compact view
 * of the Living Timeline for other features (the world map). The timeline
 * screens use features/timeline/engine directly.
 */
export function timeline(progress: ReaderProgress): { eras: TimelineEra[]; hidden: number } {
  const { sections } = explorer(progress);
  const total = content().snapshot.archive.filter((a) => a.kind === 'event').length;
  const eras = sections.filter((s) => s.rows.length).map((s) => ({ era: s.era.name, eraId: s.era.id, events: s.rows.map((r) => getArchive(r.event.id)!) }));
  return { eras, hidden: total - eras.reduce((n, e) => n + e.events.length, 0) };
}

/* ------------------------------------------------------------------ */
/* Navigation, assets, search                                          */
/* ------------------------------------------------------------------ */

export function hrefFor(ref: EntityRef): Href {
  if (ref.kind === 'character') return { pathname: '/characters/[id]', params: { id: ref.id } };
  if (ref.kind === 'jutsu') return { pathname: '/jutsu/[id]', params: { id: ref.id } };
  // History lives in the Living Timeline.
  if (ref.kind === 'event') return { pathname: '/timeline/event/[id]', params: { id: ref.id } };
  if (ref.kind === 'era') return { pathname: '/timeline/era/[id]', params: { id: ref.id } };
  return { pathname: '/archive/[kind]/[id]', params: { kind: ref.kind, id: ref.id } };
}

/** Asset manifest lookup. Only approved, licensed assets are ever returned. */
const recordsCache = new WeakMap<object, ImageRecord[]>();
/**
 * Every image record: bundled ones first, then remote manifest entries. The
 * same array is returned for the same snapshot (a new snapshot from sync
 * gets a new one), so the per-entity index in media.ts is built only once.
 */
export function imageRecords(): ImageRecord[] {
  const assets = content().snapshot.assets as ImageRecord[];
  let all = recordsCache.get(assets);
  if (!all) {
    all = [...localImages, ...assets];
    recordsCache.set(assets, all);
  }
  return all;
}

/** The best revealed image to stand for an entity in a placement, if any. */
export function coverImage(ref: EntityRef, placement: CoverRole, progress: ReaderProgress): ImageRecord | undefined {
  return imagesFor(imageRecords(), ref, COVER_FALLBACK[placement], progress, !!getVisibleEntity(ref, progress))[0];
}

/** Revealed images for a gallery, plus how many are withheld at this spoiler setting. */
export function galleryImages(ref: EntityRef, progress: ReaderProgress): { images: ImageRecord[]; withheld: number } {
  const visible = !!getVisibleEntity(ref, progress);
  return { images: imagesFor(imageRecords(), ref, GALLERY_ROLES, progress, visible), withheld: withheldCount(imageRecords(), ref, progress, visible) };
}

export function totalEntities(): number {
  const s = content().snapshot;
  return s.characters.length + s.jutsu.length + s.archive.length;
}

const docsCache = new WeakMap<object, SearchDoc[]>();
/** Search documents built once per snapshot. Filtering happens at query time. */
export function searchDocs(): SearchDoc[] {
  const s = content().snapshot;
  const cached = docsCache.get(s);
  if (cached) return cached;
  const out: SearchDoc[] = [];
  for (const c of s.characters) {
    out.push({
      ref: { kind: 'character', id: c.id }, title: c.name, subtitle: c.tagline, gate: c.gate, gateStatus: c.gateStatus,
      terms: [{ value: c.name }, ...(c.romaji ? [{ value: c.romaji }] : []), ...(c.nameJp ? [{ value: c.nameJp }] : []), ...c.aliases],
    });
  }
  for (const j of s.jutsu) {
    out.push({
      ref: { kind: 'jutsu', id: j.id }, title: j.name, subtitle: j.tagline, gate: j.gate, gateStatus: j.gateStatus,
      terms: [{ value: j.name }, ...(j.nameJp ? [{ value: j.nameJp }] : []), ...(j.aliases ?? [])],
    });
  }
  const eras = new Map(s.archive.filter((a) => a.kind === 'era').map((a) => [a.id, a.name]));
  const people = new Map<string, { name: string; gate?: SpoilerGate }>([
    ...s.characters.map((c) => [`character:${c.id}`, { name: c.name, gate: c.gate }] as const),
    ...s.archive.map((a) => [`${a.kind}:${a.id}`, { name: a.name, gate: a.gate }] as const),
  ]);
  const later = (a?: SpoilerGate, b?: SpoilerGate) => (!a ? b : !b ? a : a.manga >= b.manga ? a : b);
  for (const a of s.archive) {
    const terms: SearchDoc['terms'] = [{ value: a.name }, ...(a.nameJp ? [{ value: a.nameJp }] : []), ...(a.aliases ?? [])];
    // Historical events are also found through the people and groups involved,
    // and the hit says how ("Madara Uchiha — Leader"). Each term carries the
    // stricter of the fact's gate and the person's own, so a name never leaks.
    for (const p of a.history?.participants ?? []) {
      const who = people.get(`${p.value.ref.kind}:${p.value.ref.id}`);
      if (!who) continue;
      const gate = later(p.gate, who.gate);
      terms.push({ value: `${who.name} — ${ROLE[p.value.role]}`, gate, gateStatus: p.gateStatus });
    }
    const era = a.era ? eras.get(a.era) : undefined;
    out.push({
      ref: { kind: a.kind, id: a.id }, title: a.name,
      subtitle: a.kind === 'event' && era ? `${era} · ${a.tagline}` : a.tagline,
      gate: a.gate, gateStatus: a.gateStatus, terms,
    });
  }
  docsCache.set(s, out);
  return out;
}

/** Deterministic daily pick among entities the reader may see. */
export function discoveryOfTheDay(progress: ReaderProgress, date = new Date()): AnyEntity {
  const day = Math.floor(date.getTime() / 86_400_000);
  const snapshot = content().snapshot;
  // Home renders this often; building the pool walks every entity, so the
  // last answer is kept until the day, the progress or the content changes.
  const last = lastDiscovery;
  if (last && last.day === day && last.progress === progress && last.snapshot === snapshot) return last.pick;
  const pool: AnyEntity[] = [
    ...listCharacters(progress), ...listJutsu(progress),
    ...snapshot.archive.filter((a) => isFactRevealed(a, progress)),
  ];
  const pick = pool[day % pool.length];
  lastDiscovery = { day, progress, snapshot, pick };
  return pick;
}
let lastDiscovery: { day: number; progress: ReaderProgress; snapshot: unknown; pick: AnyEntity } | undefined;

export function refOf(e: AnyEntity): EntityRef {
  if ('debut' in e) return { kind: 'character', id: e.id };
  if ('classification' in e) return { kind: 'jutsu', id: e.id };
  return { kind: e.kind, id: e.id };
}
