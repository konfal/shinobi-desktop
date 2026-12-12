import type { ReactNode } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { PERIOD_LABEL, rankLabel, rankQualifier } from '@/database/ranks';
import { archiveCompleteness, characterCompleteness, jutsuCompleteness } from '@/database/completeness';
import { getVisibleEntity, incomingCount, refOf, type AnyEntity } from '@/database/repository';
import type { ArchiveEntry, Character, EntityRef, Jutsu } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { relStyle } from '@/features/relationships/relStyle';
import { useEntityVisit } from '@/hooks/useEntityVisit';
import { inRoster } from '@/features/chronicle/roster';
import { useUser } from '@/store/user';

import { elementStyle } from '../design/theme';
import { KIND_SINGULAR, keyOf, markOf } from '../lib/entities';
import { archiveView, characterView, jutsuView, NATURE, type Fact, type LinkedRole } from '../lib/profile';
import { Link } from '../router/router';
import { recordRoute, sectionForKind } from '../router/routes';
import { SECTION_META } from '../shell/meta';
import { Art } from '../ui/Art';
import { Button, LinkButton } from '../ui/Button';
import { Chip, EditorialLabel } from '../ui/Editorial';
import { EntityCard, EntityRow } from '../ui/EntityCard';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../ui/States';
import { RecordBattles } from './battles/RecordBattles';
import { Gallery, RecordPanel, RelatedExperiences, relatedFor } from './recordExtras';
import { HistoryLinks } from './timeline/kit';
import { JutsuLab } from './arena/Stages';
import { SaveToJournal } from '../ui/SaveToJournal';

/**
 * A record page for any entity. The layout is built for a wide window — a
 * reading column beside a reference column — and folds into one column when
 * the page is narrow. A record beyond the reader's setting is not named.
 */
export function RecordScreen({ entityRef }: { entityRef: EntityRef }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const entity = getVisibleEntity(entityRef, progress);
  useEntityVisit(entity ? entityRef : null);

  if (!entity) {
    const section = sectionForKind(entityRef.kind);
    return (
      <div className="page">
        <EmptyState kanji="護" title="This record isn’t available"
          action={<div className="row-actions">
            <LinkButton to={{ name: 'settings' }} variant="ghost" icon="lock">Spoiler protection</LinkButton>
            <LinkButton to={{ name: 'archives', section }} variant="quiet" iconAfter="arrow">{`Browse ${SECTION_META[section].label}`}</LinkButton>
          </div>}>
          It may lie beyond your spoiler setting, or it may not exist in the archive. SHINOBI does not say which, so nothing is given away.
        </EmptyState>
      </div>
    );
  }

  if ('debut' in entity) return <CharacterRecord c={entity} />;
  if ('classification' in entity) return <JutsuRecord j={entity} />;
  return <ArchiveRecord a={entity} />;
}

/* Shared frame ----------------------------------------------------------- */

function Frame({ entity, eyebrow, chips, main, side, notices, actions }: {
  entity: AnyEntity; eyebrow: string; chips?: ReactNode; main: ReactNode; side: ReactNode; notices?: ReactNode; actions?: ReactNode;
}) {
  const ref = refOf(entity);
  const saved = useUser((s) => s.saved.some((x) => x.kind === ref.kind && x.id === ref.id));
  const toggleSaved = useUser((s) => s.toggleSaved);
  const theme = elements[entity.element];
  const portrait = ref.kind === 'character';
  return (
    <article className="page record" style={elementStyle(entity.element)} data-kind={ref.kind}>
      <header className="record-head" data-portrait={portrait || undefined}>
        <Art entity={ref} placement={portrait ? 'portrait' : 'hero'} element={entity.element} mark={markOf(entity)} className="record-head__art" eager credit />
        <div className="record-head__text">
          <EditorialLabel accent={theme.secondary}>{eyebrow}</EditorialLabel>
          <h1 className="record-title">{entity.name}</h1>
          {entity.nameJp || entity.romaji ? (
            <p className="record-head__names">
              {entity.nameJp ? <span className="jp-small">{entity.nameJp}</span> : null}
              {entity.romaji ? <span className="caption muted">{entity.romaji}</span> : null}
            </p>
          ) : null}
          <p className="body secondary record-head__tagline">{entity.tagline}</p>
          {chips ? <div className="chips">{chips}</div> : null}
          <div className="row-actions">
            <Button variant={saved ? 'ghost' : 'primary'} icon={saved ? 'bookmarkFilled' : 'bookmark'} aria-pressed={saved} onClick={() => toggleSaved(ref)}>
              {saved ? 'Saved' : 'Save'}
            </Button>
            <SaveToJournal entity={{ kind: ref.kind, id: ref.id }} />
            <LinkButton to={{ name: 'archives', section: sectionForKind(ref.kind) }} variant="quiet" icon="archives">
              {SECTION_META[sectionForKind(ref.kind)].label}
            </LinkButton>
          </div>
          {actions ? <div className="row-actions">{actions}</div> : null}
        </div>
      </header>
      {notices}
      <div className="record-body">
        <div className="record-main">{main}</div>
        <aside className="record-side" aria-label="Reference">{side}</aside>
      </div>
    </article>
  );
}

