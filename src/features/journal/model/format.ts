/** Human dates for lists: "just now", "12 min ago", "yesterday", "3 Nov", "3 Nov 2025". */
export function formatWhen(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return '';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return '';
  const s = Math.round((now - t) / 1000);
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  const d = new Date(t);
  const today = new Date(now);
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return `${Math.round(s / 3600)} h ago`;
  const y = new Date(now - 86_400_000);
  if (d.toDateString() === y.toDateString()) return 'yesterday';
  const month = d.toLocaleString('en-GB', { month: 'short' });
  return d.getFullYear() === today.getFullYear() ? `${d.getDate()} ${month}` : `${d.getDate()} ${month} ${d.getFullYear()}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A time-of-day greeting for the Journal home. */
export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return 'Late watch';
  if (h < 12) return 'Morning watch';
  if (h < 18) return 'Afternoon watch';
  return 'Evening watch';
}

/** Safe file name for exports. */
export function fileSlug(title: string, fallback = 'shinobi-journal'): string {
  const s = title.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  return s || fallback;
}
