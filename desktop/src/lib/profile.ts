import { getVisibleEntity, hiddenRelationships, membersOf, participantsOf, relationshipsFor, usersOf, type AnyEntity, type RelationView } from '@/database/repository';
import { currentRank, isInformative, PERIOD_LABEL, rankLabel, rankQualifier, rankTimeline } from '@/database/ranks';
import type { ArchiveEntry, Character, Gated, Jutsu, JutsuClass, NatureKey, RankRecord, ReaderProgress } from '@/database/types';
import type { ElementKey } from '@/design-system/tokens';
import { awaitingVerification, hiddenByProgress, hiddenCount, reveal, shownButUnverified } from '@/features/spoilers/spoilers';

/**
 * View models for record pages. Every field is passed through the shared
 * spoiler rules; the hidden / awaiting-verification / shown-unverified
 * counts follow exactly the rules of the mobile profile screens
 * (features/characters/CharacterProfile.tsx, features/jutsu/JutsuProfile.tsx,
 * app/archive/[kind]/[id].tsx), so both platforms disclose the same things.
 */

export const NATURE: Record<NatureKey, { label: string; el: ElementKey; kanji: string }> = {
  fire: { label: 'Fire', el: 'fire', kanji: '火' },
  wind: { label: 'Wind', el: 'wind', kanji: '風' },
  lightning: { label: 'Lightning', el: 'lightning', kanji: '雷' },
  earth: { label: 'Earth', el: 'earth', kanji: '土' },
  water: { label: 'Water', el: 'water', kanji: '水' },
  yin: { label: 'Yin', el: 'neutral', kanji: '陰' },
  yang: { label: 'Yang', el: 'neutral', kanji: '陽' },
};

export const JUTSU_CLASS: Record<JutsuClass, string> = {
  ninjutsu: 'Ninjutsu', genjutsu: 'Genjutsu', taijutsu: 'Taijutsu', dojutsu: 'Dōjutsu', 'kekkei-genkai': 'Kekkei genkai',
};

export interface Section { key: string; title: string; kanji: string; paragraphs: string[] }
export interface Fact { label: string; value: string; to?: AnyEntity; qualifier?: string }
export interface LinkedRole { entity: AnyEntity; role: string }

export interface CharacterView {
  intro: string[];
  aliases: string[];
  natures: NatureKey[];
  keyFacts: Fact[];
  facts: Fact[];
  sections: Section[];
  techniques: Jutsu[];
  relationships: (RelationView & { entity: AnyEntity })[];
  affiliations: LinkedRole[];
  events: AnyEntity[];
  rankHistory: RankRecord[];
  hidden: number;
  awaiting: number;
  shownUnverified: number;
  debut: string;
}

const visible = <T extends AnyEntity>(e: T | undefined): e is T => !!e;

export function characterView(c: Character, progress: ReaderProgress): CharacterView {
  const latest = currentRank(c, progress);
  const rank = latest && isInformative(latest) ? latest : undefined;
  const occupations = reveal(c.occupations, progress);
  const clan = c.clan && reveal([c.clan], progress)[0];
  const village = c.village && reveal([c.village], progress)[0];
  const clanE = clan ? getVisibleEntity({ kind: 'clan', id: clan }, progress) : undefined;
  const villageE = village ? getVisibleEntity({ kind: 'village', id: village }, progress) : undefined;

  const keyFacts: Fact[] = [];
  if (clanE) keyFacts.push({ label: 'Clan', value: clanE.name, to: clanE });
  if (villageE) keyFacts.push({ label: 'Village', value: villageE.name, to: villageE });
  if (rank) keyFacts.push({ label: 'Rank', value: rankLabel(rank), qualifier: [PERIOD_LABEL[rank.period], rankQualifier(rank)].filter(Boolean).join(' · ') });
  else if (occupations[0]) keyFacts.push({ label: 'Role', value: occupations[0] });

  const lists: Gated<unknown>[][] = [c.affiliations, c.natures, c.techniques, c.relationships, c.occupations, c.ranks ?? [], c.clan ? [c.clan] : [], c.village ? [c.village] : []];

  return {
    intro: reveal(c.intro, progress),
    aliases: reveal(c.aliases, progress),
    natures: reveal(c.natures, progress),
    keyFacts,
    facts: reveal(c.facts ?? [], progress).map((f) => ({ label: f.label, value: f.value })),
    sections: c.sections.map((s) => ({ key: s.key, title: s.title, kanji: s.kanji, paragraphs: reveal(s.paragraphs, progress) })).filter((s) => s.paragraphs.length),
    techniques: reveal(c.techniques, progress).map((id) => getVisibleEntity({ kind: 'jutsu', id }, progress) as Jutsu | undefined).filter(visible),
    relationships: relationshipsFor(c.id, progress).map((r) => ({ ...r, entity: getVisibleEntity(r.other, progress)! })).filter((r) => !!r.entity),
    affiliations: reveal(c.affiliations, progress).map((a) => ({ entity: getVisibleEntity(a.ref, progress)!, role: a.role })).filter((a) => !!a.entity),
    events: reveal(c.events, progress).map((id) => getVisibleEntity({ kind: 'event', id }, progress)).filter(visible),
    rankHistory: rankTimeline(c, progress, { includePostSeries: progress.mode === 'full' }),
    // Two disjoint counts: facts beyond the reader vs. facts awaiting a verified reveal point.
    hidden:
      hiddenCount(c.intro, progress) + hiddenCount(c.aliases, progress) + hiddenByProgress(c.techniques, progress) +
      Math.max(0, hiddenRelationships(c.id, progress) - awaitingVerification(c.relationships, progress)) + hiddenCount(c.events, progress) +
      c.sections.reduce((n, s) => n + hiddenCount(s.paragraphs, progress), 0),
    awaiting: lists.reduce((n, list) => n + awaitingVerification(list, progress), 0),
    shownUnverified: [...lists, c.facts ?? []].reduce((n, list) => n + shownButUnverified(list as Gated<unknown>[], progress), 0),
    debut: `First appearance: manga chapter ${c.debut.manga}${c.debut.anime ? ` · ${c.debut.anime.series === 'naruto' ? 'Naruto' : 'Shippuden'} episode ${c.debut.anime.episode}` : ''}`,
  };
}

