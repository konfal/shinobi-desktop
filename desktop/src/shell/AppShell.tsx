import { useEffect, useRef, type ReactNode } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { useBoruto } from '@/boruto/store';
import { useUser } from '@/store/user';
import { useUniverse } from '@/universe/store';

import { useDesktopDiscovery } from '../app/discoveryStore';
import { BorutoContextPanel } from '../boruto/screens/BorutoContext';
import { BorutoSky } from '../boruto/ui/Celestial';
import { shellUniverse, useUniverseFollowsRoute } from '../boruto/universe';
import { useUi } from '../app/uiStore';
import { navModeFor, showsContextColumn } from '../lib/layout';
import { setWindowTitle } from '../platform/window';
import { useRoute } from '../router/router';
import { formatRoute, registryPathFor } from '../router/routes';
import { ErrorBoundary } from '../ui/ErrorBoundary';

import { CommandPalette } from './CommandPalette';
import { ContextPanel } from './ContextPanel';
import { useVisible } from '@/features/soundtracks/player';
import { keptScroll, useDockShown } from '../soundtracks/desk';
import { DeskNote } from '../soundtracks/DeskNote';
import { Tips } from '../ui/Tips';
import { Dock } from '../soundtracks/Dock';
import { ListeningPanel } from '../soundtracks/ListeningPanel';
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
  const spoilers = useBoruto((s) => s.spoilers);
  const visitPath = useDesktopDiscovery((s) => s.visitPath);
  useContentVersion();
  const navMode = navModeFor(cls, collapsed);
  const described = describeRoute(route, progress, spoilers);
  // One shell, two universes: Boruto re-points the shell's colours at its own tokens (boruto/theme.ts).
  // A shared screen (account, Settings) stays in the universe the reader is in: opening it never switches world.
  const session = useUniverse((s) => s.session);
  const universe = shellUniverse(route, session);
  const meta = route.name === 'news' && universe === 'boruto' ? { ...described, title:'Boruto Press' } : described;
  useUniverseFollowsRoute(route);
  const key = formatRoute(route);
  const scroller = useRef<HTMLElement>(null);
  useShortcuts(navMode);
  const dock = useDockShown();
  useVisible(); // an album's name in the page bar arrives with the catalogue

  useEffect(() => { void setWindowTitle(route.name === 'home' ? 'SHINOBI' : `${meta.title} — SHINOBI`); }, [meta.title, route.name]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: keptScroll(key) });
    setDrawer(false);
    const path = registryPathFor(route);
    if (path) visitPath(path);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  // Leaving compact mode closes a drawer that is no longer drawn.
  useEffect(() => { if (navMode !== 'drawer') setDrawer(false); }, [navMode, setDrawer]);

  // In Boruto the reader's context (spoilers, saved, recent) lives in My Boruto; the column stays only on Home,
  // so archives, the network and the atlas get the whole width of an ultrawide window.
  // Battle Intelligence is a reading surface: its pages take the whole width (spoiler setting stays in the top bar).
  const focused = route.name === 'news' || route.name === 'battles' || route.name === 'battle';
  const context = showsContextColumn(cls) && !focused && (universe !== 'boruto' || (route.name === 'boruto' && route.page.screen === 'home'));
  return (
    <div className="app" data-nav={navMode} data-wc={cls} data-context={context || undefined} data-universe={universe} data-dock={dock || undefined}>
      {universe === 'boruto' ? <BorutoSky /> : null}
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); scroller.current?.focus(); }}>Skip to content</a>
      <Sidebar mode={navMode} activeKey={navKeyFor(route)} canCollapse={cls === 'wide' || cls === 'ultra'} universe={universe} />
      <div className="app__main">
        <TopBar crumbs={meta.crumbs} navMode={navMode} universe={universe} />
        <div className="app__body">
          <main className="app__content" id="main" ref={scroller} tabIndex={-1}>
            <ErrorBoundary resetKey={key}>{children(route)}</ErrorBoundary>
          </main>
          {context ? (
            <aside className="app__context" aria-label="Your context">
              <ErrorBoundary resetKey={key}>{universe === 'boruto' ? <BorutoContextPanel /> : <ContextPanel />}</ErrorBoundary>
            </aside>
          ) : null}
          {dock ? <ListeningPanel /> : null}
        </div>
        {dock ? <Dock /> : null}
      </div>
      <DeskNote />
      <Tips />
      <CommandPalette />
      <ShortcutsDialog />
    </div>
  );
}
