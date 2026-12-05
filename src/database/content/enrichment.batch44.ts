import type { Enrichment } from '../enrich.ts';

import { at, now, read } from './enrichmentKit.ts';

/**
 * Batch 44 — biography audit (Dec 2026), "Needs improvement" group: the tailed beasts
 * (One- to Eight-Tails). Each intro replaces the earlier one and keeps every earlier fact
 * at the same or a later gate. The beasts share the end of the war, so that part is
 * written once (`freedAgain`) and placed in each entry.
 */
const freedAgain = (what: string) => [
  at(655, `When Naruto and the Alliance pulled the beasts out of Obito, ${what} took physical form again, standing with the others outside a host for the first time in years, and thanked Naruto.`, read(655, 'Free.')),
  at(660, 'The freed beasts fought Madara together to repay Naruto, until Madara\'s Rinnegan bound them with the statue\'s chains and dragged them back inside.', read(656, 'The beasts help.'), read(658, 'Gaara and Shukaku.'), read(660, 'Dragged in.')),
  at(699, 'They came out of Kaguya when Naruto and Sasuke sealed her. Sasuke then took them prisoner for his own revolution, and they were freed only when the two had settled their fight.', read(690, 'Kaguya sealed.'), read(692, 'Sasuke\'s revolution.'), read(699, 'Everyone wakes.')),
];

