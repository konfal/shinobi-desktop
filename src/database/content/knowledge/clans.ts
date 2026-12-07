import type { Enrichment } from '../../enrich.ts';
import { anime, animeOnly, at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S, databook, fact } from './kit.ts';

/**
 * Clans. Each lead says what makes the clan matter; sections cover history,
 * inherited abilities, traditions, notable members and where the clan stands.
 * Members themselves are derived from character records (not repeated here).
 */
const clan = (id: string) => ({ kind: 'clan' as const, id });
const jutsu = (id: string) => ({ kind: 'jutsu' as const, id });
const village = (id: string) => ({ kind: 'village' as const, id });
const org = (id: string) => ({ kind: 'organization' as const, id });
const place = (id: string) => ({ kind: 'location' as const, id });

export const clans: Pick<Enrichment, 'jutsu' | 'archive'> = {
  jutsu: {},
  archive: {
    uchiha: {
      facts: [
        fact('Inherited ability', 'Sharingan (a dōjutsu, or "eye technique")'),
        at(223, { label: 'Signature nature', value: 'Fire — mastering the Great Fireball Technique is treated as a coming of age' }, read(223, 'Fugaku teaches Sasuke the clan\'s fireball.')),
        at(222, { label: 'Role in Konoha', value: 'Ran the Konoha Military Police Force' }, read(222, 'Military Police members confront Itachi.')),
        at(671, { label: 'Ancestor', value: 'Indra Ōtsutsuki, elder son of the Sage of the Six Paths' }, read(671, 'Hagoromo names Indra\'s line.')),
        at(224, { label: 'Status', value: 'All but destroyed in a single night; Sasuke survived' }, read(224, 'Sasuke finds the clan dead.')),
      ],
      sections: [
        S('origins',
          at(399, 'Long before hidden villages existed, the Uchiha were one of the two most feared clans for hire in a world of endless small wars. Their eternal rivals were the Senju, and the two clans were set against each other on battlefield after battlefield.', read(399, 'The Uchiha and Senju before the villages.')),
          at(625, 'That rivalry ended only when Madara Uchiha, the clan\'s leader, accepted the peace offered by Hashirama Senju. Together the two clans founded Konoha, the first hidden village — but the title of Hokage went to Hashirama, and Madara came to believe the Uchiha had been sidelined.', read(625, 'The village is founded.'), read(399, 'A Hokage who was not Madara.')),
          at(399, 'Madara eventually broke with the village and fought Hashirama one last time. After his defeat, the rest of the clan stayed in Konoha, but the leadership never fully trusted them again.', read(399, 'Under suspicion.')),
          at(400, 'When the Nine-Tails ravaged Konoha, suspicion fell on the Uchiha, whose eyes can control tailed beasts. The clan was moved to the edge of the village and kept under watch. Resentment hardened into a plan to seize power by force — and the village leadership answered by ordering the clan\'s destruction, a task given to the clan\'s own Itachi.', read(399, 'Konoha suspected an Uchiha.'), read(400, 'A double spy; the order.')),
          at(671, 'Its deepest roots go back further still. The Sage of the Six Paths passed over his elder son, Indra, and chose the younger, Asura, as his successor; Indra\'s descendants became the Uchiha, and his feud with his brother Asura echoed down the generations — through Madara and Hashirama, and finally Sasuke and Naruto.', read(671, 'Asura and Indra.')),
        ),
        S('abilities',
          now('The clan\'s defining trait is the Sharingan, an eye technique — dōjutsu — that awakens in some members, usually in a moment of intense emotion. It lets its user read and predict movement, see the flow of chakra, cast illusions with a glance, and copy techniques they observe.'),
          at(225, 'A rarer, stronger form, the Mangekyō Sharingan, awakens through the trauma of losing someone close. It grants each user unique techniques, such as Tsukuyomi and Amaterasu, but every use costs eyesight.', read(225, 'Itachi on how the Mangekyō awakens.'), read(147, 'Itachi\'s Mangekyō techniques against Kakashi.')),
          at(386, 'Madara overcame that blindness by taking his younger brother Izuna\'s eyes, gaining an Eternal Mangekyō Sharingan whose light never fades.', read(386, 'A brother\'s eyes.')),
          at(392, 'Users of the Mangekyō can also call up Susanoo, a giant warrior of chakra that shields and fights for them.', read(392, 'Itachi reveals Susanoo.')),
          at(587, 'The clan also kept two forbidden eye techniques. Izanagi rewrites reality for a moment, letting the user undo a fatal blow; it costs the eye that casts it, and its abuse in the clan\'s past led to the creation of Izanami, an illusion designed to trap and stop such users.', read(587, 'Itachi explains Izanagi and Izanami.')),
        ),
        S('culture',
          at(223, 'Fire runs through Uchiha identity. Children learn the Great Fireball Technique from their parents, and performing it well marks them as true members of the clan.', read(223, 'The Great Fireball as a family rite.')),
          at(222, 'Inside the village, the Uchiha ran the Military Police Force, which kept order among shinobi. It gave them authority — and also kept them apart, on the margins of the village\'s politics.', read(222, 'The Military Police confronts Itachi.'), read(399, 'The police and Konoha\'s distrust.')),
          at(225, 'Beneath the Naka Shrine in the clan\'s district lay a secret meeting hall holding the clan\'s knowledge about its own eyes.', read(225, 'Itachi tells Sasuke of the Naka Shrine.')),
        ),
        S('members',
          at(399, 'Madara Uchiha, co-founder of Konoha and the clan\'s most legendary shinobi, casts a shadow over the whole story; his younger brother Izuna died in the wars with the Senju.', read(386, 'Madara and Izuna.'), read(399, 'Madara\'s story.')),
          at(227, 'In the present day, Itachi — a prodigy torn between his clan and his village — and his younger brother Sasuke stand at the centre of the clan\'s tragedy.', read(224, 'That night.')),
          at(243, 'Obito Uchiha, a teammate of Kakashi in the Third Shinobi World War, gave Kakashi the Sharingan he still carries.', read(243, 'Obito gives Kakashi his eye.')),
          at(225, 'Shisui Uchiha, Itachi\'s closest friend, was among the clan\'s most gifted shinobi; his death is bound up with the night the clan fell.', read(225, 'Shisui.')),
        ),
        S('status',
          at(224, 'After the massacre, Sasuke was the only Uchiha left in Konoha. Rebuilding the clan became one of his two stated goals, alongside killing the brother who destroyed it.', read(224, 'Sasuke finds his clan dead.'), read(4, 'Sasuke\'s ambition.')),
          at(700, 'In the sequel era, Sasuke and Sakura\'s daughter, Sarada, carries the clan name — and its eyes — into a new generation.', epilogue, sequel('Sarada Uchiha, daughter of Sasuke and Sakura.')),
        ),
      ],
      related: [
        at(399, clan('senju'), read(399, 'The Senju as the Uchiha\'s rivals.')),
        at(222, org('konoha-military-police-force'), read(222, 'The clan\'s police force.')),
        at(147, jutsu('mangekyo-sharingan'), read(147, 'The Mangekyō is first named.')),
        at(392, jutsu('susanoo'), read(392, 'Susanoo.')),
        at(587, jutsu('izanagi'), read(587, 'Izanagi.')),
        at(671, clan('otsutsuki'), read(671, 'Indra\'s line.')),
      ],
    },

    hyuga: {
      facts: [
        fact('Inherited ability', 'Byakugan (a dōjutsu)'),
        fact('Fighting style', 'Gentle Fist'),
        at(78, { label: 'Structure', value: 'A main house and branch houses' }, read(78, 'Two houses of one clan.')),
        at(102, { label: 'Clan head', value: 'Hiashi Hyūga' }, read(102, 'Neji on Hiashi and Hizashi.')),
      ],
      sections: [
        S('abilities',
          now('The Byakugan, the "white eye", gives its user near-360-degree vision that can see through walls and over long distances — and, most importantly, see the chakra network inside a living body, down to its smallest points.'),
          at(79, 'The clan built its fighting style around that sight. Gentle Fist fighters strike with chakra in their palms, aiming at the organs and at the 361 points through which chakra flows. They do not need to break bones: a light touch can shut down an opponent\'s chakra or injure them from the inside.', read(79, 'Gentle Fist against Gentle Fist.')),
          at(101, 'Advanced Hyūga techniques include Eight Trigrams Sixty-Four Palms, a rapid barrage that closes the target\'s chakra points, and Rotation, a spinning wall of chakra released from every point of the body at once. Both are considered secrets of the main house.', read(101, 'Neji\'s Rotation and Sixty-Four Palms against Naruto.')),
          at(196, 'The Byakugan has one tiny blind spot at the back of the neck — a weakness enemies have exploited.', read(196, 'Kidōmaru targets the blind spot.')),
        ),
        S('culture',
          at(78, 'The Hyūga are divided into a main house, which leads the clan, and branch houses, which serve and protect it. The line falls by birth: even twins can end up on opposite sides of it.', read(78, 'Main and branch houses.')),
          at(102, 'Branch members receive the Caged Bird Seal on their foreheads. It lets the main house destroy their brain cells at will, and it seals away their Byakugan at death so the clan\'s secrets cannot be stolen. To young branch members like Neji, it feels like proof that their fate was fixed at birth.', read(102, 'The caged bird seal.')),
          at(105, 'That tension shaped the clan\'s recent history. When Kumogakure tried to abduct the young heiress Hinata, the clan sent Hiashi\'s twin, Hizashi, to die in his brother\'s place — a death that later turned out to be Hizashi\'s own choice.', read(102, 'The abduction and its price.'), read(105, 'Hiashi tells Neji the truth.')),
        ),
        S('origins',
          at(679, 'The manga reveals that the Byakugan is older than the clan: Kaguya Ōtsutsuki, the first wielder of chakra, had it too.', read(679, 'Kaguya\'s Byakugan.')),
          at(700, 'The film The Last, outside the manga, takes the story further: the Hyūga descend from Kaguya\'s son Hamura, whose other descendants went to live on the moon.', epilogue, { canon: 'movie', work: 'The Last: Naruto the Movie', verification: 'cross-checked', confidence: 'medium', note: 'The Ōtsutsuki branch on the moon.' }),
        ),
        S('members',
          at(80, 'Hinata, the gentle heiress, and Neji, the branch-house prodigy who resents her, are the clan\'s two most important young shinobi; their clash in the Chūnin Exams lays bare everything wrong with the clan\'s divisions.', read(78, 'Cousins.'), read(80, 'Hinata answers Neji.')),
          at(102, 'Hiashi leads the clan; Hanabi, Hinata\'s younger sister, is groomed as an alternative heir.', read(102, 'Hiashi and Hizashi.'), read(78, 'Hanabi.')),
          at(614, 'Neji\'s death in the Fourth Shinobi World War, shielding Naruto and Hinata, becomes his own answer to the question of fate he struggled with all his life.', read(614, 'Neji\'s death.')),
        ),
        S('status',
          at(700, 'In the sequel era, Hinata marries Naruto Uzumaki. Their daughter Himawari has awakened the Byakugan, while their son Boruto has a different eye of his own; Hanabi remains with the clan.', epilogue, sequel('Hinata\'s family in the sequel era.')),
        ),
      ],
      related: [
        now(jutsu('gentle-fist')),
        at(679, clan('otsutsuki'), read(679, 'Kaguya\'s Byakugan.')),
      ],
    },

    uzumaki: {
      facts: [
        at(498, { label: 'Home', value: 'Uzushiogakure, in the Land of Whirlpools' }, read(498, 'Kushina\'s origins.')),
        at(500, { label: 'Relation to Konoha', value: 'Distant kin of the Senju; the Uzumaki spiral is worn on Konoha flak jackets' }, read(500, 'Kushina explains her clan.')),
        at(500, { label: 'Known for', value: 'Vitality, long life and sealing techniques' }, read(500, 'The Uzumaki and sealing.')),
        at(500, { label: 'Status', value: 'Village destroyed in the wars; survivors scattered' }, read(500, 'Uzushio\'s fate.')),
      ],
      sections: [
        S('origins',
          at(500, 'The Uzumaki lived in Uzushiogakure, the Village Hidden by Whirlpools, a small island village in the Land of Whirlpools. They were relatives of the Senju, and allies of Konoha from its earliest days — a bond still worn on Konoha flak jackets, which carry the Uzumaki spiral.', read(500, 'Kushina\'s account of the Uzumaki.')),
          at(500, 'Their skill with seals made them feared. During the wars, other nations destroyed Uzushiogakure, and the surviving Uzumaki scattered across the world.', read(500, 'The clan is scattered.')),
          at(671, 'As kin of the Senju — themselves descendants of Asura, younger son of the Sage of the Six Paths — the Uzumaki share that ancient lineage.', read(671, 'Asura\'s descendants.')),
        ),
        S('abilities',
          at(500, 'Uzumaki chakra is unusually strong and their bodies unusually tough: they recover from wounds that would kill others and tend to live long lives. That vitality made them ideal hosts for tailed beasts.', read(500, 'Why Kushina was chosen.')),
          at(500, 'They were masters of fūinjutsu — sealing techniques, used to lock away chakra, objects or even living creatures. Mito Uzumaki, wife of the First Hokage, used them to seal the Nine-Tails inside herself, and Kushina after her became the beast\'s second host.', read(500, 'Mito and Kushina as hosts.')),
          at(504, 'Kushina could also form chakra chains strong enough to bind the Nine-Tails itself.', read(503, 'Kushina\'s chains hold the Nine-Tails.')),
        ),
        S('members',
          now('Naruto Uzumaki carries the clan name — though for most of the story he knows almost nothing about where it comes from.'),
          at(498, 'His mother Kushina, the "Red Hot-Blooded Habanero", came to Konoha from Uzushiogakure as a child.', read(498, 'Kushina appears to Naruto.'), read(500, 'Kushina\'s childhood.')),
          at(510, 'Nagato, the man behind Pain, was also of Uzumaki descent, which explains how he survived carrying the Rinnegan for so long.', read(510, 'Tobi names Nagato as an Uzumaki.')),
          at(700, 'Outside the manga\'s own pages, the databooks also confirm Karin as an Uzumaki — which is why her chakra heals those who bite her.', databook('Fourth databook (Jin no Sho)', 'Karin\'s clan.'), epilogue),
        ),
        S('status',
          at(700, 'The clan never rebuilt its village. In the sequel era, Naruto becomes the Seventh Hokage, and his children Boruto and Himawari carry the Uzumaki name.', epilogue, sequel('Naruto\'s family in the sequel era.')),
        ),
      ],
      related: [
        at(500, village('uzushiogakure'), read(500, 'Uzushiogakure.')),
        at(500, place('land-of-whirlpools'), read(500, 'The Land of Whirlpools.')),
        at(500, clan('senju'), read(500, 'Senju kinship.')),
      ],
    },

    senju: {
      tagline: 'The clan of the first two Hokage, co-founders of Konoha.',
      overview: [
        now('A great shinobi clan of the Land of Fire and the family of the First and Second Hokage. Together with their old enemies the Uchiha, the Senju founded Konoha, and the village\'s ideals were shaped by them.'),
      ],
      facts: [
        at(399, { label: 'Rivals', value: 'The Uchiha' }, read(399, 'The two clans at war.')),
        at(118, { label: 'Notable members', value: 'Hashirama (First Hokage), Tobirama (Second Hokage)' }, read(118, 'Orochimaru revives the first two Hokage.')),
        at(671, { label: 'Ancestor', value: 'Asura Ōtsutsuki, younger son of the Sage of the Six Paths' }, read(671, 'Asura\'s line.')),
        at(158, { label: 'Later generations', value: 'Tsunade, the Fifth Hokage, is Hashirama\'s granddaughter' }, read(158, 'Tsunade.')),
      ],
      sections: [
        S('origins',
          at(399, 'In the Warring States period, before the hidden villages, the Senju were known as the clan of a "thousand skills", hired by countries to fight their wars. Their great rivals were the Uchiha, and the two clans cut each other down for generations.', read(399, 'Uchiha and Senju.')),
          at(622, 'Children died young on both sides. Hashirama, the eldest son of the clan head Butsuma, lost two little brothers to the fighting and dreamed of a place where children would not have to die in battle.', read(622, 'A brother lost.')),
          at(625, 'As clan head, Hashirama finally made that dream real. He offered peace to Madara Uchiha, and the two clans founded Konoha together. Hashirama became the First Hokage.', read(625, 'The village is founded.')),
        ),
        S('abilities',
          at(118, 'The Senju were famed for strength across many skills rather than a single bloodline. Hashirama, however, possessed Wood Release, a unique ability to create living trees from chakra; he used it to subdue the tailed beasts.', read(118, 'Hashirama\'s trees.'), read(399, 'Hashirama\'s power over tailed beasts.')),
          at(119, 'His brother Tobirama was an innovator rather than a prodigy of nature: a master of water techniques and the inventor of the forbidden Impure World Reincarnation, which Orochimaru later used to raise the Hokage themselves.', read(119, 'The revived Hokage.')),
          at(606, 'Senju bodies carry powerful life energy. Hashirama\'s cells became coveted after his death, and when combined with Uchiha power they could awaken the Rinnegan.', read(606, 'Senju cells and the Rinnegan.')),
        ),
        S('culture',
          at(626, 'Hashirama\'s vision — that a village is a family, and that its people should protect one another — became Konoha\'s "Will of Fire".', read(626, 'What a shinobi is.')),
          at(620, 'Tobirama, more practical, built the institutions to defend that vision, and he remained deeply wary of the Uchiha.', read(620, 'Tobirama and the Uchiha.')),
        ),
        S('members',
          at(158, 'In the present day, Tsunade, Hashirama\'s granddaughter, is the clan\'s best-known heir and becomes the Fifth Hokage. Her little brother Nawaki, who also dreamed of being Hokage, died young in battle.', read(158, 'Tsunade.'), read(160, 'Nawaki.')),
        ),
        S('status',
          at(576, 'By the time of the story the clan has dwindled. Even Madara, revived in the war, scorns Tsunade for having none of her grandfather\'s gifts — before she proves otherwise.', read(576, 'A weak Senju.')),
          at(671, 'In the deep history of chakra, the Senju descend from Asura, younger son of the Sage of the Six Paths, whose will was later reborn in Hashirama and then Naruto.', read(671, 'Asura and Indra.')),
        ),
      ],
      related: [
        now(village('konoha')),
        at(399, clan('uchiha'), read(399, 'Rivals.')),
        at(500, clan('uzumaki'), read(500, 'Senju kin.')),
        at(122, jutsu('wood-release'), read(122, 'Hashirama\'s wood.')),
      ],
    },

    aburame: {
      tagline: 'Konoha\'s clan of insect hosts.',
      overview: [
        now('A reserved Konoha clan whose members give their own bodies over to colonies of insects. The bugs nest under the skin, feed on the host\'s chakra, and fight on their behalf — scouting, tracking and draining enemies.'),
      ],
      facts: [
        fact('Speciality', 'Insect techniques (kikaichū, "destruction bugs")'),
        fact('Village', 'Konohagakure'),
        at(69, { label: 'Signature technique', value: 'Parasitic Destruction Insect Technique' }, read(69, 'Shino\'s insects in the Forest of Death.')),
      ],
      sections: [
        S('abilities',
          at(69, 'Aburame babies are offered to the insects at birth, and the colony lives inside them for life. The insects feed on chakra, so a swarm can drain an opponent dry or break apart chakra techniques, and they follow the host\'s commands.', read(69, 'Shino\'s insects.'), read(72, 'Shino\'s preliminary match.')),
          at(72, 'Because the bugs can be left on a target or spread across a battlefield, Aburame make excellent trackers and scouts. Female insects leave a scent the males can follow, and some members raise rare species bred for particular tasks.', read(72, 'Shino plants insects on Zaku.')),
          at(475, 'Some go further: Torune of Root carried microscopic venomous insects that could kill on touch.', read(475, 'Fū and Torune against Tobi.')),
        ),
        S('culture',
          at(72, 'The clan is famously calm and analytical. Hidden behind high collars and dark glasses, its members can seem cold, but their silence reflects a methodical, patient way of fighting.', read(72, 'Shino\'s composure.')),
        ),
        S('members',
          now('Shino Aburame, a member of Team 8, is the clan\'s main representative in the story; his father Shibi is a respected jōnin.'),
          at(700, 'In the sequel era, Shino teaches at the Ninja Academy.', epilogue, read(700, 'Shino teaches at the Academy.')),
        ),
      ],
      related: [now(village('konoha')), at(69, jutsu('parasitic-destruction-insect-technique'), read(69, 'Insect technique.')), now(org('team-8'))],
    },

    akimichi: {
      tagline: 'Konoha\'s clan of body-expansion techniques.',
      overview: [
        now('A Konoha clan of big appetites and enormous strength. The Akimichi turn the calories they store into chakra and use it to swell parts of their bodies — or their whole body — to giant size.'),
      ],
      facts: [
        fact('Speciality', 'Body-expansion techniques fuelled by calories'),
        fact('Village', 'Konohagakure'),
        at(137, { label: 'Alliance', value: 'Ino–Shika–Chō, with the Nara and Yamanaka' }, read(137, 'Inoichi, Shikaku and Chōza.')),
      ],
      sections: [
        S('abilities',
          at(87, 'Their core technique is the Multi-Size Technique: by converting stored calories into chakra, the user inflates their body and becomes a rolling, crushing giant. That is why the clan eats so much — food is literally fuel.', read(87, 'Chōji\'s Human Boulder.')),
          at(190, 'In desperate fights, members can take the clan\'s three coloured pills — green, yellow and red. Each unlocks more power than the last; the red pill burns the user\'s fat into chakra all at once, an enormous boost that can cost them their life.', read(188, 'The green pill.'), read(190, 'The last pills.')),
          at(534, 'Mastered, that power takes the form of glowing butterfly wings of chakra.', read(533, 'Butterfly wings.')),
        ),
        S('culture',
          at(137, 'For generations the Akimichi have fought alongside the Nara and Yamanaka. Each generation\'s heirs form an Ino–Shika–Chō team, whose techniques complement each other: shadows to bind, mind techniques to control, and Akimichi bulk to strike.', read(137, 'The three fathers.'), read(53, 'Team 10.')),
          now('The clan is sensitive about the word "fat"; to the Akimichi, size is strength, and they would rather be called "big-boned".'),
        ),
        S('members',
          now('Chōji Akimichi of Team 10 and his father Chōza are the clan\'s best-known members.'),
          at(534, 'In the Fourth Shinobi World War, Chōji, Shikamaru and Ino fight as the new Ino–Shika–Chō and defeat their revived teacher, Asuma, together.', read(534, 'The final formation.')),
        ),
      ],
      related: [now(village('konoha')), at(137, org('ino-shika-cho'), read(137, 'The three clans.')), at(87, jutsu('multi-size-technique'), read(87, 'Multi-Size.')), now(clan('nara')), now(clan('yamanaka'))],
    },

    nara: {
      tagline: 'Konoha\'s clan of shadow-wielding strategists.',
      overview: [
        now('A Konoha clan known for two things: brilliant tactical minds and techniques that control shadows. The Nara can stretch their shadow to bind an enemy and force them to copy every movement — and they think several moves ahead before they act.'),
      ],
      facts: [
        fact('Speciality', 'Shadow techniques and strategy'),
        fact('Village', 'Konohagakure'),
        at(74, { label: 'Signature technique', value: 'Shadow Imitation Technique' }, read(74, 'Shikamaru\'s shadow binding.')),
        at(137, { label: 'Alliance', value: 'Ino–Shika–Chō, with the Akimichi and Yamanaka' }, read(137, 'The three fathers.')),
        at(339, { label: 'Clan lands', value: 'A private forest near Konoha, closed to outsiders' }, read(339, 'Hidan buried in the forest.')),
      ],
      sections: [
        S('abilities',
          at(108, 'Nara techniques start from the shadow. The Shadow Imitation Technique extends the user\'s shadow along the ground until it joins the target\'s; once linked, the target must mirror every move the user makes. More advanced forms let the shadow climb the target\'s body and choke them.', read(74, 'Shadow binding.'), read(108, 'Against Temari.')),
          at(108, 'The shadow has limits: it needs light and a surface to travel on, it can only stretch so far, and holding it drains chakra quickly. A Nara\'s real weapon is the planning that covers those limits.', read(108, 'Shikamaru against Temari.')),
        ),
        S('culture',
          at(339, 'The clan keeps a forest of its own, closed to outsiders — ground the Nara know well enough to turn into a trap, as Shikamaru does against Asuma\'s killer.', read(339, 'Buried.')),
          at(137, 'The Nara form one corner of the Ino–Shika–Chō partnership, generations old, with the Yamanaka and Akimichi.', read(137, 'The three fathers.')),
          at(525, 'Their strategic gifts make them natural commanders. Shikaku, the clan head, served as Konoha\'s jōnin commander and planned the Allied forces\' strategy in the Fourth Shinobi World War.', read(525, 'Shikaku\'s plan.')),
        ),
        S('members',
          now('Shikamaru Nara of Team 10 claims to find everything "a drag", yet he is one of the sharpest minds of his generation and the first of his year to become a chūnin.'),
          at(339, 'His teacher Asuma\'s death drives him to plan, alone, the trap that destroys his killer.', read(338, 'Shikamaru\'s trap.')),
          at(700, 'In the sequel era, Shikamaru serves as the Hokage\'s adviser and has a son, Shikadai, with Temari of Sunagakure.', epilogue, sequel('Shikamaru and his family in the sequel era.')),
        ),
      ],
      related: [now(village('konoha')), at(74, jutsu('shadow-imitation-technique'), read(74, 'Shadow imitation.')), at(137, org('ino-shika-cho'), read(137, 'The alliance.')), now(clan('akimichi')), now(clan('yamanaka'))],
    },

    yamanaka: {
      tagline: 'Konoha\'s clan of mind techniques.',
      overview: [
        now('A Konoha clan that works with the mind. Yamanaka techniques send the user\'s consciousness into another person to read their thoughts, speak through them or seize control of their body — skills that make the clan invaluable for intelligence work.'),
      ],
      facts: [
        fact('Speciality', 'Mind techniques (shintenshin)'),
        fact('Village', 'Konohagakure'),
        at(72, { label: 'Signature technique', value: 'Mind Body Switch Technique' }, read(72, 'Ino\'s mind transfer.')),
        at(137, { label: 'Alliance', value: 'Ino–Shika–Chō, with the Nara and Akimichi' }, read(137, 'The three fathers.')),
      ],
      sections: [
        S('abilities',
          at(72, 'The Mind Body Switch Technique projects the user\'s spirit into a target, taking over their body. It is slow and moves in a straight line: if it misses, the user\'s empty body lies helpless until the spirit returns.', read(72, 'Ino against Sakura.')),
          at(418, 'Senior members can do much more. Inoichi, the clan head, searches the minds of captured enemies for Konoha\'s Intelligence Division.', read(418, 'Inoichi searches the prisoner\'s mind.')),
          at(555, 'In wartime he links minds across the battlefield, so that headquarters and shinobi far apart can speak to one another directly.', read(555, 'Inoichi connects Naruto to B.')),
          at(475, 'Root has its own Yamanaka, Fū, who used the clan\'s techniques for Danzō.', read(475, 'Fū and Torune.')),
        ),
        S('culture',
          now('The family runs a flower shop in Konoha.'),
          at(137, 'Its partnership with the Nara and Akimichi is generations old; together the three clans form the Ino–Shika–Chō formation.', read(137, 'The three fathers.')),
        ),
        S('members',
          now('Ino Yamanaka of Team 10, Sakura\'s friend and rival, is the clan\'s heir in the story; her father Inoichi is one of Konoha\'s most valued interrogators.'),
          at(700, 'In the sequel era, Ino marries Sai, and their son Inojin inherits both his mother\'s techniques and his father\'s ink art.', epilogue, sequel('Ino, Sai and Inojin.')),
        ),
      ],
      related: [now(village('konoha')), at(72, jutsu('mind-body-switch-technique'), read(72, 'Mind transfer.')), at(137, org('ino-shika-cho'), read(137, 'The alliance.')), at(418, org('intelligence-division'), read(418, 'Inoichi\'s division.'))],
    },

    inuzuka: {
      tagline: 'Konoha\'s clan of ninja hounds.',
      overview: [
        now('A Konoha clan that fights alongside ninja dogs. Every Inuzuka is paired with a dog partner from childhood, and the two grow up, train and fight as a single unit — matching each other\'s moves, sharing a sense of smell sharp enough to track a target for miles.'),
      ],
      facts: [
        fact('Speciality', 'Ninja dogs, smell and beast-like taijutsu'),
        fact('Village', 'Konohagakure'),
        at(76, { label: 'Signature technique', value: 'Fang Passing Fang' }, read(76, 'Kiba against Naruto.')),
      ],
      sections: [
        S('abilities',
          at(76, 'Inuzuka fighters move on all fours like the animals they fight with. The Four Legs Technique sharpens their senses and speed; Beast Human Clone turns their dog into a copy of them; and Fang Passing Fang sends master and dog spinning into the enemy like drills.', read(76, 'Kiba and Akamaru\'s combination.')),
          now('Their noses are their greatest asset: they can identify people by scent, follow trails and see through some disguises.'),
        ),
        S('culture',
          at(137, 'The clan is fierce and loud. Its head, Tsume, fights alongside her huge one-eyed partner, Kuromaru, and her daughter Hana works as a veterinarian with three dogs of her own.', read(137, 'The Inuzuka at Hiruzen\'s funeral and in the invasion.')),
        ),
        S('members',
          now('Kiba Inuzuka and his dog Akamaru belong to Team 8. Akamaru starts as a puppy small enough to ride in Kiba\'s jacket and grows into a dog big enough to carry him.'),
        ),
      ],
      related: [now(village('konoha')), at(76, jutsu('fang-passing-fang'), read(76, 'Fang Passing Fang.')), at(76, jutsu('four-legs-technique'), read(76, 'Four Legs.')), now(org('team-8'))],
    },

    sarutobi: {
      tagline: 'The family of the Third Hokage.',
      overview: [
        now('A Konoha family whose name has been tied to the village\'s leadership for generations. Its most famous member is Hiruzen Sarutobi, the Third Hokage, and his son and grandson carry on its legacy.'),
      ],
      facts: [
        fact('Village', 'Konohagakure'),
        now({ label: 'Notable members', value: 'Hiruzen (Third Hokage), Asuma, Konohamaru' }),
      ],
      sections: [
        S('history',
          now('The Sarutobi are not a clan with a special bloodline. Their reputation comes from service: Hiruzen led Konoha as the Third Hokage for decades, and his "Professor" nickname came from his mastery of every technique in the village.'),
          at(119, 'Hiruzen was a student of the first two Hokage, and his summoned partner, the monkey king Enma, transforms into a staff of unbreakable diamond.', read(119, 'Hiruzen against Orochimaru.'), read(120, 'Enma.')),
        ),
        S('members',
          now('Asuma, Hiruzen\'s son, leads Team 10 and fights with chakra blades charged with wind. Konohamaru, Hiruzen\'s grandson, wants to be Hokage too — and becomes Naruto\'s first admirer.'),
          at(330, 'Asuma is killed by Akatsuki\'s Hidan, leaving Kurenai to raise their unborn child alone.', read(328, 'Asuma dies.'), read(330, 'Telling Kurenai.')),
          at(700, 'In the sequel era, Konohamaru becomes a jōnin and leader of a genin team including Naruto\'s son Boruto.', epilogue, sequel('Konohamaru as Boruto\'s teacher.')),
        ),
      ],
      related: [now(village('konoha'))],
    },

    hatake: {
      tagline: 'Kakashi\'s family line.',
      overview: [
        at(240, 'The family of Kakashi Hatake and his father Sakumo, once known as "Konoha\'s White Fang". The name carries both pride and a heavy legacy.', read(240, 'The White Fang.')),
      ],
      facts: [
        fact('Village', 'Konohagakure'),
        at(240, { label: 'Notable members', value: 'Sakumo ("White Fang"), Kakashi' }, read(240, 'Sakumo and Kakashi.')),
      ],
      sections: [
        S('history',
          at(240, 'Sakumo Hatake was so feared that his name alone made enemies flee. Then, on one mission, he abandoned the objective to save his comrades. The failure brought scorn from the village and even from those he had saved, and he took his own life.', read(240, 'Sakumo\'s story.')),
          at(241, 'His son Kakashi, a prodigy who became a chūnin at six, decided that rules mattered more than comrades — until his teammate Obito taught him otherwise.', read(241, 'Kakashi\'s creed and Obito\'s answer.')),
          at(425, 'Kakashi later meets his father in the space between life and death and forgives him, and Sakumo finally forgives himself.', read(425, 'Kakashi and Sakumo.')),
        ),
      ],
      related: [now(village('konoha'))],
    },

    shimura: {
      tagline: 'Danzō\'s family.',
      overview: [
        at(285, 'The family of Danzō Shimura, a Konoha elder and the founder of the secret Root organisation. Little is known about the clan beyond him.', read(285, 'Danzō and Root.')),
      ],
      facts: [
        fact('Village', 'Konohagakure'),
        at(285, { label: 'Notable member', value: 'Danzō Shimura' }, read(285, 'Danzō.')),
      ],
      sections: [
        S('history',
          at(285, 'Nothing in the manga describes the Shimura as a clan with techniques of its own. Its importance comes entirely from Danzō, a rival of the Third Hokage who saw himself as the village\'s hidden root.', read(285, 'Danzō.')),
        ),
      ],
      related: [now(village('konoha')), at(285, org('root'), read(285, 'Root.'))],
    },

    hozuki: {
      tagline: 'A Kirigakure clan whose bodies turn to water.',
      overview: [
        at(347, 'A clan of Kirigakure whose members can turn their bodies into water — an ability called the Hydrification Technique. Suigetsu, who joins Sasuke\'s team, is its best-known member.', read(347, 'Suigetsu\'s liquid body.')),
      ],
      facts: [
        at(347, { label: 'Village', value: 'Kirigakure' }, read(347, 'Suigetsu.')),
        at(347, { label: 'Speciality', value: 'Hydrification (turning the body to water)' }, read(347, 'Suigetsu.')),
        at(522, { label: 'Notable members', value: 'Mangetsu, Suigetsu, Gengetsu (Second Mizukage)' }, read(522, 'Mangetsu among the revived swordsmen.'), read(525, 'Gengetsu.')),
      ],
      sections: [
        S('abilities',
          at(347, 'Turning to liquid lets a Hōzuki dodge blades and blows by letting them pass through. They can also reshape their bodies, swell their muscles with water and fire it as projectiles. The weakness is water itself: a Hōzuki dries out easily and needs to drink constantly.', read(347, 'Suigetsu.')),
        ),
        S('members',
          at(522, 'Suigetsu\'s elder brother Mangetsu was a prodigy who mastered all seven swords of the Mist\'s legendary swordsmen. The Second Mizukage, Gengetsu, also belonged to the clan and was known for his mirage techniques.', read(522, 'The revived swordsmen.'), read(525, 'Gengetsu revived.')),
        ),
      ],
      related: [at(347, village('kirigakure'), read(347, 'Kiri.')), at(522, org('seven-ninja-swordsmen-of-the-mist'), read(522, 'The swordsmen.'))],
    },

    kaguya: {
      tagline: 'A warlike clan with power over bone.',
      overview: [
        at(216, 'A clan from the Land of Water that lived only for battle. Some of its members were born with Shikotsumyaku, the "dead bone pulse", a bloodline that lets the user shape and harden their own bones into weapons.', read(216, 'The last of the Kaguya.')),
      ],
      facts: [
        at(216, { label: 'Kekkei genkai', value: 'Shikotsumyaku (bone manipulation)' }, read(216, 'Kimimaro\'s bloodline.')),
        at(216, { label: 'Home', value: 'Land of Water' }, read(216, 'Kimimaro\'s past.')),
        at(216, { label: 'Status', value: 'Extinct; Kimimaro was the last' }, read(216, 'The last of the Kaguya.')),
      ],
      sections: [
        S('history',
          at(216, 'The Kaguya were savage even by the standards of the Mist. They launched a reckless attack on Kirigakure — not for any purpose, but because fighting was their whole culture — and were destroyed. Kimimaro, kept locked away by his own clan, was its only survivor.', read(216, 'Kimimaro\'s past.')),
          at(216, 'Wandering alone, he met Orochimaru, who gave him a reason to live. Kimimaro became his most devoted follower, and was meant to be his next body until an incurable illness ruined it.', read(216, 'Orochimaru and Kabuto regret Kimimaro\'s illness.')),
        ),
        S('abilities',
          now('Shikotsumyaku lets its user pull bones from their own body as swords and spears, harden them like armour, and grow forests of bone from the ground. Kimimaro fought with a series of graceful "dances", each built around a different bone weapon.', read(205, 'Bones and dances.'), read(217, 'Kimimaro\'s forest of bones.')),
        ),
      ],
      related: [at(216, jutsu('shikotsumyaku'), read(216, 'The bloodline.'))],
    },

    yuki: {
      tagline: 'A Mist clan with an ice bloodline, hunted for it.',
      overview: [
        at(29, 'A family of the Land of Water whose bloodline combined wind and water into ice. During the Mist\'s civil wars, people with such bloodlines were feared and hunted. Haku, who fights for Zabuza in the Land of Waves, is one of its last members.', read(29, 'Haku\'s past.')),
      ],
      facts: [
        now({ label: 'Kekkei genkai', value: 'Ice Release' }, read(26, 'Haku\'s ice mirrors.')),
        at(29, { label: 'Home', value: 'Land of Water' }, read(29, 'Haku\'s childhood.')),
      ],
      sections: [
        S('history',
          at(29, 'Haku\'s mother hid her ability from her husband. When it was discovered, a mob — led by his own father — killed her. Haku, a small child, killed in self-defence with the ice he could not yet control, and was left alone until Zabuza found him.', read(29, 'Haku\'s story.')),
          at(29, 'His story shows the dark side of kekkei genkai, inherited abilities passed down through blood. In a land torn by war, people who carried them were treated as weapons or as monsters.', read(29, 'Bloodlines feared in the Mist.')),
        ),
        S('abilities',
          now('Ice Release combines two natures, wind and water, into a third. Haku used it to build a dome of ice mirrors and move between them faster than the eye could follow.', read(26, 'Crystal Ice Mirrors.')),
        ),
      ],
      related: [now(jutsu('ice-release'), read(26, 'Ice Release.')), at(29, village('kirigakure'), read(29, 'The Mist.'))],
    },

    'jugo-s': {
      tagline: 'Jūgo\'s clan, whose bodies absorb natural energy.',
      overview: [
        at(349, 'The clan of Jūgo, a member of Sasuke\'s team. Its members absorb natural energy from their surroundings, and their bodies transform with it — but the power brings murderous rages they cannot control.', read(349, 'Jūgo.')),
      ],
      facts: [
        at(349, { label: 'Ability', value: 'Absorbing natural energy; shape-shifting body' }, read(349, 'Jūgo\'s power.')),
        at(349, { label: 'Link to Orochimaru', value: 'The source of the cursed seals' }, read(349, 'Orochimaru studied Jūgo.')),
      ],
      sections: [
        S('abilities',
          at(349, 'The clan\'s bodies draw in natural energy — the same energy that sages use — without the training normally needed. It lets them reshape their flesh into weapons and armour.', read(349, 'Jūgo.')),
          at(413, 'They can even repair another person\'s body by giving up part of their own.', read(413, 'Jūgo uses his own body to heal Sasuke.')),
          at(349, 'Its cost is control. Jūgo turned himself in to Orochimaru\'s hideout to be locked away from others, hoping for a cure. Orochimaru instead extracted the enzyme behind his power to create the cursed seals he gave Sasuke and the Sound Four.', read(349, 'Jūgo and the cursed seals.')),
        ),
        S('members',
          at(349, 'Jūgo himself is the only member the manga shows. Kimimaro, his friend in Orochimaru\'s hideout, was the one person who could calm him.', read(349, 'Kimimaro and Jūgo.')),
        ),
      ],
      related: [at(349, jutsu('jugo-s-clan-s-kekkei-genkai'), read(349, 'The ability.')), at(377, jutsu('sage-mode'), read(377, 'Natural energy.')), at(352, org('taka'), read(352, 'Jūgo joins Sasuke.'))],
    },

    yotsuki: {
      tagline: 'The Raikage\'s family of Kumogakure.',
      overview: [
        at(410, 'A family of Kumogakure, the Village Hidden in the Clouds. The Fourth Raikage, A, belongs to it, as does the Eight-Tails\' host, Killer B.', read(410, 'The Raikage and B.')),
      ],
      facts: [
        at(410, { label: 'Village', value: 'Kumogakure' }, read(410, 'Kumo.')),
        at(410, { label: 'Notable members', value: 'A (Fourth Raikage), Killer B' }, read(410, 'A and B.')),
      ],
      sections: [
        S('history',
          at(410, 'The manga describes little of the Yotsuki as a clan. What it shows is a line of Raikage known for overwhelming physical power and lightning armour, and of the brothers-in-arms A and B, who grew up together and fought as a pair.', read(410, 'A and B.'), read(538, 'A and B\'s past.')),
        ),
      ],
      related: [at(410, village('kumogakure'), read(410, 'Kumo.'))],
    },

    otsutsuki: {
      tagline: 'The family of Kaguya and the Sage of the Six Paths.',
      overview: [
        at(679, 'The family at the very origin of chakra. Kaguya Ōtsutsuki ate the fruit of the God Tree and became the first being to wield chakra. Her son Hagoromo, the Sage of the Six Paths, spread chakra among humanity, and his own sons\' descendants became the Uchiha and the Senju.', read(646, 'The fruit.'), read(679, 'Kaguya.')),
      ],
      facts: [
        now({ label: 'First of the line', value: 'Kaguya Ōtsutsuki' }, read(646, 'The God Tree\'s fruit.')),
        now({ label: 'Descendant clans', value: 'Uchiha and Senju (through Indra and Asura)' }, read(671, 'Asura and Indra.')),
        at(679, { label: 'Abilities', value: 'Byakugan, Rinnegan, Rinne Sharingan, space–time travel' }, read(679, 'Kaguya\'s powers.')),
      ],
      sections: [
        S('origins',
          now('The Naka Shrine tablet tells the story. A woman ate the forbidden fruit of the God Tree, which ripened once every thousand years, and gained chakra. Her son became the Sage of the Six Paths, who spread chakra among people as "ninshū", a teaching meant to connect hearts.', read(646, 'The fruit.')),
          at(681, 'Kaguya herself was later sealed away by her sons. Hagoromo\'s sons, Indra and Asura, began the feud that would echo for a thousand years.', read(671, 'Hagoromo\'s sons.'), read(681, 'Kaguya\'s tears.')),
        ),
        S('abilities',
          at(679, 'Kaguya combined the Byakugan with a third eye, the Rinne Sharingan. She could open passages between dimensions at will, turn others into roots of the God Tree, and absorb chakra.', read(679, 'Kaguya\'s dimensions.')),
        ),
        S('status',
          at(690, 'Kaguya is sealed again at the war\'s end by Naruto and Sasuke.', read(690, 'Kaguya sealed.')),
          at(700, 'In the sequel series, more of the Ōtsutsuki arrive from beyond the world, and the clan becomes the main threat of the Boruto era.', epilogue, sequel('The Ōtsutsuki in Boruto.')),
        ),
      ],
      related: [now(clan('uchiha'), read(671, 'Indra.')), now(clan('senju'), read(671, 'Asura.')), at(679, clan('hyuga'), read(679, 'Kaguya and the Byakugan.')), now(jutsu('rinnegan'), read(375, 'The Rinnegan.'))],
    },

    fuma: {
      tagline: 'A clan of the Land of Rice Fields, seen only in the anime.',
      overview: [
        animeOnly('In the anime, the Fūma are an old ninja clan of the Land of Rice Fields whose fortunes collapsed after the great wars. Desperate to restore their name, some of its members ally themselves with Orochimaru, whose village was founded in their land.', anime('naruto', 136, 'F%C5%ABma_Clan', 'The Fūma in the anime-only arc.')),
      ],
      facts: [
        fact('Canon', 'Anime-only (Naruto episodes 136–141)', anime('naruto', 136, 'F%C5%ABma_Clan', 'Anime-only arc.')),
        fact('Home', 'Land of Rice Fields', anime('naruto', 136, 'F%C5%ABma_Clan', 'The clan\'s home.')),
      ],
      sections: [
        S('history',
          animeOnly('In the anime, Sasame Fūma follows Team 7 to rescue her cousin Arashi, who has joined Orochimaru. The clan\'s survivors were promised revival in exchange for service; Orochimaru instead used them as test subjects, turning Arashi into a monstrous body of his own design.', anime('naruto', 136, 'Sasame_F%C5%ABma', 'Sasame\'s story.')),
          animeOnly('None of this appears in the manga, where the Fūma clan is never mentioned.', anime('naruto', 136, 'F%C5%ABma_Clan', 'Anime-only.')),
        ),
      ],
      related: [],
    },
  },
};
