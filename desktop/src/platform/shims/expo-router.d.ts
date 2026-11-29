/**
 * Type-only stand-in for `expo-router` when shared modules are compiled for
 * the desktop. A few shared files (database/repository.ts) mention the
 * `Href` type in mobile-only helpers such as `hrefFor`; the desktop never
 * calls those and never bundles expo-router (type imports are erased).
 * Desktop navigation lives in src/router.
 */
export type Href = string | { pathname: string; params?: Record<string, string | number | undefined> };
