import { openEntry } from '@/boruto/content/repository';
import type { BorutoEntry } from '@/boruto/content/schema';
import { describeBorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';
import { useUser } from '@/store/user';
import { borutoAccess } from '@/universe/access';

import { Link } from '../../router/router';
import { Icon } from '../../ui/Icon';
import { EntryRow } from '../ui/Cards';

/**
 * The reader's Boruto context on ultrawide windows (the Naruto shell's
 * context column, in this universe): Boruto spoiler setting, saved entries
 * and what they opened last. Values come from the Boruto store; nothing
 * beyond the reader's settings is listed, and nothing while Boruto is closed.
 */
export function BorutoContextPanel() {
  const spoilers = useBoruto((s) => s.spoilers);
  const history = useBoruto((s) => s.history);
  const saved = useBoruto((s) => s.saved);
  const open = borutoAccess(useUser((s) => s.progress)).open;
  const visible = (ids: readonly string[]) => ids.map((id) => openEntry(id, spoilers)).filter((e): e is BorutoEntry => !!e);
  const recent = open ? visible(history.map((v) => v.id)).slice(0, 6) : [];
  const keep = open ? visible(saved).slice(0, 4) : [];
  return (
    <div className="context-panel b-context">
      <section className="panel" aria-labelledby="b-ctx-spoiler">
        <div className="panel__head">
          <span className="label muted" id="b-ctx-spoiler">Boruto spoiler protection</span>
          <Icon name={spoilers.protection ? 'lock' : 'eye'} size={16} className="muted" />
        </div>
        <p className="subheading">{describeBorutoProgress(spoilers)}</p>
        <Link to={{ name: 'boruto', page: { screen: 'spoilers' } }} className="btn btn--ghost"><span>Change</span><Icon name="arrow" size={16} /></Link>
      </section>
      {keep.length ? (
        <section className="panel" aria-labelledby="b-ctx-saved">
          <div className="panel__head"><span className="label muted" id="b-ctx-saved">Saved</span></div>
          <div className="b-rows b-rows--tight">{keep.map((e) => <EntryRow key={e.id} entry={e} />)}</div>
        </section>
      ) : null}
      <section className="panel" aria-labelledby="b-ctx-recent">
        <div className="panel__head"><span className="label muted" id="b-ctx-recent">Recently opened</span></div>
        {recent.length ? (
          <div className="b-rows b-rows--tight">{recent.map((e) => <EntryRow key={e.id} entry={e} />)}</div>
        ) : (
          <p className="caption secondary">Entries you open appear here. Start from <Link to={{ name: 'boruto', page: { screen: 'explore' } }}>Explore</Link>.</p>
        )}
      </section>
    </div>
  );
}
