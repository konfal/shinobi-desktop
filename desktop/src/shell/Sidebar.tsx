import { useEffect, type MouseEvent } from 'react';

import { useContentStore } from '@/database/contentStore';
import { useAccount } from '@/features/account/auth';
import { ensureAccountProfile, useAccountProfile } from '@/features/account/runtime';
import { useSync } from '@/features/account/syncRuntime';
import { syncCaption } from '@/features/account/ui/syncModel';
import { describeProgress } from '@/features/spoilers/spoilers';
import { useUpdates } from '@/features/updates/store';
import { describeBorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';
import { useUser } from '@/store/user';

import { useUi } from '../app/uiStore';
import { BORUTO_ARCHIVE_NAV, BORUTO_PRIMARY, BORUTO_STORY_NAV } from '../boruto/meta';
import { UniverseSwitch } from '../boruto/screens/UniverseSwitch';
import type { NavMode } from '../lib/layout';
import { settingsCaption } from '../lib/updateView';
import { modKey } from '../platform/window';
import { Link, navigate } from '../router/router';
import { Icon } from '../ui/Icon';

import { AccountAvatar } from '../screens/account/kit';

import { ACCOUNT_NAV, ARCHIVE_NAV, EXPERIENCE_NAV, PRIMARY_NAV, SETTINGS_NAV, type NavItem } from './nav';
import { isCurrentRoute, scrollPageToTop } from './scrollToTop';

interface SidebarProps {
  mode: NavMode;
  activeKey: string;
  /** The window is wide enough for the reader to choose sidebar or rail. */
  canCollapse: boolean;
  /** The universe on screen: its own destinations, brand and spoiler status. */
  universe: 'naruto' | 'boruto';
}

/**
 * Primary navigation. One component, three presentations: a full sidebar,
 * an icon rail (labels become tooltips), and a drawer for compact windows.
 */
export function Sidebar({ mode, activeKey, canCollapse, universe }: SidebarProps) {
  const drawerOpen = useUi((s) => s.drawerOpen);
  const setDrawer = useUi((s) => s.setDrawer);
  const setPalette = useUi((s) => s.setPalette);
  const toggleSidebar = useUi((s) => s.toggleSidebar);
  const collapsed = useUi((s) => s.sidebarCollapsed);
  const progress = useUser((s) => s.progress);
  const spoilers = useBoruto((s) => s.spoilers);
  const boruto = universe === 'boruto';
  const source = useContentStore((s) => s.source);
  const rail = mode === 'rail';
  const close = () => { if (mode === 'drawer') setDrawer(false); };
  // Choosing the page you are already on brings it back to the top (it used to do nothing).
  const select = (n: NavItem) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && isCurrentRoute(n.to)) {
      e.preventDefault();
      scrollPageToTop();
    }
    close();
  };

  if (mode === 'drawer' && !drawerOpen) return null;

  const item = (n: NavItem) => (
    <Link key={n.key} to={n.to} className="nav-item" aria-current={activeKey === n.key ? 'page' : undefined}
      title={rail ? n.label : undefined} onClick={select(n)}>
      <span className="nav-item__glyph" aria-hidden="true">
        {n.icon ? <Icon name={n.icon} size={19} /> : <span className="nav-item__kanji" data-long={(n.kanji?.length ?? 0) > 1 || undefined}>{n.kanji}</span>}
      </span>
      <span className="nav-item__label">{n.label}</span>
      {!rail && n.digit ? <kbd className="nav-item__kbd">{modKey()} {n.digit}</kbd> : null}
    </Link>
  );

  const panel = (
    <nav className="sidebar" data-mode={mode} aria-label="Primary">
      <div className="sidebar__brand">
        <span className="seal" data-size="sm" aria-hidden="true">{boruto ? '渦' : '忍'}</span>
        <span className="sidebar__wordmark">SHINOBI{boruto ? <span className="sidebar__world">Boruto</span> : null}</span>
        {mode === 'drawer' ? (
          <button type="button" className="icon-btn sidebar__close" aria-label="Close navigation" onClick={() => setDrawer(false)}>
            <Icon name="close" size={18} />
          </button>
        ) : null}
      </div>

      <UniverseSwitch universe={universe} rail={rail} onSwitch={close} />

      <button type="button" className="nav-item nav-item--search" title={rail ? `Search (${modKey()}+K)` : undefined}
        onClick={() => { if (boruto) { close(); navigate({ name: 'boruto', page: { screen: 'search' } }); } else setPalette(true); }}>
        <span className="nav-item__glyph" aria-hidden="true"><Icon name="search" size={19} /></span>
        <span className="nav-item__label">Search</span>
        {!rail ? <kbd className="nav-item__kbd">{modKey()} K</kbd> : null}
      </button>

      {boruto ? (
        <>
          <div className="sidebar__group">{BORUTO_PRIMARY.map(item)}</div>
          <div className="sidebar__group">
            <span className="sidebar__heading label">Archives</span>
            {BORUTO_ARCHIVE_NAV.map(item)}
          </div>
          <div className="sidebar__group">
            <span className="sidebar__heading label">Story &amp; world</span>
            {BORUTO_STORY_NAV.map(item)}
          </div>
        </>
      ) : (
        <>
          <div className="sidebar__group">{PRIMARY_NAV.map(item)}</div>

          <div className="sidebar__group">
            <span className="sidebar__heading label">Archives</span>
            {ARCHIVE_NAV.map(item)}
          </div>

          <div className="sidebar__group">
            <span className="sidebar__heading label">Experiences</span>
            {EXPERIENCE_NAV.map(item)}
          </div>
        </>
      )}

      <div className="sidebar__foot">
        <AccountEntry active={activeKey === ACCOUNT_NAV.key} rail={rail} onClick={select(ACCOUNT_NAV)} />
        {boruto ? (
          <Link to={{ name: 'boruto', page: { screen: 'spoilers' } }} className="nav-item nav-item--status" aria-current={activeKey === 'b:spoilers' ? 'page' : undefined}
            title={rail ? `Boruto spoiler protection: ${describeBorutoProgress(spoilers)}` : undefined} onClick={close}>
            <span className="nav-item__glyph" aria-hidden="true"><Icon name={spoilers.protection ? 'lock' : 'eye'} size={19} /></span>
            <span className="nav-item__label nav-item__label--stack">
              <span>Boruto spoilers</span>
              <span className="nav-item__sub">{describeBorutoProgress(spoilers)}</span>
            </span>
          </Link>
        ) : (
          <Link to={SETTINGS_NAV.to} className="nav-item nav-item--status"
            title={rail ? `Spoiler protection: ${describeProgress(progress)}` : undefined} onClick={close}>
            <span className="nav-item__glyph" aria-hidden="true"><Icon name={progress.mode === 'full' ? 'eye' : 'lock'} size={19} /></span>
            <span className="nav-item__label nav-item__label--stack">
              <span>Spoiler protection</span>
              <span className="nav-item__sub">{describeProgress(progress)}</span>
            </span>
          </Link>
        )}
        <SettingsEntry active={activeKey === SETTINGS_NAV.key} rail={rail} onClick={select(SETTINGS_NAV)} />
        {mode !== 'drawer' ? (
          <div className="sidebar__meta">
            {!rail ? <span className="caption muted">{source === 'bundled' ? 'Bundled archive' : source === 'cache' ? 'Archive · saved update' : 'Archive · latest update'}</span> : null}
            {canCollapse ? (
              <button type="button" className="icon-btn" onClick={toggleSidebar} aria-expanded={!collapsed}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={`${collapsed ? 'Expand' : 'Collapse'} sidebar (${modKey()}+B)`}>
                <Icon name="panel" size={17} />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </nav>
  );

  if (mode !== 'drawer') return panel;
  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label="Navigation">
      <div className="drawer__scrim" onClick={() => setDrawer(false)} />
      {panel}
    </div>
  );
}

/**
 * The way to the account (mobile: the Profile tab's avatar). Shows who is
 * signed in and the state of sync in a few words; a guest sees "Sign in
 * (optional)". Never a badge or a prompt: an account is only ever opened on purpose.
 */
function AccountEntry({ active, rail, onClick }: { active: boolean; rail: boolean; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const phase = useAccount((s) => s.phase);
  const session = useAccount((s) => s.session);
  const verified = useAccount((s) => s.isActive());
  const username = useAccountProfile((s) => s.profile?.username ?? null);
  const sync = useSync();
  useEffect(() => { if (verified) ensureAccountProfile(); }, [verified, session?.userId]);

  const name = phase === 'signedIn' && session ? username ?? session.email ?? 'Your account' : ACCOUNT_NAV.label;
  const sub = phase === 'unavailable' ? 'Not in this build'
    : phase !== 'signedIn' || !session ? 'Sign in (optional)'
      : !session.emailConfirmed ? 'Confirm your email'
        : sync.available ? syncCaption(sync) : 'Signed in';
  return (
    <Link to={ACCOUNT_NAV.to} className="nav-item nav-item--status nav-item--account" aria-current={active ? 'page' : undefined}
      title={rail ? `${name} — ${sub}` : undefined} onClick={onClick}>
      <span className="nav-item__glyph" aria-hidden="true"><AccountAvatar size={24} /></span>
      <span className="nav-item__label nav-item__label--stack">
        <span>{name}</span>
        <span className="nav-item__sub">{sub}</span>
      </span>
    </Link>
  );
}

/** The way to Settings (spoiler protection, app updates, this computer). Names a waiting update, so it is findable from anywhere. */
function SettingsEntry({ active, rail, onClick }: { active: boolean; rail: boolean; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const caption = settingsCaption(useUpdates());
  return (
    <Link to={SETTINGS_NAV.to} className={`nav-item nav-item--status${caption.attention ? ' nav-item--attention' : ''}`} aria-current={active ? 'page' : undefined}
      title={rail ? `${SETTINGS_NAV.label} — ${caption.text}` : undefined} onClick={onClick}>
      <span className="nav-item__glyph" aria-hidden="true"><Icon name="settings" size={19} /></span>
      <span className="nav-item__label nav-item__label--stack">
        <span>{SETTINGS_NAV.label}</span>
        <span className="nav-item__sub">{caption.text}</span>
      </span>
    </Link>
  );
}
