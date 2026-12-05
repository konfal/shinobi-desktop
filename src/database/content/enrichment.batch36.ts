import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 36 — biography audit (Dec 2026), "Needs improvement" group: Chūnin Exam
 * genin and examiners, Inuzuka family, samurai, war extras, the warring-era
 * Uchiha head, and the Death God. Novel material (Book of Dark Night, Konoha
 * Hiden) is left out. Method as in batch 19.
 */
const samurai = (name: string, partner: string) =>
  `${name} is a solemn, dutiful samurai of the Land of Iron who carries out his orders to the letter, one of the general Mifune\'s right-hand men alongside ${partner}. At the Five Kage Summit the two guarded Mifune, greeting the Kazekage\'s party on arrival and standing behind their general through the Raikage\'s outbursts.`;

export const batch36: Enrichment = {
  characters: {
    musai: {
      intro: [
        now('Musai is a shinobi of Kumogakure with a sense of humour, if a little nervous in the face of the enemy, and quick reflexes.'),
        at(546, 'In the war he and Nonota of Sunagakure were ambushed by the reanimated Toroi. Knowing the techniques of Kumo\'s past shinobi, Musai recognised Toroi and explained his magnetism to the increasingly alarmed Nonota. He and his comrade Nonota were saved from the reanimated Toroi by one of Naruto\'s clones — and were then shocked to learn from Killer B that F, the comrade they had been separated from, was a disguised White Zetsu.', read(546, 'Naruto\'s clone.'), wiki(546, 'Musai', 'Musai and Toroi.')),
        animeOnly('In the anime he and Nonota briefly suspect each other of being a White Zetsu in disguise, until they realise the enemy had tried to kill them both.', anime('shippuden', 296, 'Musai', 'Musai and Nonota.')),
      ],
    },
    oboro: {
      intro: [
        now('Oboro is the leader of a three-man Amegakure team at the Chūnin Exams — vindictive, impatient, fond of the word "lucky", and happiest in a fight that is easily won. Skilled in genjutsu and clone techniques, he can also travel unseen underground, and fights best head-on with a kunai.'),
        at(63, 'In the Forest of Death his team hid among illusory clones to wear down Team 7, until Naruto found them out and took their scroll.', read(62, 'Untouchable clones.'), read(63, 'Haze clones.')),
      ],
    },
    okisuke: {
      intro: [
        now(samurai('Okisuke', 'Urakaku')),
        at(483, 'When White Zetsu burst into the meeting and Sasuke invaded the Summit, the samurai were sent to hunt him down and prepare for battle.', arc(483, 'Five Kage Summit')),
        animeOnly('In the anime he resents the samurai being used by shinobi as tools, until Mifune assures them they will fight alongside the shinobi as equals, and cuts down an armoured White Zetsu clone with a single stroke.', anime('shippuden', 280, 'Okisuke', 'Okisuke and the alliance.')),
      ],
    },
    urakaku: {
      intro: [
        now(samurai('Urakaku', 'Okisuke')),
        at(483, 'When White Zetsu burst into the meeting and Sasuke invaded the Summit, Mifune ordered Urakaku to pass word to the other samurai to find Sasuke and prepare for battle.', arc(483, 'Five Kage Summit'), wiki(456, 'Urakaku', 'Urakaku at the Summit.')),
      ],
    },
    shibire: {
      intro: [
        now('Shibire is a genin of Konoha who led his own team, with Minoji and Tanzō, into the Chūnin Exams — curious, and quick to lose hope. In the Forest of Death, despairing of finishing the second test while Tanzō was out hunting, he and Minoji opened the scroll they had been told never to read, and were knocked out by it, disqualifying the team.'),
        animeOnly('In the anime he and his team enter the joint Konoha–Suna Chūnin Exams about two years later.', anime('shippuden', 396, 'Shibire', 'The joint Chūnin Exams.')),
      ],
    },
    tanzo: {
      intro: [
        now('Tanzō is a genin of Konoha on Shibire\'s team at the Chūnin Exams, a worrier who frets about his comrades and about losing. In the Forest of Death he went out hunting, and came back to find that Shibire and Minoji had opened their scroll and been knocked out; unable to wake them, the team was disqualified.'),
        animeOnly('In the anime he and his team enter the joint Konoha–Suna Chūnin Exams about two years later.', anime('shippuden', 396, 'Tanzō', 'The joint Chūnin Exams.')),
      ],
    },
    shiho: {
      intro: [
        now('Shiho is a young chūnin of Konoha\'s cryptanalysis team — upbeat and cheerful, level-headed and very good at her work. She helped Shikamaru and Naruto decode Jiraiya\'s last message about Pain, explaining that the code could not be cracked without a key known to someone close to Jiraiya, and worked out the cipher once they had it. She also took a liking to Shikamaru: when he promised to come back with news, she turned down her boss\'s offer to go home and tidied herself up in a mirror to wait for him, and blushed when he let her walk back with him to Tsunade\'s office.'),
      ],
    },
    shinigami: {
      intro: [
        now('The Shinigami is the Death God called by the Reaper Death Seal, an Uzumaki sealing technique. It draws out the souls of both the summoner and the target, cuts them free with its blade and seals them in its belly, taking the summoner\'s soul whatever the outcome; how much of the target\'s soul it takes depends on the summoner\'s chakra. It loves eating souls above all else.'),
        at(125, 'The Third Hokage used it to seal the souls of the reanimated First and Second Hokage, then of Orochimaru\'s arms, at the cost of his own life.', read(125, 'The Reaper Death Seal.')),
        at(503, 'Sixteen years earlier, the Fourth Hokage had called on it the night the Nine-Tails attacked. The fox\'s chakra was too great to seal whole into his newborn son, so Minato used the Shinigami to seal its yin half into himself, and sealed the yang half into Naruto by another method.', wiki(503, 'Shinigami', 'Minato\'s sealing.')),
        at(639, 'In the war Orochimaru retrieved a special mask from the Uzumaki clan\'s temple and used it to cut open the Death God\'s belly, freeing the souls of the four Hokage sealed inside.', arc(639, 'War: Climax')),
      ],
    },
    'tajima-uchiha': {
      intro: [
        now('Tajima Uchiha was the head of the Uchiha clan in the warring era before the shinobi villages, a calm, stoic man and the bitter enemy of the Senju leader Butsuma. He had had five sons, but three were killed in battle with the Senju, leaving only Madara and Izuna.', wiki(622, 'Tajima_Uchiha', 'Tajima\'s sons.')),
        at(624, 'Madara\'s father. In battle with the Senju he and Butsuma each went for the other\'s younger son, and their elder sons stopped them. Learning that Madara had been secretly meeting Hashirama, he had come with Izuna to exploit it; after the clash he withdrew, pleased at least that it had awakened Madara\'s Sharingan.', read(623, 'Discovered.'), read(624, 'Protecting brothers.')),
      ],
    },
    tamaki: {
      intro: [
        now('Tamaki is a young woman who lives with her grandmother Granny Cat and a great many cats — including the talking ninja cats Denka and Hina — in an abandoned city, helping run the supply shop the Uchiha once used. Caring even towards strangers, when Sasuke brought his new team to stock up, she looked for clothes for Jūgo and scolded her grandmother for suggesting she wrap him in a curtain.'),
        animeOnly('In the anime she had a crush on Sasuke as a child, and helps Team 7 sneak into the Cat Fortress by lending them cat ears.', anime('shippuden', 189, 'Tamaki', 'Tamaki and Team 7.')),
        at(700, 'Fifteen years after the war she has moved to Konoha with several of her cats, and walks the streets of Konoha with Kiba and an old Akamaru.', read(700, 'Fifteen years later.')),
      ],
    },
    'tekka-uchiha': {
      intro: [
        now('Tekka Uchiha was an officer of the Konoha Military Police Force.'),
        at(222, 'Calm, composed and less talkative than his companions Inabi and Yashiro, but just as sure of himself, he and the other two came to question Itachi about the suicide note found with Shisui; as they left, Tekka warned Itachi not to hide anything, since the police also had connections within ANBU. Itachi attacked them, and the men demanded that Fugaku have him arrested, leaving only after Itachi apologised.', read(222, 'The police at the door.')),
        at(224, 'He was killed with the rest of the clan in the Uchiha massacre.', read(224, 'That night.')),
      ],
    },
    'three-haimaru-brothers': {
      intro: [
        now('The Three Haimaru Brothers are triplet ninja dogs of the Inuzuka clan and the partners of Kiba\'s elder sister Hana — friendly and calm, but fierce once a fight begins. With Hana, Tsume and Kuromaru they helped defend Konoha against the Sand and Sound invasion.'),
        at(521, 'In the war the four fought together, rolling at high speed to bowl their enemies over.', wiki(521, 'Three_Haimaru_Brothers', 'The rolling attack.')),
      ],
    },
    'tonbo-tobitake': {
      intro: [
        now('Tonbo Tobitake is a chūnin of Konoha, his head swathed in bandages.'),
        at(42, 'He is a member of the Analysis Team of the village\'s Intelligence Division. Cool and confident at first glance but rash and quick-tempered, he invigilated the written test of the Chūnin Exams and missed nothing: when he caught the genin Komaza cheating five times and Komaza protested, Tonbo pinned him down with one arm in the blink of an eye, telling him elite chūnin like them would not miss a thing.', wiki(42, 'Tonbo_Tobitake', 'Tonbo and Komaza.')),
        at(453, 'His skills are put to use helping Inoichi Yamanaka search captured enemies\' minds for information.', arc(453, 'Pain\'s Assault')),
      ],
    },
    tonton: {
      intro: [
        now('Tonton is Tsunade\'s ninja pig, usually in Shizune\'s care: a small pig in a little vest, devoted and dutiful, who speaks only in oinks that Tsunade and Shizune understand perfectly. Her nose is finer even than a ninja dog\'s — she has sniffed out Tsunade\'s debt collectors countless times — and it was she who led Shizune, Jiraiya and Naruto to Tsunade when the Sannin fought.'),
        at(539, 'In the war she worked so hard for the medical division, hauling crates as big as herself around the camp, that she sprained her foot.', wiki(539, 'Tonton', 'Tonton carries crates.')),
        at(540, 'A White Zetsu disguised as Neji gave itself away by asking after Tonton as if she were a person.', read(540, 'Tonton.')),
      ],
    },
    toroi: {
      intro: [
        now('Toroi was a famed shinobi of Kumogakure — cautious, careful and discreet — who could magnetise whatever he touched. A highly regarded weapons specialist, he kept square shuriken of many sizes sealed in a scroll that he held between his teeth in battle to keep his hands free.'),
        at(546, 'Reanimated for the war, he attacked a pair of Alliance ninja until one of Naruto\'s clones hit him with a Rasengan and the Sand sealed him.', read(546, 'Naruto\'s clone.')),
        animeOnly('In the anime he had been the partner of Osoi, whom Orochimaru once reanimated by mistake while trying to bring back Toroi.', anime('shippuden', 316, 'Toroi', 'Toroi and Osoi.')),
      ],
    },
    'tsume-inuzuka': {
      intro: [
        at(137, 'Tsume Inuzuka is a special jōnin of Konoha and the fierce, wild-tempered head of the Inuzuka clan, mother of Kiba and Hana — strict, quick to scold, but devoted to her family and village and level-headed in battle. She fights in tandem with her one-eyed ninja dog Kuromaru, and gave Kiba his own partner Akamaru when he was small. She stood with her daughter Hana to defend Konoha during the invasion.', read(137, 'The village fights back.')),
        at(429, 'According to Kiba, she scared off his father and raised her children alone. When Pain attacked, she and Kuromaru tracked down the Preta Path, warning Kiba not to underestimate it and joking that the fleeing body was scared of her.', wiki(429, 'Tsume_Inuzuka', 'Tsume and the Preta Path.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
