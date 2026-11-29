import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { EMPTY_DISCOVERY, recordPath, type DiscoveryData } from '@/features/directory/discovery';
import { persistStorage } from '@/services/storage/persist';

/**
 * Which SHINOBI experiences the reader has opened on this computer. The
 * rules are the shared, tested ones (features/directory/discovery.ts); only
 * the wiring is here, because the mobile store module also hooks into Expo
 * Router's pathname, which does not exist on the desktop.
 */
interface DiscoveryState extends DiscoveryData {
  visitPath: (path: string) => void;
}

export const useDesktopDiscovery = create<DiscoveryState>()(
  persist(
    (set) => ({
      ...EMPTY_DISCOVERY,
      visitPath: (path) => set((s) => {
        const next = recordPath(s, path);
        return next === s ? s : { recent: next.recent, opened: next.opened, introDone: next.introDone, directorySeen: next.directorySeen };
      }),
    }),
    {
      name: 'shinobi-desktop-discovery',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ recent, opened, introDone, directorySeen }) => ({ recent, opened, introDone, directorySeen }),
    },
  ),
);
