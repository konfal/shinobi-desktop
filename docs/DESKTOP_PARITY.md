# SHINOBI Desktop — feature parity matrix

Mobile (`src/app`, `src/features`) is the authority. Each row is one mobile capability and where it lives on desktop.
Statuses are **COMPLETE**, **PARTIAL**, **MISSING** or **BLOCKED**. This file is updated after every implementation batch.

How rows are verified on desktop:
- **T**: `npm run typecheck`, `npm run lint` and `npm test` in `desktop/` pass.
- **B**: browser run (Vite dev server and Chrome via Playwright) at 820, 1024, 1440 and 2560 px with no console errors.
- **I**: the main interaction was scripted and checked (click-through, keyboard, persistence).

Desktop interaction equivalents used throughout:
- Bottom sheets become side panels or dialogs (`ui/Dialog.tsx`).
- Long-press becomes a context menu or an inline action button.
- Swipe and pinch become mouse wheel, drag and keyboard shortcuts.
- Tab bar becomes the sidebar, a rail on medium windows or a drawer on compact windows.

_Last updated: batch 10 (SHINOBI Journal). No MISSING or PARTIAL rows remain; `lib/features.test.ts` fails if any mobile feature loses its desktop screen._

## Shell and global

| Feature | Mobile | Desktop | Status | Work / dependencies | Verified |
|---|---|---|---|---|---|
| Home | `(tabs)/index` · `features/home` | `screens/Home.tsx` | COMPLETE | — | T B |
| Discover (feature directory, categories) | `(tabs)/discover` · `features/directory` | `screens/Discover.tsx` | COMPLETE | Its links only reach screens that exist (`fromMobileHref`), so each new batch lights up more cards automatically. | T B I |
| Archive browser (characters, clans, jutsu, history) | `(tabs)/explore` | `screens/Archives.tsx` | COMPLETE | — | T B |
| Global search: content results | `search.tsx` | Command palette (Ctrl K) | COMPLETE | — | T B I |
| Global search: features, intents ("Kakashi's history" → his Chronicle), strong/weak feature ordering, recent searches, suggestions, Discover link | `search.tsx` with `featureSearch`, `related.parseIntent` | Command palette (`lib/palette.ts`, `shell/CommandPalette.tsx`) | COMPLETE | Same ranking rules as mobile, unit-tested. | T B I |
| Spoiler protection (manga, anime, off; chapter and episode) | `(tabs)/profile` | `screens/Settings.tsx`, top-bar chip | COMPLETE | — | T B I |
| Saved records | `(tabs)/profile` | `screens/Settings.tsx` | COMPLETE | — | T B I |
| Profile links: Journal and Device report | `(tabs)/profile` | Settings | COMPLETE | Both links in the “This computer” section; the Journal is also in the sidebar. | T B |
| Recently viewed | `directory/store` | Context panel, Home | COMPLETE | — | T B |
| Old `/battle` link redirect | `(tabs)/battle` | Router (`/battle` and `/battle/select` open the Arena) | COMPLETE | — | T I |

## Records

| Feature | Mobile | Desktop | Status | Work / dependencies | Verified |
|---|---|---|---|---|---|
| Character profile: facts, rank over time, jutsu, relationships, sources | `characters/[id]` | `screens/Record.tsx` | COMPLETE | — | T B |
| Jutsu profile | `jutsu/[id]` | `screens/Record.tsx` | COMPLETE | — | T B |
| Clan, place and history records | `archive/[kind]/[id]` | `screens/Record.tsx` | COMPLETE | — | T B |
| Bookmark | `BookmarkButton` | Record header; era and event pages | COMPLETE | — | T I |
| Media gallery with viewer | `components/media/MediaGallery` | `Gallery` in `screens/recordExtras.tsx` (characters, jutsu, archive records) | COMPLETE | Lightbox with ← / → and Esc. | T B I |
| Record panel (provenance, completeness, debut, awaiting and unverified notes, source links) | `components/feedback/RecordPanel` | `RecordPanel` in `screens/recordExtras.tsx` | COMPLETE | Source links open in the system browser. | T B I |
| History links (timeline events for a record) | `timeline/components/HistoryLinks` | `screens/timeline/kit.tsx` on character and archive records | COMPLETE | — | T B I |
| Related experiences ("Across SHINOBI") | `directory/related`, `directory/ui` | `RelatedExperiences` in `screens/recordExtras.tsx` | COMPLETE | Only links with a desktop screen are offered; the Arena link puts the character in the left corner. | T B I |
| "Explore the network" | Character profile | Character record header | COMPLETE | — | T B I |
| "Explore Character Chronicle" (roster characters) | Character profile | Character record header | COMPLETE | — | T B I |
| "On the World Atlas" (place records) | Archive record | Related experiences on village and location records | COMPLETE | — | T B I |
| Save to Journal (records, chapters, eras, events, Chronicle) | `journal/ui/SaveToJournalButton` | `ui/SaveToJournal.tsx` on Record, manga chapter, timeline era and event, Chronicle character and event | COMPLETE | Shows “In Journal” with a seal once saved. | T B I |

