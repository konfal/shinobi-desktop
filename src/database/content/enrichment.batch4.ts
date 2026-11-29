import type { Enrichment } from '../enrich.ts';
import type { Character } from '../types.ts';

import { arc, at, now, title, wiki } from './enrichmentKit.ts';

/**
 * Batch 4 — full biographies for the wider main cast: Gaara, Hinata, Minato,
 * Obito, Madara, Nagato, Hiruzen, Shikamaru and Neji. (Itachi is curated, so
 * his longer biography lives in `characters.ts`.)
 *
 * Same rules as batch 3: our own words, every gated paragraph cites the
 * chapter that shows it, and gates lean late — a fact revealed long after the
 * event (Obito behind the mask, Madara's survival) is gated at the reveal.
 */

type Section = Character['sections'][number];
const sec = (key: string, titleText: string, kanji: string, ...paragraphs: Section['paragraphs']): Section => ({ key, title: titleText, kanji, paragraphs });

const GA = 'Gaara';
const HI = 'Hinata_Hyūga';
const MI = 'Minato_Namikaze';
const OB = 'Obito_Uchiha';
const MA = 'Madara_Uchiha';
const NA = 'Nagato';
const HZ = 'Hiruzen_Sarutobi';
const SH = 'Shikamaru_Nara';
const NE = 'Neji_Hyūga';

