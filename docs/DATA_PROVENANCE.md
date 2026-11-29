# Data provenance, review and spoiler confidence

## Per-entity provenance

Every character, jutsu and archive entry carries (`src/database/schema.ts`):

```ts
provenance: {
  sources: [{ work, locator?, url?, externalId?, retrievedAt?, licence? }],
  status: 'imported' | 'normalized' | 'needs-review' | 'reviewed' | 'verified',
  confidence?: 'high' | 'medium' | 'low',
  conflicts?: string[],   // e.g. "debut chapter: curated 155, source 139"
  updatedAt?: string,
}
```

| Status | Meaning | Shown to readers as |
|---|---|---|
| `imported` / `normalized` | Machine-imported, passed validation, no human review | "Imported · unreviewed" |
| `needs-review` | Hand-written from editorial memory, not yet checked against the source | "Awaiting editorial verification" |
| `reviewed` | An editor checked it | "Reviewed" |
| `verified` | Checked against volume/chapter or episode | "Verified" |
| `rejected` | Never shipped — appears only in import reports | — |

Every profile ends with a **Record** panel (`components/feedback/RecordPanel.tsx`): completeness, review status, conflicts (spelled out), sources with external ids and licence notes, how many facts are waiting for verification, and — with spoiler protection off — how many unverified imports are on screen, so they are never read as confirmed facts.

## Factual verification (canon audit, Nov 2026)

Spoiler confidence (below) says *when* a reader may see a fact. Verification says *whether it is true*. They are separate, and so is structural validity: a record that passes Zod and the integrity checks can still be wrong.

| `verification` | Meaning | Who sets it |
|---|---|---|
| `unverified` | Machine-imported (e.g. a wiki infobox listing) | the importer |
| `needs_review` | Researched; evidence points at a manga chapter or a databook, but nobody has checked the page | research files (`content/ranks.ts`) |
| `verified` | An editor checked the primary source; the record carries `reviewedBy` | **only** an editorial verdict (admin › Canon audit) |
| `disputed` | Sources disagree; the record says which one SHINOBI follows | editor |
| `unknown` | The story does not establish it — nothing is filled in | research or editor |
| `rejected` | Shown wrong; removed from what ships, kept in reports | editor |

Source tiers: (1) the manga and the official databooks — the only things that can verify a claim; (2) anime, novels, films, Gaiden and Boruto — kept, labelled by continuity (`anime-only`, `movie`, `novel`, `boruto`); (3) the Fandom wiki and the Dattebayo API — research leads, never proof. Full policy and current numbers: `docs/CANON_AUDIT.md`.

### Ranks are time-aware

`Character.ranks` holds one record per story period (`before-series`, `part-1`, `part-2`, `epilogue`, `post-series`), each with its own gate, citations, `basis` (`shown`, `databook`, `position`, `not-promoted`, `source-listing`, `not-established`), `continuity` and `verification`. Office (`position`: "Fifth Kazekage") and unit (`unit`: "ANBU") are kept apart from rank; "Sannin" is a title. Strength is never evidence of rank. Every feature reads ranks through `src/database/ranks.ts` (`currentRank`, `rankTimeline`), so the profile, Chronicle, battle cards and the assistant can never disagree. After-the-manga records are ungated (visible only with protection off) and labelled "after the manga".

Precedence: researched (`content/ranks.ts`) > imported listings (`content/ranks.generated.ts`) > nothing. A listing that disagrees with research is kept as a `provenance.conflicts` entry and shown in the Record panel and the audit.

## Per-fact spoiler confidence

Any gated value may carry `gateStatus` and `origin`:

| `gateStatus` | Meaning |
|---|---|
| `verified` | Editor confirmed the chapter/episode (set via overrides). |
| `sourced` | Taken from a structured source field (debut chapter/episode). |
| `cited` | The gate equals the chapter where a cited source (wiki footnote, official chapter title) shows the fact; the citation is stored in `cites`. |
| `inferred` | Derived by rule (surname-evident clan). Reviewable. Villages are never inferred from members. |
| `unverified` | Reveal point unknown → the fact carries **no gate** and is shown only with spoiler protection off. |
| *(absent)* | Legacy hand-written gate (curated content) — treated as provisional. |

Spoiler filtering (`features/spoilers/spoilers.ts`) applies one rule everywhere: search, profiles, relationships (both directions), technique users, clan/village/organisation members, event participants, the timeline, the relationship graph and the World Atlas (places, aliases, era changes, events, people, clans, organisations). Indirect leaks are prevented because derived lists check both the edge's gate **and** the other entity's visibility.

**Known limitation — debut ≠ name reveal.** A character's debut can precede the moment they are named or identified (e.g. a figure seen in flashback). `sourced` entity gates use the debut; where the curated record had a later gate, the later one is kept. These cases are listed under "Conflicts with curated data" in the import report and need editorial review. Fixed so far via `overrides.json`: Kushina (drawn unnamed in ch. 382, named as Naruto's mother in ch. 498) and Madara (source debut ch. 370; introduced by name in Itachi's account, ch. 385).

**Hidden identities.** Facts footnoted on a character's article may describe them in disguise (Tobi → Obito). An identity floor (`revealFloor` in overrides) holds such imported facts back until the reveal chapter — see `docs/KNOWLEDGE_INGESTION.md`.

## Completeness

`src/database/completeness.ts` grades every entry (`complete` / `partial` / `stub`) from facts actually present — empty arrays never count. A character cannot be `complete` without a biography; a jutsu without a description; an archive entry without an overview. Distribution is in the import report.

## Licensing

- **Curated text:** written for SHINOBI.
- **Imported facts:** Dattebayo API — no licence declared; data appears to originate from the Naruto Fandom wiki (CC BY-SA 3.0). Only factual data points are imported; no prose or images. Attribution is stored on every imported record and shown in the Record panel.
- **Images:** none shipped. The asset manifest (`content/assets.ts`) records `status` (`approved | pending-licence | missing | rejected`), source, licence, attribution, usage `restrictions`, intended placement (`role`) and resolution. The integrity checker rejects any `approved` asset without uri, source, licence and attribution, and the UI only renders approved assets. Source image URLs from the API are deliberately not imported.
- **Before public or commercial release:** obtain clarity on the API's data licensing or replace imported facts with editorially verified ones; resolve Naruto IP permissions (see README).
