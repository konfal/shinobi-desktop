/**
 * Form validation for the account screens.
 *
 * The username rules here are a copy of the ones in migration 0007
 * (`public.username_valid`, `public.username_reserved`) so the forms can give
 * instant feedback. They are *only* feedback: the database decides, through a
 * unique index inside the signup transaction, and a name that passes here can
 * still be refused (see DECISIONS.md → D4, D5). Keep both copies in step.
 */

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const PASSWORD_MIN = 8;
/** bcrypt, which Supabase uses, only reads the first 72 bytes. */
export const PASSWORD_MAX = 72;

/** Same expression as `public.username_valid`, plus the `__` rule below. */
const USERNAME_SHAPE = /^[A-Za-z0-9][A-Za-z0-9_]{1,18}[A-Za-z0-9]$/;

/** Must stay identical to `public.username_reserved`. */
export const RESERVED_USERNAMES: readonly string[] = [
  'admin', 'administrator', 'root', 'system', 'support', 'help', 'staff', 'moderator', 'mod',
  'shinobi', 'official', 'team', 'security', 'account', 'accounts', 'profile', 'settings',
  'null', 'undefined', 'anonymous', 'guest', 'me', 'you', 'user', 'users', 'api', 'auth', 'login', 'signin', 'signup',
];

export type UsernameProblem = 'empty' | 'short' | 'long' | 'start' | 'end' | 'characters' | 'double_underscore' | 'reserved';

/**
 * The result of checking one field. `Problem` names what can be wrong with
 * this particular kind of field, so a screen can branch on it.
 */
export interface Checked<Problem extends string = string> {
  /** Trimmed value to send to the server (passwords are not trimmed). */
  value: string;
  ok: boolean;
  problem?: Problem;
  /** A sentence to show under the field, or null when the value is fine. */
  message: string | null;
}

export type CheckedUsername = Checked<UsernameProblem>;

export function checkUsername(raw: string): CheckedUsername {
  const value = raw.trim();
  const fail = (problem: UsernameProblem, message: string): CheckedUsername => ({ value, ok: false, problem, message });

  if (!value) return fail('empty', 'Choose a username.');
  if (value.length < USERNAME_MIN) return fail('short', `At least ${USERNAME_MIN} characters.`);
  if (value.length > USERNAME_MAX) return fail('long', `At most ${USERNAME_MAX} characters.`);
  if (/[^A-Za-z0-9_]/.test(value)) return fail('characters', 'Letters, digits and underscores only.');
  if (!/^[A-Za-z0-9]/.test(value)) return fail('start', 'Start with a letter or a digit.');
  if (!/[A-Za-z0-9]$/.test(value)) return fail('end', 'End with a letter or a digit.');
  if (value.includes('__')) return fail('double_underscore', 'Only one underscore in a row.');
  if (!USERNAME_SHAPE.test(value)) return fail('characters', 'Letters, digits and underscores only.');
  if (RESERVED_USERNAMES.includes(value.toLowerCase())) return fail('reserved', 'That name is reserved. Try another.');

  return { value, ok: true, message: null };
}

/**
 * Deliberately permissive: an address the server accepts but this rejected
 * would be a bug the user cannot work around. Catches typos, not RFC detail.
 */
export function checkEmail(raw: string): Checked {
  const value = raw.trim();
  if (!value) return { value, ok: false, message: 'Enter your email address.' };
  if (/\s/.test(value)) return { value, ok: false, message: 'An email address cannot contain spaces.' };
  if (!/^[^@]+@[^@]+\.[^@.]{2,}$/.test(value)) return { value, ok: false, message: 'That does not look like an email address.' };
  if (value.length > 254) return { value, ok: false, message: 'That address is too long.' };
  return { value, ok: true, message: null };
}

export type PasswordProblem = 'empty' | 'short' | 'long' | 'letter' | 'digit';

export interface CheckedPassword extends Checked<PasswordProblem> {
  /** 0–3, for the strength hint under the field. Not a security measure. */
  strength: 0 | 1 | 2 | 3;
}

export function checkPassword(raw: string): CheckedPassword {
  // Not trimmed: spaces are legitimate password characters.
  const value = raw;
  const strength = passwordStrength(value);
  const fail = (problem: PasswordProblem, message: string): CheckedPassword => ({ value, ok: false, problem, message, strength });

  if (!value) return fail('empty', 'Choose a password.');
  if (value.length < PASSWORD_MIN) return fail('short', `At least ${PASSWORD_MIN} characters.`);
  // bcrypt reads 72 *bytes*, silently ignoring anything past that, so the
  // limit is counted in bytes rather than characters.
  if (utf8Length(value) > PASSWORD_MAX) return fail('long', `At most ${PASSWORD_MAX} characters.`);
  if (!/[A-Za-z]/.test(value)) return fail('letter', 'Include at least one letter.');
  if (!/[0-9]/.test(value)) return fail('digit', 'Include at least one digit.');

  return { value, ok: true, message: null, strength };
}

/** UTF-8 byte length, without depending on TextEncoder or Buffer. */
export function utf8Length(value: string): number {
  let bytes = 0;
  for (const ch of value) {
    const cp = ch.codePointAt(0)!;
    bytes += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
  }
  return bytes;
}

function passwordStrength(value: string): 0 | 1 | 2 | 3 {
  if (value.length < PASSWORD_MIN) return 0;
  let score = 0;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(3, Math.max(1, score)) as 1 | 2 | 3;
}

/** The six-digit code from a verification or recovery email. */
/**
 * SHINOBI's codes are six digits (D2). Supabase's "Email OTP Length" setting
 * allows 6–10, and a project left on a longer length must not lock everyone
 * out of verification, so any length Supabase can produce is accepted here.
 * SETUP.md says to set the length to 6.
 */
export const CODE_MIN_LENGTH = 6;
export const CODE_MAX_LENGTH = 10;

export function checkCode(raw: string): Checked {
  const value = raw.replace(/\s/g, '');
  if (!value) return { value, ok: false, message: 'Enter the code from the email.' };
  if (!/^[0-9]+$/.test(value)) return { value, ok: false, message: 'The code is made of digits only.' };
  if (value.length < CODE_MIN_LENGTH) return { value, ok: false, message: 'The code is six digits.' };
  if (value.length > CODE_MAX_LENGTH) return { value, ok: false, message: 'That is longer than the code in the email.' };
  return { value, ok: true, message: null };
}

export type UsernameStatus = 'available' | 'taken' | 'invalid' | 'reserved';

/** Turns the server's `username_status` answer into something to show. */
export function usernameStatusMessage(status: UsernameStatus): string | null {
  switch (status) {
    case 'available': return null;
    case 'taken': return 'That username is taken.';
    case 'reserved': return 'That name is reserved. Try another.';
    case 'invalid': return 'That username is not allowed.';
  }
}
