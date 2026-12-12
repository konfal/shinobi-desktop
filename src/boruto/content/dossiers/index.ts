import { figureDossiers } from './figures.ts';
import { groupDossiers } from './groups.ts';
import { karaDossiers } from './karaPeople.ts';
import { peopleDossiers } from './people.ts';
import { powerDossiers } from './powers.ts';
import { team7Dossiers } from './team7.ts';
import { konohaDossiers } from './konoha.ts';
import { familyDossiers } from './family.ts';
import { otsutsukiDossiers } from './otsutsuki.ts';
import { karmaPowerDossiers } from './karmaPowers.ts';
import { eyeAndRasenganDossiers } from './eyesAndRasengan.ts';
import { placeAndGroupDossiers } from './placesAndGroups.ts';
import { animeOriginalDossiers } from './animeOriginals.ts';
import type { Dossier } from './schema.ts';

/** Every dossier, validated by dossiers.test.ts. */
export const DOSSIERS: readonly Dossier[] = [...peopleDossiers, ...familyDossiers, ...otsutsukiDossiers, ...team7Dossiers, ...konohaDossiers, ...karaDossiers, ...figureDossiers, ...powerDossiers, ...karmaPowerDossiers, ...eyeAndRasenganDossiers, ...groupDossiers, ...placeAndGroupDossiers, ...animeOriginalDossiers];

const byId = new Map(DOSSIERS.map((d) => [d.id, d]));
export const dossierOf = (id: string): Dossier | undefined => byId.get(id);
