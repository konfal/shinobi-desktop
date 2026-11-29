/**
 * Every SHINOBI Original Scenario, by experience. Scenarios are fiction: this
 * module must never be imported by src/database (scenario.test.ts checks).
 */
import type { Investigation, Scenario, Trial } from '../schema.ts';

import { emptyCart } from './emptyCart.ts';
import { fogBridge } from './fogBridge.ts';

export const INVESTIGATIONS: Investigation[] = [emptyCart];
export const TRIALS: Trial[] = [fogBridge];
export const SCENARIOS: Scenario[] = [...INVESTIGATIONS, ...TRIALS];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
