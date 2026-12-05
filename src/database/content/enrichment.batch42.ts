import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 42 — biography audit (Dec 2026), "Needs improvement" group: Konoha's special
 * jōnin, ANBU and Root agents, and two figures of the village's past (Sakumo Hatake,
 * Dan Katō). Each intro replaces the earlier one and keeps every earlier fact at the same
 * or a later gate. Several end as `Limited:` — the manga shows them only briefly.
 */
export const batch42: Enrichment = {
  characters: {
    'anko-mitarashi': {
      intro: [
        now('A special jōnin of Konoha, loud, fearless and fond of dango.'),
        at(45, 'The brash proctor of the Chūnin Exams\' second stage, who welcomed the candidates to the Forest of Death with a kunai and a smile.', read(45, 'Anko cuts Naruto\'s cheek.')),
        at(50, 'She was once Orochimaru\'s student, and carries his cursed seal — the only one of ten test subjects to survive receiving it. When the bodies of three Grass ninja told her he was in the forest, she went after him alone and tried to kill him at the cost of her own life, and failed.', read(49, 'Anko recognises Orochimaru.'), read(50, 'Anko confronts Orochimaru.'), wiki(50, 'Anko_Mitarashi', 'The cursed seal\'s only survivor.')),
        at(57, 'Back at the tower she learned that one genin team, Gaara\'s, had finished the second phase in an impossible ninety-seven minutes.', read(57, 'Ninety-seven minutes.')),
        at(490, 'Years later she followed Kabuto\'s trail of bodies and sent word of Tobi\'s hideout to Konoha.', read(490, 'Anko\'s report.')),
        at(517, 'When Akatsuki\'s forces moved out, she sent her team home and searched the base alone. Kabuto defeated her and kept her alive for his own ends.', read(516, 'Anko stays behind.'), read(517, 'Anko falls.')),
        at(521, 'He drew on the remnants of Orochimaru\'s chakra in her to strengthen his reanimations.', read(520, 'How it works.'), read(521, 'Old enemies.')),
        at(593, 'Sasuke later used the seal on her body to bring Orochimaru back.', read(593, 'From Anko\'s seal.')),
      ],
    },
    'aoba-yamashiro': {
      intro: [
        now('A special jōnin of Konoha, never without his dark glasses. Cool and a little vain, he often turns up as a messenger or reinforcement.'),
        at(327, 'He and Raidō arrived just in time to stop Kakuzu from killing Izumo and Kotetsu after Asuma fell.', read(327, 'Reinforcements.')),
        at(507, 'In the war he was with Guy on the island turtle when they found an Akatsuki spy — Kisame. With Killer B they chased him down, and once Yamato had bound him, Aoba, who can read minds, began searching his memories.', read(506, 'An Akatsuki spy.'), read(507, 'Captured.')),
        at(508, 'Kisame bit his own tongue to wake and stop him, then had his sharks devour him rather than give anything up.', read(508, 'No information.'), read(508, 'The way a shinobi dies.')),
      ],
    },
    'raido-namiashi': {
      intro: [
        now('A special jōnin of Konoha with a burn scar across his face, who serves as a bodyguard to the village\'s leaders.'),
        at(185, 'He and Genma, returning from a mission, ran into the Sound Four as they carried Sasuke out of the village; the four used their cursed seals and left both close to death.', read(184, 'An unlucky meeting.'), read(185, 'Raidō and Genma fall.')),
        at(327, 'He and Aoba arrived in time to stop Kakuzu from killing Izumo and Kotetsu.', read(327, 'Reinforcements.')),
        at(536, 'In the war he guarded the Fire Daimyō with Genma and the Mizukage, and drove off Black Zetsu\'s attempt to take the lords hostage.', read(536, 'Defending the daimyō.')),
        at(562, 'He helped send the Mizukage to the front with the Fourth Hokage\'s teleportation formation.', read(562, 'A dangerous transfer.')),
      ],
    },
    'hayate-gekko': {
      intro: [
        at(65, 'A pale, coughing special jōnin who refereed the Chūnin Exam preliminaries. Calm and dutiful despite his chronic cough, he announced that the remaining genin would fight one-on-one, with no team to lean on.', read(65, 'Preliminaries announced.'), read(66, 'One on one.')),
        at(92, 'After the preliminaries he saw the aftermath of Gaara\'s transformation. Spying on Sand jōnin Baki and Kabuto, he overheard their plan to invade Konoha; once their talk was over, Baki killed him to protect the secret.', read(92, 'Hayate is killed.')),
        at(137, 'Yūgao Uzuki, the woman he loved, vowed to avenge him when the invasion came.', read(137, 'The village fights back.')),
        animeOnly('In the anime he taught Yūgao the sword, and the two fell in love over their training.', anime('naruto', 0, 'Hayate_Gekkō', 'Hayate and Yūgao.')),
      ],
    },
    'yugao-uzuki': {
      intro: [
        now('A kunoichi of Konoha\'s ANBU.'),
        at(137, 'During the invasion of Konoha she fought to avenge Hayate, the man she loved, killed by the Sand jōnin Baki while spying on the invaders.', read(92, 'Hayate is killed.'), read(137, 'The village fights back.')),
        at(139, 'After the Third Hokage\'s funeral she stood with Kakashi at Hayate\'s grave.', read(139, 'The funeral.')),
        animeOnly('In the anime she was chosen for ANBU as a child for her swordsmanship and sensory skills, and served under Kakashi, whom she looked up to. Hayate had taught her the sword. On the night the Uchiha clan was killed, her team was sent to investigate, and she found the sole survivor, Sasuke.', anime('shippuden', 355, 'Yūgao_Uzuki', 'Yūgao in Kakashi\'s ANBU team.')),
      ],
    },
    'shibi-aburame': {
      intro: [
        at(137, 'Shino\'s quiet father, of the insect-bearing Aburame clan — just as stoic as his son, and cautious never to underestimate an opponent. During the invasion he saved Shino from the poison of Kankurō\'s puppet.', read(137, 'The village fights back.')),
        animeOnly('In the anime he became the guardian of Torune, an orphaned boy of the clan, who grew up with Shino like a brother. When Danzō came to recruit Shino for Root, Shibi tried to refuse him; Torune volunteered in Shino\'s place.', anime('shippuden', 317, 'Shibi_Aburame', 'Danzō comes for Shino.')),
      ],
    },
    'torune-aburame': {
      intro: [
        now('A masked Aburame in Root, one of Danzō\'s two bodyguards. His body hosts poisonous insects too small to see, which kill whatever he touches, so he keeps himself covered.'),
        at(475, 'He and Fū Yamanaka fought Tobi to protect Danzō; their attacks passed straight through him, and both were warped away.', read(475, 'Fū and Torune.')),
        at(520, 'Tobi killed him. When Tobi had Kabuto show how the reanimation technique worked, Kabuto brought Torune back using Fū as the sacrifice.', read(520, 'How it works.')),
        animeOnly('In the anime, orphaned young, he was raised by Shino\'s family and grew close to Shino. When Danzō came to recruit Shino for Root, Torune volunteered in his place, and was partnered with Fū.', anime('shippuden', 317, 'Torune_Aburame', 'Torune joins Root.')),
      ],
    },
    'fu-yamanaka': {
      intro: [
        now('A member of Root, Danzō\'s private force, and one of his two bodyguards. Trained since childhood to be a tool, he shows no feeling beyond loyalty to Danzō.'),
        at(471, 'A Yamanaka, he can move into another person\'s body. He took over Ao of Kirigakure to get at his Byakugan, and when its safeguards stopped him from taking it, he tried to cut off Ao\'s head instead — calling the loss of an eye a small price for Danzō\'s orders.', read(469, 'Ao trapped.'), read(471, 'The guarded eye.')),
        at(473, 'He was forced out when the Mizukage noticed.', read(473, 'Captures and rescues.')),
        at(475, 'He and Torune Aburame fought Tobi to protect Danzō; their attacks passed straight through him, and both were warped away.', read(475, 'Fū and Torune.')),
        at(520, 'Tobi gave him to Kabuto, who used his body as the sacrifice to reanimate Torune.', read(520, 'How it works.')),
        animeOnly('In the anime he was recruited into Root as a child, to Inoichi\'s dismay, and became Torune\'s partner and friend.', anime('shippuden', 317, 'Fū_Yamanaka', 'Fū and Torune.')),
      ],
    },
    'sakumo-hatake': {
      intro: [
        now('Kakashi\'s father.'),
        at(425, 'Once known as Konoha\'s White Fang, he chose to save his comrades over finishing a mission, was shamed for it by the very people he saved, and took his own life — which taught the young Kakashi to put rules first.', read(240, 'Rules and a father.')),
        at(425, 'He was feared far beyond Konoha: he had killed Sasori\'s parents, and Chiyo hated him for it.', wiki(253, 'Sakumo_Hatake', 'Chiyo and the White Fang.')),
        at(449, 'When Kakashi died fighting Pain, his father was waiting for him and asked to hear about his life. His wife had died when Kakashi was very young. Kakashi told him he understood his choice, and Sakumo could move on.', read(425, 'Kakashi\'s father.'), read(449, 'Sakumo moves on.'), wiki(449, 'Sakumo_Hatake', 'Kakashi\'s mother.')),
        at(672, 'When Kakashi passed the Academy entrance exam, Sakumo met Might Duy and his son Guy, and warned his son not to underestimate the boy who trained so hard.', wiki(672, 'Sakumo_Hatake', 'Sakumo meets Guy.')),
      ],
    },
    'dan-kato': {
      intro: [
        at(160, 'A Konoha shinobi who, like Tsunade\'s brother Nawaki, dreamed of becoming Hokage to protect the people he loved. He had lost his younger sister, and with Tsunade argued for a medical ninja in every squad. She gave him the First Hokage\'s necklace, and he too died in the war — bleeding out while she could not save him.', read(160, 'Dan.')),
        at(160, 'He was the uncle of Shizune, whom Tsunade later took as her apprentice.', wiki(160, 'Shizune', 'Dan is Shizune\'s uncle.')),
        at(168, 'His death left Tsunade afraid of blood, and turned her away from the village until Naruto won her necklace.', read(168, 'The necklace.')),
        at(537, 'Reanimated in the Fourth War, he was on the battlefield beside Kakuzu and Asuma, held inside a barrier by the Allied Forces.', read(530, 'Kakuzu returns.'), read(537, 'The Raikage goes himself.')),
        at(591, 'He took back control of himself and asked Chōza to release him; with his spirit technique, which had killed countless enemies in the Second World War, he took hold of his own departing soul and reached Tsunade, saving her from Madara.', read(591, 'Dan returns to Tsunade.'), wiki(591, 'Dan_Katō', 'Dan\'s Spirit Transformation.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
