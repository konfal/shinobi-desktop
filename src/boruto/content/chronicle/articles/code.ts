import { G, at, p } from '../../kit.ts';
import type { ChronicleArticle } from '../schema.ts';

/**
 * The Code era: manga volumes 14–20 (chapters 55–80), and the anime's own
 * completion of the Chūnin Exams. Research: Wikipedia chapter list (volumes
 * 14–19; volume 20 only through a secondary extraction), VIZ's volume 20
 * page, and the episode list (episodes 221–227), read 7 December 2026.
 */
export const codeEra: ChronicleArticle[] = [
  {
    id: 'code-vow',
    category: 'aftermath',
    summary: [p('With Isshiki dead, Konoha hides what happened and benches Team 7, while Kara’s last Inner, Code, swears to finish his master’s work. He gathers two of Amado’s creations — Eida, whose presence charms almost anyone, and her brother Daemon. The pieces of the first part’s final conflict are set out.')],
    background: [
      p('The battle with Isshiki has cost Naruto Kurama and Sasuke his Rinnegan. Kara’s leadership is gone, but not all of its people.'),
      p('Code worshipped Isshiki. He carries a White Karma of his own, and he was not at the final battle.'),
    ],
    happened: [
      { heading: 'Code', text: [p('Code is revealed to bear a White Karma. Isshiki’s spirit visits him, and Code vows revenge (chapters 55–56).')] },
      { heading: 'The cover-up', text: [p('Konoha keeps the Karma incident from the public and puts Team 7 on hiatus. Amado gives Konoha intelligence and rebuilds Kawaki’s arm.')] },
      { heading: 'Eida and Daemon', text: [p('Code recruits Eida and Daemon, enhanced Outers marked by Jigen (chapter 57, “Eida”). Eida charms anyone who sees her — except the Ōtsutsuki and her own blood relatives.')] },
      { heading: 'A plan', text: [p('Code plans to force Amado to remove the limiters that hold back his power (chapters 58–59).')] },
    ],
    people: [
      { id: 'code', role: 'Vows revenge', text: [p('Isshiki’s most devoted follower, now acting alone. His goal is to complete what Isshiki began, which puts both Kawaki and Boruto in his sights.')] },
      { id: 'eida', role: 'Recruited', text: [p('A cyborg created by Amado whose charm bends almost everyone — which leaves her lonely, because no feeling toward her can be trusted.')] },
      { id: 'daemon', role: 'Recruited', text: [p('Eida’s younger brother. Hostility aimed at him is turned back on the attacker.')] },
      { id: 'amado', role: 'Works for Konoha now', text: [p('He shares what he knows and repairs Kawaki, but his knowledge is exactly what Code wants.')] },
      { id: 'kawaki', role: 'Rebuilt arm', text: [p('Lost his arm and his Karma in the war with Isshiki; Amado rebuilds the arm.')] },
      { id: 'boruto-uzumaki', role: 'Hiding his Karma', text: [p('Still carries Momoshiki’s Karma, now known to be able to take him over.')] },
      { id: 'isshiki-otsutsuki', role: 'Appears to Code', text: [p('Dead, but his spirit appears to Code and sets him in motion.')] },
    ],
    groups: [{ id: 'team-7', role: 'Put on hiatus', text: [p('Benched as part of the village’s silence about the Karma.')] }],
    causes: [
      { kind: 'immediate', text: 'Isshiki’s death leaves Code without a master and with a purpose.' },
      { kind: 'motivation', text: 'Code wants to complete Isshiki’s work.' },
      { kind: 'circumstance', text: 'Konoha chooses secrecy over explaining Karma to its people.' },
    ],
    consequences: [p('Code moves on the village, and his first target is Kawaki.', at(67))],
    significance: [
      p('The Code era opens on a quiet note on purpose. The great enemy is dead; what is left is the people who served him, the secrets the village keeps, and two boys with marks that can take them over.'),
      p('Eida’s introduction plants the power that will end the first part.', G.omnipotence),
    ],
    concepts: [
      { term: 'White Karma', text: 'Code’s own mark. It is described as a Karma, but Code is not an Ōtsutsuki’s vessel in the way Boruto and Kawaki are.' },
      { term: 'Limiters', text: 'Restraints on Code’s power. Only Amado can remove them.' },
      { term: 'Outers', id: 'kara', text: 'Kara’s agents outside its inner circle. Eida and Daemon were among them.' },
    ],
    takeaways: [
      p('Code, Kara’s last Inner, vows to finish Isshiki’s work.'),
      p('Konoha covers up the Karma incident and puts Team 7 on hiatus.'),
      p('Amado works with Konoha and rebuilds Kawaki’s arm.'),
      p('Code recruits Eida and Daemon; Eida charms almost anyone.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 55, note: '“Legacy” — Code’s White Karma and his vow', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 56, note: '“Code”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 57, note: '“Eida”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 58, to: 59, note: '“The Right Job for Idiots and Bastards”, “Knight”', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Volumes 14–15: chapter titles and summaries', status: 'listed' }],
    research: ['The listing also mentions medicine Amado gives Boruto and a suggestion of Kawaki’s about Code; both were too unclear in the summary to include.', 'Whether the anime’s final episodes (287–293) adapt this material was seen only in a secondary summary; the event stays manga-gated.'],
  },
  {
    id: 'chunin-exams-resume',
    category: 'mission',
    summary: [p('An anime-original story: the Chūnin Exams that the Ōtsutsuki attack cut short are finally completed. Team 7 competes again, and the promotions that follow change the squad.')],
    background: [
      p('In the manga, the exams Boruto was disqualified from end with Momoshiki’s attack and are never resumed. The anime had already shown the village discussing the unresolved results (episode 112, “The Chunin Selection Conference”).'),
      p('In the anime’s order, this story comes right after the battle with Isshiki.'),
    ],
    happened: [
      { heading: 'The exams resume', text: [p('The exams are held again (episode 221), and the finalists prepare the night before the final round (episode 222).')] },
      { heading: 'The matches', text: [p('Episodes 223–227 cover the final matches.')] },
      { heading: 'Promotion', text: [p('Episode 227, “Team 7’s Last Mission?!”, settles the promotions — and with them, whether Team 7 stays together.')] },
    ],
    people: [
      { id: 'boruto-uzumaki', role: 'Entrant', text: [p('Back in the arena where he once cheated.')] },
      { id: 'sarada-uchiha', role: 'Entrant', text: [p('Competes again with her team.')] },
      { id: 'mitsuki', role: 'Entrant', text: [p('Competes again with his team.')] },
    ],
    groups: [{ id: 'team-7', role: 'Entrants', text: [p('The question the arc ends on is whether promotion splits the squad.')] }],
    places: [{ id: 'konoha', role: 'Host village', text: [p('The exams return to Konoha.')] }],
    significance: [p('It gives anime viewers the ending the manga never wrote: Boruto gets to finish the exam he lost, honestly. It is a clear example of the anime filling a gap left by the manga, and it is not part of the manga’s continuity.')],
    takeaways: [
      p('Anime-original: episodes 221–227.'),
      p('The interrupted Chūnin Exams are completed.'),
      p('Episode 227 settles Team 7’s promotions.'),
    ],
    references: {
      episodes: [
        { from: 112, note: '“The Chunin Selection Conference” — the results left unsettled', treatment: 'original', status: 'listed' },
        { from: 221, note: '“The Chunin Exams Resume”', treatment: 'original', status: 'listed' },
        { from: 222, note: '“The Night Before the Final Round”', treatment: 'original', status: 'listed' },
        { from: 223, to: 227, note: 'The matches and the promotions', treatment: 'original', status: 'listed' },
      ],
      differences: [p('Not in the manga, where the exams are never resumed.')],
    },
    provenance: [{ source: 'wp-episodes', covers: 'Episodes 112 and 221–227: titles and summaries', status: 'listed' }],
    research: ['Who is promoted is not stated in the summaries read; deliberately left out until checked against episode 227.'],
  },
  {
    id: 'code-strikes',
    category: 'upheaval',
    summary: [p('Konoha welcomes Kawaki as Naruto’s son — and Kawaki slips away to offer his life to Code so no one else gets hurt. Boruto follows. Code attacks them both, Momoshiki takes over Boruto and joins Code against the Hokage, and Boruto asks Kawaki to stop him by any means. Kawaki tries. It ends with Momoshiki giving up his own rebirth to save Boruto.')],
    background: [
      p('Code is free, angry and looking for Kawaki. Konoha is keeping the Karma secret.'),
      p('Kawaki has come to love the Uzumaki family, and believes his presence is what puts them in danger.'),
    ],
    happened: [
      { heading: 'Claw Marks', text: [p('Black bands appear around the village: Code’s Claw Marks, which let him teleport wherever they are (chapters 60–61).')] },
      { heading: 'A place to belong', text: [p('Naruto accepts Kawaki as his son, and the family throws him a welcome party; Boruto gives him his headband (chapter 60, “Place to Belong”).')] },
      { heading: 'The run-in', text: [p('Kawaki uses latent Ōtsutsuki powers to slip away and offers his life to Code. Code refuses and attacks both Kawaki and Boruto, who had followed him (chapter 62, “Run-in”). Boruto’s right eye shows Momoshiki’s Byakugan.')] },
      { heading: 'Momoshiki returns', text: [p('Momoshiki takes over Boruto and overpowers Code, who tries to take Kawaki and retreats. When Naruto and Shikamaru arrive, Momoshiki turns on the Hokage and joins Code to kill him (chapters 64–66).')] },
      { heading: '“Stop me”', text: [p('Kawaki fights Momoshiki, and Boruto — surfacing for a moment — asks Kawaki to kill him before Momoshiki can take him for good. Kawaki tries; Daemon, turning an attack back on him, knocks him out (chapter 67, “Rift”).')] },
      { heading: 'A wound repaired', text: [p('Boruto wakes. A flashback reveals that Momoshiki repaired Boruto’s wound with his own incomplete Karma, giving up his own chance to be reborn.')] },
    ],
    people: [
      { id: 'code', role: 'Attacks both boys', text: [p('He wants Kawaki, and fights both boys before retreating.')] },
      { id: 'kawaki', role: 'Offers his life', text: [p('He tries to trade himself for his family’s safety, then has to decide whether to kill his brother.')] },
      { id: 'boruto-uzumaki', role: 'Asks Kawaki to stop him', text: [p('The boy who once only wanted to beat his father asks to be killed rather than be used against him.')] },
      { id: 'momoshiki-otsutsuki', role: 'Takes over Boruto', text: [p('He turns on the Hokage, then, in the end, spends his own rebirth to keep Boruto alive.')] },
      { id: 'naruto-uzumaki', role: 'Accepts Kawaki as his son', text: [p('He welcomes Kawaki formally into the family, then finds himself the target of his own son’s body.')] },
      { id: 'shikamaru-nara', role: 'Arrives with Naruto', text: [p('Arrives with Naruto as Momoshiki turns on them.')] },
      { id: 'daemon', role: 'Turns Kawaki’s attack back', text: [p('His power reflects hostility, and it decides the fight’s ending.')] },
    ],
    causes: [
      { kind: 'immediate', text: 'Kawaki leaves to offer himself to Code.' },
      { kind: 'motivation', text: 'Kawaki believes his presence endangers the family he has come to love.' },
      { kind: 'long-term', text: 'Momoshiki’s Karma has been waiting for the moment Boruto is pushed too far.' },
    ],
    consequences: [
      p('Momoshiki’s will is quieter, but his power is now part of Boruto.'),
      p('Something has broken between Kawaki and Boruto.'),
      p('Shikamaru sets a trap for Code.', at(71)),
    ],
    significance: [
      p('This is the emotional centre of the Code era. Every relationship the series has built — father and son, adopted brothers, Boruto and the Ōtsutsuki inside him — is tested in the same fight.'),
      p('Boruto’s request to Kawaki is the clearest statement yet of who he has become: someone who would rather die than be used to hurt the people he loves. The “rift” of chapter 67’s title runs straight into the end of the first part.'),
    ],
    concepts: [
      { term: 'Claw Marks', text: 'Black bands Code can leave anywhere; he can teleport to any of them.' },
      { term: 'Byakugan', id: 'byakugan', text: 'Boruto’s right eye shows an Ōtsutsuki variant of it, which came from Momoshiki.' },
      { term: 'Karma', id: 'karma', text: 'Momoshiki uses his own, incomplete, to heal Boruto, and loses his chance to be reborn.' },
    ],
    takeaways: [
      p('Naruto formally accepts Kawaki as his son.'),
      p('Kawaki offers his life to Code; Code attacks him and Boruto.'),
      p('Momoshiki takes over Boruto and joins Code against Naruto.'),
      p('Boruto asks Kawaki to kill him; Daemon turns an attack back on Kawaki.'),
      p('Momoshiki repairs Boruto’s wound with his own incomplete Karma, giving up his rebirth.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 60, note: '“Place to Belong” — the welcome party', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 61, note: '“Madness”', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 62, note: '“Run-in” — Kawaki and Code', precision: 'chapter', status: 'listed' },
        { series: 'manga', from: 63, to: 66, note: '“Ask No Questions”, “Control”, “Karma Power”, “Do-or-Die”', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 67, note: '“Rift”', precision: 'chapter', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Volumes 16–17: chapter titles and summaries', status: 'listed' }],
    research: ['The anime’s last episodes carry titles such as “Claw Marks” and “Control” (287–291), seen only in a secondary summary; check whether they adapt these chapters before adding anime references.', 'The precise injury Boruto suffers in chapter 67 is described only loosely in the listing.'],
  },
  {
    id: 'amado-captured',
    category: 'conflict',
    summary: [p('Shikamaru sets a trap for Code using Delta, but Eida’s charm turns the room and Code escapes with Amado. Under torture Amado holds out, and it is Daemon — not Konoha — who finally defeats Code. Code retreats alone, swearing revenge on everyone who failed him.')],
    background: [
      p('Boruto has survived Momoshiki’s takeover and is stronger for the power Momoshiki left him. Sarada and Mitsuki want to help him carry it.'),
      p('Amado has secretly restored Kawaki’s Karma, and is questioned for it.'),
    ],
    happened: [
      { heading: 'A scar', text: [p('Boruto’s new strength and his friends’ worry for him (chapter 68, “Scar”).')] },
      { heading: 'The trap', text: [p('Shikamaru uses Delta to set a trap to capture Code. Eida charms everyone in the room, and Code kidnaps Amado (chapter 69, “Captives”).')] },
      { heading: 'Daemon', text: [p('Code tortures Amado for the removal of his limiters. Daemon defeats Code (chapters 70–71).')] },
      { heading: 'Alone', text: [p('Code retreats and vows revenge on his former companions, on the Hokage and on Konoha (chapter 71, “Hindrance”).')] },
    ],
    people: [
      { id: 'amado', role: 'Taken by Code', text: [p('Questioned by Konoha for restoring Kawaki’s Karma in secret, then kidnapped by Code for what only he can do.')] },
      { id: 'code', role: 'Kidnaps Amado', text: [p('He gets Amado, and loses everything else.')] },
      { id: 'eida', role: 'Charms the room', text: [p('Her power overturns Konoha’s trap without a fight.')] },
      { id: 'daemon', role: 'Defeats Code', text: [p('He decides the confrontation.')] },
      { id: 'shikamaru-nara', role: 'Plans the trap', text: [p('He plans to capture Code with Delta’s help; Eida’s power defeats the plan.')] },
      { id: 'delta', role: 'Part of the trap', text: [p('The former Kara Inner is used in Konoha’s plan to capture Code.')] },
      { id: 'kawaki', role: 'His Karma restored', text: [p('Amado has secretly restored his Karma.')] },
    ],
    causes: [
      { kind: 'immediate', text: 'Konoha sets a trap to capture Code after his attack.' },
      { kind: 'motivation', text: 'Code wants Amado to remove his limiters.' },
    ],
    consequences: [
      p('Code is beaten and alone.'),
      p('Eida and Daemon are no longer with him.'),
      p('Amado persuades Eida and Daemon to come to Konoha.', at(75)),
    ],
    significance: [p('The village’s cleverest plan is undone in a moment by a power no plan can account for. It is the clearest demonstration so far of what Eida can do — and a warning about what her power might do on a larger scale.')],
    concepts: [{ term: 'Eida’s charm', id: 'eida', text: 'Almost anyone who sees Eida falls for her; the exceptions are Ōtsutsuki and her blood relatives.' }],
    takeaways: [
      p('Amado is questioned for secretly restoring Kawaki’s Karma.'),
      p('Shikamaru’s trap for Code fails when Eida charms the room.'),
      p('Code kidnaps and tortures Amado; Daemon defeats Code.'),
      p('Code retreats, vowing revenge.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 68, note: '“Scar”', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 69, note: '“Captives” — the trap and the kidnapping', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 70, to: 71, note: '“From the Bottom of My Heart”, “Hindrance” — Daemon defeats Code', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Volume 18: chapter titles and summary', status: 'listed' }],
  },
  {
    id: 'eida-defects',
    category: 'upheaval',
    summary: [p('Amado brings Eida and Daemon over to Konoha, and Team 7 is told to share a house with them. Boruto promises his mother he will come home; Momoshiki tells Boruto he will use his despair. Far away, Code binds the Ten-Tails and raises an army of monsters. Every piece is in place for the end of the first part.')],
    background: [p('Code has been defeated by Daemon and is alone. Eida and Daemon have no reason to stay with him; Amado, their creator, has a reason to bring them in.')],
    happened: [
      { heading: 'Defection', text: [p('Amado convinces Eida and Daemon to defect, and they travel to Konoha by train (chapters 72–73).')] },
      { heading: 'Promises', text: [p('Team 7 prepares to meet them. Boruto promises Hinata he will come home; Himawari wonders about becoming a shinobi (chapter 74).')] },
      { heading: 'Momoshiki’s warning', text: [p('Momoshiki’s spirit appears to Boruto and says he will use Boruto’s despair to take over.')] },
      { heading: 'The domain of gods', text: [p('Code binds the Ten-Tails and creates an army of monsters. In Konoha, Shikamaru assigns Team 7 to live with Eida and Daemon (chapter 75, “The Domain of Gods”).')] },
    ],
    people: [
      { id: 'eida', role: 'Defects', text: [p('Arrives in Konoha with a power almost no one there is immune to.')] },
      { id: 'daemon', role: 'Defects', text: [p('Comes with his sister.')] },
      { id: 'amado', role: 'Persuades them', text: [p('Their creator brings them in.')] },
      { id: 'code', role: 'Binds the Ten-Tails', text: [p('Alone, he reaches for the greatest power left in the world.')] },
      { id: 'shikamaru-nara', role: 'Assigns Team 7', text: [p('Places the dangerous guests with Team 7.')] },
      { id: 'boruto-uzumaki', role: 'Makes a promise', text: [p('Promises Hinata he will come home — a promise the next chapters put under unbearable strain.')] },
      { id: 'himawari-uzumaki', role: 'Thinks of becoming a shinobi', text: [p('A small moment that the story will return to.')] },
      { id: 'momoshiki-otsutsuki', role: 'Speaks to Boruto', text: [p('He is waiting for Boruto’s despair.')] },
    ],
    groups: [{ id: 'team-7', role: 'Houses the guests', text: [p('Team 7 is ordered to share a home with Eida and Daemon.')] }],
    causes: [
      { kind: 'immediate', text: 'Code’s defeat by Daemon leaves Eida and Daemon free.' },
      { kind: 'motivation', text: 'Amado wants his creations out of Code’s hands.' },
    ],
    consequences: [p('Eida’s presence in Konoha sets up the event that ends the first part.', G.omnipotence)],
    significance: [p('A gathering before the storm. The chapter titles move from a special mission to a “domain of gods”, and the story plants every element of its ending: a promise to come home, a warning from Momoshiki, a monster army, and a girl whose power affects almost everyone.')],
    concepts: [{ term: 'Ten-Tails', text: 'The colossal beast born of the Divine Tree’s chakra; Code now binds it.' }],
    takeaways: [
      p('Amado convinces Eida and Daemon to defect to Konoha.'),
      p('Team 7 is assigned to live with them.'),
      p('Boruto promises Hinata he will come home.'),
      p('Code binds the Ten-Tails and makes an army of monsters.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 72, to: 73, note: '“Smaller and More Useful”, “A Special Mission” — the defection', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 74, note: '“Baptism by Fire”', precision: 'volume', status: 'listed' },
        { series: 'manga', from: 75, note: '“The Domain of Gods” — the Ten-Tails bound', precision: 'volume', status: 'listed' },
      ],
    },
    provenance: [{ source: 'wp-chapters', covers: 'Volume 19: chapter titles and summary', status: 'listed' }],
  },
  {
    id: 'omnipotence',
    category: 'upheaval',
    summary: [p('Kawaki seals Naruto and Hinata away, and Eida’s power, Omnipotence, rewrites what the world remembers: Boruto and Kawaki trade places. Konoha now believes Boruto is the outsider who attacked the Seventh Hokage. Only a few remember the truth. Boruto leaves the village with Sasuke, and the first part of the story ends.')],
    background: [
      p('Eida and Daemon are in Konoha, living with Team 7. Code has an army. Momoshiki has promised to use Boruto’s despair.'),
      p('Kawaki has his Karma back, restored in secret by Amado.'),
    ],
    happened: [
      { heading: 'Kawaki’s choice', text: [p('Kawaki learns that Boruto has been in contact with Momoshiki’s spirit and turns against him. He traps Naruto and Hinata in another dimension.')] },
      { heading: 'Boruto’s eye', text: [p('Protecting Sarada, Boruto loses his right eye.')] },
      { heading: 'Omnipotence', text: [p('Eida’s power rewrites the world’s memories so that Boruto and Kawaki appear to have swapped identities: Kawaki is now remembered as the Hokage’s son, and Boruto as the one who turned on him (chapter 79, “Omnipotence”).')] },
      { heading: 'Who remembers', text: [p('Sarada and Sumire are unaffected and still know the truth. Sarada convinces Sasuke that Boruto is innocent.')] },
      { heading: 'Leaving', text: [p('Boruto leaves Konoha with Sasuke as a fugitive.')] },
    ],
    people: [
      { id: 'eida', role: 'Its source', text: [p('Her power, Omnipotence, changes reality as people know it.')] },
      { id: 'boruto-uzumaki', role: 'Leaves Konoha', text: [p('He loses his home, his name, his family’s memories of him and his right eye — and leaves with his teacher.')] },
      { id: 'kawaki', role: 'Takes Boruto’s place', text: [p('He seals Naruto and Hinata away, and the world now remembers him as their son.')] },
      { id: 'naruto-uzumaki', role: 'Sealed away by Kawaki', text: [p('Removed from the world by the boy he took in.')] },
      { id: 'hinata-uzumaki', role: 'Sealed away by Kawaki', text: [p('Sealed away with Naruto.')] },
      { id: 'sarada-uchiha', role: 'Remembers the truth', text: [p('One of the very few whose memories survive, she refuses to let Boruto be forgotten.')] },
      { id: 'sumire-kakei', role: 'Remembers the truth', text: [p('The other person in the village who still knows what really happened.')] },
      { id: 'sasuke-uchiha', role: 'Leaves with Boruto', text: [p('Persuaded by Sarada, he goes with his student.')] },
    ],
    places: [{ id: 'konoha', role: 'The village that forgets', text: [p('Its people now remember a different history.')] }],
    causes: [
      { kind: 'immediate', text: 'Kawaki moves against Boruto and seals Naruto and Hinata away.' },
      { kind: 'motivation', text: 'Kawaki wants to keep Naruto out of the Ōtsutsuki’s reach for good.', interpretation: true },
      { kind: 'circumstance', text: 'Eida, whose power can reshape what people remember, is living in Konoha.' },
    ],
    consequences: [
      p('Boruto is a fugitive with an execution order on him; Kawaki lives as Naruto’s son in Boruto’s place.', G.tbvStart),
      p('Three years pass before Boruto returns.', G.tbvStart),
    ],
    significance: [
      p('The first part of Boruto ends by turning its opening scene inside out. The series began with Boruto and Kawaki facing each other above a ruined village; it now ends with the world remembering each of them as the other.'),
      p('It is the boldest change in the series’ history: the hero is now the village’s villain, and the people who know otherwise can be counted on one hand.'),
    ],
    concepts: [
      { term: 'Omnipotence', id: 'eida', text: 'Eida’s power to rewrite what the world believes. Its effect here is to swap Boruto’s and Kawaki’s places in everyone’s memory.' },
      { term: 'Daikokuten', id: 'daikokuten', text: 'The dimension where Kawaki holds Naruto and Hinata, three years later.', gate: G.tbvStart },
    ],
    takeaways: [
      p('Kawaki traps Naruto and Hinata in another dimension.'),
      p('Boruto loses his right eye protecting Sarada.'),
      p('Eida’s Omnipotence makes the world remember Boruto and Kawaki in each other’s places.'),
      p('Sarada and Sumire remember the truth; Sarada convinces Sasuke.'),
      p('Boruto leaves Konoha with Sasuke.'),
    ],
    references: {
      chapters: [
        { series: 'manga', from: 76, to: 78, note: '“A Girls’ Sanctuary”, “Time Drawing Near”, “Super Idiot”', precision: 'volume', status: 'partial' },
        { series: 'manga', from: 79, note: '“Omnipotence”', precision: 'chapter', status: 'partial' },
        { series: 'manga', from: 80, note: '“What Dad Would Do!” — the end of the first part', precision: 'chapter', status: 'partial' },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Volume 20 (chapters 76–80): titles and summary, read only through a secondary extraction', status: 'partial' },
      { source: 'viz-vol20', covers: 'Volume 20 is the final volume and contains the turning point Momoshiki warned of', status: 'listed' },
      { source: 'wp-chapters', covers: 'Two Blue Vortex volume 1 confirms the aftermath: Naruto and Hinata held in Kawaki’s dimension; Boruto hunted as a rogue ninja', status: 'listed' },
    ],
    research: [
      'Volume 20’s chapter titles and plot are from a secondary extraction of the chapter list; read the volume 20 section directly or the chapters before marking them listed.',
      'The chapter list’s volume 20 summary says Sarada awakens a new Sharingan here; the Chronicle keeps that for Two Blue Vortex, where it is confirmed, until checked.',
      'Kawaki’s motive is written as the Chronicle’s interpretation; confirm his stated reasons in chapters 76–80.',
    ],
  },
];

