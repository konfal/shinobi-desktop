import { G, at, p } from '../../kit.ts';
import type { ChronicleArticle } from '../schema.ts';

/**
 * New Generation and the Chūnin Exams, plus the opening flash-forward.
 * Research: Wikipedia chapter list (volumes 1–3) and episode list (episodes
 * 1–104), read 7 December 2026. See sources.ts.
 */
export const beginnings: ChronicleArticle[] = [
  {
    id: 'academy-entrance',
    category: 'origin',
    summary: [p('The anime opens Boruto’s story at the Ninja Academy. On the day of the entrance ceremony he stops a runaway train before it can hurt anyone — and is suspended anyway, because it ends up in the Hokage Rock. It is the first picture of who he is: capable, impulsive and always measured against his father’s monument.')],
    background: [
      p('A generation after the last great war, Konoha is a modern city. Trains run through it, screens hang from its towers, and the Ninja Academy takes in children who have only heard about war in lessons.'),
      p('Boruto Uzumaki is the son of the Seventh Hokage, Naruto. Everyone knows who his father is, and Boruto has started to resent the way that fact enters every room before he does — and the way the Hokage’s work keeps his father away from home.'),
    ],
    happened: [
      { heading: 'The ride to the ceremony', text: [p('Boruto and his friend Shikadai Nara take the train to the Academy’s entrance ceremony. On the way Boruto steps in when a quiet classmate, Denki Kaminarimon, is being bullied.')] },
      { heading: 'The runaway train', text: [p('The next morning Denki, apparently possessed by something, sends a train hurtling toward the boys who bullied him. Boruto stops it from hitting them, but the train crashes into the Hokage Rock.')] },
      { heading: 'Suspended', text: [p('The Academy suspends Boruto for two weeks for the damage. When he does start classes, he picks a fight with an older student, Iwabee, and soon a calm transfer student named Mitsuki joins the class.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'New student', text: [p('Starts at the Academy already in trouble. The anime uses these episodes to show his talent and his temper before any real danger arrives.')] },
      { id: 'shikadai-nara', role: 'Classmate and friend', text: [p('Shikamaru’s son, riding with Boruto to the ceremony; one of the friends Boruto grows up with.')] },
      { id: 'denki-kaminarimon', role: 'Classmate Boruto stands up for', text: [p('The shy heir to the Kaminarimon Company. Boruto’s help that first day makes them friends.')] },
      { id: 'iwabee-yuino', role: 'Older student Boruto fights', text: [p('Held back twice and bitter about it, he picks on the Hokage’s son; the fight is the start of a friendship.')], gate: { anime: 2 } },
      { id: 'mitsuki', role: 'Transfer student', text: [p('Arrives in Boruto’s class in episode 5. In the manga, Mitsuki is introduced later, already part of Team 7.')] },
    ],
    places: [
      { id: 'hokage-monument', role: 'Where the train ends up', text: [p('The carved faces of every Hokage, now including Boruto’s father. The series opens on this same cliff, in ruins.')] },
      { id: 'konoha', role: 'Konohagakure', text: [p('The Hidden Leaf as a modern city — the setting the whole series starts from.')] },
    ],
    causes: [
      { kind: 'circumstance', text: 'A long peace has turned Konoha into a city where Academy children grow up in comfort and the Hokage is an overworked administrator.' },
      { kind: 'motivation', text: 'Boruto acts on instinct to protect someone being bullied, then to stop the train.' },
    ],
    consequences: [p('Boruto begins his Academy years with a reputation, and the friendships of these episodes — Shikadai, Denki, Iwabee, Mitsuki — carry through the anime.')],
    significance: [
      p('These episodes have no counterpart in the manga, which starts at the Chūnin Exams. They exist to make the reader know Boruto before the story tests him: a gifted boy who does the right thing in the most disruptive way possible.'),
      p('For anyone deciding where to start, they mark the clearest difference between the two versions of the story: the anime takes its time in a peaceful Konoha; the manga begins much closer to the danger.'),
    ],
    concepts: [
      { term: 'Ninja Academy', text: 'Konoha’s school for future shinobi. Graduates become genin and are placed in three-person squads under a jōnin.' },
      { term: 'Hokage', text: 'The leader of Konohagakure. Naruto Uzumaki holds the title as the Seventh.' },
    ],
    takeaways: [
      p('This is anime-original material; the manga does not include it.'),
      p('Boruto stops a runaway train on the way to the entrance ceremony and is suspended for two weeks when it crashes into the Hokage Rock.'),
      p('Shikadai, Denki, Iwabee and Mitsuki are introduced as his Academy circle.'),
    ],
    references: {
      episodes: [
        { from: 1, note: 'The train to the ceremony; the crash into the Hokage Rock; the suspension', treatment: 'original', status: 'listed' },
        { from: 2, note: 'Boruto starts at the Academy and fights Iwabee', treatment: 'original', status: 'listed' },
        { from: 5, note: 'Mitsuki joins the class', treatment: 'original', status: 'listed' },
      ],
      differences: [p('The manga has no Academy story: its first chapter begins with Sasuke’s return and the run-up to the Chūnin Exams.')],
    },
    provenance: [{ source: 'wp-episodes', covers: 'Episodes 1, 2 and 5: titles, air dates and summaries', status: 'listed' }],
    research: ['What possessed Denki is explained later in the anime; not researched for this entry.'],
  },
  {
    id: 'sasuke-returns',
    category: 'origin',
    summary: [p('Sasuke Uchiha comes home with a warning about a coming threat, and Boruto — who wants to beat his father more than he wants to understand him — asks Sasuke to become his teacher. Sasuke agrees on one condition: a Rasengan. The apprenticeship that begins here shapes Boruto for the rest of the series.')],
    background: [
      p('Naruto’s duties as Hokage leave little room for his family. Boruto feels the absence sharply and has turned it into resentment: he wants to surpass his father, preferably in front of him.'),
      p('Sasuke, Naruto’s old rival and closest friend, rarely lives in the village. He travels far beyond it, following traces of threats connected to the Ōtsutsuki, the clan of beings from beyond the world whose ancestor brought chakra to it.'),
    ],
    happened: [
      { heading: 'A warning', text: [p('Sasuke returns to Konoha to warn Naruto that enemies are coming. His arrival gives Boruto an idea: the one person his father treats as an equal could teach him how to win.')] },
      { heading: 'A condition', text: [p('Boruto asks Sasuke to take him as a student. Sasuke agrees to train him if he can produce a Rasengan, the spinning sphere of chakra that Naruto inherited from his own teacher’s line.')] },
      { heading: 'Training begins', text: [
        p('Boruto struggles to build the full technique and works his own version into existence: a small Rasengan that disappears from sight in flight and reappears at its target.'),
        p('Meanwhile the Chūnin Exams approach, and Boruto, Sarada and Mitsuki enter them as a team. Boruto is tempted by a shortcut — the scientific ninja tools that let anyone fire stored techniques — and has not decided what he thinks of them.'),
      ] },
    ],
    people: [
      { id: 'sasuke-uchiha', role: 'The returning teacher', text: [p('He comes back for Naruto, not for Boruto, but accepts the boy as his student. From here on Sasuke is Boruto’s mentor, and their bond becomes one of the series’ steadiest relationships.')] },
      { id: 'boruto-uzumaki', role: 'Asks to be taught', text: [p('His reason is not admirable — he wants to beat his father — and the story is honest about it. What he learns from Sasuke slowly changes the reason.')] },
      { id: 'naruto-uzumaki', role: 'Receives the warning', text: [p('As Hokage he has to take Sasuke’s warning seriously, even as his son treats his old friend as the way around him.')] },
    ],
    places: [{ id: 'konoha', role: 'Konohagakure', text: [p('The village Sasuke returns to, and where the exams will be held.')] }],
    causes: [
      { kind: 'immediate', text: 'Sasuke brings a warning of enemies and is in the village long enough for Boruto to ask.' },
      { kind: 'motivation', text: 'Boruto wants to surpass his father, and sees Sasuke as the fastest way to do it.' },
      { kind: 'long-term', text: 'The distance between Naruto and his son, born of a village that runs on its Hokage.', interpretation: true },
    ],
    consequences: [
      p('Boruto becomes Sasuke’s student and builds his own Rasengan, which becomes his signature technique.'),
      p('Sasuke later gives Boruto his old forehead protector, its Leaf symbol struck through, and Boruto wears it from then on.', G.momoshiki),
      p('The threat Sasuke warned of arrives at the exam finals: two members of the Ōtsutsuki clan.', G.momoshiki),
    ],
    significance: [
      p('Every later version of Boruto — the genin, the fugitive, the swordsman who returns three years later — has Sasuke’s training underneath it. This is where the teacher–student line that runs through the whole series is drawn.'),
      p('It also sets the story’s central question about shortcuts. Sasuke’s condition is effort; the exams will offer Boruto a machine that does the work for him.'),
    ],
    concepts: [
      { term: 'Rasengan', id: 'rasengan', text: 'A sphere of rotating chakra, handed down from the Fourth Hokage to Naruto. Each generation reshapes it.' },
      { term: 'Vanishing Rasengan', id: 'vanishing-rasengan', text: 'Boruto’s own small Rasengan, which disappears from view after it is thrown and reappears at the target.' },
      { term: 'Ōtsutsuki', id: 'otsutsuki-clan', text: 'A clan from beyond the world that plants Divine Trees on planets and consumes their chakra. Kaguya, ancestor of chakra on Earth, was one of them.' },
      { term: 'Scientific ninja tools', id: 'scientific-ninja-tools', text: 'Devices that store techniques in scrolls and release them without the user’s own chakra or hand seals.' },
    ],
    takeaways: [
      p('Sasuke returns to warn of enemies; Boruto asks him to be his teacher.'),
      p('Sasuke’s condition is a Rasengan; Boruto answers with his own vanishing version.'),
      p('Boruto enters the Chūnin Exams with Sarada and Mitsuki, unsure about scientific ninja tools.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 1, note: '“Uzumaki Boruto!!” — Boruto’s resentment, Sasuke’s return', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 2, note: '“The Training Begins!!”', precision: 'chapter', status: 'listed' },
      ],
      other: [{ work: 'Boruto: Naruto the Movie (2015)', note: 'The film tells this story first; the manga’s opening and the anime retell it.' }],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volume 1: chapter titles and summary', status: 'listed' },
      { source: 'wp-episodes', covers: 'States that the anime adapts Boruto: Naruto the Movie', status: 'listed' },
    ],
    research: ['The anime episodes that adapt Sasuke’s return (around episode 52 by title) were read only in a secondary summary; no anime reference is given.', 'That the manga’s first arc retells the 2015 film is widely documented but was not checked against a second source in this pass.'],
  },
  {
    id: 'chunin-exams',
    category: 'conflict',
    summary: [
      p('Konoha hosts the Chūnin Exams, and the new generation — Team 7 among them — competes in front of the village and the Hokage. For Boruto the exams become a test he chooses to cheat, and the moment he is caught is the moment the series turns his relationship with his father inside out.'),
    ],
    background: [
      p('Genin who want to rise to chūnin must pass exams held jointly by the allied villages. This time Konoha is the host, and genin arrive from the other villages, including Shinki of the Hidden Sand, the Fifth Kazekage’s adopted son.'),
      p('Team 7 — Boruto Uzumaki, Sarada Uchiha and Mitsuki, under Konohamaru Sarutobi — enters together. Boruto is training under Sasuke, is desperate for his father’s attention, and has access to scientific ninja tools: devices that fire stored techniques with no effort from the user.'),
    ],
    happened: [
      { heading: 'The early rounds', text: [p('The team works through the exam’s opening stages; in the anime, these include a flag-capture round before the field narrows to a tournament.')] },
      { heading: 'Boruto’s shortcut', text: [p('Boruto’s results are good enough to catch Naruto’s eye. But they are not entirely his: in the finals he uses a scientific ninja tool, which the exams forbid.', at(7, 66))] },
      { heading: 'Disqualified', text: [p('The use is exposed and Boruto is disqualified. The attention he wanted from his father arrives as public shame.', at(7, 66))] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Entrant', text: [p('Talented enough to do well honestly, he reaches for a tool instead. The exams expose how much his anger at his father is driving him.'), p('His disqualification is the low point he has to climb back from.', at(7, 66))] },
      { id: 'sarada-uchiha', role: 'Entrant', text: [p('Sasuke and Sakura’s daughter, who wants to be Hokage. She is Boruto’s teammate and often his conscience.')] },
      { id: 'mitsuki', role: 'Entrant', text: [p('The third member of Team 7, who came to Konoha from Orochimaru and has chosen to follow Boruto.')] },
      { id: 'naruto-uzumaki', role: 'The Hokage watching', text: [p('He attends as Hokage. His son’s performance gets his full attention for the first time — for the wrong reason.', at(7, 66))] },
      { id: 'shinki', role: 'Finalist', text: [p('A Sand genin who fights with iron sand and reaches the final rounds.')], gate: at(7, 66) },
    ],
    groups: [{ id: 'team-7', role: 'Entrants', text: [p('The new Team 7 carries the number of Naruto’s own squad; the exams are its first test in public.')] }],
    places: [{ id: 'konoha', role: 'Host village', text: [p('The Leaf hosts the exams, so the finals take place in front of its people and its Hokage.')] }],
    causes: [
      { kind: 'circumstance', text: 'The Chūnin Exams are a regular joint event of the allied villages; this round falls to Konoha.' },
      { kind: 'motivation', text: 'Boruto wants to win in front of his father, and treats the tool as a way to make sure he does.', gate: at(7, 66) },
    ],
    consequences: [
      p('Boruto is disqualified. The confrontation with his father that follows is cut short almost immediately.', at(7, 66)),
      p('Two Ōtsutsuki attack the finals before they can end, and the exams are cancelled.', G.momoshiki),
      p('The anime finally completes the exams much later, in an original story of its own.', { anime: 227 }),
    ],
    significance: [
      p('The exams are where Boruto’s story becomes a story about character rather than talent. He has every gift and still chooses the shortcut; being caught forces him to decide what kind of shinobi he wants to be.'),
      p('They also put scientific ninja tools at the centre of the series. The question of whether a technique you did not earn is still yours runs from this arena to the Kara era, where entire enemies are built from such tools.', at(7, 66)),
    ],
    concepts: [
      { term: 'Chūnin Exams', text: 'Joint promotion exams of the allied villages. Genin compete in stages; judges decide promotions on conduct as well as results.' },
      { term: 'Scientific ninja tools', id: 'scientific-ninja-tools', text: 'Devices that store techniques in scrolls and release them without chakra or hand seals. Their use is barred at the exams.' },
      { term: 'Ninja tool gauntlet', id: 'ninja-tool-gauntlet', text: 'The gauntlet that takes sealed-technique scrolls — the tool Boruto uses.', gate: at(7, 66) },
    ],
    takeaways: [
      p('Konoha hosts the exams; Team 7 enters with genin from the other villages.'),
      p('Boruto uses a forbidden scientific ninja tool in the finals and is disqualified.', at(7, 66)),
      p('The finals are interrupted by an Ōtsutsuki attack.', G.momoshiki),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 3, note: '“The Chunin Exam Begins!!”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 4, to: 7, note: 'Volume 2 — Boruto’s disqualification for using ninja tech', precision: 'volume', status: 'listed', gate: at(7, 66) },
      ],
      episodes: [
        { from: 56, note: '“Rivals, Gather!” — genin from the other villages arrive', treatment: 'expanded', status: 'listed', gate: at(3, 61) },
        { from: 57, to: 61, note: 'The exam rounds: flag capture, then the tournament', treatment: 'expanded', status: 'listed', gate: at(3, 61) },
      ],
      other: [{ work: 'Boruto: Naruto the Movie (2015)', note: 'Tells the exams first; the manga and anime retell them.' }],
      differences: [p('The anime spreads the exams over several episodes with rounds the manga covers in a few pages, so its exam material is marked as expanded.')],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volumes 1–2: chapter titles and summaries', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 56–61: titles and summaries', status: 'listed' },
    ],
    research: ['Which chapter shows the disqualification itself is not pinned by the listing (volume 2, chapters 4–7).'],
  },
  {
    id: 'momoshiki-attack',
    category: 'conflict',
    summary: [p('Two members of the Ōtsutsuki clan, Momoshiki and Kinshiki, attack the exam finals to take Naruto and the Nine-Tails’ chakra. The rescue that follows reconciles Boruto with his father and ends with Boruto striking the final blow — and with Momoshiki leaving a mark on his palm. That mark, the Karma, is the thread the rest of the series is tied to.')],
    background: [
      p('The Ōtsutsuki are beings from beyond the world who plant Divine Trees on planets and harvest the chakra they yield. Kaguya, one of their clan, was the ancestor of chakra on Earth; she was sealed away in the last war. Sasuke has been tracking signs of others.'),
      p('Naruto carries Kurama, the Nine-Tailed Fox, whose enormous chakra is exactly what an Ōtsutsuki would want. When the attack comes, Boruto has just been disqualified from the exams in disgrace.'),
    ],
    happened: [
      { heading: 'The finals are struck', text: [p('Momoshiki and Kinshiki Ōtsutsuki descend on the arena. Their target is Naruto — or rather the chakra he and Kurama hold. To protect the village and the people in the stands, Naruto lets himself be captured.')] },
      { heading: 'The rescue', text: [
        p('Sasuke and the Kage of the allied villages set out after them, and Boruto goes too. On the way, the boy who resented his father fights at his side and sees what being Hokage costs.'),
        p('When Kinshiki is beaten, Momoshiki turns him into a chakra fruit and consumes him to take his power.'),
      ] },
      { heading: 'Father and son', text: [
        p('Naruto and Sasuke take on the strengthened Momoshiki, who recovers in a way that involves the scientific ninja tools developed by Katasuke, the Leaf’s tool designer.'),
        p('Naruto pours his chakra into Boruto, and together they make a Rasengan of enormous size. With Sasuke’s help, Boruto lands it and kills Momoshiki.'),
      ] },
      { heading: 'The mark', text: [p('Before he dies, Momoshiki leaves a seal on Boruto’s right palm. Its name — Karma — and its purpose are not yet understood.')] },
    ],
    people: [
      { id: 'momoshiki-otsutsuki', role: 'Attacker', text: [
        p('An Ōtsutsuki who came to Earth to harvest chakra. He does not die entirely here: the Karma he leaves is a record of himself.'),
        p('He will speak to Boruto again, and later act through him.', at(43, 210)),
      ] },
      { id: 'kinshiki-otsutsuki', role: 'Attacker', text: [p('Momoshiki’s companion, consumed by him as a chakra fruit once he is beaten.')] },
      { id: 'naruto-uzumaki', role: 'Taken, then rescued', text: [p('He gives himself up to protect the village. Being rescued by his son changes how both of them see each other.')] },
      { id: 'sasuke-uchiha', role: 'Leads the rescue', text: [p('He brings the Kage and Boruto to the Ōtsutsuki and helps his student land the final blow.')] },
      { id: 'boruto-uzumaki', role: 'Defeats Momoshiki', text: [p('He arrives in disgrace and leaves having fought beside his father. He also leaves with a mark he cannot read.')] },
      { id: 'gaara', role: 'One of the Kage', text: [p('The Fifth Kazekage joins the rescue alongside the other Kage.')] },
      { id: 'kurama', role: 'What the invaders want', text: [p('The Nine-Tails’ chakra is the prize that makes Naruto the target.')] },
      { id: 'katasuke-tono', role: 'Tool developer', text: [p('The Leaf’s scientific ninja tool developer, whose devices figure in Momoshiki’s defeat.')] },
    ],
    groups: [{ id: 'otsutsuki-clan', role: 'The invaders’ clan', text: [p('Momoshiki and Kinshiki are the first Ōtsutsuki to reach Earth in the Boruto era.')] }],
    places: [{ id: 'konoha', role: 'Where the attack begins', text: [p('The assault falls on the exam arena in the middle of the village.')] }],
    causes: [
      { kind: 'immediate', text: 'Momoshiki and Kinshiki come for Naruto because of the chakra he holds.' },
      { kind: 'long-term', text: 'The Ōtsutsuki harvest chakra from worlds; Earth’s great reserves of it make it a target.' },
      { kind: 'motivation', text: 'Naruto surrenders himself to keep the village and the crowd out of the fight.' },
    ],
    consequences: [
      p('Boruto and Naruto are reconciled: the son who resented his father has fought at his side.'),
      p('The exams are cancelled before they can finish.'),
      p('Boruto carries Momoshiki’s seal on his palm. It is called a Karma, and people who bear such marks are hunted by an organisation called Kara.', G.mujina),
      p('The Karma turns out to be Momoshiki’s way back: a bearer is slowly made into the vessel for the Ōtsutsuki who marked him.', at(47, 214)),
    ],
    significance: [
      p('If one event has to be remembered from the first part of Boruto, it is this one. The fight resolves the father-and-son story the series opened with, and in the same moment starts the story that replaces it: Boruto is now marked by an Ōtsutsuki.'),
      p('It also shows the shape of every later threat. The danger to this world comes from beings who see people as harvests and vessels, and the Hokage alone cannot stop them.'),
    ],
    concepts: [
      { term: 'Karma', id: 'karma', text: 'A mark an Ōtsutsuki leaves on a chosen vessel. It holds the Ōtsutsuki’s information, lends the bearer power — and, over time, works to rebuild its owner inside them.' },
      { term: 'Chakra fruit', id: 'chakra-fruit', text: 'The form in which the Ōtsutsuki consume chakra. Momoshiki even turns Kinshiki into one.' },
      { term: 'Ōtsutsuki clan', id: 'otsutsuki-clan', text: 'Beings from beyond the world who plant Divine Trees and harvest chakra.' },
      { term: 'Kage', text: 'The leaders of the five great villages: the Hokage of Konoha, the Kazekage of Suna and their counterparts.' },
    ],
    takeaways: [
      p('Momoshiki and Kinshiki Ōtsutsuki attack the exam finals to take Naruto’s chakra.'),
      p('Naruto surrenders to protect the village; Sasuke, the Kage and Boruto rescue him.'),
      p('Momoshiki consumes Kinshiki as a chakra fruit.'),
      p('Boruto, with Naruto’s chakra and Sasuke’s help, kills Momoshiki with a giant Rasengan.'),
      p('Momoshiki leaves the Karma on Boruto’s right palm.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 5, note: '“Momoshiki and Kinshiki!!” — the attack', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 6, to: 7, note: '“Buffoon”, “Collision…!!” — the rescue; Momoshiki consumes Kinshiki', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 8, to: 10, note: 'Momoshiki defeated; the seal on Boruto’s hand (chapter 10: “My Story!!”)', precision: 'volume', status: 'listed' },
      ],
      episodes: [
        { from: 61, note: 'Momoshiki and Kinshiki arrive at the arena', treatment: 'adaptation', status: 'listed' },
        { from: 62, to: 65, note: 'The invasion, the rescue and Momoshiki’s defeat; the seal called Karma (65)', treatment: 'adaptation', status: 'listed' },
        { from: 66, note: '“My Story!” — the aftermath', treatment: 'adaptation', status: 'partial' },
      ],
      other: [{ work: 'Boruto: Naruto the Movie (2015)', note: 'The first telling of the attack and the rescue.' }],
      differences: [p('The episode summaries credit Naruto and Sasuke with defeating Momoshiki in episode 65, where the manga’s summary has Boruto deliver the killing blow with their help. The summaries are short, so treat this as a difference of emphasis until checked against the episodes.')],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volumes 2–3: chapter titles and summaries', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episodes 61–66: titles and summaries (66 from a secondary summary)', status: 'listed' },
    ],
    research: ['How exactly Katasuke’s tools figure in Momoshiki’s recovery is described only loosely in the listing.'],
  },
  {
    id: 'mitsuki-disappearance',
    category: 'mission',
    summary: [p('An anime-original story told after the exams: Mitsuki leaves Konoha without explanation, and Boruto and Sarada go after him. It is the anime’s first long arc of its own, and it ends with Team 7 put back together.')],
    background: [
      p('Mitsuki came to Konoha from Orochimaru, the former Sannin whose experiments once made him one of the Leaf’s great enemies. He has told Boruto that he chose him as the person to follow.'),
      p('This arc exists only in the anime. It sits between the exams and the Mujina Bandits in the anime’s order; the manga goes straight from one to the other.'),
    ],
    happened: [
      { heading: 'Gone', text: [p('Mitsuki disappears from the village (episode 72). Boruto and Sarada, refusing to accept that he simply left, begin to search.')] },
      { heading: 'The search', text: [p('Their first stop is Orochimaru’s laboratory (episode 73). The trail leads on to Ryūchi Cave (episodes 74–76).')] },
      { heading: 'Reunion — and a choice', text: [p('Boruto finds Mitsuki (episode 79), but Mitsuki chooses to stay with the people he has fallen in with, among them one called Kokuyō (episode 80).')] },
      { heading: 'Back together', text: [p('In the end Mitsuki turns on Ku, the figure behind them (episode 89), and Team 7 is reinstated (episode 92).')] },
    ],
    people: [
      { id: 'mitsuki', role: 'Leaves the village', text: [p('The arc is about him: why someone made in a laboratory would walk away, and what brings him back to the friends he chose.')] },
      { id: 'boruto-uzumaki', role: 'Searches for him', text: [p('He treats his friend’s disappearance as something to fix, not accept.')] },
      { id: 'sarada-uchiha', role: 'Searches for him', text: [p('She goes with Boruto to bring their teammate home.')] },
    ],
    groups: [{ id: 'team-7', role: 'The squad', text: [p('Broken up by Mitsuki’s departure, then reinstated at the end of the arc.')] }],
    others: [{ name: 'Kokuyō', role: 'One of those Mitsuki stays with' }, { name: 'Ku', role: 'The figure Mitsuki finally turns on' }],
    causes: [{ kind: 'immediate', text: 'Mitsuki leaves the village; his reasons are the arc’s mystery.' }],
    consequences: [p('Team 7 is restored, and Mitsuki’s place in it is a choice he has made again.')],
    significance: [p('For viewers of the anime it deepens Mitsuki long before the manga does, and it is the clearest example of how the anime builds its own stories between manga events. None of it is part of the manga’s continuity.')],
    takeaways: [
      p('Anime-original: episodes 72–92.'),
      p('Mitsuki leaves; Boruto and Sarada track him from Orochimaru’s lab to Ryūchi Cave and beyond.'),
      p('He turns on Ku, and Team 7 is reinstated.'),
    ],
    references: {
      episodes: [
        { from: 72, note: 'Mitsuki disappears', treatment: 'original', status: 'listed' },
        { from: 73, to: 76, note: 'Orochimaru’s lab; the search reaches Ryūchi Cave', treatment: 'original', status: 'listed' },
        { from: 79, to: 80, note: 'Reunion; Mitsuki stays with Kokuyō', treatment: 'original', status: 'listed' },
        { from: 89, note: 'Mitsuki turns on Ku', treatment: 'original', status: 'listed' },
        { from: 92, note: 'Team 7 is reinstated', treatment: 'original', status: 'listed' },
      ],
      differences: [p('Not in the manga.')],
    },
    provenance: [{ source: 'wp-episodes', covers: 'Episodes 72–92: titles and summaries', status: 'listed' }],
    research: ['Mitsuki’s reasons for leaving and who Ku is are not covered by the summaries read; to be written from the episodes.'],
  },
  {
    id: 'time-slip',
    category: 'conflict',
    summary: [p('Told only in the anime, for the original manga’s twentieth anniversary: Urashiki steals an Ōtsutsuki relic and travels back to Naruto’s childhood to take the Nine-Tails’ chakra. Boruto and Sasuke follow him into the past and fight beside a young Naruto and Jiraiya.')],
    background: [
      p('Urashiki has been hunting tailed beast chakra since the Chūnin Exams. With the tailed beasts in hiding, he turns to the one inside Naruto.'),
      p('This arc exists only in the anime. It sits between the One-Tail escort and the Mujina Bandits in the anime’s order; nothing in it is part of the manga.'),
    ],
    happened: [
      { heading: 'The relic', text: [p('Urashiki raids Konoha’s patrol, drains Mirai’s chakra and uses her, disguised as himself, to draw the village’s shinobi away. He takes Karasuki, a relic of his clan that Konoha was holding. Boruto and Sasuke catch him as he uses it and follow him into the void, which separates him from the relic.')] },
      { heading: 'Into the past', text: [p('Boruto and Sasuke reach the past a few days before Urashiki, shortly after the young Sasuke has left the village. They meet the boy Naruto, and Jiraiya joins them.')] },
      { heading: 'Hunting the Nine-Tails', text: [p('Urashiki’s hook cannot draw chakra through Naruto’s seal, and when he reaches into Naruto’s mind the Nine-Tails’ chakra burns him. With his blue Rinnegan he jumps a few seconds back in time, so he seems to see every attack coming, and he wounds Jiraiya.')] },
      { heading: 'Inside the toad', text: [p('Jiraiya traps everyone, Urashiki included, inside a summoned toad whose belly is full of acid vapour. Each jump back in time keeps Urashiki in it longer, so he weakens first, and Naruto and Boruto knock him down.')] },
      { heading: 'The last form', text: [p('Urashiki eats his stored chakra and his own eyes and becomes a winged monster. Naruto and Boruto perfect a combined Rasengan and, with Jiraiya and Sasuke, destroy him.')] },
    ],
    people: [
      { id: 'urashiki-otsutsuki', role: 'Goes back in time', text: [p('The anime’s recurring Ōtsutsuki hunter, who finally reaches for the Nine-Tails and dies trying.')] },
      { id: 'boruto-uzumaki', role: 'Follows him into the past', text: [p('Meets his father as a boy, and fights beside him.')] },
      { id: 'sasuke-uchiha', role: 'Follows him into the past', text: [p('Arrives soon after his younger self has left Konoha.')] },
      { id: 'naruto-uzumaki', role: 'His target, as a boy', text: [p('The Nine-Tails inside him is what Urashiki came for; its chakra is also what protects him.')] },
      { id: 'mirai-sarutobi', role: 'Used as a decoy', text: [p('Drained by Urashiki in the present and used to pull Konoha’s shinobi away from the relic.')] },
    ],
    places: [{ id: 'konoha', role: 'Then and now', text: [p('Where the relic was kept, and where the boy Naruto lives.')] }],
    others: [
      { name: 'Jiraiya', role: 'Fights beside them in the past' },
      { name: 'Karasuki', role: 'The Ōtsutsuki relic that opens the way back' },
    ],
    causes: [{ kind: 'motivation', text: 'Urashiki wants the Nine-Tails’ chakra and goes back to a time when its host is a boy.' }],
    consequences: [p('Urashiki, the anime’s recurring Ōtsutsuki threat, is gone.')],
    significance: [p('An anniversary story: Boruto meets his father and Jiraiya as they were. For the anime’s main thread it matters mostly as the end of Urashiki.')],
    takeaways: [
      p('Anime-original: episodes 128–136, made for the original manga’s twentieth anniversary.'),
      p('Urashiki uses the relic Karasuki to reach Naruto’s childhood; Boruto and Sasuke follow.'),
      p('Jiraiya’s toad wears him down, and Naruto and Boruto destroy him with a combined Rasengan.'),
    ],
    references: {
      episodes: [{ from: 128, to: 136, note: 'The Time Slip Arc', treatment: 'original', status: 'partial' }],
      differences: [p('Not in the manga.')],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Urashiki Ōtsutsuki (Time Slip section) and the Time Slip Arc page', status: 'partial' }],
    research: ['Which episode each step falls in, and how the trip ends for the young Naruto and Jiraiya, are not in the pages read.'],
  },
  {
    id: 'flash-forward',
    category: 'origin',
    summary: [p('Boruto’s first pages and first episode open years ahead of the story: an older Boruto faces a rival above a ruined Konoha. The series then rewinds to childhood. The scene is a promise the story is still travelling toward.')],
    background: [p('Instead of beginning at the beginning, the series begins with an ending of sorts. Before the reader meets Boruto as a child, they see him grown, in a village reduced to rubble, facing an enemy who seems to know him well.')],
    happened: [
      { heading: 'The opening scene', text: [p('In the framing scene, Konoha is in ruins and the Hokage Rock is broken. An older Boruto stands facing Kawaki.')] },
      { heading: 'The rewind', text: [p('The story then jumps back years, to Boruto as a child in a peaceful Konoha, and follows him forward from there.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Older Boruto', text: [p('Older, and alone in a ruined village — nothing like the boy the story then introduces.')] },
      { id: 'kawaki', role: 'Faces Boruto', text: [
        p('In the opening scene he is only an enemy with a name.'),
        p('He becomes one of the story’s central figures: a boy Naruto takes into his own home.', G.kawaki),
      ] },
    ],
    places: [
      { id: 'hokage-monument', role: 'Ruined', text: [p('The faces of the Hokage, broken — the image that tells the reader how far things will fall.')] },
      { id: 'konoha', role: 'In ruins', text: [p('The peaceful city of the opening episodes, destroyed.')] },
    ],
    significance: [
      p('The flash-forward is the series’ compass. Every era since has been read against it: how does a boy who grows up in peace end up there, and why is the person he faces Kawaki?'),
      p('By the end of the first part, the two have literally traded places in the world’s memory, and the scene feels closer than ever.', G.omnipotence),
      p('The story has not reached it yet. The Chronicle keeps it at the end of the timeline, as the series does.'),
    ],
    takeaways: [
      p('The series opens on a future scene, then rewinds to Boruto’s childhood.'),
      p('Older Boruto faces Kawaki above a ruined Konoha.'),
      p('As of the latest chapters covered here, the story has not reached this moment.'),
    ],
    references: {
      chapters: [{ series: 'manga', from: 1, note: 'The framing scene that opens “Uzumaki Boruto!!”', precision: 'chapter', status: 'listed' }],
      episodes: [{ from: 1, note: 'The episode opens years before Boruto’s fight with Kawaki', treatment: 'adaptation', status: 'listed' }],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volume 1: Kawaki named only as the enemy in the framing narrative', status: 'listed' },
      { source: 'wp-episodes', covers: 'Episode 1 summary', status: 'listed' },
    ],
    research: ['What is said in the scene is not described here: it was not checked against the chapter.', 'Whether later chapters revisit or recontextualise the scene is not covered.'],
  },
];
