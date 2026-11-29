import type { StateStorage } from 'zustand/middleware';

/** Web preview persistence. Storage may be unavailable (private mode). */
export const persistStorage: StateStorage = {
  getItem: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
  setItem: (key, value) => { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
  removeItem: (key) => { try { localStorage.removeItem(key); } catch { /* ignore */ } },
};

/** Web preview: browser storage (a failed write in private mode is not reported). */
export const persistence: 'device' | 'memory' = 'device';
