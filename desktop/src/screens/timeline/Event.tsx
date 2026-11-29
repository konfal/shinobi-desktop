import { useEffect, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { CHAPTER_TITLES } from '@/database/content/chapters.generated';
import { getArchive } from '@/database/repository';
import type { Citation, ClaimBasis } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { CATEGORY, causalChain, eventView, ROLE, type EventView, type LinkView } from '@/features/timeline/engine/history';
import { daysUntilDue, masteryLevel } from '@/features/timeline/learning/mastery';
import { useHistory } from '@/features/timeline/store/history';
import { useEntityVisit } from '@/hooks/useEntityVisit';
import { useUser } from '@/store/user';

import { elementStyle } from '../../design/theme';
import { openExternal } from '../../platform/external';
import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Art } from '../../ui/Art';
import { LinkButton } from '../../ui/Button';
import { Chip, EditorialLabel } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { EntityLine } from './Era';
import { BasisTag, DatingChip, LayerMark, LevelBadge, Paras, ReadingSection } from './kit';
import { RecordActions, SealedRecord, useReadAtEnd } from './shared';
import { SaveToJournal } from '../../ui/SaveToJournal';

const CAUSE_KIND = { direct: 'Direct causes', 'long-term': 'Long-term causes', political: 'Political motivations', personal: 'Personal motivations', ideological: 'Ideological disagreements', circumstance: 'Contributing circumstances' } as const;
const EFFECT_KIND = { political: 'Political', social: 'Social', military: 'Military', relationships: 'Relationships', leadership: 'Leadership', generations: 'Future generations', 'long-term': 'Long-term' } as const;
const NATURE = { causal: 'Causal', consequential: 'Consequential', political: 'Political', chronological: 'Chronological', ideological: 'Ideological', organizational: 'Organisational', personal: 'Personal', thematic: 'Thematic' } as const;
const STAGE_ORDER = { confirmed: 'Order shown in the story', inferred: 'Order inferred from the story', uncertain: 'Placement uncertain' } as const;
const CANON: Record<Citation['canon'], string> = { manga: 'Manga', anime: 'Anime', 'anime-only': 'Anime-only', novel: 'Novel', databook: 'Databook', game: 'Game', movie: 'Movie', supplementary: 'Supplementary', boruto: 'Sequel (Boruto era)' };
const VERIFY: Record<Citation['verification'], string> = { verified: 'Verified by an editor', 'cross-checked': 'Cross-checked against a footnote', 'needs-review': 'Needs review', disputed: 'Disputed', unverified: 'Unverified' };

type SectionKey = 'overview' | 'context' | 'origins' | 'stages' | 'people' | 'causes' | 'consequences' | 'significance' | 'connections' | 'explore' | 'sources';
const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: 'overview', label: 'Overview' }, { key: 'context', label: 'Context' }, { key: 'origins', label: 'Origins' },
  { key: 'stages', label: 'Chronology' }, { key: 'people', label: 'People' }, { key: 'causes', label: 'Causes' },
  { key: 'consequences', label: 'Consequences' }, { key: 'significance', label: 'Significance' }, { key: 'connections', label: 'Connections' },
  { key: 'explore', label: 'Explore' }, { key: 'sources', label: 'Sources' },
];

/**
 * The Event Deep Dive in three editorial layers — overview, full account,
 * further context. Everything comes from `eventView`, which has already
 * removed what lies beyond the reader's setting; withheld passages are
 * counted, never shown. Desktop: the section list stays beside the text.
 */
