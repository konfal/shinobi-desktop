# Shared SHINOBI code (vendored)

These files come unmodified from the SHINOBI mobile project (`src/` there,
snapshot of 29 Nov 2026, mobile commit `6191c37` plus uncommitted work of that day).
They hold everything both apps share: the content model and validation, the bundled
knowledge base, spoiler rules, search, ranks, the feature registry, the user store,
and the Journal, Investigation, Timeline, Chronicle and Atlas engines.

Only the files the desktop app imports are here (`scripts/shared-files.txt`).
Mobile screens, React Native components and Expo Router routes are not.

Do not edit them in this repository: change them in the mobile project, then run
`node scripts/sync-shared.mjs <mobile project> && npm run verify` from the repository root.