## Experiences

| Feature | Mobile | Desktop | Status | Work / dependencies | Verified |
|---|---|---|---|---|---|
| Manga Archive hub | `manga/index` | `screens/manga/Archive.tsx` | COMPLETE | — | T B I |
| Manga browse and filters | `manga/browse` | `screens/manga/Browse.tsx` | COMPLETE | — | T B I |
| Arc page | `manga/arc/[id]` | `screens/manga/Arc.tsx` | COMPLETE | — | T B |
| Chapter page (reading position, bookmarks, Ask, evidence) | `manga/chapter/[n]` | `screens/manga/Chapter.tsx` | COMPLETE | Uses ← and → keys. | T B I |
| Chapter Finder | `manga/finder` | `screens/manga/Finder.tsx` | COMPLETE | — | T B I |
| Mystery Archives (list and file) | `mysteries/index`, `mysteries/[id]` | `screens/Mysteries.tsx` | COMPLETE | — | T B I |
| Ask the Archive | `assistant` | `screens/Assistant.tsx` | COMPLETE | — | T B I |
| Academy hub (rank, badges, quizzes) | `(tabs)/academy` | `screens/academy/Academy.tsx` | COMPLETE | — | T B I |
| Quiz | `academy/quiz` | `screens/academy/Quiz.tsx` | COMPLETE | Keys 1–9 answer, Enter goes to the next question. | T B I |
| Shinobi identity | `academy/identity` | `screens/academy/Identity.tsx` | COMPLETE | — | T B I |
| Rank Challenges (trial) | `academy/trial/[id]` | `screens/scenario/ScenarioScreen.tsx` | COMPLETE | — | T B I |
| Investigation Division (cases list, play) | `intel/index`, `intel/play/[id]` | `screens/scenario/InvestigationHome.tsx`, `ScenarioScreen.tsx` | COMPLETE | Notebook is inline on ultra-wide windows; N toggles it. | T B I |
| Classic Case 001: headquarters (2.5D room, stations, active-case strip, sound settings) | `intel/hq` | `screens/intel/Headquarters.tsx`, `HQScene.tsx` | COMPLETE | Drag, wheel or arrow keys look around (both axes on wide windows); stations also listed as a toolbar under the room; Esc clears the prompt. Same ambience and cues as mobile (HTML audio), captions option kept. | T B I |
| Classic Case 001: assignment desk (difficulty, accept, resume, start over, records) | `intel/desk` | `screens/intel/Desk.tsx` | COMPLETE | Start-over confirmation is a dialog. | T B I |
| Classic Case 001: briefing and scene floor plan | `intel/[caseId]/briefing`, `scene` | `screens/intel/Briefing.tsx`, `Scene.tsx` | COMPLETE | Side-by-side on wide windows; examining a place opens a side panel; the plan's places are also a list. | T B I |
| Classic Case 001: evidence (documents in each writer's hand, objects you turn over, inspect details, pin, compare, present to witness) | `intel/[caseId]/evidence/[id]` | `screens/intel/Evidence.tsx`, `EvidenceView.tsx` | COMPLETE | Pinch zoom becomes Ctrl+wheel, double-click and +/− buttons; swipe-to-turn becomes arrows and arrow keys. | T B I |
| Classic Case 001: interview rooms and interviews | `intel/[caseId]/interviews`, `interview/[person]` | `screens/intel/Interviews.tsx` | COMPLETE | Transcript beside the questions. | T B I |
| Classic Case 001: investigation wall (pin, drag, group, resize, connect with a stated relation, verdicts, attach to hypothesis) | `intel/[caseId]/wall` | `screens/intel/Wall.tsx` | COMPLETE | Mouse drag for cards, groups and the cork; wheel zoom; right-click a card starts a string; list-based connect kept for keyboard users. | T B I |
| Classic Case 001: chronology (whereabouts lanes, judge entries, contradictions, place unrecorded events) | `intel/[caseId]/chronology` | `screens/intel/Chronology.tsx` | COMPLETE | Lanes scroll with the wheel; spans show times on hover. | T B I |
| Classic Case 001: intelligence map (sketch, measure routes, World Atlas and archive links) | `intel/[caseId]/map` | `screens/intel/Map.tsx` | COMPLETE | `?focus=` deep link kept. | T B I |
| Classic Case 001: analysis desk (compare, hypotheses editor and tests, findings, hints) and archives (case file, requests, dossiers, canon) | `intel/[caseId]/analysis`, `archives` | `screens/intel/Analysis.tsx`, `Archives.tsx` | COMPLETE | `?compare=` and `?tab=` deep links kept. | T B I |
| Classic Case 001: final report and resolution (grading, reconstruction, missed items) | `intel/[caseId]/report`, `resolution` | `screens/intel/Report.tsx`, `Resolution.tsx` | COMPLETE | Filing confirmation is a dialog. Investigation Division links to the headquarters. | T B I |
| Living Timeline: historical atlas (eras, jump rail, reviews due) | `timeline/index` | `screens/timeline/Atlas.tsx` | COMPLETE | Scroll position remembered, as on mobile. | T B I |
| Living Timeline: era page | `timeline/era/[id]` | `screens/timeline/Era.tsx` | COMPLETE | Events, people, places, explore further, neighbouring eras; marks the era read at the end. | T B I |
| Living Timeline: event deep dive (three layers, causes, consequences, connections, causal thread, sources) | `timeline/event/[id]` | `screens/timeline/Event.tsx` | COMPLETE | The section bar is a sticky "On this page" list beside the text; chapter citations open the Manga Archive chapter; web sources open in the system browser. | T B I |
| Living Timeline: explorer (search, filters, collapsible eras, entity deep links) | `timeline/explore` | `screens/timeline/Explorer.tsx` | COMPLETE | Filters are a side column on wide windows and a side panel on narrow ones. | T B I |
| Living Timeline: connections graph | `timeline/connections` | `screens/timeline/Connections.tsx` | COMPLETE | Drag to pan, wheel or +/− to zoom, 0 resets; double-click expands; a list view is offered. Opened without a focus (the Discover card), it starts at the first visible era. | T B I |
| Living Timeline: your history (recommendations, mastery by era, milestones) | `timeline/learn` | `screens/timeline/Learn.tsx` | COMPLETE | — | T B I |
| Living Timeline: five-stage lesson (choice, order, match, explain) | `timeline/lesson/[id]` | `screens/timeline/Lesson.tsx` | COMPLETE | Keys 1–4 or A–D answer, Enter continues; the result updates mastery and schedules the review. | T B I |
| Chronicle home (featured, continue exploring, events with perspectives, doors) | `chronicle/index` | `screens/chronicle/Home.tsx` | COMPLETE | — | T B I |
| Chronicle: character journeys (search, coverage and village filters) | `chronicle/journeys` | `screens/chronicle/Home.tsx` | COMPLETE | — | T B I |
| Chronicle: compare two journeys | `chronicle/compare` | `screens/chronicle/Home.tsx` | COMPLETE | Selection lives in the URL, as on mobile. | T B I |
| Chronicle: a character's journey (three views, search, category filter, intersections, development, sources & status) | `chronicle/[id]` | `screens/chronicle/Character.tsx` | COMPLETE | Tools are a sticky column beside the journey; reopens on the last milestone, which is highlighted. | T B I |
| Chronicle: one event through several eyes (before, during, after, where it led, manga references) | `chronicle/event/[id]` | `screens/chronicle/Event.tsx` | COMPLETE | People are a list beside the perspective on wide windows. | T B I |
| Shinobi Arena: face-off, swap, records comparison, combat attributes notice, lab list | `arena` | `screens/arena/Arena.tsx` | COMPLETE | Shared arena store, so both apps keep the same pair on each device. | T B I |
| Arena fighter picker | `battle/select` | Side panel in `screens/arena/Arena.tsx` | COMPLETE | Type to filter, Enter picks the first match. | T B I |
| Clash of natures simulation | `battle/ClashStage`, `simulations/effects/ClashEffect` | `screens/arena/Stages.tsx`, `screens/arena/effects.ts` | COMPLETE | Skia drawing ported to Canvas 2D (same geometry and timing); no WebAssembly download. Honours reduced motion. | T B I |
| Jutsu Laboratory (hold to charge, release to strike) | `jutsu/JutsuLab`, `simulations/effects/ChargeEffect` | `JutsuLab` in `screens/arena/Stages.tsx`, on jutsu records | COMPLETE | Mouse hold, or focus the stage and hold Space/Enter. | T B I |
| Relationship Network (ego graph, bond-type filter, recentre trail, details, hidden-bond notice) | `network/[id]` | `screens/Network.tsx` | COMPLETE | Same shared graph, layout and camera fit as mobile; drag, wheel and +/−/0 instead of pinch; double-click recentres; details beside the graph. | T B I |
| World Atlas (map, markers, clusters, labels, eras, layers, country filter, search, place list, place details, focus link, benchmark) | `world` | `screens/atlas/*` | COMPLETE | Skia drawing ported to Canvas 2D on the shared geography, model, layout and camera maths; drag, wheel, double-click, arrow keys, / to search, Esc to close; details dock on the right. | T B I |
| SHINOBI Journal storage | `journal/data/db.ts` (expo-sqlite) | `platform/journalDb.ts`, `journalDriver.ts` (SQLite via sql.js) | COMPLETE | Same `SqlDriver` interface, so the shared store, migrations and constraints run unchanged; the mobile Journal test suite (50 tests) passes on this driver. The database file lives in the app's own storage and is saved within 250 ms of each write and when the window hides or closes. | T I |
| SHINOBI Journal: home, search | `journal/index`, `journal/search` | `screens/journal/Home.tsx`, `Search.tsx` | COMPLETE | Two-column home on wide windows; Enter in search opens the first hit. | T B I |
| SHINOBI Journal: library, reference, save | `journal/library`, `reference/[id]`, `save` | `Library.tsx`, `Reference.tsx`, `Save.tsx` | COMPLETE | Long-press selection becomes Ctrl-click or right-click; Ctrl+Enter saves, Esc cancels. | T B I |
| SHINOBI Journal: collections, collection | `journal/collections`, `collection/[id]` | `Collections.tsx` | COMPLETE | Arrange with buttons or Alt+↑/↓. | T B I |
| SHINOBI Journal: investigations, investigation | `journal/investigations`, `investigation/[id]` | `Investigations.tsx` | COMPLETE | Pictures can be dropped onto Materials. | T B I |
| SHINOBI Journal: writing studio, dispatches | `journal/studio`, `dispatches` | `Writing.tsx` | COMPLETE | — | T B I |
| SHINOBI Journal: editor (notes, essays, threads, research panel, preview, outline, find, versions, convert, images, references) | `journal/doc/[id]` | `Editor.tsx`, `BlockEditor.tsx`, `ThreadComposer.tsx`, `Preview.tsx` | COMPLETE | Research panel docks beside the page on wide windows. Shortcuts: Ctrl+Z/Y, Ctrl+B/I/K, Ctrl+Alt+0/1/2 and Ctrl+Shift+7/8/9/. block types, Alt+Shift+↑/↓ move block, Ctrl+Enter split post, Alt+↑/↓ move post, Ctrl+S save point, Ctrl+F find, Ctrl+Shift+E preview. Pictures can be pasted or dropped. | T B I |
| SHINOBI Journal: versions, export, backup | `journal/versions/[id]`, `export/[id]`, `backup` | `Versions.tsx`, `Export.tsx` | COMPLETE | The share sheet becomes clipboard and Save-as files; PDF through the system print dialog (Save as PDF), plus an HTML file with images. Backups are the same JSON format as the phone's, so they move between devices. | T B I |
| Device report / Diagnostics (computer details, processing checks, atlas benchmark, copy or save the report, clear) | `diagnostics` | `screens/Diagnostics.tsx`, linked from Settings | COMPLETE | Share becomes Copy report and Save report. Benchmark measured in a GPU-less browser at 54 fps average; run it on the target PC for real figures. | T B I |

## BLOCKED

None.
