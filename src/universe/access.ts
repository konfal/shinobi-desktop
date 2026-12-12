import { isBorutoRevealed, type BorutoProgress } from '../boruto/content/spoilers.ts';
import type { EntityRef, ReaderProgress } from '../database/types.ts';

/**
 * The narrative dependency between the two universes, in one place.
 *
 * Boruto is set after Naruto ends and assumes it: who survived, who leads
 * the village, who married whom. So Boruto opens only once the reader has
 * turned Naruto spoiler protection off. This is a permission, not progress:
 * nothing here marks a Naruto chapter or episode as read, and neither
 * universe's own settings are ever changed by it.
 *
 * Each universe keeps its own spoiler engine (features/spoilers for Naruto,
 * boruto/content/spoilers for Boruto); this module only composes them where
 * the two meet (the Boruto door and links between the same person in both).
 */

/** Naruto spoiler protection is on whenever the reader has not chosen "Off". */
export function narutoProtected(naruto: ReaderProgress): boolean {
  return naruto.mode !== 'full';
}

export type BorutoAccess = { open: true } | { open: false; reason: 'naruto-protection' };

/** Whether the Boruto universe may be shown at all. */
export function borutoAccess(naruto: ReaderProgress): BorutoAccess {
  return narutoProtected(naruto) ? { open: false, reason: 'naruto-protection' } : { open: true };
}

type Kind = EntityRef['kind'];

/**
 * A Boruto record's Naruto-universe self (same canonical identity), if the
 * reader's Naruto settings reveal it. `lookup` is the Naruto spoiler engine's
 * visible-entity reader (getVisibleEntity), passed in so this stays testable.
 */
export function narutoCounterpart<T>(
  entry: { canonical?: EntityRef | { kind: string; id: string } },
  naruto: ReaderProgress,
  lookup: (ref: EntityRef, progress: ReaderProgress) => T | undefined,
  kinds?: readonly Kind[],
): { ref: EntityRef; entity: T } | undefined {
  const ref = entry.canonical as EntityRef | undefined;
  if (!ref || (kinds && !kinds.includes(ref.kind))) return undefined;
  const entity = lookup(ref, naruto);
  return entity ? { ref, entity } : undefined;
}

/**
 * A Naruto record's Boruto-universe self. Shown only when Boruto is open
 * (Naruto protection off: the mere existence of a later self says who lives
 * on) and the Boruto record is revealed at the reader's Boruto settings.
 */
export function borutoCounterpart<E extends { kind: string; gate?: Parameters<typeof isBorutoRevealed>[0]; canonical?: { kind: string; id: string } }>(
  ref: EntityRef,
  naruto: ReaderProgress,
  boruto: BorutoProgress,
  catalogue: readonly E[],
  kinds?: readonly string[],
): E | undefined {
  if (!borutoAccess(naruto).open) return undefined;
  const e = catalogue.find((x) => x.canonical?.kind === ref.kind && x.canonical.id === ref.id && (!kinds || kinds.includes(x.kind)));
  return e && isBorutoRevealed(e.gate, boruto) ? e : undefined;
}
