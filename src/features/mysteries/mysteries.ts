/**
 * Spoiler-filtered view of the Mystery Archives. A file appears only when its
 * anchors are revealed; each line only when its own gate and every entity in
 * its basis are revealed. Links are kept only to entities the reader may see.
 */
import { MYSTERIES, type Claim, type Mystery } from '../../database/content/mysteries.ts';
import type { ContentSnapshot, EntityRef, ReaderProgress } from '../../database/types.ts';
import { isFactRevealed } from '../spoilers/spoilers.ts';

export interface MysteryView {
  mystery: Mystery;
  context: Claim[];
  established: Claim[];
  open: Claim[];
  theories: Claim[];
  related: EntityRef[];
  /** Lines withheld at this spoiler setting (shown as a count, never as text). */
  hidden: number;
}

function revealer(snapshot: ContentSnapshot, progress: ReaderProgress) {
  const visible = new Set<string>();
  for (const e of [...snapshot.characters, ...snapshot.jutsu]) if (isFactRevealed(e, progress)) visible.add(`${'techniques' in e ? 'character' : 'jutsu'}:${e.id}`);
  for (const a of snapshot.archive) if (isFactRevealed(a, progress)) visible.add(`${a.kind}:${a.id}`);
  return (r: EntityRef) => visible.has(`${r.kind}:${r.id}`);
}

export function viewMysteries(snapshot: ContentSnapshot, progress: ReaderProgress, all: Mystery[] = MYSTERIES): MysteryView[] {
  const seen = revealer(snapshot, progress);
  const ok = (cl: Claim) => isFactRevealed(cl, progress) && cl.basis.every(seen);
  return all
    .filter((m) => m.anchor.every(seen))
    .map((m) => {
      const lines = [m.context, m.established, m.open, m.theories];
      const total = lines.reduce((n, l) => n + l.length, 0);
      const view = {
        mystery: m,
        context: m.context.filter(ok),
        established: m.established.filter(ok),
        open: m.open.filter(ok),
        theories: m.theories.filter(ok),
        related: m.related.filter(seen),
      };
      const shown = view.context.length + view.established.length + view.open.length + view.theories.length;
      return { ...view, hidden: total - shown };
    });
}

/** Every entity referenced anywhere, for integrity checks. */
export function referencedEntities(all: Mystery[] = MYSTERIES): EntityRef[] {
  return all.flatMap((m) => [...m.anchor, ...m.related, ...[m.context, m.established, m.open, m.theories].flat().flatMap((c) => c.basis)]);
}
