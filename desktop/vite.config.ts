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
const PUBLIC_ENV = ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'EXPO_PUBLIC_MANGA_SEMANTIC', 'EXPO_PUBLIC_PRESS_ENABLED', 'EXPO_PUBLIC_PRESS_PUSH', 'EXPO_PUBLIC_PRESS_PREVIEW_URL', 'EXPO_PUBLIC_SOUNDTRACKS_DEV'] as const;

/** The `role` claim of a JWT-shaped value, or null. Never logs the value. */
function jwtRole(value: string): string | null {
  const part = value.split('.')[1];
  if (!value.startsWith('eyJ') || !part) return null;
  try {
    const claims: unknown = JSON.parse(Buffer.from(part.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    return claims && typeof claims === 'object' && typeof (claims as { role?: unknown }).role === 'string' ? (claims as { role: string }).role : null;
  } catch {
    return null;
  }
}

/**
 * Stops a build that would ship a server credential, or that would quietly
 * lose its Supabase key (Issue G, 30 Nov 2026). Every EXPO_PUBLIC_* value is
 * readable by anyone who has the app. Messages name the variable, never its value.
 */
export function checkPublicEnv(env: Record<string, string>, warn: (message: string) => void = console.warn): void {
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith('EXPO_PUBLIC_') || !value) continue;
    if (value.trim().startsWith('sb_secret_')) {
      throw new Error(`${name} holds a Supabase secret key (sb_secret_…), which must never be inside an app. Use the publishable key (sb_publishable_…).`);
    }
    if (jwtRole(value.trim()) === 'service_role') {
      throw new Error(`${name} holds a Supabase service-role key, which must never be inside an app. Use the publishable key (sb_publishable_…).`);
    }
  }
  // The key was renamed (DECISIONS.md → D17). A build that still only has the
  // old name would otherwise start with no key at all and silently run offline.
  if (env.EXPO_PUBLIC_SUPABASE_ANON_KEY && !env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error('EXPO_PUBLIC_SUPABASE_ANON_KEY is set but is no longer read. Rename it to EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY and give it the sb_publishable_… key (Supabase → Project Settings → API Keys).');
  }
  if (env.EXPO_PUBLIC_SUPABASE_URL && !env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    warn('[shinobi] EXPO_PUBLIC_SUPABASE_URL is set without EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: this build has no Supabase access (archive updates, accounts and semantic search are off).');
  }
}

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

// The mobile project and the standalone Windows export have different roots.
// Check the actual Vite inputs in Tauri's pre-build step, including overrides
// from the shell. An empty template must never silently disable Account & sync.
export function desktopDefines(env: Record<string, string>, installer: boolean, allowGuestOnly = false) {
  checkPublicEnv(env);
  const url = env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const key = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
  if (installer && !(allowGuestOnly && !url && !key)) {
    if (!/^https:\/\/[a-z\d.-]+(?::\d+)?\/?$/i.test(url) || !/^sb_publishable_[a-z\d_-]+$/i.test(key)) {
      throw new Error(
        'Account & sync requires EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY. ' +
        'Set both in this repository’s root .env.local or the build environment. ' +
        'For a deliberate guest-only installer, leave both empty and set SHINOBI_ALLOW_GUEST_ONLY=1.',
      );
    }
    console.info('[shinobi] Account & sync project and publishable key present.');
  }
  const define: Record<string, string> = {};
  for (const key of PUBLIC_ENV) define[`process.env.${key}`] = env[key] ? JSON.stringify(env[key]) : 'undefined';
  return define;
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, repoRoot, 'EXPO_PUBLIC_');
  const installer = command === 'build' && !!process.env.TAURI_ENV_PLATFORM && process.env.TAURI_ENV_DEBUG !== 'true';
  const define = desktopDefines(env, installer, process.env.SHINOBI_ALLOW_GUEST_ONLY === '1');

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
        // Only `Platform` (Boruto tokens): see src/platform/shims/react-native.ts.
        { find: /^react-native$/, replacement: fileURLToPath(new URL('./src/platform/shims/react-native.ts', import.meta.url)) },
      ],
      // `.web.*` first: the shared code's platform adapters for non-native runtimes.
      extensions: ['.web.ts', '.web.tsx', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
      // Shared files in ../src and desktop files must use one copy of each runtime library.
      dedupe: ['react', 'react-dom', 'zustand', 'zod', '@tanstack/react-query', '@supabase/supabase-js'],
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
