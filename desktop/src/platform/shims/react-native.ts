/**
 * The one piece of `react-native` a shared module the desktop uses needs:
 * `Platform`, read by the Boruto design tokens (src/boruto/design/tokens.ts)
 * to pick a monospace family. The desktop is a web runtime, so it answers
 * as React Native Web does (`OS: 'web'`, `select` → `web` ?? `default`).
 *
 * Nothing else is here on purpose. A shared module that needs any other
 * part of React Native is a phone screen, not something the desktop
 * imports; the build then fails loudly instead of shipping a stand-in.
 * Wired in vite.config.ts (alias) and tsconfig.json (paths).
 */
type PlatformOS = 'ios' | 'android' | 'web' | 'windows' | 'macos';

export const Platform = {
  OS: 'web' as PlatformOS,
  select<T>(spec: Partial<Record<PlatformOS | 'native' | 'default', T>>): T | undefined {
    return 'web' in spec ? spec.web : spec.default;
  },
};
