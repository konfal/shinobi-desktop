import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

/**
 * Desktop-only interface state. Kept apart from the shared stores
 * (`shinobi-user`, `shinobi-discovery`) so nothing the mobile app reads
 * changes shape. Only the sidebar preference is persisted.
 */
interface UiState {
  sidebarCollapsed: boolean;
  drawerOpen: boolean;
  paletteOpen: boolean;
  shortcutsOpen: boolean;
  toggleSidebar: () => void;
  setDrawer: (open: boolean) => void;
  setPalette: (open: boolean) => void;
  setShortcuts: (open: boolean) => void;
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      drawerOpen: false,
      paletteOpen: false,
      shortcutsOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setDrawer: (drawerOpen) => set({ drawerOpen }),
      setPalette: (paletteOpen) => set({ paletteOpen, ...(paletteOpen ? { drawerOpen: false, shortcutsOpen: false } : null) }),
      setShortcuts: (shortcutsOpen) => set({ shortcutsOpen, ...(shortcutsOpen ? { paletteOpen: false } : null) }),
    }),
    {
      name: 'shinobi-desktop-ui',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ sidebarCollapsed }) => ({ sidebarCollapsed }),
    },
  ),
);
