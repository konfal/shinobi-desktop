/**
 * What an avatar shows, decided in one place for every avatar in the app (the
 * Profile tab, the Profile screen, the account screens). Pure, so it runs
 * under Node in tests; the components in AvatarImage.tsx / MyAvatar.tsx only
 * draw the answer.
 *
 * The inputs are the two existing stores and nothing else: the account store
 * (auth.ts — who is signed in) and the in-memory profile store (runtime.ts —
 * username and the signed URL of the private picture). No second copy of
 * either is kept.
 */

export type AvatarVisual =
  /** The uploaded picture, through its short-lived signed URL. */
  | { kind: 'image'; uri: string; initial: string; label: string }
  /** Signed in, no picture (or it failed to load): the initial on the account colour. */
  | { kind: 'initial'; initial: string; label: string }
  /** Nobody signed in (or accounts unavailable): the outline figure. */
  | { kind: 'guest'; label: string };

export interface AvatarInput {
  signedIn: boolean;
  /** Username when the profile is loaded, else null. */
  username: string | null;
  email: string | null;
  /** Signed URL of the picture, or null. */
  avatarUrl: string | null;
  /** The signed URL that last failed to load, if any. */
  failedUrl?: string | null;
}

/** First letter worth showing: the username's, else the email's, else "?". */
export function initialOf(name: string | null | undefined): string {
  const ch = Array.from((name ?? '').trim()).find((c) => /[\p{L}\p{N}]/u.test(c));
  return (ch ?? '?').toUpperCase();
}

export function avatarVisual(input: AvatarInput): AvatarVisual {
  if (!input.signedIn) return { kind: 'guest', label: 'Guest profile' };
  const who = input.username ?? input.email ?? 'your account';
  const initial = initialOf(input.username ?? input.email);
  if (input.avatarUrl && input.avatarUrl !== input.failedUrl) {
    return { kind: 'image', uri: input.avatarUrl, initial, label: `Profile picture of ${who}` };
  }
  return { kind: 'initial', initial, label: `${who}, no profile picture` };
}

/**
 * Whether the profile (username, picture path) should be fetched now. Once
 * per signed-in, verified identity: `owner` is set by the profile store the
 * moment a load starts and kept if it fails, so neither a re-render, a second
 * avatar on screen nor a failed request starts another one. A new identity
 * (sign-in as someone else) clears `owner`, and the next load is for them.
 */
export function shouldLoadProfile(input: { active: boolean; userId: string | null; owner: string | null }): boolean {
  return input.active && input.userId !== null && input.owner !== input.userId;
}

/** "30 November 2026" for the membership line; null when the date is unusable. */
export function memberSince(createdAt: string | null | undefined, locale?: string): string | null {
  if (!createdAt) return null;
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
}
