/**
 * Live feedback on a username while someone types it.
 *
 * The form's own rules answer first and instantly (validation.ts). Only a
 * name that passes them is sent to the server, after the typing has paused,
 * and only the answer for the *latest* name is ever shown — a slow reply for
 * "naru" must not overwrite the reply for "naruto".
 *
 * This is feedback, never a reservation: the unique index decides at the
 * moment of sign-up or rename (DECISIONS.md → D4, D5).
 */
import { checkUsername, usernameStatusMessage, type UsernameStatus } from './validation.ts';

export type UsernameCheckState =
  | { state: 'idle'; message: null }
  | { state: 'invalid'; message: string }
  | { state: 'checking'; message: null }
  | { state: 'available'; message: string }
  | { state: 'unavailable'; message: string; status: Exclude<UsernameStatus, 'available'> }
  /** The server could not be asked; the submit will still be checked properly. */
  | { state: 'unknown'; message: string | null };

export const USERNAME_CHECK_DELAY_MS = 450;

/** What to show for a value before (or instead of) asking the server. */
export function localUsernameState(raw: string, current?: string | null): UsernameCheckState | null {
  if (!raw.trim()) return { state: 'idle', message: null };
  const local = checkUsername(raw);
  if (!local.ok) return { state: 'invalid', message: local.message! };
  // The name the user already has needs no checking.
  if (current && local.value.toLowerCase() === current.toLowerCase()) return { state: 'idle', message: null };
  return null;
}

export function serverUsernameState(status: UsernameStatus): UsernameCheckState {
  if (status === 'available') return { state: 'available', message: 'Available.' };
  return { state: 'unavailable', status, message: usernameStatusMessage(status)! };
}

/**
 * Drives the check. `ask` is the server call (null when accounts are
 * unavailable); `onState` receives each state to show. Returns a function to
 * call with every new value, and `cancel` for unmounting.
 */
export function usernameChecker(options: {
  ask: ((name: string) => Promise<UsernameStatus>) | null;
  onState: (state: UsernameCheckState) => void;
  current?: () => string | null | undefined;
  delayMs?: number;
}) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  /** Increases with every value, so only the newest answer is shown. */
  let generation = 0;

  const check = (raw: string) => {
    generation += 1;
    const mine = generation;
    if (timer) { clearTimeout(timer); timer = null; }

    const local = localUsernameState(raw, options.current?.());
    if (local) { options.onState(local); return; }
    if (!options.ask) { options.onState({ state: 'unknown', message: null }); return; }

    options.onState({ state: 'checking', message: null });
    const name = raw.trim();
    timer = setTimeout(() => {
      timer = null;
      options.ask!(name).then(
        (status) => { if (mine === generation) options.onState(serverUsernameState(status)); },
        () => {
          if (mine === generation) {
            options.onState({ state: 'unknown', message: 'Could not check right now. It will be checked when you continue.' });
          }
        },
      );
    }, options.delayMs ?? USERNAME_CHECK_DELAY_MS);
  };

  const cancel = () => {
    generation += 1;
    if (timer) clearTimeout(timer);
    timer = null;
  };

  return { check, cancel };
}