export const batch44: Enrichment = {
  characters: {
    shukaku: {
      intro: [
        at(134, 'The sand spirit sealed inside Gaara since before his birth. Its presence is why he cannot sleep: if he does, it takes over.', read(134, 'Shukaku.')),
        at(136, 'At the end of the Konoha invasion Gaara let it loose in full; Naruto, riding Gamabunta disguised as a fox, woke Gaara and broke the beast\'s hold.', read(135, 'Gaara falls asleep.'), read(136, 'Gaara wakes.')),
        at(261, 'Akatsuki captured Gaara and drew it out of him, which killed him until Chiyo gave her own life to revive him.', read(261, 'Extraction complete.'), read(262, 'Chiyo\'s confession.')),
        at(656, 'Once freed, it agreed to help Gaara seal Madara — partly to prove itself better than Kurama.', read(656, 'The beasts help.')),
        at(660, 'It fought Madara beside Gaara and for the first time treated him as an equal. It remembered how it had threatened to devour the child Gaara\'s mind, and the words of a priest, its host long before, that one day someone would make it understand the characters carved on its hands — heart and acceptance; it saw them joined in the mark on Gaara\'s forehead. When Madara\'s sword came for Gaara, Shukaku blocked it.', read(658, 'Gaara and Shukaku.'), read(660, 'Heart and acceptance.'), read(660, 'As equals.')),
        at(699, 'Dragged back into the statue, it came out of Kaguya when she was sealed, and was freed with the others at the war\'s end.', read(690, 'Kaguya sealed.'), read(699, 'Everyone wakes.')),
      ],
    },
    matatabi: {
      intro: [
        at(313, 'A two-tailed cat wreathed in blue fire, sealed in Yugito Nii of Kumogakure. Yugito transformed into it against Hidan and Kakuzu and was captured.', read(312, 'Hidan and Kakuzu.'), read(313, 'The Two-Tails.')),
        at(332, 'Akatsuki extracted it from her and sealed it into their statue.', read(332, 'The plan.')),
        at(571, 'In the war Tobi sealed it back into the reanimated Yugito and turned it against Naruto and Killer B; in its full form Naruto slammed the Six-Tails into it.', read(566, 'Tobi steps in.'), read(570, 'All-out.'), read(571, 'Five minutes.')),
        at(572, 'In the war it gave Naruto its name, Matatabi.', read(572, 'Nine names.')),
        ...freedAgain('Matatabi'),
      ],
    },
    isobu: {
      intro: [
        at(317, 'A huge turtle-like beast of the Land of Water, hostless when Deidara and Tobi tracked it down in a lake and captured it for Akatsuki — Tobi running away, then claiming he did all the work.', read(317, 'The Three-Tails.'), read(318, 'Who did the work.')),
        at(329, 'Akatsuki gathered to seal it into the statue.', read(329, 'Sealing the Three-Tails.')),
        at(571, 'Revived in the war, it was set against Naruto, and rolled out of the way of his attack.', read(571, 'Five minutes.')),
        at(572, 'Its name, Isobu, it gave to Naruto in the war.', read(572, 'Nine names.')),
        at(629, 'Years before, it had been sealed inside Rin Nohara in a plot against Konoha.', read(629, 'How Rin died.')),
        ...freedAgain('Isobu'),
      ],
    },
    'son-goku': {
      intro: [
        now('One of the nine tailed beasts: the Four-Tails.'),
        at(568, 'An ape-like beast of lava, sealed in Iwagakure\'s Rōshi before Akatsuki took it. Revived in the war as one of Tobi\'s puppets, it swallowed Naruto whole.', read(353, 'The last beast.'), read(568, 'The Four-Tails.')),
        at(570, 'Naruto, inside it, pulled out the rod controlling it. The beast warned it would not trust him just for that — then gave him a share of its chakra.', read(569, 'Earn its trust.'), read(570, 'Son Gokū\'s gift.')),
        at(572, 'It insists on its name: Son Gokū. It was the first to say that Naruto was the one the Sage of the Six Paths had foretold, and the other beasts agreed.', read(572, 'Waiting inside.'), read(572, 'Nine names.')),
        at(673, 'Naruto later borrowed its chakra to form a lava Rasenshuriken against Madara.', read(673, 'A new power.')),
        ...freedAgain('Son Gokū'),
      ],
    },
    kokuo: {
      intro: [
        now('One of the nine tailed beasts: the Five-Tails.'),
        at(567, 'A horse-like beast of steam, once sealed in Han of Iwagakure. Revived in the war, it pinned Naruto in coral, then turned on Tobi himself, who chained it down and forced it back under Han\'s control.', read(567, 'Guy and Kakashi fight beside him.')),
        at(572, 'In the war it gave Naruto its name, Kokuō.', read(572, 'Nine names.')),
        at(684, 'Naruto later used its steam to power his fight against Kaguya.', read(684, 'Steam-powered.')),
        ...freedAgain('Kokuō'),
      ],
    },
    saiken: {
      intro: [
        now('One of the nine tailed beasts: the Six-Tails.'),
        at(568, 'A giant slug that breathes corrosive gas, once sealed in Utakata of Kirigakure. Revived as one of Tobi\'s puppets in the war, it caught Kakashi and Guy between its gas and its host\'s chakra arms.', read(568, 'Caught in the middle.')),
        at(571, 'In its full form it swallowed Naruto\'s hand to pin him for the other beasts.', read(571, 'Five minutes.')),
        at(572, 'It gave Naruto its name, Saiken.', read(572, 'Nine names.')),
        ...freedAgain('Saiken'),
      ],
    },
    chomei: {
      intro: [
        now('One of the nine tailed beasts: the Seven-Tails.'),
        at(566, 'A winged, insect-like beast once sealed in Fū of Takigakure. Revived in the war, Fū teamed with Yugito against Naruto.', read(566, 'Tobi steps in.')),
        at(572, 'In the war Naruto knocked it out of the sky, and it gave him its name, Chōmei.', read(571, 'Five minutes.'), read(572, 'Nine names.')),
        ...freedAgain('Chōmei'),
      ],
    },
    gyuki: {
      intro: [
        at(413, 'The ox-headed, eight-tentacled beast sealed in Killer B of Kumogakure. B controls it fully; when Taka cornered him, B transformed and nearly crushed them.', read(413, 'The Eight-Tails.')),
        at(419, 'Sasuke\'s black flames forced it to lose a tentacle, and B used that tentacle as a decoy to slip away while Akatsuki thought him captured.', read(415, 'The beast burns.'), read(419, 'A fake.')),
        at(497, 'It lent its power to Naruto inside his own mind, holding off the Nine-Tails while Naruto worked to master it.', read(497, 'B\'s protection.')),
        at(555, 'It told Naruto that, long ago, it had fought the Third Raikage.', read(555, 'The Eight-Tails\' advice.')),
        at(572, 'In the war it fought beside Naruto and the Nine-Tails, and shared its name: Gyūki.', read(566, 'The Eight-Tails.'), read(568, 'Does it care?'), read(572, 'Nine names.')),
        at(594, 'It warned that Akatsuki might still hold the chakra of the tentacle it had lost to Taka, and later charged the statue to stop the revival, too late.', read(594, 'Borrowed chakra.'), read(609, 'Too late.')),
        at(660, 'When Madara dragged the beasts into the statue, B cut off a tentacle of his own so that part of Gyūki stayed with him.', read(660, 'As equals.')),
        at(690, 'Taken into the statue with the others, it was freed again when the war ended.', read(690, 'Kaguya sealed.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
