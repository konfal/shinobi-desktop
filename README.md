# SHINOBI Desktop

SHINOBI is a Naruto companion: an archive of characters, jutsu, clans, places and history that hides spoilers past the point you have reached, with experiences built on top of it (World Atlas, Living Timeline, Manga Archive and Chapter Finder, Investigation Division, Academy, Chronicle, Shinobi Arena, Relationship Network, Mystery Archives, the SHINOBI Journal and Ask the Archive).

This repository is the **Windows desktop app**: a React + TypeScript front end built with Vite, running in a [Tauri 2](https://tauri.app) window. It works fully offline on a bundled copy of the archive.

> Private project. The bundled character artwork and manga references belong to their owners (see [Licensing](#licensing)). Do not make this repository or its builds public without reviewing that section.

---

## Contents

1. [Overview](#1-overview)
2. [Technologies and architecture](#2-technologies-and-architecture)
3. [Prerequisites](#3-prerequisites)
4. [Installation](#4-installation)
5. [Environment configuration](#5-environment-configuration)
6. [Development setup](#6-development-setup)
7. [Launching the application](#7-launching-the-application)
8. [Production build](#8-production-build)
9. [Packaging and distribution](#9-packaging-and-distribution)
10. [Troubleshooting](#10-troubleshooting)

Also: [Repository layout](#repository-layout) · [Keeping shared code in sync](#keeping-shared-code-in-sync-with-the-mobile-app) · [Licensing](#licensing) · [docs/](docs/)

---

## 1. Overview

| | |
|---|---|
| Product name | SHINOBI |
| Package / binary | `shinobi-desktop` |
| Bundle identifier | `com.konfal0.shinobi.desktop` |
| Version | 0.1.0 |
| Platform | Windows 10/11, 64-bit (the code also builds on Linux; macOS is not set up yet) |
| Data | Bundled knowledge base (~500 characters, jutsu, clans, places, events, manga chapters) and ~800 images; optional online archive updates from Supabase |

Reader data (spoiler setting, saved and recently viewed records, Academy progress, Journal) stays on the computer, in the WebView2 profile under `%LOCALAPPDATA%\com.konfal0.shinobi.desktop`. Window size and position are remembered between launches.

## 2. Technologies and architecture

| Layer | Technology |
|---|---|
| UI | React 19, TypeScript 6, hand-written CSS (design tokens as CSS variables) |
| Build | Vite 8, `@vitejs/plugin-react` |
| State | Zustand 5 (persisted to `localStorage`), TanStack Query 5 (archive sync) |
| Validation | Zod 4 |
| Journal storage | SQLite compiled to WebAssembly (`sql.js`) |
| Desktop shell | Tauri 2 (Rust): `tauri-plugin-window-state`, `tauri-plugin-opener` |
| Installer | NSIS `.exe` and WiX `.msi`, produced by `tauri build` |
| Tests | Node's built-in test runner (`node --test`, TypeScript via `--experimental-strip-types`) |

SHINOBI started as a mobile app (Expo / React Native). The desktop app **reuses the mobile app's platform-independent code**: the content model and validation, the bundled knowledge base, spoiler rules, search, ranks, the feature registry, the user store, the Journal and Investigation engines, and the design tokens. All screens and UI are separate desktop implementations.

```
 desktop/src  (desktop screens, shell, router, UI)
      │   imports  @/…  and  ../../../src/…
      ▼
 src/         (shared logic + data, vendored from the mobile app, unmodified)
      │   require('…/assets/…')  →  Vite asset URLs
      ▼
 assets/      (bundled images with provenance sidecars, Intel audio, atlas relief, app icon)

 desktop/src-tauri  (Rust shell: window, window-state, open-in-browser; CSP and capabilities)
```

How the shared code is wired in (all in `desktop/vite.config.ts` and `desktop/tsconfig.json`):

- `@/…` resolves to `src/…`, `@desktop/…` to `desktop/src/…`.
- `.web.ts` variants are preferred, so shared modules use their browser adapters (for example `src/services/storage/persist.web.ts` → `localStorage`). No Expo or React Native module is bundled.
- A small Vite plugin turns the image manifest's Metro `require('….webp')` calls into asset URLs; Vite fingerprints and copies each image.
- Only `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `EXPO_PUBLIC_MANGA_SEMANTIC` can reach the bundle. The build stops if any `EXPO_PUBLIC_*` value is a secret or service-role key, or if only the retired `EXPO_PUBLIC_SUPABASE_ANON_KEY` is set.

The root is an **npm workspace** (`desktop/` is the only workspace), so the shared code in `src/` and the desktop resolve the same single copy of each package from the root `node_modules`.

More detail: [docs/DESKTOP.md](docs/DESKTOP.md) (architecture assessment, milestone notes; written in the original mobile repository, so it mentions mobile-only files that are not in this repository) and [docs/DESKTOP_PARITY.md](docs/DESKTOP_PARITY.md) (feature parity with mobile).

### Repository layout

```
shinobi-desktop/
├─ desktop/                     the desktop app (npm workspace "shinobi-desktop")
│  ├─ src/
│  │  ├─ app/                   root component, desktop-only stores
│  │  ├─ design/                theme (tokens → CSS variables), fonts, stylesheets
│  │  ├─ lib/                   pure desktop logic (layout, feature → route map, palette)
│  │  ├─ platform/              adapters: images, window (Tauri), Journal SQLite driver, env types
│  │  ├─ router/                hash router and route table
│  │  ├─ shell/                 sidebar, top bar, command palette, context panel, shortcuts
│  │  ├─ screens/               one folder per experience
│  │  └─ ui/                    shared desktop UI components
│  ├─ src-tauri/                Rust shell, tauri.conf.json, capabilities, icons, Cargo.lock
│  ├─ public/                   favicon
│  ├─ index.html, vite.config.ts, tsconfig*.json, eslint.config.js, package.json
├─ src/                         shared code used by the desktop (173 files, vendored; see src/README.md)
├─ assets/                      images (+ licence/attribution sidecars), audio, atlas, icon.png
├─ docs/                        architecture, parity, data provenance, asset guide,
│                               VERIFICATION.md, releases/ (release notes)
├─ scripts/
│  ├─ package-release.ps1       build + collect installer, MSI, portable zip, checksums in release/
│  ├─ sync-shared.mjs           refresh src/ and assets/ from the mobile project
│  ├─ shared-files.txt          list of vendored shared source files
│  └─ shared-assets.txt         list of vendored assets
├─ .github/workflows/windows.yml  CI: checks + Windows installers on every push; draft release on tags
├─ setup.ps1                    Windows prerequisite check + dependency install
├─ .env.example                 optional configuration (copy to .env.local)
├─ package.json, package-lock.json   workspace root (the only lockfile)
```

## 3. Prerequisites

To **use** SHINOBI you only need the installer (section 9). To **develop or build** it on Windows:

| Requirement | Version | Install (PowerShell) |
|---|---|---|
| Windows | 10 or 11, 64-bit | |
| Node.js (includes npm) | 22.12 or newer (tested with 22 and 24) | `winget install OpenJS.NodeJS.LTS` |
| Rust, MSVC toolchain | 1.92 or newer | `winget install Rustlang.Rustup`, then `rustup default stable-msvc` |
| Microsoft C++ Build Tools | "Desktop development with C++" workload | `winget install Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"` |
| WebView2 Runtime | any (preinstalled on Windows 10/11) | `winget install Microsoft.EdgeWebView2Runtime` |
| Git | any | `winget install Git.Git` |

After installing Node or Rust, **open a new terminal** so `PATH` is refreshed.

The front end alone (`npm run dev`, tests, typecheck, `npm run build`) needs only Node.js and works on Windows, macOS and Linux.

## 4. Installation

```powershell
git clone https://github.com/<owner>/shinobi-desktop.git
cd shinobi-desktop
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

`setup.ps1` checks every prerequisite above and prints the exact command for anything missing, runs `npm ci`, and offers to create `.env.local`. It installs nothing system-wide and changes nothing outside the repository. Add `-Verify` to also run the full check suite.

Manual equivalent:

```powershell
npm ci
```

Always run npm commands from the **repository root**. Dependencies are installed once into the root `node_modules`; there is no separate install inside `desktop/`.

## 5. Environment configuration

Development and browser previews work with the bundled archive alone. For a Windows installer, use the same public Supabase project as the mobile app. The standalone desktop repository has its own root. Copy `.env.example` to `.env.local` **beside this README** and fill in the two account settings. Rebuilding the shared code does not transfer environment files.

A release installer checks both values during the Tauri build. To deliberately package a guest-only build, leave both empty and set `SHINOBI_ALLOW_GUEST_ONLY=1` for that command. Keep this option unset for normal installs and releases.

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL for accounts, sync and archive updates (`content_snapshots`) |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | That project's publishable key (`sb_publishable_…`); replaces the retired `EXPO_PUBLIC_SUPABASE_ANON_KEY` |
| `EXPO_PUBLIC_MANGA_SEMANTIC` | `1` lets the Chapter Finder call the `manga-search` Edge Function |

These values are compiled into the app and visible to anyone who has it. **Never put a service-role key or other secret in any env file of this repository.** `.env` and `.env.*` (except `.env.example`) are git-ignored. Values are read at build time: restart `npm run app` or rebuild after changing them.

## 6. Development setup

| Command (from the repository root) | What it does |
|---|---|
| `npm run app` | Opens the SHINOBI window with hot reload (`tauri dev`; starts Vite on `http://127.0.0.1:1420`) |
| `npm run dev` | Front end only, in your browser at http://127.0.0.1:1420 (no Rust needed) |
| `npm run typecheck` | TypeScript for the app, the tests and the config files |
| `npm run lint` | ESLint on `desktop/` |
| `npm test` | Unit tests (`desktop/src/**/*.test.ts`) |
| `npm run build` | Typecheck + production front-end build into `desktop/dist/` |
| `npm run verify` | typecheck + lint + test + build: run before every commit |
| `npm run app:build` | Release build of the Windows installers |
| `npm run icons -w desktop` | Regenerate all app icons from `assets/icon.png` |

Recommended editor: VS Code with the *rust-analyzer*, *Tauri* and *ESLint* extensions.

Conventions:

- Desktop code goes in `desktop/src`. Shared code in `src/` is vendored from the mobile app and should not be edited here (see [below](#keeping-shared-code-in-sync-with-the-mobile-app)).
- Native capabilities are opt-in: add a Tauri plugin in `desktop/src-tauri/src/lib.rs` **and** a narrowly scoped permission in `desktop/src-tauri/capabilities/default.json`.
- The Content-Security-Policy is in `desktop/src-tauri/tauri.conf.json` (`app.security.csp`); widen `connect-src` if the app must reach a new host.
- To change the version, update it in `desktop/src-tauri/tauri.conf.json`, `desktop/src-tauri/Cargo.toml` and `desktop/package.json`.

## 7. Launching the application

```powershell
npm run app
```

The first run compiles the Rust shell (3 to 10 minutes); later runs start in seconds. Vite must be able to use port **1420** on `127.0.0.1`.

Useful shortcuts in the app: `Ctrl+K` or `/` search, `Ctrl+B` toggle sidebar, `Ctrl+,` settings, `Ctrl+1`…`Ctrl+6` sections, `Alt+←/→` back/forward, `?` all shortcuts.

## 8. Production build

```powershell
npm run app:build
```

This runs the typecheck and the Vite production build (`beforeBuildCommand`), compiles the Rust shell in release mode (LTO, size-optimised, stripped) and produces:

| File | Path |
|---|---|
| App executable | `desktop\src-tauri\target\release\shinobi-desktop.exe` |
| NSIS installer | `desktop\src-tauri\target\release\bundle\nsis\SHINOBI_0.1.0_x64-setup.exe` |
| MSI installer | `desktop\src-tauri\target\release\bundle\msi\SHINOBI_0.1.0_x64_en-US.msi` |

The MSI step downloads the WiX toolset the first time (needs internet access).

## 9. Packaging and distribution

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package-release.ps1
```

builds everything and collects the distributable files in `release\`:

| File | For |
|---|---|
| `SHINOBI_<version>_x64-setup.exe` | **Recommended installer.** Per-user install by default (no administrator rights; the location can be changed on the installer's folder page), Start-menu and desktop shortcuts, uninstaller in *Settings > Apps*. Installs WebView2 if it is missing (downloads it) |
| `SHINOBI_<version>_x64_en-US.msi` | Managed / per-machine installs |
| `SHINOBI_<version>_x64-portable.zip` | Unzip anywhere and run `SHINOBI.exe`; nothing installed, needs WebView2 (present on Windows 10/11) |
| `SHA256SUMS.txt` | Checksums to give testers |

Use `-SkipBuild` to only re-collect after a build. What was verified for 0.1.0 is in [docs/VERIFICATION.md](docs/VERIFICATION.md). The installers do not need Node.js, npm, Rust or any development tool on the tester's computer.

**Code signing is not configured.** The installers and the executable are unsigned, so Windows SmartScreen shows *"Windows protected your PC"* on first run. Testers choose **More info → Run anyway**. For wider distribution, buy a code-signing certificate (or use Azure Trusted Signing) and set `bundle.windows.certificateThumbprint` / `signCommand` in `tauri.conf.json`; never commit the certificate.

**Releases on GitHub.** The workflow in `.github/workflows/windows.yml` builds and checks every push on `windows-latest` and uploads the `release\` files as an artifact. Pushing a tag creates a *draft* release with the files attached:

```powershell
git tag v0.1.0
git push origin v0.1.0
```

Test the draft's installer, then publish the release. Installers and archives are never committed (they are git-ignored).

## 10. Troubleshooting

| Symptom | Fix |
|---|---|
| `Cannot find module '@/…'` or `Cannot find package 'zod'` | Run `npm ci` from the **repository root**, not inside `desktop/`. Delete any `desktop\node_modules` and `desktop\package-lock.json` if you created them. |
| `Port 1420 is already in use` | Another `npm run app`/`npm run dev` is running. Close it, or find it with `Get-NetTCPConnection -LocalPort 1420` and stop that process. |
| `link.exe not found`, `LNK1181`, `msvc` errors while compiling Rust | Install the C++ Build Tools (section 3) and run `rustup default stable-msvc`, then open a new terminal. |
| `error: package ... requires rustc 1.92` | `rustup update stable` |
| The window opens blank or white | Install/repair the WebView2 runtime (`winget install Microsoft.EdgeWebView2Runtime`). In dev, check that Vite is serving http://127.0.0.1:1420. |
| SmartScreen blocks the installer | Expected: the build is unsigned. *More info → Run anyway*. |
| `npm run app:build` fails at the MSI step (WiX download) | Needs internet once. Or build only the NSIS installer: `npm run tauri -w desktop -- build --bundles nsis`. |
| `'powershell' cannot be loaded because running scripts is disabled` | Run scripts as shown: `powershell -ExecutionPolicy Bypass -File .\setup.ps1` (changes nothing permanently). |
| Archive updates never arrive | `.env.local` must be in the repository root and use the `EXPO_PUBLIC_` names; restart `npm run app` after editing. The app shows the sync status in *Settings*. |
| Old data or window position after reinstalling | Data lives in `%LOCALAPPDATA%\com.konfal0.shinobi.desktop`. Uninstalling keeps it; delete that folder to start fresh. |
| Rust build is slow or the disk is full | `desktop\src-tauri\target` grows to several GB. `cargo clean --manifest-path desktop\src-tauri\Cargo.toml` frees it. |

Still stuck? Run `.\setup.ps1 -Verify` and read the first failing check.

## Keeping shared code in sync with the mobile app

`src/` and `assets/` are copies of the files the desktop uses from the SHINOBI mobile project (listed in `scripts/shared-files.txt` and `scripts/shared-assets.txt`). To pull in updates from a mobile checkout:

```powershell
node scripts/sync-shared.mjs "C:\path\to\shinobi" --check   # show what differs
node scripts/sync-shared.mjs "C:\path\to\shinobi"           # copy
npm run verify
```

If new desktop code imports a shared module that is not vendored yet, `npm run typecheck` reports `Cannot find module '@/…'`. Add the path to `scripts/shared-files.txt` and sync again. See [src/README.md](src/README.md).

## Licensing

- **Code:** no open-source licence has been chosen; all rights reserved by the author. (The mobile project's `LICENSE` file is the Expo template's MIT licence naming 650 Industries, which does not describe SHINOBI and was therefore not copied here.) Add a `LICENSE` file before sharing the code beyond the people you choose.
- **Fonts:** Manrope, Sora and Shippori Mincho, from `@expo-google-fonts`, under the SIL Open Font License 1.1.
- **Naruto content:** *Naruto* and its characters belong to Masashi Kishimoto / Shueisha / Studio Pierrot. Bundled artwork comes from third parties; every image has a sidecar JSON with its licence and attribution next to it in `assets/images/`, and the app shows the credit. See [docs/DATA_PROVENANCE.md](docs/DATA_PROVENANCE.md) and [docs/ASSETS.md](docs/ASSETS.md). This is a private fan project; review these rights before any public release.
- **Third-party packages:** licences as listed in each package under `node_modules` and in `Cargo.lock`.
