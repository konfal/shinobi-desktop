import type { Route } from './routes.ts';

/**
 * Which universe a route belongs to. Pure and tested (universeRoutes.test.ts).
 *
 * Three kinds of route:
 * - Boruto screens (`#/boruto/...`) belong to Boruto.
 * - Shared screens belong to neither world: the account (sign in, profile and
 *   sync, which is one account for the whole app), Settings and the device
 *   report. They are opened from inside either universe and are shown in the
 *   universe the reader is already in, so opening them never switches world.
 * - Every other screen belongs to Naruto.
 *
 * The selector itself belongs to no universe.
 */
export type RouteUniverse = 'naruto' | 'boruto';

export function isSharedRoute(route: Route): boolean {
  return route.name === 'news' || route.name === 'settings' || route.name === 'diagnostics' || route.name === 'account' || route.name.startsWith('account-');
}

/** The universe a route is part of; `null` for the selector and for shared screens. */
export function universeOfRoute(route: Route): RouteUniverse | null {
  if (route.name === 'universe' || isSharedRoute(route)) return null;
  return route.name === 'boruto' ? 'boruto' : 'naruto';
}

/**
 * The universe the shell dresses a route in (sidebar, colours, search,
 * context column): the route's own, or for a shared screen the one the
 * reader is in. Naruto only when nothing has been chosen yet.
 */
export function shellUniverse(route: Route, session: RouteUniverse | null): RouteUniverse {
  return universeOfRoute(route) ?? session ?? 'naruto';
}

/** Whether a route opened at launch can be shown in universe `u` once the reader chooses it. */
export function opensIn(route: Route, u: RouteUniverse): boolean {
  const own = universeOfRoute(route);
  return route.name !== 'universe' && (own === null || own === u);
}
