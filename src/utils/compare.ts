/**
 * Compares two strings exactly like `a.localeCompare(b)`, several times faster.
 *
 * `localeCompare` creates a collator on every call; on Hermes (Android) that
 * made sorting the 534 character names take ~134 ms instead of ~7 ms with
 * one shared collator. The specification defines `localeCompare` as
 * `new Intl.Collator().compare`, so the order is the same.
 */
export function compareText(a: string, b: string): number {
  return (collator ??= new Intl.Collator()).compare(a, b);
}
let collator: Intl.Collator | undefined;
