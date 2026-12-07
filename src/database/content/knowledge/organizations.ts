import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S } from './kit.ts';

/**
 * Organisations that shape the world: Akatsuki, the village forces and
 * councils, the Allied Shinobi Forces and their divisions, and the elite
 * bands (swordsmen, Sound Four, Taka…). Genin teams live in teams.ts.
 */
const clan = (id: string) => ({ kind: 'clan' as const, id });
const jutsu = (id: string) => ({ kind: 'jutsu' as const, id });
const village = (id: string) => ({ kind: 'village' as const, id });
const org = (id: string) => ({ kind: 'organization' as const, id });
const place = (id: string) => ({ kind: 'location' as const, id });

export const organizations: Pick<Enrichment, 'jutsu' | 'archive'> = {
  jutsu: {},
  archive: {
    akatsuki: {
      aliases: [now('Dawn')],
      facts: [
        now({ label: 'Members', value: 'S-rank rogue ninja, working in pairs' }),
        now({ label: 'Signature', value: 'Black cloaks patterned with red clouds; rings worn by each member' }),
        at(256, { label: 'Goal (as first stated)', value: 'Capture all nine tailed beasts' }, read(256, 'Chiyo explains Akatsuki\'s aim.')),
        at(509, { label: 'Founded by', value: 'Yahiko, with Nagato and Konan, in Amegakure' }, read(446, 'Yahiko\'s movement.'), read(509, 'Tobi\'s claim.')),
        at(467, { label: 'Final plan', value: 'The Eye of the Moon Plan: cast an endless illusion over the world' }, read(467, 'Tobi declares war.')),
        at(510, { label: 'Status', value: 'Destroyed by the end of the Fourth Shinobi World War' }, read(510, 'Konan falls.')),
      ],
      sections: [
        S('purpose',
          at(147, 'Akatsuki first appears as a shadowy band of rogue ninja, each strong enough to threaten a whole village. Its first visible target is Naruto — or rather the Nine-Tails sealed inside him.', read(146, 'Itachi and Kisame come for Naruto.'), read(147, 'Itachi\'s aim.')),
          at(256, 'Its real aim is broader: to capture every one of the nine tailed beasts, the giant creatures of chakra sealed inside human hosts called jinchūriki.', read(256, 'The nine beasts.')),
          at(467, 'At the Kage Summit, its masked leader finally declares the endgame: gather the beasts, rebuild the Ten-Tails, and use it to cast an eternal illusion on the moon — the Eye of the Moon Plan — that would trap every person in a dream of peace.', read(467, 'War declared.')),
        ),
        S('history',
          at(446, 'Akatsuki began as something very different. In war-torn Amegakure, the orphan Yahiko founded it with Nagato and Konan as a movement to end war without bloodshed.', read(446, 'Yahiko\'s movement.')),
          at(447, 'When Amegakure\'s leader Hanzō betrayed them and Yahiko died, Nagato turned the group into an instrument of force under the name Pain.', read(447, 'Yahiko\'s death.')),
          at(509, 'A masked man calling himself Madara Uchiha had been steering it from the start — he claims to have encouraged Yahiko to found it and to have given Nagato his eyes.', read(509, 'Behind it all.')),
          at(599, 'That masked man was finally revealed to be Obito Uchiha, believed killed in the Third Shinobi World War.', read(599, 'The mask breaks.')),
          at(681, 'Behind even Obito stood Black Zetsu, who had worked for centuries to free Kaguya Ōtsutsuki — Akatsuki\'s plan was, in the end, his.', read(681, 'Black Zetsu\'s purpose.')),
        ),
        S('structure',
          now('Members work in two-person cells, each pair chosen to cover the other\'s weaknesses. Their cloaks and rings mark them anywhere they go.'),
          at(372, 'At the head stood "Pain" and his partner Konan, though Pain himself took orders from the masked man.', read(372, 'Pain and Konan.'), read(509, 'The masked man behind them.')),
          at(312, 'Known pairs include Itachi Uchiha and Kisame Hoshigaki; Deidara and Sasori (later Deidara and Tobi); and Hidan and Kakuzu. Zetsu acts as spy and messenger.', read(312, 'Hidan and Kakuzu.'), read(247, 'Deidara and Sasori.')),
          at(352, 'Sasuke\'s team, Taka, later works with Akatsuki for a time.', read(352, 'Taka.')),
        ),
        S('operations',
          at(255, 'Captured tailed beasts are drawn out of their hosts — killing them — through a great statue, in a ritual that takes three days of the members\' full concentration.', read(255, 'Three days.')),
          at(320, 'The organisation pays for itself through bounty hunting: Kakuzu collects the prices on wanted shinobi.', read(320, 'Following the bounty.')),
          at(458, 'At the Kage Summit it emerged that several villages had hired Akatsuki for their own wars — part of how it grew.', read(458, 'The summit recalls the past.')),
        ),
        S('fate',
          at(362, 'Its members fell one by one: Sasori against Sakura and Chiyo, Hidan and Kakuzu against Team 10 and Team Kakashi, Deidara in his final explosion against Sasuke, Itachi against Sasuke.', read(280, 'Sasori.'), read(339, 'Hidan.'), read(362, 'Deidara.')),
          at(510, 'Pain was defeated by Naruto, Kisame took his own life to protect Akatsuki\'s secrets, and Konan died trying to stop Tobi. What remained of the organisation fought the Fourth Shinobi World War with an army of reanimated dead and White Zetsu clones.', read(448, 'Nagato.'), read(507, 'Kisame.'), read(510, 'Konan.')),
        ),
      ],
      related: [at(369, village('amegakure'), read(369, 'Akatsuki\'s home.')), at(372, org('ame-orphans'), read(372, 'The orphans.')), at(468, org('allied-shinobi-forces'), read(468, 'The alliance against Akatsuki.')), at(467, jutsu('infinite-tsukuyomi'), read(467, 'The plan.'))],
    },

    anbu: {
      aliases: [now('Black Ops'), now('Assassination Squad')],
      facts: [
        now({ label: 'Answers to', value: 'The Hokage directly' }),
        now({ label: 'Identity', value: 'Members wear animal masks and use code names' }),
        at(222, { label: 'Notable members', value: 'Itachi Uchiha, Kakashi Hatake (in his youth), Yamato' }, read(222, 'Itachi in ANBU.'), read(284, 'Yamato.')),
      ],
      sections: [
        S('purpose',
          now('ANBU — short for "Special Assassination and Tactical Squad" — is Konoha\'s secret special force. Its members take the missions too dangerous or too delicate for ordinary teams: assassinations, guarding important people, hunting rogue ninja and handling threats inside the village.'),
          now('Masks hide members\' faces so that enemies cannot identify them, and so that, while on duty, they act for the village rather than as themselves.'),
        ),
        S('history',
          at(222, 'Itachi Uchiha joined ANBU as a boy and became a captain at thirteen — a sign of his genius that also widened the gap between him and his clan.', read(222, 'Itachi and the police.')),
          at(284, 'Kakashi served in ANBU in his youth, and Yamato, who takes Kakashi\'s place leading Team 7, came from its ranks.', read(284, 'Yamato joins.')),
          at(285, 'Within ANBU, Danzō ran a separate, secret training branch called Root, which answered only to him.', read(285, 'Root.')),
        ),
      ],
      related: [now(village('konoha')), at(285, org('root'), read(285, 'Root.'))],
    },

    root: {
      tagline: 'Danzō\'s secret division, trained to feel nothing.',
      overview: [
        at(285, 'A secret branch of ANBU created and led by Danzō Shimura. Root trains its agents from childhood to give up their names, their emotions and their past, so that they serve as the hidden "root" that keeps the visible tree of Konoha alive.', read(285, 'Danzō and Root.')),
      ],
      facts: [
        at(285, { label: 'Founder and leader', value: 'Danzō Shimura' }, read(285, 'Danzō.')),
        at(285, { label: 'Notable members', value: 'Sai, Fū Yamanaka, Torune Aburame' }, read(285, 'Sai.'), read(475, 'Fū and Torune.')),
        at(296, { label: 'Control', value: 'A cursed seal on the tongue stops members speaking about Danzō' }, read(296, 'Sai\'s seal.')),
        at(480, { label: 'Status', value: 'Leaderless after Danzō\'s death' }, read(480, 'Danzō\'s end.')),
      ],
      sections: [
        S('purpose',
          at(285, 'Danzō believed that a village survives only if someone is willing to work in the dark: to spy, steal and kill without hesitation or recognition. Root existed to be that someone.', read(285, 'Danzō\'s creed.')),
          at(285, 'Its members are trained to have no feelings at all. Sai, who joins Team Kakashi, has to rediscover emotions he was taught to erase.', read(285, 'Sai.'), read(296, 'Sai\'s picture book.')),
        ),
        S('history',
          at(300, 'Root officially disbanded when the Third Hokage took office, but continued in secret. Danzō used it to make secret deals — including with Orochimaru.', read(300, 'Sai\'s orders.')),
          at(400, 'It was part of the darkest chapter in Konoha\'s history: Danzō pressed for the Uchiha clan\'s destruction.', read(400, 'The order.')),
          at(424, 'When Pain attacked Konoha, Danzō held Root back from defending the village, hoping Tsunade would fall.', read(424, 'Root stays out.')),
        ),
        S('fate',
          at(480, 'Danzō died fighting Sasuke, and his Root agents were left without the man they had been trained to serve.', read(480, 'Danzō\'s end.')),
          at(583, 'Root\'s reach went further than anyone knew: Kabuto grew up in a Konoha orphanage whose matron Danzō forced to spy for him.', read(583, 'Nonō and Root.')),
        ),
      ],
      related: [now(village('konoha')), now(org('anbu')), at(285, clan('shimura'), read(285, 'Danzō.')), at(583, org('konoha-orphanage'), read(583, 'The orphanage.'))],
    },

    sannin: {
      aliases: [now('Three Legendary Shinobi')],
      facts: [
        now({ label: 'Members', value: 'Jiraiya, Tsunade, Orochimaru' }),
        at(170, { label: 'Teacher', value: 'Hiruzen Sarutobi, the Third Hokage' }, read(170, 'The three students of Hiruzen.')),
        at(369, { label: 'Title given by', value: 'Hanzō of the Salamander, who spared them in battle' }, read(369, 'Hanzō.')),
        at(170, { label: 'Summons', value: 'Toads (Jiraiya), slugs (Tsunade), snakes (Orochimaru)' }, read(170, 'Snake, slug and toad.')),
      ],
      sections: [
        S('history',
          at(369, 'In the Second Shinobi World War, the three young Konoha shinobi survived a battle against Hanzō, the leader of Amegakure. Impressed, Hanzō spared them and named them the "Sannin" — the three ninja.', read(369, 'Hanzō.')),
          at(170, 'They later went separate ways. Orochimaru turned to forbidden experiments and fled the village; Tsunade, grieving her brother and her lover, left to wander and gamble; Jiraiya travelled the world, gathering intelligence and writing novels.', read(155, 'Tsunade\'s exile.'), read(170, 'The three meet again.')),
          at(170, 'The three met again in battle when Orochimaru tried to force Tsunade to heal his arms. Jiraiya and Tsunade fought him together, with toad, slug and snake summons crashing across the landscape.', read(170, 'Snake, slug and toad.')),
        ),
        S('members',
          at(172, 'Tsunade becomes the Fifth Hokage; Jiraiya becomes Naruto\'s teacher; Orochimaru takes Sasuke as his student.', read(172, 'The Fifth comes home.'), read(173, 'Jiraiya and Naruto.')),
          at(383, 'Jiraiya dies investigating Akatsuki\'s leader in Amegakure — one of his own former students.', read(383, 'The final chapter.')),
        ),
      ],
      related: [at(170, org('team-hiruzen'), read(170, 'Their genin team.')), now(village('konoha'))],
    },

    'allied-shinobi-forces': {
      tagline: 'The five great villages united against Akatsuki.',
      overview: [
        at(488, 'An alliance of the five great shinobi villages — Konoha, Suna, Kiri, Kumo and Iwa — together with the samurai of the Land of Iron, formed to fight Akatsuki in the Fourth Shinobi World War. For the first time in history, the nations that had fought three great wars stood on the same side.', read(468, 'Toward an alliance.'), read(488, 'The alliance.')),
      ],
      facts: [
        at(488, { label: 'Members', value: 'Konoha, Suna, Kiri, Kumo, Iwa and the samurai of the Land of Iron' }, read(488, 'The alliance.')),
        at(516, { label: 'Field commander', value: 'Gaara, the Fifth Kazekage' }, read(516, 'Gaara\'s speech.')),
        at(525, { label: 'Headquarters strategist', value: 'Shikaku Nara' }, read(525, 'Shikaku\'s plan.')),
        at(516, { label: 'Size', value: 'Some eighty thousand shinobi' }, read(516, 'The army.')),
      ],
      sections: [
        S('history',
          now('At the Kage Summit, Akatsuki\'s masked leader declared war on the whole shinobi world. Faced with that threat, the five Kage agreed to unite, with the Raikage as commander-in-chief.', read(468, 'Toward an alliance.')),
          at(516, 'Before the first battle, Gaara addressed the assembled army: former enemies, he said, must fight as one because they share the same pain. His speech turned an uneasy coalition into a single force.', read(516, 'Gaara\'s speech.')),
        ),
        S('structure',
          at(526, 'The army was divided into five fighting divisions plus specialist units — sensors, medics, logistics, surprise attack and intelligence — each mixing shinobi from different villages. Its headquarters linked every commander by mind transmission.', read(525, 'Shikaku\'s plan.'), read(526, 'The divisions meet the enemy.')),
          at(544, 'One of its hardest problems was not the enemy\'s strength but White Zetsu spies disguised as allied shinobi — until Naruto could sense them.', read(544, 'Searching for a counter.'), read(545, 'Naruto everywhere.')),
        ),
        S('fate',
          at(693, 'The alliance won, at a terrible cost, and became the foundation of the peace that followed.', read(690, 'Brought home.')),
        ),
      ],
      related: [at(526, org('first-division'), read(526, 'First Division.')), at(526, org('second-division'), read(526, 'Second Division.')), at(522, org('third-division'), read(522, 'Third Division.')), at(526, org('fourth-division'), read(526, 'Fourth Division.')), at(530, org('fifth-division'), read(530, 'Fifth Division.')), at(539, org('medic-corps'), read(539, 'Medical unit.')), at(537, org('sensor-division'), read(537, 'Sensor division.')), at(517, org('surprise-attack-division'), read(517, 'Surprise attack.'))],
    },

    'seven-ninja-swordsmen-of-the-mist': {
      tagline: 'Kirigakure\'s seven legendary blades and those who carried them.',
      aliases: [now('Seven Swordsmen of the Mist')],
      overview: [
        at(522, 'An elite band of Kirigakure, made up of seven swordsmen each carrying one of the village\'s seven legendary blades. The swords pass from holder to holder, and so does the title — and many of its bearers became the Mist\'s most notorious deserters.', read(522, 'The Seven Swordsmen.')),
      ],
      facts: [
        at(522, { label: 'Village', value: 'Kirigakure' }, read(522, 'The swordsmen.')),
        at(522, { label: 'Notable members', value: 'Zabuza Momochi, Kisame Hoshigaki, Mangetsu Hōzuki, Chōjūrō' }, read(522, 'The revived swordsmen.')),
        now({ label: 'Famous blades', value: 'Kubikiribōchō (Zabuza), Samehada (Kisame), Hiramekarei (Chōjūrō)' }, read(507, 'Kisame and Samehada.')),
      ],
      sections: [
        S('history',
          at(522, 'Each sword has its own nature: Zabuza\'s Executioner\'s Blade repairs itself with the iron in its victims\' blood, Kisame\'s Samehada devours chakra and is half alive, and others explode, bind or electrify.', read(522, 'The seven swords.'), read(507, 'Samehada.')),
          at(522, 'In the Fourth Shinobi World War, Kabuto revived former swordsmen to fight the Allied forces, and they were opposed by Kakashi\'s division.', read(522, 'The Seven Swordsmen.')),
          at(522, 'Suigetsu Hōzuki dreams of gathering all seven blades and taking up the title himself.', read(522, 'Suigetsu\'s dream.')),
        ),
      ],
      related: [at(522, village('kirigakure'), read(522, 'Kiri.')), at(522, org('third-division'), read(522, 'The division that fought them.')), now(clan('hozuki'), read(347, 'The Hōzuki.'))],
    },

    'sound-four': {
      tagline: 'Orochimaru\'s four cursed-seal bodyguards.',
      overview: [
        at(115, 'Orochimaru\'s four personal bodyguards — Jirōbō, Kidōmaru, Sakon (with his twin Ukon) and Tayuya — each carrying a cursed seal that gives them monstrous power. They raised the barrier around the Third Hokage\'s last battle, and later came to take Sasuke to their master.', read(115, 'The barrier.'), read(182, 'They come for Sasuke.')),
      ],
      facts: [
        now({ label: 'Village', value: 'Otogakure' }),
        now({ label: 'Leader', value: 'Orochimaru' }),
        at(184, { label: 'Ability', value: 'Second-level cursed seals' }, read(184, 'Their cursed seals.')),
        at(216, { label: 'Fifth member', value: 'Kimimaro, their former leader' }, read(216, 'Kimimaro.')),
      ],
      sections: [
        S('operations',
          at(115, 'During the invasion of Konoha, the four created the Four Violet Flames Formation, a barrier that sealed Orochimaru and the Third Hokage inside on the arena roof.', read(115, 'The barrier.')),
          at(184, 'They then escorted Sasuke out of Konoha. In their second-level cursed-seal forms they were far stronger than the genin who pursued them.', read(182, 'Sasuke leaves.'), read(184, 'Second level.')),
        ),
        S('fate',
          at(216, 'Shikamaru\'s rescue team fought them one by one. Chōji defeated Jirōbō, Neji Kidōmaru, while the Sand Siblings arrived to save Kiba from Sakon and Ukon and Shikamaru from Tayuya; Kimimaro fell to his illness while fighting Gaara and Lee.', read(190, 'Jirōbō.'), read(198, 'Kidōmaru.'), read(216, 'The last fights.')),
        ),
      ],
      related: [at(115, village('otogakure'), read(115, 'Oto.')), at(182, org('sasuke-recovery-team'), read(182, 'Their pursuers.'))],
    },

    taka: {
      tagline: 'Sasuke\'s team after he left Orochimaru.',
      aliases: [at(352, 'Hawk', read(352, 'Taka renamed.')), now('Hebi')],
      overview: [
        at(352, 'The team Sasuke gathers after defeating Orochimaru: Suigetsu Hōzuki, Karin and Jūgo. First called Hebi, "Snake", with one goal — to find Itachi — it is renamed Taka, "Hawk", once that goal is reached and Sasuke turns on Konoha.', read(347, 'A team of four.'), read(352, 'Taka.')),
      ],
      facts: [
        now({ label: 'Members', value: 'Sasuke Uchiha, Suigetsu Hōzuki, Karin, Jūgo' }, read(347, 'Sasuke\'s team.')),
        at(352, { label: 'First name', value: 'Hebi ("Snake")' }, read(352, 'Hebi becomes Taka.')),
      ],
      sections: [
        S('history',
          now('Sasuke picked each member for a purpose. Suigetsu could carry the swords he wanted to collect; Karin was a sensor who could track Itachi; Jūgo\'s power was dangerous but loyal.', read(347, 'A team of four.'), read(350, 'Jūgo freed.')),
          at(413, 'Allied with Akatsuki, Taka attacked Killer B, the Eight-Tails\' host, and later stormed the Kage Summit to kill Danzō.', read(413, 'The Eight-Tails.'), read(460, 'At the Summit.')),
          at(481, 'Sasuke abandoned Karin after she was badly wounded at the Summit, and the team broke apart for a time.', read(481, 'Karin abandoned.')),
        ),
      ],
      related: [at(352, org('akatsuki'), read(352, 'Working with Akatsuki.')), now(clan('jugo-s'), read(349, 'Jūgo.')), now(clan('hozuki'), read(347, 'Suigetsu.'))],
    },

    'konoha-military-police-force': {
      tagline: 'Konoha\'s police force, run by the Uchiha clan.',
      overview: [
        at(222, 'The force that kept the peace among Konoha\'s shinobi, run entirely by the Uchiha clan. It gave the clan authority and pride — and, as the story later shows, it was also a way to keep the Uchiha watched and apart.', read(222, 'The police at the door.')),
      ],
      facts: [
        at(222, { label: 'Run by', value: 'The Uchiha clan' }, read(222, 'Uchiha police.')),
        at(222, { label: 'Head', value: 'Fugaku Uchiha' }, read(222, 'Fugaku.')),
        at(399, { label: 'Created under', value: 'The Second Hokage, Tobirama' }, read(399, 'The police and the Second Hokage.')),
        at(224, { label: 'Status', value: 'Ended with the fall of the Uchiha clan' }, read(224, 'That night.')),
      ],
      sections: [
        S('history',
          at(399, 'The force dated from the village\'s early days. Giving the Uchiha the police was presented as an honour; in practice, it kept the clan busy watching other shinobi, and the village watching them.', read(399, 'Under suspicion.')),
          at(400, 'After the Nine-Tails\' attack, suspicion of the Uchiha grew, and the police headquarters became the centre of the clan\'s planned coup.', read(400, 'A double spy.')),
          at(224, 'The force ended when the clan was destroyed.', read(224, 'That night.')),
        ),
      ],
      related: [at(222, clan('uchiha'), read(222, 'The Uchiha.')), now(village('konoha')), at(222, place('uchiha-district'), read(222, 'The district.'))],
    },

    'konoha-council': {
      tagline: 'The elders who advise the Hokage.',
      overview: [
        at(140, 'The two senior advisers of Konoha, Homura Mitokado and Koharu Utatane — once the Third Hokage\'s teammates — who counsel the Hokage and speak for caution and the village\'s interests above all.', read(140, 'The elders.')),
      ],
      facts: [
        at(140, { label: 'Members', value: 'Homura Mitokado, Koharu Utatane' }, read(140, 'The elders.')),
        at(285, { label: 'Also at the table', value: 'Danzō Shimura' }, read(285, 'Danzō.')),
        at(481, { label: 'Teacher', value: 'The Second Hokage, Tobirama' }, read(481, 'Tobirama\'s team.')),
      ],
      sections: [
        S('history',
          at(282, 'The council repeatedly tries to limit the risks the Hokage takes. It pressed Tsunade to keep Naruto away from missions once Akatsuki was hunting him, and during Pain\'s attack argued that Naruto should stay far from the village.', read(282, 'The council\'s order.'), read(421, 'The council objects.')),
          at(400, 'Its members were among the leaders who decided how to answer the Uchiha clan\'s planned coup.', read(400, 'The order.')),
        ),
      ],
      related: [now(village('konoha')), at(481, org('team-tobirama'), read(481, 'Their teacher.'))],
    },

    'suna-council': {
      tagline: 'The elders who govern Sunagakure with the Kazekage.',
      overview: [
        at(247, 'The council of elders that governs Sunagakure alongside the Kazekage. Cautious and divided, it has to accept a young jinchūriki as its leader — and some of its members never quite do.', read(247, 'The Kazekage\'s council.')),
      ],
      facts: [now({ label: 'Village', value: 'Sunagakure' }), at(266, { label: 'Notable moment', value: 'Debating whether to rescue the abducted Kazekage' }, read(266, 'The council\'s indifference.'))],
      sections: [
        S('history',
          at(266, 'When Akatsuki abducted Gaara, some councillors called it a blessing — a chance to be rid of the village\'s jinchūriki — while others pressed to rescue their Kazekage.', read(266, 'The council\'s indifference.')),
          at(247, 'One of its members, Yūra, had been turned into a sleeper agent by Sasori without even knowing it.', read(247, 'Yūra acts strangely.')),
        ),
      ],
      related: [at(247, village('sunagakure'), read(247, 'Suna.'))],
    },

    'intelligence-division': {
      tagline: 'Konoha\'s intelligence and interrogation unit.',
      overview: [
        at(418, 'Konoha\'s unit for interrogation and intelligence. Its specialists break prisoners — by pressure, by torture or by reading their minds — and turn what they learn into strategy.', read(418, 'Mind and body.')),
      ],
      facts: [
        at(418, { label: 'Leaders', value: 'Ibiki Morino, Inoichi Yamanaka' }, read(418, 'Inoichi.')),
        at(418, { label: 'Methods', value: 'Interrogation, mind reading, decoding' }, read(418, 'Mind reading.')),
      ],
      sections: [
        S('operations',
          at(424, 'After Jiraiya\'s death, the division searched the mind of a captured Amegakure ninja and examined one of Pain\'s bodies, uncovering how the Six Paths were controlled.', read(424, 'A woman\'s body.'), read(428, 'One mind controls them.')),
          now('Ibiki Morino, its head interrogator, also proctored the first stage of the Chūnin Exams — a written test that was really a test of nerve.'),
        ),
      ],
      related: [now(village('konoha')), at(418, clan('yamanaka'), read(418, 'Inoichi.')), now(org('konoha-cryptanalysis-team'), read(406, 'Code breakers.'))],
    },

    'konoha-cryptanalysis-team': {
      tagline: 'Konoha\'s code breakers.',
      overview: [
        at(406, 'The specialists who decode messages for Konoha. Their best-known work is cracking the code Jiraiya left behind as he died — a message about the true identity of Pain.', read(406, 'A missing key.')),
      ],
      facts: [at(406, { label: 'Members', value: 'Shiho and colleagues' }, read(406, 'The team.')), at(407, { label: 'Key case', value: 'Jiraiya\'s last message' }, read(407, 'The key found.'))],
      sections: [
        S('operations',
          at(407, 'The code needed a key only someone close to Jiraiya would recognise. Naruto found it in Jiraiya\'s own novel, and the message read: "The real one is not among them."', read(406, 'A missing key.'), read(407, 'The key.')),
        ),
      ],
      related: [now(village('konoha')), at(406, org('analysis-team'), read(406, 'Analysts.'))],
    },

    'analysis-team': {
      tagline: 'Konoha\'s intelligence analysts.',
      overview: [
        at(406, 'The Konoha ninja who analyse intelligence — from coded messages to the bodies of enemies — and turn it into something the village can act on. They worked alongside the cryptanalysis specialists on Jiraiya\'s last message and on Pain.', read(406, 'Dividing the work.')),
      ],
      facts: [at(406, { label: 'Focus', value: 'Analysis of captured bodies, messages and enemy abilities' }, read(406, 'The analysts.'))],
      sections: [
        S('operations',
          at(425, 'Shizune\'s examination of Pain\'s captured body revealed the black receivers through which he controlled his Paths.', read(425, 'The woman from the memory.')),
        ),
      ],
      related: [now(village('konoha')), now(org('konoha-cryptanalysis-team'), read(406, 'Code breakers.')), at(418, org('intelligence-division'), read(418, 'Intelligence.'))],
    },

    'medic-corps': {
      tagline: 'The medical ninja who treat the wounded.',
      overview: [
        now('Konoha\'s medical ninja: shinobi trained to heal with chakra, treat poisons and keep squads alive. Their art owes much to Tsunade, who argued that every team should have a medic.'),
        at(539, 'In the Fourth Shinobi World War, the Allied forces\' medical corps ran field hospitals behind the lines, where Sakura worked.', read(539, 'Medics in the camp.')),
      ],
      facts: [
        now({ label: 'Champion', value: 'Tsunade, who wanted a medic in every squad' }, read(160, 'Tsunade\'s argument.')),
        at(539, { label: 'In the war', value: 'Field hospitals for the Allied forces' }, read(539, 'The medical unit.')),
      ],
      sections: [
        S('history',
          now('After losing her brother and her lover on the battlefield, Tsunade argued that every squad should include a medical ninja. Medical ninjutsu became one of Konoha\'s strengths.', read(160, 'Dan.')),
          at(539, 'During the war, White Zetsu spies infiltrated the medical camp and killed medics without being sensed — until Sakura noticed the impostor.', read(539, 'A spy in the camp.')),
        ),
      ],
      related: [now(village('konoha')), now(jutsu('chakra-scalpel'), read(88, 'Medical techniques.')), now(jutsu('mystical-palm-technique'), read(296, 'Healing.'))],
    },

    'konoha-orphanage': {
      tagline: 'The orphanage where Kabuto grew up.',
      overview: [
        at(583, 'An orphanage that cared for children left behind by the wars, run by Nonō Yakushi. Kabuto grew up there — and his story begins with what Danzō\'s Root did to it.', read(583, 'The orphanage.')),
      ],
      facts: [at(583, { label: 'Matron', value: 'Nonō Yakushi' }, read(583, 'Nonō.')), at(583, { label: 'Notable child', value: 'Kabuto Yakushi' }, read(583, 'Kabuto.'))],
      sections: [
        S('history',
          at(583, 'Kabuto arrived as a small boy without a name or memories, and Nonō gave him her own glasses and a home.', read(582, 'The boy with no name.'), read(583, 'Nonō.')),
          at(583, 'Danzō threatened the orphanage\'s funding to force Nonō to become a spy, then had her erase her own memory so she would not recognise Kabuto when they were set against each other. Kabuto killed her without knowing who she was.', read(583, 'Root and Nonō.')),
        ),
      ],
      related: [now(village('konoha')), at(583, org('root'), read(583, 'Root.'))],
    },

    'fire-temple': {
      tagline: 'A temple of warrior monks in the Land of Fire.',
      overview: [
        at(314, 'A temple of warrior monks in the Land of Fire, protected by Konoha and guarded by fighters trained in their own martial arts. Asuma Sarutobi once belonged to the Twelve Guardian Ninja who protected the daimyō, and his comrade Chiriku led the temple.', read(314, 'The Fire Temple.'), read(320, 'At the Fire Temple.')),
      ],
      facts: [at(314, { label: 'Head monk', value: 'Chiriku' }, read(314, 'Chiriku.')), now({ label: 'Location', value: 'Land of Fire' })],
      sections: [
        S('history',
          at(314, 'Hidan and Kakuzu of Akatsuki destroyed the temple and killed Chiriku for the price on his head. The attack set Konoha\'s Twenty Platoons hunting them — and led to Asuma\'s death.', read(314, 'The Fire Temple.'), read(317, 'The Twenty Platoons.')),
        ),
      ],
      related: [now(place('land-of-fire')), at(317, org('twenty-platoons'), read(317, 'The hunt.'))],
    },

    'gato-company': {
      tagline: 'The shipping empire that strangled the Land of Waves.',
      overview: [
        at(11, 'The business empire of Gatō, a ruthless shipping magnate. Through it he seized control of the Land of Waves\' sea routes, crushed anyone who resisted and hired rogue ninja to kill the man building a bridge that would free the country.', read(11, 'Gatō.')),
      ],
      facts: [
        now({ label: 'Owner', value: 'Gatō' }),
        at(11, { label: 'Hired', value: 'Zabuza Momochi and Haku; thugs and mercenaries' }, read(11, 'Gatō\'s hired killers.')),
        at(33, { label: 'Fate', value: 'Collapsed with Gatō\'s death on the bridge' }, read(33, 'Gatō dies.')),
      ],
      sections: [
        S('operations',
          at(11, 'Gatō controlled the Land of Waves by owning its shipping and terrorising its people. Its bridge-builder, Tazuna, threatened that hold — so Gatō hired Zabuza to stop him.', read(11, 'Tazuna\'s confession.')),
          at(33, 'He planned to betray his own hired killers rather than pay them. When Haku died, Zabuza turned on Gatō and killed him, and the country was freed.', read(33, 'Zabuza\'s last stand.')),
        ),
      ],
      related: [at(11, place('land-of-waves'), read(11, 'The Land of Waves.')), at(33, place('great-naruto-bridge'), read(33, 'The bridge.'))],
    },

    'daimyo-protection-squad': {
      tagline: 'Guardians of the five daimyō in the war.',
      overview: [
        at(536, 'The squad that guarded the daimyō — the feudal rulers of the five great nations — during the Fourth Shinobi World War, led by the Fifth Mizukage.', read(536, 'Defending the daimyō.')),
      ],
      facts: [at(536, { label: 'Leader', value: 'Mei Terumi, the Fifth Mizukage' }, read(536, 'The Mizukage.')), at(536, { label: 'Members', value: 'Chōjūrō, Ao, Raidō Namiashi, Genma Shiranui and others' }, read(536, 'Guards.'))],
      sections: [
        S('operations',
          at(536, 'Black Zetsu found the daimyō, bored and playing cards, and was intercepted by the guard. The daimyō matter politically: they fund the villages and appoint their Kage.', read(536, 'Defending the daimyō.')),
        ),
      ],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.'))],
    },

    'first-division': {
      tagline: 'The Allied Forces\' first division, under Darui.',
      overview: [at(526, 'The Allied Shinobi Forces\' first division, a close-combat force led by Darui of Kumogakure. It faced the legendary Gold and Silver Brothers, Kinkaku and Ginkaku.', read(526, 'The first division.'))],
      facts: [at(526, { label: 'Commander', value: 'Darui (Kumogakure)' }, read(526, 'Darui.')), at(527, { label: 'Main opponents', value: 'Kinkaku and Ginkaku' }, read(527, 'The brothers.'))],
      sections: [S('operations', at(528, 'Darui sealed the brothers using their own treasure tools — weapons that trap anyone who speaks their "taboo word" — after a desperate battle of words and nerve.', read(528, 'Ginkaku sealed.'), read(529, 'Kinkaku rampages.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.'))],
    },
    'second-division': {
      tagline: 'The Allied Forces\' second division, under Kitsuchi.',
      overview: [at(526, 'The Allied Shinobi Forces\' second division, a mid-range force led by Kitsuchi of Iwagakure, the Tsuchikage\'s son. Neji, Hinata, Kurotsuchi and Karui fought in it.', read(526, 'The second division.'))],
      facts: [at(526, { label: 'Commander', value: 'Kitsuchi (Iwagakure)' }, read(526, 'Kitsuchi.'))],
      sections: [S('operations', at(614, 'It fought through the war\'s final stages, when the Ten-Tails\' barrage killed Neji as he shielded Naruto and Hinata.', read(614, 'Neji\'s sacrifice.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.'))],
    },
    'third-division': {
      tagline: 'The Allied Forces\' third division, under Kakashi.',
      overview: [at(522, 'The Allied Shinobi Forces\' third division, led by Kakashi Hatake. It faced the reanimated Seven Ninja Swordsmen of the Mist.', read(522, 'Kakashi\'s division.'))],
      facts: [at(522, { label: 'Commander', value: 'Kakashi Hatake (Konoha)' }, read(522, 'Kakashi.')), at(522, { label: 'Main opponents', value: 'The reanimated Seven Swordsmen, including Zabuza and Haku' }, read(522, 'Swordsmen.'))],
      sections: [S('operations', at(523, 'Kakashi faced his old enemies Zabuza and Haku again, revived against their will, and ended their second lives while honouring them.', read(523, 'Zabuza and Haku.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.')), at(522, org('seven-ninja-swordsmen-of-the-mist'), read(522, 'Swordsmen.'))],
    },
    'fourth-division': {
      tagline: 'The Allied Forces\' fourth division, under Gaara.',
      overview: [at(526, 'The Allied Shinobi Forces\' fourth division, a long-range force led by Gaara, the Kazekage. Shikamaru, Chōji and Temari fought in it.', read(526, 'The fourth division.'))],
      facts: [at(526, { label: 'Commander', value: 'Gaara (Sunagakure)' }, read(526, 'Gaara.'))],
      sections: [S('operations', at(546, 'It faced the reanimated former Kage, Gaara\'s own father among them, and the revived Madara Uchiha.', read(546, 'Old and new Kage.'), read(560, 'Madara.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.'))],
    },
    'fifth-division': {
      tagline: 'The Allied Forces\' fifth division, under Mifune.',
      overview: [at(530, 'The Allied Shinobi Forces\' fifth division, led by Mifune, general of the Land of Iron\'s samurai. It was built for defence and included many Konoha trackers.', read(530, 'Mifune.'))],
      facts: [at(530, { label: 'Commander', value: 'Mifune (Land of Iron)' }, read(530, 'Mifune.'))],
      sections: [S('operations', at(530, 'Mifune faced the reanimated Hanzō of the Salamander in a duel between two men who had fought each other decades before.', read(530, 'Mifune and Hanzō.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.')), now(place('land-of-iron'), read(456, 'Land of Iron.'))],
    },
    'sensor-division': {
      tagline: 'The Allied Forces\' chakra sensors.',
      overview: [at(537, 'The Allied Forces\' unit of sensor ninja — shinobi who can feel chakra at a distance. They tracked enemy movements for headquarters and hunted for spies.', read(537, 'Sensors.'))],
      facts: [at(537, { label: 'Notable members', value: 'Ao (Kirigakure), C (Kumogakure)' }, read(537, 'Ao and C.'))],
      sections: [S('operations', at(544, 'White Zetsu disguised as allied shinobi could fool even them, which made identifying impostors one of the war\'s hardest tasks.', read(544, 'Searching for a counter.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.')), now(jutsu('sensing-technique'), read(523, 'Sensing.'))],
    },
    'surprise-attack-division': {
      tagline: 'The Allied division sent to strike first.',
      overview: [at(517, 'An Allied Forces division sent ahead to strike the enemy first, led by Kankurō of Sunagakure, with Sai and Omoi among its members.', read(517, 'Omoi\'s worries.'))],
      facts: [at(517, { label: 'Commander', value: 'Kankurō (Sunagakure)' }, read(517, 'Kankurō.'))],
      sections: [S('operations', at(518, 'It ran into a reanimated force that struck at its members\' hearts: Sai faced his own brother Shin, and Kankurō faced his idol Sasori.', read(516, 'The reanimated.'), read(518, 'Shin and Sasori.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.')), now(org('surprise-attack-and-diversion-platoon'), read(516, 'Its opponents.'))],
    },
    'surprise-attack-and-diversion-platoon': {
      tagline: 'Kabuto\'s platoon of reanimated dead.',
      overview: [at(516, 'A platoon of reanimated dead that Kabuto sent against the Allied forces at the start of the war: Deidara, Sasori, Shin and others, each chosen to wound their opponents\' hearts as well as their bodies.', read(516, 'The reanimated.'))],
      facts: [at(516, { label: 'Commander', value: 'Kabuto Yakushi (through reanimation)' }, read(516, 'Kabuto.')), at(516, { label: 'Members', value: 'Deidara, Sasori, Shin, Chūkichi' }, read(516, 'The platoon.'))],
      sections: [S('operations', at(518, 'Kankurō sealed Sasori after the puppet master, finally moved, told him to keep his own puppets; Sai\'s brother Shin, freed by Sai\'s feelings, crumbled away.', read(518, 'Shin.'), read(519, 'Sasori sealed.')))],
      related: [now(jutsu('summoning-impure-world-reincarnation'), read(119, 'Reanimation.')), at(517, org('surprise-attack-division'), read(517, 'Their opponents.'))],
    },
    'infiltration-and-reconnaissance-party': {
      tagline: 'Anko\'s team sent ahead to find Kabuto.',
      overview: [at(516, 'An Allied team led by Anko Mitarashi, sent deep into enemy territory to locate Kabuto\'s hideout. It was ambushed, and its members fell into enemy hands.', read(516, 'Anko stays behind.'))],
      facts: [at(516, { label: 'Leader', value: 'Anko Mitarashi' }, read(516, 'Anko.'))],
      sections: [S('fate', at(520, 'Kabuto captured Anko to draw on the remains of Orochimaru\'s chakra inside her cursed seal; Yamato too was captured and used to grow White Zetsu.', read(520, 'How it works.')))],
      related: [now(org('allied-shinobi-forces'), read(488, 'The alliance.'))],
    },
    'escort-unit': {
      tagline: 'The Second Hokage\'s last escort.',
      overview: [at(481, 'The small Konoha unit around the Second Hokage, Tobirama Senju, when Kumogakure\'s Gold and Silver Brothers ambushed them: Hiruzen Sarutobi, Danzō Shimura, Koharu Utatane, Homura Mitokado, Torifu Akimichi and Kagami Uchiha.', read(481, 'The ambush.'))],
      facts: [at(481, { label: 'Leader', value: 'Tobirama Senju' }, read(481, 'Tobirama.')), at(481, { label: 'Outcome', value: 'Tobirama stayed behind as a decoy and named Hiruzen his successor' }, read(481, 'The decoy.'))],
      sections: [S('history',
        at(481, 'Surrounded, the group needed someone to act as a decoy. Danzō hesitated; Hiruzen volunteered. Tobirama chose to go himself and named Hiruzen the Third Hokage. Danzō never forgot that moment of hesitation.', read(481, 'The decoy.')),
      )],
      related: [at(481, org('team-tobirama'), read(481, 'His students.'))],
    },
    'eight-man-squad': {
      tagline: 'Team 7 and Team 8 joined to hunt Sasuke.',
      overview: [at(365, 'Team Kakashi and Team 8 joined into a single squad of eight to track down Sasuke when he went after Itachi, using Kiba and Akamaru\'s noses and Shino\'s insects to follow the trail.', read(365, 'The eight set out.'))],
      facts: [at(365, { label: 'Leader', value: 'Kakashi Hatake' }, read(365, 'Kakashi.'))],
      sections: [S('history', at(383, 'They came close, but Tobi blocked their way until the brothers\' fight was over and Sasuke was gone.', read(383, 'Still blocked.')))],
      related: [at(365, org('team-kakashi'), read(365, 'Team Kakashi.')), now(org('team-8'))],
    },
    'kazekage-rescue-team': {
      tagline: 'The Konoha teams sent to save Gaara.',
      overview: [at(253, 'Team Kakashi and Team Guy, sent to Sunagakure after Akatsuki abducted the Kazekage, Gaara — joined by Suna\'s elder Chiyo.', read(253, 'Team 7 reaches Suna.'))],
      facts: [at(253, { label: 'Members', value: 'Team Kakashi, Team Guy, Chiyo' }, read(253, 'The rescue.'))],
      sections: [S('history',
        at(280, 'They fought Sasori and Deidara. Sakura and Chiyo defeated Sasori, Naruto and Kakashi drove off Deidara, and Chiyo gave her life to revive Gaara.', read(275, 'Sasori defeated.'), read(280, 'Gaara returns.')),
      )],
      related: [at(253, village('sunagakure'), read(253, 'Suna.'))],
    },
    'sasuke-recovery-team': {
      tagline: 'Shikamaru\'s squad sent after Sasuke.',
      overview: [at(182, 'The squad of genin Shikamaru led after Sasuke deserted — Naruto, Neji, Kiba with Akamaru and Chōji — sent to stop the Sound Four from taking him to Orochimaru. It was Shikamaru\'s first mission as a chūnin leader.', read(182, 'The team.'))],
      facts: [at(182, { label: 'Leader', value: 'Shikamaru Nara' }, read(182, 'Shikamaru.')), at(234, { label: 'Outcome', value: 'Sasuke escaped; every member was badly wounded' }, read(234, 'Sasuke goes.'))],
      sections: [S('history',
        at(234, 'One by one the team stayed behind to hold off an enemy, until Naruto alone caught Sasuke at the Valley of the End. Sasuke won and left. The mission failed — but nobody died, and every member grew from it.', read(229, 'The valley.'), read(234, 'Sasuke goes.')),
      )],
      related: [at(182, org('sound-four'), read(182, 'Their opponents.')), at(229, place('valley-of-the-end'), read(229, 'The final fight.'))],
    },
    'twenty-platoons': {
      tagline: 'The squads sent to hunt Hidan and Kakuzu.',
      overview: [at(317, 'The squads Tsunade sent out across the Land of Fire to capture or kill Hidan and Kakuzu after the attack on the Fire Temple.', read(317, 'Twenty Platoons.'))],
      facts: [at(318, { label: 'Notable platoon', value: 'Asuma Sarutobi with Shikamaru, Izumo and Kotetsu' }, read(318, 'Asuma\'s team.'))],
      sections: [S('history', at(328, 'Asuma\'s platoon found the pair first. In the fight, Hidan killed Asuma.', read(322, 'Hidan won\'t die.'), read(328, 'Too late.')))],
      related: [now(org('fire-temple'), read(314, 'The temple.'))],
    },
    'ame-orphans': {
      tagline: 'Yahiko, Nagato and Konan — Jiraiya\'s war orphans.',
      overview: [at(372, 'Three war orphans of Amegakure — Yahiko, Nagato and Konan — whom Jiraiya took in and trained. Their dream of a world without war became Akatsuki.', read(372, 'The orphans.'))],
      facts: [at(372, { label: 'Members', value: 'Yahiko, Nagato, Konan' }, read(372, 'The orphans.')), at(373, { label: 'Teacher', value: 'Jiraiya' }, read(373, 'Teacher and students.'))],
      sections: [S('history',
        at(373, 'Jiraiya stayed with them for three years, seeing in Nagato\'s Rinnegan the child of the prophecy.', read(373, 'Teacher and students.')),
        at(447, 'Yahiko led them as young adults in a movement for peace. Betrayed by Hanzō, Yahiko died on Nagato\'s blade — and Nagato became Pain.', read(446, 'Hanzō\'s choice.'), read(447, 'The Outer Path.')),
      )],
      related: [at(372, org('akatsuki'), read(372, 'Akatsuki.')), at(372, village('amegakure'), read(372, 'Ame.'))],
    },
    'ino-shika-cho': {
      tagline: 'The generations-old trio of the Yamanaka, Nara and Akimichi.',
      facts: [
        at(137, { label: 'Clans', value: 'Yamanaka, Nara, Akimichi' }, read(137, 'The three fathers.')),
        at(137, { label: 'Generations', value: 'Inoichi, Shikaku and Chōza; Ino, Shikamaru and Chōji' }, read(137, 'The three fathers.')),
      ],
      sections: [S('history',
        now('The formation works because each clan covers the others: Nara shadows bind the target, Yamanaka mind techniques take control or relay information, and the Akimichi deliver the crushing blow.'),
        at(534, 'In the Fourth Shinobi World War, the new generation defeated their reanimated teacher Asuma together, and the old generation fell at headquarters protecting the alliance.', read(534, 'The final formation.'), read(615, 'Headquarters destroyed.')),
        at(700, 'In the sequel era, their children Inojin, Shikadai and Chōchō form the next Ino–Shika–Chō.', epilogue, sequel('The third generation.')),
      )],
      related: [at(137, clan('yamanaka'), read(137, 'Yamanaka.')), at(137, clan('nara'), read(137, 'Nara.')), at(137, clan('akimichi'), read(137, 'Akimichi.')), now(org('team-10'))],
    },
    'eight-tails-subduing-team': {
      tagline: 'Kumogakure\'s attempts to control the Eight-Tails.',
      overview: [now('A team linked in SHINOBI\'s imported records to Kumogakure\'s efforts to control the Eight-Tails, with the Third and Fourth Raikage among its members. The chapter breakdown does not describe it as a named unit, so nothing more is presented as established.')],
      facts: [now({ label: 'Status', value: 'Research open' })],
    },
    'kumo-council': {
      tagline: 'A Kumogakure group from SHINOBI\'s imported records.',
      overview: [now('A Kumogakure group listed in SHINOBI\'s imported records. The manga does not present it as a council, and its exact role could not be confirmed; nothing more is presented as established.')],
      facts: [now({ label: 'Status', value: 'Research open' })],
    },
    kara: {
      aliases: [at(700, 'Husk', epilogue, sequel('The name means "husk" or "shell".'))],
      facts: [
        at(700, { label: 'Leader', value: 'Jigen, the vessel of Isshiki Ōtsutsuki' }, epilogue, sequel('Jigen and Isshiki.')),
        at(700, { label: 'Ranks', value: 'Inners (the core members) and Outers (agents placed in the wider world)' }, epilogue, sequel('Inners and Outers.')),
        at(700, { label: 'Notable Inners', value: 'Kashin Koji, Deepa, Boro, Code, Delta, Amado' }, epilogue, sequel('The Inners.')),
      ],
      sections: [
        S('purpose',
          at(700, 'Kara existed to serve Isshiki Ōtsutsuki, who survived inside the body of its leader Jigen. Its work centred on the Ten-Tails and on people marked with a Kāma, the seal through which an Ōtsutsuki can be reborn — Boruto among them.', epilogue, sequel('What Kara wanted.')),
        ),
        S('fate',
          at(700, 'The organisation fell apart after the death of Isshiki. Some members were killed, Kashin Koji turned out to be working against it, and its scientist Amado defected to Konoha, while Code carried on alone.', epilogue, sequel('Kara collapses.')),
        ),
      ],
      related: [at(700, clan('otsutsuki'), epilogue, sequel('The Ōtsutsuki.')), at(700, org('akatsuki'), epilogue, sequel('Compared to Akatsuki as the secret organisation of the next generation.'))],
    },
  },
};
