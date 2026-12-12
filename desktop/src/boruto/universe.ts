import { useEffect } from 'react';

import { beginLaunch, useUniverse, type Universe } from '@/universe/store';

import { navigate } from '../router/router';
import { formatRoute, parseRoute, type Route } from '../router/routes';
import { opensIn, universeOfRoute } from '../router/universeRoutes';

export { isSharedRoute, shellUniverse, universeOfRoute } from '../router/universeRoutes';

/**
 * Which universe the desktop window shows, built on the shared universe
 * store (src/universe/store.ts) and its rules:
 *
 * - Every fresh launch opens the selector. `session` lives in memory only
 *   and is cleared when the app's root mounts (beginLaunch); `preferred` is
 *   remembered history and never decides where a launch opens.
 * - A route belongs to one universe (`#/boruto/...` is Boruto, everything
 *   else is Naruto), except the selector and the shared screens (account,
 *   Settings, device report; router/universeRoutes.ts), which belong to
 *   neither and are shown in the universe the reader is already in. The
 *   session follows the route the reader is on, so Back across a
 *   cross-universe link restores both the screen and the universe, and
 *   opening a shared screen never switches world.
 * - Switching universe is a push to the place the reader last was in the
 *   other world (or its Home): nothing is reset, and Back returns to where
 *   the switch was made. The phone pops its stack instead; a desktop window
 *   has browser-style history, where a push keeps both places reachable.
 */

export const HOME: Record<Universe, Route> = {
  naruto: { name: 'home' },
  boruto: { name: 'boruto', page: { screen: 'home' } },
};

/** Where the reader last was in each universe during this run (memory only, like the session). */
const lastPlace: Partial<Record<Universe, string>> = {};
/** The route the window was opened on, kept while the selector is shown. */
let launchRoute: Route | undefined;

export function rememberPlace(route: Route) {
  const u = universeOfRoute(route);
  if (u) lastPlace[u] = formatRoute(route);
}

/**
 * Called once by the app root: starts a launch (the selector opens) and
 * keeps the route the window opened on, so a deep link still lands after the
 * reader has chosen its world.
 */
export function useLaunch(route: Route) {
  useEffect(() => {
    beginLaunch();
    if (route.name !== 'universe' && route.name !== 'home' && !(route.name === 'boruto' && route.page.screen === 'home')) launchRoute = route;
    if (route.name !== 'universe') navigate({ name: 'universe' }, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** The reader chose a world on the selector: enter it, on the launch deep link if it belongs there. */
export function enterFromSelector(u: Universe) {
  useUniverse.getState().choose(u);
  // A shared screen (account, Settings) opened at launch lands in whichever world is chosen.
  const target = launchRoute && opensIn(launchRoute, u) ? launchRoute : HOME[u];
  launchRoute = undefined;
  navigate(target, { replace: true });
}

/** The in-app switcher: go to the other world where the reader left it. */
export function switchUniverse(u: Universe) {
  useUniverse.getState().choose(u);
  const place = lastPlace[u];
  navigate(place ? parseRoute(place) : HOME[u]);
}

/** The Home of the universe the reader is in (a shared screen's way back). */
export const currentHome = (): Route => HOME[useUniverse.getState().session ?? 'naruto'];

/** Keeps `session` equal to the universe on screen (Back across worlds, links between them). A shared screen leaves it alone. */
export function useUniverseFollowsRoute(route: Route) {
  const u = universeOfRoute(route);
  useEffect(() => {
    if (!u) return;
    rememberPlace(route);
    const s = useUniverse.getState();
    // Before the reader has chosen (the selector is up), nothing is chosen for them.
    if (s.session !== null && s.session !== u) s.choose(u);
  }, [formatRoute(route)]); // eslint-disable-line react-hooks/exhaustive-deps
}
