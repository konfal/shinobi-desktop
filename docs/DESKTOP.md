# SHINOBI Desktop

Status: **Milestone 1 (foundation) complete** — 29 Nov 2026.
How to run it: [desktop/README.md](../desktop/README.md).

## 1. Architectural assessment (audit of the repository)

What the repository actually contains (verified in the code, not the docs):

| Area | Where | Desktop verdict |
|---|---|---|
| Design tokens (colour, element themes, spacing, radii, type roles, motion) | `src/design-system/tokens.ts` — pure TS | **Reused directly** (exposed as CSS variables) |
| Content model + validation (Zod 4) | `src/database/schema.ts`, `types.ts` | **Reused directly** |
| Bundled knowledge base (curated + imported + enrichment + ranks + editorial) | `src/database/content/*` | **Reused directly** — one snapshot, identical on both platforms |
| Content index + repository (spoiler-aware reads, relationships, members, users, search docs, discovery of the day) | `src/database/contentStore.ts`, `repository.ts` | **Reused directly** (`hrefFor` is mobile-only and unused) |
| Spoiler rules | `src/features/spoilers/spoilers.ts` | **Reused directly** — the one rule everywhere |
| Search (normalisation, typo tolerance, alias gating), feature search | `src/features/search`, `src/features/directory/featureSearch.ts` | **Reused directly** |
| Feature registry (every experience, honest status) | `src/features/directory/registry.ts` | **Reused directly**; desktop maps features to its own routes in `desktop/src/lib/features.ts` |
| Discovery rules / personalised suggestions / ranks / points | `directory/discovery.ts`, `home/discover.ts`, `academy/ranks.ts`, `academy/challenges.ts`, `database/ranks.ts` | **Reused directly** |
| Zustand user store (`shinobi-user`) | `src/store/user.ts` | **Reused directly** |
| Persistence | `src/services/storage/persist.ts` (Expo SQLite KV) / `persist.web.ts` (localStorage) | **Platform adapter already exists** — desktop resolves `.web.ts` (Vite `resolve.extensions`, TS `moduleSuffixes`) |
| Content sync (TanStack Query → Supabase PostgREST `content_snapshots`, validated, canon-revision guard) | `src/services/content/sync.ts` | **Reused directly**; `process.env.EXPO_PUBLIC_*` is replaced at build time from the same root `.env` |
| Image manifest (816 bundled images via Metro `require`) | `src/database/content/images.generated.ts` | **Build-time adapter**: a Vite plugin turns each `require('…webp')` into an asset URL; `desktop/src/platform/images.ts` reads either form. Provenance and visual spoiler gates stay in the shared `coverImage` |
| Discovery store | `src/features/directory/store.ts` | **Not importable** (it hooks into Expo Router's `usePathname`). Desktop wires the same pure rules into its own store, `shinobi-desktop-discovery` |
| `features/directory/context.ts` | imports `expo-router` | Not used; desktop composes the pure `related.ts` when it needs it |
| All screens and UI kits (`src/app`, `src/components`, `features/*/screens`, `features/*/ui`) | React Native, Reanimated, Gesture Handler, expo-image, expo-linear-gradient | **Separate desktop implementation** — RN components are not forced into the web app |
| Skia (World Atlas canvas, Jutsu effects, clash), react-native-svg scenes | `features/atlas/AtlasCanvas.tsx`, `simulations/*` | **Separate implementation needed** later (Canvas 2D / WebGL / SVG). The atlas *data and geometry* (`features/atlas/geo`, `data`, `layout.ts`, `viewport.ts`) are pure and reusable |
| Journal (SQLite via expo-sqlite, block model, export, sync outbox) | `features/journal/*` | Model, export and sync are pure; `data/db.ts` has a `.web.ts` variant. Needs a desktop SQLite driver (Tauri SQL plugin or Rust) — milestone 4 |
| Manga Archive + AI Chapter Finder | `database/manga/*`, `features/manga/finder/*` | Pure and reusable (3.3 MB chapter content, offline finder); screens to build |
| Chronicle, Living Timeline, Investigation Division (case engine), Ninja Rank Challenges (scenario engine) | `features/chronicle/engine.ts`, `features/timeline/engine`, `features/intel/engine`, `features/scenario/engine.ts` | Engines are pure and reusable; screens to build |
| "Power Scaling Division" | — | **Does not exist** in the code. The closest real feature is the **Shinobi Arena** (`features/battle`), which the registry already aliases as "power scaling". No placeholder was created |

Conclusion: SHINOBI's logic is already well separated from its React Native presentation. The desktop can reuse the data layer, rules and stores as they are and needs new presentation only.

## 2. Structure chosen

```
shinobi/                  (mobile app — unchanged except three config lines, below)
  src/                    shared: data, rules, stores, tokens + mobile screens
  desktop/                SHINOBI Desktop (its own package.json and node_modules)
    src/
      app/                root component, desktop-only stores (ui, discovery)
      design/             theme (tokens → CSS vars), fonts, global.css
      lib/                pure desktop logic: layout classes, feature→route map, palette model, view models
      platform/           adapters: images, window (Tauri), env + type shims
      router/             hash router (no dependency) and route table
      shell/              sidebar/rail/drawer, top bar, command palette, context panel, shortcuts
      screens/            Home, Discover, Archives, Record, Settings, NotFound
      ui/                 Icon (port of the mobile set), Art, cards, buttons, states, FitRow, ErrorBoundary
    src-tauri/            Rust shell (Tauri 2.13, window-state plugin), capabilities, icons
```

Why a sibling folder and not a monorepo split: moving shared code into `packages/` would mean rewriting hundreds of mobile imports and Metro/Babel config. The desktop instead imports `../src` through the same `@/` alias, with one copy of React, Zustand, Zod and TanStack Query (`resolve.dedupe`). Nothing in `src/` was copied or forked.

Changes to the mobile project (all three are exclusions, needed so mobile tooling ignores `desktop/`):
- `tsconfig.json`: `"desktop"` added to `exclude`.
- `eslint.config.js`: `'desktop/*'` added to `ignores`.
- `metro.config.js`: `desktop/` (anchored to the project root) added to `resolver.blockList`, so Metro never crawls the desktop's `node_modules` or Rust `target/`.

## 3. What Milestone 1 delivers

- **Design system**: shared tokens as CSS variables; the same three font families from the same `@expo-google-fonts` files, registered under the token names; desktop fluid type scale; ported icon set; Art frame with the designed element-atmosphere fallback; states (loading, empty, error, skeleton).
- **Responsive shell** (`lib/layout.ts`): compact < 960 (drawer), medium 960–1279 (icon rail), wide 1280–1919 (sidebar, collapsible), ultra ≥ 1920 (sidebar + context column). Re-evaluated on every resize; cards and layouts inside pages use container queries.
- **Navigation**: sidebar with kanji glyphs for the archives, breadcrumbs, back/forward, global search palette (Ctrl+K or `/`), shortcuts (Ctrl+B, Ctrl+, , Ctrl+1–6, Alt+←/→, ?, Esc) listed in a shortcuts dialog. Window title follows the page (Tauri `setTitle`).
- **Home dashboard** (all real data): today's discovery, archive counts at the reader's spoiler setting, Continue / Begin your journey, Picked for you (with reasons), Saved, Inside SHINOBI (categories), context panel (spoiler setting, Academy rank, recently viewed).
- **Discover**: every registry feature with honest availability ("On desktop" opens; "On mobile — coming to desktop" is not a control).
- **Archives**: four sections as on mobile, filter, spoiler-hidden counts, incremental rendering of 500+ portraits.
- **Record pages** for every kind (character, jutsu, clan, village, organization, location, event, era) with the same hidden / awaiting-verification / shown-unverified disclosures as mobile.
- **Spoiler protection & settings**: manga chapter (with arc and chapter title), anime series/episode, protection off; saved records; archive source and sync status.
- **Content sync**: the shared background sync runs when `EXPO_PUBLIC_SUPABASE_*` is set in the root `.env`.

## 4. Verification (29 Nov 2026, in the build environment)

| Check | Result |
|---|---|
| `desktop`: `npm run typecheck` (app, tests, config) | pass |
| `desktop`: `npm run lint` | pass, 0 problems |
| `desktop`: `npm test` | 20 / 20 pass |
| `desktop`: `vite build` | pass (JS 3.3 MB / 429 KB gzip, mostly the bundled archive) |
| Browser run at 800, 1024, 1440, 1920, 2560 px + live resizing 1500→1100→850→1300→2000 | correct mode at each width; no console errors or warnings |
| Interaction run: Ctrl+, , palette search + Enter, Save, Ctrl+4, Alt+←, `/`, drawer Ctrl+B / Esc, unknown record, unknown route | all as intended |
| Rust shell: `cargo build`, `tauri build --debug --no-bundle`, launched under Xvfb | builds, window opens and renders the embedded front end — **on Linux** |
| Mobile: `tsc --noEmit` | identical to the pre-change baseline |
| Mobile: `expo lint` | identical to baseline (5 pre-existing errors in chronicle screens / atlas test) |
| Mobile: `node --test src/**/*.test.ts` | 387 / 389 — identical to baseline; the 2 failures need `scripts/atlas/build.ts`, which was not copied into the build environment |
| **Windows build** | **not run yet** — see desktop/README.md. It needs `npm run app` / `npm run app:build` on the Windows PC |

## 5. Next milestones (proposed order)

1. Windows verification on the PC; tune WebView2 specifics found there.
2. Manga Archive + AI Chapter Finder (pure engines exist; reading layout with chapter rail).
3. World Atlas (port the Skia drawing to Canvas 2D on the shared geometry; persistent context panel).
4. Chronicle (multi-column journeys, compare) and Living Timeline.
5. SHINOBI Journal (desktop SQLite driver for the shared store; multi-pane editor).
6. Investigation Division and Ninja Rank Challenges (shared engines; investigation workspace).
7. Shinobi Arena (side-by-side records) — the existing "power scaling" feature.

Known follow-ups: extract the character-profile counting rules into a shared module so mobile and desktop call one function (desktop mirrors them in `desktop/src/lib/profile.ts` today); desktop and phone keep separate reader data until sign-in/sync exists.
