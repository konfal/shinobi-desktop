import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv, topic } from './kit.ts';

/**
 * Pass 10 — the dōjutsu and the Rasengan family. Research of 8 December 2026
 * through Narutopedia's API (footnoted claims only) and the gated facts the
 * character dossiers already carry (passes 3, 5 and 7).
 *
 * The Sharingan, Byakugan, Rinnegan and Rasengan are shared with the Naruto
 * archive: these dossiers tell their Boruto-era story and leave the earlier
 * history to the archive records they point to.
 */

const PARTIAL = { status: 'partial' as const };
const VOL = { precision: 'volume' as const };

export const eyeAndRasenganDossiers: Dossier[] = [
  {
    id: 'sharingan',
    sections: [
      {
        dimension: 'origin', title: 'The Uchiha eye',
        text: [
          p('The Sharingan is the Uchiha clan’s kekkei genkai. It wakes under strong emotion and matures through stages marked by the tomoe in the iris. Its long history — Itachi, Obito, Kakashi’s borrowed eye — belongs to the Naruto archive.'),
          p('In the new era only two Uchiha carry it: Sasuke and his daughter Sarada.'),
        ],
      },
      {
        dimension: 'mechanics', title: 'What it does',
        text: [
          p('It reads movement closely enough to predict it, sees chakra, and sees through and breaks illusions. Focused, it works like a microscope.'),
          p('Keeping it active for long takes fine chakra control.'),
        ],
      },
      {
        dimension: 'users', title: 'Bearers in this era',
        parts: [
          {
            heading: 'Sarada',
            text: [
              p('Sarada awakens it before the series begins, while searching for the father she has never really known (Naruto Gaiden).'),
              p('By the fight with Boro it has three tomoe, and she uses it to read and dispel genjutsu.', at(43, 220)),
            ],
          },
          {
            heading: 'Sasuke',
            text: [p('Sasuke’s Sharingan is fully matured. With it come Amaterasu’s black flames and the Susanoo, the armoured giant of chakra he fights inside.')],
          },
        ],
      },
      {
        dimension: 'evolution', title: 'The next stage', gate: tbv(24),
        text: [p('In Two Blue Vortex Sarada’s eyes reach the Mangekyō Sharingan, which gives her a power of her own, Ōhirume.')],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('Sarada’s Sharingan links her to the clan Sasuke nearly ended and to the father she chose to understand. Her dream of becoming Hokage carries the Uchiha name back into the village it was once at war with.')],
      },
    ],
    references: {
      chapters: [ch('manga', [42, 43], 'Sarada’s Sharingan against Boro’s cult', { ...VOL, ...PARTIAL, gate: at(43, 220) })],
      other: [{ work: 'Naruto Gaiden: The Seventh Hokage and the Scarlet Spring', note: 'Sarada’s first Sharingan.' }],
      differences: [
        from('anime-expanded', 'The anime shows the awakening blurring Sarada’s sight for a while before the eye appears.', { anime: 19 }),
        from('anime-only', 'In the anime Sarada compares Denki’s lightning suit, which predicts opponents’ movements, to the Sharingan.', { anime: 226 }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'The Sharingan article (episodes 19, 171, 226); few Boruto-era manga footnotes', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: ['Narutopedia’s Sharingan article carries almost no Boruto-manga footnotes; Sarada’s and Sasuke’s lines rest on their own dossiers.'],
    },
    research: ['The catalogue record dated its “advanced form” line to Two Blue Vortex 4, before the Mangekyō record opens (24); regated in pass 10.'],
  },
  {
    id: 'mangekyo-sharingan',
    sections: [
      {
        dimension: 'origin', title: 'Awakened in grief',
        text: [
          p('The Mangekyō is the Sharingan’s advanced state. It wakes from deep emotional shock, and each user’s gives powers that are theirs alone. Sasuke’s dates from the original series.'),
          p('Sarada’s first appears at the end of the original manga, when she cries in fear for Boruto as he is framed for killing his father (Naruto Next Generations chapter 80). She cannot call it up at will until three years later, when Ryū strikes down Yodo in front of her in the Land of Wind (Two Blue Vortex 20).'),
        ],
      },
      {
        dimension: 'appearance', title: 'How it looks',
        text: [p('Sarada’s Mangekyō has a sunburst pattern of eight triangles.')],
      },
      {
        dimension: 'capabilities', title: 'Ōhirume',
        text: [
          p('Both of Sarada’s eyes hold the same power. Ōhirume creates many small orbs; each is a focus through which she controls gravity — pulling targets in, pinning them or crushing them — and she chooses which targets the orbs affect and which they spare (Two Blue Vortex 20).'),
          p('With it she defeats Ryū, and later pulls Code into Boruto’s strike.', tbv(39)),
        ],
      },
      {
        dimension: 'limitations', title: 'The strain', gate: tbv(34),
        text: [
          p('Using it hurts her eyes. Against Mamushi’s swarm she overuses it and collapses unconscious, with a bleeding eye and blurred sight, before her last strike. Himawari heals her.'),
          p('How much more her eyes can take is not settled by chapter 39.'),
        ],
      },
      {
        dimension: 'users', title: 'Users this era',
        text: [p('Sasuke, since the original series; Sarada, since Two Blue Vortex.')],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('Sarada’s power comes from caring about Boruto when no one else remembers him rightly. Her strongest weapon is proof of the bond the memory swap tried to erase.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 80, 'First awakening, for Boruto', { gate: tbv(24) }),
        ch('tbv', [20, 21], 'Awakened at will; Ōhirume; Ryū', { ...PARTIAL, gate: tbv(24) }),
        ch('tbv', [33, 34], 'Overuse against the swarm', { ...PARTIAL, gate: tbv(34) }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'The Mangekyō Sharingan article (chapter 80; TBV 20)', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Sasuke’s Mangekyō is left to the Naruto archive.'] },
    research: [
      'Narutopedia speaks of Yodo’s “death” in the Mangekyō article and of her being gravely wounded in Koji’s; the dossier says she is struck down.',
    ],
  },
  {
    id: 'byakugan',
    sections: [
      {
        dimension: 'origin', title: 'The oldest kekkei genkai',
        text: [p('The Byakugan began with the Ōtsutsuki. After the clan came to Earth it passed to the Hyūga, their descendants, with whom it is now associated. Its Naruto-era history belongs to the archive.')],
      },
      {
        dimension: 'mechanics', title: 'What it sees',
        text: [
          p('A field of vision of nearly 360 degrees, with one small blind spot at the back of the neck. It sees through walls and into the ground, across great distances, and into the body: the chakra pathways and the points along them, which is what the Hyūga’s Gentle Fist strikes.'),
          p('Its sight can be blocked: a smokescreen of a particular mineral dust defeats it.', at(53)),
        ],
      },
      {
        dimension: 'users', title: 'Bearers in this era',
        parts: [
          {
            heading: 'The Hyūga',
            text: [p('Hinata, her father Hiashi and her sister Hanabi. Himawari, a Hyūga through her mother, has her father’s blue eyes; they turn the clan’s pale white only when her Byakugan is active.')],
          },
          {
            heading: 'Ōtsutsuki',
            text: [
              p('Momoshiki’s Byakugan turns gold after he absorbs Kinshiki. He claims it can read others’ fate, though not his own.', G.momoshiki),
              p('Isshiki has a Byakugan only in his left eye; his right is another eye.', at(55, 220)),
            ],
          },
          {
            heading: 'Boruto',
            gate: at(67),
            text: [p('As Momoshiki’s Karma takes hold, Boruto’s right eye shows Momoshiki’s Byakugan.')],
          },
        ],
      },
      {
        dimension: 'limitations', title: 'Weaknesses',
        text: [
          p('The blind spot at the neck, and smokescreens of certain dusts.'),
          p('Amado makes a drug that weakens the Byakugan, part of his plan to slow Momoshiki. He warns that it could at least dim its sight and might even kill, and that Hinata and Himawari must not take it.', G.eida),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [8, 10], 'Momoshiki’s golden Byakugan; his claim', { gate: G.momoshiki }),
        ch('manga', 49, 'Isshiki’s left eye', { gate: at(55, 220) }),
        ch('manga', 53, 'The mineral dust', { gate: at(53) }),
        ch('manga', 57, 'Amado’s drug', { gate: G.eida }),
      ],
      differences: [
        from('anime-expanded', 'The anime suggests that having the eye is not enough: it takes hard training to activate, though stress can wake it unprompted.'),
        from('anime-only', 'In the anime Urashiki switches his eyes between Byakugan and Rinnegan at will, and his Byakugan turns gold after he consumes the chakra he has gathered.', { anime: 136 }),
      ],
      other: [
        { work: 'The Last: Naruto the Movie', note: 'The Tenseigan, the Byakugan transformed in an Ōtsutsuki.' },
        { work: 'The Day Naruto Became Hokage (anime short)', note: 'Himawari’s first Byakugan.' },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Byakugan article (chapters 8, 10, 49, 53, 57; episodes 8, 9, 62, 135)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Whether Boruto’s right eye is a Byakugan or something else is debated; this follows the character dossier.'] },
  },
  {
    id: 'rinnegan',
    sections: [
      {
        dimension: 'origin', title: 'The eye of rippling rings',
        text: [p('The Rinnegan, purple with concentric rings, descends from the Ōtsutsuki. Its earlier bearers — the Sage of Six Paths, Nagato, Madara — belong to the Naruto archive. In the new era it belongs first to Sasuke, in his left eye.')],
      },
      {
        dimension: 'capabilities', title: 'Sasuke’s Rinnegan',
        text: [
          p('Amenotejikara swaps the places of things — people included — within range. It opens portals between dimensions, which is how Sasuke follows the Ōtsutsuki.'),
          p('It also senses distortions in the flow of time.', at(11, 66)),
        ],
      },
      {
        dimension: 'history', title: 'Lost', gate: G.isshikiEnd,
        text: [p('After Isshiki falls, Momoshiki, in control of Boruto’s body, stabs Sasuke’s Rinnegan. The eye and its powers are gone; Sasuke can no longer cross dimensions (chapter 54).')],
      },
      {
        dimension: 'variations', title: 'Other Rinnegan',
        parts: [
          {
            heading: 'Momoshiki’s', gate: G.momoshiki,
            text: [p('Momoshiki carries Rinnegan in his palms, which absorb ninjutsu and release it stronger. After he consumes Kinshiki they turn gold and a third appears on his forehead (chapter 8).')],
          },
          {
            heading: 'In Code’s soldiers and the Shinju', gate: tbv(13),
            text: [
              p('One of Code’s Claw Grime soldiers grows a single Rinnegan and becomes stronger as it does (Two Blue Vortex 2).'),
              p('Each of the Shinju has a pair of purple Rinnegan, which grow back when their bodies are rebuilt (Two Blue Vortex 13). Jura can fire a tailed-beast sphere from his (Two Blue Vortex 9).'),
            ],
          },
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 8, 'Momoshiki’s third Rinnegan', { gate: G.momoshiki }),
        ch('manga', 11, 'Sasuke senses time', { ...PARTIAL, gate: at(11, 66) }),
        ch('manga', 54, 'The Rinnegan stabbed', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('tbv', 2, 'A Claw Grime’s Rinnegan', { gate: tbv(13) }),
        ch('tbv', [9, 13], 'The Shinju’s eyes', { gate: tbv(13) }),
      ],
      other: [{ work: 'Boruto: Naruto the Movie (novel)', note: 'Sasuke’s Rinnegan reads patterns in code.' }],
      differences: [
        from('anime-only', 'The anime’s Urashiki has two kinds of Rinnegan, one with six red tomoe for crossing dimensions and one blue for a substitution technique, and devours his own eyes to transform.', { anime: 136 }),
        from('anime-expanded', 'In the anime Momoshiki’s gold Rinnegan flush red while he uses their power.', { anime: 66 }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Rinnegan article (chapters 5, 8; TBV 2, 9, 13; episodes 62–65, 125–135)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
  },
  {
    id: 'jogan',
    sections: [
      {
        dimension: 'mechanics', title: 'What the manga shows',
        text: [
          p('Boruto has had an unusual eye since he was small. It opens by itself when he concentrates on something hidden, and lets him see the flow of chakra through a body and things that others cannot. In the manga it is drawn almost featureless, with a barely visible pupil (chapter 1).'),
          p('The manga does not name it.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'What the anime adds',
        text: [
          from('anime', 'The anime names it the Jōgan and draws it light blue, with a dark sclera and a visible pupil.', { anime: 1 }),
          from('anime', 'It sees the chakra pathways down to their points, follows changes in chakra flow and recognises people by their chakra.', { anime: 14 }),
          from('anime', 'It is said to be known only among the Ōtsutsuki, a strongly inherited power they find troublesome. It sharpens Boruto’s reading of hidden details in a fight.', { anime: 65 }),
          from('anime', 'It sees the invisible barriers between dimensions and predicts where portals will open.', { anime: 125 }),
        ],
      },
      {
        dimension: 'limitations', title: 'Limits',
        text: [p('As a child Boruto cannot open it at will.')],
      },
      {
        dimension: 'mysteries', title: 'Unresolved',
        text: [reading('Where the eye comes from is not explained in the manga or the anime. Its Ōtsutsuki connection in the anime hints at something in Boruto’s lineage that the story has not followed up.')],
      },
    ],
    references: {
      chapters: [ch('manga', 1, 'Boruto’s eye')],
      episodes: [
        { from: 14, to: 15, note: 'Chakra sight; the Ōtsutsuki claim', treatment: 'expanded', status: 'partial', gate: { anime: 15 } },
        { from: 65, note: 'Momoshiki on the Jōgan', treatment: 'expanded', status: 'partial', gate: { anime: 66 } },
        { from: 125, note: 'Seeing the barriers between dimensions', treatment: 'original', status: 'partial', gate: { anime: 136 } },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Jōgan article (chapter 1; episodes 1, 14, 15, 65, 125)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Whether the manga ever names the eye up to Two Blue Vortex 39 is not confirmed.'] },
    research: ['Narutopedia’s Jōgan footnotes are almost all anime episodes; the manga only shows the eye.'],
  },
  {
    id: 'rasengan',
    sections: [
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          topic('Shape transformation', p('A sphere of chakra spun in many directions at once and held in the palm. It needs no hand seals and no change of nature — it is pure shape transformation — but keeping chakra moving every way at once is hard to learn, and the sphere is only as strong as the chakra behind it.')),
          topic('Training in three stages', p('It is taught in three steps — burst a water balloon, burst a rubber ball, contain the spin — the method Jiraiya used with Naruto, Naruto with Konohamaru, and Konohamaru with Boruto (chapter 2).')),
          topic('Size and control', p('Once learned it looks much the same for everyone; only its size differs. Boruto’s first is very small, and grows towards the size of his hand.')),
        ],
      },
      {
        dimension: 'history', title: 'Passed down',
        text: [
          p('The Fourth Hokage created it; Jiraiya taught it to Naruto. Naruto taught Konohamaru, who by the start of the series can make it without shadow clones (chapter 1).'),
          p('Boruto learns it because Sasuke makes it a condition of teaching him.'),
        ],
      },
      {
        dimension: 'users', title: 'Users this era',
        parts: [
          {
            heading: 'Naruto',
            text: [p('Rasengan by the dozen with his shadow clones, and its giant forms.')],
          },
          {
            heading: 'Naruto against Delta', gate: at(33),
            text: [p('Delta drinks in his Rasengan with her eyes, so he overloads them with a chain of Rasengan until they fail (chapters 32–33).')],
          },
          {
            heading: 'Konohamaru',
            text: [
              p('He expands his with wind.'),
              p('He wraps it in a wind barrier strong enough to stop Hidari’s Chidori, and forms one in each hand, enough to badly hurt a Shinju.', tbv(24)),
            ],
          },
          {
            heading: 'Koji', gate: G.kara,
            text: [p('Koji uses it with the skill of a Sannin.')],
          },
          {
            heading: 'Momoshiki, through Boruto', gate: G.isshikiEnd,
            text: [p('In control of Boruto, Momoshiki condenses the Rasengan into a tiny projectile that pierces targets from far away.')],
          },
        ],
      },
      {
        dimension: 'variations', title: 'Variations',
        parts: [
          { heading: 'Vanishing Rasengan', gate: at(7, 66), text: [p('Boruto’s thrown Rasengan, which disappears in flight.')] },
          { heading: 'Rasengan Uzuhiko', gate: G.tbvStart, text: [p('Boruto’s Rasengan of the planet’s own spin, made in his years away.')] },
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('The Rasengan is an inheritance: a technique passed from teacher to student for three generations, each of whom changes it. Boruto turning it into something entirely his own is the story of his growth told through one technique.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [1, 2], 'Konohamaru’s Rasengan; Boruto learns it'),
        ch('manga', [32, 33], 'Naruto overloads Delta’s eyes', { ...PARTIAL, gate: at(33) }),
        ch('tbv', 20, 'Konohamaru’s Rasengan in each hand', { ...PARTIAL, gate: tbv(24) }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Rasengan article (chapters 1, 2, 9)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Its creation and Naruto-era variations are left to the Naruto archive.'] },
  },
  {
    id: 'vanishing-rasengan',
    sections: [
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Boruto cannot yet make a large Rasengan, so he throws a small one. Without meaning to, he gives it his own lightning nature; in flight that change takes hold and the sphere turns invisible, then reappears just before it strikes.'),
          from('novel', 'The novel of the film gives the nature as wind, not lightning.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'What it is good for',
        text: [p('Surprise: the opponent loses sight of it and drops their guard.')],
      },
      {
        dimension: 'limitations', title: 'Limits',
        text: [
          p('It is weak. Momoshiki later says it cannot deal a fatal wound, though it hurts when it hits a vital point.', G.isshikiEnd),
        ],
      },
      {
        dimension: 'history', title: 'In the story', gate: G.momoshiki,
        text: [p('Against Momoshiki, Naruto gives his son’s Rasengan the power it lacks, and father and son strike him together.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 9, 'Its nature explained', { gate: G.momoshiki }),
        ch('manga', 54, 'Momoshiki’s verdict', { ...PARTIAL, gate: G.isshikiEnd }),
      ],
      differences: [from('anime-expanded', 'In the anime Kakashi points out that its invisibility costs it power, and calls it unfinished.', { anime: 168 })],
      other: [{ work: 'Boruto: Naruto the Movie', note: 'First shown in the film.' }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Vanishing Rasengan and Rasengan articles (chapters 9, 54; episode 168; the film novel)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
  },
  {
    id: 'rasengan-uzuhiko',
    sections: [
      {
        dimension: 'origin', title: 'Three years in the making',
        text: [
          p('Boruto develops Uzuhiko in the three years after he leaves the village, under Koji’s guidance. It is entirely his own.'),
          reading('It took him as long as it took his grandfather to create the first Rasengan.'),
        ],
      },
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Boruto draws in what he calls the planet’s chakra — the force of the planet’s spin and orbit — through both feet, and adds it to his own. The longer he gathers, the stronger the strike; in principle there is no ceiling (Two Blue Vortex 12).'),
          p('The gathered chakra coils visibly around his limbs and body, and passes to anyone he touches, leaving them slightly dizzy (Two Blue Vortex 3).'),
          p('He finishes with a palm strike to the chest or belly, forcing the planet’s chakra into the target.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'Its effects',
        text: [
          p('At low power it hits like a Rasengan, and the chakra keeps running through the target, damaging them from inside and leaving them in constant vertigo. The effect lasts until Boruto lifts it — or the planet stops turning. It is a weapon of interrogation as much as of combat (Two Blue Vortex 3).'),
          p('At full power one strike destroys the target in a vortex of chakra (Two Blue Vortex 12).', tbv(12)),
        ],
      },
      {
        dimension: 'limitations', title: 'Limits and counters',
        text: [
          p('He must have both feet on the ground to gather.'),
          p('Jura notices that it works on the same principle as a tailed beast’s chakra sphere, and anyone who can make one can use the same principle to cancel it.', tbv(22)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('Boruto sees the irony himself: against the Ōtsutsuki and the beings born from their tree, it is the planet fighting back against those who would consume it.')],
      },
    ],
    references: {
      chapters: [
        ch('tbv', 3, '“Uzuhiko” — the planet’s chakra; vertigo', { gate: G.tbvStart }),
        ch('tbv', 12, 'At full power', { gate: tbv(12) }),
        ch('tbv', 22, 'Jura’s counter', { gate: tbv(22) }),
      ],
      other: [{ work: 'naruto-official.com', note: 'The official site’s description of its lower-power effects.' }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Rasengan: “Uzuhiko” article (TBV 3, 12, 22; the official site)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
    research: ['The planet’s chakra is not the natural energy of Sage Mode; Narutopedia notes the difference.'],
  },
];
