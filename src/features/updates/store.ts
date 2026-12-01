/**
 * The app-wide update state, for screens to read (`useUpdates`) and act on
 * (`updateActions`). Platform-free: each app plugs in its own adapter once at
 * launch — the phone the EAS Update adapter (src/app/_layout.tsx), the desktop
 * the Tauri updater adapter (desktop/src/app/App.tsx). There is one controller
 * per running app, so no screen ever runs update logic of its own.
 */
import { create } from 'zustand';

import {
  createUpdateController,
  type UpdateAdapter, type UpdateController, type UpdateDeps, type UpdatePolicy, type UpdateState,
} from './updateController.ts';

let controller: UpdateController | null = null;

export const useUpdates = create<UpdateState>()(() => ({
  phase: 'idle', update: null, progress: null, message: null, lastCheckedAt: null, postponed: false,
}));

/** Six hours between automatic checks; a manual check is always allowed. */
export const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

/** How long after launch the first check waits, so it never competes with startup. */
export const FIRST_CHECK_DELAY_MS = 4000;

/**
 * Plugs in the platform's adapter and schedules the first check shortly
 * after launch. Safe to call more than once: only the first call counts.
 */
export function startUpdates(adapter: UpdateAdapter, policy: UpdatePolicy, deps: UpdateDeps = {}, schedule: (fn: () => void, ms: number) => unknown = setTimeout): void {
  if (controller) return;
  controller = createUpdateController(adapter, policy, deps);
  controller.subscribe((s) => useUpdates.setState(s, true));
  useUpdates.setState(controller.getState(), true);
  schedule(() => { void controller?.start(); }, FIRST_CHECK_DELAY_MS);
}

export const updateActions = {
  /** App came back to the foreground: check if the interval allows (no request otherwise). */
  resumed: () => controller?.check() ?? Promise.resolve(),
  checkNow: () => controller?.check({ manual: true }) ?? Promise.resolve(),
  download: () => controller?.download() ?? Promise.resolve(),
  restart: () => controller?.apply() ?? Promise.resolve(),
  later: () => controller?.postpone() ?? Promise.resolve(),
  shouldPrompt: () => controller?.shouldPrompt() ?? false,
};

/** Test seam. */
export function __resetUpdatesForTests(): void {
  controller = null;
  useUpdates.setState({ phase: 'idle', update: null, progress: null, message: null, lastCheckedAt: null, postponed: false }, true);
}
