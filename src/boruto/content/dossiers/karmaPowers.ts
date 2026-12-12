import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * Pass 9 — the powers of the Karma era: Baryon Mode, scientific ninja tools,
 * Isshiki's two techniques, Eida's eye and charm, Code's marks and soldiers,
 * and Koji's foresight. Research of 8 December 2026 through Narutopedia's API
 * (footnoted claims only; see people.ts for method).
 */

const PARTIAL = { status: 'partial' as const };

export const karmaPowerDossiers: Dossier[] = [
  {
    id: 'baryon-mode',
    sections: [
      {
        dimension: 'origin', title: 'Kurama’s last idea',
        text: [
          p('Baryon Mode is Kurama’s proposal, made when Naruto has nothing left against Isshiki Ōtsutsuki. Kurama keeps back what it will cost until Naruto has used it (chapters 51–52).'),
          p('It is named after baryons, the heavy particles that fuse in the heart of a star.'),
        ],
      },
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Instead of combining their chakra, as in Naruto’s earlier modes, Naruto and Kurama burn it. Both their chakras are consumed as fuel, the way nuclei are consumed in fusion, and what comes out is a new kind of energy far larger than either could make (chapter 52).'),
          p('Because all chakra is connected, every contact with an opponent also drains the opponent’s life. A fight in Baryon Mode is a contest of time: Naruto’s blows shorten Isshiki’s already short life (chapter 52).'),
        ],
      },
      {
        dimension: 'capabilities', title: 'What it gives Naruto',
        text: [
          p('Speed, reflexes and strength enough to outmatch Isshiki, who had beaten Naruto and Sasuke together moments before. Naruto catches the rods Isshiki fires with Daikokuten before they return to full size, and parries his attacks with little effort (chapter 52).'),
        ],
      },
      {
        dimension: 'appearance', title: 'How it looks',
        text: [p('Naruto’s hair stands up with two tufts like fox ears, his whisker marks thicken, dark markings run from his eyes towards the ears, and he takes on Kurama’s slit red eyes. A flickering chakra cloak surrounds him.')],
      },
      {
        dimension: 'limitations', title: 'The price',
        text: [
          p('The fuel is Naruto’s own life force and Kurama’s. The longer the mode lasts, the more both are drained, so Naruto must move economically, without wasted motion or stray thought, to keep it stable.'),
          p('The real cost falls on Kurama. When the reaction runs out, Kurama’s being is used up entirely. Naruto survives, but loses Kurama and everything Kurama gave him (chapters 53–55).'),
          p('Baryon Mode cannot be used again: it needed Kurama.'),
        ],
      },
      {
        dimension: 'evolution', title: 'Afterwards', gate: tbv(12),
        text: [p('Kurama is not gone for good. Like every tailed beast, it re-forms in time — not in Naruto, but as a small fox in Himawari.')],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [
          p('It is the last time Naruto fights at the height of his power. Baryon Mode beats Isshiki, and its cost ends the partnership that defined Naruto’s life: from here on, the strongest shinobi of the previous generation is far weaker, and the new generation has to carry the story.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [51, 52], 'Kurama’s proposal; Baryon Mode against Isshiki'),
        ch('manga', [53, 55], 'Isshiki’s end and Kurama’s farewell'),
        ch('tbv', [9, 11], 'Kurama reborn in Himawari', { ...PARTIAL, gate: tbv(12) }),
      ],
      episodes: [{ from: 216, to: 218, note: 'Baryon Mode in the anime', treatment: 'adaptation', status: 'partial', gate: { anime: 220 } }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Baryon Mode article (chapter 52; debut chapter 51, episode 216)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['The exact length of the fight in Baryon Mode is not given in a source.'] },
    research: [
      'Narutopedia footnotes only chapter 52; the cost to Kurama is in its drawbacks section without a footnote, and is checked against the Kurama dossier (pass 7).',
      'The anime episode range (216–218) rests on the debut field and the arc’s episode listing.',
    ],
  },
  {
    id: 'scientific-ninja-tools',
    sections: [
      {
        dimension: 'origin', title: 'Science comes to the shinobi world',
        text: [
          p('In the peace after the Fourth Shinobi World War, Konoha’s research teams turned science to shinobi work. Katasuke Tōno’s Scientific Ninja Weapons Team leads the field.'),
          p('The first tool the reader sees is a gauntlet that fires stored techniques — and Boruto uses one to cheat at the Chūnin Exams.'),
          from('novel', 'After Momoshiki’s and Kinshiki’s attack, the Tsuchikage accuses Konoha of building up weapons in secret and demands that the research be shared with the other villages (Shikamaru Shinden: A Cloud Dancing in Forlorn Falling Petals).'),
        ],
      },
      {
        dimension: 'mechanics', title: 'Four kinds of tool',
        text: [p('The volumes divide the technology into four types by how it works (volume 11).')],
        parts: [
          {
            heading: 'Condenser type',
            text: [
              p('A chakra condenser stores the chakra a technique needs, and the tool reads the technique off a scroll cartridge. The wielder spends no chakra of their own, and someone with no ninja training can fire ninjutsu as long as they can work the device.'),
              p('A cartridge starts as an ordinary sealing scroll; once it has absorbed a technique it shrinks to the size of a bullet and can be loaded. The gauntlet Katasuke designed is built for this.'),
            ],
          },
          {
            heading: 'Bionic type',
            text: [
              p('Prosthetic limbs and artificial organs, engineered like puppets and built on research into Hashirama Senju’s cells. Artificial chakra pathways wire them into the body so that they work as if they were the person’s own. The many wounded of the war created the demand, and civilians later had access too.'),
              p('Ao’s rebuilt body is the first the story shows in full.', G.kara),
            ],
          },
          {
            heading: 'Amplification type',
            text: [p('Driven by the user’s own chakra or set off by a technique, they strengthen a natural ability or produce an effect of their own. Because the effect is physical rather than chakra, it usually cannot be absorbed or cancelled by another technique.')],
          },
          {
            heading: 'Advanced technology',
            text: [p('Ordinary ninja tools rebuilt with new materials: ceramic kunai, insulated and stab-resistant uniforms, reinforced wire, miniature radios, drones.')],
          },
        ],
      },
      {
        dimension: 'variations', title: 'Notable tools',
        parts: [
          {
            heading: 'From Konoha’s team',
            text: [
              p('Climbing mitts and boots that grip walls by molecular forces after one burst of chakra; a flying kite; a foam spray that seals wounds and speeds healing; and a bladeless sword that projects a blade of the wielder’s chakra — a prototype that eats too much chakra to be practical.'),
              p('A care suit for nursing and rehabilitation, which Katasuke rebuilt for combat: its gauntlets make spheres that absorb ninjutsu. Ao steals the right gauntlet; Boruto wears the left.', G.kara),
            ],
          },
          {
            heading: 'Made by Amado', gate: at(47, 220),
            text: [
              p('Kara’s tools are years ahead of Konoha’s. Its Inners carry microscopic tools inside their bodies that reshape a limb into a weapon or a jet; Kara also fields autonomous puppets that fight without a puppeteer, mirror drones, and the artificial toads Koji uses to watch and to talk at a distance.'),
              p('As a member of Konoha’s team after his defection, Amado also designs cuffs that seal a prisoner’s ninjutsu.'),
            ],
          },
          {
            heading: 'Sumire’s sword', gate: tbv(33),
            text: [p('Sasuke’s sword, damaged when Boruto uses it against Jura, goes to Sumire for repair. She returns it tougher and sharper, able to channel delicate techniques with less chakra, and fitted with a safeguard that drains the chakra of anyone it was not made for.')],
          },
        ],
      },
      {
        dimension: 'users', title: 'Who relies on them',
        text: [
          p('Boruto, with his gauntlet. Katasuke and his team, who build them.'),
          p('Ao and Kara’s Inners, whose bodies are built from them.', G.kara),
          p('Kawaki: Katasuke says his body has been changed so far by inorganic technology that it is a living scientific ninja tool.', G.kawaki),
          p('Delta and Koji, both built by Amado.', at(47)),
        ],
      },
      {
        dimension: 'limitations', title: 'Limits and objections',
        text: [
          p('A condenser holds only so much chakra, and not every kind of technique can be stored.'),
          p('They are banned at the Chūnin Exams, and Boruto is disqualified for using one.', at(7, 66)),
          reading('Many shinobi distrust them: if anyone can fire a technique, years of training count for less. The story frames this as the era’s argument, with Boruto starting on the wrong side of it.'),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [p('Scientific ninja tools are how the Boruto era differs from Naruto’s. They make ninjutsu something a machine can do, rebuild people who would once have been finished, and in the end produce some of the people the story is about.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [3, 7], 'The gauntlet at the Chūnin Exams'),
        ch('manga', 19, 'Katasuke’s team', { gate: at(19) }),
      ],
      other: [
        { work: 'Boruto volume 11', note: 'The four types of tool (pages 48 and 130).' },
        { work: 'Shikamaru Shinden: A Cloud Dancing in Forlorn Falling Petals', note: 'The Tsuchikage’s demand.' },
      ],
      differences: [
        from('anime-only', 'In the anime Sumire controls Nue through a headset that shares its sight, and Denki builds a lightning-powered suit that reads and predicts attacks.', { anime: 51 }),
        from('anime-only', 'The anime’s autonomous puppets are also used by Kirigakure.', { anime: 51 }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Scientific Ninja Tools article (chapter 19; volume 11 pages 48, 130; episode 29; the Shikamaru Shinden novel)', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Most individual tools carry no chapter footnote.', 'Video-game tools are left out.'],
    },
    research: ['Kawaki’s statement that his implants need a heart-sized core is in a trivia line with no citation and is not used.'],
  },
  {
    id: 'daikokuten',
    sections: [
      {
        dimension: 'origin', title: 'Isshiki’s eye',
        text: [p('Daikokuten is one of the two powers of Isshiki Ōtsutsuki’s right eye, the Kokugan. It is an Ōtsutsuki technique — a shinjutsu — and it involves space and time. When he uses it, his eye’s pattern changes, with a pupil appearing at its centre.')],
      },
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Daikokuten stores objects in a separate dimension where time does not pass, so whatever is kept there stays as it was, and can be brought back instantly (chapter 48).'),
          p('It works with Sukunahikona: things are shrunk first, stored, then released at full size. Inside Jigen’s body Isshiki needed hand gestures to call them back; in his own body he did not.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'In combat',
        text: [
          p('Isshiki fires cubes, rods and spikes that appear without warning at full mass. The speed catches even Sasuke with his Sharingan and Naruto in Sage Mode, and both are badly hurt (chapters 37–38).'),
          p('Kawaki inherits it. He can send living people into the dimension through a rift they cannot escape — which is how he hides Naruto and Hinata away.', at(77)),
        ],
      },
      {
        dimension: 'users', title: 'Users',
        text: [p('Isshiki, through Jigen and then in his own body.'), p('Kawaki, through Isshiki’s Karma.', at(71))],
      },
      {
        dimension: 'significance', title: 'Why it matters', gate: at(77),
        text: [p('A technique first seen as Isshiki’s weapon becomes the means of Kawaki’s most desperate act: sealing away the family he wants to protect.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [37, 38], 'Against Naruto and Sasuke'),
        ch('manga', 48, 'The timeless dimension explained', { gate: at(48) }),
        ch('manga', 77, 'Kawaki stores people', { gate: at(77) }),
      ],
      episodes: [{ from: 188, note: 'First used in the anime', treatment: 'adaptation', status: 'partial', gate: { anime: 220 } }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Daikokuten article (chapters 37, 38, 48, 77; debut chapter 24, episode 188)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Whether stored people experience the passage of time is not stated.'] },
  },
  {
    id: 'sukunahikona',
    sections: [
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Sukunahikona, the second power of Isshiki’s Kokugan, shrinks the user, or anything non-living they can see — even chakra and energy — and restores it to full size at will.'),
          p('The change is too fast to see and the shrunken size can be tiny, so it is easily mistaken for teleportation.'),
          p('It can shrink part of something rather than all of it: a section of a building, so that it caves in.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'In combat',
        text: [
          p('Isshiki shrinks his projectiles so they cannot be blocked, then restores them on target. He shrinks himself to dodge and to slip restraints, and can still absorb ninjutsu with his Karma while small. Against flames the Karma cannot absorb, he shrinks the fire instead.'),
          p('Kawaki uses it to shrink the Claw Marks Code has left around Konoha, and since a mark only works at its own size, Code can no longer travel through them.', at(71)),
        ],
      },
      {
        dimension: 'limitations', title: 'Limits',
        text: [
          p('It cannot affect another living being — only the user and non-living things.'),
          p('It cannot be used on oneself while paralysed.'),
          p('Inside Jigen’s body Isshiki needed hand gestures; in his own body a look is enough.'),
        ],
      },
      {
        dimension: 'history', title: 'How Isshiki survived', gate: at(47),
        text: [
          p('When Kaguya turned on him and he was dying, Isshiki shrank himself and entered Jigen’s body, surviving inside it as a parasite until he controlled the monk. That he could shrink Jigen’s body while inside it suggests his own was by then joined to it.'),
        ],
      },
      {
        dimension: 'users', title: 'Users',
        text: [p('Isshiki.'), p('Kawaki, through Isshiki’s Karma.', at(71))],
      },
    ],
    references: {
      chapters: [
        ch('manga', 36, 'First used'),
        ch('manga', [44, 46], 'Isshiki’s survival explained', { precision: 'volume', gate: at(47) }),
      ],
      episodes: [{ from: 203, note: 'First used in the anime', treatment: 'adaptation', status: 'partial', gate: { anime: 220 } }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Sukunahikona article (debut chapter 36, episode 203)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Narutopedia’s mechanics section carries no chapter footnotes; examples are dated by the fights they come from.'] },
    research: ['That Isshiki could shrink Jigen because his body was joined to Jigen’s is the wiki’s inference; written here as a suggestion.'],
  },
  {
    id: 'senrigan',
    sections: [
      {
        dimension: 'origin', title: 'Shibai’s eye', gate: at(75),
        text: [p('The Senrigan is an Ōtsutsuki eye, once Shibai Ōtsutsuki’s. Eida has it because Amado put DNA from Shibai’s remains into her; it shows in her left eye (chapter 75).')],
      },
      {
        dimension: 'appearance', title: 'How it looks',
        text: [p('A bright blue iris with a glowing white pupil inside a dark crescent, on a darkened white.')],
      },
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Eida sends her awareness anywhere in the world and sees and hears what happens there as if she were present. She compares it to having hidden cameras everywhere (chapter 57).'),
          p('It also looks back: she can choose any scene from the moment of her own birth to now and watch it. Its sight reaches into other dimensions (chapters 57, 77).'),
        ],
      },
      {
        dimension: 'limitations', title: 'What it cannot see',
        text: [
          p('Nothing before her birth, and nothing in the future (chapters 57, 75).'),
          p('Nothing on a spiritual plane: she sees that Boruto and Momoshiki spoke through the Karma, but not what they said (chapter 68).'),
          p('Nothing she cannot physically perceive — Kawaki, shrunk with Sukunahikona, disappears from it (chapter 78).', at(78)),
          p('She understands what she sees only as well as her own knowledge allows.', at(78)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [
          p('It makes Eida the best-informed person in the world. Konoha’s strategy around her and Koji’s plans both depend on what she can tell them.'),
          p('In Two Blue Vortex she watches the battles from afar and reports them as they happen.', tbv(24)),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 57, 'First described'),
        ch('manga', 68, 'The spiritual plane'),
        ch('manga', 75, 'From Shibai’s remains', { gate: at(75) }),
        ch('manga', [77, 78], 'Other dimensions; Kawaki shrunk', { gate: at(78) }),
      ],
      episodes: [{ from: 288, note: 'Debut in the anime', treatment: 'adaptation', status: 'partial', gate: { anime: 288 } }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Senrigan article (chapters 57, 68, 75, 77, 78)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08' },
  },
  {
    id: 'eida-charm',
    sections: [
      {
        dimension: 'origin', title: 'Where it comes from',
        text: [
          p('The charm is the result of Amado’s modifications to Eida (chapter 57).'),
          p('It is in fact one form of Omnipotence: the power answers her deepest wish, to be truly loved. Because she is not an Ōtsutsuki, she cannot control it (chapter 75).', G.omnipotence),
        ],
      },
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Anyone who sees her face — man or woman — becomes captivated. The effect works below conscious thought: those charmed cannot harm her or refuse her orders (chapter 69).'),
          p('She cannot switch it off, and it lasts until she dies.', at(71)),
        ],
      },
      {
        dimension: 'limitations', title: 'Exceptions and counters',
        text: [
          p('Her blood relatives — her brother Daemon — are immune, and so are the Ōtsutsuki, which is why Code, with Isshiki’s White Karma, can work with her.', at(71)),
          p('Resisting is possible but harmful: dizziness, fever and headaches, and in the end brain damage. Indirect opposition that does not harm her — Shikamaru’s shadow bind — still works (chapter 69).', at(71)),
          p('Sarada and Sumire were never affected. Eida comes to believe that, without knowing it, she wanted friends who liked her for herself.', tbv(27)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [
          p('Shikamaru judges that she could take over the world with it (chapter 73). Konoha’s whole approach to her — offering her a home instead of fighting — follows from that.', at(73)),
          reading('For Eida it is a curse as much as a weapon: if almost everyone loves her, she can never know whose love is real. Her want for Kawaki, the one person she believes she has to win, comes out of this.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 57, 'Amado’s modifications'),
        ch('manga', 69, 'How it binds, and what resisting costs', { gate: at(71) }),
        ch('manga', 73, 'Shikamaru’s judgement', { gate: at(73) }),
        ch('manga', 75, 'One form of Omnipotence', { gate: G.omnipotence }),
        ch('tbv', [26, 27], 'Sarada and Sumire', { ...PARTIAL, gate: tbv(27) }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Eida’s article (chapters 57, 69, 73, 75) and its Two Blue Vortex section', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['Whether the charm works through recordings or the Senrigan’s reverse direction is not stated.'] },
  },
  {
    id: 'claw-marks',
    sections: [
      {
        dimension: 'mechanics', title: 'How they work',
        text: [
          p('Code mixes chakra with iron from his own blood to make black bands. Touching a surface, or swiping towards it from a distance, he leaves a mark of whatever size he needs (chapters 56, 60).'),
          p('Every mark is a door: he can travel to any mark he has left, however far away, even in another dimension (chapter 60).'),
        ],
      },
      {
        dimension: 'capabilities', title: 'Uses',
        text: [
          p('Movement and ambush, above all. He can bring one other person through with him.'),
          p('Communication: putting his mouth or ear through a mark, he talks to Eida at a distance (chapter 61).'),
          p('Because the iron makes them physical matter, a Karma cannot absorb them (chapter 64).'),
          p('With his limiters removed he can make enough of them to wrap the whole Ten-Tails and pinch off pieces of it as Claw Grime soldiers (chapter 72).', at(75)),
          p('He also uses them to bind wounds and stop bleeding.', tbv(15)),
        ],
      },
      {
        dimension: 'limitations', title: 'Limits',
        text: [
          p('With his limiters on, Code could only make a few marks at a time.'),
          p('A mark works only at the size it was made. Shrunk, it no longer lets him through — which is how Kawaki, with Sukunahikona, shuts the ones left around Konoha.', at(71)),
        ],
      },
      {
        dimension: 'users', title: 'Users',
        text: [
          p('Code.'),
          p('Shibai, whose power it originally was.', at(75)),
          p('The Shinju born from Code’s soldiers — Jura, Hidari, Matsuri, Ryū and Mamushi — use it too.', tbv(28)),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [56, 61], 'Travel, passengers and messages'),
        ch('manga', 64, 'Iron from his blood'),
        ch('manga', 72, 'The Ten-Tails divided', { gate: at(75) }),
        ch('tbv', 15, 'Marks as bandages', { gate: tbv(15) }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Claw Mark article (chapters 56, 60, 61, 64, 72; TBV 15)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['That Shibai had the power rests on the wiki’s user list, without a footnote.'] },
    research: [
      'Narutopedia lists debut chapter 45 and an anime debut at episode 157; the record opens at chapter 67 and no earlier line is written.',
      'Shibai and the Shinju are listed as users in the infobox with no footnote.',
    ],
  },
  {
    id: 'claw-grimes',
    sections: [
      {
        dimension: 'origin', title: 'Torn from the Ten-Tails',
        text: [
          p('Once his limiters are gone, Code wraps his Claw Marks around Kara’s Ten-Tails and pinches off small pieces of it. Each becomes a humanoid soldier under his command (chapter 72).'),
          p('They are a kind of fission being — like the creatures the Ten-Tails split off in the Fourth Shinobi World War, but changed by Code.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'What they can do', gate: tbv(1),
        text: [
          p('Unlike the war’s fission beings, they can show the Rinnegan and speak a little. They carry Code’s marks, so they can travel through the marks on one another.'),
          p('A Grime that devours a person becomes a small tree with the person held alive inside.'),
        ],
      },
      {
        dimension: 'evolution', title: 'What they grow into', gate: G.shinju,
        parts: [
          {
            heading: 'The Shinju',
            text: [
              p('Over time, the chakra such a tree draws from its captive grows into a humanoid being that takes on aspects of that person’s look and abilities — and, unlike the Ten-Tails and the ordinary Grimes, is self-aware. The remains of the Ten-Tails become Jura the same way.'),
              reading('Boruto guesses that the Ōtsutsuki chakra in Code’s White Karma — Isshiki’s power — is what set off this evolution.'),
              p('Their instinct is to eat an Ōtsutsuki and become a true Divine Tree, though at first curiosity and a hunger to learn hold it back.'),
            ],
          },
          {
            heading: 'Sasuke', gate: tbv(5),
            text: [p('Sasuke lets a Grime take him so that Boruto can escape Code.')],
          },
          {
            heading: 'Bug and Mamushi', gate: tbv(28),
            text: [p('Bug, one of Code’s own followers, is devoured; Mamushi grows from his tree.')],
          },
        ],
      },
      {
        dimension: 'significance', title: 'Why they matter', gate: G.shinju,
        text: [p('The Grimes connect the two parts of the story. Code makes them to fight, and from them come the Shinju — beings Code never planned for and cannot control.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 72, 'Code divides the Ten-Tails', { gate: at(75) }),
        ch('tbv', 1, 'Rinnegan, speech and travel', { gate: tbv(1) }),
        ch('tbv', [4, 6], 'The first Shinju', { gate: G.shinju }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The Fission Beings article, Claw Grime and Human God Tree sections (chapter 72; TBV 1, 4, 6)', status: 'partial' }],
    review: { completeness: 'substantial', reviewed: '2026-12-08', gaps: ['How many Grimes exist and how many have been destroyed is not recorded.'] },
  },
  {
    id: 'koji-foresight',
    sections: [
      {
        dimension: 'origin', title: 'Awakened near death',
        text: [p('Koji’s foresight comes from Shibai Ōtsutsuki’s cells, which Amado built into him. It woke when he was close to death fighting Isshiki, and what it showed him is why he chose to survive and withdraw rather than die there.')],
      },
      {
        dimension: 'mechanics', title: 'How it works',
        text: [
          p('Koji sees several possible futures, not one fixed one, and plans for the best of them.'),
          p('He foresaw Omnipotence, so although it changed his memories too, he could work out afterwards what had happened — and that Boruto, not Kawaki, is Naruto’s son.'),
        ],
      },
      {
        dimension: 'capabilities', title: 'How Koji uses it',
        parts: [
          {
            heading: 'Boruto’s training',
            text: [p('He builds Boruto’s training from what Boruto learns in different possible futures, compressing years of growth into a short time.')],
          },
          {
            heading: 'Steering events', gate: tbv(24),
            text: [
              p('He withholds what he sees. He knew Yodo would be badly wounded fighting Ryū, but let it happen because that fight is where Sarada’s new power awakens.'),
              p('When Boruto saves Konohamaru from Matsuri against his warnings, a new vision shows Kawaki coming to Boruto’s aid.'),
            ],
          },
          {
            heading: 'The Mamushi swarm', gate: tbv(33),
            text: [p('He teaches Inojin a new technique in one day, knowing it will matter; Inojin’s control of one copy reaches them all and ends the swarm.')],
          },
        ],
      },
      {
        dimension: 'limitations', title: 'Limits',
        text: [
          p('It shows possibilities, and the more people know a future, the less likely it is to happen, because they stop acting as they would have. So Koji tells as few people as he can.'),
          p('He has no control over it: visions come rarely and when they choose, leaving blind spots.', tbv(33)),
        ],
      },
      {
        dimension: 'evolution', title: 'Amado’s changes', gate: tbv(36),
        text: [
          p('After capturing Koji, Amado modifies him so that the visions come far more often. Asked whether any future shows Akebi revived, Koji says none does.'),
          p('A new vision warns that Momoshiki could take over Boruto’s body completely.', tbv(39)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('It is the hidden hand of Two Blue Vortex. Many of the story’s turns are shaped by what Koji saw and chose not to say, and Boruto’s arguments with him are about whether that is right.')],
      },
    ],
    references: {
      chapters: [
        ch('tbv', [11, 13], 'Koji explains himself to Boruto', { ...PARTIAL, gate: tbv(13) }),
        ch('tbv', [22, 24], 'Yodo, Konohamaru and the new vision', { ...PARTIAL, gate: tbv(24) }),
        ch('tbv', [30, 33], 'The swarm and Inojin', { ...PARTIAL, gate: tbv(33) }),
        ch('tbv', [34, 39], 'Amado’s changes and the Momoshiki warning', { ...PARTIAL, gate: tbv(39) }),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Kashin Koji’s article: abilities and Two Blue Vortex sections (arc summaries, few footnotes)', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Dated by arc: Narutopedia’s Two Blue Vortex narrative for Koji carries almost no chapter footnotes.', 'Narutopedia names the power Ten Directions; it has no separate article.'],
    },
  },
];
