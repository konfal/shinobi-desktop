import type { Enrichment } from '../enrich.ts';

import { at, wiki } from './enrichmentKit.ts';

/**
 * Batch 18 — death and revival milestones for major characters that had none
 * (added 2 Dec 2026 for the Manga Archive's question answering: "who kills X",
 * "who dies first", "when is X revived").
 *
 * Each milestone is a well-documented manga fact, gated at the chapter that
 * shows it and cited to the corresponding Narutopedia article. The chapter
 * numbers were cross-checked against the official chapter titles and against
 * SHINOBI's written breakdown of that chapter (which describes the death).
 * Gaara's death was checked against independent sources (Shukaku's extraction
 * ends in ch. 261–262). Labels say only what the chapters show.
 *
 * These are appended to a character's existing milestones (see enrichment.ts),
 * never replacing them.
 */

const death = (label: string) => ({ kind: 'death' as const, label });
const revival = (label: string) => ({ kind: 'revival' as const, label });

export const batch18: Enrichment = {
  characters: {
    jiraiya: { milestones: [at(383, death('Killed by Pain in Amegakure'), wiki(383, 'Jiraiya', 'Jiraiya\'s death.'))] },
    kakashi: {
      milestones: [
        at(424, death('Killed by Pain during the invasion of Konoha'), wiki(424, 'Kakashi_Hatake', 'Kakashi\'s death against Pain.')),
        at(449, revival('Revived by Nagato\'s Outer Path: Samsara of Heavenly Life Technique'), wiki(449, 'Kakashi_Hatake', 'Kakashi revived.')),
      ],
    },
    itachi: { milestones: [at(393, death('Dies of his illness at the end of his fight with Sasuke'), wiki(393, 'Itachi_Uchiha', 'Itachi\'s death.'))] },
    neji: { milestones: [at(614, death('Killed shielding Naruto and Hinata from the Ten-Tails\' attack'), wiki(614, 'Neji_Hyūga', 'Neji\'s death.'))] },
    minato: { milestones: [at(504, death('Dies sealing the Nine-Tails into the newborn Naruto'), wiki(504, 'Minato_Namikaze', 'Minato\'s death in the Nine-Tails attack.'))] },
    'obito-uchiha': { milestones: [at(687, death('Dies after shielding Kakashi from Kaguya\'s attack'), wiki(687, 'Obito_Uchiha', 'Obito\'s death.'))] },
    'madara-uchiha': {
      milestones: [
        // Added 4 Dec 2026: the existing ch. 560 milestone is his reanimation; this is the real revival.
        // Ch. 656's own breakdown: Black Zetsu "forces Obito to use the technique to bring Madara back to life".
        at(656, revival('Brought back to life when Black Zetsu forces Obito to use the Outer Path: Samsara of Heavenly Life Technique'), wiki(656, 'Madara_Uchiha', 'Madara\'s true revival.')),
        at(691, death('Dies beside Hashirama after Black Zetsu\'s betrayal'), wiki(691, 'Madara_Uchiha', 'Madara\'s death.')),
      ],
    },
    kisame: { milestones: [at(508, death('Takes his own life after being captured by Konoha'), wiki(508, 'Kisame_Hoshigaki', 'Kisame\'s death.'))] },
    gaara: {
      milestones: [
        at(261, death('Dies when Akatsuki extracts Shukaku from him'), wiki(261, 'Gaara', 'Shukaku\'s extraction.')),
        at(279, revival('Revived by Chiyo\'s life-transfer technique'), wiki(279, 'Gaara', 'Gaara revived.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
