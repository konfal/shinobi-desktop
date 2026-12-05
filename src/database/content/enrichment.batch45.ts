import type { Enrichment } from '../enrich.ts';

import { at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 45 — biography audit (Dec 2026), "Needs improvement" group: the jinchūriki
 * Akatsuki captured, revived in the war as Tobi's Paths. The manga shows them in a few
 * chapters only, so most end as `Limited:`. Their shared war story is written once
 * (`paths`) and placed in each entry.
 */
const revived = at(544, 'During the Fourth Shinobi World War the masked man revived the captured jinchūriki and turned them into his own Six Paths, armed with the Rinnegan and Sharingan.', read(544, 'Minato\'s foresight.'));
const paths = (part: string) => [
  revived,
  at(566, `With their beasts sealed back inside them, they fought Naruto and Killer B as one, the Sharingan sharpening their reactions and the Rinnegan linking them. ${part}`, read(565, 'Lava and claws.'), read(566, 'Tobi steps in.')),
  at(572, 'When Naruto tore the chakra receivers from the beasts, the jinchūriki met him inside the beasts\' shared consciousness and bumped fists with him, before Tobi sealed them all away again.', read(572, 'Waiting inside.'), read(572, 'Nine names.')),
];

export const batch45: Enrichment = {
  characters: {
    'yugito-nii': {
      intro: [
        now('A kunoichi of Kumogakure hunted by Akatsuki.'),
        at(313, 'She was the jinchūriki of the Two-Tails, and was captured by Hidan and Kakuzu — after luring them into a trap and sealing the exits, vowing they would not leave alive. Confident and proud, she had mastered her beast\'s transformation through hard training.', read(312, 'Hidan and Kakuzu.'), read(313, 'The Two-Tails.'), wiki(313, 'Yugito_Nii', 'Yugito\'s trap.')),
        at(332, 'Akatsuki extracted the Two-Tails from her, killing her.', read(332, 'The plan.')),
        ...paths('Yugito\'s guided attack cut Killer B\'s scarf, and she and Fū double-teamed Naruto; inside the beasts\' consciousness she was pleased that he had come so far.'),
      ],
    },
    roshi: {
      intro: [
        now('A veteran of Iwagakure and the jinchūriki of the Four-Tails.', read(353, 'The last beast.')),
        at(354, 'He was captured by Kisame only after a hard fight.', read(354, 'Deidara\'s grudge.')),
        ...paths('Rōshi coated himself in his beast\'s lava and burned Naruto\'s cheek, and Han stopped Naruto from breaking his receiver.'),
        at(572, 'He had carried the Four-Tails since childhood, for more than forty years.', read(572, 'Waiting inside.')),
      ],
    },
    han: {
      intro: [
        now('The jinchūriki of the Five-Tails, who died before the Fourth Shinobi World War after Akatsuki took his tailed beast.'),
        ...paths('Han, a giant in steam armour, stopped Naruto from breaking Rōshi\'s receiver, then fully transformed into the Five-Tails and rammed B. The beast fought Tobi\'s control and turned on him, until he chained it back under Han.'),
        at(572, 'He and Utakata thanked Naruto for freeing them.', read(572, 'Nine names.')),
      ],
    },
    utakata: {
      intro: [
        now('A former shinobi of Kirigakure and jinchūriki of the Six-Tails, who left his village during the Bloody Mist era and was later captured by Akatsuki.'),
        ...paths('Utakata broke free of B\'s ink clones, and with the Six-Tails\' corrosive gas and his own chakra arms caught Kakashi and Guy between them.'),
        at(572, 'He and Han thanked Naruto for freeing them.', read(568, 'Caught in the middle.'), read(572, 'Nine names.')),
      ],
    },
    fu: {
      intro: [
        now('The jinchūriki of the Seven-Tails from Takigakure, captured by Akatsuki.'),
        ...paths('Fū and Yugito double-teamed Naruto, and in her beast\'s form she flew above the battle until Naruto knocked her out of the sky.'),
        at(572, 'She told Naruto what had become of Son Gokū and Rōshi.', read(571, 'Five minutes.'), read(572, 'Waiting inside.')),
      ],
    },
    'yagura-karatachi': {
      intro: [
        now('The Fourth Mizukage of Kirigakure, whose rule is remembered as the era of the Bloody Mist.'),
        now('He was the jinchūriki of the Three-Tails, and one of the few to have fully controlled his tailed beast.'),
        at(507, 'He was being manipulated all along by the masked man who called himself Madara. Kisame, serving under him, noticed the control — and its source recruited him into Akatsuki.', read(507, '"Madara".')),
        ...paths('Yagura slowed Naruto while Fū and Yugito attacked him.'),
        at(572, 'Small and young-looking, he was pitied by Naruto as a child until Naruto learned that he had been the Mizukage.', read(572, 'Waiting inside.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
