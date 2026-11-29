import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * SHINOBI Desktop build.
 *
 * The desktop front end lives in ./src; everything shared with the mobile
 * app (data, content, rules, stores, design tokens) is imported from ../src
 * through the same `@/` alias the mobile app uses. Nothing in ../src is
 * copied or forked.
 *
 * Platform boundary: shared modules that have a `.web.ts` variant (the
 * React Native web convention, e.g. services/storage/persist.web.ts) resolve
 * to it here, exactly as they do in the Expo web build. No Expo or React
 * Native module is ever bundled into the desktop app.
 */

const here = fileURLToPath(new URL('.', import.meta.url));
const shared = fileURLToPath(new URL('../src', import.meta.url));
const repoRoot = fileURLToPath(new URL('..', import.meta.url));

/** Only these values may reach the bundle. Never add a server-side secret here. */
const PUBLIC_ENV = ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY', 'EXPO_PUBLIC_MANGA_SEMANTIC'] as const;

/**
 * The generated image manifest (src/database/content/images.generated.ts)
 * references bundled pictures with Metro's `require('…/portrait.webp')`.
 * In an ES-module build that becomes `new URL('…', import.meta.url).href`,
 * which Vite resolves, fingerprints and copies like any other asset. The
 * manifest file itself is not changed. See src/platform/images.ts.
 */
function metroAssetRequires(): Plugin {
  const target = /[\\/]src[\\/]database[\\/]content[\\/]images\.generated\.ts$/;
  return {
    name: 'shinobi:metro-asset-requires',
    enforce: 'pre',
    transform(code, id) {
      if (!target.test(id.split('?')[0]!)) return null;
      const out = code.replace(/require\((['"])([^'"]+\.(?:webp|png|jpe?g))\1\)/g, (_m, q: string, path: string) => `new URL(${q}${path}${q}, import.meta.url).href`);
      return { code: out, map: null };
    },
  };
}

export default defineConfig(({ mode }) => {
  // The desktop app reads the same .env / .env.local as the mobile app (repo root).
  const env = loadEnv(mode, repoRoot, 'EXPO_PUBLIC_');
  const define: Record<string, string> = {};
  for (const key of PUBLIC_ENV) define[`process.env.${key}`] = env[key] ? JSON.stringify(env[key]) : 'undefined';

  return {
    root: here,
    clearScreen: false,
    plugins: [metroAssetRequires(), react()],
    define,
    envDir: repoRoot,
    envPrefix: 'EXPO_PUBLIC_',
    resolve: {
      alias: [
        { find: /^@desktop\//, replacement: `${fileURLToPath(new URL('./src', import.meta.url))}/` },
        { find: /^@\//, replacement: `${shared}/` },
      ],
      // `.web.*` first: the shared code's platform adapters for non-native runtimes.
      extensions: ['.web.ts', '.web.tsx', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
      // Shared files in ../src and desktop files must use one copy of each runtime library.
      dedupe: ['react', 'react-dom', 'zustand', 'zod', '@tanstack/react-query'],
    },
    server: {
      host: '127.0.0.1',
      port: 1420,
      strictPort: true,
      fs: { allow: [repoRoot] },
      watch: { ignored: ['**/src-tauri/**'] },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      // WebView2 (Windows) is Chromium; WKWebView (future macOS) is Safari.
      target: ['chrome120', 'safari16'],
      // The bundled knowledge base (~5 MB of generated content) ships in the app by design.
      chunkSizeWarningLimit: 8000,
      sourcemap: mode !== 'production',
    },
  };
});
