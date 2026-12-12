import { G, p, tbv } from '../../kit.ts';
import type { ChronicleArticle } from '../schema.ts';

/**
 * Boruto: Two Blue Vortex, volumes 1–6 (chapters 1–24).
 * Research: Wikipedia chapter list (Two Blue Vortex section, read in full for
 * volumes 1–6) and the Part II plot of the Boruto article, read 7 December
 * 2026. Chapters 25–39 are listed by title only and are not written up.
 */
export const vortexEra: ChronicleArticle[] = [
  {
    id: 'borutos-return',
    category: 'upheaval',
    summary: [p('Three years after Omnipotence, Code’s monsters are turning Konoha’s people into trees, and the village believes Boruto murdered his parents. Then Boruto appears in the sky above it — older, trained, armed with a new Rasengan — and drives Code back. He is still a fugitive, and what he finds when he pursues Code is worse than Code: the Ten-Tails has learned to think.')],
    background: [
      p('Three years have passed. Naruto and Hinata lie unconscious in the dimension where Kawaki sealed them. Shikamaru is leading the village as Hokage. Boruto, remembered by almost everyone as the one who attacked his family, is under an order of execution.'),
      p('Sarada, one of the few who remember the truth, has been trying and failing to get that order lifted. Code has been searching for Boruto for two years.'),
    ],
    happened: [
      { heading: 'The Claw Grimes', text: [p('Code’s creatures, the Claw Grimes, swarm Konoha. People they devour are turned into comatose trees (chapters 1–2).')] },
      { heading: 'Boruto', text: [p('Boruto appears above the village, cuts through the Claw Grimes and hits Code with his new technique, Rasengan Uzuhiko, which damages him from within and leaves him reeling. Boruto threatens to kill Code unless he calls the creatures off (chapter 3, “Uzuhiko”).')] },
      { heading: 'Kawaki intervenes', text: [p('Kawaki attacks Boruto, and Code teleports away. But Boruto has left a scout toad on him, and follows with the Flying Raijin.')] },
      { heading: 'Four from the tree', text: [p('Where Code has gone, Boruto meets four beings grown from a Divine Tree, one of whom resembles Sasuke. They say they evolved from the Claw Marks. Boruto has to escape (chapter 4, “The Awakening”).')] },
      { heading: 'A new teacher', text: [p('Kashin Koji scolds him for the risk. Boruto learns that Sasuke is trapped inside a tree nearby.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Returns', text: [p('Older and harder after three years on the run, trained by Sasuke and then by Koji. He comes back to protect the village that wants him dead.')] },
      { id: 'code', role: 'Attacks Konoha', text: [p('He has turned the Ten-Tails into an army, and has been hunting Boruto for two years.')] },
      { id: 'kawaki', role: 'Attacks Boruto', text: [p('Living as Naruto’s son in everyone’s memory, he attacks Boruto on sight — and lets Code escape.')] },
      { id: 'sarada-uchiha', role: 'Still believes him', text: [p('She has spent three years trying to clear Boruto’s name.')] },
      { id: 'shikamaru-nara', role: 'Leads the village', text: [p('Leading Konoha in Naruto’s absence; the order against Boruto stands under him.')] },
      { id: 'kashin-koji', role: 'Boruto’s new teacher', text: [p('Kara’s former Inner now trains and watches over Boruto.')] },
      { id: 'sasuke-uchiha', role: 'Trapped in a tree', text: [p('Boruto’s teacher has been encased in a Divine Tree.')] },
    ],
    places: [{ id: 'konoha', role: 'Under attack', text: [p('A village under siege by Code’s creatures, with its people being turned into trees.')] }],
    causes: [
      { kind: 'immediate', text: 'Code’s Claw Grimes attack Konoha.' },
      { kind: 'long-term', text: 'Omnipotence made Boruto a fugitive; Code bound the Ten-Tails at the end of the first part.' },
    ],
    consequences: [
      p('Boruto is back, but still hunted.'),
      p('The beings from the Divine Tree — the Shinju — become the new threat.', G.shinju),
    ],
    significance: [
      p('The opening of Two Blue Vortex re-introduces its hero the way the first part introduced his father’s legend: seen from below, arriving when the village is helpless. The difference is that Konoha thinks he is its enemy.'),
      p('It also reveals the shape of the new part’s threat. Code is no longer the end of the line; what he bound has started to become something with a will of its own.'),
    ],
    concepts: [
      { term: 'Rasengan Uzuhiko', id: 'rasengan-uzuhiko', text: 'Boruto’s new Rasengan, which damages its target from within.' },
      { term: 'Claw Grimes', text: 'Monsters Code commands, born of the Ten-Tails. Those they devour become comatose trees.' },
      { term: 'Divine Tree', text: 'The tree the Ōtsutsuki plant to grow chakra fruit. The Ten-Tails is bound up with it.' },
      { term: 'Flying Raijin', text: 'A space-time technique for moving instantly to a marked point; Boruto uses it to pursue Code.' },
      { term: 'Daikokuten', id: 'daikokuten', text: 'The dimension where Naruto and Hinata are held.' },
    ],
    takeaways: [
      p('Three years after Omnipotence, Boruto is a fugitive under an execution order.'),
      p('Code’s Claw Grimes attack Konoha and turn people into trees.'),
      p('Boruto returns, beats back Code with Rasengan Uzuhiko, and pursues him.'),
      p('He finds four beings grown from a Divine Tree; Sasuke is trapped in a tree.'),
      p('Kashin Koji is now Boruto’s mentor.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 1, note: '“Boruto” — three years later; the Claw Grimes attack', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 2, note: '“Tree”', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 3, note: '“Uzuhiko” — Boruto’s new Rasengan', precision: 'chapter', status: 'listed' },
        { series: 'tbv', from: 4, note: '“The Awakening” — the four Divine Tree beings', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex volume 1: chapter titles and summary', status: 'listed' },
      { source: 'wp-boruto', covers: 'Part II plot: Daikokuten, Code’s attack, Koji as mentor', status: 'listed' },
    ],
  },
  {
    id: 'shinju-awaken',
    category: 'revelation',
    summary: [p('The Ten-Tails Code bound has evolved into beings that think and speak: the Shinju, born from the Divine Tree. One of them has encased Sasuke in a tree. Boruto confronts Code again with a stronger Rasengan — and Mitsuki, believing the rewritten history, attacks Boruto as his greatest enemy.')],
    background: [p('Boruto has escaped the four Divine Tree beings and knows Sasuke is trapped. He has spent three years training with Sasuke, and he has come back for Code.')],
    happened: [
      { heading: 'Three years', text: [p('The story shows the three years Boruto trained with Sasuke after leaving the village (chapter 6, “Three Years”).')] },
      { heading: 'Sentient trees', text: [p('The Ten-Tails has evolved into sentient beings born from the Claw Grimes. Boruto confronts Code again and shows a stronger Rasengan Uzuhiko (chapters 5–8).')] },
      { heading: 'Mitsuki', text: [p('Mitsuki now treats Boruto as his greatest enemy and attacks him.')] },
      { heading: 'Sasuke', text: [p('One of the Divine Tree beings has immobilised Sasuke and encased him.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Faces them', text: [p('Fighting Code and a new kind of enemy at once, and now fought by a former teammate.')] },
      { id: 'jura', role: 'Among them', text: [p('One of the Divine Tree beings, and the leader of the Shinju.')] },
      { id: 'sasuke-uchiha', role: 'Encased in a tree', text: [p('Taken out of the story by a Divine Tree being, at the moment Boruto most needs him.')] },
      { id: 'mitsuki', role: 'Turns on Boruto', text: [p('Mitsuki once chose Boruto as the person to follow. Under Omnipotence he sees him as his greatest enemy.')] },
      { id: 'code', role: 'Their origin', text: [p('The Ten-Tails he bound has become something he does not control.')] },
    ],
    groups: [{ id: 'shinju', role: 'Awaken', text: [p('Humanoid beings grown from the Divine Tree, each with a will of its own. They are the defining enemies of Two Blue Vortex.')] }],
    causes: [
      { kind: 'immediate', text: 'Boruto pursues Code after the attack on Konoha.' },
      { kind: 'long-term', text: 'Code bound the Ten-Tails; what came from it began to evolve.' },
    ],
    consequences: [
      p('Two of the Shinju, Jura and Hidari, come to Konoha.', tbv(12)),
    ],
    significance: [p('This is where Two Blue Vortex replaces Kara’s story with its own. The enemy is no longer an organisation or an Ōtsutsuki trying to live; it is a new kind of being, made from the same tree as chakra itself, learning what it wants.')],
    concepts: [
      { term: 'Shinju', id: 'shinju', text: 'Beings grown from the Divine Tree, each with a will of its own.' },
      { term: 'Ten-Tails', text: 'The beast Code bound. It has evolved into the Shinju.' },
    ],
    takeaways: [
      p('The Ten-Tails has evolved into sentient Divine Tree beings, the Shinju.'),
      p('Boruto confronts Code again with a stronger Rasengan Uzuhiko.'),
      p('Mitsuki attacks Boruto as his enemy.'),
      p('Sasuke is immobilised and encased by a Divine Tree being.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 5, to: 8, note: 'Volume 2 — “Target”, “Three Years”, “The Whereabouts of the Sun”, “It Doesn’t Matter”', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Two Blue Vortex volume 2: chapter titles and summary', status: 'listed' }],
    research: ['The Part II plot also has Boruto reuniting with Sarada and Sumire and keeping watch over Sasuke’s tree, without chapter numbers; placed nowhere until pinned.'],
  },
  {
    id: 'himawari-and-kurama',
    category: 'revelation',
    summary: [p('Two of the Shinju, Jura and Hidari, come to Konoha looking for Naruto, and Himawari steps forward to stop them. Jura senses something inside her: Kurama, the Nine-Tails, reborn. Himawari meets Kurama and fights in Tailed Beast Mode until her brother arrives.')],
    background: [
      p('Kurama died after the battle with Isshiki, its chakra spent on Baryon Mode. Naruto lies sealed away.'),
      p('Himawari, Naruto’s daughter, once wondered about becoming a shinobi.'),
    ],
    happened: [
      { heading: 'Jura and Hidari', text: [p('Jura and Hidari, who carries Sasuke’s chakra, come to Konoha and target Himawari (chapter 9, “Nine Tails”).')] },
      { heading: 'Reborn', text: [p('Jura senses Kurama reborn inside Himawari. She loses consciousness and meets Kurama’s spirit.')] },
      { heading: 'Tailed Beast Mode', text: [p('Himawari transforms in Tailed Beast Mode and fights Jura (chapters 10–11, “Kernel” and “True Power”).')] },
      { heading: 'Boruto', text: [p('Boruto rescues her and confronts Hidari. The remains of defeated Shinju condense into a Thorn Soul Bulb, and the fight turns to those remains (chapter 12, “Thorn Soul Bulb”).')] },
    ],
    people: [
      { id: 'himawari-uzumaki', role: 'Kurama’s new host', text: [p('The youngest Uzumaki becomes the bearer of the Nine-Tails her father carried.')] },
      { id: 'kurama', role: 'Reborn', text: [p('The partner Naruto lost returns, inside his daughter.')] },
      { id: 'jura', role: 'Senses Kurama', text: [p('The Shinju leader recognises the Nine-Tails in Himawari.')] },
      { id: 'hidari', role: 'Comes with Jura', text: [p('A Shinju who carries Sasuke’s chakra.')] },
      { id: 'boruto-uzumaki', role: 'Rescues his sister', text: [p('A fugitive protecting a family that does not remember him.')] },
    ],
    groups: [{ id: 'shinju', role: 'The attackers', text: [p('Their hunt for Naruto brings them to his daughter instead.')] }],
    places: [{ id: 'konoha', role: 'Konohagakure', text: [p('The Shinju come to the village directly.')] }],
    causes: [
      { kind: 'immediate', text: 'Jura and Hidari come to Konoha looking for Naruto.' },
      { kind: 'motivation', text: 'Himawari chooses to stand against them.' },
    ],
    consequences: [p('Jura strikes back at Boruto from a distance, badly wounding him.', tbv(16))],
    significance: [
      p('Kurama’s death was the heaviest cost of the battle with Isshiki; its rebirth in Himawari is the biggest reversal in Two Blue Vortex so far. It makes Himawari a central figure and gives the Shinju a reason to come after the Uzumaki.'),
      p('It also passes the Nine-Tails to a new generation, as the Rasengan and the Sharingan were passed before it.'),
    ],
    concepts: [
      { term: 'Tailed Beast Mode', text: 'A state in which a tailed beast’s host draws directly on its power and form.' },
      { term: 'Thorn Soul Bulb', text: 'What defeated Shinju leave behind, condensed from their remains.' },
      { term: 'Jinchūriki', text: 'A person in whom a tailed beast is sealed. Naruto was Kurama’s; Himawari now carries it.' },
    ],
    takeaways: [
      p('Jura and Hidari come to Konoha and target Himawari.'),
      p('Kurama is reborn inside Himawari.'),
      p('Himawari fights in Tailed Beast Mode; Boruto rescues her.'),
      p('Defeated Shinju leave a Thorn Soul Bulb.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 9, note: '“Nine Tails”', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 10, to: 11, note: '“Kernel”, “True Power” — Kurama and Tailed Beast Mode', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 12, note: '“Thorn Soul Bulb”', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex volume 3: chapter titles and summary', status: 'listed' },
      { source: 'wp-boruto', covers: 'Part II plot: Jura and Hidari look for Naruto; Himawari opposes them', status: 'listed' },
    ],
  },
  {
    id: 'boruto-captured',
    category: 'upheaval',
    summary: [p('A strike from Jura leaves Boruto badly wounded and in Konoha’s hands. Flashbacks show the years behind his new power — training with Kashin Koji, who gave him a tool and steered him with his prescience. In custody, Boruto has to convince Shikamaru of the truth, while in the Hidden Sand a Shinju strikes at Gaara.')],
    background: [p('Boruto is still under an execution order. Shikamaru, leading the village, has never believed him.')],
    happened: [
      { heading: 'Wounded', text: [p('Jura’s long-range attack badly wounds Boruto (chapter 13).')] },
      { heading: 'Prescience', text: [p('In flashbacks Boruto recalls his exile and his training with Kashin Koji, who gave him a scientific tool and guided him with Jippō — Koji’s own prescience, the power to see what is coming (chapter 13, “Prescience”).')] },
      { heading: 'Suna', text: [p('A Shinju attacks the Fifth Kazekage, Gaara, in the Hidden Sand; his subordinates, among them his adopted son Shinki, defend him.')] },
      { heading: 'Interrogation', text: [p('Konoha captures Boruto. Shikamaru interrogates him, and Boruto has to convince him while keeping back what he knows about the Divine Trees’ motives (chapters 14–16).')] },
      { heading: 'In secret', text: [p('Once Shikamaru learns the truth, the two agree to work together in secret until Kawaki’s crimes can be exposed: Boruto is still officially a criminal.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Captured', text: [p('Wounded and in the hands of the village that wants him dead, he has to win with words.')] },
      { id: 'shikamaru-nara', role: 'Interrogates him', text: [p('The village’s strategist has to judge the boy everyone remembers as a traitor.')] },
      { id: 'jura', role: 'Wounds him', text: [p('He reaches Boruto from far away.')] },
      { id: 'kashin-koji', role: 'Trained him', text: [p('Seen in flashback as the teacher who gave Boruto his tool and guided him with his foresight.')] },
      { id: 'gaara', role: 'Attacked in Suna', text: [p('The Kazekage becomes a Shinju target.')] },
      { id: 'shinki', role: 'Defends Gaara', text: [p('Fights to protect his adoptive father.')] },
    ],
    places: [{ id: 'sunagakure', role: 'Where Gaara is attacked', text: [p('The Hidden Sand becomes the next battlefield.')] }],
    causes: [{ kind: 'immediate', text: 'Jura’s strike leaves Boruto unable to escape capture.' }],
    consequences: [p('Konoha sends Sarada, Mitsuki and Konohamaru to defend the Sand.', tbv(24))],
    significance: [p('The arc turns Boruto’s fugitive story into a quiet alliance. Shikamaru is the first person in power who knows the truth, which changes what Boruto can do from the shadows.')],
    concepts: [{ term: 'Jippō', id: 'koji-foresight', text: 'Prescience: Koji’s ability to foresee what is coming, which he uses to guide Boruto.' }],
    takeaways: [
      p('Jura’s attack badly wounds Boruto, and Konoha captures him.'),
      p('Koji trained Boruto, gave him a tool and guided him with Jippō, his prescience.'),
      p('A Shinju attacks Gaara in Suna.'),
      p('Shikamaru interrogates Boruto; once he knows the truth, they work together in secret.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 13, note: '“Prescience” — the wound; Koji’s training', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 14, to: 16, note: '“Duty”, “A Vibrant Life”, “The Singularity of Fate” — Suna; the interrogation', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex volume 4: chapter titles and summary', status: 'listed' },
      { source: 'wp-boruto', covers: 'Part II plot: Shikamaru learns the truth; they work in secret', status: 'partial' },
    ],
    research: ['The plot summary does not say in which chapter Shikamaru and Boruto agree to work together; it is placed here as the natural end of the interrogation.'],
  },
  {
    id: 'battle-for-suna',
    category: 'conflict',
    summary: [p('In the Hidden Sand, Sarada, Mitsuki and Konohamaru fight two Shinju, Ryu and Matsuri, with a plan that exploits their childlike trust. Konohamaru must betray Matsuri, who has become attached to him. When her teammates are about to fall, Sarada’s Mangekyō Sharingan shows its power — Ōhirume, which bends space and time around attacks.')],
    background: [
      p('A Shinju has attacked Gaara. Konoha sends help to its ally.'),
      p('The Shinju are newly born and behave in some ways like infants: curious, attached, without guile.'),
    ],
    happened: [
      { heading: 'A plan of deceit', text: [p('Sarada, Mitsuki and Konohamaru fight alongside Sand shinobi to protect Gaara and Shinki. Their opponents are Ryu and Matsuri — Matsuri cloned from the likeness of Moegi, Konohamaru’s old teammate. The plan is to use the Shinju’s infant-like nature to lower their guard and kill them (chapters 17–18).')] },
      { heading: 'Konohamaru', text: [p('Matsuri behaves affectionately toward Konohamaru, and he has to betray her (chapters 19–20, “Konohamaru-chan” and “Because of Love”).')] },
      { heading: 'Ōhirume', text: [p('Sarada activates her Mangekyō Sharingan. Its power, named Ōhirume after the sun goddess, distorts space and time selectively, letting her warp or absorb attacks to save her teammates (chapter 21, “Mangekyō Sharingan”).')] },
      { heading: 'Boruto and Delta', text: [p('Boruto arrives and protects Konohamaru from Matsuri. Delta extracts the Konoha ninja (chapters 23–24).')] },
    ],
    people: [
      { id: 'sarada-uchiha', role: 'Mangekyō Sharingan', text: [p('The Uchiha heir reaches the Mangekyō — and uses it to protect, not to destroy.')] },
      { id: 'konohamaru-sarutobi', role: 'Betrays Matsuri', text: [p('He has to deceive a being that loves him and looks like his old friend.')] },
      { id: 'mitsuki', role: 'Konoha’s squad', text: [p('Part of the team sent to the Sand.')] },
      { id: 'boruto-uzumaki', role: 'Arrives to protect Konohamaru', text: [p('He shields his old team leader.')] },
      { id: 'gaara', role: 'Protected', text: [p('The Kazekage the mission exists to defend.')] },
      { id: 'shinki', role: 'Protected', text: [p('Defended alongside his father.')] },
      { id: 'delta', role: 'Extracts the Konoha ninja', text: [p('The former Kara Inner now works for Konoha’s side.')] },
    ],
    groups: [{ id: 'shinju', role: 'Ryu and Matsuri', text: [p('Two Shinju whose childlike nature is used against them.')] }],
    places: [{ id: 'sunagakure', role: 'The battlefield', text: [p('The fight takes place in the Land of Wind.')] }],
    others: [{ name: 'Ryu', role: 'A Shinju' }, { name: 'Matsuri', role: 'A Shinju in Moegi’s likeness' }],
    causes: [
      { kind: 'immediate', text: 'A Shinju attack on Gaara brings Konoha’s ninja to the Sand.' },
      { kind: 'motivation', text: 'The team sees the Shinju’s trust as the only weakness they can use.' },
    ],
    consequences: [p('Sarada now wields the Mangekyō Sharingan.')],
    significance: [
      p('Sarada’s Mangekyō is the Uchiha legacy reaching the next generation, and its first use is to save others. It establishes her as one of the major powers of Two Blue Vortex.'),
      p('The arc is also uncomfortable on purpose. To win, Konoha’s ninja must exploit beings that behave like children — the story asks what that costs the people who do it.'),
    ],
    concepts: [
      { term: 'Mangekyō Sharingan', id: 'sharingan', text: 'An advanced form of the Sharingan with powers unique to each user. Sarada’s is Ōhirume.' },
      { term: 'Ōhirume', text: 'Sarada’s Mangekyō power: selective distortion of space and time that warps or absorbs attacks.' },
    ],
    takeaways: [
      p('Sarada, Mitsuki and Konohamaru defend the Sand against Ryu and Matsuri.'),
      p('The plan exploits the Shinju’s childlike nature; Konohamaru must betray Matsuri.'),
      p('Sarada’s Mangekyō Sharingan awakens its power, Ōhirume.'),
      p('Boruto protects Konohamaru; Delta extracts the Konoha ninja.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 17, to: 20, note: 'Volume 5 — the plan, Ryu and Matsuri, Konohamaru’s betrayal', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 21, note: '“Mangekyō Sharingan” — Ōhirume', precision: 'chapter', status: 'listed' },
        { series: 'tbv', from: 22, to: 24, note: 'Boruto protects Konohamaru; Delta extracts the team', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Two Blue Vortex volumes 5–6: chapter titles and summaries', status: 'listed' }],
  },
  {
    id: 'kawaki-vs-jura',
    category: 'conflict',
    summary: [p('Kawaki makes Amado remove the last limiters on his Karma and fights Jura with Isshiki’s power. It is not enough: Jura shatters his black cubes, and Kawaki and Boruto — enemies since Omnipotence — are forced into a brief alliance. Jura’s prophetic sight then turns toward Himawari.')],
    background: [p('Kawaki lives as Naruto’s son in everyone’s memory, and his Karma carries Isshiki’s power. The Shinju are proving stronger than anything Konoha has.')],
    happened: [
      { heading: 'No limits', text: [p('Kawaki demands that Amado remove the final limiters on his Karma so he can draw on Isshiki’s power (chapter 20).')] },
      { heading: 'Against Jura', text: [p('Kawaki fights Jura, who shatters his black cubes (chapters 22–23, “Jura” and “The Strong”).')] },
      { heading: 'An uneasy alliance', text: [p('Boruto and Kawaki fight on the same side, briefly (chapter 24, “Kawaki Uzumaki”).')] },
      { heading: 'Foreseen', text: [p('Watching through Eida’s Senrigan, Kashin Koji gets his first vision in days: Kawaki’s arrival, which changes the futures he had seen (chapter 23).')] },
      { heading: 'Afterwards', text: [p('Back in Konoha, Himawari’s sudden growth in power is talked about, along with Sarada’s new eyes (chapter 24).')] },
    ],
    people: [
      { id: 'kawaki', role: 'Fights Jura', text: [p('He risks himself fully — and learns that even Isshiki’s power is not enough.')] },
      { id: 'jura', role: 'Opponent', text: [p('The Shinju leader; even Kawaki at full power cannot finish him.')] },
      { id: 'amado', role: 'Removes the limiters', text: [p('He does what Kawaki demands.')] },
      { id: 'boruto-uzumaki', role: 'Brief ally', text: [p('Fights beside the brother who took his place.')] },
      { id: 'himawari-uzumaki', role: 'Talked about', text: [p('Her sudden growth in power, after her fight with Jura, comes up once the battle is over.')] },
    ],
    causes: [
      { kind: 'immediate', text: 'The Shinju threat demands more power than Kawaki can use with his limiters on.' },
      { kind: 'motivation', text: 'Kawaki wants to be able to beat the Shinju himself.', interpretation: true },
    ],
    consequences: [p('Boruto and Kawaki have fought on the same side for the first time since Omnipotence.')],
    significance: [p('For a moment, the series’ central enemies are allies again. It shows that the Shinju are a threat neither boy can face alone, and moves Himawari to the centre of what comes next.')],
    concepts: [
      { term: 'Karma limiters', id: 'karma', text: 'Restraints on Kawaki’s Karma, removable only by Amado.' },
      { term: 'Black cubes', text: 'Kawaki’s signature constructs, drawn from Isshiki’s power.' },
    ],
    takeaways: [
      p('Kawaki has Amado remove his Karma’s last limiters.'),
      p('Jura shatters Kawaki’s black cubes.'),
      p('Boruto and Kawaki form a brief alliance.'),
      p('Koji’s foresight shows Kawaki’s arrival changing the futures he had seen.'),
    ],
    references: {
      chapters: [
        { series: 'tbv', from: 20, note: '“Because of Love” — Kawaki’s demand to Amado', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 22, note: '“Jura”', precision: 'volume', status: 'listed' },
        { series: 'tbv', from: 23, to: 24, note: '“The Strong”, “Kawaki Uzumaki” — the alliance', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex volumes 5–6: chapter titles and summaries', status: 'listed' },
      { source: 'narutopedia-api', covers: 'Chapter pages 22–24 (“Jura”, “The Strong”, “Kawaki Uzumaki”): the foresight in chapter 23 is Koji’s Ten Directions', status: 'partial' },
    ],
    research: ['Pass 4 correction: this article had given Jura a prophetic power. Narutopedia’s Jura article and its chapter 22–24 pages agree the vision in chapter 23 is Koji’s; the earlier reading of the volume summary was wrong.'],
  },
];

/** Chapters 25–39 are written up in vortexLate.ts. */
export const VORTEX_COVERED_THROUGH = 39;
