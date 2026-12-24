import { isTauri } from '@tauri-apps/api/core';

/**
 * Native window integration. Everything degrades to plain browser behaviour
 * when the front end runs outside Tauri (`npm run dev` in a browser), so the
 * UI can be developed and tested without the shell.
 */
export const inTauri = (): boolean => {
  try { return isTauri(); } catch { return false; }
};

/** Keeps the OS window title (taskbar, Alt+Tab) in step with the page. */
export async function setWindowTitle(title: string): Promise<void> {
  document.title = title;
  if (!inTauri()) return;
  try {
    const { getCurrentWindow } = await import('@tauri-apps/api/window');
    await getCurrentWindow().setTitle(title);
  } catch (e) {
    console.warn('[window] could not set the title', e);
  }
}

/** "Ctrl" on Windows/Linux, "⌘" on macOS — for shortcut hints. */
export const modKey = (): string => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl');

/** What hides and brings back the player here. Browsers keep Ctrl+Shift+M for themselves. */
export const playerKeys = (): string[] => (inTauri() ? [modKey(), 'Shift', 'M'] : ['Alt', 'M']);
