import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 26 — biography audit (Dec 2026), "Needs improvement" group: characters
 * of the opening chapters and the Land of Waves whose existing entries were
 * shorter than their sources support. Each entry replaces the earlier intro
 * and keeps every fact it had, at the same (or a later) chapter gate.
 */
export const batch26: Enrichment = {
  characters: {
    gamabunta: {
      intro: [
        now('Gamabunta is the chief toad of Mount Myōboku: a giant, pipe-smoking, sword-carrying toad, grumpy and stubborn, who takes orders from no one unless the summoner has earned his respect. Beneath the gruffness he is shrewd and experienced, and only a handful of people — Jiraiya, Minato and later Naruto — have been allowed to stand on his head.'),
        at(96, 'Naruto first summoned him by accident while training with Jiraiya, and won his respect by clinging to his back for a whole day as Gamabunta tried to throw him off.', read(96, 'The boss toad.')),
        at(136, 'Against Gaara\'s fully released Shukaku he fought at Naruto\'s side, and let Naruto transform him into a fox for the final clash.', read(136, 'Gaara wakes.')),
        at(170, 'He fought the snake Manda alongside the slug Katsuyu when the three Sannin summoned at once to settle the battle over Tsunade.', read(170, 'Snake, slug and toad.')),
        at(376, 'He had known Jiraiya since the Sannin\'s youth, and was the one who told the young Jiraiya that the Great Toad Sage wished to give him a prophecy.', wiki(376, 'Gamabunta', 'Gamabunta tells Jiraiya of the prophecy.')),
        at(434, 'Summoned with Gamaken and Gamahiro to fight Pain in Konoha, he battled the Animal Path\'s beasts until Pain\'s renewed Shinra Tensei hurled the three toads out of the village.', wiki(434, 'Gamahiro', 'The three toads after Shinra Tensei.')),
        at(503, 'Sixteen years before the story began, Minato summoned him on top of the Nine-Tails during its attack on Konoha, and Gamabunta held the fox down — grumbling that even he could not manage it for long — until Minato could teleport it out of the village.', wiki(503, 'Gamabunta', 'Gamabunta and the Nine-Tails.')),
      ],
    },
    ibara: {
      intro: [
        now('Ibara is a villager of Konoha and the mother of one of Naruto\'s Academy classmates. Like many adults in the village she saw Naruto only as the Nine-Tails, and on graduation day she was openly glad, talking with Tsubaki, that he had failed to graduate with the rest of his class.'),
      ],
    },
    'tsubaki-parent': {
      intro: [
        now('Tsubaki is a villager of Konoha and the mother of one of Naruto\'s Academy classmates. She resented Naruto for the fox sealed inside him, and on graduation day remarked with Ibara how glad she was that he had not passed — a glimpse of the coldness Naruto grew up with.'),
      ],
    },
    mizuki: {
      intro: [
        at(1, 'Mizuki is a chūnin and Academy instructor of Konoha who presented a friendly face to his pupils. After Naruto failed his graduation exam, Mizuki told him of a "secret test" — stealing the Scroll of Seals from the Hokage\'s residence — and then hunted him down to take the scroll for himself.', read(1, 'Failed exam and Mizuki\'s "secret".')),
        at(1, 'To break the boy, he revealed the secret the village had kept from Naruto all his life: the Nine-Tailed Fox was sealed inside him. When Iruka shielded Naruto, Naruto turned on Mizuki with a flood of shadow clones — the technique he had just learned from the scroll — and beat him senseless.', read(1, 'Naruto\'s shadow clones.')),
        animeOnly('The anime gives him a long backstory and a later return. Once Iruka\'s childhood friend, Mizuki came to resent him, and as a young chūnin smothered an injured comrade on a mission; Orochimaru, who saw it, gave him a prototype cursed seal. After Part I he escaped prison, drank a potion that turned him into a tiger-like beast, and was defeated again by Naruto and Iruka.', anime('naruto', 0, 'Mizuki', 'Mizuki\'s anime backstory and the Mizuki Tracking Mission.')),
      ],
    },
    ebisu: {
      intro: [
        now('Ebisu is a stern, by-the-book special jōnin of Konoha who specialises in training elite ninja, and the personal tutor of the Third Hokage\'s grandson Konohamaru. He at first despised Naruto, mocking his dream of becoming Hokage — and was promptly floored by Naruto\'s Sexy Technique.'),
        at(90, 'Kakashi asked him to train Naruto for the Chūnin Exam finals. Seeing what Naruto had done for Konohamaru changed his opinion of the boy, though his tutoring ended when Jiraiya knocked him out at the hot springs.', read(90, 'Naruto doesn\'t want Ebisu.')),
        at(426, 'By Part II he led Konohamaru, Udon and Moegi as a team. When Pain attacked Konoha he refused to say where Naruto was and shielded Konohamaru until he could fight no more, and was saved when Konohamaru struck down one of Pain\'s bodies — a moment that filled him with pride in his student.', read(426, 'Ebisu holds out.')),
        at(599, 'As a genin he had been Might Guy\'s and Genma Shiranui\'s teammate under Chōza Akimichi; in their Chūnin Exam they clashed with Team Minato in the Forest of Death, and he joined Rin\'s secret celebration of Kakashi\'s promotion to jōnin.', wiki(599, 'Ebisu', 'Ebisu\'s genin days.')),
        at(668, 'On one mission his team was cornered by a generation of the Seven Ninja Swordsmen of the Mist and saved by Guy\'s father, Might Duy.', wiki(668, 'Ebisu', 'Saved by Might Duy.')),
      ],
    },
    'konohamaru-sarutobi': {
      intro: [
        at(2, 'Konohamaru Sarutobi is the grandson of the Third Hokage. Tired of a village that called him only "the honourable grandson", he set out to beat his grandfather and take the title of Hokage himself, and latched onto Naruto — the one person who treated him as himself and was not afraid to clout him.', read(2, 'Konohamaru\'s failed ambush.')),
        at(2, 'Naruto taught him that there is no shortcut to becoming Hokage — and the Sexy Technique, which he promptly used on his tutor Ebisu. From then on Konohamaru called Naruto his rival and his "boss", copying his loud, headstrong manner and his habit of inventing perverted techniques.', read(2, 'Harem Technique against Ebisu.')),
        at(139, 'He wept at his grandfather\'s funeral after the Third Hokage died defending the village.', read(139, 'The funeral.')),
        at(245, 'When Naruto came home two and a half years later, Konohamaru greeted him with his own improved Sexy Technique, and later showed off a new variation.', read(245, 'Old friends.'), read(347, 'Konohamaru\'s technique.')),
        at(428, 'When Pain attacked Konoha he refused to flee. Caught by the Naraka Path and asked where Naruto was, he said nothing and struck it down with the Rasengan Naruto had taught him.', read(427, 'Konohamaru fights.'), read(428, 'Konohamaru\'s Rasengan.')),
        at(700, 'Fifteen years after the war, with Naruto as the Seventh Hokage, he remarks with Iruka on how alike Naruto and his son Boruto are. In the sequel series he has become a jōnin and the leader of the genin team of Boruto, Sarada Uchiha and Mitsuki.', read(700, 'The Seventh Hokage.'), sequel('Konohamaru as Team 7\'s leader.')),
      ],
    },
    gozu: {
      intro: [
        now('Gōzu is the elder of the Demon Brothers, twin chūnin of Kirigakure who deserted with Zabuza Momochi after a failed attempt on the Mizukage\'s life and became his assassins. Calm and level-headed where his brother Meizu is violent, he fights chained to Meizu by a bladed shuriken chain strung between their clawed gauntlets, which carry poison. Sent by Zabuza to kill the bridge builder Tazuna, the pair hid in a puddle on the road and ambushed Team 7.'),
        at(10, 'Wrapping Kakashi in their chain, they appeared to tear him apart — but he had only been playing dead to learn who they were after. Sasuke broke the chain and Kakashi captured both brothers.', read(10, 'Sasuke and Sakura step in.')),
        at(11, 'Under questioning it emerged that they worked for Zabuza.', wiki(11, 'Gōzu', 'The brothers\' employer.')),
      ],
    },
    meizu: {
      intro: [
        now('Meizu is the younger of the Demon Brothers, twin chūnin of Kirigakure who fled with Zabuza Momochi after failing to assassinate the Mizukage. Hot-tempered and cruel when he tortures his victims — a hooligan, by one description — he fights chained to his brother Gōzu by a shuriken chain between their poison-clawed gauntlets. The pair hid in a puddle on the road to ambush Team 7 and the bridge builder Tazuna.'),
        at(10, 'They seemed to rip Kakashi apart, but he had substituted himself to find out who their target was; Sasuke broke the chain, and Kakashi took both prisoner.', read(10, 'Sasuke and Sakura step in.')),
        at(11, 'They were working for Zabuza.', wiki(11, 'Meizu', 'The brothers\' employer.')),
      ],
    },
    'madam-shijimi': {
      intro: [
        now('Madam Shijimi is the wife of the Fire Daimyō — vain, extravagant and generous — and the owner of the cat Tora, whom she loves so smotheringly that the cat keeps running away. Catching Tora is one of the first missions Team 7 is given as genin, and when they brought the cat back she squeezed it to her once more.'),
        animeOnly('In the anime Tora escapes again in Part II, and Madam Shijimi hires Konohamaru\'s Team Ebisu to catch her.', anime('shippuden', 0, 'Madam_Shijimi', 'Tora runs away again.')),
      ],
    },
    tora: {
      intro: [
        now('Tora is the cat of Madam Shijimi, the Fire Daimyō\'s wife. Smothered by her owner\'s affection, she runs away so often that catching her has become a standard mission for new genin. Team 7 tracked her down early in their career — Naruto and Sasuke grabbed her — and returned her, to her evident misery.'),
        animeOnly('In the anime Konohamaru\'s Team Ebisu has to catch her seven times, each harder than the last as Tora gets better at hiding.', anime('shippuden', 0, 'Tora', 'Team Ebisu\'s missions.')),
      ],
    },
    inari: {
      intro: [
        now('Inari is a sullen boy of the Land of Waves who lives with his mother Tsunami and his grandfather, the bridge builder Tazuna. He never knew his real father, and keeps to his room staring at an old photograph, scoffing at Team 7\'s efforts.'),
        at(20, 'His bitterness came from loss. After the bully Akane threw his dog into the sea and pushed him in after it, he was saved from drowning by Kaiza, a visitor who became a father to him and a hero to the country. When Gatō took over the land, Kaiza stood up to him and was publicly executed — and Inari stopped believing anyone could stand up to Gatō.', read(20, 'Kaiza, the man Inari loved.')),
        at(23, 'Naruto\'s refusal to give up got through to him. When Gatō\'s samurai came to take his mother, Inari found his courage and stood up to them.', read(23, 'Thugs come for Tsunami.')),
        at(33, 'He then rallied the villagers to face Gatō\'s mercenaries on the bridge, ending Gatō\'s hold on the country.', read(33, 'The villagers stand up.')),
        at(451, 'Years later, as Konoha rebuilt after Pain\'s attack, Inari and Tazuna came to help, repaying what Team 7 had once done for them.', read(451, 'Help from the Land of Waves.')),
      ],
    },
    giichi: {
      intro: [
        now('Giichi is a construction worker of the Land of Waves and an old friend of the bridge builder Tazuna. Afraid of Gatō\'s reprisals, he told Tazuna he was quitting work on the bridge.'),
        at(33, 'When Inari asked him to help free the country, Giichi refused at first — but moved by the boy\'s courage, and urged on by his wife Agari, who loved Inari like a son, he overcame his fear and rallied the villagers to face Gatō\'s men.', arc(33, 'Prologue — Land of Waves')),
      ],
    },
    agari: {
      intro: [
        now('Agari is a woman of the Land of Waves, the wife of Tazuna\'s friend Giichi. Unable to have children of their own, she treats Inari almost as her son. When Inari declared his resolve to free the country from Gatō, she remarked what a fine young man he had become, and her words helped persuade her husband to rally the villagers behind him.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
