import type { Chapter } from '../../../database/manga/archive.ts';
import { activeMasks, isMasked, relatedChapters } from '../../../database/manga/archive.ts';
import type { EvidenceLink } from '../../../database/manga/evidence.ts';
import type { ChapterContent, ChapterEvent, EventRole, Involvement } from '../../../database/manga/schema.ts';
import type { EntityRef, ReaderProgress } from '../../../database/types.ts';

export const sectionNames = ['Overview', 'Story', 'Explore', 'Context'] as const;
export type Section = (typeof sectionNames)[number];
export const roles: Record<EventRole, string> = {
  introduced: 'Begins here',
  continues: 'Continues',
  occurs: '',
  resolved: 'Concludes here',
  referenced: 'Recalled',
};
export function momentKind(e: ChapterEvent) {
  const name = e.eventType.replace('-', ' ');
  const kind = name === 'other' ? '' : name[0].toUpperCase() + name.slice(1);
  return [
    e.importance === 'critical' ? 'Key moment' : kind,
    roles[e.eventRole] || (e.importance === 'critical' ? kind : ''),
  ]
    .filter(Boolean)
    .join(' · ');
}
export const involvement: Record<Involvement, string> = {
  appears: 'In the story',
  discussed: 'Discussed',
  mentioned: 'Mentioned',
  historicallyReferenced: 'Historical references',
};
export const relation: Record<string, string> = {
  continuation: 'Continues in',
  'earlier-context': 'Earlier context',
  'later-consequence': 'Later consequence',
  'same-event': 'Same event',
  'same-character': 'Same character',
  'same-battle': 'Same battle',
  'same-revelation': 'Same revelation',
  thematic: 'Same theme',
};

export type LinkInfo = { name: string; ref?: EntityRef; detail?: string };
export type RecordLink = LinkInfo & { ref: EntityRef };
export type Lookup = (ref: EntityRef) => RecordLink | undefined;
export type CastMember = LinkInfo & { group: Involvement; moments: ChapterEvent[] };
export type Connection = RecordLink & { references: EvidenceLink[]; topics: string[] };
export const keyOf = (ref: EntityRef) => ref.kind + ':' + ref.id;
const distinct = <T>(a: T[]) => [...new Set(a)];
const defined = <T>(a: T | undefined): a is T => a !== undefined;

export function verification(c: ChapterContent) {
  const checked =
    (c.contentStatus === 'published' || c.contentStatus === 'verified') &&
    !!c.provenance.verifiedBy?.trim() &&
    !!c.provenance.lastVerifiedAt;
  return checked ? 'Editor verified' : 'Awaiting editorial review';
}
export function sources(c: ChapterContent) {
  return c.provenance.sources.map((s) => {
    const name = /^(SHINOBI chapter index)/i.test(s.name)
      ? 'SHINOBI chapter index'
      : s.name.replace(/\s*\([^)]*[/\\][^)]*\.(?:ts|json|js)\)/gi, '').trim();
    return { name, url: s.url && /^https?:\/\//i.test(s.url) ? s.url : undefined, usedFor: s.usedFor };
  });
}

/** Only re-resolve references for one visible chapter. Masked people have no entity,
 * navigation target, portrait, archive reference or discoverable real name. */
