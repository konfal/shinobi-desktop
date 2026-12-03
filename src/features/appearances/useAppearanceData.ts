import { useMemo } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import { editorialChapters } from '@/database/manga/archive';
import { getVisibleEntity } from '@/database/repository';
import type { Character, ReaderProgress } from '@/database/types';
import { useUser } from '@/store/user';

import { buildAppearanceIndex, compareAppearances, debutRecords, scopeFor, type AppearanceIndex } from './model';
import { DEFAULT_SELECTION, useAppearances } from './store';

/**
 * The index is built once per editorial layer (700 chapters, ~4,400 listings)
 * and character snapshot: every screen and re-render reads the same one
 * instead of re-scanning the dataset. Both only change in tests, the admin
 * preview and a content update.
 */
let cached: { first: unknown; size: number; characters: unknown; index: AppearanceIndex } | null = null;
export function appearanceIndex(): AppearanceIndex {
  const chapters = editorialChapters();
  const characters = content().snapshot.characters;
  if (!cached || cached.first !== chapters[0] || cached.size !== chapters.length || cached.characters !== characters) {
    cached = { first: chapters[0], size: chapters.length, characters, index: buildAppearanceIndex(chapters, debutRecords(characters)) };
  }
  return cached.index;
}

const visibleCharacter = (id: string, progress: ReaderProgress) => getVisibleEntity({ kind: 'character', id }, progress) as Character | undefined;

/** The reader's selection as shown: their own picks, or the defaults, minus anyone beyond their spoiler setting. */
export function useSelection(): string[] {
  const progress = useUser((s) => s.progress);
  const selected = useAppearances((s) => s.selected);
  const version = useContentVersion();
  return useMemo(
    () => (selected ?? [...DEFAULT_SELECTION]).filter((id) => !!visibleCharacter(id, progress)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-filtered when the snapshot changes
    [selected, progress, version],
  );
}

/** Everything the Appearances screen draws, memoised on the selection and the spoiler setting. */
export function useAppearanceData() {
  const progress = useUser((s) => s.progress);
  const version = useContentVersion();
  const selection = useSelection();
  const index = appearanceIndex();
  const scope = useMemo(() => scopeFor(index, progress), [index, progress]);
  const comparison = useMemo(() => compareAppearances(index, selection, progress, scope), [index, selection, progress, scope]);
  const characters = useMemo(() => {
    const m = new Map<string, Character>();
    for (const id of selection) {
      const c = visibleCharacter(id, progress);
      if (c) m.set(id, c);
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read when the snapshot changes
  }, [selection, progress, version]);
  return { progress, selection, scope, comparison, characters };
}