export const batch4: Enrichment = {
  characters: {
    /* ------------------------------------------------------------------ */
    gaara: {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(131, 'The youngest child of the Fourth Kazekage, Gaara had the One-Tailed Shukaku sealed into him before he was born, so that Sunagakure would have a weapon. His mother died giving birth to him.', wiki(97, GA, 'Made Suna\'s weapon.'), title(131)),
          at(131, 'The village feared him. Only his uncle Yashamaru looked after him, until Yashamaru tried to kill him on the Kazekage\'s orders and told him he had never been loved. Gaara carved the character for "love" into his own forehead and decided to live for himself alone.', wiki(130, GA, 'Yashamaru.'), wiki(131, GA, 'Yashamaru\'s attack.')),
          at(547, 'Years later his father admitted that Yashamaru had lied on his orders. His mother had loved him, and the sand that always shielded him carried her will.', wiki(547, GA, 'The truth from Rasa.')),
        ),
        sec('part-1', 'Part I', '第一部',
          at(58, 'He came to the Chūnin Exams with his siblings, Temari and Kankurō, and cleared the Forest of Death in record time without a scratch.', wiki(57, GA, 'Record time.'), wiki(58, GA, 'Unscathed.')),
          at(115, 'In the preliminaries he crushed Rock Lee, shattering his arm and leg. In the finals he faced Sasuke, and the invasion of Konoha began mid-match.', title(111), arc(115, 'Chūnin Exams')),
          at(138, 'During the invasion he took on Shukaku\'s full form and was stopped by Naruto, who understood his loneliness from the inside. Beaten, Gaara began to change.', arc(138, 'Konoha Crush')),
          at(238, 'Months later Suna came to Konoha\'s aid, and Gaara saved Rock Lee from Kimimaro during the mission to bring Sasuke back.', title(215), arc(238, 'Sasuke Recovery Mission')),
        ),
        sec('part-2', 'Part II', '第二部',
          at(281, 'He became the Fifth Kazekage. Akatsuki\'s Deidara captured him and the organisation tore Shukaku out of him, which killed him. The elder Chiyo gave her own life to bring him back.', title(278), title(280), arc(281, 'Kazekage Rescue Mission')),
          at(483, 'At the Five Kage Summit he urged the other Kage to stand together, and he begged Sasuke to step back from hatred.', arc(483, 'Five Kage Summit')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(516, 'He commanded the Allied Shinobi Forces\' Fourth Division, and on the eve of battle gave the speech that united soldiers from five rival nations.', wiki(515, GA, 'Commanding in the war.'), title(516)),
          at(559, 'He fought his own revived father, who came to acknowledge him as Kazekage and as a son.', wiki(548, GA, 'Rasa approves of him.'), arc(559, 'Fourth Shinobi World War: Confrontation')),
        ),
        sec('personality', 'Personality', '性格',
          now('Cold and silent as a genin, he killed without hesitation and trusted no one.'),
          at(97, 'He believed he existed only to kill, and that he could prove he was alive only by killing.', wiki(97, GA, 'His purpose.')),
          at(475, 'Naruto taught him what a friend is. He came to call Naruto one, and to live for protecting others instead.', wiki(475, GA, 'Friendship with Naruto.')),
        ),
        sec('abilities', 'Abilities', '能力',
          now('He controls sand, which he carries in a gourd on his back. It rises to shield him automatically, even when he does not ask it to.'),
          at(83, 'If the shield is broken, a thin armour of sand still covers his body, though it costs him a lot of chakra.', wiki(83, GA, 'Armour of Sand.')),
          at(57, 'Regarded as a prodigy, he was known in other countries as a genin for completing B-rank missions.', wiki(39, GA, 'B-rank missions.'), wiki(57, GA, 'A prodigy.')),
          at(546, 'His control over sand stayed with him even after Shukaku was taken from him.', wiki(546, GA, 'Sand after Shukaku.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    hinata: {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(102, 'The elder daughter of Hiashi, head of the Hyūga main family. When she was small, an envoy from Kumogakure tried to kidnap her for her Byakugan, and the fallout cost Neji\'s father his life.', wiki(102, HI, 'The kidnapping attempt.')),
          at(78, 'Her father judged her too gentle to lead the clan, gave up on her and left her in the care of Kurenai Yūhi.', wiki(78, HI, 'Disinherited.')),
          at(76, 'From childhood she admired Naruto for refusing to give up however often he failed.', wiki(76, HI, 'Admiring Naruto.')),
        ),
        sec('part-1', 'Part I', '第一部',
          now('She was placed in Team 8 with Kiba Inuzuka and Shino Aburame, under Kurenai.'),
          at(81, 'In the Chūnin Exam preliminaries she drew her cousin Neji, who told her she was born a failure. Cheered on by Naruto, she refused to give up and fought until she collapsed.', wiki(80, HI, 'Against Neji.')),
          at(238, 'By the end of Part I her clan had regained its faith in her.', wiki(238, HI, 'Faith restored.')),
        ),
        sec('part-2', 'Part II', '第二部',
          at(437, 'When Pain pinned Naruto down, she stepped in alone, knowing she could not win, and told Naruto she loved him. Pain struck her down, and seeing it drove Naruto to lose control of the fox.', title(437), wiki(437, HI, 'Facing Pain.')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(615, 'In the war she fought beside Naruto. When Neji died shielding them both, she pulled Naruto back from despair by reminding him of his own refusal to give up.', wiki(614, HI, 'Neji\'s death.'), wiki(615, HI, 'Steadying Naruto.')),
          at(700, 'She married Naruto; their children are Boruto and Himawari.', title(700)),
        ),
        sec('personality', 'Personality', '性格',
          now('Shy, polite and soft-spoken, she has always thought of others before herself.'),
          at(80, 'She adopted Naruto\'s way of the ninja as her own: never go back on her word.', wiki(80, HI, 'Her nindō.')),
          at(98, 'She admires Naruto precisely because he is not perfect. Watching him keep going gives her courage.', wiki(98, HI, 'What she sees in Naruto.')),
        ),
        sec('abilities', 'Abilities', '能力',
          now('A Hyūga, she has the Byakugan and is trained in her clan\'s Gentle Fist, which strikes the chakra points inside an opponent\'s body.'),
          at(196, 'Her Byakugan sees almost all the way around her, with only a small blind spot.', wiki(196, HI, 'Byakugan range.')),
          at(633, 'By Part II she had developed her own Gentle Step Twin Lion Fists, and in the war she mastered the Eight Trigrams Sixty-Four Palms.', wiki(614, HI, 'Twin Lion Fists.'), wiki(633, HI, 'Sixty-Four Palms.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    minato: {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(498, 'He entered the Academy dreaming of becoming Hokage so the village would respect him. There he met Kushina Uzumaki, whose red hair he admired, and later he rescued her alone when Kumogakure kidnapped her.', wiki(498, MI, 'Minato and Kushina.')),
          at(503, 'A once-in-a-generation prodigy, he trained under Jiraiya, who came to believe he was the child of the prophecy.', wiki(367, MI, 'A prodigy.'), wiki(503, MI, 'The prophecy.')),
        ),
        sec('third-war', 'Third Shinobi World War', '第三次忍界大戦',
          at(244, 'He led Team Minato, with Kakashi, Obito and Rin, and his speed made him feared as Konoha\'s Yellow Flash. He arrived too late to save Obito, but rescued Kakashi and Rin.', arc(244, 'Kakashi Gaiden')),
          at(450, 'For his deeds in the war he was chosen as the Fourth Hokage over Orochimaru.', wiki(450, MI, 'Chosen as Hokage.')),
        ),
        sec('hokage', 'Fourth Hokage', '四代目火影',
          at(504, 'On the night his son Naruto was born, a masked man tore the Nine-Tails out of Kushina and set it on the village. Minato drove him off. Then, with the Dead Demon Consuming Seal, he sealed half the fox into his newborn son and half into himself, at the cost of his life.', title(500), title(503), title(504)),
          at(440, 'He left some of his own chakra inside the seal, to appear if it ever began to break. Years later it did, and he restored it and met his grown son for the first time.', title(440)),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(639, 'Revived by Orochimaru along with the other Hokage, he joined the war and fought beside Naruto and Kakashi against the Ten-Tails and Obito.', title(593), arc(639, 'Fourth Shinobi World War: Climax')),
        ),
        sec('personality', 'Personality', '性格',
          at(370, 'Though he looked like Naruto, Jiraiya and Tsunade remembered him as Naruto\'s opposite: calm, clever and composed.', wiki(370, MI, 'Compared with Naruto.')),
          at(644, 'He held no grudge against Obito, despite everything Obito had done. If anything, he blamed himself for failing Obito, the village and his own son.', wiki(642, MI, 'No grudge.'), wiki(644, MI, 'Self-blame.')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(244, 'His signature Flying Thunder God Technique let him jump instantly to anywhere marked with his seal, usually three-pronged kunai he scattered across a battlefield.', arc(244, 'Kakashi Gaiden')),
          at(631, 'The Second Hokage, who invented the technique, admitted that Minato used it better than he did.', wiki(631, MI, 'Praised by Tobirama.')),
          at(239, 'He invented the Rasengan, spending three years developing it.', wiki(151, MI, 'Creating the Rasengan.')),
          at(620, 'He was a skilled sensor, able to track chakra from great distances.', wiki(620, MI, 'Sensing.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    'obito-uchiha': {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(244, 'A cheerful, chronically late member of Team Minato, he dreamed of becoming Hokage, bickered constantly with Kakashi and quietly loved their teammate Rin.', arc(244, 'Kakashi Gaiden')),
          at(244, 'On the Kannabi Bridge mission his Sharingan awakened. Crushed under a boulder, he gave Kakashi his left eye and asked him to protect Rin.', arc(244, 'Kakashi Gaiden')),
        ),
        sec('masked-man', 'Behind the mask', '仮面の男',
          at(606, 'He survived. An aged Madara had him pulled from the rubble and rebuilt his crushed side with Hashirama\'s cells. When Obito escaped to save Rin, he arrived just as Kakashi\'s Chidori killed her. That moment broke him, and he gave himself to Madara\'s plan.', title(599), wiki(603, OB, 'Rescued by Madara.'), wiki(606, OB, 'Rin\'s death.')),
          at(675, 'Much later it came out that Madara had arranged Rin\'s fate himself, to corrupt Obito.', wiki(675, OB, 'Madara\'s manipulation.')),
          at(607, 'Calling himself Madara and hiding behind a mask, he worked from the shadows. He steered Nagato\'s Akatsuki towards hunting tailed beasts and took control of the Fourth Mizukage.', wiki(507, OB, 'The Fourth Mizukage.'), wiki(607, OB, 'Using Madara\'s name.')),
          at(599, 'He was the masked man who tore the Nine-Tails out of Kushina on the night Naruto was born, and who helped Itachi wipe out the Uchiha.', title(503), title(599)),
          at(599, 'As "Tobi" he joined Akatsuki openly as Deidara\'s partner, revealed himself to Sasuke after Itachi\'s death, and later declared the Fourth Shinobi World War.', title(599)),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(639, 'Kakashi learned who he was and fought him in Obito\'s own dimension.', title(599), arc(639, 'Fourth Shinobi World War: Climax')),
          at(677, 'He made himself the Ten-Tails\' jinchūriki. Naruto reached him by reminding him of the boy who had wanted to be Hokage, and he turned against Madara.', arc(677, 'Birth of the Ten-Tails\' Jinchūriki')),
          at(699, 'He died shielding Naruto and Kakashi from Kaguya. His spirit then lent Kakashi his Sharingan for one last fight.', wiki(689, OB, 'Obito\'s spirit.'), arc(699, 'Kaguya Ōtsutsuki Strikes')),
        ),
        sec('personality', 'Personality', '性格',
          at(602, 'He grew up without his parents and wanted, more than anything, to be acknowledged.', wiki(602, OB, 'Wanting acknowledgement.')),
          at(629, 'Rin\'s death destroyed his idealism. He decided the real world was hell and set out to replace it with a dream.', wiki(629, OB, 'After Rin.')),
          at(653, 'At heart he never changed as much as he believed. In Naruto he saw the boy he had once been.', wiki(611, OB, 'Seeing himself in Naruto.'), wiki(653, OB, 'Unchanged at heart.')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(605, 'As a genin he was average at best. Under Madara he became a formidable late bloomer.', wiki(605, OB, 'As a genin.'), wiki(502, OB, 'Under Madara.')),
          at(639, 'His Mangekyō Sharingan\'s Kamui let him phase through attacks by shifting parts of himself into another dimension.', arc(639, 'Fourth Shinobi World War: Climax')),
          at(599, 'The White Zetsu matter grafted onto his body greatly boosted his chakra.', wiki(564, OB, 'White Zetsu body.'), title(599)),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    'madara-uchiha': {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(624, 'As a boy he befriended Hashirama on a riverbank. Together they dreamed of a place where children would not have to fight, until each learned the other was heir to an enemy clan, the Uchiha and the Senju.', wiki(623, MA, 'Meeting Hashirama.'), wiki(624, MA, 'Learning each other\'s clans.')),
          at(625, 'His last brother, Izuna, was killed by Hashirama\'s brother Tobirama. Madara took Izuna\'s eyes and gained the Eternal Mangekyō, but he still never beat Hashirama.', wiki(386, MA, 'Never beating Hashirama.'), wiki(625, MA, 'Izuna\'s death.')),
        ),
        sec('konoha', 'Konoha and the Valley of the End', '木ノ葉と終末の谷',
          at(626, 'He finally accepted peace and founded Konoha with Hashirama. Passed over as Hokage and distrusted by his own clan, he read the Uchiha\'s ancient stone tablet, decided the village was a failure, and left.', wiki(625, MA, 'Hashirama elected.'), wiki(626, MA, 'Leaving Konoha.')),
          at(626, 'He returned with the Nine-Tails under his control to challenge Hashirama. Their battle carved out the Valley of the End, and Hashirama killed him.', title(626), wiki(399, MA, 'The Valley of the End.')),
          at(606, 'But he had taken Hashirama\'s cells beforehand. He awoke the Rinnegan near death and survived in hiding, working on the Eye of the Moon Plan. He secretly gave his Rinnegan to the young Nagato, to revive him one day, and rescued Obito to act for him.', wiki(602, MA, 'Nagato and the Rinnegan.'), wiki(606, MA, 'His survival.')),
          at(675, 'He also arranged Rin\'s death to break Obito\'s spirit.', wiki(675, MA, 'Corrupting Obito.')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(639, 'Brought back by Kabuto, he single-handedly defeated the five Kage.', wiki(601, MA, 'Against the five Kage.'), arc(639, 'Fourth Shinobi World War: Climax')),
          at(677, 'Restored to true life, he made himself the Ten-Tails\' jinchūriki and cast the Infinite Tsukuyomi over the world.', arc(677, 'Birth of the Ten-Tails\' Jinchūriki')),
          at(699, 'At the moment of victory, Black Zetsu betrayed him: it had used him all along to bring back Kaguya. Dying, Madara made his peace with Hashirama.', arc(699, 'Kaguya Ōtsutsuki Strikes')),
        ),
        sec('personality', 'Personality', '性格',
          at(661, 'As a young man he lived to protect his last brother, Izuna. While Izuna lived he was reasonable, even kind.', wiki(623, MA, 'Protecting Izuna.'), wiki(661, MA, 'Reasonable while Izuna lived.')),
          at(625, 'Izuna\'s death made him bitter, above all towards Hashirama, who still had a brother.', wiki(625, MA, 'Bitterness.')),
          at(667, 'He loves battle for its own sake and is insulted by any opponent who holds back.', wiki(659, MA, 'Love of battle.'), wiki(667, MA, 'Full power.')),
          at(646, 'In old age he decided that humanity could never change, and that only a dream could bring peace.', wiki(646, MA, 'Pessimism.')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(623, 'A child prodigy, he killed grown Senju warriors before he had even awakened his Sharingan.', wiki(623, MA, 'A prodigy.')),
          at(626, 'He was the only one who could push Hashirama to his limits.', wiki(399, MA, 'Rival to Hashirama.'), wiki(626, MA, 'Rival to Hashirama.')),
          at(661, 'Revived, he took on an army, all five Kage and all nine tailed beasts alone.', wiki(601, MA, 'Feats.'), wiki(661, MA, 'The tailed beasts.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    nagato: {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(447, 'Konoha shinobi killed his parents during the Second Shinobi World War. Orphaned, he fell in with Yahiko and Konan.', wiki(436, NA, 'His parents.'), wiki(445, NA, 'Orphaned.')),
          at(375, 'Jiraiya trained the three of them for three years. With his Rinnegan, Nagato mastered everything he was taught.', wiki(375, NA, 'Training.')),
          at(606, 'The Rinnegan was not his own. Madara had secretly implanted it in him when he was very young.', wiki(606, NA, 'Madara\'s eyes.')),
        ),
        sec('akatsuki', 'Akatsuki and Pain', '暁とペイン',
          at(447, 'Their group, Akatsuki, preached an end to war and grew popular, until Hanzō of Amegakure set a trap. Yahiko died on Nagato\'s own kunai, and Nagato\'s legs were crippled. In his grief he became Pain, using Yahiko\'s body as his main Path.', wiki(446, NA, 'Akatsuki\'s rise.'), wiki(447, NA, 'Yahiko\'s death.')),
          at(607, 'A masked man calling himself Madara offered to help, and steered Akatsuki towards capturing the tailed beasts.', wiki(607, NA, 'Obito\'s approach.')),
          at(372, 'As Pain he took over Amegakure and ruled it as its god.', wiki(369, NA, 'Ruling Amegakure.')),
        ),
        sec('part-2', 'Part II', '第二部',
          at(383, 'He killed his former teacher, Jiraiya, in Amegakure.', title(383)),
          at(453, 'He attacked Konoha to capture Naruto and levelled it. Naruto beat his Paths, found his real body and listened to his story. Moved, Nagato used the Outer Path to bring back everyone killed in the attack, and died.', title(449), arc(453, 'Pain\'s Assault')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(559, 'Revived by Kabuto in the war, he fought Naruto and Killer B until Itachi, freed from Kabuto\'s control, sealed him.', arc(559, 'Fourth Shinobi World War: Confrontation')),
        ),
        sec('personality', 'Personality', '性格',
          at(440, 'As a child he hated killing and was horrified by his own first acts of violence.', wiki(440, NA, 'Hating violence.')),
          at(453, 'Even as Pain, he stayed courteous and respectful. He came to believe that only shared pain could teach the world peace.', wiki(363, NA, 'Courtesy.'), arc(453, 'Pain\'s Assault')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(453, 'His Rinnegan gave him every one of the Six Paths Techniques. Through chakra receivers he controlled six bodies at once, the Six Paths of Pain, which shared everything they saw.', wiki(425, NA, 'The Rinnegan.'), arc(453, 'Pain\'s Assault')),
          at(428, 'With Uzumaki blood, his chakra was vast and resilient.', wiki(428, NA, 'Uzumaki chakra.')),
          at(441, 'He could shift his chakra constantly, making him almost impossible for sensors to find.', wiki(441, NA, 'Hidden chakra.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    'hiruzen-sarutobi': {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(119, 'The son of Sasuke Sarutobi, of one of Konoha\'s founding clans, he studied under the First and Second Hokage.', wiki(119, HZ, 'His family.')),
          at(126, 'His talent outgrew his teacher, the Second Hokage, who chose him as successor while he was still young.', wiki(126, HZ, 'Successor.')),
          at(139, 'He trained Jiraiya, Orochimaru and Tsunade, and hoped Orochimaru would follow him as Hokage.', wiki(139, HZ, 'Team Hiruzen.'), wiki(121, HZ, 'Hopes for Orochimaru.')),
          at(122, 'When he caught Orochimaru experimenting on people, he could not bring himself to kill his student, and let him escape.', wiki(122, HZ, 'Orochimaru\'s crimes.')),
        ),
        sec('hokage', 'As Hokage', '火影として',
          at(504, 'He handed the title to Minato, took it back after Minato died sealing the Nine-Tails, and gave Naruto his mother\'s surname to hide him from his father\'s enemies.', wiki(116, HZ, 'Choosing Minato.'), wiki(440, HZ, 'Naruto\'s surname.'), title(504)),
          at(590, 'He wanted to negotiate with the Uchiha to the end, but Danzō pushed the order through. Afterwards he kept his promise to Itachi to protect Sasuke.', wiki(590, HZ, 'The Uchiha.'), title(590)),
          at(138, 'During the invasion he fought Orochimaru inside a barrier, faced his own revived teachers, and gave his life to seal away Orochimaru\'s arms.', title(120), arc(138, 'Konoha Crush')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(639, 'Revived with the other Hokage, he fought in the war. Looking back, he judged himself a flawed teacher.', wiki(627, HZ, 'Reflection.'), arc(639, 'Fourth Shinobi World War: Climax')),
        ),
        sec('personality', 'Personality', '性格',
          now('Warm, patient and endlessly forgiving: a grandfather to the whole village.'),
          at(483, 'He loved all of Konoha, and held his students especially dear as its future.', wiki(483, HZ, 'His students.')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(120, 'He was called the Professor for mastering every type of ninjutsu, and his monkey summon, Enma, turns into a staff as hard as diamond.', wiki(120, HZ, 'The Professor.')),
          at(117, 'Even in old age his chakra could crack stone, and with Shuriken Shadow Clones he could fill the air with blades.', wiki(117, HZ, 'Chakra and shuriken.')),
          at(662, 'He was one of the few who could use all five basic natures.', wiki(662, HZ, 'Five natures.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    'shikamaru-nara': {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(190, 'The only child of Shikaku and Yoshino Nara. He befriended Chōji Akimichi when the other children left Chōji out.', wiki(190, SH, 'Befriending Chōji.')),
          at(107, 'At the Academy he could not be bothered to answer test questions.', wiki(107, SH, 'At the Academy.')),
        ),
        sec('part-1', 'Part I', '第一部',
          now('He joined Team 10 with Ino and Chōji, under Asuma Sarutobi.'),
          at(172, 'In the Chūnin Exams he caught Kin with his shadow, and in the finals out-thought Temari before forfeiting, too tired to go on. He was the only one of his year promoted to chūnin.', arc(115, 'Chūnin Exams'), wiki(172, SH, 'Promoted.')),
          at(238, 'He led the team sent to bring Sasuke back. Every member was badly hurt, and Shikamaru vowed to become a better leader.', arc(238, 'Sasuke Recovery Mission')),
        ),
        sec('part-2', 'Part II', '第二部',
          at(342, 'When Akatsuki\'s Hidan and Kakuzu killed Asuma, Shikamaru planned the revenge mission himself and buried Hidan alive.', arc(342, 'Akatsuki Suppression Mission')),
          at(459, 'Asuma\'s death made him grow up fast. He took on responsibility for the next generation.', wiki(459, SH, 'Growing up.')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(639, 'In the war he served as a deputy commander and then as chief strategist for the whole army, after his father died at headquarters.', wiki(515, SH, 'Deputy commander.'), wiki(616, SH, 'Chief strategist.'), arc(639, 'Fourth Shinobi World War: Climax')),
          at(700, 'He married Temari, and became the Seventh Hokage\'s right hand.', title(700)),
        ),
        sec('personality', 'Personality', '性格',
          at(119, 'He wants an unremarkable life, free of anything too good or too bad, and calls nearly everything "troublesome".', wiki(117, SH, '"Troublesome".'), wiki(119, SH, 'An unremarkable life.')),
          at(190, 'He calls himself a coward, but he is fiercely loyal and keeps stepping up for his friends.', wiki(118, SH, 'Self-described coward.'), wiki(190, SH, 'Loyalty.')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(109, 'Despite his grades he is a genius: by fifteen he was considered the most intelligent person in Konoha.', wiki(107, SH, 'Asuma\'s test.'), wiki(109, SH, 'His intelligence.')),
          at(115, 'His clan\'s Shadow Imitation Technique binds an opponent to his shadow and forces them to copy his movements.', arc(115, 'Chūnin Exams')),
          at(537, 'His plans layer misdirection on misdirection, giving up small wins to set up the one that matters.', wiki(537, SH, 'Strategy.')),
        ),
      ],
    },

    /* ------------------------------------------------------------------ */
    neji: {
      sections: [
        sec('early-life', 'Early life', '幼少期',
          at(102, 'The son of Hizashi, twin brother of the clan head, Neji was born into the Hyūga branch house and branded with its cursed seal. When Kumogakure demanded the clan head\'s body after its failed kidnapping, his father died in his place.', wiki(102, NE, 'His father and the seal.')),
        ),
        sec('part-1', 'Part I', '第一部',
          now('He joined Team Guy with Rock Lee and Tenten.'),
          at(81, 'In the Chūnin Exam preliminaries he nearly killed his cousin Hinata.', wiki(80, HI, 'Against Neji.')),
          at(105, 'In the finals Naruto beat him. Hiashi then told him that his father had chosen to die for his brother, and Neji began to let go of his hatred.', title(103), title(105)),
          at(238, 'He joined the team sent to retrieve Sasuke and nearly died defeating Kidōmaru, who had found the blind spot in his Byakugan.', wiki(198, NE, 'The blind spot.'), arc(238, 'Sasuke Recovery Mission')),
        ),
        sec('part-2', 'Part II', '第二部',
          at(281, 'He joined the mission to rescue Gaara from Akatsuki.', arc(281, 'Kazekage Rescue Mission')),
        ),
        sec('war', 'Fourth Shinobi World War', '第四次忍界大戦',
          at(615, 'In the war he died shielding Naruto and Hinata from the Ten-Tails\' wooden spikes, telling Naruto that his life was no longer his alone.', wiki(614, NE, 'His death.'), wiki(615, HI, 'Neji\'s last words.')),
        ),
        sec('personality', 'Personality', '性格',
          at(102, 'As a small child he was kind and quick to smile.', wiki(102, NE, 'As a child.')),
          now('As a genin he was cold and certain that fate decided everything: the branch house would always serve, and failures would always fail.'),
          at(105, 'After his defeat he noticed how many birds flew free, and came to believe that destiny is what one makes of it.', wiki(105, NE, 'The birds.')),
        ),
        sec('abilities', 'Abilities', '能力',
          at(79, 'A natural genius even by Hyūga standards, he graduated top of his class.', wiki(79, NE, 'Genius.')),
          at(103, 'He taught himself the main house\'s secret techniques, such as the Rotation and the Sixty-Four Palms.', wiki(103, NE, 'Self-taught.')),
          at(263, 'His Byakugan sees the chakra points inside a body, and by Part II reached at least 800 metres.', wiki(172, NE, 'Tenketsu.'), wiki(263, NE, 'Range.')),
        ),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
