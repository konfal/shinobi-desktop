# Verification report: SHINOBI Desktop 0.1.0

Date: 29 November 2026. Commit `17862cf` (initial import) plus documentation-only follow-ups.

## What was tested, and where

| # | Check | Environment | Result |
|---|---|---|---|
| 1 | Repository contains everything needed: fresh `git archive` ZIP → extract → `npm ci` → `npm run verify` | Linux, Node 22.23 (no other SHINOBI files present) | **Pass** |
| 2 | `npm run typecheck` (app, tests, config) | Linux and Windows | **Pass** |
| 3 | `npm run lint` | Linux and Windows | **Pass**, 0 problems |
| 4 | `npm test` | Linux and Windows | **Pass**, 31/31 |
| 5 | `npm run build` (Vite production build: 806 images, 9 audio files, fonts, sql.js WASM) | Linux and Windows | **Pass** |
| 6 | Production build rendered in headless Chrome at 1440×900 | Linux | **Pass**, Home renders with artwork, no console errors |
| 7 | `npm run dev` serves the app on 127.0.0.1:1420 | Linux | **Pass** |
| 8 | `setup.ps1 -NonInteractive -Verify` on a clean clone | Windows 11, Node 22.14, Rust 1.100 (MSVC), VS 2022 Build Tools, WebView2 158 | **Pass**: every prerequisite detected, `npm ci`, all checks pass, exit 0 |
| 9 | `scripts/package-release.ps1` (`tauri build`: Rust release build 3 min 49 s, NSIS + MSI bundling) | Windows 11 | **Pass**: setup.exe 42.6 MB, MSI 42.7 MB, portable ZIP 42.3 MB, SHA256SUMS |
| 10 | Source ZIP extracts on Windows (`tar -xf`) | Windows 11 | **Pass**, 2006 files (= files in the repository) |
| 11 | NSIS installer: install, shortcuts, launch | Windows 11, by the owner, checked with screenshots | **Pass**: installed (owner chose `C:\SHINOBI`), desktop shortcut created, found and launched from the Start menu, app shows the full archive (534 characters) with artwork, navigation and window titles work |
| 12 | Portable ZIP: extract, run `SHINOBI.exe` without installing | Windows 11 | **Pass**: same app, same data |
| 13 | Checksums in `SHA256SUMS.txt` match the files | Linux (after copying from Windows) | **Pass** |
| 14 | Secret scan (API keys, tokens, JWTs, private keys, service-role keys, personal paths) over all tracked files | Linux | **Pass**: none found. `.env.example` has empty values only |

## Not tested / limitations

- **Code signing:** not configured. Installers and executables are unsigned; SmartScreen warns on first run.
- **MSI installer:** built, not installed (the NSIS installer is the recommended one).
- **Uninstall and upgrade-over-existing-install:** not exercised.
- **A computer without WebView2 or without development tools:** the test PC has both. The installer is configured to download WebView2 if missing (`webviewInstallMode: downloadBootstrapper`); the app itself needs no Node.js, npm or Rust (it ran from `C:\SHINOBI` and from the extracted ZIP).
- **`npm run app` (tauri dev) on Windows:** not re-run from the new repository; the same configuration produced the release build, and the original project ran in dev mode on this PC before the split.
- **GitHub Actions workflow:** written but not yet run (the repository had not been pushed at the time of testing).
- **macOS / Linux packages:** not configured.
- Shared code: only the 173 files the desktop imports are vendored; mobile-only tests for that code are not part of this repository's `npm test`.
