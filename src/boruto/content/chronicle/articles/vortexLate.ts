import { p, tbv } from '../../kit.ts';
import type { ChronicleArticle } from '../schema.ts';

/**
 * Boruto: Two Blue Vortex chapters 25–39.
 *
 * Research pass of 7 December 2026. The published chapter listing gives only
 * titles for these chapters, so the accounts below come from post-release
 * reviews and spoiler write-ups (sources.ts: geekiary, soapcentral,
 * animeexplained, ch39-reviews). Most chapters were covered by one site only;
 * every reference is therefore "partial", and anything a single site claimed
 * that could change the story (a death, a lost eye, a new Hokage) is either
 * left out or written as uncertain. The open questions are in `research`.
 */
export const vortexLate: ChronicleArticle[] = [
  {
    id: 'borutos-bargain',
    category: 'revelation',
    summary: [p('Konoha counts what the Sand cost it and what it won back. Konohamaru frees Moegi with the bulb Matsuri left, and Boruto — needing more than his own strength against Jura — turns to the enemy inside him and offers Momoshiki a bargain.')],
    background: [
      p('The Shinju Matsuri took the likeness of Moegi, one of the people Code’s creatures turned into trees, and Konohamaru had to betray Matsuri’s trust to win in the Hidden Sand.'),
      p('Momoshiki’s Karma has been part of Boruto since the Chūnin Exams. Jura has shown he can overpower both Boruto and Kawaki.'),
    ],
    happened: [
      { heading: 'Moegi returns', text: [p('Konohamaru uses Matsuri’s Thorn Soul Bulb to bring Moegi back from her tree. She is weak and underfed, but otherwise well.')] },
      { heading: 'Those girls', text: [p('Sarada and Sumire speak honestly about their feelings for Boruto, and part on good terms.')] },
      { heading: 'Himawari trains', text: [p('Inside her own mind, Himawari trains with Kurama, who presses her on her chakra control.')] },
      { heading: 'The offer', text: [p('Momoshiki reappears to Boruto. Boruto proposes a pact: if Momoshiki helps him defeat Jura, Boruto will give up his body.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Proposes the pact', text: [p('He offers the very thing the Karma was always after, in exchange for the power to stop Jura.')] },
      { id: 'momoshiki-otsutsuki', role: 'Returns in Boruto’s mind', text: [p('The Ōtsutsuki whose Karma Boruto carries speaks with him again.')] },
      { id: 'konohamaru-sarutobi', role: 'Revives Moegi', text: [p('He brings back his old teammate with the bulb of the Shinju he betrayed.')] },
      { id: 'moegi-kazamatsuri', role: 'Freed from her tree' },
      { id: 'sarada-uchiha', role: 'Talks with Sumire' },
      { id: 'sumire-kakei', role: 'Talks with Sarada' },
    ],
    causes: [
      { kind: 'immediate', text: 'Jura has shown he is stronger than Boruto and Kawaki.' },
      { kind: 'circumstance', text: 'Matsuri’s defeat in the Sand left her Thorn Soul Bulb in Konoha’s hands.' },
    ],
    consequences: [p('Boruto’s Karma becomes a weapon he can use with Momoshiki’s consent, at a price still to be paid.', tbv(29))],
    significance: [p('For the whole series the Karma has been the threat that Boruto would be replaced. Here Boruto chooses to bargain with it, which changes the question from whether Momoshiki returns to when.')],
    concepts: [
      { term: 'Thorn Soul Bulb', id: 'thorn-soul-bulb', text: 'What a defeated Shinju leaves; it can return a person from the tree they became.' },
      { term: 'Karma', id: 'karma', text: 'Momoshiki’s mark on Boruto, through which he could be reborn.' },
    ],
    takeaways: [
      p('Konohamaru revives Moegi with Matsuri’s Thorn Soul Bulb.'),
      p('Sarada and Sumire speak openly about Boruto.'),
      p('Boruto offers Momoshiki his body in exchange for help against Jura.'),
    ],
    references: {
      chapters: [{ series: 'tbv', from: 25, note: '“Those Girls”', precision: 'chapter', status: 'partial' }],
    },
    provenance: [
      { source: 'soapcentral', covers: 'Chapter 25 plot, from search-result summaries agreeing across several sites', status: 'partial' },
      { source: 'wp-chapters', covers: 'Chapter 25 title only', status: 'partial' },
    ],
    research: ['Chapter 25 was not read in any full recap (Sportskeeda refused the request); the account rests on summaries that agree with each other. Confirm Himawari’s training scene and the exact terms of the offer.'],
  },
  {
    id: 'kobu-inquiry',
    category: 'upheaval',
    summary: [p('Konoha is attacked from inside its own country. A court official arrives to hunt a traitor and looks hard at Shikamaru. At the same time Daemon discovers that two girls are immune to his sister’s charm — and Kashin Koji starts preparing Inojin for an enemy that has not yet arrived.')],
    background: [p('Shikamaru leads Konoha while protecting Boruto in secret, and the village keeps Eida and Daemon close. Everyone who sees Eida falls for her — almost everyone.')],
    happened: [
      { heading: 'The envoy', text: [p('Kobu, the Fire Daimyō’s chief advisor, comes to Konoha to find a mole. Shikamaru is called before the village elders and keeps his post (chapter 26).')] },
      { heading: 'Daemon’s question', text: [p('Daemon seizes Sarada and Sumire, because Eida’s charm has no hold on them. Eida says that she must, without knowing it, have wished them free of it (chapters 26–27).')] },
      { heading: 'Preparations', text: [p('Kashin Koji foresees the Shinju Mamushi reaching Konoha and says Inojin is the key: Inojin must master a mind-linking technique in two days. Boruto asks Sumire to upgrade his sword (chapter 27).')] },
    ],
    people: [
      { id: 'kobu', role: 'Leads the inquiry', text: [p('An outsider with authority over the village, looking for the traitor in Shikamaru’s circle.')] },
      { id: 'shikamaru-nara', role: 'Under suspicion', text: [p('He is hiding more than one secret and must keep the court satisfied.')] },
      { id: 'daemon', role: 'Seizes Sarada and Sumire' },
      { id: 'eida', role: 'Explains her charm' },
      { id: 'sarada-uchiha', role: 'Unaffected by the charm' },
      { id: 'sumire-kakei', role: 'Unaffected by the charm' },
      { id: 'kashin-koji', role: 'Foresees Mamushi' },
      { id: 'inojin-yamanaka', role: 'Begins his training' },
      { id: 'boruto-uzumaki', role: 'Asks Sumire to upgrade his sword' },
    ],
    places: [{ id: 'konoha', role: 'Konohagakure' }],
    causes: [{ kind: 'circumstance', text: 'Shikamaru is protecting Boruto while the court suspects a traitor in Konoha.' }],
    consequences: [p('Inojin learns the technique that will decide the fight with Mamushi.', tbv(33))],
    significance: [p('Two Blue Vortex adds a political front: Konoha’s leader is now under pressure from his own country, not only from the Shinju. It also answers why Sarada and Sumire remembered the truth after Omnipotence.')],
    concepts: [{ term: 'Eida’s charm', id: 'eida-charm', text: 'Nearly everyone who sees Eida falls for her; Sarada and Sumire do not.' }],
    takeaways: [
      p('Kobu arrives to find a mole; Shikamaru is under suspicion.'),
      p('Eida’s charm does not affect Sarada and Sumire, by her own unknowing wish.'),
      p('Koji foresees Mamushi and prepares Inojin.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 26, note: '“Those Like-Minded” — Kobu arrives; Daemon seizes Sarada and Sumire', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 27, note: '“Bet Your Life On It” — Eida’s explanation; Inojin’s task', precision: 'chapter', status: 'partial' },
      ],
    },
    provenance: [{ source: 'geekiary', covers: 'Chapters 26 and 27, one review each', status: 'partial' }],
    research: ['Only one review per chapter. The name Kobu appears as “Kubo” in one search summary; the reviews use Kobu.'],
  },
  {
    id: 'mamushi-assault',
    category: 'conflict',
    summary: [p('The Shinju Mamushi comes to Konoha not as one enemy but as hundreds, then a thousand. The village fights it sector by sector with every ninja it has — and in the end it is not the strongest of them who wins, but Inojin, who realises the swarm has only one mind.')],
    background: [p('Kashin Koji foresaw the attack and had Inojin learn a mind-linking technique. Sumire has upgraded Boruto’s sword. Eida, whom every copy will want, is in the village.')],
    happened: [
      { heading: 'Receivers', text: [p('Inojin links ninja across Konoha into a network that can sense Mamushi’s copies. Eight are found at first; teams take sectors, and Boruto teleports between them (chapter 28).')] },
      { heading: 'The Karma unsealed', text: [p('Boruto activates his Karma and absorbs the copies’ fire. Momoshiki accepts a deal that lets Boruto use it without being taken over, for now (chapters 28–29).')] },
      { heading: 'Every ninja', text: [p('Shikadai binds copies with shadow nets and cages, Chōchō throws them, and Himawari fires a Tailed Beast Bomb away from the houses. Kawaki returns upgraded by Amado (chapters 29–30).')] },
      { heading: 'Bait', text: [p('The copies multiply past a hundred, then two hundred. Shikamaru’s plan uses Eida as bait and lets Daemon loose on the copies that come for her. Sarada’s Ōhirume destroys many, and she collapses with a bleeding eye; Kawaki overheats and falls (chapters 31–32).')] },
      { heading: 'One mind', text: [p('Inojin realises the copies share one consciousness. With Shikadai holding one still, he enters it with the Mind Transfer and freezes them all, so they can be destroyed. He collapses, and Himawari heals him (chapter 33).')] },
    ],
    people: [
      { id: 'inojin-yamanaka', role: 'Ends the swarm', text: [p('The quiet member of the Ino–Shika–Chō becomes the one who saves the village.')] },
      { id: 'mamushi', role: 'The attacker' },
      { id: 'boruto-uzumaki', role: 'Uses his Karma', text: [p('He fights with Momoshiki’s power at Momoshiki’s sufferance.')] },
      { id: 'momoshiki-otsutsuki', role: 'Agrees to the pact' },
      { id: 'shikadai-nara', role: 'Shadow nets and cages' },
      { id: 'chocho-akimichi', role: 'Fights the copies' },
      { id: 'himawari-uzumaki', role: 'Tailed Beast Bomb' },
      { id: 'kawaki', role: 'Overheats in the fight' },
      { id: 'mitsuki', role: 'Fights the copies' },
      { id: 'sarada-uchiha', role: 'Collapses after Ōhirume' },
      { id: 'daemon', role: 'Destroys copies' },
      { id: 'eida', role: 'Used as bait' },
      { id: 'shikamaru-nara', role: 'Plans the defence' },
      { id: 'kashin-koji', role: 'Prepared Inojin' },
      { id: 'sumire-kakei', role: 'Upgrades Boruto’s sword' },
    ],
    places: [{ id: 'konoha', role: 'The battlefield' }],
    causes: [
      { kind: 'immediate', text: 'Mamushi reaches Konoha, as Koji foresaw.' },
      { kind: 'motivation', text: 'The copies are drawn to Eida, which is why she can be used as bait.', interpretation: true },
    ],
    consequences: [
      p('Sarada’s eyes are damaged by overuse of the Mangekyō.'),
      p('Code’s mark is found on the tree Mamushi came from.', tbv(34)),
    ],
    significance: [p('The first Shinju attack on Konoha since Boruto’s return is won by the village together, and decided by the new generation’s inherited clan techniques rather than by its strongest fighters. It also shows the price of the Mangekyō and of Boruto’s bargain.')],
    concepts: [
      { term: 'Division', id: 'shinju-division', text: 'Mamushi’s copies share chakra and one mind; more copies means less thought each.' },
      { term: 'Mind Transmission', id: 'mind-transmission', text: 'Inojin’s network of linked “receivers”.' },
      { term: 'Mind Transfer', id: 'mind-transfer', text: 'The Yamanaka technique that takes over a body.' },
    ],
    takeaways: [
      p('Mamushi’s copies swarm Konoha in growing numbers.'),
      p('Boruto uses his Karma with Momoshiki’s consent.'),
      p('Sarada’s Ōhirume costs her consciousness and damages her eye.'),
      p('Inojin takes control of the swarm’s shared mind and ends the attack.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 28, note: '“New Powers” — the network; the sword; the Karma', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 29, note: '“Pest Control” — Momoshiki’s deal', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 30, note: '“All Them Nuisances” — Tailed Beast Bomb', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 31, note: '“Shut Up” — Sarada’s Mangekyō strain', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 32, note: '“Dancing with the Devil” — Daemon; Sarada collapses', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 33, note: '“Shattering Futures” — Inojin ends the swarm', precision: 'chapter', status: 'partial' },
      ],
    },
    provenance: [
      { source: 'geekiary', covers: 'Chapters 28–30', status: 'partial' },
      { source: 'soapcentral', covers: 'Chapter 31', status: 'partial' },
      { source: 'animeexplained', covers: 'Chapters 32–33', status: 'partial' },
    ],
    research: [
      'One review calls Boruto’s scarred right eye a Byakugan in chapter 29; others call it the Jōgan, speculatively. Not written into the catalogue.',
      'A side plot (Inojin moving Kobu through a frog’s Mind Transfer, chapter 30) is reported by one review only and left out.',
      'Chapter 33’s title is “Shattering Futures” on the listing and “A Broken Future” in one spoiler post.',
    ],
  },
  {
    id: 'code-pulled-from-the-tree',
    category: 'aftermath',
    summary: [p('After the swarm, the trail leads to Code. His mark is on the tree Mamushi grew from, and Boruto goes after him there and drags him out with Uzuhiko. Code gets away. Back in the village, Sarada learns what the battle cost her eyes.')],
    background: [p('Code has been working with the Shinju since he bound the Ten-Tails, and his marks let him move wherever he has left one.')],
    happened: [
      { heading: 'The mark on the tree', text: [p('Boruto finds Code’s Claw Mark on the tree Mamushi came from. He explains that a Thorn Soul Bulb decays within minutes, so the people held by a Shinju would die with it.')] },
      { heading: 'Uzuhiko', text: [p('Boruto pulls Code out with Rasengan Uzuhiko. Code escapes.')] },
      { heading: 'The cost', text: [p('Konohamaru carries Sarada to hospital. She wakes unable to see clearly, and Sakura warns her about overusing the Mangekyō.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Pursues Code' },
      { id: 'code', role: 'Escapes' },
      { id: 'sarada-uchiha', role: 'Her sight suffers' },
      { id: 'sakura-uchiha', role: 'Warns her', text: [p('As a medical ninja and an Uchiha by marriage, she knows what the Mangekyō takes.')] },
      { id: 'konohamaru-sarutobi', role: 'Carries Sarada to hospital' },
      { id: 'mamushi', role: 'His tree' },
    ],
    causes: [{ kind: 'immediate', text: 'The end of the swarm reveals where Code has been.' }],
    consequences: [p('Code is still free, and Boruto needs a way to reach him.')],
    significance: [p('A short chapter that turns the story back to Code, and makes the Mangekyō’s cost personal for Sarada.')],
    concepts: [{ term: 'Claw Marks', id: 'claw-marks', text: 'Code’s marks, through which he can move.' }],
    takeaways: [
      p('Code’s mark is on Mamushi’s tree; Boruto pulls him out with Uzuhiko, but Code escapes.'),
      p('Sarada’s sight is damaged; Sakura warns her about the Mangekyō.'),
    ],
    references: {
      chapters: [{ series: 'tbv', from: 34, note: '“Used to It”', precision: 'chapter', status: 'partial' }],
    },
    provenance: [{ source: 'animeexplained', covers: 'Chapter 34 (one spoiler write-up)', status: 'partial' }],
    research: [
      'The spoiler post says Boruto went to the Kara dimension and that the soul of the tree’s original victim “burns away”; both single-source, left out.',
      'Chapter 34’s title is “Used to It” on the listing and “I’m Used to It Now” in one spoiler post.',
    ],
  },
  {
    id: 'amado-seizes-koji',
    category: 'upheaval',
    summary: [p('Two plans move at once. Amado, who has always had his own aims, kidnaps Kashin Koji and takes his foresight for himself. Boruto’s plan to reach Code needs someone Code will take — and Sarada lets herself be that person.')],
    background: [p('Code escaped, and only someone he carries off can lead Boruto to him. Koji’s foresight has been guiding Boruto since the time skip.')],
    happened: [
      { heading: 'Jura and Hidari', text: [p('Among the Shinju, Jura and Hidari talk (chapter 35).')] },
      { heading: 'Amado’s move', text: [p('Amado copies Koji’s toads, reaches him through Kawaki and Inojin, and kidnaps him. He alters Koji’s foresight so that the visions come more often and he can see them himself. Amado says he wants to bring back his dead daughter (chapters 35–36).')] },
      { heading: 'Taken', text: [p('Boruto explains his plan to Sarada: be taken, so that he can follow. Code appears to her, takes the teleport tokens and carries her off. Koji warns Boruto the plan will fail (chapter 36).')] },
      { heading: 'At court', text: [p('Kobu pushes to strip Shikamaru of the Hokage’s title.')] },
    ],
    people: [
      { id: 'amado', role: 'Kidnaps Koji', text: [p('The scientist acts for himself again; his stated aim is his daughter.')] },
      { id: 'kashin-koji', role: 'Taken' },
      { id: 'kawaki', role: 'Amado works through him' },
      { id: 'sarada-uchiha', role: 'Taken by Code', text: [p('She goes knowingly, as part of Boruto’s plan.')] },
      { id: 'code', role: 'Takes Sarada' },
      { id: 'boruto-uzumaki', role: 'Plans the rescue' },
      { id: 'kobu', role: 'Moves against Shikamaru' },
      { id: 'shikamaru-nara', role: 'Under pressure' },
      { id: 'jura', role: 'Talks with Hidari' },
      { id: 'hidari', role: 'Back with Jura' },
    ],
    causes: [{ kind: 'immediate', text: 'Code escaped, and Boruto needs a way to his hideout.' }],
    consequences: [p('Sarada is in the Shinju hideout with Code.', tbv(37))],
    significance: [p('Amado’s kidnapping shows that the alliance protecting Boruto is not one alliance at all. Sarada’s choice puts her at the centre of the next fight by her own decision.')],
    concepts: [{ term: 'Koji’s foresight', id: 'koji-foresight', text: 'Koji’s visions of possible futures, which Amado now shares.' }],
    takeaways: [
      p('Amado kidnaps Koji and taps his foresight; his aim is to revive his daughter.'),
      p('Sarada lets Code take her so Boruto can follow.'),
      p('Kobu moves to remove Shikamaru as Hokage.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 35, note: '“Cute”', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 36, note: '“Parental Love” — Koji taken; Sarada taken', precision: 'chapter', status: 'partial' },
      ],
    },
    provenance: [{ source: 'geekiary', covers: 'Chapters 35–36, one combined review', status: 'partial' }],
    research: ['The review says Jura revived Hidari from his Thorn Bulb; single-source, left out. Amado’s daughter is named only as his motive.'],
  },
  {
    id: 'rescue-of-sarada',
    category: 'conflict',
    summary: [p('In the Shinju’s hideout, Sarada is caught between Code and Hidari. Then Boruto arrives, and the two of them fight Code together — her Ōhirume pulling him in, his Uzuhiko landing — before getting out. In Konoha, the struggle over who leads the village sharpens, and Kawaki makes his intentions plain.')],
    background: [p('Sarada let Code take her so that Boruto could follow. Koji, in Amado’s hands, has warned that the plan will fail.')],
    happened: [
      { heading: 'Code and Hidari', text: [p('Code brings Sarada to the hideout. Hidari tries to kill her with a Chidori; Code stops him, and the two fight (chapter 37).')] },
      { heading: 'In Konoha', text: [p('Shikamaru asks the bookseller Furuta to keep Jura busy. Kobu proposes replacing the acting Hokage with Konohamaru (chapters 37–38).')] },
      { heading: 'Boruto arrives', text: [p('Sarada strikes Code with a Great Fireball. Boruto teleports in and cuts Code across the mouth (chapter 38).')] },
      { heading: 'Together', text: [p('Sarada’s Ōhirume drags Code toward its centre and Boruto’s Rasengan Uzuhiko lands. Boruto teleports out with Sarada, and Koji tells them to return to Konoha so she can be treated. Code is left badly hurt (chapter 39).')] },
      { heading: 'At dinner', text: [p('Himawari insists that the Boruto she knows did nothing wrong. Kawaki says he will kill him. Elsewhere, Furuta asks Jura to kill Boruto (chapter 39).')] },
    ],
    people: [
      { id: 'sarada-uchiha', role: 'Held, then fights back' },
      { id: 'boruto-uzumaki', role: 'Comes for her' },
      { id: 'code', role: 'Struck by both' },
      { id: 'hidari', role: 'Fights Code', text: [p('He wants Sarada for himself rather than as Code’s bait.')] },
      { id: 'jura', role: 'Kept away' },
      { id: 'furuta', role: 'Delays Jura' },
      { id: 'shikamaru-nara', role: 'Under pressure' },
      { id: 'kobu', role: 'Proposes a new Hokage' },
      { id: 'konohamaru-sarutobi', role: 'Proposed as Hokage' },
      { id: 'kawaki', role: 'Vows to kill Boruto' },
      { id: 'himawari-uzumaki', role: 'Believes in Boruto' },
      { id: 'kashin-koji', role: 'Guides the escape' },
    ],
    places: [{ id: 'shinju-hideout', role: 'Where Sarada is held' }],
    causes: [{ kind: 'immediate', text: 'Sarada was taken by Code as part of Boruto’s plan.' }],
    consequences: [p('Sarada is back in Konoha needing treatment. Code is badly hurt and his fate is open. The proposal to replace Shikamaru stands.')],
    significance: [p('The first time Boruto and Sarada fight side by side as equals in Two Blue Vortex, with their two signature techniques combined. It also brings Code, the first part’s last villain, close to his end.')],
    concepts: [
      { term: 'Ōhirume', id: 'ohirume', text: 'Sarada’s Mangekyō power.' },
      { term: 'Rasengan Uzuhiko', id: 'rasengan-uzuhiko', text: 'Boruto’s Rasengan that keeps acting on its target.' },
    ],
    takeaways: [
      p('Hidari tries to kill Sarada; Code stops him and they fight.'),
      p('Boruto arrives; he and Sarada hit Code with Ōhirume and Uzuhiko, then escape.'),
      p('Kobu proposes Konohamaru as Hokage in Shikamaru’s place.'),
      p('Kawaki vows to kill Boruto; Himawari defends him.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 37, note: '“Trust” — Code and Hidari', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 38, note: '“Follow Your Heart” — Boruto arrives', precision: 'chapter', status: 'partial' },
        { series: 'tbv', from: 39, note: '“Slaughter Him” — the combined attack', precision: 'chapter', status: 'partial' },
      ],
    },
    provenance: [
      { source: 'animeexplained', covers: 'Chapters 37–38 (spoiler write-ups)', status: 'partial' },
      { source: 'ch39-reviews', covers: 'Chapter 39, three reviews in agreement on the main fight', status: 'partial' },
    ],
    research: [
      'Code’s state at the end of chapter 39 is disputed between reviews (torn apart / recovering / near death). Do not state an outcome until chapter 40.',
      'Chapter 37’s title is “Trust” on the listing and in one review, “Belief in Him” in a spoiler post.',
      'The Konohamaru proposal is a proposal only; one headline wrongly calls him the Ninth Hokage.',
    ],
  },
];

export const VORTEX_LATE_COVERED_THROUGH = 39;
