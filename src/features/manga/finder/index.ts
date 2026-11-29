/**
 * Finder and archive wiring for the app: one memoised context per content
 * snapshot. Importing this module connects the archive's evidence layer and
 * the chapter assistant to the live content store.
 */
import { content } from '../../../database/contentStore.ts';
import { setSnapshotProvider } from '../../../database/manga/archive.ts';
import { deriveEvidence } from '../../../database/manga/evidence.ts';

import { setNameLookup } from '../ask.ts';
import type { FinderContext } from './finder.ts';
import { defaultSemanticProvider } from './semantic.ts';
import { buildLexicon } from './vocabulary.ts';

export { findChapters, type FinderResult, type MatchItem, type Confidence, type GroupKind } from './finder.ts';

type Snap = ReturnType<typeof content>['snapshot'];
let last: { snap: Snap; ctx: FinderContext } | null = null;

setSnapshotProvider(() => content().snapshot);
setNameLookup((id) => content().characters.get(id)?.name ?? id);

export function finderContext(): FinderContext {
  const snap = content().snapshot;
  if (last?.snap === snap) return last.ctx;
  const ctx: FinderContext = { lexicon: buildLexicon(snap), evidence: deriveEvidence(snap), semantic: defaultSemanticProvider() };
  last = { snap, ctx };
  return ctx;
}

/** Whether results can use the remote semantic layer (for honest UI copy). */
export const semanticConfigured = () => !!finderContext().semantic;
