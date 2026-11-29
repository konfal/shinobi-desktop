import { useEffect, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getArchive } from '@/database/repository';
import type { Citation } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { eventPerspectives, type PerspectiveView } from '@/features/chronicle/engine';
import { useChronicle } from '@/features/chronicle/store';
import { eventView, ROLE } from '@/features/timeline/engine/history';
import { useUser } from '@/store/user';

import { elementStyle } from '../../design/theme';
import { Link } from '../../router/router';
import { Art } from '../../ui/Art';
import { LinkButton } from '../../ui/Button';
import { EditorialLabel, SectionHeader } from '../../ui/Editorial';
import { EmptyState } from '../../ui/States';
import { CategoryMark, DatingChip } from '../timeline/kit';
import { RecordActions } from '../timeline/shared';
import { ClaimList, StatusTag } from './kit';
import { SaveToJournal } from '../../ui/SaveToJournal';

const PHASES = [
  { key: 'before', title: 'Before', note: 'What they knew and had lived through' },
  { key: 'during', title: 'During', note: 'What they did, saw and believed' },
  { key: 'after', title: 'After', note: 'What followed, and what they learned later' },
] as const;

export function ChronicleSealed({ exists }: { exists: boolean }) {
  return (
    <div className="page">
      <EmptyState kanji={exists ? '護' : '迷'} title={exists ? 'Sealed at your spoiler setting' : 'This Chronicle isn’t in the archive'}
        action={<LinkButton to={{ name: 'chronicle' }} variant="ghost" icon="back">Chronicle</LinkButton>}>
        {exists ? 'It opens once you have read far enough.' : 'It may have been renamed or removed.'}
      </EmptyState>
    </div>
  );
}

/**
 * One event through several eyes: the shared account, then whose
 * experience to follow — before, during and after, with what they knew.
 * Desktop: the people are a list beside the perspective.
 */
