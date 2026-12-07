import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S } from './kit.ts';

/**
 * Places: the nations, the landmarks of Konoha, and the sites where the
 * story's battles happened. Paragraphs say what happened there and when; the
 * people involved have their own records.
 */
const v = (id: string) => ({ kind: 'village' as const, id });
const o = (id: string) => ({ kind: 'organization' as const, id });
const p = (id: string) => ({ kind: 'location' as const, id });
const c = (id: string) => ({ kind: 'clan' as const, id });

export const locations: Pick<Enrichment, 'jutsu' | 'archive'> = {
  jutsu: {},
  archive: {
    /* The five great nations ------------------------------------------- */
    'land-of-fire': {
      aliases: [now('Hi no Kuni')],
      facts: [
        now({ label: 'Ruler', value: 'The Fire Daimyō' }),
        at(450, { label: 'Daimyō\'s role', value: 'Funds the village and confirms each new Hokage' }, read(450, 'The daimyō chooses.')),
      ],
      sections: [
        S('land',
          now('The largest and most central of the five great nations, a country of forests, rivers and gentle hills. Its hidden village is Konohagakure, the Village Hidden in the Leaves.'),
          at(314, 'Besides the village it holds the Fire Temple, a monastery of warrior monks, and many small towns and roads that Konoha\'s teams cross on their missions.', read(314, 'The Fire Temple.')),
        ),
        S('leaders',
          at(450, 'Like the other great nations it is ruled by a feudal lord, the daimyō. The village answers to him: when Tsunade fell into a coma it was the Fire Daimyō who had to name the next Hokage.', read(450, 'The Sixth Hokage.'), read(488, 'Kakashi meets the daimyō.')),
        ),
      ],
      related: [now(v('konoha')), at(314, o('fire-temple'), read(314, 'The Fire Temple.')), at(218, p('valley-of-the-end'), read(218, 'The border.'))],
    },

    'land-of-wind': {
      aliases: [now('Kaze no Kuni')],
      facts: [now({ label: 'Hidden village', value: 'Sunagakure' }), now({ label: 'Leader of the village', value: 'Kazekage' })],
      sections: [
        S('land',
          now('A desert country of dunes, rock and sandstorms. Its hidden village, Sunagakure, sits inside a ring of cliffs that shelters it from the wind.'),
          at(255, 'The small Land of Rivers lies between it and the Land of Fire; Akatsuki hid there when it carried off Suna\'s Kazekage.', read(255, 'Tracking Gaara.')),
        ),
      ],
      related: [now(v('sunagakure')), at(255, p('land-of-rivers'), read(255, 'The Land of Rivers.'))],
    },

    'land-of-earth': {
      aliases: [now('Tsuchi no Kuni')],
      facts: [now({ label: 'Hidden village', value: 'Iwagakure' }), now({ label: 'Leader of the village', value: 'Tsuchikage' })],
      sections: [
        S('land',
          now('A rugged country of rocky ridges, canyons and stone, home of Iwagakure, the Village Hidden in the Stones.'),
        ),
        S('conflicts',
          at(242, 'In the Third Shinobi World War, Iwagakure fought Konoha along the borders — the war in which Minato Namikaze earned his name as Konoha\'s Yellow Flash and Team Minato destroyed the Kannabi Bridge.', read(239, 'The Kannabi Bridge.'), read(242, 'The Yellow Flash.')),
        ),
      ],
      related: [at(239, v('iwagakure'), read(239, 'Iwagakure.')), at(239, o('team-minato'), read(239, 'The Kannabi Bridge mission.'))],
    },

    'land-of-lightning': {
      aliases: [now('Kaminari no Kuni')],
      facts: [now({ label: 'Hidden village', value: 'Kumogakure' }), now({ label: 'Leader of the village', value: 'Raikage' })],
      sections: [
        S('land',
          now('A mountainous country of high peaks and storms, home of Kumogakure, the Village Hidden in the Clouds.'),
          at(409, 'Its mountains hid the Eight-Tails\' host, Killer B, whom Taka tracked down in the Valley of Clouds and Lightning.', read(409, 'Found.'), read(410, 'Killer B.')),
          at(492, 'Off its coast swims the Island Turtle, the giant creature Kumogakure used as a secret training ground.', read(492, 'The island.')),
        ),
        S('conflicts',
          at(102, 'Relations with Konoha were long tense. Years before the story, a Kumogakure envoy tried to kidnap the young Hinata Hyūga — an incident that cost her family dearly.', read(102, 'The Kumogakure incident.')),
        ),
      ],
      related: [at(102, v('kumogakure'), read(102, 'Kumogakure.')), at(410, p('valley-of-clouds-and-lightning'), read(410, 'The valley.')), at(492, p('island-turtle'), read(492, 'The island.'))],
    },

    'land-of-water': {
      aliases: [now('Mizu no Kuni')],
      facts: [now({ label: 'Hidden village', value: 'Kirigakure' }), now({ label: 'Leader of the village', value: 'Mizukage' })],
      sections: [
        S('land',
          now('A nation of islands, often wrapped in mist, home of Kirigakure, the Village Hidden in the Mist.'),
        ),
        S('military',
          at(16, 'Kirigakure is known for its hunter-nin, masked shinobi who track down deserters and destroy their bodies so that no village secret can be read from them.', read(16, 'What hunter-nin do.')),
          at(507, 'It also kept a Cipher Division, whose secrets its guards — Kisame among them — would kill their own comrades to protect.', read(507, 'A life of lies.')),
        ),
      ],
      related: [at(16, v('kirigakure'), read(16, 'Kirigakure.')), at(522, o('seven-ninja-swordsmen-of-the-mist'), read(522, 'The swordsmen.'))],
    },

    'land-of-iron': {
      aliases: [now('Tetsu no Kuni')],
      facts: [
        now({ label: 'Hidden village', value: 'None: the country is defended by samurai' }),
        at(458, { label: 'Leader', value: 'Mifune, general of the samurai' }, read(458, 'Mifune.')),
        at(457, { label: 'Known for', value: 'Hosting the Five Kage Summit' }, read(457, 'In the Land of Iron.')),
      ],
      sections: [
        S('land',
          now('A cold, snowbound country in the mountains. It keeps no hidden village and is defended by samurai, and it stays neutral in the wars between the shinobi nations.'),
        ),
        S('events',
          at(458, 'Its neutrality made it the natural place for the Five Kage Summit, chaired by the samurai general Mifune.', read(458, 'Mifune\'s proposal.')),
          at(465, 'The Summit was disrupted when Sasuke broke into the hall to reach Danzō, and the masked man of Akatsuki then declared war there.', read(465, 'Mifune\'s blade.'), read(467, 'War is declared.')),
          at(530, 'Its samurai fought in the Fourth Shinobi World War as part of the Allied forces, with Mifune commanding a division.', read(530, 'Mifune.')),
        ),
      ],
      related: [at(530, o('fifth-division'), read(530, 'Mifune\'s division.')), at(488, o('allied-shinobi-forces'), read(488, 'The alliance.'))],
    },

    /* Smaller countries ------------------------------------------------- */
    'land-of-sound': {
      facts: [now({ label: 'Border', value: 'North of the Land of Fire' })],
      sections: [
        S('land',
          now('A small country on the Land of Fire\'s northern border.'),
          at(218, 'The Valley of the End lies on the border between the two countries.', read(218, 'The valley.')),
          at(93, 'Its hidden village, Otogakure, was not an old village like the others: it was built recently as a base for its founder\'s own ambitions.', read(93, 'Otogakure.')),
        ),
      ],
    },

    'land-of-hot-water': {
      facts: [now({ label: 'Known for', value: 'Hot springs' })],
      sections: [
        S('land',
          now('A small country of hot springs and resort towns. Its hidden village, Yugakure, has turned away from war, and the country is better known for its baths than its shinobi.'),
          at(517, 'During the Fourth Shinobi World War its people were evacuated as the fighting approached.', read(517, 'The Lands of Hot Water and Frost evacuated.')),
        ),
      ],
    },

    'land-of-rivers': {
      facts: [now({ label: 'Between', value: 'The Land of Wind and the Land of Fire' })],
      sections: [
        S('events',
          now('A small country between two great nations, crossed by the rivers that give it its name.'),
          now('Akatsuki carried the abducted Kazekage here, to a hideout sealed behind a great boulder, and drew the One-Tail out of him over three days while Team Kakashi and Team Guy raced to catch up.', read(255, 'Tracking Gaara.'), read(255, 'Three days.')),
        ),
      ],
      related: [now(o('kazekage-rescue-team'), read(253, 'The rescue.'))],
    },

    'land-of-whirlpools': {
      facts: [now({ label: 'Hidden village', value: 'Uzushiogakure' })],
      sections: [
        S('land',
          now('An island country, once home to the Uzumaki clan and its village, Uzushiogakure — famous for sealing techniques and close ties to Konoha.'),
          now('The village was destroyed in the wars and its people scattered. Kushina Uzumaki, who left it for Konoha as a child, was one of its last.'),
        ),
      ],
    },

    'land-of-waves': {
      aliases: [now('Nami no Kuni')],
      facts: [
        now({ label: 'Hidden village', value: 'None' }),
        at(11, { label: 'Problem', value: 'Strangled by Gatō\'s shipping monopoly' }, read(11, 'Tazuna\'s confession.')),
      ],
      sections: [
        S('history',
          at(11, 'A poor island country with no hidden village of its own. When Gatō seized its shipping, its people lost their trade and their hope; the bridge-builder Tazuna lied about the danger to Konoha because the country could not pay for a high-ranked mission.', read(11, 'Tazuna\'s confession.')),
          at(33, 'Team 7\'s defence of Tazuna, and Gatō\'s death, freed the country. The finished bridge was named after Naruto.', read(33, 'The bridge.')),
        ),
      ],
      related: [at(11, o('gato-company'), read(11, 'Gatō.')), at(33, o('team-7'), read(33, 'Team 7\'s mission.'))],
    },

    /* Landmarks of Konoha ---------------------------------------------- */
    'hokage-monument': {
      aliases: [now('Hokage Rock')],
      facts: [now({ label: 'Faces', value: 'One for each Hokage' })],
      sections: [
        S('history',
          at(1, 'Naruto\'s first prank in the story is painting graffiti over the faces — the kind of attention-seeking that comes from a boy nobody acknowledges.', read(1, 'Naruto paints the Hokage Monument.')),
          at(94, 'The Third Hokage teaches Konohamaru\'s Academy class on top of it, about the will of fire handed from one Hokage to the next.', read(94, 'The Hokage and the children.')),
          at(126, 'When the Third Hokage died fighting Orochimaru, his carved face cracked, and those who saw it feared the worst.', read(126, 'The cracked face.')),
          at(430, 'After Pain flattened Konoha, the Hokage Rock still stood over the crater — the only landmark Naruto could recognise when he returned.', read(430, 'Naruto returns.')),
          at(700, 'In the sequel era, Naruto\'s own face is carved there as the Seventh Hokage, and his son is the one painting it.', epilogue, sequel('The Seventh Hokage.')),
        ),
      ],
      related: [now(v('konoha'))],
    },

    'hokage-building': {
      facts: [now({ label: 'Purpose', value: 'The Hokage\'s office and the mission desk' })],
      sections: [
        S('places',
          now('The round building at the centre of Konoha, marked with the character for "fire". The Hokage works here, and genin teams come here to receive their missions — from chasing lost cats to escorting clients across the country.'),
          at(429, 'It was destroyed with the rest of the village centre in Pain\'s attack, and rebuilt afterwards.', read(429, 'Pain flattens Konoha.')),
        ),
      ],
      related: [now(v('konoha')), now(p('hokage-monument'))],
    },

    'ninja-academy': {
      facts: [now({ label: 'Graduates become', value: 'Genin, assigned to three-person squads' })],
      sections: [
        S('places',
          now('The school where Konoha\'s children study the shinobi arts — chakra, the basic techniques, weapons and history. The graduation exam asks them to perform a basic technique; those who pass receive their forehead protectors and become genin.'),
          at(1, 'Naruto failed the exam three times, unable to make a proper clone, until the night he learned the Shadow Clone Technique from a stolen scroll and was passed by his teacher Iruka.', read(1, 'The failed exam.'), read(1, 'Iruka\'s faith.')),
          at(3, 'New graduates are then sorted into squads of three under a jōnin teacher, who decides whether they really become genin.', read(3, 'Team 7 is formed.'), read(8, 'The point of the test.')),
        ),
      ],
      related: [now(v('konoha'))],
    },

    'konoha-main-gate': {
      facts: [now({ label: 'Village', value: 'Konohagakure' })],
      sections: [
        S('places',
          now('The great gate in Konoha\'s outer wall and the village\'s main entrance. Teams set out from it on missions and return through it; guards at the booth beside it check every visitor.'),
          at(182, 'It is where the story marks departures and homecomings — the place Naruto and his friends set out from to bring Sasuke back.', read(182, 'The team assembles.')),
        ),
      ],
      related: [now(v('konoha'))],
    },

    'uchiha-district': {
      facts: [
        now({ label: 'Village', value: 'Konohagakure' }),
        at(222, { label: 'Buildings', value: 'Clan homes, the Military Police headquarters, the Naka Shrine' }, read(222, 'The police.'), read(225, 'The Naka Shrine.')),
      ],
      sections: [
        S('places',
          now('The quarter at the edge of Konoha where the Uchiha clan lived together, its walls marked with the clan\'s fan crest.'),
          at(225, 'Beneath the Naka Shrine a secret meeting room held a stone tablet the clan guarded, readable only with the Sharingan.', read(225, 'The Naka Shrine.')),
        ),
        S('history',
          at(145, 'One night Sasuke came home to find the whole district dead, killed by his brother Itachi. The quarter has stood empty ever since.', read(145, 'That night.')),
          at(400, 'Its separation from the rest of the village was not an accident: the clan had been moved to the edge of Konoha, under watch, after the Nine-Tails attack.', read(400, 'Under watch.')),
          at(618, 'During the war, Orochimaru used the shrine\'s hidden room to free the souls of the first four Hokage from the death god\'s seal.', read(618, 'The Naka Shrine.')),
        ),
      ],
      related: [now(c('uchiha')), now(v('konoha')), at(222, o('konoha-military-police-force'), read(222, 'The police.'))],
    },

    'forest-of-death': {
      facts: [
        now({ label: 'Proctor', value: 'Anko Mitarashi' }, read(44, 'Anko.')),
        at(45, { label: 'Exam', value: 'Survive five days and reach the central tower with both scrolls' }, read(45, 'The second exam.')),
      ],
      sections: [
        S('events',
          at(45, 'For the second stage of the Chūnin Exams, each team received one of two kinds of scroll and had to take the other from a rival team, then reach the tower at the forest\'s centre.', read(45, 'The second exam.')),
          at(50, 'In it, Orochimaru — disguised as a Grass ninja — attacked Team 7 and placed his cursed seal on Sasuke.', read(49, 'Anko recognises Orochimaru.'), read(50, 'The cursed seal.')),
          at(59, 'Gaara slaughtered a team of Rain ninja, and the Sand siblings finished in record time.', read(57, 'Ninety-seven minutes.'), read(59, 'Gaara kills Shigure.')),
        ),
      ],
      related: [now(v('konoha')), at(58, o('team-shigure'), read(58, 'Team Shigure.')), at(62, o('team-oboro'), read(62, 'Team Oboro.'))],
    },

    /* Battlefields and landmarks --------------------------------------- */
    'valley-of-the-end': {
      facts: [
        now({ label: 'Location', value: 'Border of the Lands of Fire and Sound' }),
        at(697, { label: 'Statues', value: 'Hashirama Senju and Madara Uchiha' }, read(697, 'Headless statues.')),
      ],
      sections: [
        S('events',
          at(234, 'A gorge where a great waterfall pours between two colossal stone figures facing each other. It is named after a legendary battle that carved the valley out.', read(234, 'The valley\'s history.')),
          at(232, 'It was here that Naruto caught up with Sasuke, and their Rasengan and Chidori collided. Sasuke won and left the village; Kakashi, finding Naruto there, wondered whether such battles would ever end.', read(232, 'The Valley of the End.'), read(234, 'The valley\'s history.')),
          at(399, 'The legendary battle was between Konoha\'s founders: Hashirama Senju, the First Hokage, and Madara Uchiha.', read(386, 'Madara beaten by the First Hokage.'), read(399, 'Tobi\'s history.')),
          at(697, 'After the war, Naruto and Sasuke met there once more for their final fight. Its force knocked the heads off both statues, and it left each of them without an arm.', read(693, 'The Valley of the End.'), read(697, 'Headless statues.')),
        ),
      ],
      related: [at(218, o('sasuke-recovery-team'), read(218, 'The pursuit.')), now(p('land-of-fire')), at(218, p('land-of-sound'), read(218, 'The border.'))],
    },

    'great-naruto-bridge': {
      facts: [now({ label: 'Builder', value: 'Tazuna' }), now({ label: 'Links', value: 'The Land of Waves to the mainland' })],
      sections: [
        S('history',
          now('Tazuna saw the bridge as his country\'s only way out from under Gatō: a road to the mainland that Gatō\'s ships could not control. Gatō hired Zabuza to kill him to stop it.'),
          now('Team 7 fought Zabuza and Haku on the half-finished bridge. Once it was finished, the islanders named it after the boy who had given them back their courage.'),
        ),
      ],
      related: [now(o('team-7')), now(o('gato-company'))],
    },

    'tenchi-bridge': {
      facts: [now({ label: 'Meeting', value: 'Sasori and his spy' }), at(289, { label: 'Spy', value: 'Kabuto Yakushi' }, read(289, 'The spy is Kabuto.'))],
      sections: [
        S('events',
          now('As he died, Sasori told Sakura where he was to meet his spy inside Orochimaru\'s camp: the Tenchi Bridge, in ten days.', read(275, 'Sasori\'s reward.')),
          at(289, 'Yamato went in Sasori\'s place. The spy turned out to be Kabuto — and Orochimaru himself came with him.', read(289, 'The spy is Kabuto.')),
          at(292, 'The meeting ended in a battle in which Naruto lost control to the Nine-Tails\' chakra, and the bridge was destroyed.', read(292, 'The bridge breaks.')),
        ),
      ],
      related: [at(282, o('team-kakashi'), read(282, 'Team Kakashi.'))],
    },

    'valley-of-clouds-and-lightning': {
      facts: [now({ label: 'Country', value: 'Land of Lightning' })],
      sections: [
        S('events',
          now('Where Taka found the Eight-Tails\' host, Killer B, and fought him. Suigetsu and Jūgo were no match, and Sasuke had to fight himself; B finally transformed fully into the Eight-Tails.'),
          at(415, 'Taka carried off what it thought was B — but B had escaped, leaving one of his tentacles behind as a decoy.', read(415, 'B taken.'), read(467, 'B was never captured.')),
        ),
      ],
      related: [now(o('taka')), now(p('land-of-lightning'))],
    },

    'island-turtle': {
      facts: [
        now({ label: 'Owner', value: 'Kumogakure' }),
        at(492, { label: 'Caretaker', value: 'Motoi' }, read(492, 'Motoi.')),
        at(495, { label: 'Landmark', value: 'The Falls of Truth' }, read(495, 'Behind the falls.')),
      ],
      sections: [
        S('events',
          now('The Allied villages hid Naruto and Killer B here as the war began, under the pretext of an "S-rank mission", so that Akatsuki could not capture them.'),
          at(495, 'Under B\'s guidance Naruto faced his own dark side at the Falls of Truth, then entered a hidden cave behind them to confront the Nine-Tails and take its chakra for himself.', read(495, 'Behind the falls.'), read(505, 'Training complete.')),
          at(513, 'The island turned out to be a single enormous turtle. When Kabuto found the island, the turtle took Naruto inside its shell, and later swam on to Kumogakure.', read(513, 'Inside the shell.'), read(515, 'Learning from B.')),
        ),
      ],
      related: [now(p('land-of-lightning'))],
    },
  },
};
