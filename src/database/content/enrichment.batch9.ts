import type { Enrichment } from '../enrich.ts';

import { at, editor, now, read } from './enrichmentKit.ts';

/**
 * Batch 9 — the remaining characters who appear in more than one manga event:
 * Part I's minor opponents, Konoha's veterans and their families, the founders'
 * fathers, the other tailed beasts, the Kage's escorts, and the summons.
 *
 * Rules as batch 7: our own words, every gated sentence cites the chapter of
 * the event, and each entry opens with a line safe at the character's first
 * appearance.
 */

export const batch9: Enrichment = {
  characters: {
    /* -------------------- Land of Waves -------------------- */
    gato: {
      tagline: 'The shipping tycoon who strangled the Land of Waves.',
      intro: [
        now('A short, wealthy shipping magnate who hires thugs and rogue ninja to do his dirty work.'),
        at(20, 'He took over every trade in the Land of Waves and publicly executed Kaiza, the one man who stood up to him.', read(20, 'Gatō executes Kaiza.')),
        at(32, 'When Zabuza failed to kill Tazuna, Gatō came to finish the job himself and to cheat Zabuza of his pay. Zabuza, dying, cut his way through Gatō\'s men and killed him.', read(32, 'Gatō arrives.'), read(32, 'Zabuza kills Gatō.')),
      ],
    },

    tsunami: {
      tagline: 'Tazuna\'s daughter and Inari\'s mother.',
      intro: [
        at(16, 'Tazuna\'s daughter, who took Team 7 into her home while Kakashi recovered.', read(16, 'Kakashi collapses.')),
        at(23, 'When Gatō\'s men came to take her hostage, she offered her own life to keep them from hurting her son Inari.', read(23, 'Thugs come for Tsunami.')),
      ],
    },

    kaiza: {
      tagline: 'The man Inari looked up to as a father.',
      intro: [
        at(20, 'A fisherman who came to the Land of Waves and became a father to Inari. He was hailed as a hero after risking his life to save the island from a flood.', read(20, 'Kaiza, the man Inari loved.')),
        at(20, 'When he stood up to Gatō, Gatō had him executed in front of the village.', read(20, 'Gatō executes Kaiza.')),
      ],
    },

    gozu: {
      tagline: 'One of the Demon Brothers.',
      intro: [
        now('One of the Demon Brothers, a pair of rogue ninja from the Hidden Mist who fight chained together by a bladed gauntlet.'),
        at(10, 'They ambushed Team 7 on the road and seemed to kill Kakashi — who had only been playing dead to find out who they were after.', read(9, 'The Demon Brothers strike.'), read(10, 'Kakashi was never dead.')),
        at(11, 'They worked for Zabuza.', read(11, 'Zabuza appears.')),
      ],
    },

    meizu: {
      tagline: 'One of the Demon Brothers.',
      intro: [
        now('One of the Demon Brothers, a pair of rogue ninja from the Hidden Mist who fight chained together by a bladed gauntlet.'),
        at(10, 'They ambushed Team 7 on the road and seemed to kill Kakashi — who had only been playing dead to find out who they were after.', read(9, 'The Demon Brothers strike.'), read(10, 'Kakashi was never dead.')),
        at(11, 'They worked for Zabuza.', read(11, 'Zabuza appears.')),
      ],
    },

    /* -------------------- Chūnin Exams -------------------- */
    mizuki: {
      tagline: 'The Academy instructor who betrayed Naruto.',
      intro: [
        at(1, 'A friendly-seeming Academy instructor who tricked Naruto into stealing the Scroll of Seals for him, then told him the secret the village had kept: the Nine-Tails was sealed inside him.', read(1, 'Failed exam and Mizuki\'s "secret".'), read(1, 'Mizuki reveals the fox inside Naruto.')),
        at(1, 'Naruto beat him with a flood of shadow clones — the technique he had just learned from the scroll.', read(1, 'Iruka\'s faith and the shadow clones.')),
      ],
    },

    'yoroi-akado': {
      tagline: 'Kabuto\'s teammate, who drains chakra.',
      intro: [
        now('A masked Konoha genin on Kabuto\'s team.'),
        at(66, 'He and Kabuto\'s team were secretly Orochimaru\'s agents among the examinees.', read(66, 'Sasuke vs Yoroi.')),
        at(68, 'His hands drain chakra on contact. He drew Sasuke in the first preliminary match, and lost to a combination Sasuke had copied from Lee.', read(67, 'Yoroi drains chakra.'), read(67, 'The Lion Combo.'), read(68, 'Sasuke holds the seal back.')),
      ],
    },

    'misumi-tsurugi': {
      tagline: 'Kabuto\'s teammate, with a body like rope.',
      intro: [
        now('A Konoha genin on Kabuto\'s team.'),
        at(70, 'He can dislocate his joints to wrap round an opponent. In the preliminaries he wrapped up what he thought was Kankurō — a puppet, which then crushed him.', read(70, 'The puppet\'s neck.')),
      ],
    },

    oboro: {
      tagline: 'An Amegakure genin in the Forest of Death.',
      intro: [
        now('The leader of a three-man Amegakure team at the Chūnin Exams.'),
        at(63, 'In the Forest of Death his team hid among illusory clones to wear down Team 7, until Naruto found them out and took their scroll.', read(62, 'Untouchable clones.'), read(63, 'Naruto beats Team Oboro.')),
      ],
    },

    shigure: {
      tagline: 'An Amegakure genin who fought Gaara.',
      intro: [
        now('The leader of an Amegakure team at the Chūnin Exams, armed with umbrellas that rain needles.'),
        at(59, 'In the Forest of Death he attacked Gaara\'s team. Gaara\'s sand stopped every needle, then crushed him — while Gaara stood under one of Shigure\'s own umbrellas to keep the blood off.', read(58, 'Shigure attacks Gaara.'), read(59, 'Gaara kills Shigure.')),
      ],
    },

    /* -------------------- Konoha -------------------- */
    'aoba-yamashiro': {
      tagline: 'A sunglasses-wearing special jōnin of Konoha.',
      intro: [
        now('A special jōnin of Konoha, never without his dark glasses.'),
        at(327, 'He and Raidō arrived just in time to stop Kakuzu from killing Izumo and Kotetsu.', read(327, 'Reinforcements.')),
        at(508, 'He helped Guy hunt down Kisame and tried to read his memories, but Kisame bit his own tongue to wake and stop him.', read(506, 'An Akatsuki spy.'), read(507, 'Captured.'), read(508, 'No information.')),
      ],
    },

    'yugao-uzuki': {
      tagline: 'An ANBU kunoichi, Hayate\'s partner.',
      intro: [
        now('A kunoichi of Konoha\'s ANBU.'),
        at(137, 'During the invasion of Konoha she fought to avenge Hayate, the man she loved.', read(137, 'The village fights back.')),
      ],
    },

    'hizashi-hyuga': {
      tagline: 'Neji\'s father, of the Hyūga branch house.',
      intro: [
        at(102, 'Neji\'s father and Hiashi\'s twin brother, born minutes too late to belong to the Hyūga\'s main house. He resented that his gifted son would always be held back for the main family\'s sake.', read(102, 'Hizashi\'s resentment.')),
        at(102, 'When Kumogakure demanded Hiashi\'s death, Hizashi was sent in his place.', read(102, 'The Kumogakure incident.')),
        at(105, 'Neji believed he had been sacrificed. In fact, Hiashi revealed, Hizashi had insisted — choosing for once his own fate.', read(105, 'Hiashi\'s story.')),
      ],
    },

    nawaki: {
      tagline: 'Tsunade\'s younger brother.',
      intro: [
        at(160, 'Tsunade\'s little brother, who dreamed of becoming Hokage. She gave him the First Hokage\'s necklace; the next day he was killed in the Second Shinobi World War.', read(160, 'Nawaki.')),
        at(168, 'His death, and Dan\'s after it, is why Tsunade turned her back on the title — until Naruto.', read(163, 'What they loved.'), read(168, 'The necklace.')),
      ],
    },

    'sakumo-hatake': {
      tagline: 'Kakashi\'s father, the White Fang of Konoha.',
      intro: [
        now('Kakashi\'s father.'),
        at(425, 'Once known as Konoha\'s White Fang, he chose to save his comrades over finishing a mission, was shamed for it by the very people he saved, and took his own life — which taught the young Kakashi to put rules first.', editor(240, 'Kakashi Gaiden: the White Fang\'s story.'), read(425, 'Kakashi\'s father.')),
        at(449, 'When Kakashi died fighting Pain, his father was waiting for him. Kakashi told him he understood his choice, and Sakumo could move on.', read(425, 'Kakashi\'s father.'), read(449, 'Sakumo moves on.')),
      ],
    },

    'might-duy': {
      tagline: 'Might Guy\'s father.',
      intro: [
        at(668, 'Might Guy\'s father, a cheerful man who never rose above genin. He taught Guy his creed of loyalty and inner strength, and died opening the Eight Gates to protect Guy, Ebisu and Genma from the Seven Swordsmen of the Mist.', read(668, 'Might Duy.')),
      ],
    },

    'mikoto-uchiha': {
      tagline: 'Sasuke and Itachi\'s mother.',
      intro: [
        now('The wife of the Uchiha clan head Fugaku.'),
        at(224, 'The mother of Itachi and Sasuke. When Sasuke worried that their father only saw Itachi, she told him Fugaku talked about Sasuke all the time.', read(224, 'Mikoto\'s reassurance.')),
        at(590, 'She died with her husband on the night the clan fell.', read(590, 'The truth, shown.')),
      ],
    },

    shin: {
      tagline: 'Sai\'s "brother" in Root.',
      intro: [
        now('A boy of Root, Danzō\'s hidden force.'),
        at(518, 'He and Sai grew up together in Root\'s training and thought of each other as brothers; Sai drew for him. Reanimated to fight in the war, he was set free when he saw the picture Sai had finally finished.', read(517, 'Sai\'s brother.'), read(518, 'The finished picture.')),
      ],
    },

    'torune-aburame': {
      tagline: 'An Aburame agent of Danzō\'s Root.',
      intro: [
        now('A masked Aburame in Root, one of Danzō\'s two bodyguards.'),
        at(475, 'He and Fū Yamanaka fought Tobi to protect Danzō; their attacks passed straight through him, and both were warped away.', read(475, 'Fū and Torune.')),
      ],
    },

    kosuke: {
      tagline: 'A messenger toad of Mount Myōboku.',
      intro: [
        now('A small messenger toad of Mount Myōboku.'),
        at(421, 'When Pain attacked, he was told to go and warn Naruto — and Danzō killed him to keep Naruto away.', read(421, 'Kōsuke silenced.')),
      ],
    },

    'fire-daimyo-part-i-ii': {
      tagline: 'The feudal lord of the Land of Fire.',
      intro: [
        now('The ruling lord of the Land of Fire, whom Konoha serves.'),
        at(450, 'With Tsunade in a coma after Pain\'s attack, he had to choose a new Hokage.', read(450, 'The Sixth Hokage.')),
        at(488, 'He was about to appoint Kakashi when word came that Tsunade had woken.', read(488, 'Not yet Hokage.')),
      ],
    },

    /* -------------------- Founders' fathers -------------------- */
    'butsuma-senju': {
      tagline: 'Head of the Senju and father of Hashirama.',
      intro: [
        now('The head of the Senju clan in the warring states era.'),
        at(622, 'The father of Hashirama, Tobirama and two younger sons killed as children in battle. He struck Hashirama for asking why children were sent to die.', read(622, 'A brother lost.'), read(622, 'His father\'s anger.')),
        at(624, 'When he learned Hashirama\'s friend was an Uchiha, he ordered him to spy on Madara — and in battle he and Tajima Uchiha each went for the other\'s younger son.', read(623, 'Discovered.'), read(624, 'Protecting brothers.')),
      ],
    },

    'tajima-uchiha': {
      tagline: 'Head of the Uchiha and father of Madara.',
      intro: [
        now('The head of the Uchiha clan in the warring states era.'),
        at(624, 'Madara\'s father. In battle with the Senju he and Butsuma each went for the other\'s younger son, and their elder sons stopped them.', read(623, 'Discovered.'), read(624, 'Protecting brothers.')),
      ],
    },

    'hamura-otsutsuki': {
      tagline: 'The Sage of the Six Paths\' brother.',
      intro: [
        now('The brother of Hagoromo, the Sage of the Six Paths.'),
        at(681, 'With Hagoromo he sealed away their mother, Kaguya. When Naruto and Sasuke later faced her, she saw her two sons in them.', read(681, 'Kaguya\'s tears.'), read(690, 'Kaguya sealed.')),
      ],
    },

    /* -------------------- Kakashi Gaiden -------------------- */
    kakko: {
      tagline: 'An Iwagakure jōnin in Kakashi\'s past.',
      intro: [
        now('An Iwagakure ninja in the Third Shinobi World War.'),
        at(243, 'He captured Rin on the Kannabi Bridge mission. When Kakashi and Obito freed her, he brought the cave down on them, and Obito was crushed saving Kakashi.', read(241, 'Rin is taken.'), read(243, 'The cave-in.')),
        at(244, 'Kakashi killed him with the Chidori, seeing now through Obito\'s Sharingan.', read(244, 'The Chidori perfected.')),
      ],
    },

    taiseki: {
      tagline: 'An Iwagakure ninja in Kakashi\'s past.',
      intro: [
        now('An Iwagakure ninja in the Third Shinobi World War.'),
        at(242, 'He nearly killed Obito, and cost Kakashi his left eye; seeing Kakashi hurt for him, Obito awakened his Sharingan and killed Taiseki.', read(242, 'Kakashi comes back.'), read(242, 'Obito\'s Sharingan.')),
      ],
    },

    /* -------------------- Other villages -------------------- */
    kurotsuchi: {
      tagline: 'Ōnoki\'s granddaughter and bodyguard.',
      intro: [
        now('A sharp-tongued kunoichi of Iwagakure and bodyguard to the Third Tsuchikage, Ōnoki, her grandfather.'),
        at(514, 'She flew with him to the turtle island to guard the jinchūriki, and fought Kabuto and Deidara there.', read(513, 'The Tsuchikage arrives.'), read(514, 'Against the Tsuchikage.')),
      ],
    },

    akatsuchi: {
      tagline: 'Ōnoki\'s good-natured bodyguard.',
      intro: [
        now('A big, cheerful shinobi of Iwagakure and bodyguard to the Third Tsuchikage, Ōnoki.'),
        at(514, 'He came with Ōnoki to the turtle island and fought Kabuto and Deidara there.', read(513, 'The Tsuchikage arrives.'), read(514, 'Against the Tsuchikage.')),
      ],
    },

    kitsuchi: {
      tagline: 'A commander of Iwagakure in the war.',
      intro: [
        now('A heavily built jōnin of Iwagakure.'),
        at(537, 'In the war he commanded troops of the Allied Forces and tried to crush the Demonic Statue with his earth techniques.', read(524, 'Restrained.'), read(537, 'The statue on the field.')),
      ],
    },

    chojuro: {
      tagline: 'The Mizukage\'s shy swordsman.',
      intro: [
        now('A timid, bespectacled young swordsman of Kirigakure and bodyguard to the Fifth Mizukage.'),
        at(536, 'In the war he guarded the Fire Daimyō\'s camp beside the Mizukage.', read(536, 'Defending the daimyō.')),
      ],
    },

    atsui: {
      tagline: 'Samui\'s hot-headed brother.',
      intro: [
        now('A hot-headed young shinobi of Kumogakure, Samui\'s brother.'),
        at(527, 'In the war he and Samui were sucked into the Gold and Silver Brothers\' gourd.', read(527, 'Sealed in the gourd.')),
        at(699, 'They were freed when the Infinite Tsukuyomi ended.', read(699, 'Everyone wakes.')),
      ],
    },

    yura: {
      tagline: 'A Sand councillor who was Sasori\'s sleeper agent.',
      intro: [
        now('A member of Sunagakure\'s council.'),
        at(247, 'He was a sleeper agent planted by Sasori years before. When Akatsuki came for Gaara, he killed the border guards and let Sasori and Deidara in.', read(247, 'The sleeper agent.')),
      ],
    },

    karura: {
      tagline: 'Gaara\'s mother.',
      intro: [
        now('The wife of the Fourth Kazekage, Rasa, and the mother of Temari, Kankurō and Gaara.'),
        at(548, 'She died giving birth to Gaara. Gaara grew up believing she had hated him; his reanimated father told him that she had loved him, and that it was her love the sand protected him with.', read(547, 'Gaara\'s birth.'), read(548, 'His mother\'s love.')),
      ],
    },

    'third-kazekage': {
      tagline: 'Suna\'s strongest Kazekage, made into a puppet.',
      intro: [
        now('A Kazekage of Sunagakure, remembered as its strongest.'),
        // The record is dated ch. 690 (imported), later than his puppet's fight (ch. 270), so this shows from the record's own reveal.
        now('He vanished decades ago. Sasori had killed him and turned his body into a puppet that still wields his Iron Sand, which Sasori set against Sakura and Chiyo.'),
      ],
    },

    /* -------------------- Tailed beasts -------------------- */
    matatabi: {
      tagline: 'The Two-Tails, a cat of blue flame.',
      intro: [
        at(313, 'A two-tailed cat wreathed in blue fire, sealed in Yugito Nii of Kumogakure. Yugito transformed into it against Hidan and Kakuzu and was captured.', read(313, 'The Two-Tails.')),
        at(572, 'In the war it gave Naruto its name, Matatabi.', read(572, 'Nine names.')),
      ],
    },

    kokuo: {
      tagline: 'The Five-Tails, a beast of steam.',
      intro: [
        now('One of the nine tailed beasts: the Five-Tails.'),
        at(572, 'A horse-like beast of steam, once sealed in Han of Iwagakure. In the war it gave Naruto its name, Kokuō.', read(572, 'Nine names.')),
        at(684, 'Naruto later used its steam to power his fight against Kaguya.', read(684, 'Steam-powered.')),
      ],
    },

    saiken: {
      tagline: 'The Six-Tails, a beast of slime.',
      intro: [
        now('One of the nine tailed beasts: the Six-Tails.'),
        at(568, 'A giant slug that breathes corrosive gas, once sealed in Utakata of Kirigakure. Revived as one of Tobi\'s puppets in the war, it caught Kakashi and Guy between its gas and its host\'s chakra arms.', read(568, 'Caught in the middle.')),
        at(572, 'It gave Naruto its name, Saiken.', read(572, 'Nine names.')),
      ],
    },

    chomei: {
      tagline: 'The Seven-Tails, a winged beast.',
      intro: [
        now('One of the nine tailed beasts: the Seven-Tails.'),
        at(572, 'A winged, insect-like beast once sealed in Fū of Takigakure. In the war Naruto knocked it out of the sky, and it gave him its name, Chōmei.', read(571, 'Five minutes.'), read(572, 'Nine names.')),
      ],
    },

    /* -------------------- Summons -------------------- */
    gerotora: {
      tagline: 'The toad who carried the key to Naruto\'s seal.',
      intro: [
        now('A toad of Mount Myōboku with a scroll on its back.'),
        at(370, 'Jiraiya kept him inside his own body: Gerotora holds the key to the seal on the Nine-Tails. Before facing Pain, Jiraiya told him to pass to Naruto if he did not come back.', read(370, 'The key.'), read(370, 'Minato\'s intent.')),
        at(489, 'He did, after Jiraiya\'s death.', read(489, 'The key to the seal.')),
      ],
    },

    gamaken: {
      tagline: 'A shield-bearing toad warrior.',
      intro: [
        now('A big, clumsy toad warrior of Mount Myōboku who carries a shield and a forked staff.'),
        at(375, 'He held off Pain\'s summoned beasts for Jiraiya while Jiraiya prepared Sage Mode.', read(375, 'Buying time.')),
      ],
    },

    gamatatsu: {
      tagline: 'Gamabunta\'s youngest son.',
      intro: [
        at(166, 'Gamakichi\'s little brother: a small, sleepy toad Naruto summoned when he was trying for something bigger.', read(166, 'Gamatatsu.')),
        at(170, 'He greeted his father in the middle of the battle of the three Sannin.', read(170, 'Snake, slug and toad.')),
      ],
    },

    aoda: {
      tagline: 'Sasuke\'s giant snake.',
      intro: [
        at(633, 'A giant snake Sasuke summons. In the war he rode it straight at the Ten-Tails\' clones while Naruto and Sakura summoned a toad and a slug — the three Sannin\'s summons, once again side by side.', read(633, 'Three summons.'), read(634, 'Three tasks.')),
      ],
    },

    garuda: {
      tagline: 'Sasuke\'s summoned hawk.',
      intro: [
        now('A giant hawk Sasuke summons to fly.'),
        at(680, 'In the last battle it carried Sasuke across the battlefield, and caught him and his friends as they fell towards lava in Kaguya\'s dimensions.', read(661, 'Sasuke stabbed.'), read(680, 'Over the lava.')),
      ],
    },

    ningame: {
      tagline: 'Might Guy\'s tortoise.',
      intro: [
        at(37, 'Might Guy\'s summoned tortoise. It stopped Lee from using a forbidden technique on Sasuke before the Chūnin Exams.', read(37, 'Ningame intervenes.'), read(38, 'Might Guy arrives.')),
      ],
    },

    /* -------------------- Epilogue -------------------- */
    'boruto-uzumaki': {
      tagline: 'Naruto and Hinata\'s son.',
      intro: [
        at(700, 'Naruto and Hinata\'s son, born after the war. A prankster who paints the Hokage Rock and ignores his Academy teacher, he resents how little he sees his father now that Naruto is Hokage.', read(700, 'Fifteen years later.'), read(700, 'The Seventh Hokage.'), read(700, 'Fathers and children.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
