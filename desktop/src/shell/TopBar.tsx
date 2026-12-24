import { describeProgress } from '@/features/spoilers/spoilers';
import { describeBorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';
import { useUser } from '@/store/user';

import { useUi } from '../app/uiStore';
import type { NavMode } from '../lib/layout';
import { modKey } from '../platform/window';
import { goBack, goForward, Link, navigate } from '../router/router';
import { Icon } from '../ui/Icon';
import { IconButton } from '../ui/Button';

import { MusicButton } from '../soundtracks/MusicButton';

import type { Crumb } from './meta';

/** Page bar: history, where you are, search and the spoiler setting — always one glance away. */
export function TopBar({ crumbs, navMode, universe }: { crumbs: Crumb[]; navMode: NavMode; universe: 'naruto' | 'boruto' }) {
  const setDrawer = useUi((s) => s.setDrawer);
  const setPalette = useUi((s) => s.setPalette);
  const setShortcuts = useUi((s) => s.setShortcuts);
  const progress = useUser((s) => s.progress);
  const spoilers = useBoruto((s) => s.spoilers);
  const boruto = universe === 'boruto';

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
        <button type="button" className="search-trigger" aria-keyshortcuts="Control+K"
          onClick={() => (boruto ? navigate({ name: 'boruto', page: { screen: 'search' } }) : setPalette(true))}
          aria-label={boruto ? 'Search the Boruto universe' : 'Search SHINOBI'}>
          <Icon name="search" size={16} />
          <span className="search-trigger__text">{boruto ? 'Search characters, abilities, places, chapters…' : 'Search characters, jutsu, places, features…'}</span>
          <kbd>{modKey()} K</kbd>
        </button>
        {boruto ? (
          <Link to={{ name: 'boruto', page: { screen: 'spoilers' } }} className="spoiler-chip" data-mode={spoilers.protection ? 'protected' : 'full'} title="Boruto spoiler protection — change how far you are">
            <Icon name={spoilers.protection ? 'lock' : 'eye'} size={15} />
            <span>{describeBorutoProgress(spoilers)}</span>
          </Link>
        ) : (
          <Link to={{ name: 'settings' }} className="spoiler-chip" data-mode={progress.mode} title="Spoiler protection — change how far you are">
            <Icon name={progress.mode === 'full' ? 'eye' : 'lock'} size={15} />
            <span>{describeProgress(progress)}</span>
          </Link>
        )}
        <MusicButton />
        <IconButton icon="info" label="Keyboard shortcuts" shortcut="?" onClick={() => setShortcuts(true)} />
      </div>
    </header>
  );
}
