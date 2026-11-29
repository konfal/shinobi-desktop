# desktop/

The SHINOBI Desktop app (npm workspace `shinobi-desktop`): React + Vite front end in `src/`,
Tauri 2 shell in `src-tauri/`. It imports the shared SHINOBI code from `../src` and bundled
assets from `../assets`.

Run every command from the **repository root** (see the [main README](../README.md)):

```powershell
npm ci            # once
npm run app       # desktop window with hot reload
npm run verify    # typecheck + lint + tests + production front-end build
npm run app:build # Windows installers
```
