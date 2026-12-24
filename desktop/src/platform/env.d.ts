/// <reference types="vite/client" />

/**
 * Shared modules read public configuration the Expo way
 * (`process.env.EXPO_PUBLIC_*`). vite.config.ts replaces exactly these
 * expressions at build time, so `process` never exists at runtime.
 */
declare const process: {
  env: {
    readonly NODE_ENV?: string;
    readonly EXPO_PUBLIC_SUPABASE_URL?: string;
    readonly EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
    readonly EXPO_PUBLIC_MANGA_SEMANTIC?: string;
    readonly EXPO_PUBLIC_SOUNDTRACKS_DEV?: string;
    readonly EXPO_PUBLIC_PRESS_PREVIEW_URL?: string;
    readonly EXPO_PUBLIC_PRESS_ENABLED?: string;
    readonly EXPO_PUBLIC_PRESS_PUSH?: string;
  };
};

/**
 * The generated image manifest uses Metro's `require('…/x.webp')`, which is
 * typed as Metro types it (an asset id). vite.config.ts rewrites each call to
 * an asset URL at build time, and src/platform/images.ts reads either form.
 */
declare function require(id: string): number;
