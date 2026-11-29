import type { ArchiveEnrichment, Enrichment } from '../enrich.ts';
import type { Citation } from '../types.ts';

import { now, read, reveal } from './enrichmentKit.ts';

/**
 * Batch 16 — overviews for the units that could now be placed in the manga.
 *
 * Still without text, because the manga archive does not show them (or names
 * them in a way we cannot yet tie to a chapter): Fūma Clan, Daidai Village,
 * Second Division, Escort Unit, Team Tobirama, Team Ebisu, Team Komugi, Team
 * Shibire, Kumo Council, Eight-Tails Subduing Team.
 */

const entry = (chapter: number, cite: Citation, tagline: string, ...text: string[]): ArchiveEnrichment => ({
  reveal: reveal(chapter, cite),
  tagline,
  overview: text.map((t) => now(t)),
});

export const batch16: Enrichment = {
  characters: {},
  jutsu: {},
  archive: {
    'team-hiruzen': entry(170, read(170, 'The last meeting.'), 'The Third Hokage\'s three students.',
      'Jiraiya, Orochimaru and Tsunade, taught as young ninja by Hiruzen Sarutobi, and later known together as the three Sannin.'),
    'team-choza': entry(668, read(668, 'Might Duy.'), 'Might Guy\'s genin team.',
      'The genin team of Might Guy, Ebisu and Genma Shiranui.'),
    'konoha-special-mission-platoon': entry(185, read(185, 'Raidō and Genma fall.'), 'A Konoha team of four.',
      'A four-person Konoha team: Shizune, Raidō Namiashi, Genma Shiranui and Iwashi Tatami.'),
    'eight-man-squad': entry(365, read(365, 'Karin senses them.'), 'Team 7 and Team 8, searching together.',
      'Team 7 and Team 8 joined into one squad of eight to track down Sasuke and Itachi, using the noses of Kiba and Akamaru and Shino\'s insects to follow the trail.'),
    'analysis-team': entry(406, read(406, 'A missing key.'), 'Konoha\'s code-breakers and analysts.',
      'The Konoha ninja who decode, analyse and draw out intelligence — among them the team that works on the coded message Jiraiya left behind.'),
    'surprise-attack-and-diversion-platoon': entry(516, read(516, 'The reanimated.'), 'Kabuto\'s platoon of the reanimated.',
      'A platoon of four reanimated dead that Kabuto sends against the Allied forces at the start of the war.'),
    'infiltration-and-reconnaissance-party': entry(516, read(516, 'Anko stays behind.'), 'The Alliance\'s scouts behind enemy lines.',
      'An Allied team, led by Anko Mitarashi, sent ahead into enemy territory to locate the enemy\'s base.'),
    'fourth-division': entry(526, read(526, 'Divisions engage.'), 'Gaara\'s division in the war.',
      'The division of the Allied Shinobi Forces led by Gaara, with Shikamaru, Chōji and Temari among its ranks.'),
    'medic-corps': entry(539, read(539, 'A spy in the camp.'), 'The medical ninja behind the lines.',
      'The medical ninja who treat the wounded — in the war, the Allied forces\' medical unit, where Sakura works.'),
  },
};
