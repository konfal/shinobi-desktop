/**
 * Release notes for the update prompt: the Markdown body of latest.json made
 * into a short plain summary. Same rules as scripts/updater-release.ts uses
 * when it writes the manifest (kept separate so the app does not import a
 * Node script).
 */
export function summarizeNotes(markdown: string | null | undefined, max = 600): string | null {
  if (!markdown) return null;
  const text = markdown
    .replace(/\r/g, '')
    .split('\n')
    .filter((l) => !/^\s*#/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, '• ').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
