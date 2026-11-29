import { refOf, type AnyEntity } from '@/database/repository';
import type { EntityKind, ReaderProgress } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { reveal } from '@/features/spoilers/spoilers';
import { markFor } from '@/utils/mark';

/** Presentation helpers over shared entities. Every text goes through the shared spoiler rule. */

export const KIND_SINGULAR: Record<EntityKind, string> = {
  character: 'Character', jutsu: 'Jutsu', clan: 'Clan', village: 'Village',
  organization: 'Organization', location: 'Location', event: 'Historical event', era: 'Historical era',
};

/** The entity's opening paragraphs that the reader may see. */
export function openingOf(e: AnyEntity, progress: ReaderProgress): string[] {
  if ('intro' in e) return reveal(e.intro, progress);
  if ('description' in e) return reveal(e.description, progress);
  return reveal(e.overview, progress);
}

export const blurbOf = (e: AnyEntity, progress: ReaderProgress): string | undefined => openingOf(e, progress)[0];

export const markOf = (e: AnyEntity): string => markFor(e.nameJp, elements[e.element].kanji);

export const keyOf = (e: AnyEntity): string => { const r = refOf(e); return `${r.kind}:${r.id}`; };
