import type { EntityKey } from '@/features/journal/model/types';
import { getJournal, useJournalQuery } from '@/features/journal/state/journal';

import { LinkButton } from './Button';

/**
 * "Save to Journal" for any SHINOBI record (mobile features/journal/ui/SaveToJournalButton).
 * Opens the save screen; shows "In Journal" once the record is saved.
 */
export function SaveToJournal({ entity }: { entity: EntityKey }) {
  const saved = useJournalQuery((s) => !!s.referenceByKey(entity), [entity.kind, entity.id], false);
  if (!getJournal()) return null;
  return (
    <LinkButton to={{ name: 'journal-save', kind: entity.kind, id: entity.id }} variant="ghost" icon="journal" className={saved ? 'btn--sealed' : undefined}>
      {saved ? 'In Journal' : 'Save to Journal'}
    </LinkButton>
  );
}
