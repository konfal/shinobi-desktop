import { useEffect } from 'react';

import { beginLaunch, useUniverse, type Universe } from '@/universe/store';

import { navigate } from '../router/router';
import { formatRoute, parseRoute, type Route } from '../router/routes';

/**
 * Which universe the desktop window shows, built on the shared universe
 * store (src/universe/store.ts) and its rules:
 *
 * - Every fresh launch opens the selector. `session` lives in memory only
 *   and is cleared when the app's root mounts (beginLaunch); `preferred` is
 *   remembered history and never decides where a launch opens.
 * - A route belongs to one universe (`#/boruto/...` is Boruto, everything
 *   else but the selector is Naruto), and the session follows the route the
 *   reader is on, so Back across a cross-universe link restores both the
 *   screen and the universe.
 * - Switching universe is a push to the place the reader last was in the
 *   other world (or its Home): nothing is reset, and Back returns to where
 *   the switch was made. The phone pops its stack instead; a desktop window
 *   has browser-style history, where a push keeps both places reachable.
 */

export const universeOfRoute = (route: Route): Universe | null =>
  route.name === 'universe' ? null : route.name === 'boruto' ? 'boruto' : 'naruto';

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
  const target = launchRoute && universeOfRoute(launchRoute) === u ? launchRoute : HOME[u];
  launchRoute = undefined;
  navigate(target, { replace: true });
}

/** The in-app switcher: go to the other world where the reader left it. */
export function switchUniverse(u: Universe) {
  useUniverse.getState().choose(u);
  const place = lastPlace[u];
  navigate(place ? parseRoute(place) : HOME[u]);
}

/** Keeps `session` equal to the universe on screen (Back across worlds, links between them). */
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