export function TimelineEventScreen({ id }: { id: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const record = useHistory((s) => s.records[id]);
  const seen = useHistory((s) => s.seen);
  const read = useHistory((s) => s.read);
  const [chain, setChain] = useState<'forward' | 'back' | null>(null);
  const [now] = useState(Date.now);
  const [active, setActive] = useState<SectionKey>('overview');
  const v = eventView(id, progress);
  useEntityVisit(v ? { kind: 'event', id } : null);
  useEffect(() => { if (v) seen(id, 'event'); }, [id, !!v]); // eslint-disable-line react-hooks/exhaustive-deps
  useReadAtEnd(() => read(id, 'event'), !!v);

  // Highlight the section being read.
  useEffect(() => {
    const root = document.querySelector('.app__content');
    if (!root) return;
    const obs = new IntersectionObserver((entries) => {
      const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (top) setActive(top.target.id.replace('ev-', '') as SectionKey);
    }, { root, rootMargin: '-10% 0px -70% 0px' });
    document.querySelectorAll('.tl-main .reading-section[id^="ev-"]').forEach((n) => obs.observe(n));
    return () => obs.disconnect();
  }, [id, !!v]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!v) return <SealedRecord exists={getArchive(id)?.kind === 'event'} />;
  const { event: e } = v;
  const theme = elements[e.element];
  const present = new Set<SectionKey>([
    'overview',
    ...(v.context.length ? ['context' as const] : []), ...(v.origins.length ? ['origins' as const] : []),
    ...(v.stages.length ? ['stages' as const] : []), ...(v.participants.length ? ['people' as const] : []),
    ...(v.causes.length ? ['causes' as const] : []), ...(v.consequences.length ? ['consequences' as const] : []),
    ...(v.significance.length ? ['significance' as const] : []), ...(v.links.length ? ['connections' as const] : []),
    ...(v.explore.length || v.places.length ? ['explore' as const] : []), 'sources',
  ]);
  const jump = (k: SectionKey) => document.getElementById(`ev-${k}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const level = masteryLevel(record);
  const dueIn = daysUntilDue(record, now);
  const chainItems = chain ? causalChain(id, chain, progress) : [];

  return (
    <article className="page tl-page" style={elementStyle(e.element)}>
      <div className="tl-hero">
        <Art entity={{ kind: 'event', id }} placement="hero" element={e.element} className="tl-hero__art" eager credit />
        <span className="era-cover__veil" aria-hidden="true" />
        <div className="tl-hero__text">
          <EditorialLabel accent={theme.secondary}>{`${v.era?.name ?? 'History'}${e.history?.category ? ` · ${CATEGORY[e.history.category].label}` : ''}`}</EditorialLabel>
          <h1 className="record-title">{e.name}</h1>
          {e.nameJp ? <span className="jp-small secondary">{e.nameJp}</span> : null}
        </div>
      </div>

      <div className="tl-intro">
        <p className="subheading secondary">{e.tagline}</p>
        <div className="chips">
          <DatingChip event={e} />
          {e.history?.scale === 'major' ? <Chip>Major event</Chip> : null}
          {(e.history?.canon ?? []).map((c) => <Chip key={c}>{CANON[c]}</Chip>)}
        </div>
        {e.chronology?.note ? <p className="caption muted">{e.chronology.note}</p> : null}
        {v.within ? <Link to={{ name: 'timeline-event', id: v.within.id }} className="caption accent-link">{`Happened during: ${v.within.name}`}</Link> : null}
        {record ? <LevelBadge level={level} /> : null}
        <RecordActions entity={{ kind: 'event', id }} />
      </div>

      <div className="tl-body tl-body--toc">
        <div className="tl-main">
          <LayerMark numeral="I" label="Overview" note="What happened, in brief." />
          <ReadingSection id="ev-overview" index="01" title="Historical overview" kanji="概" hidden={v.hidden.overview}>
            <Paras items={v.overview} lead />
            {v.when.length ? (
              <div className="tl-callout">
                <Icon name="clock" size={18} />
                <div><span className="label">When, as far as the story says</span>{v.when.map((p, i) => <p key={i} className="small secondary">{p}</p>)}</div>
              </div>
            ) : null}
            {v.keyIdeas.length ? (
              <div className="key-ideas">
                <span className="label muted">Key ideas</span>
                {v.keyIdeas.map((k, i) => <p key={i} className="key-idea"><span className="label accent-2">{String(i + 1).padStart(2, '0')}</span><span className="body">{k}</span></p>)}
              </div>
            ) : null}
          </ReadingSection>

          {present.has('context') || present.has('origins') || present.has('stages') ? <LayerMark numeral="II" label="The full account" note="Context, sequence, people, causes and consequences." /> : null}

          {present.has('context') ? <ReadingSection id="ev-context" index="02" title="Historical context" kanji="背" caption="The world before it happened." hidden={v.hidden.context}><Paras items={v.context} /></ReadingSection> : null}
          {present.has('origins') ? <ReadingSection id="ev-origins" index="03" title="Background and origins" kanji="源" caption="How it developed, in order." hidden={v.hidden.origins}><Paras items={v.origins} /></ReadingSection> : null}

          {present.has('stages') ? (
            <ReadingSection id="ev-stages" index="04" title="Detailed chronology" kanji="順" hidden={v.hidden.stages}>
              <ol className="stages">
                {v.stages.map((s, i) => (
                  <li key={i} className="stage-item" data-order={s.order}>
                    <span className="stage-item__dot" aria-hidden="true" />
                    <span className="label muted">{`Stage ${i + 1}`}</span>
                    <span className="subheading">{s.title}</span>
                    <span className="body secondary">{s.text}</span>
                    <span className="caption muted">{STAGE_ORDER[s.order]}</span>
                  </li>
                ))}
              </ol>
            </ReadingSection>
          ) : null}

          {present.has('people') ? (
            <ReadingSection id="ev-people" index="05" title="Key participants" kanji="人" caption="Their part in this event. Open a profile for the full story." hidden={v.hidden.participants}>
              <div className="participants">
                {v.participants.map((p) => (
                  <Link key={`${p.ref.kind}:${p.ref.id}`} to={recordRoute(p.ref)} className="participant">
                    <Art entity={p.ref} placement="thumbnail" element={p.entity.element} className="participant__art" />
                    <span className="participant__text">
                      <span className="participant__head"><span className="bodyStrong">{p.entity.name}</span><span className="role-tag">{ROLE[p.role]}</span></span>
                      <span className="small secondary">{p.note}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </ReadingSection>
          ) : null}

          {present.has('causes') ? (
            <ReadingSection id="ev-causes" index="06" title="Causes and motivations" kanji="因" hidden={v.hidden.causes}>
              <Grouped kinds={CAUSE_KIND} items={v.causes} />
            </ReadingSection>
          ) : null}

          {present.has('consequences') ? (
            <ReadingSection id="ev-consequences" index="07" title="Consequences and impact" kanji="果" hidden={v.hidden.consequences}>
              <Grouped kinds={EFFECT_KIND} items={v.consequences} />
            </ReadingSection>
          ) : null}

          {present.has('significance') ? (
            <ReadingSection id="ev-significance" index="08" title="Historical significance" kanji="意" hidden={v.hidden.significance}>
              {v.significance.map((p, i) => <blockquote key={i} className="tl-quote"><p className="reading-para">{p}</p></blockquote>)}
            </ReadingSection>
          ) : null}

          <LayerMark numeral="III" label="Further context" note="Connections, further reading and sources." />

          {present.has('connections') ? (
            <ReadingSection id="ev-connections" index="09" title="Related historical events" kanji="縁" caption="Each link says what kind of relationship it is and how sure we are." hidden={v.hidden.links}>
              <div className="relations">{v.links.map((l) => <RelationCard key={`${l.direction}:${l.event.id}`} link={l} />)}</div>
              <div className="chain">
                <span className="label muted">Follow the thread</span>
                <div className="chips">
                  <button type="button" className="toggle-chip" aria-pressed={chain === 'back'} onClick={() => setChain(chain === 'back' ? null : 'back')}>What led here</button>
                  <button type="button" className="toggle-chip" aria-pressed={chain === 'forward'} onClick={() => setChain(chain === 'forward' ? null : 'forward')}>What it led to</button>
                </div>
                {chain ? (chainItems.length ? chainItems.map((c) => (
                  <Link key={c.event.id} to={{ name: 'timeline-event', id: c.event.id }} className="chain-item" style={{ marginLeft: (c.depth - 1) * 18 }}>
                    <span className="label accent-2">{chain === 'forward' ? `→ ${c.depth}` : `← ${c.depth}`}</span>
                    <span><span className="bodyStrong">{c.event.name}</span><span className="caption secondary">{c.via}</span></span>
                  </Link>
                )) : <p className="small secondary">No causal links in this direction at your spoiler setting.</p>) : null}
              </div>
            </ReadingSection>
          ) : null}

          {present.has('explore') ? (
            <ReadingSection id="ev-explore" index="10" title="Further exploration" kanji="探">
              <div className="row-list">{v.explore.map((x) => <EntityLine key={`${x.ref.kind}:${x.ref.id}`} entity={x.entity} note={x.reason} />)}</div>
              {v.places.length ? (
                <div className="chips">{v.places.map((p) => <Link key={p.id} to={recordRoute({ kind: 'kind' in p ? p.kind : 'location', id: p.id })} className="entity-chip">{`Place · ${p.name}`}</Link>)}</div>
              ) : null}
            </ReadingSection>
          ) : null}

          <ReadingSection id="ev-sources" index="11" title="Historical sources" kanji="典"><Sources v={v} /></ReadingSection>

          <nav className="adjacent" aria-label="Neighbouring events">
            {v.prev ? <Link to={{ name: 'timeline-event', id: v.prev.id }} className="adjacent__item"><span className="label muted">Earlier</span><span className="bodyStrong">{v.prev.name}</span></Link> : <span />}
            {v.next ? <Link to={{ name: 'timeline-event', id: v.next.id }} className="adjacent__item adjacent__item--next"><span className="label muted">Later</span><span className="bodyStrong">{v.next.name}</span></Link> : <span />}
          </nav>
        </div>

        <aside className="tl-side tl-side--sticky" aria-label="On this page">
          <nav className="toc">
            <span className="label muted">On this page</span>
            {SECTIONS.filter((s) => present.has(s.key)).map((s) => (
              <button key={s.key} type="button" className="toc__item" aria-current={active === s.key || undefined} onClick={() => jump(s.key)}>{s.label}</button>
            ))}
          </nav>
          <section className="panel learn-panel">
            <span className="label accent-2">Learn this event</span>
            <p className="small secondary">
              {record?.sessions.length
                ? `Your level: ${level.replace('-', ' ')}.${dueIn !== undefined ? dueIn === 0 ? ' A review is due now.' : ` Next review in ${dueIn} day${dueIn === 1 ? '' : 's'}.` : ''}`
                : 'A short lesson in five stages: discover, understand, connect, apply, recall.'}
            </p>
            <LinkButton to={{ name: 'timeline-lesson', id }} icon="academy">{record?.sessions.length ? 'Review' : 'Start the lesson'}</LinkButton>
          </section>
          <section className="panel">
            <SaveToJournal entity={{ kind: 'event', id }} />
            <LinkButton to={{ name: 'timeline-connections', focus: { kind: 'event', id } }} variant="ghost" icon="spark">Connections</LinkButton>
            {v.era ? <LinkButton to={{ name: 'timeline-era', id: v.era.id }} variant="quiet" icon="info">{v.era.name.replace(/^The /, '')}</LinkButton> : null}
          </section>
        </aside>
      </div>
    </article>
  );
}

function Grouped<K extends string>({ kinds, items }: { kinds: Record<K, string>; items: { kind: K; text: string; basis: ClaimBasis }[] }) {
  return (
    <>
      {(Object.keys(kinds) as K[]).map((k) => {
        const list = items.filter((c) => c.kind === k);
        return list.length ? (
          <div key={k} className="claim-group">
            <span className="label muted">{kinds[k]}</span>
            {list.map((c, i) => (
              <div key={i} className="tl-claim">
                <p className="body">{c.text}</p>
                {c.basis !== 'canon' ? <BasisTag basis={c.basis} /> : null}
              </div>
            ))}
          </div>
        ) : null;
      })}
    </>
  );
}

function RelationCard({ link }: { link: LinkView }) {
  return (
    <Link to={{ name: 'timeline-event', id: link.event.id }} className="relation-card" style={elementStyle(link.event.element)}>
      <span className="relation-card__head"><span className="label accent-2">{link.label}</span><span className="caption muted">{NATURE[link.nature]}</span></span>
      <span className="subheading">{link.event.name}</span>
      <span className="body secondary">{link.explanation}</span>
      <BasisTag basis={link.basis} />
    </Link>
  );
}

/** Citations grouped by chapter, with titles; other works named; the record's review status stated. */
function Sources({ v }: { v: EventView }) {
  const chapters = new Map<number, Citation>();
  const works = new Map<string, Citation>();
  for (const s of v.sources) {
    if (s.cite.chapter) {
      const prev = chapters.get(s.cite.chapter);
      if (!prev || prev.verification === 'cross-checked') chapters.set(s.cite.chapter, s.cite);
    } else if (s.cite.work) works.set(s.cite.work, s.cite);
  }
  const list = [...chapters.entries()].sort((a, b) => a[0] - b[0]);
  const review = list.filter(([, c]) => c.verification === 'needs-review').length;
  return (
    <div className="ev-sources">
      <p className="small secondary">
        {`Built from ${list.length} manga chapter${list.length === 1 ? '' : 's'}${works.size ? ` and ${works.size} other work${works.size === 1 ? '' : 's'}` : ''}. Chapter numbers come from footnoted references matched to the chapter index; fan wikis were used to find them, not as an authority.`}
      </p>
      <div className="cites">
        {list.map(([ch, c]) => (
          <Link key={ch} to={{ name: 'manga-chapter', n: ch }} className="cite" title={VERIFY[c.verification]} data-review={c.verification === 'needs-review' || undefined}>
            <span className="label">{`Ch. ${ch}`}</span>
            <span className="small">{CHAPTER_TITLES[ch] ?? '—'}</span>
            {c.verification === 'needs-review' ? <span className="caption">review</span> : null}
          </Link>
        ))}
      </div>
      {review ? <p className="caption estimate">{`${review} chapter${review === 1 ? '' : 's'} recalled editorially and still awaiting a footnote check.`}</p> : null}
      {[...works.values()].map((w) => (
        <div key={w.work} className="work-line"><Chip>{CANON[w.canon]}</Chip><span><span className="small">{w.work}</span>{w.note ? <span className="caption muted">{w.note}</span> : null}</span></div>
      ))}
      <div className="panel">
        <span className="label muted">Record status</span>
        <p className="small secondary">{v.event.provenance.status === 'verified' ? 'Verified by an editor.' : 'An editorial synthesis, awaiting review by an editor against the primary sources.'}</p>
        {v.event.provenance.sources.filter((s) => s.url).map((s) => (
          <button key={s.url} type="button" className="caption accent-link link-btn" onClick={() => void openExternal(s.url!)}>{s.work}</button>
        ))}
      </div>
    </div>
  );
}
