import { describeProgress } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { useUi } from '../app/uiStore';
import type { NavMode } from '../lib/layout';
import { modKey } from '../platform/window';
import { goBack, goForward, Link } from '../router/router';
import { Icon } from '../ui/Icon';
import { IconButton } from '../ui/Button';

import type { Crumb } from './meta';

/** Page bar: history, where you are, search and the spoiler setting — always one glance away. */
export function TopBar({ crumbs, navMode }: { crumbs: Crumb[]; navMode: NavMode }) {
  const setDrawer = useUi((s) => s.setDrawer);
  const setPalette = useUi((s) => s.setPalette);
  const setShortcuts = useUi((s) => s.setShortcuts);
  const progress = useUser((s) => s.progress);

  return (
    <header className="topbar">
      <div className="topbar__lead">
        {navMode === 'drawer' ? <IconButton icon="menu" label="Open navigation" onClick={() => setDrawer(true)} /> : null}
        <IconButton icon="back" label="Back" shortcut="Alt+←" onClick={goBack} />
        <IconButton icon="forward" label="Forward" shortcut="Alt+→" onClick={goForward} />
        <ol className="crumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <li key={`${c.label}-${i}`} className="crumbs__item" aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
              {c.to && i < crumbs.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
            </li>
          ))}
        </ol>
      </div>
      <div className="topbar__tools">
        <button type="button" className="search-trigger" onClick={() => setPalette(true)} aria-label="Search SHINOBI" aria-keyshortcuts="Control+K">
          <Icon name="search" size={16} />
          <span className="search-trigger__text">Search characters, jutsu, places, features…</span>
          <kbd>{modKey()} K</kbd>
        </button>
        <Link to={{ name: 'settings' }} className="spoiler-chip" data-mode={progress.mode} title="Spoiler protection — change how far you are">
          <Icon name={progress.mode === 'full' ? 'eye' : 'lock'} size={15} />
          <span>{describeProgress(progress)}</span>
        </Link>
        <IconButton icon="info" label="Keyboard shortcuts" shortcut="?" onClick={() => setShortcuts(true)} />
      </div>
    </header>
  );
}
