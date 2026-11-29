import { inTauri } from './window';

/**
 * Opens a web source (a citation's page, for example) in the system
 * browser. Only http(s) URLs are opened; inside Tauri this goes through the
 * opener plugin, whose capability allows nothing else.
 */
export async function openExternal(url: string): Promise<void> {
  if (!/^https?:\/\//i.test(url)) return;
  if (inTauri()) {
    try {
      const { openUrl } = await import('@tauri-apps/plugin-opener');
      await openUrl(url);
      return;
    } catch (e) {
      console.warn('[external] could not open', url, e);
      return;
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
