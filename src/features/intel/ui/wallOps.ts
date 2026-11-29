import type { ItemRef } from '../engine/schema';
import { pin } from '../engine/wall';
import { getCase } from '../cases';
import { useIntel } from '../store';

/** Pins a card from anywhere in the case (inspector, dossiers, map). */
export function pinToWall(caseId: string, ref: ItemRef) {
  const spec = getCase(caseId);
  if (!spec) return;
  useIntel.getState().run(caseId, (s) => pin(spec, s, ref));
}
