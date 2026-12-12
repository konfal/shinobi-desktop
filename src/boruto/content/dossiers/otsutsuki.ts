import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * The Ōtsutsuki line: the clan, its crop and the beings grown from it.
 * Research pass 8 (8 December 2026): Narutopedia's articles on the
 * Ten-Tails, the God Tree, the Ōtsutsuki clan, Shibai, Mamushi and Urashiki,
 * read through its MediaWiki API. Footnoted chapters and episodes are carried;
 * arc-summary material is referenced `partial`.
 *
 * The Ten-Tails opens before the Divine Tree does, and the clan record is open
 * from the start, so their ungated lines never name the tree or the beast.
 */

const PARTIAL = { status: 'partial' as const };

export const otsutsukiDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'ten-tails',
    sections: [
      {
        dimension: 'background', title: 'What it is',
        text: [
          p('A young Ten-Tails, the beast that once threatened the world in the last great war. Kara keeps it sealed in a dimension of its own, and Jigen draws on its chakra.'),
          p('It is a seedling. The Ōtsutsuki plant young Ten-Tails on other worlds, where they grow into Divine Trees that drain the planet to bear a single chakra fruit (chapter 45).', at(47, 220)),
        ],
      },
      {
        dimension: 'biography', title: 'Its story so far',
        parts: [
          {
            heading: 'Isshiki’s seedling', gate: at(55, 220),
            text: [
              p('Jigen, Isshiki’s vessel, acquired it to grow a new tree on Earth. Isshiki first meant to feed himself to it through Jigen — a poor sacrifice, given his wounds, but his only one. When he learned Momoshiki had a vessel in Boruto, he planned to feed it the boy instead, for a far stronger tree (chapters 27, 40, 50).'),
              p('With Isshiki dead, Momoshiki, in control of Boruto, plans to feed it Kawaki, whose body holds most of the Karma’s data. Boruto takes his body back first.'),
            ],
          },
          {
            heading: 'Code’s keeping', gate: at(75),
            text: [p('Isshiki’s loyal follower Code inherits it and binds it, hoping to grow the tree himself. Free of his limiters, he tears its flesh apart with his Claw Marks to make Claw Grime soldiers.')],
          },
          {
            heading: 'What it became', gate: tbv(14),
            text: [p('Three years on, the Claw Grimes begin to think for themselves, and what remained of the beast becomes Jura, the first of the Shinju.')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Its nature',
        text: [reading('The Boruto Ten-Tails has no will of its own on the page — only a hunger the Ōtsutsuki farm. Its first act of will comes after it is broken apart, through the beings grown from it.', tbv(14))],
      },
      {
        dimension: 'abilities', title: 'Its power',
        text: [
          p('A vast store of chakra, enough to sustain Jigen.'),
          p('Fed a living Ōtsutsuki, it blooms into a Divine Tree and bears fruit (chapter 51).', at(55, 220)),
          p('Its flesh, marked by Code, becomes Claw Grime soldiers, which can absorb people into trees.', at(75)),
        ],
      },
      {
        dimension: 'relationships', title: 'Those bound to it',
        text: [
          p('Kara keeps it, and Jigen draws on it.'),
          p('Isshiki meant to grow it; Code inherited it.', at(75)),
          p('Jura and the other Shinju grew from it.', tbv(14)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('The thread that runs from Kara through Code to the Shinju is this one beast: every era of the story has been a fight over what to grow from it.', tbv(14))],
      },
    ],
    references: {
      chapters: [
        ch('manga', 45, 'Amado on the seedlings', { ...PARTIAL, gate: at(47, 220) }),
        ch('manga', [50, 51], 'The sacrifice', { ...PARTIAL, gate: at(55, 220) }),
        ch('manga', 75, 'The Claw Grime soldiers', { ...PARTIAL, gate: at(75) }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'The God Tree and Ōtsutsuki articles (chapters 27, 40, 45, 50, 51, 54); its fate under Code', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Narutopedia’s Ten-Tails article stops at the Momoshiki arc; its Boruto history here comes from the God Tree and clan articles and the Chronicle.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'divine-tree',
    sections: [
      {
        dimension: 'origin', title: 'Where it comes from',
        text: [
          p('The Ōtsutsuki seed worlds with young Ten-Tails. Each grows into a tree whose roots drain the planet; the chakra fruit it bears holds the planet’s energy and genetic information, and an Ōtsutsuki who eats it evolves (chapter 45).'),
          p('Earth’s tree was the one Kaguya came to tend. She ate its fruit herself.'),
        ],
      },
      {
        dimension: 'mechanics', title: 'How it grows',
        text: [
          p('The seedling must be fed a living Ōtsutsuki to bloom. The healthier and stronger the sacrifice, the better the fruit (chapter 51).', at(55, 220)),
          p('A vessel will do, but if too little of the Karma’s data has been drawn into it, the tree and its fruit come out smaller (chapter 54).', at(55, 220)),
          p('So the Ōtsutsuki travel in pairs: one is the sacrifice, revived later through a Karma, and the other tends the tree.', at(55, 220)),
        ],
      },
      {
        dimension: 'users', title: 'Who has grown one',
        text: [
          p('Kaguya and Isshiki were sent to grow Earth’s, Kaguya as the sacrifice; she betrayed him and took the fruit (chapters 46, 51).', at(55, 220)),
          p('Momoshiki grows one in another world from the Eight-Tails’ chakra he stole; it is destroyed in the fight with the Kage.', at(55, 220)),
          p('Isshiki, through Kara, meant to grow a new one on Earth.', at(55, 220)),
          from('anime-expanded', 'In the anime, Victor of Kara grows an artificial tree from a fragment of the war-era one and the First Hokage’s cells. It cannot bear fruit and only feeds on chakra nearby (episode 175).', { anime: 220 }),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [
          reading('Every Ōtsutsuki plan in the series is a plan to grow one of these, and every enemy is either a farmer or a crop.', at(55, 220)),
          p('The Shinju, grown from Isshiki’s seedling, are named for it.', G.shinju),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 45, 'Amado explains the trees', { ...PARTIAL, gate: at(47, 220) }),
        ch('manga', [46, 51], 'Kaguya, Isshiki and the sacrifice', { ...PARTIAL, gate: at(55, 220) }),
        ch('manga', 54, 'A vessel as sacrifice', { ...PARTIAL, gate: at(55, 220) }),
      ],
      other: [{ work: 'Boruto: Naruto the Movie', note: 'Momoshiki and Kinshiki harvest a tree until its world dies, then move on.' }],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'The God Tree article (chapters 45, 51, 54; episodes 173, 175)', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Its Naruto-era history (the war, the Infinite Tsukuyomi) is left to the archive.'] },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'otsutsuki-clan',
    sections: [
      {
        dimension: 'origin', title: 'Who they are',
        text: [
          p('Horned, pale beings from beyond this world, revered as gods. For thousands of years they have crossed the cosmos planting seedlings that drain each world’s life, and eating what grows, to evolve toward godhood.'),
          p('Kaguya, the ancestor of chakra on Earth, was one of them. Her sons Hagoromo and Hamura stayed: the Sage of Six Paths, from whom the shinobi descend, and the founder of a line that became the Hyūga and the clan’s branch on the Moon.'),
          p('Amado calls them parasites.', at(47, 220)),
        ],
      },
      {
        dimension: 'membership', title: 'Who belongs',
        text: [
          p('Kaguya, and through her sons the bloodlines of Earth.'),
          p('Momoshiki and Kinshiki, sent to find out what became of Kaguya.', G.momoshiki),
          from('anime-expanded', 'In the anime they come with a third, Urashiki, the only Ōtsutsuki known to have no partner for a tree.', { anime: 66 }),
          p('Isshiki, Kaguya’s partner, betrayed and left for dead.', G.isshikiReveal),
          p('Shibai, the one who became a god.', at(75)),
        ],
      },
      {
        dimension: 'abilities', title: 'What they can do',
        text: [
          p('The Byakugan is their commonest gift; some carry the Rinnegan. They fly, and can survive in space.'),
          p('Before dying, an Ōtsutsuki can brand a Karma on someone, preserving its genes in that vessel to be reborn. The Karma also grants chakra absorption.', G.momoshiki),
          p('Their powers beyond ninjutsu are called shinjutsu, after Shibai’s.', at(75)),
          p('They are immune to Eida’s Omnipotence.', G.omnipotence),
        ],
      },
      {
        dimension: 'history', title: 'Their history on Earth',
        parts: [
          {
            heading: 'Kaguya and Isshiki', gate: G.isshikiReveal,
            text: [p('A thousand years ago the two were sent to Earth, Kaguya to be the sacrifice. She took the fruit for herself and left Isshiki for dead; he shrank and hid inside a monk, Jigen (chapter 46).')],
          },
          {
            heading: 'The investigators', gate: G.momoshiki,
            text: [p('Momoshiki and Kinshiki come to find Kaguya and her chakra, and attack the Chūnin Exams to take the Nine-Tails’ chakra. Momoshiki brands Boruto with a Karma before he dies.')],
          },
          {
            heading: 'Isshiki’s plan', gate: G.isshikiEnd,
            text: [p('Through Kara, Isshiki prepares to grow a new tree, first by feeding himself to it, then Boruto. Amado and Kashin Koji betray him, Kawaki frees himself, and Isshiki dies (chapters 27–55).')],
          },
          {
            heading: 'Momoshiki’s remnant', gate: at(67),
            text: [p('Kawaki still holds most of Isshiki’s data, enough for Momoshiki to treat him as a sacrifice. When Kawaki strikes Boruto down, Momoshiki spends the last of his Karma to save the boy, tying his soul to the living at the cost of his rebirth.')],
          },
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 45, 'Amado on the clan', { ...PARTIAL, gate: at(47, 220) }),
        ch('manga', 46, 'Kaguya’s betrayal', { ...PARTIAL, gate: at(47, 220) }),
        ch('manga', [50, 51], 'Isshiki’s new plan', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('manga', 75, 'Shibai', { ...PARTIAL, gate: at(75) }),
      ],
      differences: [
        from('anime-expanded', 'In the anime the main family sends Momoshiki, Kinshiki and Urashiki together; they condemn Kaguya as a traitor, and Konoha finds four clan ruins in its investigation.', { anime: 66 }),
      ],
      other: [{ work: 'The Last: Naruto the Movie', note: 'The Moon branch and Toneri.' }],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'The Ōtsutsuki Clan article (chapters 2, 27, 40, 45, 46, 50, 51, 75; episodes 51–71)', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['The Moon branch and Toneri belong to The Last and stay out; Toneri has no record here.'] },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'shibai-otsutsuki',
    sections: [
      {
        dimension: 'background', title: 'Who he was',
        text: [
          p('An Ōtsutsuki who, over several millennia, revived himself again and again through Karma and ate fruit after fruit, until his kind called him a god and his powers miracles (chapter 75).'),
          p('He sacrificed countless worlds on the way.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'Ascension',
            text: [p('Amado believes that after enough cycles he rose to a higher plane and left his body behind on purpose. Momoshiki privately confirms it to Boruto (chapter 75).')],
          },
          {
            heading: 'His remains',
            text: [p('Amado came to hold his body and grafted his DNA into Kara’s Inners. Which powers woke was luck: Code, Eida and Daemon showed them.'), p('Kashin Koji’s woke only when he nearly died.', tbv(13))],
          },
        ],
      },
      {
        dimension: 'appearance', title: 'How he looked',
        text: [p('A slender figure with long flowing hair and tattered black robes, horns curving up like a crown, a Byakugan in his right eye and a Rinnegan opening vertically on his forehead.')],
      },
      {
        dimension: 'abilities', title: 'His powers',
        text: [
          p('Without hand signs he raised storms and called down lightning. He could see through time, travel instantly through black bands, and reflect all harm done to him (chapter 75).'),
          p('He could make whatever he desired real — the power Eida inherited as Omnipotence.', G.omnipotence),
        ],
      },
      {
        dimension: 'relationships', title: 'His legacy',
        text: [
          p('Amado studied him; Eida, Daemon and Code carry his powers.'),
          p('So does Kashin Koji, whose foresight is Shibai’s sight through time.', tbv(13)),
        ],
      },
    ],
    references: { chapters: [ch('manga', 75, 'Shibai’s story', { ...PARTIAL })] },
    provenance: [{ source: 'narutopedia-api', covers: 'Shibai’s article (chapter 75)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Everything about him is told second-hand, by Amado and Momoshiki.'] },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'mamushi',
    sections: [
      {
        dimension: 'background', title: 'What he is',
        text: [
          p('One of the Shinju, the thinking beings grown from Code’s Claw Grimes. He grew from the tree Bug became when a Grime devoured him, and he looks like Bug: short, old, gap-toothed, with a very long white beard.'),
          p('He appears in Code’s dimension at the moment what was left of the Ten-Tails vanishes.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'Among the Shinju',
            text: [
              p('He tells Jura that Boruto must have an accomplice, given how much he knows about them, and reminds him to restore Hidari quickly.'),
              p('Listening to Jura, he concludes the Shinju are not so different from humans: their emotions can be shaken, and that is a weakness.'),
            ],
          },
          {
            heading: 'The hunt for Eida',
            text: [
              p('He decides to devour Eida, whose genes would teach the Shinju most. Dividing himself, he slips into Konoha; Boruto and the secret team hunt the copies down, and he divides into hundreds, then thousands, yet still holds back from killing bystanders.'),
              p('The copies corner Kobu, whom Inojin is controlling, and blast him with flame; Boruto absorbs it. When the swarm follows Boruto to Eida, Inojin takes over one copy and through it all of them, and Daemon turns their killing intent back on them (chapters 28–33).', tbv(33)),
            ],
          },
          {
            heading: 'The bulb', gate: tbv(34),
            text: [p('His Thorn Soul Bulb rots before Boruto can use it to free Bug, and both die.')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [p('Detached and sparing with words, casually sadistic — he laughs at his own creator’s pain — and careful never to anger Jura.')],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Far stronger than Code who made him (chapters 4, 6). He flies, travels through Claw Marks, senses when he is watched, and can turn his arms into a huge plant-like maw.'),
          p('Division: he copies himself as many times as he likes with no loss of chakra or strength — but the more copies, the less each one can think, and they share one mind.', tbv(33)),
        ],
      },
      {
        dimension: 'relationships', title: 'Those around him',
        text: [
          p('Jura leads him; Bug is the man he grew from; Code made him.'),
          p('Inojin ends him; Eida was his prize.', tbv(33)),
        ],
      },
    ],
    references: {
      chapters: [
        ch('tbv', [4, 6], 'His strength', { ...PARTIAL }),
        ch('tbv', [28, 33], 'The swarm in Konoha', { ...PARTIAL, gate: tbv(33) }),
        ch('tbv', 34, 'The bulb rots', { ...PARTIAL, gate: tbv(34) }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Mamushi’s article (Two Blue Vortex 4, 6) and arc summaries', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['His record opens at Two Blue Vortex 28, though Narutopedia shows him from chapter 4; earlier appearances are written here but only become visible at 28.'],
    },
    research: ['Check when Mamushi is first named on the page; if at chapter 4, his record’s gate could open earlier.'],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'urashiki-otsutsuki',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('An Ōtsutsuki who exists only in the anime: a lower-ranking clansman sent with Momoshiki and Kinshiki to learn what became of Kaguya. He had been designed for the film and cut from it.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'The search',
            text: [p('He finds Toneri on the Moon, then tells Momoshiki and Kinshiki that Earth’s fruit was split into the nine tailed beasts. At the Chūnin Exams he stops Mitsuki’s sage transformation and takes his sage chakra, then escapes Gaara and Chōjūrō.')],
          },
          {
            heading: 'The One-Tail', gate: { anime: 127 },
            text: [p('Hunting tailed beast chakra alone, he goes after Shukaku with puppets he took from Toneri, which he steers from afar and sees through. Boruto’s decoys — a disguised clone, a dummy kettle — draw him off.')],
          },
          {
            heading: 'The time slip', gate: { anime: 136 },
            text: [
              p('With the tailed beasts in hiding, he steals the clan relic Karasuki and goes back to Naruto’s youth for the Nine-Tails’ chakra. His hook cannot draw it through Naruto’s seal, and Kurama throws him out of the boy’s mind.'),
              p('Beaten, he eats his stored chakra and his own eyes and becomes a winged monster; Naruto and Boruto destroy him together.'),
            ],
          },
          {
            heading: 'Afterwards', gate: { anime: 193 },
            text: [p('The villages gather his puppets to study the clan. Kara’s Victor sends Deepa for the last one; Shinki destroys it first.')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [p('Laid-back and joking where his seniors are grim, but loyal to the clan’s rules, sadistic underneath, and given to rage when things go wrong.')],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('A chakra fishing rod whose hook pierces defences and draws out chakra, stored in a gourd; from it he can use the owner’s techniques — Gaara’s sand, Kurama’s healing, lightning, wind and fire.'),
          p('The Byakugan, and Rinnegan he can change at will: red for travel between dimensions, blue for slipping a few seconds back in time.', { anime: 128 }),
          p('After eating his eyes he loses those powers, as Jiraiya notices (episode 135).', { anime: 136 }),
        ],
      },
      {
        dimension: 'relationships', title: 'Those around him',
        text: [p('Momoshiki and Kinshiki were his seniors. Boruto, Sasuke and Naruto are the ones who end him.')],
      },
    ],
    references: {
      episodes: [
        { from: 53, to: 66, note: 'The search and the exams', treatment: 'original', status: 'partial', gate: { anime: 66 } },
        { from: 121, to: 127, note: 'The One-Tail escort', treatment: 'original', status: 'partial', gate: { anime: 127 } },
        { from: 128, to: 136, note: 'The time slip', treatment: 'original', status: 'partial', gate: { anime: 136 } },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Urashiki’s article (episodes 53–136)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Anime-only throughout; no manga counterpart.'] },
  },
];
