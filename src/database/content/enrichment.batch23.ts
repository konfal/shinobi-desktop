import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, editor, now, wiki } from './enrichmentKit.ts';

/**
 * Batch 23 — biography audit (Dec 2026): Amegakure (Jiraiya's infiltration and
 * Nagato's past), the bodies behind Pain's paths, the Second Hokage's ANBU and
 * Uchiha police glimpsed in Tobi's history, Taka's Kumogakure encounters, and
 * Konoha's defenders during Pain's assault. Method as in batch 19.
 */
export const batch23: Enrichment = {
  characters: {
    ryusui: {
      intro: [
        now('Ryūsui is a genin of Amegakure, proud and fiercely loyal to Pain, whom he admires for protecting the village; he resents outsiders who know nothing of his country, and his wife thinks him a bit of a cheapskate. When Jiraiya slipped into Amegakure, he captured Ryūsui and his partner Yūdachi. Ryūsui refused to talk until Jiraiya turned Yūdachi into a frog, then told him what he knew about Pain. Jiraiya tried to use him to find Pain but was discovered by Konan, and Ryūsui slipped away on her orders.'),
        at(424, 'The two genin had been delivering corpses to the tower where Pain was said to live — most recently the body that would become Pain\'s new Animal Path.', wiki(424, 'Ryūsui', 'The corpse deliveries.')),
      ],
    },
    yudachi: {
      intro: [
        now('Yūdachi is a genin of Amegakure captured with his partner Ryūsui by Jiraiya. Tickling would not make him talk, so Jiraiya turned him into a frog — which frightened Ryūsui into telling everything.'),
        at(424, 'Jiraiya sent him back to Konoha, where Ibiki could not break him; Inoichi Yamanaka had to force his way through the barriers placed in Yūdachi\'s mind, and learned that he had been delivering corpses to Konan without knowing their purpose. He was apparently killed by the Animal Path during Pain\'s assault, though he may have been among those Nagato revived.', wiki(424, 'Yūdachi', 'Inoichi reads Yūdachi\'s mind.')),
      ],
    },
    ugatsu: {
      intro: [
        now('Ugatsu was a shinobi of Amegakure who had served Hanzō loyally, and a skilled infiltrator. After Pain overthrew Hanzō, Ugatsu and two other remnants of the old regime slipped back into the village to assassinate Pain in revenge; the attempt failed, and he is presumed to have been killed.'),
      ],
    },
    'human-path-character': {
      intro: [
        now('The Human Path is the body of a Takigakure shinobi that Nagato controlled as one of the Six Paths of Pain.'),
        at(383, 'Jiraiya had met the man in life, on the eve of the Second Shinobi World War, while travelling in search of his disciple. After his death the body became a path of Pain, which took part in overthrowing Hanzō and in the fight that ended Jiraiya\'s life.', arc(383, 'Tale of Jiraiya the Gallant')),
        at(453, 'It was destroyed with the other paths when Naruto defeated Pain in Konoha.', arc(453, 'Pain\'s Assault')),
      ],
    },
    'naraka-path-character': {
      intro: [
        now('The Naraka Path is the body of a priest that Nagato controlled as one of the Six Paths of Pain.'),
        at(383, 'In life he was a calm, devout priest of a burnt-out village who urged his people to pray; Jiraiya had met him years before while searching for his disciple. As part of Pain, his body helped overthrow Hanzō and fought Jiraiya to the death.', arc(383, 'Tale of Jiraiya the Gallant')),
        at(453, 'It fell with the other paths when Naruto defeated Pain.', arc(453, 'Pain\'s Assault')),
      ],
    },
    'baku-anbu': {
      intro: [
        now('Baku was a member of Konoha\'s ANBU in the days of the Second Hokage, one of the agents ordered to keep watch over the Uchiha clan so that it could never rise against the village again. Behind his mask, his eyes were said to miss nothing.'),
      ],
    },
    'setsuna-uchiha': {
      intro: [
        now('Setsuna Uchiha was a sword-carrying, Sharingan-wielding member of the Uchiha-run Konoha Military Police in the era of the Second Hokage. Distrustful of Tobirama, he hoped to take power back from the Senju clan — the kind of resentment that the Second Hokage\'s policies fed.'),
      ],
    },
    'tora-anbu': {
      intro: [
        now('Tora was an ANBU who worked directly under the Second Hokage and was among those assigned to watch the Uchiha clan to stop it from rebelling again. He was said to have the strength and stride of a tiger: no target he pursued could escape.'),
      ],
    },
    ushi: {
      intro: [
        now('Ushi was an ANBU who served under the Second Hokage, one of the agents who kept a vigilant watch on the Uchiha clan to prevent another rebellion — a difficult, sensitive post given only to the strongest.'),
      ],
    },
    'yakumi-uchiha': {
      intro: [
        now('Yakumi Uchiha was a member of the Uchiha clan and its Konoha Military Police Force, where he assisted Fugaku Uchiha. The databook describes him as deeply attached and fiercely loyal to his clan.'),
      ],
    },
    kumadori: {
      intro: [
        now('Kumadori is a medical ninja of Konoha, Shizune\'s junior, and a member of the Analysis Team of the village\'s Intelligence Division. With Oyone he assisted Shizune in the autopsy of the Animal Path body Jiraiya had defeated, and they found that the black rods that looked like body piercings were actually receivers for chakra.'),
      ],
    },
    mitoku: {
      intro: [
        now('Mitoku is the head of the Konoha Cryptanalysis Team, taking orders directly from the Hokage — dutiful, if not fond of working late. Shown the code Jiraiya left behind, he saw at a glance that it fitted none of the known systems, and advised Shikamaru that someone who knew Jiraiya personally would be best placed to crack it. Told he might need to come back that night, Mitoku said he would be at home in bed, leaving Shiho to keep the office open.'),
      ],
    },
    oyone: {
      intro: [
        now('Oyone is a medical ninja of Konoha on the Analysis Team of the Intelligence Division. With Kumadori she assisted Shizune\'s autopsy of Pain\'s Animal Path, which revealed that the black rods in its body were receivers rather than piercings.'),
      ],
    },
    ajisai: {
      intro: [
        now('Ajisai is the name the anime gives to the young woman of Amegakure whose body became Pain\'s new Animal Path after Jiraiya defeated the old one. In the manga she is never named or seen alive.'),
        animeOnly('The anime gives her a life before death: a solemn genin of the reformed Amegakure, devoted to Pain and Konan and resentful of the great nations, who specialised in storing weapons and tools in sealing tags. Konan sent her team to the joint Chūnin Exams in Konoha and Suna with orders to keep Hanzō\'s fall a secret and to report any examinee whose chakra suggested a jinchūriki. Her team passed the written test and the race to the Demon Desert; in the survival round, trapped in collapsing ruins with Tenten, she first refused Tenten\'s offer of water as "charity" from a great nation, then agreed to a truce so the two could escape together, telling Tenten how little the great nations understood of small villages\' suffering.', anime('shippuden', 404, 'Ajisai', 'Konan\'s orders.'), anime('shippuden', 398, 'Ajisai', 'Chūnin Exam filler.')),
      ],
    },
    'kiyoi-yotsuki': {
      intro: [
        now('Kiyoi Yotsuki is a shinobi of Kumogakure\'s Yotsuki clan, loyal to his clan and village. When Taka went hunting for the Eight-Tails\' jinchūriki, they caught and interrogated him; Kiyoi would rather stay silent than betray his comrades, so Sasuke used genjutsu to force Killer B\'s whereabouts out of him.'),
      ],
    },
    j: {
      intro: [
        now('J is a jōnin of Kumogakure, partnered with the chūnin K. The two came upon Killer B fighting Taka while fully transformed into the Eight-Tails. J sent word to the Raikage, then bravely trailed Sasuke\'s team alone with his messenger lizard, until Sasuke and Jūgo discovered and overpowered him; Kumo shinobi later found him slumped against a wall of the hideout.'),
      ],
    },
    k: {
      intro: [
        now('K is a chūnin of Kumogakure who greatly respects his partner J and stays at his side whenever he can. The pair saw Killer B fight in his full Eight-Tails form — which the Raikage had forbidden — and K remarked that the Raikage would not be pleased to hear about his brother. When J went after Taka, K reported B\'s apparent capture to the Raikage, and when J stopped sending messages he returned to report that his partner had been killed or caught.'),
      ],
    },
    'mawashi-dokuraku': {
      intro: [
        now('Mawashi Dokuraku is a member of the Analysis Team in Konoha\'s Intelligence Division, nicknamed the "Demon Sergeant of the Analysis Team" for his harsh leadership. With Tonbo Tobitake and Shimon Hijiri he supported Inoichi Yamanaka\'s probe of the Amegakure genin Yūdachi\'s mind, and when Pain attacked, the team held off the Animal Path to give Inoichi time to analyse what he had learned.'),
      ],
    },
    kakoi: {
      intro: [
        now('Kakoi is the head of Konoha\'s Barrier Team, a conscientious shinobi who maintains the vast sensing barrier around the village with Water Release and his team\'s help. He was watching the Sensing Water Sphere when Pain\'s assault began, and sent out the first responders.'),
        animeOnly('In the anime, years earlier, he showed Kakashi reports that the barrier was being breached around the Uchiha district, and the Third Hokage had Kakashi set up a separate sensing barrier there.', anime('shippuden', 359, 'Kakoi', 'The Uchiha district barrier.')),
      ],
    },
    tami: {
      intro: [
        now('Tami is a young girl of Konoha. When Pain\'s assault began she was hurrying through the streets with her grandmother when the Animal Path\'s giant centipede cornered them. Sakura killed it with a single blow, healed Tami\'s scraped knee and calmed her fears by reminding her that Tsunade would protect them.'),
      ],
    },
    gazeru: {
      intro: [
        now('Gazeru is an elite ANBU kunoichi of Konoha, an observant, sword-carrying fighter who guarded the Fifth Hokage during Pain\'s assault.'),
        at(453, 'When Pain rose into the sky she suggested letting him leave so they could organise a counter-attack, then realised he was preparing a massive attack instead. She followed Tsunade into the air to stop him, and both were blown out of the sky.', arc(453, 'Pain\'s Assault')),
      ],
    },
    'shito-akimichi': {
      intro: [
        now('Shitō Akimichi is a bō-wielding jōnin of Konoha\'s Akimichi clan, able to use the Partial Multi-Size Technique. During Pain\'s assault he was part of the small group that came to Kakashi\'s aid against the Deva Path.'),
        at(423, 'They struck from four directions at once, and were all thrown back by the Deva Path\'s Shinra Tensei.', wiki(423, 'Shitō_Akimichi', 'The four-way assault.')),
        at(534, 'In the Fourth Shinobi World War he was posted to the Island Turtle to keep Naruto inside his isolation chamber, but Naruto sent him and Maruten flying back through the falls when he broke out.', wiki(534, 'Shitō_Akimichi', 'Shitō on the Island Turtle.')),
      ],
    },
    'kokage-yanagikage': {
      intro: [
        now('Kokage Yanagikage is a chūnin of Konoha whose clan specialises in hidden weapons; he can fire kunai from his mouth with more force than a thrown one, and uses Wind Release: Great Breakthrough. During Pain\'s assault he joined the group that came to Kakashi\'s aid against the Deva Path.'),
        at(423, 'Their four-way attack was swept aside by Shinra Tensei.', wiki(423, 'Kokage_Yanagikage', 'The four-way assault.')),
      ],
    },
    'saisu-kamano': {
      intro: [
        now('Saisu Kamano is a chūnin of Konoha. During Pain\'s assault he was part of the small group that came to help Kakashi against the Deva Path.'),
        at(423, 'They attacked from four directions at once and were blown back by Shinra Tensei.', wiki(423, 'Saisu_Kamano', 'The four-way assault.')),
        animeOnly('In the anime he was an Academy classmate of Itachi Uchiha, at first jealous of the prodigy, then hiding behind him and proudly calling him "Master" after Itachi protected the class from an older bully.', anime('shippuden', 0, 'Saisu_Kamano', 'Itachi Shinden episodes.')),
      ],
    },
    'tessen-togeito': {
      intro: [
        now('Tessen Togeito is a special jōnin of Konoha who fights with ninja tools, above all a launcher that fires a volley of shuriken in an instant. During Pain\'s assault he joined the group that came to Kakashi\'s aid against the Deva Path.'),
        at(423, 'Their simultaneous assault from four sides was crushed by Shinra Tensei.', wiki(423, 'Tessen_Togeito', 'The four-way assault.')),
      ],
    },
    mizunoto: {
      intro: [
        now('Mizunoto is a member of Root, Danzō\'s secret faction, and unwaveringly loyal to him. When Pain attacked Konoha, Danzō ordered Root to stay underground until the chaos died down; Mizunoto questioned it, asking what use becoming Hokage would be if the villagers were all dead. Danzō replied that most would survive and that this was the end of Tsunade\'s era, and Mizunoto obeyed.'),
        animeOnly('In the anime he is one of ten Root agents Danzō once sent, disguised as foreign ninja, to assassinate Hiruzen; they ran into Kakashi in disguise, and Mizunoto survived the failed attempt.', anime('shippuden', 351, 'Mizunoto', 'Root\'s assassination attempt.')),
      ],
    },
    'muta-aburame': {
      intro: [
        now('Muta Aburame was a special jōnin of Konoha\'s Aburame clan — solemn, calm under pressure and exact in carrying out orders. Besides the chakra-eating kikaichū, he carried a second insect, the shōkaichū, which tunnels through the ground to gather information. During Pain\'s assault he fought Konan alongside Shibi and Shino, their insects devouring the paper she had wrapped around captured shinobi.'),
        at(520, 'In the Fourth Shinobi World War he tracked Kabuto with Anko, Tokuma Hyūga and Ranka; his insects detected a mass of living things beneath Akatsuki\'s base, revealed by Tokuma as the White Zetsu army. Ordered to carry the news back, Muta jammed the enemy\'s sensors and sent his kikaichū off with a scroll of intelligence, but he was caught. Sasori used him as bait against the Surprise Attack Division, and Deidara detonated clay hidden in his insect jar, killing him.', wiki(517, 'Muta_Aburame', 'Muta jams the enemy sensors.'), editor(520, 'Muta used as bait and killed (ch. 518–520).')),
      ],
    },
    gamaden: {
      intro: [
        now('Gamaden is an elite toad of Mount Myōboku. When Fukasaku realised Konoha was under attack by Pain, he sent Gamaden to tell Shima to summon toad reinforcements to the village.'),
      ],
    },
    chibi: {
      intro: [
        now('Chibi was a stray dog that found the young Nagato starving in war-torn Amegakure after his parents were killed, and gave him the will to keep going. The two were taken in by Konan and joined Yahiko, stealing food to survive. Chibi stayed loyally by Nagato\'s side until the orphans strayed too close to the battle between Hanzō and the Sannin, where he was killed in the crossfire; the children buried and mourned him.'),
      ],
    },
    kyusuke: {
      intro: [
        now('Kyūsuke was a shinobi of Amegakure who joined Akatsuki in its early days, when Yahiko led it as a movement for peace rather than a criminal band.'),
        animeOnly('The anime fills in his story: tired of Hanzō\'s rule, he and his companions deserted and lived by raiding villages, until Yahiko, Nagato and Konan drove them off; won over by Yahiko\'s sincerity, they joined Akatsuki, and Yahiko insisted on treating them as comrades rather than subordinates. Quiet but jovial — he called Yahiko "brother" — Kyūsuke spread Akatsuki\'s name and was known as Swift Foot Kyūsuke for his speed. He could also use Lava Release.', anime('shippuden', 0, 'Kyūsuke', 'Akatsuki\'s early days (anime).')),
      ],
    },
    dango: {
      intro: [
        now('Dangō is a minister of the Land of Fire who sits closest to the Fire Daimyō among his advisers. At the emergency meeting after Pain\'s assault, he promised whatever resources would be needed to rebuild the ruined village.'),
      ],
    },
    'takajo-torikai': {
      intro: [
        now('Takajō Torikai is a special jōnin who works at the Konoha Aviary, collecting and sending the village\'s messages in the aftermath of Pain\'s assault. He was saddened to learn that Danzō Shimura had been chosen as the next Hokage.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
