import { useEffect } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getArchive, refOf } from '@/database/repository';
import type { AnyEntityLike } from '@/features/timeline/engine/types';
import { eraView } from '@/features/timeline/engine/history';
import { masteryLevel } from '@/features/timeline/learning/mastery';
import { useHistory } from '@/features/timeline/store/history';
import { useEntityVisit } from '@/hooks/useEntityVisit';
import { useUser } from '@/store/user';

import { elementStyle } from '../../design/theme';
import { markOf } from '../../lib/entities';
import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Art } from '../../ui/Art';
import { LinkButton } from '../../ui/Button';
import { Chip, EditorialLabel } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { CategoryMark, CertaintyNode, EraCover, eraTint, LevelBadge, Paras, ReadingSection, Withheld } from './kit';
import { RecordActions, SealedRecord, useReadAtEnd } from './shared';
import { SaveToJournal } from '../../ui/SaveToJournal';

const BOUNDARIES = {
  defined: 'Boundaries defined by the story',
  approximate: 'Approximate boundaries',
  editorial: 'An editorial grouping — the story gives no firm boundaries',
} as const;

/** An era: the world in this period, its events in order, its people and places. */
export function TimelineEraScreen({ id }: { id: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const records = useHistory((s) => s.records);
  const seen = useHistory((s) => s.seen);
  const read = useHistory((s) => s.read);
  const v = eraView(id, progress);
  useEntityVisit(v ? { kind: 'era', id } : null);
  useEffect(() => { if (v) seen(id, 'era'); }, [id, !!v]); // eslint-disable-line react-hooks/exhaustive-deps
  useReadAtEnd(() => read(id, 'era'), !!v);

  if (!v) return <SealedRecord exists={getArchive(id)?.kind === 'era'} />;
  const { era } = v;
  const tint = eraTint(era);
  const readCount = v.events.filter((e) => records[e.id]?.readAt).length;

  return (
    <article className="page tl-page" style={elementStyle(era.element)}>
      <EraCover era={era} className="tl-hero" eager>
        <div className="tl-hero__text">
          <EditorialLabel accent={tint}>{`Historical era · ${era.period?.span ?? ''}`}</EditorialLabel>
          <h1 className="record-title">{era.name}</h1>
          {era.nameJp ? <span className="jp-small secondary">{era.nameJp}</span> : null}
        </div>
      </EraCover>

      <div className="tl-intro">
        <p className="subheading secondary">{era.tagline}</p>
        <div className="chips">
          <Chip>{era.period ? BOUNDARIES[era.period.boundaries] : 'Editorial grouping'}</Chip>
          {v.events.length ? <Chip tone={readCount ? 'canon' : undefined}>{`You have read ${readCount} of ${v.events.length}`}</Chip> : null}
        </div>
        {v.parent ? <Link to={{ name: 'timeline-era', id: v.parent.id }} className="caption accent-link">{`Part of ${v.parent.name}`}</Link> : null}
        <RecordActions entity={{ kind: 'era', id }} />
      </div>

      <div className="tl-body">
        <div className="tl-main">
          <ReadingSection index="01" title="The world in this era" kanji="序">
            <Paras items={v.overview} lead />
          </ReadingSection>

          {v.when.length ? (
            <div className="tl-callout">
              <Icon name="clock" size={18} />
              <div>
                <span className="label">When · and how sure we are</span>
                {v.when.map((p, i) => <p key={i} className="small secondary">{p}</p>)}
              </div>
            </div>
          ) : null}

          {v.context.length ? <ReadingSection index="02" title="Before this era" kanji="前"><Paras items={v.context} /></ReadingSection> : null}

          {v.developments.length ? (
            <ReadingSection index="03" title="What changed" kanji="変">
              <ul className="dev-list">{v.developments.map((p, i) => <li key={i} className="body">{p}</li>)}</ul>
            </ReadingSection>
          ) : null}

          <ReadingSection index="04" title="Events of the era" kanji="事" caption="In the order the evidence supports.">
            {v.events.length ? (
              <div className="tl-events">
                {v.events.map((e) => (
                  <Link key={e.id} to={{ name: 'timeline-event', id: e.id }} className="tl-event-row">
                    <span className="tl-event-row__node"><CertaintyNode certainty={e.chronology?.certainty ?? 'uncertain'} major={e.history?.scale === 'major'} /></span>
                    <span className="tl-event-row__text">
                      <CategoryMark category={e.history?.category} tint={tint} />
                      <span className="subheading">{e.name}</span>
                      <span className="small secondary">{e.tagline}</span>
                      {records[e.id] ? <LevelBadge level={masteryLevel(records[e.id])} /> : null}
                    </span>
                    <Icon name="arrow" size={16} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="small secondary">No events of this era are written yet. The era page is complete in itself; events will appear here as the archive grows.</p>
            )}
            <Withheld count={v.hiddenEvents} what="event" />
            <div className="row-actions">
              <LinkButton to={{ name: 'timeline-explore', era: id }} variant="ghost" icon="clock">See it on the timeline</LinkButton>
            </div>
          </ReadingSection>

          {v.significance.length ? (
            <ReadingSection index="07" title="Why it matters" kanji="意">
              {v.significance.map((p, i) => <blockquote key={i} className="tl-quote"><p className="reading-para">{p}</p></blockquote>)}
            </ReadingSection>
          ) : null}

          <Withheld count={v.hiddenPassages} />

          <nav className="adjacent" aria-label="Neighbouring eras">
            {v.prev ? <Link to={{ name: 'timeline-era', id: v.prev.id }} className="adjacent__item"><span className="label muted">Earlier era</span><span className="bodyStrong">{v.prev.name}</span></Link> : <span />}
            {v.next ? <Link to={{ name: 'timeline-era', id: v.next.id }} className="adjacent__item adjacent__item--next"><span className="label muted">Later era</span><span className="bodyStrong">{v.next.name}</span></Link> : <span />}
          </nav>
        </div>

        <aside className="tl-side" aria-label="People and places">
          {v.people.length ? (
            <section className="panel">
              <span className="label muted">Key people · 人</span>
              <p className="caption muted">Those who appear most in this era’s events.</p>
              <div className="people-grid">
                {v.people.map(({ entity, count }) => <PersonTile key={entity.id} entity={entity} note={`${count} event${count === 1 ? '' : 's'}`} />)}
              </div>
            </section>
          ) : null}
          {v.groups.length ? (
            <section className="panel">
              <span className="label muted">Clans, villages and places · 里</span>
              <div className="row-list">{v.groups.map(({ entity }) => <EntityLine key={entity.id} entity={entity} />)}</div>
            </section>
          ) : null}
          {v.explore.length ? (
            <section className="panel">
              <span className="label muted">Explore further · 探</span>
              <div className="row-list">{v.explore.map((x) => <EntityLine key={x.entity.id} entity={x.entity} note={x.reason} />)}</div>
            </section>
          ) : null}
          {v.children.length ? (
            <section className="panel">
              <span className="label muted">Periods within this era</span>
              <div className="row-list">{v.children.map((c) => <Link key={c.id} to={{ name: 'timeline-era', id: c.id }} className="link-line"><span className="bodyStrong">{c.name}</span><Icon name="arrow" size={14} /></Link>)}</div>
            </section>
          ) : null}
          <section className="panel">
            <SaveToJournal entity={{ kind: 'era', id }} />
            <LinkButton to={{ name: 'timeline-connections', focus: { kind: 'era', id } }} variant="ghost" icon="spark">Connections</LinkButton>
            <LinkButton to={{ name: 'timeline' }} variant="quiet" icon="back">Back to the atlas</LinkButton>
          </section>
        </aside>
      </div>
    </article>
  );
}

export function PersonTile({ entity, note }: { entity: AnyEntityLike; note?: string }) {
  const ref = refOf(entity);
  return (
    <Link to={recordRoute(ref)} className="person-tile" title={note ? `${entity.name} · ${note}` : entity.name}>
      <Art entity={ref} placement="thumbnail" element={entity.element} mark={markOf(entity)} className="person-tile__art" />
      <span className="caption">{entity.name}</span>
    </Link>
  );
}

export function EntityLine({ entity, note }: { entity: AnyEntityLike; note?: string }) {
  const ref = refOf(entity);
  return (
    <Link to={recordRoute(ref)} className="entity-line">
      <Art entity={ref} placement="thumbnail" element={entity.element} mark={markOf(entity)} className="entity-line__art" />
      <span className="entity-line__text">
        <span className="bodyStrong">{entity.name}</span>
        {note ? <span className="caption secondary">{note}</span> : null}
      </span>
      <Icon name="arrow" size={14} />
    </Link>
  );
}
