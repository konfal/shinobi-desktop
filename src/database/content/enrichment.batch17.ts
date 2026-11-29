import type { ArchiveEnrichment, Enrichment, JutsuEnrichment } from '../enrich.ts';
import type { Citation } from '../types.ts';

import { editor, now, reveal } from './enrichmentKit.ts';

/**
 * Batch 17 — the last records.
 *
 * Three units could be placed with confidence and get an overview, gated late:
 * the Escort Unit and Team Tobirama (Danzō's flashback, ch. 481) and the
 * Second Division (the war, ch. 526).
 *
 * The rest came from the import with nothing but a name: no source chapter,
 * no members, no description. Rather than invent a biography, they are held
 * until the end of the manga (ch. 700) with an honest tagline, so they cannot
 * spoil anything or show as empty pages early. To finish one: find the chapter
 * (or databook page) it comes from, replace its entry with a cited one.
 */

const entry = (chapter: number, cite: Citation, tagline: string, ...text: string[]): ArchiveEnrichment => ({
  reveal: reveal(chapter, cite), tagline, overview: text.map((t) => now(t)),
});
const unplaced = editor(700, 'Not yet matched to a manga chapter: held until the end of the manga.');
const heldUnit: ArchiveEnrichment = { reveal: reveal(700, unplaced), tagline: 'Not yet matched to a chapter of the manga.' };
const heldTech: JutsuEnrichment = { reveal: reveal(700, unplaced), tagline: 'Not yet matched to a chapter of the manga.' };

export const batch17: Enrichment = {
  characters: {},
  jutsu: {
    'area-scanning-technique': heldTech,
    'assassination-technique': heldTech,
    'binding-snake-glare-spell': heldTech,
    'earth-release-practice-brick-technique': heldTech,
    'healing-resuscitation-regeneration-technique': heldTech,
    'human-bullet-yo-yo': heldTech,
    'sensing-water-sphere': heldTech,
  },
  archive: {
    'escort-unit': entry(481, editor(481, 'Danzō\'s memory of the Second Hokage\'s last mission.'), 'The Second Hokage\'s last escort.',
      'The small Konoha unit around the Second Hokage, Tobirama Senju, when enemy forces ambushed them: Hiruzen Sarutobi, Danzō Shimura, Koharu Utatane, Homura Mitokado, Torifu Akimichi and Kagami Uchiha.'),
    'team-tobirama': entry(481, editor(481, 'Danzō\'s memory of the Second Hokage\'s last mission.'), 'The Second Hokage\'s students.',
      'Young ninja taught by the Second Hokage, Tobirama Senju — among them Hiruzen Sarutobi, Koharu Utatane and Homura Mitokado.'),
    'second-division': entry(526, editor(526, 'The Allied divisions go into battle.'), 'Kitsuchi\'s division in the war.',
      'The division of the Allied Shinobi Forces led by Kitsuchi of Iwagakure.'),
    fuma: heldUnit,
    'daidai-village': heldUnit,
    'eight-tails-subduing-team': heldUnit,
    'kumo-council': heldUnit,
    'team-ebisu': heldUnit,
    'team-komugi': heldUnit,
    'team-shibire': heldUnit,
  },
};
