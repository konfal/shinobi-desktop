import type { Dossier } from './schema.ts';
import { G, at, ch, p, reading, tbv } from './kit.ts';

/** Power-system dossiers. Research pass of 8 December 2026 (see people.ts for method). */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

export const powerDossiers: Dossier[] = [
  {
    id: 'karma',
    sections: [
      {
        dimension: 'origin', title: 'An Ōtsutsuki’s way to survive',
        text: [
          p('A Karma is a seal an Ōtsutsuki places on another living being. Boruto’s is Momoshiki’s: Momoshiki left it on Boruto’s right palm as he died (chapter 10).'),
          p('Its purpose is rebirth. The seal stores its Ōtsutsuki’s information, and over time it rewrites the bearer’s body until the Ōtsutsuki can live again through it. Its bearer is a “vessel” — destined, unless something intervenes, to be replaced (chapters 44–46).', at(47)),
          p('Isshiki Ōtsutsuki survived exactly this way: badly wounded long ago, he left a Karma on a monk, Jigen, and lived on through his body. Kara was built to find him a better vessel.', at(47)),
        ],
      },
      {
        dimension: 'mechanics', title: 'Stage by stage',
        parts: [
          {
            heading: 'The dormant mark',
            text: [p('At rest the Karma is a small diamond-shaped mark. Nothing about it shows what it is.')],
          },
          {
            heading: 'Activation', gate: G.kara,
            text: [p('When it activates, black lines spread from the mark across the bearer’s skin. In this state it can absorb techniques aimed at the bearer, and lends strength beyond the bearer’s own (chapter 23).')],
          },
          {
            heading: 'Resonance', gate: G.kawaki,
            text: [p('Two Karma react to each other when their bearers meet — “Resonance” is the title of the chapter where Boruto’s and Kawaki’s first respond (chapter 25).')],
          },
          {
            heading: 'Drawing on the owner', gate: at(39),
            text: [
              p('The further a Karma progresses, the more of its Ōtsutsuki’s power the bearer can use. Jigen’s, at full strength, overwhelms Naruto and Sasuke together (chapter 37).'),
              p('Through his Karma, Kawaki later uses Isshiki’s own techniques.', G.eida),
            ],
          },
          {
            heading: 'Manifestation', gate: at(43),
            text: [p('When the bearer is weakened, the Ōtsutsuki stored in the seal can surface and act through their body. Momoshiki first does so when Boruto is struck down in the fight with Boro (chapter 43), and again in the battle with Isshiki and against Naruto.')],
          },
          {
            heading: 'Rebirth', gate: at(47),
            text: [p('When the process completes, the Ōtsutsuki is reborn in the vessel. Isshiki’s rebirth through Jigen is imperfect: the body cannot hold him, and he is left with very little time (chapters 47–48).')],
          },
        ],
      },
      {
        dimension: 'capabilities', title: 'What it can do',
        text: [
          p('Absorbing ninjutsu aimed at the bearer, and a large boost to strength and speed.', G.kara),
          p('Access to the owner’s abilities: Isshiki’s Daikokuten and Sukunahikona for Jigen and, later, Kawaki.', G.eida),
          p('Moving through dimensions: in the battle with Isshiki, Boruto uses his Karma to carry himself and Isshiki into another dimension.', G.isshikiEnd),
          p('Healing, in one case: Momoshiki repairs a fatal wound of Boruto’s with his own incomplete Karma (chapter 67).', at(67)),
        ],
      },
      {
        dimension: 'limitations', title: 'Costs and risks',
        text: [
          p('Every use strains the bearer’s body.', G.kara),
          p('The bearer can lose control of their own body when the Ōtsutsuki surfaces, and the end of the process is the bearer’s replacement.', at(47)),
          p('A vessel’s body can wear out under the power it carries, as Jigen’s does; a rebirth that comes too early leaves the Ōtsutsuki on a deadline.', G.isshikiEnd),
          p('A Karma can be held back by limiters fitted by Kara’s scientist, Amado, and it can be removed: Kawaki loses his when Isshiki reincarnates, and Amado later restores it in secret (chapters 47 and 68–69).', at(71)),
        ],
      },
      {
        dimension: 'variations', title: 'Different Karma',
        parts: [
          { heading: 'Momoshiki’s', gate: G.momoshiki, text: [p('Carried by Boruto. It has a will of its own that bargains, threatens and, once, saves him.')] },
          { heading: 'Isshiki’s', gate: G.isshikiReveal, text: [p('Carried by Jigen, then Kawaki. The most powerful Karma in the story, and the one Kara existed to serve.')] },
          {
            heading: 'White Karma', gate: at(59),
            text: [
              p('Code bears a White Karma. He was a vessel Isshiki could not use, and his Karma works only as a weapon — no rebirth runs through it (chapter 55).'),
            ],
          },
        ],
      },
      {
        dimension: 'users', title: 'Bearers',
        text: [
          p('Boruto (Momoshiki’s).', G.momoshiki),
          p('Kawaki and Jigen (Isshiki’s).', G.isshikiReveal),
          p('Code (a White Karma).', at(59)),
        ],
      },
      {
        dimension: 'evolution', title: 'In Two Blue Vortex', gate: tbv(33),
        text: [
          p('Kawaki has Amado remove the last limiters on his Karma so he can use Isshiki’s full power against the Shinju (chapter 20).'),
          p('Boruto offers Momoshiki his body in return for help against Jura, and Momoshiki agrees to let Boruto use the Karma without taking him over — for now (chapters 25 and 28–29).'),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters', gate: at(47),
        text: [
          p('The Karma is the central idea of Boruto’s first part. It begins as a scar, becomes a weapon, and is revealed as a death sentence: what makes its bearer stronger is the same thing that is replacing them.'),
        ],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(33),
        text: [
          reading('Momoshiki gave up his own rebirth to save Boruto, yet he still speaks and bargains in Two Blue Vortex. How much of him remains, and what their deal will finally cost Boruto, is open.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [8, 10], 'The mark on Boruto’s hand', VOL),
        ch('manga', 23, '“Karma” — first activation', { gate: G.kara }),
        ch('manga', 25, '“Resonance”', { ...VOL, gate: G.kawaki }),
        ch('manga', 37, '“United Front!!” — Jigen at full strength', { gate: at(39) }),
        ch('manga', 43, '“Manifestation!!”', { gate: at(43) }),
        ch('manga', [44, 46], '“Amado”, “Defection”, “True Identity” — what a Karma is for', { gate: at(47) }),
        ch('manga', 55, '“Legacy” — the White Karma', { ...VOL, gate: at(59) }),
        ch('manga', 67, '“Rift” — Momoshiki’s repair', { gate: at(67) }),
        ch('tbv', 20, 'Kawaki’s last limiters', { ...VOL, gate: tbv(24) }),
        ch('tbv', [28, 29], '“New Powers”, “Pest Control” — the deal', { ...PARTIAL, gate: tbv(33) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Chapter titles and volume summaries for every stage', status: 'listed' },
      { source: 'wp-characters', covers: 'Jigen and Isshiki; Code as a failed vessel', status: 'partial' },
      { source: 'geekiary', covers: 'Two Blue Vortex 28–29', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'Where Kawaki’s mark sits and how far each bearer’s lines have spread by era is not recorded.',
        'Kara’s experiments on other children as possible vessels (Boro’s cult) are not yet covered.',
        'The anime’s handling of the Karma has not been compared with the manga.',
      ],
    },
    research: [
      'Amado’s explanation (chapters 44–46) is summarised from the volume listing, not read directly.',
      'Whether a “progression” percentage is ever stated in the manga is not checked; none is given here.',
    ],
  },
];
