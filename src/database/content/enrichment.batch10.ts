import type { Enrichment } from '../enrich.ts';

import { at, now, read } from './enrichmentKit.ts';

/**
 * Batch 10 — the last characters who appear in a manga event: the epilogue's
 * new generation, Konoha's elders and clan parents, the founders' family,
 * the war's reanimated shinobi and its rank and file, and the summons.
 *
 * Shorter entries: these characters have one or two scenes in the manga, and
 * a biography says what those scenes show — nothing more.
 */

export const batch10: Enrichment = {
  characters: {
    /* -------------------- The new generation (ch. 700) -------------------- */
    'sarada-uchiha': {
      tagline: 'Sasuke and Sakura\'s daughter.',
      intro: [
        at(700, 'The daughter of Sasuke and Sakura, growing up in Konoha while her father travels the world. She sees that Boruto feels about his father much as she does about hers.', read(700, 'Fathers and children.')),
      ],
    },
    'himawari-uzumaki': {
      tagline: 'Naruto and Hinata\'s daughter.',
      intro: [at(700, 'Naruto and Hinata\'s young daughter, Boruto\'s little sister. She visits Neji\'s grave with her mother.', read(700, 'Fifteen years later.'))],
    },
    'shikadai-nara': {
      tagline: 'Shikamaru and Temari\'s son.',
      intro: [at(700, 'The son of Shikamaru and Temari, and nephew of the Kazekage Gaara; one of the next generation\'s Ino–Shika–Chō.', read(700, 'Fifteen years later.'))],
    },
    'inojin-yamanaka': {
      tagline: 'Ino and Sai\'s son.',
      intro: [at(700, 'The son of Ino and Sai, one of the next generation\'s Ino–Shika–Chō.', read(700, 'Fifteen years later.'))],
    },
    'chocho-akimichi': {
      tagline: 'Chōji and Karui\'s daughter.',
      intro: [at(700, 'The daughter of Chōji and Karui of Kumogakure, one of the next generation\'s Ino–Shika–Chō.', read(700, 'Fifteen years later.'))],
    },
    'metal-lee': {
      tagline: 'Rock Lee\'s son.',
      intro: [at(700, 'Rock Lee\'s son, training under his father as Lee once trained under Guy.', read(700, 'Fifteen years later.'))],
    },
    'mirai-sarutobi': {
      tagline: 'Asuma and Kurenai\'s daughter.',
      intro: [
        now('The daughter of Asuma Sarutobi and Kurenai Yūhi, born after her father\'s death.'),
        at(700, 'Fifteen years after the war she is a young kunoichi, who visits her father\'s grave before meeting Kakashi and Guy.', read(700, 'Fifteen years later.')),
      ],
    },
    tamaki: {
      tagline: 'A young woman of the ninja cats\' hideout.',
      intro: [
        now('A young woman who looks after the ninja cats at their hidden weapons shop.'),
        at(700, 'Fifteen years after the war she walks the streets of Konoha with Kiba and an old Akamaru.', read(700, 'Fifteen years later.')),
      ],
    },

    /* -------------------- Konoha's elders and clan parents -------------------- */
    'koharu-utatane': {
      tagline: 'One of Konoha\'s two elder councillors.',
      intro: [
        now('An elder councillor of Konoha who advises the Hokage, once the Third Hokage\'s teammate.'),
        at(140, 'After the Third\'s death she and Homura asked Jiraiya to become Hokage; he refused, and went to fetch Tsunade instead.', read(140, 'Jiraiya refuses the hat.')),
      ],
    },
    'homura-mitokado': {
      tagline: 'One of Konoha\'s two elder councillors.',
      intro: [
        now('An elder councillor of Konoha who advises the Hokage, once the Third Hokage\'s teammate.'),
        at(140, 'After the Third\'s death he and Koharu asked Jiraiya to become Hokage; he refused, and went to fetch Tsunade instead.', read(140, 'Jiraiya refuses the hat.')),
      ],
    },
    'tsume-inuzuka': {
      tagline: 'Kiba\'s mother, head of the Inuzuka.',
      intro: [at(137, 'Kiba\'s fierce mother, who leads the Inuzuka clan and fights alongside her ninja dog. She stood with her daughter Hana to defend Konoha during the invasion.', read(137, 'The village fights back.'))],
    },
    'hana-inuzuka': {
      tagline: 'Kiba\'s older sister.',
      intro: [at(137, 'Kiba\'s older sister, a medical ninja who cares for the clan\'s dogs. She and her mother Tsume readied their ninken to defend Konoha during the invasion.', read(137, 'The village fights back.'))],
    },
    'shibi-aburame': {
      tagline: 'Shino\'s father.',
      intro: [at(137, 'Shino\'s quiet father, of the insect-bearing Aburame clan. During the invasion he saved Shino from poison.', read(137, 'The village fights back.'))],
    },
    'iwashi-tatami': {
      tagline: 'A bearded chūnin of Konoha.',
      intro: [
        now('A bearded chūnin of Konoha.'),
        at(185, 'With Shizune he found Raidō and Genma near death after their clash with the Sound Four.', read(185, 'Found near death.')),
      ],
    },
    tonton: {
      tagline: 'Shizune\'s pet pig.',
      intro: [
        now('A small pig in a little vest, the pet of Tsunade and Shizune; Shizune carries her everywhere.'),
        at(540, 'In the war a White Zetsu disguised as Neji gave itself away by asking after Tonton as if she were a person.', read(540, 'Tonton.')),
      ],
    },

    /* -------------------- Founders' families -------------------- */
    'mito-uzumaki': {
      tagline: 'The First Hokage\'s wife, the first host of the Nine-Tails.',
      intro: [
        at(500, 'A woman of the Uzumaki clan who married the First Hokage, and the Nine-Tails\' first jinchūriki. When she grew old, the fox passed to Kushina.', read(500, 'Kushina\'s clan.')),
        at(545, 'Like Naruto, she could sense the ill will in others.', read(545, 'Like Mito.')),
      ],
    },
    'itama-senju': {
      tagline: 'Hashirama\'s youngest brother.',
      intro: [at(622, 'The youngest of the Senju brothers, killed by Uchiha ninja while still a child in the clan wars — one of the losses that made Hashirama dream of a village where children would not have to fight.', read(622, 'A brother lost.'), read(622, 'His father\'s anger.'))],
    },
    'kagami-uchiha': {
      tagline: 'An Uchiha who put the village first.',
      intro: [
        now('An Uchiha of Konoha\'s early days.'),
        at(627, 'Tobirama named him as the Uchiha who, above all others, set his clan aside for the village.', read(627, 'Itachi\'s inheritance.')),
      ],
    },
    urushi: {
      tagline: 'Kabuto\'s brother from the orphanage.',
      intro: [
        now('A boy from the orphanage where Kabuto grew up.'),
        at(587, 'Grown up and fighting in the war, he told a comrade he hoped his brother Kabuto would be home when he got back.', read(587, 'Not perfect.')),
      ],
    },

    /* -------------------- The war -------------------- */
    'fuguki-suikazan': {
      tagline: 'One of the Seven Ninja Swordsmen of the Mist.',
      intro: [
        now('One of the Seven Ninja Swordsmen of the Mist, the wielder of Samehada before Kisame.'),
        at(559, 'Reanimated in the war, he was cut down by Kakashi and sealed by Sai.', read(559, 'Fuguki sealed.')),
      ],
    },
    gari: {
      tagline: 'An explosive shinobi of Iwagakure, reanimated.',
      intro: [
        now('A dead shinobi of Iwagakure who could make whatever he touched explode.'),
        at(522, 'Reanimated for the war, Kabuto erased his personality and set him against the Third Division.', read(522, 'Personalities erased.')),
      ],
    },
    pakura: {
      tagline: 'A heroine of Sunagakure, reanimated.',
      intro: [
        now('A dead kunoichi of Sunagakure, once celebrated as a hero of her village, whose Scorch Release burned the moisture out of her enemies.'),
        at(522, 'Reanimated for the war, Kabuto erased her personality and set her against the Third Division.', read(522, 'Personalities erased.')),
      ],
    },
    toroi: {
      tagline: 'A magnet-wielding shinobi of Kumogakure, reanimated.',
      intro: [
        now('A dead shinobi of Kumogakure who could magnetise what he touched.'),
        at(546, 'Reanimated for the war, he attacked a pair of Alliance ninja until one of Naruto\'s clones hit him with a Rasengan and the Sand sealed him.', read(546, 'Naruto\'s clone.')),
      ],
    },
    musai: {
      tagline: 'A Kumogakure ninja of the Alliance.',
      intro: [
        now('A Kumogakure shinobi of the Allied Forces.'),
        at(546, 'He and his comrade Nonota were saved from the reanimated Toroi by one of Naruto\'s clones.', read(546, 'Naruto\'s clone.')),
      ],
    },
    ittan: {
      tagline: 'An Iwagakure kunoichi of the Alliance.',
      intro: [
        now('An Iwagakure kunoichi of the Surprise Attack Division.'),
        at(518, 'When Omoi cut the Alliance ninja free of Sasori\'s puppet strings, she and Kiri carried the wounded to safety.', read(518, 'Puppets cut loose.')),
      ],
    },
    'kiri-ninja': {
      tagline: 'A Kirigakure medic of the Alliance.',
      intro: [
        now('A Kirigakure shinobi of the Surprise Attack Division.'),
        at(518, 'When Omoi cut the Alliance ninja free of Sasori\'s puppet strings, Kiri and Ittan carried the wounded to safety and treated them.', read(518, 'Puppets cut loose.')),
      ],
    },
    c: {
      tagline: 'A Kumogakure sensor and the Raikage\'s guard.',
      intro: [now('A sensor-type shinobi of Kumogakure who escorts the Fourth Raikage with Darui.')],
    },
    mabui: {
      tagline: 'The Raikage\'s aide.',
      intro: [
        now('The Fourth Raikage\'s aide in Kumogakure.'),
        at(562, 'Her transfer technique was built to move objects across great distances — a living body would be torn apart. In the war Tsunade and the Raikage risked it anyway to reach the front.', read(562, 'A dangerous transfer.')),
      ],
    },
    'frost-daimyo': {
      tagline: 'The feudal lord of the Land of Frost.',
      intro: [
        now('The ruling lord of the Land of Frost.'),
        at(526, 'In the war, with Black Zetsu hunting the daimyō, the Mizukage escorted him to a new hiding place.', read(526, 'Decoys.')),
      ],
    },
    chiriku: {
      tagline: 'Head monk of the Fire Temple.',
      intro: [
        now('The head monk of the Fire Temple, a shinobi with a price on his head.'),
        at(314, 'Hidan and Kakuzu destroyed the temple, killed him and carried off his body for the bounty.', read(314, 'The Fire Temple.')),
        at(320, 'Asuma, who had known him, went to the ruined temple to pay his respects.', read(318, 'Asuma\'s team.'), read(320, 'At the Fire Temple.')),
      ],
    },

    /* -------------------- Others -------------------- */
    'gen-yumaru': {
      tagline: 'A prisoner who became Orochimaru\'s vessel.',
      intro: [at(199, 'A prisoner of Orochimaru, the last left standing in a fight to choose his next body. He asked only that his family be freed, then let Orochimaru take him over.', read(199, 'Gen\'yūmaru.'))],
    },
    'gantetsu-iwagakure': {
      tagline: 'A thug who got in Jiraiya\'s way.',
      intro: [at(150, 'A burly man in a town on the road to Tsunade, angered by Naruto\'s shouting. Jiraiya dealt with him — and showed Naruto the Rasengan doing it.', read(150, 'The Rasengan.'))],
    },
    sabu: {
      tagline: 'Killer B\'s singing teacher.',
      intro: [
        now('A man of the Land of Lightning.'),
        at(468, 'He was teaching Killer B to sing better when Kisame came for B.', read(468, 'Kisame arrives.')),
      ],
    },
    ibuse: {
      tagline: 'Hanzō\'s poisonous salamander.',
      intro: [
        now('Hanzō of Amegakure\'s giant salamander, which carries a gland of deadly poison.'),
        at(530, 'In the war its poison paralysed the Surprise Attack Division.', read(530, 'Mifune and Hanzō.')),
      ],
    },
    kamatari: {
      tagline: 'Temari\'s sickle-weasel.',
      intro: [at(214, 'A one-eyed weasel carrying a sickle, summoned by Temari. Its single sweeping attack levelled the forest and buried Tayuya.', read(214, 'Kamatari.'))],
    },
  },
  jutsu: {},
  archive: {},
};
