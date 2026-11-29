import { useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { eraSummaries } from '@/features/timeline/engine/history';
import { LEVELS, dueReviews, masteryLevel } from '@/features/timeline/learning/mastery';
import { achievements, recommend } from '@/features/timeline/learning/recommend';
import { useHistory } from '@/features/timeline/store/history';
import { useUser } from '@/store/user';

import { markOf } from '../../lib/entities';
import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Art } from '../../ui/Art';
import { EditorialLabel, SectionHeader } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { LevelBadge } from './kit';

const KIND_LABEL = { review: 'Review', lesson: 'Lesson', deepen: 'Deepen', era: 'Era', next: 'Next', start: 'Start here' } as const;

/**
 * Your history: what you have explored, what you understand, what to
 * revisit, and what to study next — all derived from what you actually did.
 */
export function TimelineLearnScreen() {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const records = useHistory((s) => s.records);
  const [now] = useState(Date.now);
  const recs = useMemo(() => recommend(records, progress, now), [records, progress, now]);
  const due = dueReviews(records, now);
  const eras = useMemo(() => eraSummaries(progress).eras, [progress]);
  const badges = useMemo(() => achievements(records, progress), [records, progress]);
  const read = Object.values(records).filter((r) => r.kind === 'event' && r.readAt).length;
  const lessons = Object.values(records).reduce((n, r) => n + r.sessions.length, 0);

  return (
    <div className="page tl-learn">
      <header className="page-head">
        <EditorialLabel>Your history · 学</EditorialLabel>
        <h1 className="title">What you know, and what to study next</h1>
        <p className="body secondary page-head__lead">Understanding is measured by lessons and reviews, not by pages opened. Reviews come back just before you are likely to forget.</p>
        <div className="stat-row">
          <div className="stat"><span className="heading">{read}</span><span className="caption secondary">events read</span></div>
          <div className="stat"><span className="heading">{lessons}</span><span className="caption secondary">lessons &amp; reviews</span></div>
          <div className="stat" data-hot={due.length || undefined}><span className="heading">{due.length}</span><span className="caption secondary">reviews due</span></div>
        </div>
      </header>

      <div className="tl-learn__grid">
        <section>
          <SectionHeader index="01" kanji="薦" title={due.length ? 'Due for review' : 'Suggested for you'} caption="Each suggestion says why it is here." />
          <div className="row-list">
            {recs.map((r) => (
              <Link key={`${r.kind}:${r.ref.id}`} className="rec-row"
                to={r.kind === 'review' || r.kind === 'lesson' ? { name: 'timeline-lesson', id: r.ref.id } : recordRoute(r.ref)}>
                <Art entity={r.ref} placement="thumbnail" element={r.entity.element} mark={markOf(r.entity)} className="entity-line__art" />
                <span className="entity-line__text">
                  <span className="label" data-review={r.kind === 'review' || undefined}>{KIND_LABEL[r.kind]}</span>
                  <span className="bodyStrong">{r.entity.name}</span>
                  <span className="caption secondary">{r.reason}</span>
                </span>
                <Icon name="arrow" size={14} />
              </Link>
            ))}
            {!recs.length ? <p className="small secondary">Nothing to suggest at your spoiler setting yet.</p> : null}
          </div>
        </section>

        <section>
          <SectionHeader index="02" kanji="習" title="Mastery by era" caption="One mark per event you can see. Click an era to open it." />
          <div className="row-list">
            {eras.map(({ era, events }) => (
              <Link key={era.id} to={{ name: 'timeline-era', id: era.id }} className="mastery-era" aria-label={`${era.name}: ${events.filter((e) => records[e.id]).length} of ${events.length} explored`}>
                <span className="mastery-era__head">
                  <span className="jp-small seal-text">{era.period?.kanji}</span>
                  <span className="bodyStrong">{era.name}</span>
                  <LevelBadge level={masteryLevel(records[era.id])} compact />
                </span>
                <span className="mastery-marks">
                  {events.map((e) => {
                    const l = masteryLevel(records[e.id]);
                    return <i key={e.id} data-level={l} title={`${e.name}: ${LEVELS.find((x) => x.key === l)!.label}`} />;
                  })}
                  {!events.length ? <span className="caption muted">No events yet</span> : null}
                </span>
              </Link>
            ))}
          </div>
          <div className="mastery-legend">
            {LEVELS.map((l) => (
              <span key={l.key} className="mastery-legend__item">
                <span className="mastery-marks"><i data-level={l.key} /></span>
                <span><span className="caption">{l.label}</span><span className="caption muted">{l.meaning}</span></span>
              </span>
            ))}
          </div>
        </section>

        <section>
          <SectionHeader index="03" kanji="記" title="Milestones" caption="Earned by learning, not by clicking." />
          <div className="milestones">
            {badges.map((b) => (
              <div key={b.key} className="milestone" data-earned={b.earned || undefined} aria-label={`${b.label}${b.earned ? ', earned' : ', not yet'}. ${b.detail}`}>
                <span className="milestone__mark">{b.earned ? '印' : '・'}</span>
                <span><span className="bodyStrong">{b.label}</span><span className="caption secondary">{b.detail}</span></span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
