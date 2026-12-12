import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * Momoshiki, Daemon, Boro, Jura and Hidari. Research pass 3 (8 December
 * 2026), with the method of karaPeople.ts: the Chronicle's chapter-checked
 * accounts, cross-checked against Narutopedia's footnoted article wikitext.
 * Two Blue Vortex points rest on reviews or one footnote and are `partial`.
 */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

export const figureDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'momoshiki-otsutsuki',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('An Ōtsutsuki who comes to Earth with Kinshiki to harvest its chakra — the first of his clan the new generation meets. He has done this to other worlds before, and thought little of them.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'The exam finals',
            text: [
              p('He and Kinshiki tear into the Chūnin Exam finals and take Naruto. On their own world he turns the beaten Kinshiki into a fruit and eats it, then defeats four Kage at once. Boruto’s Rasengan, backed by Naruto and Sasuke, finally kills him (chapters 7–10).'),
              p('Dying, he leaves his Karma on Boruto’s palm, and with his Byakugan foresees a future of loss for the boy.'),
            ],
          },
          {
            heading: 'Through Boruto’s body', gate: at(43, 220),
            text: [p('When Boruto is struck down fighting Boro, Momoshiki surfaces in his body, takes Naruto’s chakra and kills the Inner (chapter 43).')],
          },
          {
            heading: 'The takeover', gate: at(67),
            text: [
              p('Fighting Code, Boruto is pushed too far and Momoshiki takes over. He overpowers Code, then turns on Naruto. At Boruto’s own request Kawaki kills him — and Momoshiki repairs the wound with his unfinished Karma, which costs him his chance to be reborn (chapters 62–67).'),
            ],
          },
          {
            heading: 'A voice in his head', gate: at(75),
            text: [p('His spirit stays with Boruto and promises to use the boy’s despair to take him over (chapter 75).')],
          },
          {
            heading: 'The bargain', gate: tbv(29),
            text: [
              p('Facing the Shinju, Boruto offers him a deal: the use of the Karma now, in return for something Momoshiki has always wanted. Momoshiki accepts, and Boruto fights the Mamushi swarm with his power (chapters 25–29).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks',
        text: [
          p('Calm, calculating and cruel; he laughs at the panic he causes. He considers himself above everyone, his companions included, and would rather take others’ techniques than train his own.'),
          reading('He is a schemer who works on people’s weak points, and he turns cautious — even nervous — when someone is strong enough to hurt him.'),
          p('Unable to be reborn and bound to Boruto, he becomes bitter, and wants the boy dead so that his own soul can be free.', tbv(29)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('His Byakugan sees far and through things, and even glimpses the fates of others — never his own.'),
          p('He has a Rinnegan in each palm: one absorbs chakra techniques, the other releases them stronger. With them he uses all five natures at once, shaping giant creatures of fire, earth and water.'),
          p('In Boruto’s body he can use Boruto’s techniques, and he is strong enough to overpower Boro, and Code while Code is still held back by his limiters.', at(67)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Kinshiki was his companion and protector; Momoshiki ate him for his power.'),
          p('Boruto is his vessel, his prison and, in time, his bargaining partner.', tbv(29)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [reading('Momoshiki’s death is where Boruto’s story turns. The mark he leaves is the thread that runs through everything after it.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [7, 10], 'The exam attack and his death', VOL),
        ch('manga', 43, '“Manifestation!!” — he kills Boro', { gate: at(43, 220) }),
        ch('manga', [62, 67], 'The takeover and the repair', { ...VOL, gate: at(67) }),
        ch('manga', 75, 'His warning', { ...VOL, gate: at(75) }),
        ch('tbv', [25, 29], 'The bargain', { ...PARTIAL, gate: tbv(29) }),
      ],
      other: [{ work: 'Boruto: Naruto the Movie', note: 'The film first told the exam attack; there, his transformed body looks different from the manga’s.' }],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'The attack, the takeover and its end', status: 'listed' },
      { source: 'narutopedia-api', covers: 'His eyes and palms, his rank, the fights with Boro and Code (chapters 10, 43, 44, 65–66)', status: 'partial' },
      { source: 'geekiary', covers: 'Two Blue Vortex 25–29', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['What exactly Boruto promised him in the bargain is left unwritten until the sources agree on it.'],
    },
    research: ['The anime adds Urashiki, another Ōtsutsuki from Momoshiki’s side; he has an anime-only record (pass 4) but no dossier.'],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'daemon',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('Eida’s younger brother, and like her one of Amado’s cyborgs, built to be stronger than Jigen. He looks and acts like a small boy.'),
          p('Boro was ordered to destroy the two of them and hid them instead, asleep in pods in a base kept by Bug (chapter 56).'),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'Woken', text: [p('Eida has Bug wake him. He leaps out of his pod onto Code’s back, decides he likes him, and kills a guard with one kick (chapter 59).')],
          },
          {
            heading: 'Against Code', gate: at(71),
            text: [p('When Code turns on them, Daemon beats him — at full power, limiters gone — in a few blows, and the siblings part ways with him (chapters 69–71).')],
          },
          {
            heading: 'In Konoha', gate: at(75),
            text: [p('Amado persuades them to defect, and they move into a house with Team 7.')],
          },
          {
            heading: 'Two Blue Vortex', gate: tbv(33),
            text: [
              p('He seizes Sarada and Sumire to find out why his sister’s charm has no hold on them (chapters 26–27).'),
              p('Against Mamushi he destroys copy after copy, until even he tires of a swarm that keeps dividing (chapters 32–33).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          p('Energetic and mischievous; he loves to play and attaches himself to people quickly. Anyone who comes near his sister with the wrong intentions finds him in the way.'),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Harm aimed at him turns back on whoever means it, without his choosing. It works through his hands: while he is touching someone, an attack on him is turned back on the attacker, even if that is someone else.', at(67)),
          p('Simply wanting to hurt him is enough to set it off, and the reflection grows with the intent behind it. The power comes from Ōtsutsuki cells Amado grafted into him.', at(75)),
          p('Without it he is still fast and strong enough to break a man’s neck with a kick.'),
          p('Even Sarada’s Mangekyō struggles to follow him; Eida thinks him the only one, Ōtsutsuki aside, who could kill her.', tbv(32)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Eida is the centre of his world. Code was a playmate until he became a threat.'),
          p('Amado, who made him, gets nothing but mockery from him.', at(71)),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [56, 59], 'Woken by Bug', VOL),
        ch('manga', 60, 'The reflection works through touch', { ...PARTIAL, gate: at(67) }),
        ch('manga', [69, 71], 'Code defeated', { ...VOL, gate: at(71) }),
        ch('manga', 75, 'How the reflection is triggered', { ...PARTIAL, gate: at(75) }),
        ch('tbv', [26, 27], 'Sarada and Sumire', { ...PARTIAL, gate: tbv(27) }),
        ch('tbv', [32, 33], 'Against the swarm', { ...PARTIAL, gate: tbv(33) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'His recruitment, the fight with Code, the defection', status: 'listed' },
      { source: 'narutopedia-api', covers: 'His reflection (chapters 60, 71, 75), his strength (59, 71), his limits (Two Blue Vortex 32–33)', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['His full power is not yet shown (chapter 80); nothing is written beyond what he has done.'] },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'boro',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('A huge, self-satisfied Inner of Kara who believes himself chosen by God.'),
          p('Outside Kara he leads his own congregation, which worships the Ōtsutsuki.', at(43, 210)),
          p('Like every Inner he carries Shibai Ōtsutsuki’s DNA, but no power ever awoke from it.', tbv(13)),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          { heading: 'The coffin', gate: at(39, 205), text: [p('After Jigen seals Naruto away, Boro is the one left to guard the sealed Hokage (chapter 39).')] },
          {
            heading: 'Against the new Team 7', gate: at(43, 220),
            text: [
              p('Boruto, Sarada, Mitsuki and Kawaki come for Naruto. Boro outfights all four, healing from every wound (chapters 40–42).'),
              p('When Boruto falls, Momoshiki surfaces in him and destroys the core that holds Boro’s body together. Without it Boro swells into a monstrous, tentacled form, and dies (chapter 43).'),
            ],
          },
          { heading: 'What he hid', gate: G.eida, text: [p('Ordered to destroy two cyborgs Jigen feared, he hid them instead. Code finds them after his death.')] },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: at(43, 220),
        text: [
          p('Enormous strength and endurance; he shrugs off a Rasengan. Fire, earth and water: he melts shuriken with acid and throws up walls of water.'),
          p('A dark mist that carries gunpowder, or a paralysing virus he is immune to. Being matter rather than chakra, the virus cannot be absorbed by a Karma.'),
          p('A core that moves through his body and heals almost anything in seconds. It is also what keeps his body stable.'),
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks',
        text: [p('Smug and certain of his own salvation. He mocks Inners who fall from favour.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [40, 42], 'The fight', { ...VOL, gate: at(43, 220) }),
        ch('manga', 43, '“Manifestation!!” — his death', { gate: at(43, 220) }),
      ],
      differences: [
        from('anime-expanded', 'In the anime he poisons lands and then arrives to cure them, building his cult as a saviour.', { anime: 210 }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'The fight and his death', status: 'listed' },
      { source: 'narutopedia-api', covers: 'His powers, the virus and the core (chapters 40–43), the cult', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'jura',
    sections: [
      {
        dimension: 'origin', title: 'What he is',
        text: [p('The first Shinju to take human form. Unlike the others, he did not grow from a person: he is what was left of the Ten-Tails after Code tore it apart.', tbv(14))],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          { heading: 'Awake', text: [p('He appears with two other Shinju. Their new curiosity, he says, is stronger for now than their instinct to devour.')] },
          {
            heading: 'Konoha', gate: tbv(12),
            text: [p('He comes to the village with Hidari through a Claw Grime, kills the gate guards and visits a bookshop. Searching for the Nine-Tails’ chakra, he finds Himawari — and her sudden new power drives him back (chapters 9–12).')],
          },
          {
            heading: 'The bulb', gate: tbv(16),
            text: [p('From far away he shoots Boruto down, takes back what Hidari left behind, and brings Hidari back to life (chapters 13–16).')],
          },
          {
            heading: 'The Land of Wind', gate: tbv(24),
            text: [p('He fights Boruto, then Kawaki at full power, and heals his wounds by fusing with branches. Neither of them can beat him.')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks', gate: tbv(12),
        text: [
          p('Calm, philosophical and curious. He reads, he pays for his books, and he would rather be left alone than fight.'),
          reading('He has no moral sense of his own, but he is learning feelings from the others — he weeps over a novel.', tbv(33)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: tbv(12),
        text: [
          p('He flies, moves through Claw Marks, senses chakra from afar and shares the senses of every Shinju. From his eye he fires Tailed Beast Balls, huge or pinpoint, and a precise long-range beam. He uses Wood Release.'),
          p('He is far stronger than Code. Kashin Koji says that if Jura ever fought seriously, no one on Earth could stop him.', tbv(16)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him', gate: tbv(24),
        text: [
          p('He leads the Shinju and cares for them, Hidari above all; he brought Hidari back, and names the newborn Ryū.'),
          p('His chosen prey is Naruto.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('tbv', [9, 12], 'Konoha and Himawari', { gate: tbv(12) }),
        ch('tbv', 14, 'The Ten-Tails’ remains', { ...PARTIAL, gate: tbv(14) }),
        ch('tbv', [13, 16], 'Hidari revived', { ...PARTIAL, gate: tbv(16) }),
        ch('tbv', [21, 24], 'The Land of Wind', { gate: tbv(24) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex volumes 1–6', status: 'listed' },
      { source: 'narutopedia-api', covers: 'His origin (Two Blue Vortex 14), powers (4, 8, 9, 12, 21, 24) and strength (15, 16)', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
    research: ['Settled in pass 4: the “prophetic power” the Chronicle once gave Jura was Koji’s Ten Directions in chapter 23 (Narutopedia’s Jura article and its chapter 22–24 pages). Corrected in the Chronicle and the Shinju dossier.'],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'hidari',
    sections: [
      {
        dimension: 'origin', title: 'What he is',
        text: [p('A Shinju grown from Sasuke’s chakra after a Claw Grime devoured him. He looks like Sasuke without hair or brows, and wears his hood cut like Sasuke’s fringe.')],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'Konoha', text: [p('He comes to the village with Jura. He brings Sarada down with lightning through his Claw Marks, then Konohamaru and Sumire; Boruto and the Konoha ninja together destroy him (chapters 12–13).')],
          },
          { heading: 'Revived', gate: tbv(16), text: [p('Jura brings him back from what he left behind, memories intact.')] },
          { heading: 'Sarada', gate: tbv(39), text: [p('When Code brings Sarada to the hideout as bait, Hidari ignores Code’s plan and goes for her, then turns on Code.')] },
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks',
        text: [
          p('Quiet and unsure who he is; what he feels comes from Sasuke. He finds compassion disgusting, yet he is glad Jura cares about him. He likes cats.'),
          reading('The one thing he knew from the start was Sarada — which is why she is the one he wants.', tbv(39)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('He moves through Claw Marks and can send anyone who touches his body to another mark. He has Sasuke’s techniques — fire, and the Chidori, which he cannot use well without a Sharingan to see where he is going.'),
          p('He is fast enough to dodge Kawaki’s chakra rods, turns his forearms into blades, and heals through the roots of a tree.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('tbv', [12, 13], 'Konoha', { gate: tbv(13) }),
        ch('tbv', [38, 39], 'Sarada at the hideout', { ...PARTIAL, gate: tbv(39) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex volumes 3–4', status: 'listed' },
      { source: 'narutopedia-api', covers: 'His appearance (Two Blue Vortex 8), powers (8, 12) and the Chidori’s limit', status: 'partial' },
      { source: 'ch39-reviews', covers: 'Two Blue Vortex 38–39', status: 'partial' },
    ],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
  },
];
