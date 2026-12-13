/**
 * Finder and archive wiring for the app: one memoised context per content
 * snapshot. Importing this module connects the archive's evidence layer and
 * the chapter assistant to the live content store.
 */
import { content } from '../../../database/contentStore.ts';
import { setSnapshotProvider } from '../../../database/manga/archive.ts';
import { deriveEvidence } from '../../../database/manga/evidence.ts';

import { setNameLookup } from '../ask.ts';
import type { ReaderProgress } from '../../../database/types.ts';
import { readerIndex, type QaContext } from '../qa/knowledge.ts';
import { allDocuments, readerDocuments } from './documents.ts';
import { warmSemantic } from './localSemantic.ts';
import { prepare } from './finder.ts';
import { defaultSemanticProvider } from './semantic.ts';
import { buildLexicon } from './vocabulary.ts';

export { findChapters, type FinderResult, type MatchItem, type Confidence, type GroupKind } from './finder.ts';
export { findMoment, type MomentResult } from '../qa/moments.ts';
export { askArchive, type ArchiveAnswer, type Citation, type Statement } from '../qa/engine.ts';

type Snap = ReturnType<typeof content>['snapshot'];
let last: { snap: Snap; ctx: QaContext } | null = null;

setSnapshotProvider(() => content().snapshot);
setNameLookup((id) => content().characters.get(id)?.name ?? id);

/**
 * The context both the Finder and the archive's question engine run on. Built
 * once per content snapshot; documents and indexes are cached per spoiler
 * setting inside it, so no query rebuilds the knowledge base.
 */
export function finderContext(): QaContext {
  const snap = content().snapshot;
  if (last?.snap === snap) return last.ctx;
  const ctx: QaContext = { lexicon: buildLexicon(snap), evidence: deriveEvidence(snap), semantic: defaultSemanticProvider(), snapshot: snap };
  last = { snap, ctx };
  return ctx;
}

/** Whether results can use the remote semantic layer (for honest UI copy). */
export const semanticConfigured = () => !!finderContext().semantic;

/**
 * Builds the reader's documents and indexes ahead of the first question (the
 * one-off cost of a cold start), off the interaction path. Safe to call often:
 * everything it builds is cached per content snapshot and spoiler setting.
 */
export function warmFinder(progress: ReaderProgress): () => void {
  let cancelled = false;
  const timer = setTimeout(() => {
    const ctx = finderContext();
    prepare(readerDocuments(allDocuments(ctx.evidence), progress));
    readerIndex(ctx, progress);
    // Meaning vectors for the reader's documents, in small batches after the index.
    void warmSemantic(progress, ctx.evidence, () => cancelled);
  }, 0);
  return () => { cancelled = true; clearTimeout(timer); };
}
