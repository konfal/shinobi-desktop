import type { Enrichment } from '../../enrich.ts';

import { clans } from './clans.ts';
import { villages } from './villages.ts';
import { organizations } from './organizations.ts';
import { teams } from './teams.ts';
import { locations } from './locations.ts';
import { jutsuCore } from './jutsu-core.ts';
import { jutsuEyes } from './jutsu-eyes.ts';
import { jutsuNature } from './jutsu-nature.ts';
import { jutsuClan } from './jutsu-clan.ts';
import { jutsuMisc } from './jutsu-misc.ts';

/**
 * Knowledge-base pass: in-depth, researched records for jutsu, clans,
 * villages, organisations and places. One file per group; see
 * docs/KNOWLEDGE_BASE.md for the standards every entry is held to.
 */
const parts: Pick<Enrichment, 'jutsu' | 'archive'>[] = [clans, villages, organizations, teams, locations, jutsuCore, jutsuEyes, jutsuNature, jutsuClan, jutsuMisc];

export const knowledge: Pick<Enrichment, 'jutsu' | 'archive'> = {
  jutsu: Object.assign({}, ...parts.map((p) => p.jutsu)),
  archive: Object.assign({}, ...parts.map((p) => p.archive)),
};
