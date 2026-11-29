/** Every investigation the division can assign, in assignment order. */
import type { CaseSpec } from '../engine/schema.ts';

import { case001 } from './case001.ts';

export const CASES: CaseSpec[] = [case001];

export function getCase(id: string): CaseSpec | undefined {
  return CASES.find((c) => c.id === id);
}
