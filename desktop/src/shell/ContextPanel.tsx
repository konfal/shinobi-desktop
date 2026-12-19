import { getVisibleEntity, totalEntities, type AnyEntity } from '@/database/repository';
import { useContentVersion } from '@/database/contentStore';
import { pointsFor } from '@/features/academy/challenges';
import { rankFor } from '@/features/academy/ranks';
import { describeProgress } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { keyOf } from '../lib/entities';
import { Link } from '../router/router';
import { LinkButton } from '../ui/Button';
import { Chip, Seal } from '../ui/Editorial';
import { EntityRow } from '../ui/EntityCard';
import { Icon } from '../ui/Icon';

/**
 * The reader's own context: spoiler setting, Academy rank and what they
 * opened last. A persistent column on ultrawide windows; the dashboard's
 * side panel elsewhere. All values come from the shared user store.
 */
export function ContextPanel() {
  return (
    <div className="context-panel">
      <SpoilerCard />
      <JourneyCard />
      <RecentList />
    </div>
  );
}

function SpoilerCard() {
  const progress = useUser((s) => s.progress);
  return (
    <section className="panel" aria-labelledby="ctx-spoiler">
      <div className="panel__head">
        <span className="label muted" id="ctx-spoiler">Spoiler protection</span>
        <Icon name={progress.mode === 'full' ? 'eye' : 'lock'} size={16} className="muted" />
      </div>
      <p className="subheading">{describeProgress(progress)}</p>
      <p className="caption secondary">
        {progress.mode === 'full'
          ? 'Everything is visible, including facts whose reveal point is not yet verified.'
          : 'Anything after this point stays hidden everywhere — records, search, images and suggestions.'}
      </p>
      <LinkButton to={{ name: 'settings' }} variant="ghost" iconAfter="arrow">Change</LinkButton>
    </section>
  );
}

function JourneyCard() {
  useContentVersion();
  const discovered = useUser((s) => s.discovered.length);
  const saved = useUser((s) => s.saved.length);
  const mastered = useUser((s) => s.mastered.length);
  const points = pointsFor(discovered, mastered);
  const { rank, next, progress } = rankFor(points);
  const remaining = next ? next.min - points : 0;
  return (
    <section className="panel" aria-labelledby="ctx-journey">
      <div className="panel__head"><span className="label muted" id="ctx-journey">Your shinobi journey</span></div>
      <div className="journey">
        <Seal>{rank.kanji}</Seal>
        <div>
          <span className="caption muted">Archive rank</span>
          <p className="subheading">{rank.title}</p>
        </div>
      </div>
      <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={`Progress to ${next?.title ?? 'the highest rank'}`}>
        <span className="meter__fill" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <p className="caption secondary">{next ? `${remaining} more ${remaining === 1 ? 'point' : 'points'} to ${next.title}` : 'Highest rank reached'}</p>
      <div className="chips">
        <Chip>{`${discovered} / ${totalEntities()} discovered`}</Chip>
        <Chip>{`${saved} saved`}</Chip>
        <Chip>{`${mastered} mastered`}</Chip>
      </div>
      <p className="caption muted">One point per record you open, two per quiz question you master. Rank thresholds are SHINOBI’s, not canon.</p>
    </section>
  );
}

function RecentList() {
  const progress = useUser((s) => s.progress);
  const recent = useUser((s) => s.recent);
  const items = recent.map((r) => getVisibleEntity(r, progress)).filter((e): e is AnyEntity => !!e).slice(0, 6);
  return (
    <section className="panel" aria-labelledby="ctx-recent">
      <div className="panel__head"><span className="label muted" id="ctx-recent">Recently viewed</span></div>
      {items.length ? (
        <div className="row-list">{items.map((e) => <EntityRow key={keyOf(e)} entity={e} />)}</div>
      ) : (
        <p className="caption secondary">Records you open appear here. Start from the <Link to={{ name: 'archives', section: 'characters' }}>Characters</Link> archive.</p>
      )}
    </section>
  );
}
