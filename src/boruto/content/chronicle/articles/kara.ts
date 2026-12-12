import { G, at, p } from '../../kit.ts';
import type { ChronicleArticle } from '../schema.ts';

/**
 * The Kara era: manga volumes 3–14 (chapters 11–55).
 * Research: Wikipedia chapter list (volumes 3–14) and episode lists
 * (episodes 141–218), read 7 December 2026. See sources.ts.
 */
export const karaEra: ChronicleArticle[] = [
  {
    id: 'mujina-bandits-mission',
    category: 'mission',
    summary: [p('A bodyguard job turns into Team 7’s first real fight. Rogue ninja kidnap the boy Boruto is guarding, and the fight that follows ends with an interrogation that gives Konoha a name it has never heard: Kara, an organisation hunting people marked like Boruto.')],
    background: [
      p('After the Ōtsutsuki attack the exams are cancelled, and Boruto carries a mark on his palm that nobody can explain. Team 7 goes back to ordinary missions.'),
      p('Boruto is assigned to guard Tento Madoka, the son of a wealthy family. The job looks routine; the boy he is protecting quickly becomes a friend.'),
    ],
    happened: [
      { heading: 'A new mission', text: [p('Boruto takes on the guard duty and gets to know Tento, a lonely boy who looks up to him (chapters 11–12).')] },
      { heading: 'The kidnapping', text: [p('Tento is taken by the Mujina Bandits, a band of rogue ninja. Boruto goes after him.')] },
      { heading: 'Shojoji', text: [p('Boruto confronts the bandits’ leader, Shojoji, a brutal fighter. During the fight the mark Momoshiki left on him reacts and interferes with his chakra. It takes Sarada and Mitsuki arriving — teamwork, as chapter 14’s title says — to bring Shojoji down.')] },
      { heading: 'A name', text: [p('Sasuke interrogates the captured Shojoji and learns of Kara: an organisation that hunts people bearing marks like the one on Boruto’s hand.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Bodyguard', text: [p('His first mission that matters. It shows him that his mark is not just a scar but something other people want.')] },
      { id: 'sarada-uchiha', role: 'Backs him up', text: [p('Arrives with Mitsuki to turn the fight against Shojoji.')] },
      { id: 'mitsuki', role: 'Backs him up', text: [p('Fights beside Sarada to rescue Boruto and Tento.')] },
      { id: 'sasuke-uchiha', role: 'Interrogates the leader', text: [p('It is Sasuke, still tracking Ōtsutsuki-related threats, who pulls Kara’s name out of Shojoji.')] },
      { id: 'tento-madoka', role: 'The boy Boruto guards', text: [p('Lonely and spoiled, he becomes Boruto’s friend before the bandits take him.')] },
    ],
    groups: [
      { id: 'mujina-bandits', role: 'Opponents', text: [p('Rogue ninja who raid and kidnap for profit; the first enemies Team 7 faces as a squad.')] },
      { id: 'team-7', role: 'The squad', text: [p('The mission proves the team works when each member covers the others.')] },
      { id: 'kara', role: 'Named for the first time', text: [p('Only a name and a purpose so far: an organisation that hunts the marked.')] },
    ],
    others: [{ name: 'Shojoji', role: 'Leader of the Mujina Bandits' }],
    causes: [
      { kind: 'immediate', text: 'The bandits kidnap the boy Team 7 is protecting.' },
      { kind: 'long-term', text: 'Momoshiki’s mark has made Boruto a person of interest to people he has never met.' },
    ],
    consequences: [
      p('Konoha now knows that an organisation called Kara exists and is interested in marks like Boruto’s.'),
      p('Naruto and Sasuke begin to take the mark seriously as a danger to Boruto.'),
    ],
    significance: [
      p('This is where the Boruto story stops being about one boy and an exam and becomes a mystery about a hidden organisation. The single name Shojoji gives up drives the next forty chapters.'),
      p('It is also Team 7’s first proof of itself as a team, a theme the series returns to whenever it is broken apart.'),
    ],
    concepts: [
      { term: 'Karma', id: 'karma', text: 'The mark Momoshiki left on Boruto. Here it only reacts; what it is for is still unknown.' },
      { term: 'Rogue ninja', text: 'Shinobi who have left or been cast out of their villages and work outside their law.' },
    ],
    takeaways: [
      p('Boruto guards Tento Madoka; the Mujina Bandits kidnap him.'),
      p('Sarada and Mitsuki help Boruto defeat the bandits’ leader, Shojoji.'),
      p('Sasuke’s interrogation of Shojoji reveals Kara, which hunts people bearing marks like Boruto’s.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 11, note: '“A New Mission!!” — the guard assignment', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 12, to: 15, note: 'Volume 4 — Tento, the kidnapping, Shojoji, and Kara’s name', precision: 'volume', status: 'listed' },
      ],
      episodes: [
        { from: 141, to: 150, note: 'The Mujina Gang is introduced through an anime story at Hōzuki Castle prison', treatment: 'expanded', status: 'listed' },
        { from: 151, note: '“Boruto and Tento” — the guard mission and Shojoji', treatment: 'adaptation', status: 'listed' },
        { from: 171, note: '“The Results of Training” — Shojoji is defeated', treatment: 'adaptation', status: 'listed' },
      ],
      differences: [p('The anime introduces the Mujina Bandits through a long prison-break story of its own (episodes 141–150) and spaces the manga’s events out until episode 171, with other stories in between.')],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volumes 3–4: chapter titles and summaries', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 141–151 and 171: titles and summaries', status: 'listed' },
    ],
    research: ['The listing says the seal “blocks” Boruto’s chakra during the Shojoji fight; how exactly it interferes should be checked against chapters 13–14.'],
  },
  {
    id: 'ao-ambush',
    category: 'conflict',
    summary: [p('Escorting the Leaf’s tool developer, Team Konohamaru is trapped by Ao, a war veteran rebuilt for Kara. The fight costs a comrade his life, forces Boruto to accept the scientific tools he has resisted, and ends with Kara’s Kashin Koji arriving — and Boruto’s mark opening for the first time. Its name is Karma.')],
    background: [
      p('Kara now has a name, and Naruto and Sasuke warn that danger is close. Boruto still distrusts scientific ninja tools after his disqualification.'),
      p('Ao is a former Kirigakure shinobi and veteran of the last war who has rebuilt his body with scientific ninja tools and now works for Kara as one of its Outers — its agents in the wider world.'),
    ],
    happened: [
      { heading: 'Tools, again', text: [p('The team is issued devices built by Katasuke, the Leaf’s tool developer. Boruto, who was disqualified for using one, does not want them; Mitsuki talks him round (chapters 16–17).')] },
      { heading: 'The cave', text: [p('Guarding Katasuke, the team — with Konohamaru and the jōnin Mugino — is cornered in a cave by Ao (chapters 17–19).')] },
      { heading: 'A sacrifice', text: [p('Mugino gives his life so the others can escape the cave.')] },
      { heading: 'Ao falls', text: [p('Fighting together, Team Konohamaru defeats Ao with Boruto’s Rasengan (chapter 22, “Fierce Battle Conclusion!”). Boruto uses the tools well — the lesson is how you use them, as chapter 21’s title puts it.')] },
      { heading: 'Karma', text: [
        p('Kashin Koji, one of Kara’s inner circle, arrives, kills the defeated Ao himself, and fights Konohamaru. When Koji’s technique comes at them, Boruto’s mark spreads into a larger pattern and absorbs it. This is Karma (chapter 23).'),
        p('Koji withdraws. Near the village, the team finds an unconscious boy who bears the same kind of mark.'),
      ] },
    ],
    people: [
      { id: 'ao', role: 'Kara agent', text: [p('A once-respected war veteran who chose machine-made power. He is killed by his own side once he has failed.')] },
      { id: 'kashin-koji', role: 'Arrives at the end', text: [
        p('A masked Inner of Kara who uses powerful techniques and keeps his own counsel. Killing Ao shows how Kara treats failure.'),
        p('His loyalty to Kara’s leader is not what it seems.', at(47, 214)),
      ] },
      { id: 'boruto-uzumaki', role: 'Defeats Ao', text: [p('He makes peace with scientific tools and lands the blow that ends the fight. Then his mark does something he did not choose.')] },
      { id: 'konohamaru-sarutobi', role: 'Squad leader', text: [p('He holds the team together through Mugino’s death and faces Koji himself.')] },
      { id: 'sarada-uchiha', role: 'Squad', text: [p('Part of the team that brings Ao down.')] },
      { id: 'mitsuki', role: 'Squad', text: [p('Convinces Boruto to accept the tools.')] },
      { id: 'katasuke-tono', role: 'Under guard', text: [p('The tool developer the team is protecting; his prototypes help bring Ao down.')] },
      { id: 'mugino', role: 'Gives his life', text: [p('Konohamaru’s comrade, who buries Ao under the cave and dies of his wounds.')] },
    ],
    groups: [
      { id: 'kara', role: 'Sends Ao', text: [p('The first time Kara acts against Konoha’s people directly; its Inners are revealed to be on another level from its agents.')] },
      { id: 'team-7', role: 'Team Konohamaru', text: [p('The team survives its first loss.')] },
    ],
    causes: [
      { kind: 'immediate', text: 'Kara sends Ao after the Leaf’s tool developer and the people guarding him.' },
      { kind: 'long-term', text: 'Kara hunts the marked; Boruto bears a mark.' },
    ],
    consequences: [
      p('Boruto now knows his mark is a Karma, and that it can absorb techniques.'),
      p('The marked boy the team finds is Kawaki, and he changes everything.', G.kawaki),
      p('Boruto stops refusing scientific ninja tools.'),
    ],
    significance: [
      p('This is the series’ answer to the exams. Boruto was disqualified for relying on a tool; here he uses tools as part of a team, to protect people, and wins. The story makes its point about technology: the question is not whether you use it but how.'),
      p('And it is the moment the Karma stops being a scar. For the first time the reader sees what it does — and that Kara’s Inners recognise it.'),
    ],
    concepts: [
      { term: 'Karma', id: 'karma', text: 'When active, a Karma spreads across its bearer’s body and lets them absorb ninjutsu and draw on power beyond their own.' },
      { term: 'Inners and Outers', id: 'kara', text: 'Kara’s structure: a core of code-named Inners, and Outers who serve it across the ninja world.' },
      { term: 'Scientific ninja tools', id: 'scientific-ninja-tools', text: 'Here both sides use them: Ao has rebuilt his body with them; Katasuke’s devices help Team Konohamaru win.' },
    ],
    takeaways: [
      p('Ao, a former Mist shinobi rebuilt with tools, attacks the team guarding Katasuke.'),
      p('Mugino dies so the others can escape.'),
      p('Boruto defeats Ao with his Rasengan, using Katasuke’s tools.'),
      p('Kashin Koji kills Ao; Boruto’s mark activates and absorbs Koji’s technique — it is a Karma.'),
      p('The team finds a boy with a Karma of his own.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 16, to: 19, note: 'Volume 5 — the tools; Ao (chapter 17, “Ao”); the cave', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 20, to: 22, note: 'Mugino’s sacrifice; Ao defeated (chapter 22)', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 23, note: '“Karma” — Koji arrives and Boruto’s Karma activates', precision: 'chapter', status: 'listed' },
      ],
      episodes: [
        { from: 182, note: '“Ao”', treatment: 'adaptation', status: 'listed' },
        { from: 184, note: '“Puppets” — Ao attacks; Mugino’s death', treatment: 'adaptation', status: 'listed' },
        { from: 186, note: '“How You Use It” — Boruto defeats Ao', treatment: 'adaptation', status: 'listed' },
        { from: 187, note: '“Karma” — Koji kills Ao; the unconscious marked boy', treatment: 'adaptation', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volumes 5–6: chapter titles and summaries', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 182–187: titles and summaries', status: 'listed' },
    ],
  },
  {
    id: 'kawaki-arrives',
    category: 'origin',
    summary: [p('A boy branded with a Karma escapes Kara and is found by Team Konohamaru. Naruto takes him into the Uzumaki home, where he and Boruto begin a hostile, slowly changing life under one roof. Kawaki’s arrival turns Kara’s hunt from an abstract threat into a fight over a member of the family.')],
    background: [
      p('Kara wants something from people marked with Karma; Konoha does not yet know what. Boruto’s Karma has just opened for the first time.'),
      p('Kawaki was not born into Kara. He grew up with an abusive father, and was brought to Kara’s leader, Jigen.'),
    ],
    happened: [
      { heading: 'A vessel', text: [p('Kawaki wakes (chapter 24). A Kara agent, Garō, arrives to take him back and calls him a “vessel”. Kawaki kills Garō with his Karma and collapses.')] },
      { heading: 'Into Konoha', text: [p('Konohamaru brings him to the Leaf. Naruto decides he will live with the Uzumaki family.')] },
      { heading: 'Two marked boys', text: [p('Boruto and Kawaki’s Karma react to each other — “Resonance”, as chapter 25 is titled — and the two clash constantly. Kawaki has no idea how to live in a home, and Boruto resents another claim on his father.')] },
      { heading: 'His story', text: [p('Kawaki tells the family where he came from: his father sold him to Jigen, who experimented on him and gave him his Karma.')] },
    ],
    people: [
      { id: 'kawaki', role: 'Arrives', text: [
        p('A survivor who trusts no one. Kara raised him as a vessel; Konoha is the first place to treat him as a person.'),
        p('His Karma is Isshiki Ōtsutsuki’s, and he is meant to become Isshiki’s new body.', G.isshikiReveal),
      ] },
      { id: 'naruto-uzumaki', role: 'Takes him in', text: [p('His choice to bring Kawaki home is both kindness and protection — and, for Boruto, another way his father belongs to someone else.')] },
      { id: 'boruto-uzumaki', role: 'Clashes with him', text: [p('Their rivalry starts here and becomes one of the central relationships of the series.')] },
      { id: 'hinata-uzumaki', role: 'Their household', text: [p('Part of the family that makes room for Kawaki.')] },
      { id: 'himawari-uzumaki', role: 'Their household', text: [p('Naruto’s daughter, one of the first in the house Kawaki softens toward.')] },
      { id: 'konohamaru-sarutobi', role: 'Brings him to the village', text: [p('His team found Kawaki; he carries him home.')] },
      { id: 'jigen', role: 'The man who marked him', text: [p('Kara’s leader, known so far only through Kawaki’s account.')] },
    ],
    groups: [{ id: 'kara', role: 'Wants him back', text: [p('Kawaki is clearly important to Kara: it sends an agent after him immediately.')] }],
    places: [{ id: 'konoha', role: 'His new home', text: [p('A village of peace and family life that Kawaki has never known.')] }],
    others: [{ name: 'Garō', role: 'Kara agent sent to retrieve Kawaki' }],
    causes: [
      { kind: 'immediate', text: 'Kawaki escapes Kara and is found by the team.' },
      { kind: 'motivation', text: 'Naruto takes him in rather than handing him over or locking him away.' },
    ],
    consequences: [
      p('The Uzumaki household gains a fourth child, and Kara gains a reason to come to Konoha.'),
      p('Kawaki slowly bonds with the family; he wants to mend a vase of Himawari’s he broke, and he and Boruto start training their Karma together.', at(31)),
    ],
    significance: [
      p('Kawaki is the other half of the series’ opening flash-forward, and this is where he enters the story properly. From here on Boruto’s story is a story of two boys with the same kind of mark, raised in the same house, heading in opposite directions.'),
      p('It also changes the stakes for Naruto. Kara’s hunt is no longer for a stranger; it is for someone living under his roof.'),
    ],
    concepts: [
      { term: 'Vessel', text: 'Kara’s word for Kawaki: a body prepared for something else to occupy.' },
      { term: 'Karma', id: 'karma', text: 'Kawaki’s is fully developed, and he can use it to kill.' },
    ],
    takeaways: [
      p('Kawaki kills the agent sent to retrieve him, then collapses.'),
      p('Naruto brings him into the Uzumaki home.'),
      p('His Karma resonates with Boruto’s; the two clash from the start.'),
      p('He was sold to Jigen by his father, experimented on and given his Karma.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 23, note: 'The team finds the marked boy at the end of “Karma”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 24, note: '“Kawaki” — he wakes; Garō', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 25, to: 27, note: '“Resonance”, “A Present”, “Breakdown in Negotiations!!” — life with the Uzumaki; his past', precision: 'volume', status: 'listed' },
      ],
      episodes: [
        { from: 187, note: 'The unconscious boy with a Karma', treatment: 'adaptation', status: 'listed' },
        { from: 188, note: '“Awakening” — Kawaki’s backstory', treatment: 'adaptation', status: 'listed' },
        { from: 189, note: '“Resonance” — Kawaki’s first fight', treatment: 'adaptation', status: 'listed' },
        { from: 191, to: 192, note: '“Stray Dog”, “The Past” — Naruto says Kawaki will live with him', treatment: 'adaptation', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volumes 6–8: chapter titles and summaries', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 187–192: titles and summaries', status: 'listed' },
    ],
  },
  {
    id: 'delta-incursion',
    category: 'conflict',
    summary: [p('Kashin Koji walks into Konoha undetected and leaves behind Delta, a Kara Inner sent to take Kawaki. While Boruto and Kawaki learn to control their Karma, Naruto has to push himself past his limits to drive her off — and Delta escapes with news that will bring Kara’s leader himself.')],
    background: [
      p('Kawaki is settling into the Uzumaki household. Kara has already lost one agent trying to bring him back.'),
      p('Kara’s Inners are its elite: Delta is one, a fighter rebuilt with scientific ninja tools, including her eyes.'),
    ],
    happened: [
      { heading: 'Inside the walls', text: [p('Koji enters the village without being detected and leaves Delta there (chapters 28–31).')] },
      { heading: 'Learning the mark', text: [p('Kawaki explains how Karma strengthens its bearer. Wanting to mend a vase of Himawari’s he broke, he and Boruto train together to master their marks.')] },
      { heading: 'Naruto against Delta', text: [p('Delta attacks to take Kawaki back. Naruto defeats her, but only by pushing his power to its limit (chapters 32–33, “Owed Debts” and “Exceeding the Limits!!”).')] },
      { heading: 'A report', text: [p('Delta escapes and tells Kara about Boruto’s Karma. Kawaki, shaken by what he has seen, asks Naruto to train him (chapter 34, “Training!!”).')] },
    ],
    people: [
      { id: 'delta', role: 'Fights Naruto', text: [p('An Inner who fights with tool-built eyes. She loses, but the information she carries back matters more than the fight.')] },
      { id: 'kashin-koji', role: 'Brings Delta in', text: [p('His ability to walk into the Leaf unseen shows how exposed Konoha is.')] },
      { id: 'naruto-uzumaki', role: 'Defeats Delta', text: [p('The Hokage fights for Kawaki personally, and has to go further than he would like to win.')] },
      { id: 'kawaki', role: 'Her target', text: [p('He begins to see the Uzumaki home as something worth protecting — and asks Naruto to make him stronger.')] },
      { id: 'boruto-uzumaki', role: 'Trains with Kawaki', text: [p('Training the Karma together is the first thing the two boys do as allies.')] },
    ],
    groups: [{ id: 'kara', role: 'Sends its Inners', text: [p('Kara escalates from Outers to Inners.')] }],
    places: [{ id: 'konoha', role: 'The village itself', text: [p('For the first time in the Kara era, the danger is inside the walls.')] }],
    causes: [
      { kind: 'immediate', text: 'Kara wants Kawaki back.' },
      { kind: 'long-term', text: 'Kawaki is Kara’s vessel; losing him threatens its plans.' },
    ],
    consequences: [
      p('Kara learns that Boruto also bears a Karma.'),
      p('Kara’s leader, Jigen, decides to come for Kawaki himself.', at(39)),
    ],
    significance: [
      p('This is the chapter run where Kawaki starts to belong. His reason for training — a broken vase — is small and domestic on purpose: Konoha has given him something to lose.'),
      p('It also sets up the next disaster. Naruto wins, but only at his limit, against one of Kara’s Inners. The reader is left to wonder what happens when the leader comes.'),
    ],
    concepts: [
      { term: 'Inners', id: 'kara', text: 'Kara’s elite core, each with a code name.' },
      { term: 'Karma', id: 'karma', text: 'Kawaki explains it as a mark that enhances its bearer — which is why both boys train to control it.' },
    ],
    takeaways: [
      p('Koji enters Konoha undetected and leaves Delta behind.'),
      p('Boruto and Kawaki train to master their Karma.'),
      p('Naruto defeats Delta by pushing his power to the limit.'),
      p('Delta escapes and tells Kara about Boruto’s Karma.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 28, to: 31, note: 'Volume 8 — Koji and Delta in the village; Karma training; Delta attacks', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 32, to: 33, note: '“Owed Debts”, “Exceeding the Limits!!” — Naruto defeats Delta', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 34, note: '“Training!!” — Kawaki asks Naruto to train him', precision: 'chapter', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Volumes 8–9: chapter titles and summaries', status: 'listed' }],
    research: ['The anime adapts this run in episodes around 193–205; those episodes were read only in a secondary summary, so no anime reference is given and the event stays manga-gated.'],
  },
  {
    id: 'jigens-assault',
    category: 'conflict',
    summary: [p('Kara’s leader, Jigen, teleports into the heart of Konoha to take Kawaki back. Naruto and Sasuke face him together and lose. To give Sasuke the chance to escape, Naruto stays behind — and is sealed away. For the first time in the series, the Seventh Hokage is gone.')],
    background: [
      p('Delta has told Kara that Boruto also bears a Karma. Kara’s leader, Jigen, has been a quiet figure in Kawaki’s story: the man who bought him and marked him.'),
      p('Sasuke has been investigating far from the village.'),
    ],
    happened: [
      { heading: 'What Sasuke finds', text: [p('Sasuke discovers a hidden site holding an Ōtsutsuki and the Ten-Tails, the great beast once formed from the Divine Tree’s chakra. Jigen arrives and absorbs the Ten-Tails’ chakra. Sasuke pulls back to find Boruto and Kawaki (chapters 34–35).')] },
      { heading: 'A surprise attack', text: [p('Jigen teleports straight into Konoha to take Kawaki and forcibly activates Kawaki’s Karma; Boruto’s activates too (chapter 36, “Surprise Attack”).')] },
      { heading: 'Two against one', text: [p('Jigen moves Naruto into another dimension. Sasuke joins him there, and the two fight Jigen together (chapter 37, “United Front!!”). Jigen’s Karma, at full strength, overwhelms them both.')] },
      { heading: 'Naruto stays', text: [p('Naruto sacrifices himself so that Sasuke can escape, and is sealed away (chapters 38–39). Kara’s Inner Boro is left guarding the sealed Hokage.')] },
      { heading: 'Cracks in Kara', text: [p('Kashin Koji leaves to kill Jigen.')] },
    ],
    people: [
      { id: 'jigen', role: 'Kara’s leader', text: [
        p('Silent and overwhelming. He comes in person for what he considers his property.'),
        p('Jigen is a vessel: the will inside him is Isshiki Ōtsutsuki’s.', G.isshikiReveal),
      ] },
      { id: 'naruto-uzumaki', role: 'Sealed away', text: [p('He gives up his freedom so Sasuke can get away with what they have learned. The village loses its Hokage.')] },
      { id: 'sasuke-uchiha', role: 'Escapes to warn the village', text: [p('He fights beside Naruto, and has to leave him.')] },
      { id: 'kawaki', role: 'Jigen’s target', text: [p('Jigen comes for him and forces his Karma open. Naruto is lost because of him — something Kawaki does not forget.')] },
      { id: 'boruto-uzumaki', role: 'His Karma activates', text: [p('His Karma reacts to Jigen’s arrival too.')] },
      { id: 'boro', role: 'Guards the sealed Hokage', text: [p('An Inner left to watch over the sealed Naruto.')] },
      { id: 'kashin-koji', role: 'Leaves to kill Jigen', text: [p('His betrayal of Jigen begins here.')] },
    ],
    groups: [{ id: 'kara', role: 'Its leader acts', text: [p('Kara shows what it really is when its leader moves: nothing Konoha has faced so far comes close.')] }],
    causes: [
      { kind: 'immediate', text: 'Delta failed to bring Kawaki back.' },
      { kind: 'long-term', text: 'Kawaki is Kara’s vessel, and Jigen needs him.' },
      { kind: 'motivation', text: 'Jigen’s body needs a new vessel, and Kawaki is that vessel.', gate: G.isshikiReveal },
    ],
    consequences: [
      p('Naruto is sealed away; Konoha is without its Hokage.'),
      p('Boruto, Sarada, Mitsuki and Kawaki go after Naruto, and run into Boro.', at(43, 210)),
      p('The being inside Jigen is revealed as Isshiki Ōtsutsuki.', G.isshikiReveal),
    ],
    significance: [
      p('This is the moment the Boruto series lets its safest assumption fall. Naruto has been invincible since the end of his own story; here he loses, together with Sasuke, and is taken.'),
      p('It makes the next generation act on their own for the first time, and it makes the threat of the Ōtsutsuki concrete: Kara’s leader is stronger than the two strongest shinobi of the last era combined.'),
    ],
    concepts: [
      { term: 'Ten-Tails', text: 'A colossal beast formed from the Divine Tree’s chakra; its power once threatened the whole world. Kara holds it.' },
      { term: 'Karma', id: 'karma', text: 'Jigen’s Karma at full strength is beyond anything shown so far.' },
      { term: 'Rinnegan', id: 'rinnegan', text: 'Sasuke’s dōjutsu lets him move between dimensions — the reason he can join Naruto and escape.' },
    ],
    takeaways: [
      p('Sasuke finds Kara holding the Ten-Tails; Jigen absorbs its chakra.'),
      p('Jigen teleports into Konoha to take Kawaki.'),
      p('Naruto and Sasuke fight him together and are overwhelmed.'),
      p('Naruto is sealed away so Sasuke can escape; Boro guards him.'),
      p('Kashin Koji leaves to kill Jigen.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 32, to: 35, note: 'Volume 9 — Sasuke finds the Ten-Tails; Jigen absorbs its chakra', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 36, note: '“Surprise Attack”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 37, note: '“United Front!!”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 38, to: 39, note: '“He’s Bad News”, “Proof” — Naruto sealed', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Volumes 9–10: chapter titles and summaries', status: 'listed' }],
    research: ['The anime adapts these chapters around episodes 197–205; those were read only in a secondary summary, so the event stays manga-gated.', 'The listing places the reveal of Isshiki in volume 10, but the Chronicle keeps it at the catalogue’s later, conservative gate.'],
  },
  {
    id: 'boro-battle',
    category: 'conflict',
    summary: [p('Boruto, Sarada, Mitsuki and Kawaki go after the sealed Naruto and find Boro, a Kara Inner who regenerates from every wound. When Boruto is struck down, Momoshiki manifests through his body, takes Naruto’s chakra and kills Boro — the first time the Ōtsutsuki inside Boruto acts on his own.')],
    background: [
      p('Naruto has been sealed away by Jigen, and Boro was left guarding him. The rescue falls to the young shinobi.'),
      p('Boruto’s Karma is Momoshiki’s. So far it has only lent him power.'),
    ],
    happened: [
      { heading: 'The invisible jutsu', text: [p('The team reaches Naruto’s prison (chapter 40, “The Invisible Jutsu”).')] },
      { heading: 'The new Team 7', text: [p('They face Boro together (chapter 41, “The New Team Seven”). He regenerates from every wound; Sarada’s Chidori weakens him (chapter 42, “Regeneration”).')] },
      { heading: 'Manifestation', text: [p('Boro’s last attack leaves Boruto down — and Momoshiki manifests through Boruto’s body. He absorbs Naruto’s chakra and kills Boro (chapter 43, “Manifestation!!”).')] },
      { heading: 'Home, and Kara’s cracks', text: [p('The team returns to Konoha with Naruto. Kashin Koji heads for Kara’s headquarters, and Kara’s scientist Amado is revealed to be his ally.')] },
    ],
    people: [
      { id: 'boro', role: 'Kara Inner', text: [p('A poison-bodied Inner who regenerates. He is killed by Momoshiki, not by the team.')] },
      { id: 'boruto-uzumaki', role: 'Possessed', text: [p('He loses control of his own body for the first time. From here, his Karma is not just a weapon but a threat to who he is.')] },
      { id: 'sarada-uchiha', role: 'Breaks Boro’s defence', text: [p('Her Chidori is what finally starts to wear Boro down.')] },
      { id: 'mitsuki', role: 'Team 7', text: [p('Fights alongside the others.')] },
      { id: 'kawaki', role: 'Fights alongside them', text: [p('Part of the rescue for the man who took him in.')] },
      { id: 'momoshiki-otsutsuki', role: 'Manifests through Boruto', text: [p('He is not gone. The Karma has kept a copy of him that can take over its bearer.')] },
      { id: 'naruto-uzumaki', role: 'The one being rescued', text: [p('He is freed, but Momoshiki feeds on his chakra first.')] },
    ],
    groups: [{ id: 'team-7', role: 'The new Team 7', text: [p('Fighting with Kawaki alongside them, the young shinobi act without any adult in command.')] }],
    others: [],
    causes: [
      { kind: 'immediate', text: 'Naruto has been sealed away and must be rescued.' },
      { kind: 'long-term', text: 'Boruto’s Karma carries Momoshiki’s will, waiting for a moment of weakness.' },
    ],
    consequences: [
      p('Naruto is free.'),
      p('Everyone now knows Momoshiki can take over Boruto’s body.'),
      p('Kara begins to come apart from the inside: Koji and Amado are working against Jigen.'),
    ],
    significance: [
      p('The rescue proves the new generation can win without their parents — and then shows that winning came from the worst possible source. Momoshiki, not Boruto, ended the fight.'),
      p('From this point on, every crisis Boruto faces has a second question underneath it: if he is pushed far enough, who will come out?'),
    ],
    concepts: [
      { term: 'Karma', id: 'karma', text: 'A Karma holds a record of the Ōtsutsuki who left it; here, that record takes control of the bearer.' },
      { term: 'Chidori', text: 'Sasuke’s lightning technique, which Sarada has learned.' },
    ],
    takeaways: [
      p('Boruto, Sarada, Mitsuki and Kawaki go to rescue Naruto from Boro.'),
      p('Boro regenerates; Sarada’s Chidori weakens him.'),
      p('Momoshiki manifests through Boruto, absorbs Naruto’s chakra and kills Boro.'),
      p('Koji heads to Kara’s headquarters; Amado is his ally.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 40, to: 42, note: '“The Invisible Jutsu”, “The New Team Seven”, “Regeneration”', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 43, note: '“Manifestation!!” — Momoshiki takes over Boruto and kills Boro', precision: 'chapter', status: 'listed' },
      ],
      episodes: [
        { from: 208, note: '“Momoshiki’s Manifestation”', treatment: 'adaptation', status: 'partial' },
        { from: 210, note: '“Clues to Kara” — Boro’s death is reported', treatment: 'adaptation', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volume 11: chapter titles and summary', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episode 210 (listed); episode 208 title from a secondary summary', status: 'partial' },
    ],
    research: ['Kawaki’s presence in the rescue party is inferred from the chapter title “The New Team Seven”; confirm against chapters 40–41.'],
  },
  {
    id: 'isshiki-revealed',
    category: 'revelation',
    summary: [p('Kara’s chief scientist defects to Konoha and explains what a Karma is really for: Boruto and Kawaki are meant to become the new bodies of the Ōtsutsuki who marked them. Kara’s true leader is revealed as Isshiki Ōtsutsuki, living inside Jigen. Kashin Koji betrays and kills Jigen, and Isshiki returns, imperfectly reincarnated and running out of time.')],
    background: [
      p('Kara has lost Boro, Naruto has been rescued, and Momoshiki has shown he can take over Boruto. Kashin Koji has gone to Kara’s headquarters to kill Jigen, with Amado secretly on his side.'),
      p('What the Karma is for is still Kara’s secret.'),
    ],
    happened: [
      { heading: 'A defector', text: [p('Amado walks into Konoha, defects, and asks for protection from Jigen (chapters 44–45, “Amado” and “Defection”).')] },
      { heading: 'What Karma is for', text: [p('He explains the mark’s nature: a Karma is how an Ōtsutsuki is reborn, and its bearer is destined to be taken over. Boruto and Kawaki are vessels.')] },
      { heading: 'True identity', text: [p('Kara’s real leader is Isshiki Ōtsutsuki, who has been living through Jigen’s body (chapter 46, “True Identity”).')] },
      { heading: 'Betrayal', text: [p('Kashin Koji is revealed as a traitor and kills Jigen. Isshiki is imperfectly reincarnated, defeats Koji, and — with Kawaki’s Karma now removed — teleports to the village’s outskirts (chapter 47, “Predestined Fate”).')] },
    ],
    people: [
      { id: 'amado', role: 'Defects', text: [p('Kara’s chief scientist and Koji’s ally. He trades what he knows for protection, and his knowledge reshapes Konoha’s understanding of the enemy.')] },
      { id: 'isshiki-otsutsuki', role: 'Revealed', text: [p('An Ōtsutsuki who came to Earth long ago with Kaguya. Badly wounded, he survived by leaving a Karma on Jigen and living on through him. Now that body is failing.')] },
      { id: 'jigen', role: 'His vessel', text: [p('The “leader” of Kara was a man whose body had been taken over. He dies at Koji’s hands.')] },
      { id: 'kashin-koji', role: 'Betrays Jigen', text: [p('His betrayal was planned with Amado; he fails to stop Isshiki’s return.')] },
      { id: 'kawaki', role: 'The vessel Isshiki needs', text: [p('Isshiki’s Karma on him is the Ōtsutsuki’s way into a new body.')] },
    ],
    groups: [
      { id: 'kara', role: 'Comes apart', text: [p('Its leader dies and is replaced by the Ōtsutsuki who was always behind it; two of its Inners have turned.')] },
      { id: 'otsutsuki-clan', role: 'Isshiki’s clan', text: [p('Isshiki ranked above Kaguya when they came to Earth together.')] },
    ],
    causes: [
      { kind: 'immediate', text: 'Koji and Amado move against Jigen.' },
      { kind: 'long-term', text: 'Isshiki’s host body is wearing out, and Kawaki is the replacement he prepared.' },
      { kind: 'motivation', text: 'Amado wants protection from Jigen and offers knowledge in return.' },
    ],
    consequences: [
      p('Konoha understands the Karma at last: both Boruto and Kawaki are in danger of being replaced.'),
      p('Isshiki, with little time left, comes for Kawaki to plant a new Karma.', G.isshikiEnd),
    ],
    significance: [
      p('This is the central revelation of the first part of the series. The Karma, which has been power and mystery, is revealed as a death sentence: whoever bears one is slowly becoming someone else.'),
      p('It also recasts everything Kara did. The hunt for vessels, the scientists, the war on Konoha — all of it served one Ōtsutsuki trying not to die.'),
    ],
    concepts: [
      { term: 'Karma', id: 'karma', text: 'A Karma holds its Ōtsutsuki’s information and, over time, rebuilds them inside the bearer. The bearer becomes the means of rebirth.' },
      { term: 'Vessel', text: 'A body prepared for an Ōtsutsuki to be reborn into. Kawaki and Boruto are vessels for Isshiki and Momoshiki.' },
      { term: 'Sukunahikona', id: 'sukunahikona', text: 'Isshiki’s technique for shrinking anything he chooses.' },
    ],
    takeaways: [
      p('Amado defects to Konoha and asks for protection.'),
      p('He explains that Karma bearers are destined to become their Ōtsutsuki’s new body.'),
      p('Kara’s true leader is Isshiki Ōtsutsuki, living through Jigen.'),
      p('Koji kills Jigen; Isshiki returns, imperfectly reincarnated, and defeats Koji.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 44, to: 45, note: '“Amado”, “Defection”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 46, note: '“True Identity” — Isshiki revealed', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 47, note: '“Predestined Fate” — Koji kills Jigen; Isshiki reincarnates', precision: 'volume', status: 'listed' },
      ],
      episodes: [
        { from: 213, note: '“True Identity” — Isshiki’s goal revealed', treatment: 'adaptation', status: 'listed' },
        { from: 214, note: '“Predestined Fate” — Isshiki revived', treatment: 'adaptation', status: 'listed' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volume 12: chapter titles and summary', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 213–214: titles and summaries', status: 'listed' },
    ],
    research: ['How Kawaki’s Karma comes to be removed is not described in the listing; check chapter 47.'],
  },
  {
    id: 'battle-with-isshiki',
    category: 'conflict',
    summary: [p('Isshiki Ōtsutsuki, his body failing, attacks Konoha to plant a new Karma on Kawaki. Naruto and Kurama answer with Baryon Mode, a power that burns away Isshiki’s remaining life — and Kurama’s. Isshiki dies, Sasuke loses his Rinnegan when Momoshiki seizes Boruto, and Kurama is gone. The Kara era ends with the old generation’s greatest strengths spent.')],
    background: [
      p('Isshiki is back in a body of his own but has very little time. Kawaki’s Karma has been removed, so Isshiki needs Kawaki in person to plant a new one before he runs out.'),
      p('Boruto fears that Momoshiki will take him over again; Sasuke promises to stop him if he does.'),
    ],
    happened: [
      { heading: 'Time limit', text: [p('Isshiki attacks to take Kawaki (chapter 48, “Time Limit!!”). The village evacuates while Naruto fights him.')] },
      { heading: 'Another dimension', text: [p('Boruto transports himself and Isshiki to another dimension. Naruto and Sasuke follow, and both are badly hurt.')] },
      { heading: 'The sacrifice', text: [p('Naruto and Kurama settle on a last weapon (chapter 51, “Sacrifice”): Baryon Mode, which fuses their chakra into enormous power and burns away life force — the opponent’s, and their own.')] },
      { heading: 'Baryon Mode', text: [p('Naruto overwhelms Isshiki, and every exchange shortens Isshiki’s life (chapter 52, “Baryon Mode”). Isshiki drags Kawaki onto the battlefield through Naruto’s prosthetic arm. Kawaki deceives him with a Shadow Doppelgänger, and Isshiki’s life ends.')] },
      { heading: 'Momoshiki', text: [p('Momoshiki takes over Boruto’s body and destroys Sasuke’s Rinnegan. Boruto takes himself back when Kawaki forces Momoshiki to absorb chakra.')] },
      { heading: 'Kurama', text: [p('After the battle, Kurama’s last chakra is consumed by Baryon Mode, and the Nine-Tails dies.')] },
    ],
    people: [
      { id: 'isshiki-otsutsuki', role: 'Enemy', text: [p('An Ōtsutsuki fighting his own clock. Baryon Mode turns that clock into a weapon against him.')] },
      { id: 'naruto-uzumaki', role: 'Baryon Mode', text: [p('He wins with a power that costs him his partner of a lifetime. After this, he is no longer the strongest shinobi alive.')] },
      { id: 'kurama', role: 'Gives its life', text: [p('Kurama proposes the sacrifice and pays for it.')] },
      { id: 'sasuke-uchiha', role: 'Loses his Rinnegan', text: [p('Keeps his promise to stand ready against Momoshiki, and loses his Rinnegan to him.')] },
      { id: 'kawaki', role: 'Isshiki’s target', text: [p('He chooses to fight Isshiki rather than be taken, and plays a part in his end.')] },
      { id: 'boruto-uzumaki', role: 'Taken over by Momoshiki', text: [p('His fear comes true: Momoshiki takes his body in the middle of the battle.')] },
      { id: 'momoshiki-otsutsuki', role: 'Seizes Boruto’s body', text: [p('He destroys Sasuke’s Rinnegan before Boruto regains control.')] },
    ],
    places: [{ id: 'konoha', role: 'Where the attack begins', text: [p('Isshiki strikes at the city itself; it is evacuated.')] }],
    others: [],
    causes: [
      { kind: 'immediate', text: 'Isshiki needs to plant a new Karma on Kawaki before his body fails.' },
      { kind: 'long-term', text: 'Isshiki’s survival plan, built over years through Kara, has run out of time.' },
    ],
    consequences: [
      p('Isshiki is dead and Kara is broken.'),
      p('Kurama is gone; Naruto has lost most of his power.'),
      p('Sasuke has lost his Rinnegan.'),
      p('Code, the last of Kara’s Inners, swears to finish Isshiki’s work.', at(59)),
    ],
    significance: [
      p('This is the end of an age as much as the end of an arc. The two shinobi who defined the previous series pay heavily for the win: Naruto loses Kurama, Sasuke loses his Rinnegan. From here the future really does belong to the next generation, because the old one has been spent.'),
      p('It also leaves the series’ deepest problem unsolved. Isshiki is gone, but Momoshiki is still inside Boruto, and the Karma has shown it can take him at will.'),
    ],
    concepts: [
      { term: 'Baryon Mode', id: 'baryon-mode', text: 'Naruto’s and Kurama’s chakra fused into enormous power. It consumes life force: the opponent’s on contact, and ultimately Kurama’s.' },
      { term: 'Daikokuten', id: 'daikokuten', text: 'Isshiki’s technique for storing objects in a space where time does not flow.' },
      { term: 'Rinnegan', id: 'rinnegan', text: 'Sasuke’s dōjutsu, lost in this battle.' },
    ],
    takeaways: [
      p('Isshiki attacks Konoha to plant a new Karma on Kawaki.'),
      p('Naruto and Kurama use Baryon Mode, which drains Isshiki’s life.'),
      p('Isshiki dies after Kawaki deceives him in the final moments.'),
      p('Momoshiki seizes Boruto and destroys Sasuke’s Rinnegan.'),
      p('Kurama dies after the battle.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 48, note: '“Time Limit!!” — Isshiki attacks', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 49, to: 51, note: 'The other dimension; the plan (chapter 51, “Sacrifice”)', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 52, note: '“Baryon Mode”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 53, to: 55, note: 'Isshiki’s end, Momoshiki, the Rinnegan, Kurama’s death', precision: 'volume', status: 'listed' },
      ],
      episodes: [
        { from: 215, note: '“Prepared” — Isshiki attacks Konoha', treatment: 'adaptation', status: 'listed' },
        { from: 216, to: 217, note: '“Sacrifice”, “Decision” — Baryon Mode and its cost', treatment: 'adaptation', status: 'listed' },
        { from: 218, note: '“Partner” — Kurama dies; Momoshiki takes over Boruto', treatment: 'adaptation', status: 'listed' },
      ],
      differences: [p('The episode listing describes Naruto being pulled into another dimension in episode 215, where the manga’s summary has Boruto transport himself and Isshiki. Both are short summaries; check the episodes before treating it as a real difference.')],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volumes 13–14: chapter titles and summaries', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 215–218: titles and summaries', status: 'listed' },
    ],
    research: ['The listing credits Kawaki with killing Isshiki via the Shadow Doppelgänger, while the catalogue says Baryon Mode exhausted Isshiki’s time. The article says both happened, in that order; confirm the exact cause of death in chapters 53–54.'],
  },
];
