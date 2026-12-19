import { useMemo } from 'react';
import { readerBattles } from '@/database/battles/catalog';
import { useContentVersion } from '@/database/contentStore';
import { getChapter } from '@/database/manga/archive';
import { illustrations } from '@/database/manga/art';
import { coverImage, getVisibleEntity, imageRecords } from '@/database/repository';
import type { EntityRef, ReaderProgress } from '@/database/types';
import { cardOf, isBattleVisible } from '@/features/battles/model';
import { chapterFactVisible } from '@/database/manga/visibility';
import { useUser } from '@/store/user';
import { buildStory, keyOf, readingKey, sectionsFor, type RecordLink, type Story } from './story';
import { wireReader } from './wire';

wireReader();

function linkedGroups(story: Story, progress: ReaderProgress) {
  const groups = new Map<string, RecordLink & { members: string[] }>();
  for (const person of story.people) {
    if (!person.ref || person.group !== 'appears') continue;
    const c = getVisibleEntity(person.ref, progress);
    if (!c || !('affiliations' in c)) continue;
    const add = (ref: EntityRef) => {
      if (ref.kind !== 'clan' && ref.kind !== 'organization') return;
      const record = getVisibleEntity(ref, progress);
      if (!record) return;
      const key = keyOf(ref);
      const group = groups.get(key) ?? { ref, name: record.name, members: [] as string[] };
      if (!group.members.includes(person.name)) group.members.push(person.name);
      groups.set(key, group);
    };
    // Only attach a group when the underlying membership explicitly cites this chapter.
    for (const a of c.affiliations)
      if (chapterFactVisible(a, progress) && a.cites?.some((x) => x.chapter === story.ch.number && x.canon === 'manga'))
        add(a.value.ref);
    if (
      c.clan &&
      chapterFactVisible(c.clan, progress) &&
      c.clan.cites?.some((x) => x.chapter === story.ch.number && x.canon === 'manga')
    )
      add({ kind: 'clan', id: c.clan.value });
  }
  return [...groups.values()];
}

function resolve(ch: Story['ch'], progress: ReaderProgress) {
  const lookup = (ref: EntityRef) => getVisibleEntity(ref, progress);
  const story = buildStory(ch, progress, (ref) => {
    const item = lookup(ref);
    if (!item) return;
    const detail =
      ref.kind === 'jutsu' && 'description' in item && Array.isArray(item.description)
        ? item.description.find((x) => chapterFactVisible(x, progress))?.value
        : undefined;
    return { name: item.name, ref, detail: typeof detail === 'string' ? detail : undefined };
  });
  const groups = linkedGroups(story, progress);
  const battles = readerBattles()
    .filter(
      (b) =>
        b.sources.some((s) => s.medium === 'manga' && s.chapter === ch.number) &&
        isBattleVisible(b, progress) &&
        !b.participants.some((x) => story.masks.has(x.character)),
    )
    .map((b) => cardOf(b, progress, lookup));
  const art = ch.content ? illustrations(ch.content, progress, imageRecords()) : [];
  // A contact sheet explicitly shows the cast, never a stand-in for a scene.
  const portraits = [];
  if (!art.some((a) => a.slot.key === 'intro')) {
    // Prefer cast members foregrounded in the authored summary. Preserve
    // the editor's ordering for ties, and never change the actual roster.
    const counts = new Map<string, number>();
    for (const word of ch.content?.summary.split(/[\s,'’".!?:()]+/) ?? []) {
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
    const panel = story.people
      .filter((p) => p.ref && p.group === 'appears')
      .map((person) => ({
        person,
        mentions: counts.get(person.name.split(' ')[0]) ?? 0,
      }))
      .sort((a, b) => b.mentions - a.mentions);
    for (const { person } of panel) {
      if (!person.ref) continue;
      const file = coverImage(person.ref, 'portrait', progress);
      if (file) portraits.push({ name: person.name, ref: person.ref, file });
      if (portraits.length === 4) break;
    }
  }
  const sections = sectionsFor(story, !!(groups.length || battles.length));
  return { ...story, affiliations: groups, battles, art, portraits, sections, progress };
}

export type Reader = ReturnType<typeof resolve>;
export function useReader(n: number) {
  const progress = useUser((s) => s.progress);
  const version = useContentVersion();
  const key = readingKey(n, progress, version);
  return useMemo(() => {
    const access = getChapter(n, progress);
    return { key, status: access.status, reader: access.status === 'ok' ? resolve(access.chapter, progress) : null };
  }, [n, progress, key]);
}
