import type { Enrichment } from '../enrich.ts';

import { at, bond, editor, now, reveal, title, wiki } from './enrichmentKit.ts';

/**
 * Batch 1 — major characters: the rest of the Konoha 11 and their teachers,
 * the Sand siblings, Akatsuki, the Kage of the Summit, Taka and Killer B.
 * Written for SHINOBI in our own words; every gated sentence cites its chapter.
 */

const death = (label: string) => ({ kind: 'death' as const, label });
/** A clan joined by marriage in the epilogue (ch. 700), not before. */
const byMarriage = (clan: string) => at(700, clan, editor(700, 'Clan name taken by marriage, shown in the epilogue.'));

export const batch1: Enrichment = {
  characters: {
    /* ---------- Team 10 ---------- */
    'ino-yamanaka': {
      tagline: 'A confident kunoichi of the Yamanaka clan and Sakura\'s rival.',
      importance: 'major',
      intro: [
        now('A confident, outspoken member of Team 10 alongside Shikamaru and Chōji, and the only daughter of the Yamanaka clan\'s head.'),
        at(54, 'She and Sakura were close friends at the Academy until they became rivals — above all for Sasuke\'s attention.', wiki(54, 'Ino_Yamanaka', 'Ino and Sakura\'s childhood friendship.')),
        at(72, 'Her clan\'s Mind Body Switch Technique lets her take over an opponent\'s body; she used it against Sakura in a preliminary match that ended in a double knockout.', wiki(72, 'Ino_Yamanaka', 'Ino\'s match against Sakura.')),
      ],
      relationships: [
        now(bond('asuma-sarutobi', 'mentor', 'Team leader', 'Student')),
        now(bond('choji-akimichi', 'teammate', 'Team 10', 'Team 10')),
        at(54, bond('sakura', 'rival', 'Childhood friend and rival', 'Childhood friend and rival'), wiki(54, 'Ino_Yamanaka', 'Ino and Sakura at the Academy.')),
      ],
    },
    'choji-akimichi': {
      tagline: 'A kind-hearted Akimichi whose strength grows with his resolve.',
      importance: 'major',
      intro: [
        now('A gentle, food-loving member of Team 10 and Shikamaru\'s closest friend.'),
        at(87, 'His clan\'s techniques enlarge his body; rolling into a giant human boulder is his favourite attack.', editor(87, 'Chōji\'s preliminary match.')),
        at(190, 'During the mission to bring Sasuke back he took his clan\'s dangerous secret pills to defeat Jirōbō of the Sound Four, nearly at the cost of his life.', wiki(190, 'Ch%C5%8Dji_Akimichi', 'Chōji\'s fight with Jirōbō.')),
      ],
      techniques: [{ ...at(87, 'multi-size-technique', editor(87, 'Chōji\'s preliminary match.')), role: 'inherited' as const }],
      relationships: [now(bond('asuma-sarutobi', 'mentor', 'Team leader', 'Student'))],
    },
    'asuma-sarutobi': {
      tagline: 'The easy-going leader of Team 10.',
      importance: 'major',
      intro: [
        now('The jōnin leader of Team 10 — Shikamaru, Ino and Chōji — a laid-back, chain-smoking shinobi who fights with chakra-charged trench knives.'),
        at(314, 'The son of the Third Hokage, he did not always see eye to eye with his father but came to admire him.', wiki(314, 'Asuma_Sarutobi', 'Asuma and his father.')),
        at(330, 'He was killed by Hidan of Akatsuki, whose curse ritual turned every wound Hidan inflicted on himself onto Asuma.', title(330)),
        at(342, 'Before dying he entrusted his students — and the child he was expecting with Kurenai — to the generation that would follow.', title(342, 'Asuma\'s last words about "the king".', 'medium')),
      ],
      relationships: [at(314, bond('hiruzen-sarutobi', 'parent', 'Father', 'Son'), wiki(314, 'Asuma_Sarutobi', 'Asuma as Hiruzen\'s son.'))],
      milestones: [at(330, death('Killed by Hidan'), title(330))],
    },

    /* ---------- Team 8 ---------- */
    'kiba-inuzuka': {
      tagline: 'A brash Inuzuka who fights side by side with his dog, Akamaru.',
      importance: 'major',
      intro: [
        now('A loud, competitive member of Team 8 who is never seen without his ninja dog, Akamaru.'),
        at(76, 'He fights in tandem with Akamaru; their spinning Fang Over Fang attack nearly beat Naruto in the preliminaries. Kiba, too, dreams of becoming Hokage.', title(76, 'Kiba\'s match against Naruto.', 'medium'), wiki(76, 'Kiba_Inuzuka', 'Kiba\'s dream of becoming Hokage.')),
        at(204, 'His keen sense of smell makes him an ideal tracker; it let him hunt down Sakon and Ukon during the mission to bring Sasuke back.', wiki(204, 'Kiba_Inuzuka', 'Kiba\'s senses.')),
      ],
      techniques: [
        { ...at(76, 'fang-passing-fang', title(76, 'Kiba\'s match against Naruto.', 'medium')), role: 'inherited' as const },
        { ...at(76, 'four-legs-technique', title(76, 'Kiba\'s match against Naruto.', 'medium')), role: 'inherited' as const },
      ],
      relationships: [
        now(bond('kurenai-yuhi', 'mentor', 'Team leader', 'Student')),
        now(bond('hinata', 'teammate', 'Team 8', 'Team 8')),
        now(bond('shino-aburame', 'teammate', 'Team 8', 'Team 8')),
        now(bond('akamaru', 'ally', 'Ninja dog and partner', 'Partner')),
      ],
    },
    'shino-aburame': {
      tagline: 'A quiet Aburame who fights with a living swarm.',
      importance: 'major',
      intro: [
        now('A reserved, logical member of Team 8, hidden behind dark glasses and a high collar.'),
        at(69, 'Like all of his clan he hosts chakra-eating insects in his own body, and used them to defeat Zaku of Otogakure in the preliminaries.', wiki(69, 'Shino_Aburame', 'Shino against Zaku.'), wiki(70, 'Shino_Aburame', 'Shino\'s victory.')),
      ],
      relationships: [
        now(bond('kurenai-yuhi', 'mentor', 'Team leader', 'Student')),
        now(bond('hinata', 'teammate', 'Team 8', 'Team 8')),
      ],
    },
    'kurenai-yuhi': {
      tagline: 'Team 8\'s leader and a master of illusion.',
      importance: 'major',
      clan: null,
      intro: [
        now('The jōnin leader of Team 8 — Hinata, Kiba and Shino.'),
        at(141, 'A genjutsu specialist, she was among the first to face Itachi Uchiha on his return to Konoha; even he acknowledged her skill.', wiki(141, 'Kurenai_Y%C5%ABhi', 'Kurenai against Itachi.')),
        at(342, 'She was expecting Asuma\'s child when he died.', title(342, 'Asuma\'s last words about the child.', 'medium')),
      ],
    },

    /* ---------- Team Guy ---------- */
    tenten: {
      tagline: 'Team Guy\'s weapons specialist.',
      importance: 'supporting',
      intro: [
        now('A member of Team Guy alongside Neji and Rock Lee, who dreams of becoming a legendary kunoichi like Tsunade.'),
        at(74, 'She fights by summoning waves of weapons from scrolls, but lost her preliminary match when Temari\'s wind blew every one of them away.', wiki(74, 'Temari', 'Tenten against Temari.')),
      ],
      relationships: [
        now(bond('might-guy', 'mentor', 'Team leader', 'Student')),
        now(bond('neji', 'teammate', 'Team Guy', 'Team Guy')),
        now(bond('rock-lee', 'teammate', 'Team Guy', 'Team Guy')),
      ],
    },

    /* ---------- The Sand siblings ---------- */
    temari: {
      tagline: 'A blunt, fan-wielding kunoichi of the Sand.',
      importance: 'major',
      clan: byMarriage('nara'),
      intro: [
        now('A sharp-tongued, fan-wielding kunoichi who arrives in Konoha with her teammates for the Chūnin Exams.'),
        at(59, 'She is the older sister of Kankurō and Gaara, and in Part I she lived in fear of her youngest brother.', wiki(59, 'Temari', 'Temari and her younger siblings.')),
        at(106, 'Her giant war fan turns her wind chakra into cutting gales. She crushed Tenten in the preliminaries and faced Shikamaru in the final round.', wiki(74, 'Temari', 'Temari against Tenten.'), wiki(106, 'Temari', 'Temari\'s fan and her match with Shikamaru.')),
        at(213, 'When Sunagakure later answered Konoha\'s call for help, she rescued Shikamaru from Tayuya of the Sound Four.', title(213, 'Temari arrives to help Shikamaru.', 'medium')),
      ],
      relationships: [
        at(59, bond('kankuro', 'sibling', 'Younger brother', 'Older sister'), wiki(59, 'Temari', 'The Sand siblings.')),
        at(59, bond('gaara', 'sibling', 'Youngest brother', 'Older sister'), wiki(59, 'Temari', 'The Sand siblings.')),
        at(700, bond('shikamaru-nara', 'spouse', 'Husband', 'Wife'), editor(700, 'Married in the epilogue.')),
      ],
    },
    kankuro: {
      tagline: 'Sunagakure\'s master puppeteer and Gaara\'s brother.',
      importance: 'major',
      intro: [
        now('A shinobi who arrives in Konoha for the Chūnin Exams with a bandaged bundle on his back.'),
        at(70, 'The bundle is a battle puppet that he controls with chakra threads; he used it to win his preliminary match.', editor(70, 'Kankurō\'s preliminary match.')),
        at(254, 'He grew close to Gaara after the time skip, and was badly poisoned by Sasori when he went after the Akatsuki who had taken his brother.', wiki(254, 'Kankur%C5%8D', 'Kankurō and Gaara after the time skip.')),
        at(518, 'In the Fourth Shinobi World War he faced the revived Sasori, using Sasori\'s own human puppet against him.', wiki(518, 'Kankur%C5%8D', 'Kankurō against Sasori in the war.')),
      ],
      techniques: [{ ...at(70, 'puppet-technique', editor(70, 'Kankurō\'s preliminary match.')), role: 'learned' as const }],
      relationships: [at(59, bond('gaara', 'sibling', 'Younger brother', 'Older brother'), wiki(59, 'Temari', 'The Sand siblings.'))],
    },

    /* ---------- Konoha ---------- */
    'iruka-umino': {
      tagline: 'The Academy teacher who first believed in Naruto.',
      importance: 'major',
      intro: [
        now('An Academy instructor and the first adult to truly acknowledge Naruto — he protected him from the traitor Mizuki and gave him his forehead protector.'),
        at(139, 'Orphaned young, he knows the loneliness Naruto grew up with.', wiki(139, 'Iruka_Umino', 'Iruka at the memorial for his parents.')),
        at(503, 'His parents died fighting the Nine-Tails on the night Naruto was born.', wiki(503, 'Iruka_Umino', 'Iruka\'s parents and the Nine-Tails attack.')),
      ],
      relationships: [now(bond('naruto', 'student', 'Former student', 'Academy teacher'))],
    },
    yamato: {
      tagline: 'The Anbu captain who inherited the First Hokage\'s power.',
      importance: 'major',
      intro: [
        now('An Anbu captain assigned by Tsunade to lead Team Kakashi while Kakashi recovers.'),
        at(285, 'He served in the Anbu under the Third Hokage — under the code name Tenzō — with one of the finest records in the corps.', wiki(285, 'Yamato', 'Yamato\'s Anbu service.')),
        at(286, 'He can raise wooden structures in an instant, from cages to entire houses.', wiki(286, 'Yamato', 'Yamato\'s Wood Release.')),
        at(291, 'As an infant he was one of sixty children on whom Orochimaru implanted the First Hokage\'s cells, and the only one to survive.', wiki(291, 'Yamato', 'Orochimaru\'s experiment.')),
      ],
      techniques: [{ ...at(286, 'wood-release', wiki(286, 'Yamato', 'Yamato\'s Wood Release.')), role: 'inherited' as const }],
      relationships: [
        at(291, bond('orochimaru', 'enemy', 'Experimented on him as an infant', 'Subject of his experiment'), wiki(291, 'Yamato', 'Orochimaru\'s experiment.')),
        at(284, bond('naruto', 'subordinate', 'Member of his squad', 'Squad leader'), title(284)),
      ],
    },
    sai: {
      tagline: 'A Root operative learning what it means to have friends.',
      importance: 'major',
      clan: byMarriage('yamanaka'),
      intro: [
        now('A pale, expressionless young shinobi assigned to fill the empty place in Team Kakashi.'),
        at(285, 'He belongs to Root, Danzō\'s secret branch of the Anbu, and was its strongest member of his generation. He fights with ink drawings that come to life.', title(285), wiki(281, 'Sai', 'Sai as a Root member.')),
        at(300, 'Root trained him to erase his emotions; the unfinished picture book he carries is a link to the brother he lost.', title(300, 'Sai\'s picture book.', 'medium')),
        at(305, 'His secret orders were to kill Sasuke. He abandoned them as his bond with Team Kakashi grew.', wiki(305, 'Sai', 'Danzō\'s orders to Sai.')),
      ],
      relationships: [at(284, bond('naruto', 'teammate', 'Team Kakashi', 'Team Kakashi'), title(284))],
    },

    /* ---------- Akatsuki ---------- */
    konan: {
      tagline: 'Akatsuki\'s angel, who fights with paper.',
      importance: 'major',
      intro: [
        now('A member of Akatsuki who works at the side of its leader, Pain.'),
        at(371, 'She folds her body into thousands of sheets of paper, which she hardens into blades, shuriken and restraints.', wiki(371, 'Konan', 'Konan\'s paper ninjutsu.')),
        at(373, 'Like Nagato, she was a war orphan of Amegakure, taken in and trained by Jiraiya together with Yahiko.', title(373, undefined, 'medium'), wiki(373, 'Konan', 'Jiraiya and Konan.')),
        at(510, 'After Nagato\'s death she left Akatsuki and turned on its masked leader to protect Naruto, and was killed in that fight.', editor(510, 'Konan against the masked man (ch. 508–510).')),
      ],
      relationships: [at(599, bond('obito-uchiha', 'enemy', 'Killed her', 'Killed her'), editor(510, 'Konan against the masked man.'), title(599, 'Held back until the masked man is revealed as Obito.'))],
      milestones: [at(510, death('Killed by the masked man'), editor(510, 'Konan against the masked man.'))],
    },
    sasori: {
      tagline: 'The Red Sand puppet master who made himself a puppet.',
      importance: 'major',
      intro: [
        now('Deidara\'s partner in Akatsuki, a hunched figure who hates to be kept waiting.'),
        at(251, 'A rogue ninja of Sunagakure and the most feared puppeteer it ever produced; he built the very puppets Kankurō uses.', wiki(251, 'Sasori', 'Sasori\'s reputation and puppets.')),
        at(266, 'The hunched figure was itself a puppet. His true body had long since been rebuilt as a puppet of his own design, and he faced his grandmother Chiyo and Sakura with a collection of human puppets.', title(266), wiki(264, 'Sasori', 'Sasori\'s human puppets.')),
        at(275, 'He was defeated by Chiyo and Sakura, and before he died told Sakura of a spy he had placed under Orochimaru.', wiki(275, 'Sasori', 'Sasori\'s last words.')),
      ],
      relationships: [at(266, bond('chiyo', 'family', 'Grandmother', 'Grandson'), title(266))],
      milestones: [at(275, death('Defeated by Chiyo and Sakura'), wiki(275, 'Sasori', 'Sasori\'s death.'))],
    },
    hidan: {
      tagline: 'Akatsuki\'s immortal zealot.',
      importance: 'major',
      intro: [
        now('A foul-mouthed, scythe-wielding member of Akatsuki, partnered with Kakuzu.'),
        at(314, 'Once a shinobi of Yugakure, he left when it gave up war for tourism, and follows the god Jashin, whose teachings make slaughter a sacred act.', wiki(313, 'Hidan', 'Hidan\'s beliefs.'), wiki(314, 'Hidan', 'Hidan and Yugakure.')),
        at(322, 'He cannot die by ordinary means. Once he tastes an opponent\'s blood and stands in his ritual circle, every wound he inflicts on himself is dealt to them instead.', wiki(322, 'Hidan', 'Hidan\'s immortality and curse ritual.')),
        at(338, 'After he killed Asuma, Shikamaru lured him into a trap and buried him alive in his clan\'s forest.', title(337), editor(338, 'Shikamaru\'s revenge on Hidan.')),
      ],
      relationships: [
        now(bond('kakuzu', 'teammate', 'Akatsuki partner', 'Akatsuki partner')),
        at(330, bond('asuma-sarutobi', 'enemy', 'Killed him', 'Killed by him'), title(330)),
        at(338, bond('shikamaru-nara', 'enemy', 'Defeated and buried him', 'Avenged his teacher on him'), editor(338, 'Shikamaru\'s revenge on Hidan.')),
      ],
    },
    kakuzu: {
      tagline: 'Akatsuki\'s bounty hunter with five hearts.',
      importance: 'supporting',
      intro: [
        now('A money-obsessed bounty hunter in Akatsuki, partnered with Hidan.'),
        at(332, 'His body is stitched together with dark threads, and he carries extra hearts taken from his victims, each with its own chakra nature.', wiki(332, 'Kakuzu', 'Kakuzu\'s threads.'), wiki(337, 'Kakuzu', 'Kakuzu\'s hearts.')),
        at(336, 'Long ago, as an elite ninja of Takigakure, he was sent to assassinate the First Hokage and failed.', wiki(336, 'Kakuzu', 'Kakuzu and Hashirama.')),
        at(342, 'Naruto\'s Wind Release: Rasenshuriken destroyed most of his hearts, and Kakashi finished him.', editor(342, 'The end of the fight with Kakuzu (ch. 341–342).')),
      ],
      milestones: [at(342, death('Defeated by Naruto and Kakashi'), editor(342, 'The end of the fight with Kakuzu.'))],
    },

    /* ---------- Kumogakure ---------- */
    'killer-b': {
      tagline: 'Kumo\'s rapping jinchūriki of the Eight-Tails.',
      importance: 'major',
      intro: [
        now('A rapping, sword-juggling shinobi of Kumogakure who never misses a chance to work on his lyrics.'),
        at(411, 'He is the jinchūriki of the Eight-Tails, and one of the very few in full partnership with his tailed beast.', title(411), wiki(458, 'Killer_B', 'Killer B\'s control of the Eight-Tails.')),
        at(417, 'He is the Raikage\'s sworn brother.', editor(417, 'The Raikage learns of B\'s capture.')),
        at(492, 'Shunned as a child like Naruto, he became Kumo\'s hero instead — and trained Naruto to master the Nine-Tails\' power.', wiki(492, 'Killer_B', 'B as Kumo\'s hero.'), wiki(494, 'Killer_B', 'B\'s childhood.')),
      ],
      relationships: [
        at(417, bond('a-fourth-raikage', 'sibling', 'Sworn brother', 'Sworn brother'), editor(417, 'The Raikage and B.'), wiki(541, 'A_(Fourth_Raikage)', 'How A and B became brothers.')),
        at(492, bond('naruto', 'ally', 'Fellow jinchūriki and friend', 'Fellow jinchūriki and teacher'), wiki(492, 'Killer_B', 'B and Naruto.')),
      ],
    },
    'a-fourth-raikage': {
      tagline: 'The Fourth Raikage, Kumo\'s thunderous leader.',
      importance: 'major',
      intro: [
        now('The Fourth Raikage, the hot-headed, enormously powerful leader of Kumogakure.'),
        at(463, 'Wrapped in his Lightning Release Chakra Mode he moves almost too fast to follow; he battered Sasuke at the Five Kage Summit, and cut off his own arm rather than let Amaterasu consume him.', title(463), wiki(462, 'A_(Fourth_Raikage)', 'The Raikage\'s lightning armour.'), wiki(464, 'A_(Fourth_Raikage)', 'The Raikage loses his arm.')),
        at(541, 'Killer B is not his blood brother: B was chosen as a child to be his tag-team partner, and they have been brothers ever since.', wiki(541, 'A_(Fourth_Raikage)', 'How A and B became brothers.')),
      ],
      milestones: [at(464, { kind: 'battle' as const, label: 'Loses his arm fighting Sasuke' }, wiki(464, 'A_(Fourth_Raikage)', 'The Raikage loses his arm.'))],
    },

    /* ---------- The other Kage ---------- */
    onoki: {
      tagline: 'The Third Tsuchikage, the oldest of the Kage.',
      importance: 'major',
      intro: [
        now('The Third Tsuchikage, the elderly, irritable leader of Iwagakure, who floats above the ground.'),
        at(467, 'His Dust Release, which merges earth, fire and wind, can reduce a target to nothing.', wiki(513, 'Onoki', 'Ōnoki\'s Dust Release.'), editor(467, 'Ōnoki uses Dust Release at the Summit.')),
        at(469, 'He is the only living Kage to have fought Madara Uchiha.', wiki(469, '%C5%8Cnoki', 'Ōnoki and Madara.')),
      ],
    },
    'mei-terumi': {
      tagline: 'The Fifth Mizukage, who brought Kirigakure out of its bloody past.',
      importance: 'major',
      intro: [
        now('The Fifth Mizukage, the leader of Kirigakure.'),
        at(466, 'She has two kekkei genkai: Lava Release, which spits melting mud, and Boil Release, a corrosive mist.', wiki(466, 'Mei_Terumi', 'Mei\'s kekkei genkai.')),
      ],
      relationships: [at(454, bond('chojuro', 'subordinate', 'Bodyguard', 'Mizukage'), wiki(454, 'Mei_Terumi', 'Mei leaves for the Summit with Chōjūrō.'))],
    },

    /* ---------- Taka ---------- */
    'suigetsu-hozuki': {
      tagline: 'A sharp-tongued swordsman who can turn into water.',
      importance: 'major',
      intro: [
        now('A sharp-tongued prisoner of Orochimaru, freed by Sasuke to join his new team.'),
        at(347, 'He can turn his body to water, and wants to collect the swords of the Seven Ninja Swordsmen of the Mist — starting with Zabuza\'s.', title(347, 'Sasuke and Suigetsu set off for Zabuza\'s sword.', 'medium'), wiki(412, 'Suigetsu_H%C5%8Dzuki', 'Suigetsu\'s water body.')),
        at(523, 'He and his older brother Mangetsu were born in Kirigakure, where both were thought prodigies.', wiki(523, 'Suigetsu_H%C5%8Dzuki', 'Suigetsu and Mangetsu.')),
      ],
      relationships: [
        now(bond('sasuke', 'leader', 'Team leader', 'Teammate')),
        at(523, bond('mangetsu-hozuki', 'sibling', 'Older brother', 'Younger brother'), wiki(523, 'Suigetsu_H%C5%8Dzuki', 'Suigetsu and Mangetsu.')),
      ],
    },
    karin: {
      tagline: 'Taka\'s sensor, who heals with a bite.',
      importance: 'major',
      intro: [
        now('A kunoichi running one of Orochimaru\'s hideouts, recruited by Sasuke for his new team.'),
        at(348, 'She is an exceptional sensor who can track chakra over great distances.', wiki(348, 'Karin', 'Karin\'s sensing.')),
        at(412, 'Letting a wounded ally bite her restores their chakra and heals them.', wiki(412, 'Karin', 'Karin\'s healing bite.')),
      ],
      relationships: [
        now(bond('sasuke', 'leader', 'Team leader', 'Teammate')),
        at(349, bond('suigetsu-hozuki', 'teammate', 'Taka', 'Taka'), title(349, 'Taka gathers its members.', 'medium')),
      ],
    },
    jugo: {
      tagline: 'A gentle giant at the mercy of his own rage.',
      importance: 'major',
      intro: [
        now('A gentle young man subject to uncontrollable fits of murderous rage, held in Orochimaru\'s northern hideout.'),
        at(349, 'His clan\'s ability to absorb natural energy is the origin of the cursed seals Orochimaru branded on his followers.', wiki(349, 'J%C5%ABgo', 'Jūgo and the cursed seals.')),
        at(413, 'He can reshape his own body freely with that power, without the cursed seal eating away at him.', wiki(413, 'J%C5%ABgo', 'Jūgo\'s transformation.')),
      ],
      techniques: [{ ...at(413, 'sage-transformation', wiki(413, 'J%C5%ABgo', 'Jūgo\'s transformation.')), role: 'inherited' as const }],
      relationships: [
        at(349, bond('sasuke', 'leader', 'Team leader', 'Teammate'), title(349, undefined, 'medium')),
        at(349, bond('karin', 'teammate', 'Taka', 'Taka'), title(349, undefined, 'medium')),
      ],
    },

    /* ---------- Clan corrections on other records ---------- */
    sakura: { clan: byMarriage('uchiha') },
    karui: { clan: byMarriage('akimichi') },
    tsunade: { clan: at(619, 'senju', wiki(619, 'Tsunade', 'Tsunade as Hashirama\'s granddaughter.')) },
  },

  jutsu: {
    'fang-passing-fang': {
      reveal: reveal(76, title(76, 'Kiba\'s match against Naruto.', 'medium')),
      tagline: 'The Inuzuka spinning drill attack.',
      classification: ['taijutsu'],
      description: [now('The user spins at high speed and drills into the enemy like a living tornado; paired with a ninja dog it becomes a double assault from two directions.')],
      simulationProfile: { form: 'body', delivery: 'charge', scale: 'body', potential: 'high', note: 'Two spinning vortices converging on a target.' },
    },
    'four-legs-technique': {
      reveal: reveal(76, title(76, 'Kiba\'s match against Naruto.', 'medium')),
      tagline: 'The Inuzuka beast stance.',
      classification: ['ninjutsu'],
      description: [now('The user drops onto all fours and sharpens their body and senses like a beast, greatly increasing speed and ferocity.')],
    },
    'puppet-technique': {
      reveal: reveal(70, editor(70, 'Kankurō\'s preliminary match.')),
      tagline: 'Controlling puppets with chakra threads.',
      classification: ['ninjutsu'],
      description: [now('The puppeteer attaches nearly invisible chakra threads to a puppet and moves it like a living fighter, keeping their own body out of harm\'s way. Concealed blades, poison and mechanisms make the puppet deadly.')],
      simulationProfile: { form: 'construct', delivery: 'static', scale: 'body', potential: 'medium', note: 'Fine glowing threads from the fingertips to a puppet.' },
    },
  },

  archive: {},
};
