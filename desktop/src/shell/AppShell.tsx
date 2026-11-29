import { useEffect, useRef, type ReactNode } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { useUser } from '@/store/user';

import { useDesktopDiscovery } from '../app/discoveryStore';
import { useUi } from '../app/uiStore';
import { navModeFor, showsContextColumn } from '../lib/layout';
import { setWindowTitle } from '../platform/window';
import { useRoute } from '../router/router';
import { formatRoute, registryPathFor } from '../router/routes';
import { ErrorBoundary } from '../ui/ErrorBoundary';

import { CommandPalette } from './CommandPalette';
import { ContextPanel } from './ContextPanel';
import { describeRoute, navKeyFor } from './meta';
import { ShortcutsDialog } from './ShortcutsDialog';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useShortcuts } from './useShortcuts';
import { useWindowClass } from './useWindowClass';

/**
 * The desktop application shell: navigation, page bar, the page itself and,
 * on ultrawide windows, the reader's context column. Layout decisions come
 * from the window class (lib/layout.ts) and are re-evaluated on every resize.
 */
export function AppShell({ children }: { children: (route: ReturnType<typeof useRoute>) => ReactNode }) {
  const route = useRoute();
  const cls = useWindowClass();
  const collapsed = useUi((s) => s.sidebarCollapsed);
  const setDrawer = useUi((s) => s.setDrawer);
  const progress = useUser((s) => s.progress);
  const visitPath = useDesktopDiscovery((s) => s.visitPath);
  useContentVersion();
  const navMode = navModeFor(cls, collapsed);
  const meta = describeRoute(route, progress);
  const key = formatRoute(route);
  const scroller = useRef<HTMLElement>(null);
  useShortcuts(navMode);

  useEffect(() => { void setWindowTitle(route.name === 'home' ? 'SHINOBI' : `${meta.title} — SHINOBI`); }, [meta.title, route.name]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    setDrawer(false);
    const path = registryPathFor(route);
    if (path) visitPath(path);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  // Leaving compact mode closes a drawer that is no longer drawn.
  useEffect(() => { if (navMode !== 'drawer') setDrawer(false); }, [navMode, setDrawer]);

  const context = showsContextColumn(cls);
  return (
    <div className="app" data-nav={navMode} data-wc={cls} data-context={context || undefined}>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); scroller.current?.focus(); }}>Skip to content</a>
      <Sidebar mode={navMode} activeKey={navKeyFor(route)} canCollapse={cls === 'wide' || cls === 'ultra'} />
      <div className="app__main">
        <TopBar crumbs={meta.crumbs} navMode={navMode} />
        <div className="app__body">
          <main className="app__content" id="main" ref={scroller} tabIndex={-1}>
            <ErrorBoundary resetKey={key}>{children(route)}</ErrorBoundary>
          </main>
          {context ? (
            <aside className="app__context" aria-label="Your context">
              <ErrorBoundary resetKey={key}><ContextPanel /></ErrorBoundary>
            </aside>
          ) : null}
        </div>
      </div>
      <CommandPalette />
      <ShortcutsDialog />
    </div>
  );
}