export function buildStory(ch: Chapter, progress: ReaderProgress, resolve: Lookup) {
  const c = ch.content;
  const events = c?.events ?? [];
  const masks = new Map<string, string>();
  for (const e of events) for (const [id, label] of activeMasks(e, progress)) masks.set(id, label);
  for (const x of c?.characters ?? [])
    if (x.mask && isMasked(x.mask, progress)) masks.set(x.characterId, x.mask.shownAs);
  const links = new Map<string, RecordLink | undefined>();
  const lookup = (ref: EntityRef) => {
    const key = keyOf(ref);
    if (!links.has(key)) links.set(key, ref.kind === 'character' && masks.has(ref.id) ? undefined : resolve(ref));
    return links.get(key);
  };
  const person = (id: string): LinkInfo | undefined =>
    masks.has(id) ? { name: masks.get(id)! } : lookup({ kind: 'character', id });
  const technique = (id: string) => lookup({ kind: 'jutsu', id });
  const people = (c?.characters ?? []).flatMap<CastMember>((x) => {
    const item = person(x.characterId);
    return item
      ? [{ ...item, group: x.involvement, moments: events.filter((e) => e.characterIds.includes(x.characterId)) }]
      : [];
  });
  const groups = (Object.keys(involvement) as Involvement[])
    .map((group) => ({
      group,
      label: involvement[group],
      members: people.filter((p) => p.group === group),
    }))
    .filter((group) => group.members.length);
  const moments = events.map((e, i) => ({
    e,
    number: i + 1,
    people: distinct(e.characterIds).map(person).filter(defined),
    techniques: distinct(e.jutsuIds).map(technique).filter(defined),
  }));
  const places = distinct([...(c?.locationIds ?? []), ...events.flatMap((e) => e.locationIds)])
    .map((id) => lookup({ kind: 'village', id }) ?? lookup({ kind: 'location', id }))
    .filter(defined);
  const techniques = distinct([...(c?.jutsuIds ?? []), ...events.flatMap((e) => e.jutsuIds)])
    .map(technique)
    .filter(defined)
    .map((t) => ({ ...t, moments: events.filter((e) => e.jutsuIds.includes(t.ref.id)) }));
  const refs = new Map<string, Connection>();
  for (const e of ch.evidence) {
    const item = lookup(e.source);
    if (
      !item ||
      e.characterIds.some((id) => !lookup({ kind: 'character', id })) ||
      e.jutsuIds.some((id) => !technique(id))
    )
      continue;
    const key = keyOf(item.ref);
    const group: Connection = refs.get(key) ?? { ...item, references: [], topics: [] };
    group.references.push(e);
    const topic = e.where.replace(/^(Profile|Timeline) · /, '');
    if (!group.topics.includes(topic)) group.topics.push(topic);
    refs.set(key, group);
  }
  const connections = [...refs.values()];
  const timeline = connections.filter((x) => x.ref.kind === 'event' || x.ref.kind === 'era');
  const related = relatedChapters(ch.number, progress, Infinity);
  const keys = moments.filter((m) => m.e.importance === 'critical');
  return { ch, people, groups, moments, places, techniques, connections, timeline, related, keys, masks };
}
export type Story = ReturnType<typeof buildStory>;
export type Moment = Story['moments'][number];

export function sectionsFor(story: Story, extras: boolean): Section[] {
  return sectionNames.filter((s) => {
    switch (s) {
      case 'Overview':
        return true;
      case 'Story':
        return !!story.moments.length;
      case 'Explore':
        return !!(
          extras ||
          story.groups.length ||
          story.techniques.length ||
          story.places.length ||
          story.timeline.length
        );
      case 'Context':
        return !!(story.ch.content || story.related.length || story.connections.length);
    }
  });
}

/** Bound ephemeral return state. No text, pictures or identity data are retained.
 * Reopening at a different gate or snapshot cannot restore a previous disclosure. */
export function createReadingMemory(cap = 40) {
  const saved = new Map<string, { expanded: string[]; offset: number; anchor: string; within: number }>();
  return {
    read: (key: string) => saved.get(key),
    write(key: string, value: NonNullable<ReturnType<typeof saved.get>>) {
      saved.delete(key);
      saved.set(key, value);
      while (saved.size > cap) saved.delete(saved.keys().next().value!);
    },
  };
}
export const readingMemory = createReadingMemory();
export function readingKey(n: number, p: ReaderProgress, version: number) {
  return [version, n, p.mode, p.mode === 'manga' ? p.chapter : p.mode === 'anime' ? p.series + p.episode : ''].join(
    '/',
  );
}