function Block({ kanji, title, children }: { kanji?: string; title: string; children: ReactNode }) {
  return (
    <section className="record-block">
      <h2 className="record-block__head"><span className="subheading">{title}</span>{kanji ? <span className="jp-small muted">{kanji}</span> : null}</h2>
      {children}
    </section>
  );
}

function Prose({ paragraphs, empty }: { paragraphs: string[]; empty?: string }) {
  if (!paragraphs.length) return empty ? <p className="small muted">{empty}</p> : null;
  return <div className="prose">{paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'body' : 'body secondary'}>{p}</p>)}</div>;
}

function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="facts">
      {facts.map((f) => (
        <div key={`${f.label}:${f.value}`} className="facts__row">
          <dt className="label muted">{f.label}</dt>
          <dd>
            {f.to ? <Link to={recordRoute(refOf(f.to))}>{f.value}</Link> : f.value}
            {f.qualifier ? <span className="caption muted facts__q">{f.qualifier}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function People({ people }: { people: LinkedRole[] }) {
  return <div className="row-list">{people.map((p) => <EntityRow key={`${keyOf(p.entity)}:${p.role}`} entity={p.entity} meta={p.role} />)}</div>;
}

function Notices({ hidden, awaiting = 0, shownUnverified = 0 }: { hidden: number; awaiting?: number; shownUnverified?: number }) {
  if (!hidden && !awaiting && !shownUnverified) return null;
  return (
    <div className="notices" role="note">
      {hidden ? <p className="notice"><Icon name="lock" size={15} />{`${hidden} ${hidden === 1 ? 'detail is' : 'details are'} hidden by spoiler protection.`}</p> : null}
      {awaiting ? <p className="notice"><Icon name="clock" size={15} />{`${awaiting} imported ${awaiting === 1 ? 'detail has' : 'details have'} no verified reveal point yet, so ${awaiting === 1 ? 'it shows' : 'they show'} only with protection off.`}</p> : null}
      {shownUnverified ? <p className="notice notice--warn"><Icon name="info" size={15} />{`${shownUnverified} ${shownUnverified === 1 ? 'detail shown here has' : 'details shown here have'} no verified reveal point.`}</p> : null}
    </div>
  );
}

/* Character -------------------------------------------------------------- */

function CharacterRecord({ c }: { c: Character }) {
  const progress = useUser((s) => s.progress);
  const v = characterView(c, progress);
  const eyebrow = v.keyFacts.filter((f) => f.label === 'Clan' || f.label === 'Village').map((f) => f.value).join(' · ') || 'Shinobi';
  return (
    <Frame
      entity={c}
      eyebrow={eyebrow}
      actions={<>
        {inRoster(c.id) ? <LinkButton to={{ name: 'chronicle-character', id: c.id }} variant="ghost" icon="history">Character Chronicle</LinkButton> : null}
        <LinkButton to={{ name: 'network', id: c.id }} variant="ghost" icon="spark">Explore the network</LinkButton>
      </>}
      chips={<>
        {v.natures.map((n) => <span key={n} className="nature" style={elementStyle(NATURE[n].el)}><span className="jp-small">{NATURE[n].kanji}</span>{NATURE[n].label}</span>)}
        {v.aliases.slice(0, 4).map((a) => <Chip key={a}>{a}</Chip>)}
      </>}
      notices={<Notices hidden={v.hidden} awaiting={v.awaiting} shownUnverified={v.shownUnverified} />}
      main={<>
        <Block kanji="概要" title="Overview"><Prose paragraphs={v.intro} empty="A written biography for this character is not in the archive yet. The facts beside it come from the imported record." /></Block>
        {v.sections.map((s) => <Block key={s.key} kanji={s.kanji} title={s.title}><Prose paragraphs={s.paragraphs} /></Block>)}
        {v.techniques.length ? (
          <Block kanji="術" title="Techniques">
            <div className="card-grid card-grid--compact">{v.techniques.map((j) => <EntityCard key={j.id} entity={j} showKind={false} />)}</div>
          </Block>
        ) : null}
        {v.relationships.length ? (
          <Block kanji="絆" title="Relationships">
            <ul className="relations">
              {v.relationships.map((r) => {
                const st = relStyle[r.type];
                return (
                  <li key={`${r.other.kind}:${r.other.id}:${r.type}`}>
                    <Link to={recordRoute(r.other)} className="relation" style={{ '--rel': st.tint } as Record<string, string>} data-dashed={st.dashed || undefined}>
                      <span className="label relation__type">{st.label}</span>
                      <span className="relation__name">{r.entity.name}</span>
                      <span className="caption secondary relation__note">{r.note}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Block>
        ) : null}
        <HistoryLinks entity={{ kind: 'character', id: c.id }} />
        <RecordBattles filter={{ character: c.id }} name={c.name} />
        <Gallery entity={{ kind: 'character', id: c.id }} />
        {/* Chronicle, network and timeline have their own links above; these are the other ways in. */}
        <RelatedExperiences links={relatedFor({ kind: 'character', id: c.id }, c.name, ['chronicle', 'network', 'timeline'])} />
      </>}
      side={<>
        {v.keyFacts.length ? <Block title="Key facts"><FactList facts={v.keyFacts} /></Block> : null}
        {v.facts.length ? <Block title="Profile"><FactList facts={v.facts} /></Block> : null}
        {v.rankHistory.length > 1 || v.rankHistory.some((r) => r.note || r.verification !== 'verified') ? (
          <Block kanji="階級" title="Rank over time">
            <dl className="facts">
              {v.rankHistory.map((r) => (
                <div key={r.claim} className="facts__row">
                  <dt className="label muted">{PERIOD_LABEL[r.period]}</dt>
                  <dd>{rankLabel(r)}{rankQualifier(r) ? <span className="caption muted facts__q">{rankQualifier(r)}</span> : null}{r.note ? <span className="caption secondary facts__q">{r.note}</span> : null}</dd>
                </div>
              ))}
            </dl>
            <p className="caption muted">Official ninja rank for each part of the story — not a measure of strength.</p>
          </Block>
        ) : null}
        {v.affiliations.length ? <Block title="Affiliations"><People people={v.affiliations} /></Block> : null}
        {v.events.length ? <Block kanji="歴史" title="History"><div className="row-list">{v.events.map((e) => <EntityRow key={keyOf(e)} entity={e} />)}</div></Block> : null}
        <Block kanji="出典" title="Record">
          <RecordPanel provenance={c.provenance} completeness={characterCompleteness(c, incomingCount(c.id))} awaiting={v.awaiting} shownUnverified={v.shownUnverified} debut={v.debut} />
        </Block>
      </>}
    />
  );
}

/* Jutsu ------------------------------------------------------------------ */

function JutsuRecord({ j }: { j: Jutsu }) {
  const progress = useUser((s) => s.progress);
  const v = jutsuView(j, progress);
  return (
    <Frame
      entity={j}
      eyebrow={`Jutsu · ${v.classes.join(' · ')}`}
      chips={<>
        {v.natures.map((n) => <span key={n} className="nature" style={elementStyle(NATURE[n].el)}><span className="jp-small">{NATURE[n].kanji}</span>{`${NATURE[n].label} nature`}</span>)}
        {v.rank ? <Chip>{`Rank ${v.rank}`}</Chip> : null}
        {v.aliases.slice(0, 4).map((a) => <Chip key={a}>{a}</Chip>)}
      </>}
      notices={<Notices hidden={v.hidden} />}
      main={<>
        {j.simulation ? (
          <Block kanji="実験" title="Laboratory">
            <p className="caption secondary">Hold the stage to charge. Release to strike.</p>
            <JutsuLab simulation={j.simulation} element={j.element} name={j.name} />
          </Block>
        ) : null}
        <Block kanji="解説" title="How it works"><Prose paragraphs={v.description} empty="No description of this technique is in the archive yet." /></Block>
        {v.sections.map((s) => <Block key={s.key} kanji={s.kanji} title={s.title}><Prose paragraphs={s.paragraphs} /></Block>)}
        {v.related.length ? (
          <Block kanji="関連" title="Related">
            <div className="card-grid card-grid--compact">{v.related.map((e) => <EntityCard key={keyOf(e)} entity={e} />)}</div>
          </Block>
        ) : null}
        <RecordBattles filter={{ ability: j.id }} name={j.name} />
        <Gallery entity={{ kind: 'jutsu', id: j.id }} title="Visual references" />
      </>}
      side={<>
        {v.facts.length ? <Block title="Key facts"><FactList facts={v.facts} /></Block> : null}
        <Block title="Known users">
          {v.users.length ? <div className="row-list">{v.users.map((u) => <EntityRow key={keyOf(u)} entity={u} />)}</div>
            : <p className="caption secondary">No user of this technique is on record at your spoiler setting.</p>}
        </Block>
        <Block kanji="出典" title="Record"><RecordPanel provenance={j.provenance} completeness={jutsuCompleteness(j, v.users.length)} /></Block>
      </>}
    />
  );
}

/* Clans, villages, places, events, eras ---------------------------------- */

function ArchiveRecord({ a }: { a: ArchiveEntry }) {
  const progress = useUser((s) => s.progress);
  const v = archiveView(a, progress);
  return (
    <Frame
      entity={a}
      eyebrow={KIND_SINGULAR[a.kind]}
      chips={v.aliases.length ? <>{v.aliases.slice(0, 4).map((x) => <Chip key={x}>{x}</Chip>)}</> : undefined}
      notices={<Notices hidden={v.hidden} />}
      main={<>
        <Block kanji="概要" title="Overview"><Prose paragraphs={v.overview} empty="No overview of this record is in the archive yet." /></Block>
        {v.sections.map((s) => <Block key={s.key} kanji={s.kanji} title={s.title}><Prose paragraphs={s.paragraphs} /></Block>)}
        {v.related.length ? (
          <Block kanji="関連" title="Related records">
            <div className="card-grid card-grid--compact">{v.related.map((e) => <EntityCard key={keyOf(e)} entity={e} />)}</div>
          </Block>
        ) : null}
        <HistoryLinks entity={{ kind: a.kind, id: a.id }} />
        <Gallery entity={{ kind: a.kind, id: a.id }} />
        <RelatedExperiences links={relatedFor({ kind: a.kind, id: a.id }, a.name, ['timeline'])} />
      </>}
      side={<>
        {v.facts.length ? <Block title="Facts"><FactList facts={v.facts} /></Block> : null}
        {v.people.length ? (
          <Block title={`${v.peopleLabel} · ${v.people.length}`}>
            {/* Every member, in a list that scrolls on its own once it is longer than the panel allows. */}
            <div className="record-people" role="region" aria-label={`${v.peopleLabel}, ${v.people.length}`} tabIndex={0}>
              <People people={v.people} />
            </div>
          </Block>
        ) : null}
        <Block kanji="出典" title="Record"><RecordPanel provenance={a.provenance} completeness={archiveCompleteness(a, a.kind === 'event' ? 0 : v.people.length)} /></Block>
      </>}
    />
  );
}

