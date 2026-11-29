import { applyEditorial, type Editorial } from '../editorial.ts';
import { applyEnrichment } from '../enrich.ts';
import { applyRanks } from '../ranks.ts';
import { correctOccupations } from '../corrections.ts';
import { mergeContent } from '../merge.ts';
import type { ContentSnapshot } from '../types';

import { archive as places } from './archive.ts';
import { geography } from './geography.ts';
import { historical } from '../historical/index.ts';
import { editorialData } from './editorial.generated.ts';
import { assets } from './assets.ts';
import { characters } from './characters.ts';
import { enrichment } from './enrichment.ts';
import { imported } from './imported.generated.ts';
import { jutsu } from './jutsu.ts';
import { occupationCorrections, researchedRanks } from './ranks.ts';
import { importedRanks } from './ranks.generated.ts';

/**
 * Bump whenever a canon correction must reach devices that hold an older
 * cached or published snapshot: snapshots built before this revision are
 * refused (src/services/content/sync.ts), so a stale cache cannot bring back
 * corrected facts. History: 1 = canon audit (time-aware ranks), Nov 2026.
 */
export const CANON_REVISION = 1;

/** Clans, villages, organisations and places (incl. the atlas' geography records), plus the Living Timeline's eras and events. */
const archive = [...places, ...geography, ...historical];

/** Hand-curated content only (used by tests and the importer). */
export const curatedContent = { characters, jutsu, archive };

/** Decisions made in the admin dashboard (`npm run admin`). */
export const editorial: Editorial = editorialData;

// Precedence: curated > editorial enrichment > imported (see ../enrich.ts),
// then the editor's decisions from the dashboard (see ../editorial.ts).
// Ranks: researched (./ranks.ts) > imported listings (./ranks.generated.ts); editor verdicts last.
const enriched = applyEnrichment(mergeContent(curatedContent, imported), enrichment);
const corrected = correctOccupations(applyRanks(enriched.characters, researchedRanks, importedRanks), occupationCorrections).characters;
const merged = applyEditorial({ ...enriched, characters: corrected }, editorial);

/**
 * The bundled snapshot shipped inside the app (version 0): curated content,
 * editorial enrichment and normalised imports (see ingestion/). Used on first launch and offline
 * until a newer published snapshot has been downloaded.
 */
export const bundledSnapshot: ContentSnapshot = {
  version: 0,
  canonRevision: CANON_REVISION,
  publishedAt: '2026-11-16T00:00:00.000Z',
  characters: merged.characters,
  jutsu: merged.jutsu,
  archive: merged.archive,
  assets,
};
