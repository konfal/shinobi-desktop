import { useMemo } from 'react';

import { readerBattles } from '@/database/battles/catalog';
import { useContentVersion } from '@/database/contentStore';
import { titleFor } from '@/database/manga/catalog';
import { getEntity } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import { useUser } from '@/store/user';

import type { EntityInfo, Lookup } from './model';

/** Entity lookup for the view model: the app's own repository, nothing copied. */
export const lookup: Lookup = (ref: EntityRef) => getEntity(ref) as EntityInfo | undefined;

export const chapterTitle = (n: number) => titleFor(n).title;

/**
 * The battles a reader may be shown (review or later), with the reader's
 * progress. Recomputed when the content snapshot or the spoiler setting changes.
 */
export function useBattles() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuilt when the snapshot changes
  const battles = useMemo(() => readerBattles(), [version]);
  return { battles, progress };
}
