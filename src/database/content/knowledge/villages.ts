import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, reveal, sequel } from '../enrichmentKit.ts';

import { S, databook } from './kit.ts';

/**
 * Hidden villages, plus the three sage realms the imported data files as
 * villages (Mount Myōboku, Ryūchi Cave, Shikkotsu Forest). Each lead says what
 * makes the place itself; sections cover history, land, leadership, military
 * traditions and conflicts.
 */
const clan = (id: string) => ({ kind: 'clan' as const, id });
const jutsu = (id: string) => ({ kind: 'jutsu' as const, id });
const village = (id: string) => ({ kind: 'village' as const, id });
const org = (id: string) => ({ kind: 'organization' as const, id });
const place = (id: string) => ({ kind: 'location' as const, id });

export const villages: Pick<Enrichment, 'jutsu' | 'archive'> = {
  jutsu: {},
  archive: {
    konoha: {
      aliases: [now('Hidden Leaf Village'), now('Village Hidden in the Leaves'), now('Konoha')],
      facts: [
        at(625, { label: 'Founded by', value: 'Hashirama Senju and Madara Uchiha, uniting the Senju and Uchiha clans' }, read(625, 'The village is founded.')),
        at(440, { label: 'Hokage', value: 'Hashirama, Tobirama, Hiruzen, Minato, Tsunade' }, read(172, 'Tsunade returns as Hokage.'), read(440, 'Minato as the Fourth.')),
        at(700, { label: 'Later Hokage', value: 'Kakashi Hatake (Sixth), Naruto Uzumaki (Seventh)' }, epilogue, sequel('The Sixth and Seventh Hokage.')),
        now({ label: 'Ideal', value: 'The Will of Fire' }),
        now({ label: 'Rank system', value: 'Academy student, genin, chūnin, jōnin, Hokage' }),
      ],
      sections: [
        S('history',
          at(625, 'Konoha was the first hidden village. In the Warring States period, shinobi clans fought one another for hire, and children died on battlefields. Hashirama Senju and Madara Uchiha, heads of the two most powerful clans, ended that cycle by uniting their clans in a single village under one leader, the Hokage.', read(625, 'The village is founded.'), read(399, 'Uchiha and Senju.')),
          at(626, 'Other nations, seeing what two rival clans had built, copied the model. The age of the great shinobi villages began — and with it, the age of great wars between them.', read(626, 'Other nations follow.')),
          at(626, 'Madara soon abandoned the village and was defeated by Hashirama. The Second Hokage, Tobirama, then built much of the village\'s system of government and defence.', read(626, 'Madara leaves.')),
        ),
        S('leaders',
          now('The Hokage — "Fire Shadow" — is the village\'s leader and strongest shinobi, appointed with the approval of the Land of Fire\'s ruler, the daimyō. Their faces are carved into the Hokage Monument above the village.'),
          at(172, 'The first three Hokage were Hashirama, his brother Tobirama and their student Hiruzen Sarutobi. The Fourth, the brilliant Minato Namikaze, died sealing the Nine-Tails. Hiruzen came out of retirement until he fell during Orochimaru\'s invasion, after which Tsunade became the Fifth.', read(138, 'Hiruzen dies.'), read(172, 'The Fifth comes home.')),
          at(450, 'When Tsunade fell into a coma after Pain\'s assault, the elder Danzō Shimura was named Hokage-designate, a choice that never became official.', read(450, 'The Sixth Hokage.'), read(488, 'Kakashi agrees to become Hokage after Danzō\'s death.')),
          at(700, 'In the sequel era, Kakashi serves as the Sixth Hokage and then hands the office to Naruto, the Seventh.', epilogue, sequel('The Sixth and Seventh Hokage.')),
          now('The Hokage governs with a council of elders and advisers, and works alongside the village\'s great clans.'),
        ),
        S('military',
          now('Konoha trains its shinobi from childhood in the Ninja Academy. Graduates become genin and are placed in three-person teams under a jōnin teacher, taking missions ranked from D (chores) to S (the most dangerous). Promotion to chūnin comes through the Chūnin Exams, often held jointly with allied villages.'),
          now('The village also maintains elite and specialist units, such as ANBU, the masked special forces answering directly to the Hokage, and a medical corps.'),
          at(285, 'In secret, the elder Danzō kept a unit of his own: Root, trained to feel nothing and to serve no one but him.', read(285, 'Danzō and Root.')),
          now('Its defining ideal is the Will of Fire: the belief that the whole village is a family, and that the duty to protect it passes from each generation to the next.'),
        ),
        S('land',
          now('The village sits in the forested heart of the Land of Fire, the largest and richest of the great nations. Thick woods surround it, and its walls, main gate and the cliff of the Hokage Monument frame a dense town of houses, shops and training grounds.'),
          now('Several great clans live within it — among them the Hyūga, Nara, Akimichi, Yamanaka, Aburame and Inuzuka, and once the Uchiha in their own district.'),
        ),
        S('conflicts',
          now('Konoha fought in all three earlier Shinobi World Wars.'),
          now('Twelve years before the story, the Nine-Tails attacked the village and killed the Fourth Hokage.'),
          at(224, 'The near-extermination of the Uchiha clan left a scar inside the village itself.', read(224, 'That night.')),
          at(138, 'Orochimaru\'s invasion with Sunagakure cost the Third Hokage his life.', read(138, 'The invasion ends.')),
          at(429, 'Pain later flattened almost the entire village in a single attack, before reviving most of those he had killed.', read(429, 'Pain flattens Konoha.'), read(449, 'Everyone returns.')),
          at(468, 'Each time the village rebuilt — and in the Fourth Shinobi World War its shinobi fought alongside every other nation.', read(468, 'Toward an alliance.')),
        ),
      ],
      related: [now(place('hokage-monument')), now(place('ninja-academy')), now(place('hokage-building')), now(place('konoha-main-gate')), at(118, clan('senju'), read(118, 'The first two Hokage.')), at(285, org('root'), read(285, 'Danzō\'s Root.'))],
    },

    sunagakure: {
      aliases: [now('Hidden Sand Village'), now('Village Hidden in the Sand'), now('Suna')],
      facts: [
        at(129, { label: 'Kazekage', value: 'Third (disappeared), Fourth (Rasa), Fifth (Gaara)' }, read(129, 'Gaara\'s father, the Fourth Kazekage.'), read(267, 'The Third Kazekage.')),
        at(129, { label: 'Tailed beast', value: 'The One-Tails, Shukaku' }, read(129, 'Gaara\'s past.')),
        at(252, { label: 'Specialities', value: 'Puppetry, wind techniques, poisons' }, read(252, 'Chiyo.')),
      ],
      sections: [
        S('land',
          now('Sunagakure lies in the deserts of the Land of Wind, hidden inside a ring of sheer rock cliffs that breaks the sandstorms. Its buildings are rounded, thick-walled and built from the earth itself to survive heat and wind.'),
          now('The desert shapes the village. Its soil cannot feed a large population, so the village is smaller than Konoha and depends heavily on the missions it sells — and on its daimyō\'s willingness to keep funding it.'),
        ),
        S('military',
          at(252, 'Suna is famous for puppetry: shinobi who fight with mechanical puppets controlled by chakra threads, often loaded with hidden blades and poisons. Chiyo of the village elders was its great master; her grandson Sasori turned the art into something monstrous.', read(252, 'Chiyo.'), read(266, 'Sasori\'s true form.')),
          now('Its other speciality is wind: Temari\'s giant fan is typical of a village where wind is everywhere.'),
          at(267, 'Its Kazekage have often relied on rare abilities: the Third Kazekage, considered the strongest in the village\'s history, controlled iron sand with Magnet Release.', read(267, 'The Third Kazekage.')),
        ),
        S('leaders',
          now('The village is led by the Kazekage — "Wind Shadow" — alongside a council of elders.'),
          at(131, 'The Fourth Kazekage, Rasa, had the One-Tails sealed inside his own unborn son, Gaara, to create a weapon for the village — then ordered the boy\'s death when he proved uncontrollable.', read(129, 'Gaara\'s past.'), read(131, 'Yashamaru\'s confession.')),
          at(262, 'The sealing itself was carried out by the elder Chiyo, who later came to doubt whether ruining a child\'s life for the village\'s sake had been right.', read(262, 'Chiyo\'s confession.')),
          at(247, 'After Orochimaru murdered Rasa and took his place during the invasion of Konoha, the village chose Gaara as Fifth Kazekage.', read(247, 'Gaara as Kazekage.')),
        ),
        S('conflicts',
          at(138, 'Weakened and resentful, Suna joined Otogakure in invading Konoha, unaware that its own Kazekage had already been killed and replaced by Orochimaru.', read(138, 'The invasion ends.'), read(213, 'Suna\'s debt.')),
          at(213, 'Once the deception came out, Suna allied itself with Konoha and sent the Sand siblings to help retrieve Sasuke.', read(213, 'A great debt.')),
          at(280, 'When Akatsuki abducted Gaara, Konoha came to rescue him, and Chiyo gave her own life to revive him.', read(279, 'Chiyo\'s last words.'), read(280, 'Thank Chiyo.')),
          at(516, 'In the Fourth Shinobi World War, Gaara commanded the Allied forces in the field.', read(516, 'Gaara\'s speech.')),
        ),
      ],
      related: [at(252, jutsu('puppet-technique'), read(252, 'Puppetry.')), at(138, village('otogakure'), read(138, 'The invasion.')), now(village('konoha'))],
    },

    kirigakure: {
      tagline: 'The Village Hidden in the Mist.',
      aliases: [now('Hidden Mist Village'), now('Village Hidden in the Mist'), now('Kiri')],
      overview: [
        now('The hidden village of the Land of Water, an island nation wrapped in sea mist. For much of the story Kirigakure stands for the darkest side of shinobi life: brutal training, civil war and the persecution of its own people.'),
        at(14, 'It was once called the "Village of the Bloody Mist", after graduation exams in which students had to kill one another.', read(14, 'Zabuza and the old graduation exam.')),
      ],
      facts: [
        now({ label: 'Nation', value: 'Land of Water' }),
        now({ label: 'Leader', value: 'Mizukage' }),
        at(458, { label: 'Mizukage', value: 'Yagura (Fourth), Mei Terumi (Fifth)' }, read(458, 'Mei at the Summit.'), read(507, 'The Fourth Mizukage.')),
        at(522, { label: 'Elite unit', value: 'The Seven Ninja Swordsmen of the Mist' }, read(522, 'The Seven Swordsmen.')),
      ],
      sections: [
        S('history',
          at(29, 'After civil war swept the Land of Water, people with kekkei genkai — abilities inherited through blood — were blamed, feared and hunted. Families hid their gifts or were killed for them, as Haku\'s mother was.', read(29, 'Haku\'s past.')),
          at(14, 'Its harsh customs produced shinobi such as Zabuza Momochi, the "Demon of the Hidden Mist", who later tried to overthrow the Mizukage and fled the village.', read(14, 'Zabuza.')),
          at(507, 'Much of that cruelty was traced to the Fourth Mizukage, Yagura, whose rule turned out to have been controlled by someone else through genjutsu.', read(507, 'The Fourth Mizukage was being controlled.')),
          at(458, 'By the time of the Kage Summit, Mei Terumi leads as the Fifth Mizukage and is trying to put the Bloody Mist behind the village.', read(458, 'The Summit.')),
        ),
        S('military',
          at(522, 'The village\'s pride was its Seven Ninja Swordsmen, each wielding one of seven legendary blades. Several of them, Zabuza and Kisame among them, ended up as deserters.', read(522, 'The Seven Swordsmen.')),
          now('Water techniques and the Hidden Mist Technique, which hides the user in thick fog, are the village\'s signature, along with "silent killing" — assassination by sound alone.'),
          at(466, 'Its rare bloodlines — ice, boil and lava among them — were once persecuted, yet the Fifth Mizukage herself wields two of them.', read(466, 'Lava and vapour.')),
        ),
      ],
      related: [at(522, org('seven-ninja-swordsmen-of-the-mist'), read(522, 'The swordsmen.')), at(29, clan('yuki'), read(29, 'The Yuki.')), at(347, clan('hozuki'), read(347, 'The Hōzuki.')), now(place('land-of-water'))],
    },

    kumogakure: {
      tagline: 'The Village Hidden in the Clouds.',
      aliases: [now('Hidden Cloud Village'), now('Village Hidden in the Clouds'), now('Kumo')],
      overview: [
        now('The hidden village of the Land of Lightning, built among high mountain peaks wrapped in cloud. Kumogakure prizes raw strength, and it has long tried to add other clans\' powers to its own.'),
        at(102, 'Years before the story, its head ninja tried to abduct the young Hinata Hyūga while visiting Konoha for a peace treaty — an incident that cost Neji\'s father his life.', read(102, 'The Kumogakure incident.')),
      ],
      facts: [
        now({ label: 'Nation', value: 'Land of Lightning' }),
        now({ label: 'Leader', value: 'Raikage' }),
        at(410, { label: 'Raikage', value: 'A, the Fourth Raikage' }, read(410, 'The Raikage.')),
        at(413, { label: 'Tailed beasts', value: 'Two-Tails (Yugito Nii) and Eight-Tails (Killer B)' }, read(313, 'Yugito.'), read(413, 'The Eight-Tails.')),
      ],
      sections: [
        S('military',
          at(410, 'Kumogakure is a military power. Its Raikage — "Lightning Shadow" — have tended to lead from the front, and the Fourth, A, coats his body in lightning to reach blinding speed and crushing strength.', read(410, 'The Raikage.'), read(461, 'The Raikage fights Sasuke.')),
          at(413, 'The village keeps two tailed beasts, and is the only one whose jinchūriki are treated with real respect. Killer B, the Raikage\'s adopted brother, has full control of the Eight-Tails.', read(413, 'The Eight-Tails.'), read(538, 'A and B.')),
        ),
        S('conflicts',
          at(102, 'Kumo\'s ambitions have caused crises: the attempt to steal the Hyūga\'s Byakugan nearly started a war with Konoha.', read(102, 'The Kumogakure incident.')),
          at(527, 'Generations earlier, during peace talks between the Second Hokage and the Second Raikage, a Kumo force led by the brothers Kinkaku and Ginkaku staged a coup — part of the village\'s turbulent past.', read(527, 'The brothers\' past.')),
          at(417, 'When Sasuke attacked Killer B, the Raikage called the five Kage together for a summit on Akatsuki.', read(417, 'A summit called.')),
          at(468, 'That summit ended with war declared — and with all five great villages agreeing to unite against Akatsuki.', read(468, 'Toward an alliance.')),
        ),
      ],
      related: [at(410, clan('yotsuki'), read(410, 'The Raikage\'s family.')), now(place('land-of-lightning')), at(410, place('valley-of-clouds-and-lightning'), read(410, 'Kumo\'s training grounds.'))],
    },

    iwagakure: {
      tagline: 'The Village Hidden in the Stones.',
      aliases: [now('Hidden Stone Village'), now('Village Hidden by Rocks'), now('Iwa')],
      overview: [
        now('The hidden village of the Land of Earth, set among rocky mountains and stone towers. Iwagakure was Konoha\'s great enemy in the Third Shinobi World War, and its shinobi are known for earth techniques and stubborn pride.'),
      ],
      facts: [
        now({ label: 'Nation', value: 'Land of Earth' }),
        now({ label: 'Leader', value: 'Tsuchikage' }),
        at(454, { label: 'Tsuchikage', value: 'Ōnoki, the Third Tsuchikage' }, read(454, 'The Kage set out.')),
        at(515, { label: 'Tailed beasts', value: 'Four-Tails (Rōshi) and Five-Tails (Han)' }, read(515, 'The revived jinchūriki.')),
      ],
      sections: [
        S('conflicts',
          at(241, 'In the Third Shinobi World War, Iwagakure fought Konoha along its borders, through the Land of Grass. Konoha\'s Fourth Hokage-to-be, Minato, wiped out a whole Iwa force on his own — earning a terror of the "Yellow Flash" that the village never forgot.', read(239, 'The Kannabi Bridge.'), read(242, 'The Yellow Flash.')),
          at(458, 'At the Kage Summit, it came out that villages had hired Akatsuki for their own ends; Ōnoki was among those who had used the organisation.', read(458, 'The Summit recalls the past.')),
        ),
        S('military',
          at(546, 'The Tsuchikage line commands Dust Release, a rare advanced nature that disintegrates whatever it touches into particles. Ōnoki inherited it from his teacher, the Second Tsuchikage, Mū.', read(546, 'Old and new Kage.'), read(556, 'Ōnoki and Dust Release.')),
          at(247, 'Iwa has also produced unusual talents of its own — and lost some of them: the bomber Deidara deserted and joined Akatsuki.', read(247, 'Deidara.')),
        ),
        S('leaders',
          at(454, 'Ōnoki, the Third Tsuchikage, has led the village for decades. Small, bad-backed and cynical, he carries the bitterness of the old wars.', read(454, 'The Kage set out.')),
          at(562, 'He had fought Madara Uchiha himself in his youth — and stands against him again when Madara is revived in the war.', read(560, 'Madara on the battlefield.'), read(562, 'Ōnoki stands.')),
          at(546, 'In the Fourth Shinobi World War he finds his old ideals again and fights alongside his former enemies.', read(546, 'Ōnoki fights the revived Kage.')),
        ),
      ],
      related: [now(place('land-of-earth')), now(village('kusagakure'), read(239, 'War through the Land of Grass.'))],
    },

    amegakure: {
      tagline: 'The Village Hidden in the Rain.',
      aliases: [now('Hidden Rain Village'), now('Village Hidden by Rain'), now('Ame')],
      overview: [
        now('A small hidden village in a small, war-torn country where it almost never stops raining. Amegakure grew up between the great nations\' battlefields — and that history explains almost everything about the people it produced.'),
      ],
      facts: [
        now({ label: 'Nation', value: 'A small country between the Lands of Fire, Wind and Earth' }),
        at(369, { label: 'Former leader', value: 'Hanzō of the Salamander' }, read(369, 'A god in the rain.')),
        at(369, { label: 'Leader in the story', value: 'Pain, worshipped as a god, with Konan as his angel' }, read(369, 'The war is over.')),
      ],
      sections: [
        S('history',
          at(373, 'Amegakure\'s country was a battleground in the great nations\' wars. Its children grew up among ruins and corpses. Nagato, Yahiko and Konan were three such orphans, taken in for a time by Jiraiya, who taught them to survive.', read(372, 'Jiraiya and the orphans.'), read(373, 'Teacher and students.')),
          at(446, 'Its long-time leader, Hanzō, was so strong that he gave the Sannin their title. But he feared the orphans\' movement for peace, and his betrayal killed Yahiko.', read(446, 'Hanzō\'s choice.'), read(447, 'The Outer Path.')),
          at(369, 'Nagato took Pain\'s name, won the civil war and wiped out everyone connected to Hanzō. The village became Akatsuki\'s home, and its people came to revere Pain as a god.', read(369, 'A god in the rain.')),
        ),
        S('land',
          at(368, 'The city is a dark maze of towers and pipes under an almost endless rain, built up rather than out.', read(368, 'Jiraiya infiltrates Amegakure.')),
        ),
        S('conflicts',
          at(383, 'Jiraiya infiltrated the village to find Akatsuki\'s leader, and died there fighting Pain.', read(368, 'Jiraiya infiltrates.'), read(383, 'The final chapter.')),
          at(509, 'After Nagato\'s death, Konan led the village and fought Tobi on its lake to protect Nagato\'s memory.', read(509, 'Konan against Tobi.')),
        ),
      ],
      related: [at(369, org('akatsuki'), read(369, 'Akatsuki\'s home.')), at(372, org('ame-orphans'), read(372, 'The three orphans.'))],
    },

    otogakure: {
      tagline: 'The Village Hidden in the Sound.',
      aliases: [now('Hidden Sound Village'), now('Oto')],
      reveal: reveal(40, read(40, 'Otogakure\'s genin at the Chūnin Exams.')),
      overview: [
        now('A young, little-known hidden village whose genin arrive at the Chūnin Exams in Konoha with unusual sound-based weapons — and an unusual interest in Sasuke.'),
        at(93, 'It was founded by Orochimaru as his own base. Less a real village than a network of hideouts and experiments, it served as the private army of a single rogue ninja, and its forces joined Sunagakure in the invasion of Konoha.', read(92, 'Oto revealed.'), read(93, 'The Oto–Suna plan.')),
      ],
      facts: [
        at(93, { label: 'Founder', value: 'Orochimaru' }, read(93, 'Orochimaru\'s village.')),
        at(115, { label: 'Elite unit', value: 'The Sound Four (later Five, with Kimimaro)' }, read(115, 'The Sound Four.')),
      ],
      sections: [
        S('history',
          at(93, 'Orochimaru built Otogakure as a power base and a supply of test subjects after deserting Konoha. Its shinobi were recruited from the desperate and the gifted, and many carried his cursed seals.', read(93, 'The plan.'), read(115, 'The Sound Four.')),
          at(138, 'Its first real act of war was the invasion of Konoha, alongside Suna — a plan that killed the Third Hokage but failed to destroy the village.', read(138, 'The invasion ends.')),
        ),
        S('structure',
          at(346, 'Instead of one town, Oto worked through hidden bases scattered across several countries, each holding prisoners and experiments. After Sasuke defeated Orochimaru, those prisoners were let loose and the network fell apart.', read(346, 'Suigetsu freed.'), read(348, 'Opening the cells.')),
        ),
      ],
      related: [at(93, village('sunagakure'), read(93, 'Allies in the invasion.')), at(115, org('sound-four'), read(115, 'The Sound Four.')), now(org('team-dosu'), read(40, 'Oto\'s genin.'))],
    },

    kusagakure: {
      tagline: 'The Village Hidden in the Grass.',
      reveal: reveal(49, read(49, 'Kusagakure ninja at the Chūnin Exams.')),
      aliases: [now('Hidden Grass Village')],
      overview: [
        now('The hidden village of a small country on the border of the Land of Fire. Its genin come to Konoha for the Chūnin Exams.'),
        at(241, 'Lying between Konoha and Iwagakure, its land became a battlefield in the Third Shinobi World War.', read(239, 'Through Kusagakure.')),
      ],
      facts: [
        at(239, { label: 'Location', value: 'Between the Land of Fire and the Land of Earth' }, read(239, 'The Kannabi Bridge mission.')),
        at(282, { label: 'Landmark', value: 'The Tenchi Bridge' }, read(282, 'Tenchi Bridge.')),
      ],
      sections: [
        S('history',
          at(241, 'In the Third Shinobi World War, Konoha and Iwagakure fought across Kusagakure\'s country. Kakashi Gaiden — the story of the young Kakashi, Obito and Rin — takes place there, around the Kannabi Bridge.', read(239, 'The Kannabi Bridge.')),
          now('Kusagakure genin took part in the Chūnin Exams in Konoha. Orochimaru killed three of them and stole one\'s face to infiltrate the exam.', read(49, 'Anko recognises Orochimaru.')),
        ),
      ],
      related: [at(282, place('tenchi-bridge'), read(282, 'Tenchi Bridge.')), at(239, village('iwagakure'), read(239, 'The war.'))],
    },

    takigakure: {
      tagline: 'The Village Hidden by Waterfalls.',
      aliases: [now('Hidden Waterfall Village')],
      overview: [
        now('A small hidden village in a minor country, protected by waterfalls. Small as it is, it holds a tailed beast and has produced one of Akatsuki\'s most dangerous members.'),
      ],
      facts: [
        at(567, { label: 'Tailed beast', value: 'The Seven-Tails, Chōmei (host: Fū)' }, read(567, 'Fū and the Seven-Tails.')),
        at(336, { label: 'Notable shinobi', value: 'Kakuzu (deserter, Akatsuki)' }, read(336, 'Kakuzu.')),
      ],
      sections: [
        S('history',
          at(336, 'Kakuzu, a Taki shinobi so old that he once fought the First Hokage, deserted the village and joined Akatsuki.', read(336, 'Like the First Hokage.')),
          at(700, 'The official databook adds that he had been sent to assassinate the First Hokage, was punished by his village for failing, and fled with its forbidden techniques.', databook('Third databook (Sha no Sho)', 'Kakuzu\'s past.'), epilogue),
        ),
      ],
      related: [at(336, org('akatsuki'), read(336, 'Kakuzu.'))],
    },

    yugakure: {
      tagline: 'The Village Hidden by Hot Water.',
      aliases: [now('Hidden Hot Water Village')],
      overview: [
        now('The hidden village of the Land of Hot Water, a small country famous for its hot springs. It is best known for the shinobi it lost: Hidan of Akatsuki.'),
      ],
      facts: [
        now({ label: 'Nation', value: 'Land of Hot Water' }),
        at(314, { label: 'Notable shinobi', value: 'Hidan (deserter, Akatsuki)' }, read(312, 'Hidan.')),
      ],
      sections: [
        S('history',
          at(700, 'According to the official databook, the village turned its back on war after the great conflicts and became a peaceful hot-spring resort. Hidan saw that as weakness, deserted, and gave himself to the bloodthirsty cult of Jashin. The manga itself says little about the village.', databook('Third databook (Sha no Sho)', 'Yugakure and Hidan.'), epilogue),
        ),
      ],
      related: [at(314, place('land-of-hot-water'), read(314, 'The Land of Hot Water.'))],
    },

    uzushiogakure: {
      tagline: 'The village of the Uzumaki clan, destroyed in the wars.',
      aliases: [now('Village Hidden by Whirlpools'), now('Uzushio')],
      overview: [
        at(500, 'The hidden village of the Land of Whirlpools and home of the Uzumaki clan. It was famous for sealing techniques and its people\'s unusual vitality — and was destroyed because of them.', read(500, 'Kushina\'s account.')),
      ],
      facts: [
        at(500, { label: 'Clan', value: 'Uzumaki' }, read(500, 'The Uzumaki.')),
        at(500, { label: 'Ally', value: 'Konohagakure' }, read(500, 'Kin of the Senju.')),
        at(500, { label: 'Status', value: 'Destroyed in the wars' }, read(500, 'Uzushio\'s fate.')),
      ],
      sections: [
        S('history',
          at(500, 'The Uzumaki were relatives of the Senju, and Uzushiogakure was Konoha\'s close ally. The bond ran deep: the First Hokage married Mito Uzumaki, and the spiral on Konoha flak jackets is the Uzumaki crest.', read(500, 'Kushina\'s account.')),
          at(500, 'Its mastery of sealing frightened its enemies. In the turmoil of the wars, other nations united to destroy it, and its survivors scattered.', read(500, 'Uzushio\'s fate.')),
        ),
      ],
      related: [at(500, clan('uzumaki'), read(500, 'The Uzumaki.')), at(500, place('land-of-whirlpools'), read(500, 'Its land.'))],
    },

    'mount-myoboku': {
      tagline: 'The hidden home of the toads.',
      aliases: [now('Myōbokuzan')],
      overview: [
        at(376, 'The secret realm of the toads, one of the three great places where senjutsu — the sage art of drawing on nature\'s energy — can be learned. Few humans ever reach it, and those who do are usually the toads\' summoners.', read(376, 'The toads.')),
      ],
      facts: [
        at(376, { label: 'Inhabitants', value: 'Toads, led by the Great Toad Sage' }, read(376, 'The prophecy.')),
        at(409, { label: 'Known for', value: 'Sage Mode training' }, read(409, 'To Mount Myōboku.')),
        at(409, { label: 'Human trainees', value: 'Jiraiya, Naruto' }, read(409, 'Naruto\'s training.')),
      ],
      sections: [
        S('history',
          at(376, 'The Great Toad Sage, oldest of the toads, makes prophecies. He foresaw that Jiraiya would have a student who would bring either salvation or destruction to the world — words that shaped Jiraiya\'s whole life.', read(376, 'The prophecy.')),
          at(409, 'Fukasaku and Shima, the two elder sages, trained Jiraiya in Sage Mode, and after his death took Naruto there to learn it in turn.', read(409, 'To Mount Myōboku.'), read(412, 'What it takes.')),
          at(417, 'The mountain\'s special oil helps trainees draw in natural energy safely; without it, a careless student risks turning to stone.', read(417, 'Without the oil.')),
        ),
      ],
      related: [at(377, jutsu('sage-mode'), read(377, 'Sage Mode.')), now(jutsu('summoning')), at(579, village('ryuchi-cave'), read(579, 'The snakes\' realm.'))],
    },

    'ryuchi-cave': {
      tagline: 'The hidden home of the snakes.',
      overview: [
        at(579, 'The secret realm of the snakes, one of the three great places where sage arts are taught. Like Mount Myōboku for the toads, it is a place for those the snakes accept as their own.', read(579, 'Ryūchi Cave.')),
      ],
      facts: [
        at(579, { label: 'Inhabitants', value: 'Snakes, led by the White Snake Sage' }, read(579, 'The cave.')),
        at(579, { label: 'Human trainee', value: 'Kabuto Yakushi' }, read(579, 'Kabuto\'s training.')),
      ],
      sections: [
        S('history',
          at(579, 'Kabuto found the cave and trained there, mastering snake sage arts that let him surpass his former master Orochimaru — a revelation that shocked even Itachi.', read(579, 'Ryūchi Cave.')),
        ),
      ],
      related: [at(579, jutsu('sage-mode'), read(579, 'Snake sage mode.')), at(579, village('mount-myoboku'), read(579, 'The toads\' realm.'))],
    },

    'shikkotsu-forest': {
      tagline: 'The hidden home of the slugs.',
      overview: [
        at(634, 'The secret realm of the slugs and home of Katsuyu, the giant slug who serves Tsunade and later Sakura. It is counted with Mount Myōboku and Ryūchi Cave among the three great sage realms.', read(634, 'The slugs\' realm.')),
      ],
      facts: [
        at(634, { label: 'Inhabitants', value: 'Slugs, including Katsuyu' }, read(634, 'Katsuyu.')),
      ],
      sections: [
        S('history',
          now('Katsuyu\'s gift is healing: she can split into countless small slugs and channel her summoner\'s healing chakra through each one, as she did to protect every villager in Konoha during Pain\'s assault.', read(422, 'Katsuyu spreads out.')),
        ),
      ],
      related: [now(jutsu('summoning')), at(635, jutsu('katsuyu-immense-network-healing'), read(635, 'Katsuyu\'s healing.'))],
    },

    'daidai-village': {
      tagline: 'A settlement recorded in an imported list; not yet identified.',
      overview: [
        now('SHINOBI\'s imported records list a settlement called Daidai Village, but its source gives no description, and it could not be matched to any chapter of the manga. Nothing about it is presented here as established.'),
      ],
      facts: [now({ label: 'Status', value: 'Unidentified — research open' })],
    },
  },
};
