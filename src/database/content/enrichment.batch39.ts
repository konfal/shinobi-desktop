import type { Enrichment } from '../enrich.ts';

import { at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 39 — biography audit (Dec 2026), "Needs improvement" group: characters
 * with profile sections whose Overview was a little short of what the manga
 * supports. Each intro is replaced by a fuller one that keeps every earlier fact at
 * its gate; the sections (batches 5–6) are unchanged.
 */
export const batch39: Enrichment = {
  characters: {
    'iruka-umino': {
      intro: [
        now('An Academy instructor and the first adult to truly acknowledge Naruto — he protected him from the traitor Mizuki and gave him his forehead protector. Loud with his scolding and soft at heart, he treats Naruto to ramen at Ichiraku and is the person Naruto most wants to make proud.'),
        at(35, 'When the Chūnin Exams came, he objected that Naruto and his classmates were too inexperienced to enter, until Kakashi told him the genin were no longer his pupils.', read(35, 'Iruka objects.')),
        at(139, 'Orphaned young, he knows the loneliness Naruto grew up with.', wiki(139, 'Iruka_Umino', 'Iruka at the memorial for his parents.')),
        at(405, 'After Jiraiya\'s death he sought Naruto out and comforted him, reminding him that Jiraiya had believed in him.', read(405, 'Iruka\'s comfort.')),
        at(420, 'When Pain attacked the village, he refused to tell the invaders where Naruto was.', read(420, 'Iruka refuses.')),
        at(503, 'His parents died fighting the Nine-Tails on the night Naruto was born.', wiki(503, 'Iruka_Umino', 'Iruka\'s parents and the Nine-Tails attack.')),
        at(535, 'In the war he was sent to the island turtle to keep Naruto in the dark about the fighting.', read(535, 'Kept in the dark.')),
      ],
    },
    'rin-nohara': {
      intro: [
        now('A kind-hearted medical ninja in Team Minato with Kakashi and Obito, and the peacemaker between them. When Kakashi became a jōnin she gave him a medical kit she had made for him.', read(239, 'Gifts for a jōnin.')),
        at(243, 'On their mission behind enemy lines in the Third Shinobi World War, Iwagakure ninja captured her; Kakashi and Obito went back for her and freed her.', read(241, 'Three alone.'), read(243, 'Rin freed.')),
        at(244, 'She performed the transplant that gave Kakashi Obito\'s Sharingan.', read(244, 'Obito\'s last wish.')),
        at(604, 'She died during the war by Kakashi\'s hand, throwing herself in front of his attack.', read(604, 'What he saw.')),
        at(630, 'Kirigakure had sealed the Three-Tails inside her, intending it to break loose in Konoha; she chose to die rather than become that weapon.', read(629, 'How Rin died.')),
      ],
    },
    'shino-aburame': {
      intro: [
        now('A reserved, logical member of Team 8, hidden behind dark glasses and a high collar.'),
        at(59, 'In the Forest of Death his team watched Gaara slaughter a Rain team; Shino judged it wisest to stay hidden, and the Sand siblings let them go.', read(58, 'Team 8 stumbles on the Sand siblings.'), read(59, 'Team 8 is spared.')),
        at(69, 'Like all of his clan he hosts chakra-eating insects in his own body, and used them to defeat Zaku of Otogakure in the preliminaries.', read(69, 'Zaku refuses pity.')),
        at(126, 'During the invasion of Konoha he went after Kankurō, whose forfeit had cost him their match in the finals, and the two fought to a standstill — Shino poisoned by Kankurō\'s puppet, Kankurō drained by his insects.', read(124, 'Shino takes Kankurō.'), read(126, 'Karasu\'s poison gas.')),
        at(354, 'In Part II he went on with Team 8 to search for Sasuke and Itachi, his insects as sharp a tracker as ever.', read(354, 'Team 8 joins.')),
      ],
    },
    yahiko: {
      intro: [
        now('A war orphan of Amegakure who survived alongside Nagato and Konan.', read(372, 'Three orphans.')),
        at(373, 'With them he was taken in and trained by Jiraiya. Bold and determined, the leader of the three, he dreamed of becoming the ruler of the world so that he could end its wars.', read(372, 'Three orphans.'), read(373, 'Teacher and students.')),
        at(381, 'The body of Pain\'s leading Path — the one who calls himself Pain — is Yahiko\'s.', read(380, 'Those faces.')),
        at(428, 'Tsunade recognised the face of the Path that confronted her as that of one of the Ame orphans she had met long before.', read(428, 'Tsunade recognises Yahiko.')),
        at(446, 'He founded Akatsuki as a movement for peace in his country. When Hanzō and Danzō trapped the group and seized Konan, he threw himself onto Nagato\'s kunai so that she would be spared.', read(445, 'Konan and Yahiko.')),
      ],
    },
    tenten: {
      intro: [
        now('A member of Team Guy alongside Neji and Rock Lee, who dreams of becoming a legendary kunoichi like Tsunade. Level-headed in a team of eccentrics, she is a weapons specialist with almost perfect aim.'),
        at(74, 'She fights by summoning waves of weapons from scrolls, but lost her preliminary match when Temari\'s wind blew every one of them away.', read(73, 'Temari vs Tenten.')),
        at(263, 'In Part II Team Guy was sent to help rescue the Kazekage Gaara; after fighting a copy of Kisame, she helped remove the five tags sealing the Akatsuki hideout.', read(253, 'Team Guy sent.'), read(263, 'Five tags.')),
        at(533, 'In the war she found one of the Sage of the Six Paths\' legendary treasures, a great fan, and used it to destroy one of Kakuzu\'s masks.', read(533, 'Butterfly wings.')),
        at(699, 'When Madara discarded the Sage\'s treasures she took them up, and after the war used the gourd to free Samui and Atsui of Kumogakure, sealed inside it since the war\'s first day.', read(664, 'Unrecognised.'), read(699, 'Everyone wakes.')),
      ],
    },
    kimimaro: {
      intro: [
        now('Orochimaru\'s most devoted follower, who fights with weapons grown from his own bones. Calm and courteous, he believed his life had meaning only as a tool of Orochimaru\'s will.'),
        at(202, 'Though dying of illness, he left his sickbed to make sure Sasuke reached Orochimaru, and took over the coffin holding Sasuke from the Sound Four.', read(200, 'Kimimaro arrives.'), read(201, 'The coffin taken.'), read(202, 'What Orochimaru wants.')),
        at(216, 'The last of the Kaguya clan, he had been kept in a cage by his own clan because of his power until Orochimaru took him in. He fought Naruto, then Rock Lee and Gaara, with ever deadlier dances of bone.', read(205, 'Bones and dances.'), read(216, 'Faster than sand.')),
        at(217, 'Terminally ill, he died mid-attack against Gaara and Rock Lee.', read(217, 'The shield holds.')),
      ],
    },
    'kurenai-yuhi': {
      intro: [
        now('The jōnin leader of Team 8 — Hinata, Kiba and Shino — a calm, caring teacher who watches over her students, Hinata above all.'),
        at(141, 'A genjutsu specialist, she was among the first to face Itachi Uchiha on his return to Konoha; even he acknowledged her skill.', read(141, 'Itachi and Kisame.')),
        at(330, 'She and Asuma Sarutobi were close; it was Shikamaru who came to tell her that Asuma had been killed by Akatsuki.', read(330, 'Telling Kurenai.')),
        at(342, 'She was expecting Asuma\'s child when he died, and Shikamaru promised to watch over the child as Asuma\'s student.', read(342, 'A promise to Kurenai.')),
        at(700, 'Fifteen years after the war her daughter Mirai has become a kunoichi herself.', read(700, 'Fifteen years later.')),
      ],
    },
    'shikaku-nara': {
      intro: [
        now('The head of the Nara clan and Shikamaru\'s father, as lazy-seeming as his son and as sharp.'),
        at(235, 'When Shikamaru wanted to quit after the Sasuke Recovery Mission went wrong, Shikaku called him a coward and told him to do better next time.', read(235, 'Shikamaru wants to quit.')),
        at(342, 'A brilliant strategist, he beats even his genius son at shōgi without Shikamaru noticing the game is lost.', read(342, 'The king.')),
        at(525, 'In the war he served as chief strategist of the Allied Shinobi Forces, reading the battlefield from headquarters and planning the counters to Akatsuki\'s moves.', read(525, 'Shikaku\'s plan.')),
        at(612, 'As Jōnin Commander he directed the Allied Shinobi Forces\' strategy from headquarters during the war.', read(612, 'The Alliance strategy.')),
        at(616, 'He died alongside Inoichi when the Ten-Tails struck headquarters, relaying a final plan to the troops.', read(613, 'Headquarters struck.')),
      ],
    },
    'ten-tails': {
      intro: [
        at(467, 'In legend, a monster with ten tails once threatened the world until the Sage of the Six Paths defeated it, split its chakra into nine beasts and sealed its body away.', read(467, 'The legend of the Sage and the Ten-Tails.')),
        at(613, 'In the war, Obito and Madara revived it from the statue that had swallowed the beasts. It grew by the minute, and one of its volleys destroyed the Alliance\'s headquarters.', read(609, 'Too late.'), read(613, 'The beast grows.')),
        at(614, 'Neji died shielding Naruto and Hinata from its wooden spikes.', read(614, 'Hiashi\'s warning.')),
        at(632, 'The four reanimated Hokage trapped it in a barrier while the Alliance fought on.', read(631, 'Four Hokage.'), read(632, 'Contained.')),
        at(638, 'Obito sealed it inside himself to become its jinchūriki, and later it took the form of a vast tree.', read(638, 'Obito becomes its host.')),
        at(671, 'The Sage himself later revealed what it really was: his mother Kaguya, merged with the God Tree to take back the world\'s chakra.', read(671, 'The Sage\'s story.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