/** In-depth sections with only the paragraphs the reader has reached; empty sections dropped. */
const sectionsView = (xs: Jutsu['sections'], progress: ReaderProgress): Section[] =>
  (xs ?? []).map((s) => ({ key: s.key, title: s.title, kanji: s.kanji, paragraphs: reveal(s.paragraphs, progress) })).filter((s) => s.paragraphs.length);
const sectionsHidden = (xs: Jutsu['sections'], progress: ReaderProgress) => (xs ?? []).reduce((n, s) => n + hiddenCount(s.paragraphs, progress), 0);

export interface JutsuView {
  aliases: string[];
  description: string[];
  facts: Fact[];
  sections: Section[];
  related: AnyEntity[];
  classes: string[];
  rank?: string;
  natures: NatureKey[];
  users: AnyEntity[];
  hidden: number;
}

export function jutsuView(j: Jutsu, progress: ReaderProgress): JutsuView {
  return {
    aliases: reveal(j.aliases ?? [], progress),
    description: reveal(j.description, progress),
    facts: reveal(j.facts ?? [], progress).map((f) => ({ label: f.label, value: f.value })),
    sections: sectionsView(j.sections, progress),
    related: reveal(j.related ?? [], progress).map((r) => getVisibleEntity(r, progress)).filter(visible),
    classes: j.classification.map((c) => JUTSU_CLASS[c]),
    rank: j.rank ? reveal([j.rank], progress)[0] : undefined,
    natures: j.natures,
    users: usersOf(j.id, progress),
    hidden: hiddenCount(j.description, progress) + hiddenCount(j.facts ?? [], progress) + sectionsHidden(j.sections, progress) + hiddenCount(j.related ?? [], progress),
  };
}

export interface ArchiveView {
  aliases: string[];
  overview: string[];
  sections: Section[];
  facts: Fact[];
  related: AnyEntity[];
  people: LinkedRole[];
  peopleLabel: string;
  hidden: number;
}

export function archiveView(a: ArchiveEntry, progress: ReaderProgress): ArchiveView {
  const people: LinkedRole[] = a.kind === 'event'
    ? participantsOf(a.id, progress).map((character) => ({ entity: character, role: 'Participant' }))
    : ['clan', 'village', 'organization'].includes(a.kind) ? membersOf(a.id, progress).map((m) => ({ entity: m.character, role: m.role })) : [];
  return {
    aliases: reveal(a.aliases ?? [], progress),
    overview: reveal(a.overview, progress),
    sections: sectionsView(a.sections, progress),
    facts: reveal(a.facts, progress).map((f) => ({ label: f.label, value: f.value })),
    related: reveal(a.related, progress).map((r) => getVisibleEntity(r, progress)).filter(visible),
    people,
    peopleLabel: a.kind === 'event' ? 'Participants' : 'Members',
    hidden: hiddenCount(a.overview, progress) + hiddenCount(a.related, progress) + hiddenCount(a.facts, progress) + sectionsHidden(a.sections, progress),
  };
}
