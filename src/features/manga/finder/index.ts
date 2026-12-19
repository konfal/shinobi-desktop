/**
 * Finder and archive wiring for the app: one memoised context per content
 * snapshot. Importing this module connects the archive's evidence layer and
 * the chapter assistant to the live content store.
 */
import { content } from '../../../database/contentStore.ts';
import { wireReader } from '../reader/wire.ts';
import { deriveEvidence } from '../../../database/manga/evidence.ts';

import type { ReaderProgress } from '../../../database/types.ts';
import { readerIndex, type QaContext } from '../qa/knowledge.ts';
import { documentSteps, readerSteps } from './documents.ts';
import { warmSemantic } from './localSemantic.ts';
import { prepareSteps } from './finder.ts';
import { defaultSemanticProvider } from './semantic.ts';
import { buildLexicon } from './vocabulary.ts';

export { findChapters, type FinderResult, type MatchItem, type Confidence, type GroupKind } from './finder.ts';
export { findMoment, type MomentResult } from '../qa/moments.ts';
export { askArchive, type ArchiveAnswer, type Citation, type Statement } from '../qa/engine.ts';

type Snap = ReturnType<typeof content>['snapshot'];
let last: { snap: Snap; ctx: QaContext } | null = null;

wireReader();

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
export function warmFinder(progress: ReaderProgress) {
  let cancelled = false;
  const snapshot = content().snapshot;
  const stopped = () => cancelled || content().snapshot !== snapshot;

  // Publish only complete stages. A foreground question joins preparation
  // instead of starting another synchronous pass over the same documents.
  function* build() {
    const ctx = finderContext();
    yield;
    const all = yield* documentSteps(ctx.evidence);
    const docs = yield* readerSteps(all, progress);
    yield* prepareSteps(docs);
    yield;
    readerIndex(ctx, progress);
    return ctx;
  }

  const steps = build();
  let timer: ReturnType<typeof setTimeout>;
  let resolve: (value: QaContext | undefined) => void;
  const ready = new Promise<QaContext | undefined>(done => { resolve = done; });
  function tick() {
    if (stopped()) { resolve(undefined); return; }
    try {
      const until = performance.now() + 6;
      do {
        const step = steps.next();
        if (step.done) {
          resolve(step.value);
          void warmSemantic(progress, step.value.evidence, stopped).catch(() => {});
          return;
        }
      } while (performance.now() < until);
      timer = setTimeout(tick, 0);
    } catch {
      // A question can still try the regular synchronous path if warming failed.
      resolve(undefined);
    }
  }
  timer = setTimeout(tick, 0);
  return {
    ready,
    cancel() {
      cancelled = true;
      clearTimeout(timer);
      resolve(undefined);
    },
  };
}
