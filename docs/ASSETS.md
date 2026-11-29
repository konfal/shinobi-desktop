# Images: how to add them

SHINOBI shows real artwork wherever you add it. Everywhere else it shows designed fallback art: scenery for the character's village, an element motif for techniques, and the kanji mark. The app ships with **no** third-party images. Every picture is one you add and record.

`docs/ASSET_COVERAGE.md` is the wishlist. It lists every important character, place, technique, clan, organisation and event, with the images each one can use. Regenerate it with `npm run images`.

## 0. The fast way: let the script find the picture, then review

    npm run images:fetch                          # find pictures for up to 40 characters with no portrait
    npm run images:fetch jutsu                    # or village, location, organization, clan, event, era (works in PowerShell too)
    npm run images:fetch -- --only kakashi,itachi # just these
    npm run images:fetch -- --dry-run             # show what it finds, save nothing
    npm run admin                                 # then open "Image review" (link printed at start)

The script asks the Naruto Fandom wiki's API for each entity's article and its main picture (or, failing that, the first picture in the infobox, usually the Part I look). It **does not download pictures**: the wiki's image server refuses downloads by scripts, and that is respected. Each find becomes a card in **Image review**, with the source page, attribution and a private-use licence already filled in.

On each card:
1. **Open the picture** (or the article).
2. Give it to the card: on a computer, right-click → *Copy image*, come back and press **Ctrl+V** (or drop the saved file on the card). On a phone, long-press → *Save image*, then tap the box and choose it. The card knows which character it is for, so the file name doesn't matter.
3. Check the crop previews and **tap the face** if the suggested crop point is off (it is right only about half the time on anime art). If the picture shows a later look than the character's first appearance (often Part II), enter that chapter as the spoiler chapter.
4. **Approve** (`A`) imports it like a drop on the slot (WebP, ≤1600 px, sidecar, ledger); the indexer runs once, a few seconds after your last approval. **Not this one** (`R`) means the card is never suggested again ("Recently rejected" → Put back undoes it). **Skip** (`S`) leaves it for later.