export function ChronicleEventScreen({ id, as }: { id: string; as?: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const setLast = useChronicle((s) => s.setLastMilestone);
  const ev = eventPerspectives(id, progress);
  const shared = eventView(id, progress);
  const people = ev?.people ?? [];
  const initial = people.find((p) => p.character.id === as)?.character.id ?? people.find((p) => p.perspective)?.character.id ?? people[0]?.character.id;
  const [who, setWho] = useState<string | undefined>(initial);
  useEffect(() => { if (who) setLast(who, id); }, [who, id]); // eslint-disable-line react-hooks/exhaustive-deps
  // The Chronicle the reader came from reopens here too, even when that character has no listed part in the event.
  useEffect(() => { if (as && ev) setLast(as, id); }, [as, id, !!ev]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ev || !shared) return <ChronicleSealed exists={getArchive(id)?.kind === 'event'} />;
  const e = ev.event;
  const sel = people.find((p) => p.character.id === who);

  return (
    <article className="page chronicle chron-event" style={elementStyle(e.element)}>
      <header className="page-head">
        <EditorialLabel accent="var(--c-paper)">{`Chronicle · ${shared.era?.name ?? 'Event'}`}</EditorialLabel>
        <span className="chron-event__cat">
          {e.history?.category ? <CategoryMark category={e.history.category} tint={elements[e.element].secondary} /> : <span className="label muted">Event</span>}
        </span>
        <h1 className="title">{e.name}</h1>
        <div className="chips"><DatingChip event={e} /></div>
        <RecordActions entity={{ kind: 'event', id }} />
      </header>

      <section>
        <SectionHeader index="01" kanji="事" title="What happened" caption="The shared account — the same for every perspective" />
        <div className="prose">
          {shared.overview.map((p, i) => <p key={i} className="body secondary">{p}</p>)}
          {shared.context.slice(0, 1).map((p, i) => <p key={`c${i}`} className="body secondary">{p}</p>)}
        </div>
        <div className="row-actions"><LinkButton to={{ name: 'timeline-event', id }} variant="ghost" icon="history">Full historical dossier</LinkButton><SaveToJournal entity={{ kind: 'event', id }} /></div>
      </section>

      <section>
        <SectionHeader index="02" kanji="視" title="Perspectives" caption={people.length ? 'Choose whose experience to follow' : undefined} />
        {people.length ? (
          <div className="persp">
            <div className="persp__people" role="tablist" aria-label="Whose perspective">
              {people.map((p) => (
                <button key={p.character.id} type="button" role="tab" aria-selected={p.character.id === who} className="persp-person" onClick={() => setWho(p.character.id)} style={elementStyle(p.character.element)}>
                  <Art entity={{ kind: 'character', id: p.character.id }} placement="thumbnail" element={p.character.element} mark={p.character.nameJp?.slice(0, 1)} className="entity-line__art" />
                  <span className="entity-line__text">
                    <span className="small">{p.character.name}</span>
                    <span className="caption muted">{p.perspective ? (p.role ? ROLE[p.role] : 'Perspective') : 'Part only'}</span>
                  </span>
                </button>
              ))}
            </div>
            {sel ? (
              <div className="persp__body" role="tabpanel">
                {sel.perspective ? <PerspectiveBody v={sel.perspective} /> : (
                  <div className="persp__part">
                    {sel.role ? <span className="label chron-gold">{ROLE[sel.role]}</span> : null}
                    {sel.note ? <p className="body secondary">{sel.note}</p> : null}
                    <p className="caption muted">{`${sel.character.name}'s perspective on this event has not been written yet. What is shown is their part from the canonical record.`}</p>
                  </div>
                )}
                <LinkButton to={{ name: 'chronicle-character', id: sel.character.id }} variant="ghost" iconAfter="arrow">{`${sel.character.name}'s Chronicle`}</LinkButton>
              </div>
            ) : null}
          </div>
        ) : <p className="small muted">No Chronicle character takes part in this event at your spoiler setting.</p>}
      </section>

      {shared.links.length ? (
        <section>
          <SectionHeader index="03" kanji="因" title="Led to and from" />
          <div className="relations">
            {shared.links.map((l) => (
              <Link key={`${l.direction}-${l.event.id}`} to={{ name: 'chronicle-event', id: l.event.id, as: who }} className="relation-card" style={elementStyle(l.event.element)}>
                <span className="label muted">{l.label}</span>
                <span className="subheading">{l.event.name}</span>
                <span className="caption secondary">{l.explanation}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

function PerspectiveBody({ v }: { v: PerspectiveView }) {
  const hiddenTotal = v.hidden.before + v.hidden.during + v.hidden.after + v.hidden.consequences;
  return (
    <div className="persp__view">
      <div className="persp__head"><StatusTag status={v.status} />{v.role ? <span className="bodyStrong">{v.role}</span> : null}</div>
      <div className="persp__phases">
        {PHASES.map((ph) => {
          const claims = v[ph.key];
          const hidden = v.hidden[ph.key];
          if (!claims.length && !hidden) return null;
          return (
            <div key={ph.key} className="persp__phase">
              <h3 className="heading">{ph.title}</h3>
              <span className="caption muted">{ph.note}</span>
              <ClaimList claims={claims} />
              {hidden ? <p className="caption muted">{`${hidden} more ${hidden === 1 ? 'statement' : 'statements'} sealed until you read further.`}</p> : null}
            </div>
          );
        })}
      </div>
      {v.consequences.length ? (
        <div className="persp__phase">
          <h3 className="heading">Where it led</h3>
          {v.consequences.map((x, i) => x.event ? (
            <Link key={i} to={{ name: 'chronicle-event', id: x.event.id, as: v.character.id }} className="persp-consequence">
              <span className="body secondary">{x.text}</span><span className="caption chron-gold">{x.event.name}</span>
            </Link>
          ) : <p key={i} className="persp-consequence body secondary">{x.text}</p>)}
        </div>
      ) : null}
      {hiddenTotal ? <p className="caption muted">This perspective follows your reading progress: what you see is what the story has shown you so far.</p> : null}
      <References cites={v.sources} />
    </div>
  );
}

/** Manga chapters cited by the visible claims, linked to the Manga Archive, with how far each was checked. */
function References({ cites }: { cites: Citation[] }) {
  const chapters = new Map<number, Citation['verification']>();
  const works: string[] = [];
  for (const c of cites) {
    if (c.canon === 'manga' && c.chapter) {
      const prev = chapters.get(c.chapter);
      if (!prev || prev === 'needs-review') chapters.set(c.chapter, c.verification);
    } else if (c.work && !works.includes(c.work)) works.push(c.work);
  }
  if (!chapters.size && !works.length) return null;
  const list = [...chapters.entries()].sort((a, b) => a[0] - b[0]);
  return (
    <div className="persp__phase">
      <h3 className="heading">Manga references</h3>
      <div className="chips">
        {list.map(([n, v]) => (
          <Link key={n} to={{ name: 'manga-chapter', n }} className="entity-chip" data-review={v === 'needs-review' || undefined} aria-label={`Chapter ${n}${v === 'needs-review' ? ', needs review' : ''}`}>
            {`Ch. ${n}`}{v === 'needs-review' ? <span className="review-dot" aria-hidden="true" /> : null}
          </Link>
        ))}
      </div>
      {list.some(([, v]) => v === 'needs-review') ? <p className="caption muted">Marked chapters are awaiting an editor’s check.</p> : null}
      {works.map((w) => <p key={w} className="caption muted">{w}</p>)}
    </div>
  );
}
