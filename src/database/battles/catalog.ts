/**
 * The battle catalogue as the app sees it: the bundled editorial file,
 * validated once, with anything not ready for readers left out.
 *
 * Invalid content never crashes the app (the tests and `battles:check`
 * report it); a battle with validation errors is simply not shown.
 */
import { battleFileSchema, READER_STATUSES, type Battle, type BattleFile } from './schema.ts';

import { battleData } from './content/battles.generated.ts';

let file: BattleFile = load(battleData);
let blocked = new Set<string>();

function load(raw: unknown): BattleFile {
  const parsed = battleFileSchema.safeParse(raw);
  return parsed.success ? parsed.data : { version: 1, battles: [] };
}

/** Every battle a reader may be shown (status-wise; spoiler gating is applied by the view model). */
export function readerBattles(): Battle[] {
  return file.battles.filter((b) => READER_STATUSES.includes(b.editorial.status) && !blocked.has(b.id));
}

export function allBattles(): Battle[] {
  return file.battles;
}

export function battleById(id: string): Battle | undefined {
  return readerBattles().find((b) => b.id === id);
}

/** Battles whose validation failed; set at start-up by the content layer and in tests. */
export function setBlocked(ids: Iterable<string>): void {
  blocked = new Set(ids);
}

/** Test / dashboard-preview hook: replace the catalogue. */
export function setBattleFile(raw: unknown): void {
  file = battleFileSchema.parse(raw);
  blocked = new Set();
}