**Fast mode** (the *All at once* switch at the top of Image review) puts every card on one page. Click *Open picture* on a row, copy the picture, come back and press **Ctrl+V** anywhere: it lands on the highlighted row and the next row lights up. When the pictures are in, check the small crop previews (tap a picture to move its crop point; untick any you don't want; add a spoiler chapter where needed) and press **Approve all ready**. Rows whose slot already has a picture are set aside and offered as *Replace existing…*.

Approving into a slot that already has a picture asks first; the old one is kept in `assets/images/.removed/`.

Organisations and clans have a long 3:1 banner, but their wiki picture is usually an emblem. A wide picture (anything wider than about 4:3, so every 16:9 screenshot) goes in the banner, and the crop point picks the strip; a near-square emblem or crest is filed as the **thumbnail** (lists, search, link chips) and the page header keeps its designed art. You can change the role on the card.

Timeline **events** and **eras** get a wide hero picture. Wiki pictures of events often show the moment itself; that is fine for the event's own header (it is hidden until the reader reaches the event), but if it shows something revealed even later, add that chapter.

If a name doesn't match its wiki article, add the title to `assets/incoming/wiki-titles.json`:

```json
{ "character/a-fourth-raikage": "A (Fourth Raikage)" }
```

These pictures come from a fan wiki and are for this **private build only**: every sidecar says so in `restrictions`. Remove them before any public release.

## 1. Put the file in the right folder

    assets/images/<folder>/<entity-id>/<role>[-<name>].webp

| Folder | Entity ids come from |
| --- | --- |
| `characters/` | character pages (`naruto`, `sasuke`, `kakashi`, `itachi`, …) |
| `jutsu/` | technique pages (`rasengan`, `chidori`, …) |
| `villages/`, `locations/` | place pages (`konoha`, `valley-of-the-end`, …) |
| `clans/`, `organizations/`, `events/` | archive pages and Living Timeline events (`nine-tails-attack`, `kannabi-bridge`, …) |
| `eras/` | Living Timeline eras (`warring-states`, `third-world-war`, …) |

`ASSET_COVERAGE.md` shows the exact folder for each entry. File names are lowercase with dashes, for example `portrait.webp`, `hero.webp` or `action-rasengan-clash.webp`.

| Role | Where it appears | Shape |
| --- | --- | --- |
| `portrait` | profile header, cards, quiz illustrations | 4:5, face in the upper third |
| `thumbnail` | search results, lists, battle picker, link chips | square |
| `hero` | wide header for techniques and events | 16:9 |
| `environment` | village and place headers, home hero, map panel | 16:9 or wider |
| `banner` | clans, organisations, timeline cards | 3:1 |
| `action`, `transformation`, `gallery` | the gallery on a page only | any |

When a role is missing, the app falls back through similar roles. A portrait uses the `hero` or `thumbnail` if that's all there is. `action`, `transformation` and `gallery` images are **never** used as covers, because a transformation can spoil as much as text.

## 2. Record where it came from

Next to each image, put a JSON file with the same name (`portrait.json` next to `portrait.webp`):

```json
{
  "attribution": "Who made it / where it is from",
  "source": "https://… (the page you took it from)",
  "licence": "personal use — private build",
  "caption": "Naruto in Sage Mode",
  "focus": { "x": 0.5, "y": 0.3 },
  "gate": { "manga": 422 },
  "gateStatus": "cited"
}
```

- `licence` **and** `attribution` are both required. Without them the image is indexed as *pending* and never shown.
- `focus` is the point to keep in frame when the image is cropped. It runs from 0 to 1, measured from the top-left.
- `_meta.json` in an entity folder applies to every image in that folder. `assets/images/_defaults.json` applies to all images. More specific files override less specific ones.

## 3. Spoilers

Images obey the same spoiler boundary as text, and hidden images are never even requested, so the cache can't leak them.

- An image of an entity the reader hasn't reached is never shown, in any role.
- `portrait`, `hero`, `thumbnail`, `environment` and `banner` images inherit the entity's own gate. Use them for an appearance the reader sees when the character is introduced.
- `action`, `transformation` and `gallery` images need a `gate` (the chapter where that moment happens). Without one they're shown **only** with spoiler protection off, and the indexer warns you.
- If a cover image shows something revealed later (an older appearance, a new outfit), give it its own `gate`.
- Pages tell the reader how many images are withheld, never which ones.

## 4. Size and performance

- Use **WebP**, about quality 80, no more than **1600 px** on the long side. Portraits around 800×1000 and wide images around 1600×900 are plenty. The indexer warns about files over 1600 px or 600 KB.
- The extension must match what the file really is. A JPEG renamed to `.png` shows fine in a browser and in the dashboard, but an Android release build crunches `.png` files and fails on it. `npm run images` now refuses such a file (and any file that isn't a readable PNG, JPEG or WebP) with an error naming the right extension, and `npm test` checks every bundled image the same way.
- An `approved` image that can't be loaded on the phone (slow dev server or tunnel, network) no longer leaves a dark frame: the designed fallback, kanji mark included, stays until the picture is actually drawn, a failed load is retried twice (after 0.6 s and 2 s), and only then does the frame settle on the fallback (`src/components/media/useImageLoad.ts`).
- Bundled images add to the app size, so bundle the essentials (main portraits, village headers). Put large galleries online and list them in `assets/images/remote.json`:

```json
[
  { "entity": { "kind": "character", "id": "naruto" }, "role": "gallery", "uri": "https://…/naruto-sage.webp",
    "width": 1600, "height": 900, "attribution": "…", "licence": "…", "gate": { "manga": 422 }, "gateStatus": "cited" }
]
```

- Remote images are cached on disk after their first view (`expo-image`, `memory-disk`). Lists load thumbnails at low priority and recycle rows by image id.

## 5. Index and check

    npm run images      # indexes, validates and rewrites images.generated.ts + ASSET_COVERAGE.md
    npm test            # spoiler and provenance rules are covered by tests

The indexer only looks at what exists. It never downloads or invents images, and it fails on unknown entities, bad file names, broken JSON or duplicate ids.

## Where images appear

Character, technique and archive pages show a header image and a gallery. Images also appear in Home's hero and cards, search results, the battle picker, quiz questions, timeline cards (only when a real image exists), Living Timeline era covers (`eras/<id>/hero`) and event headers (`events/<id>/hero`, `thumbnail`, `gallery-*`; drawn scenes until a file exists), the world map's place panel (only when a real image exists), Mystery Archives files and links in assistant answers. The World Atlas draws its geography as vectors plus one generated relief image (`assets/atlas/relief.webp`, built by `npm run atlas:build`), not artwork.

## Adding many images: the Image Manager

Instead of creating folders and JSON by hand, drop pictures into `assets/incoming/`
and run:

    npm run images:import     # match every file to an entry
    npm run images:preview    # what will happen, file by file
    npm run images:confirm -- <file> [kind/id] [--role r] [--name n] [--overwrite]
    npm run images:process    # resize to ≤1600 px, WebP q80 (lower only to stay ≤600 KB), file it, write its JSON
    npm run images            # index, as always

`images:import` also writes the JSON for every matched picture that has none
(caption from the database, default focus). Default provenance from
`assets/incoming/metadata-defaults.json` is applied only to pictures in its
`appliesTo` folder (`naruto-official/`): putting a picture there is your
statement that it came from that source.

It writes into the same folders, with the same file names and the same JSON as
described above; the indexer, the spoiler rules and the approval rule are
unchanged. It never approves a picture on its own: source, attribution and licence
must all come from you, or the picture is filed as pending. It never overwrites
an asset unless you confirm (`--overwrite`), and keeps the old one in
`assets/images/.removed/`. Naming rules and options: `assets/incoming/README.md`.

## Asset Studio (`npm run admin` → Asset Studio)

A visual way to do all of the above, for everything in the app that shows a
picture. Pick a collection along the top; each entry has one slot per place the
app shows an image for that kind of entry, with the real image when the registry
has one and a placeholder in the entry's colours when it does not.

| Collection | Slots (main one first) | Where they appear |
| --- | --- | --- |
| Characters | portrait, hero, thumbnail, action, transformation, gallery | profile header and cards; wide header; lists and timeline participants; page gallery |
| Jutsu | hero, thumbnail, action, gallery | technique header and Home discovery; lists; “Visual references” |
| Villages, Places | environment, thumbnail, gallery | page header and world map panel; lists; page gallery |
| Clans, Organisations | banner, thumbnail, gallery | page header; lists; page gallery |
| Timeline eras | hero | era cover in the Historical Atlas and on the era page |
| Timeline events | hero, thumbnail | top of the event page; preview in the timeline list (major events) |

- **Drop an image on a slot** to import it there. The slot decides the
  entry and the role — the file name does not matter. A preview shows the
  target file, the crop, the conversion, and whether the image will be
  approved; you choose where the picture comes from (the official wallpaper
  page from `metadata-defaults.json`, another source, or "don't know yet",
  which keeps it pending).
- **Drop several images anywhere else** (or use *Import images…*) to import
  them by file name, review the matches, and fix any by hand.
- Replacing an image needs your confirmation; the old one moves to
  `assets/images/.removed/`. Every import can be undone until the dashboard
  restarts (*Undo* in the notification, the entry panel or *History*).
- Statistics, statuses and filters are read from the generated registry after
  each import (the indexer runs automatically). *Reader at ch.* previews what a
  reader at that chapter would see, using the app's spoiler rules.

Imports use the Image Manager (`scripts/image-manager/`), so the rules are the
same as on the command line; content records are never changed.
