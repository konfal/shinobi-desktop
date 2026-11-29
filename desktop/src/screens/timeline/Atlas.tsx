import { useEffect, useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { describeProgress } from '@/features/spoilers/spoilers';
import { eraSummaries, type EraSummary } from '@/features/timeline/engine/history';
import { dueReviews } from '@/features/timeline/learning/mastery';
import { useHistory } from '@/features/timeline/store/history';
import { useUser } from '@/store/user';

import { useUi } from '../../app/uiStore';
import { elementStyle } from '../../design/theme';
import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { EditorialLabel } from '../../ui/Editorial';
import { Icon, type IconName } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';
import { CategoryMark, EraCover, eraTint, NUMERALS } from './kit';

/** Restores and records a screen's scroll position in the shared history store (mobile keeps it the same way). */
export function useRememberedScroll(key: string, enabled = true) {
  const remember = useHistory((s) => s.remember);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.app__content');
    if (!el || !enabled) return;
    const y = useHistory.getState().scroll[key] ?? 0;
    const raf = requestAnimationFrame(() => el.scrollTo({ top: y }));
    let t: number | undefined;
    const onScroll = () => { window.clearTimeout(t); t = window.setTimeout(() => remember(key, el.scrollTop), 150); };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); el.removeEventListener('scroll', onScroll); };
  }, [key, enabled, remember]);
}

/**
 * The Historical Atlas: the way into the Living Timeline. Each era is a
 * chapter with its own scenery, introduction and progress.
 */
export function TimelineAtlasScreen() {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const records = useHistory((s) => s.records);
  const [now] = useState(Date.now);
  const { eras, hiddenEras } = useMemo(() => eraSummaries(progress), [progress]);
  const due = dueReviews(records, now).length;
  useRememberedScroll('atlas');

  const jump = (id: string) => document.getElementById(`era-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="page timeline-atlas">
      <header className="page-head">
        <EditorialLabel>The Living Timeline · 歴史</EditorialLabel>
        <h1 className="title">The history of the shinobi world</h1>
        <p className="body secondary page-head__lead">
          From the first chakra to the last war, in order — with the causes, the people and the consequences. Dates are given only where the story gives them.
        </p>
        <p className="caption muted guard-line"><Icon name="eye" size={14} />{describeProgress(progress)}</p>
      </header>

      <div className="tl-actions">
        <Action icon="clock" label="Timeline" caption="Every event, in order" to={{ name: 'timeline-explore' }} />
        <Action icon="spark" label="Connections" caption="Who and what links them" to={eras[0] ? { name: 'timeline-connections', focus: { kind: 'era', id: eras[0].era.id } } : undefined} />
        <Action icon="academy" label="Learn" caption={due ? `${due} review${due === 1 ? '' : 's'} due` : 'Lessons and reviews'} to={{ name: 'timeline-learn' }} badge={due} />
        <Action icon="search" label="Search" caption="Events, people, places" onClick={() => useUi.getState().setPalette(true)} />
      </div>

      {eras.length > 1 ? (
        <nav className="tl-rail" aria-label="Jump to a period">
          <span className="label muted">Jump to a period</span>
          <div className="tl-rail__chips">
            {eras.map((e) => (
              <button key={e.era.id} type="button" className="tl-rail__chip" onClick={() => jump(e.era.id)}>
                <span className="jp-small">{e.era.period?.kanji}</span>
                <span className="small secondary">{e.era.name.replace(/^The /, '')}</span>
              </button>
            ))}
          </div>
        </nav>
      ) : null}

      {eras.length ? (
        <div className="era-chapters">
          {eras.map((s, i) => <EraChapter key={s.era.id} summary={s} index={i} read={s.events.filter((e) => records[e.id]?.readAt).length} />)}
        </div>
      ) : (
        <EmptyState kanji="封" title="The archive is sealed for now">No historical period is revealed at your spoiler setting yet.</EmptyState>
      )}

      {hiddenEras ? (
        <div className="sealed-row">
          <span className="sealed-row__mark"><Icon name="lock" size={18} /></span>
          <span>
            <span className="subheading">{`${hiddenEras} more ${hiddenEras === 1 ? 'era' : 'eras'} sealed`}</span>
            <span className="small secondary">They open as you read further. Their names and places in history stay hidden until then.</span>
          </span>
        </div>
      ) : null}
    </div>
  );
}

function Action({ icon, label, caption, to, onClick, badge = 0 }: { icon: IconName; label: string; caption: string; to?: Route; onClick?: () => void; badge?: number }) {
  const body = (
    <>
      <span className="tl-action__top"><Icon name={icon} size={18} />{badge ? <span className="count-badge">{badge}</span> : null}</span>
      <span className="bodyStrong">{label}</span>
      <span className="caption secondary">{caption}</span>
    </>
  );
  if (to) return <Link to={to} className="tl-action">{body}</Link>;
  return <button type="button" className="tl-action" onClick={onClick} disabled={!onClick}>{body}</button>;
}

function EraChapter({ summary, index, read }: { summary: EraSummary; index: number; read: number }) {
  const { era, events, hidden, categories, intro } = summary;
  const tint = eraTint(era);
  return (
    <article className="era-chapter" id={`era-${era.id}`} style={elementStyle(era.element)}>
      <Link to={{ name: 'timeline-era', id: era.id }} className="era-chapter__cover" aria-label={`${era.name}. ${era.period?.span ?? ''}. ${events.length} events.`}>
        <EraCover era={era} eager={index < 2}>
          <span className="era-cover__text">
            <span className="label" style={{ color: tint }}>{`Era ${NUMERALS[index] ?? index + 1} · ${era.period?.span ?? ''}`}</span>
            <span className="heading era-cover__title">{era.name}</span>
          </span>
        </EraCover>
      </Link>
      <div className="era-chapter__body">
        {intro ? <p className="body secondary clamp-3">{intro}</p> : null}
        <div className="era-chapter__meta">
          <span className="caption secondary">
            {events.length ? `${events.length} event${events.length === 1 ? '' : 's'}` : 'Events not yet written'}
            {hidden ? ` · ${hidden} beyond your progress` : ''}
            {read ? ` · ${read} read` : ''}
          </span>
          <span className="era-chapter__cats">{categories.slice(0, 4).map((c) => <CategoryMark key={c} category={c} compact tint={tint} />)}</span>
        </div>
        {events.length ? (
          <div className="era-chapter__pins">
            {events.slice(0, 3).map((e) => (
              <Link key={e.id} to={{ name: 'timeline-event', id: e.id }} className="pin-row">
                <span className="pin-row__dot" aria-hidden="true" />
                <span className="small">{e.name}</span>
                <Icon name="arrow" size={14} />
              </Link>
            ))}
            {events.length > 3 ? <Link to={{ name: 'timeline-era', id: era.id }} className="pin-row pin-row--more caption">{`All ${events.length} events in this era`}</Link> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
