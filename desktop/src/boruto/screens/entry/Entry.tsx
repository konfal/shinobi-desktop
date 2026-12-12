import { useMemo, useState } from 'react';

import { atlasIdOf } from '@/boruto/atlas/model';
import { borutoEntry } from '@/boruto/content/catalogue';
import { connections, ERA_LABEL, groupConnections, membersOf, openEntry as visibleEntry, SOURCE_LABEL, timeline, usersOf, type Connection } from '@/boruto/content/repository';
import type { BorutoEntry, BorutoFact } from '@/boruto/content/schema';
import { unlockHint, visible } from '@/boruto/content/spoilers';
import { NETWORK_KINDS } from '@/boruto/network/bonds';
import { useBoruto } from '@/boruto/store';
import { getVisibleEntity } from '@/database/repository';
import { useUser } from '@/store/user';
import { narutoCounterpart } from '@/universe/access';

import { Link } from '../../../router/router';
import { recordRoute, type Route } from '../../../router/routes';
import { Icon } from '../../../ui/Icon';
import { MiniAtlas } from '../../atlas/MiniAtlas';
import { HiddenLine } from '../../chapters/References';
import { EntryRow, LinkGroup, LinkRow } from '../../ui/Cards';
import { BEmpty, BLinkButton, LockedCard, MonoTag, Panel, SectionHeader } from '../../ui/Kit';

import { DossierBody, DossierSources, hasDossierSources, hiddenText, useDossierSections } from './Dossier';
import { EntryHeader } from './Header';
import { EventRecord } from './EventRecord';
import { useReadProgress } from './progress';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/**
 * One route for every Boruto record (phone: EntryScreen), a layout per kind:
 * people are cinematic, abilities technical, groups rosters, places on the
 * Atlas, events in the Chronicle's record. On the desktop the quick
 * reference (facts, the map, "On this page") stands in a column beside the
 * reading column instead of above it.
 */
export function BorutoEntry({ id }: { id: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const entry = borutoEntry(id);
  const open = entry ? visibleEntry(entry.id, spoilers) : undefined;
  if (!entry) {
    return <div className="b-page b-page--narrow"><BEmpty kanji="無" title="Entry not found" body="This link points to an entry that is not in the Boruto archive." action={{ label: 'Open Explore', to: b({ screen: 'explore' }) }} /></div>;
  }
  if (!open) return <Locked entry={entry} />;
  return open.kind === 'event' ? <EventRecord key={open.id} entry={open} /> : <Entry key={open.id} entry={open} />;
}

function Entry({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const saved = useBoruto((s) => s.saved.includes(entry.id));
  const toggleSaved = useBoruto((s) => s.toggleSaved);
  useReadProgress(entry.id);

  const links = useMemo(() => connections(entry, spoilers), [entry, spoilers]);
  const overview = visible(entry.overview, spoilers);
  const hiddenParas = entry.overview.length - overview.length;
  const facts = visible(entry.facts, spoilers);
  const sections = useDossierSections(entry.id);
  const network = NETWORK_KINDS.includes(entry.kind) ? entry.id : undefined;
  const ability = entry.kind === 'ability' || entry.kind === 'artifact';
  const roster = entry.kind === 'clan' || entry.kind === 'organization' || entry.kind === 'team';

  const toc = [
    ...sections,
    ...(links.length ? [{ key: 'links', label: 'Connections' }] : []),
    ...(hasDossierSources(entry.id, spoilers) ? [{ key: 'refs', label: 'Where to read it' }] : []),
  ];

  return (
    <article className="b-page b-entry" aria-labelledby="b-entry-title">
      <EntryHeader entry={entry} saved={saved} onSave={() => toggleSaved(entry.id)}>
        {network ? <BLinkButton action={{ label: 'Character Network', to: b({ screen: 'network', id: network }) }} variant="ghost" /> : null}
      </EntryHeader>
      <span id="b-entry-title" hidden>{entry.name}</span>

      <div className="b-entry__body">
        <div className="b-entry__main">
          <section className="b-prose b-entry__overview" aria-label="Overview">
            <Tags entry={entry} />
            {overview.map((p, i) => <p key={i} className={i === 0 ? 'b-lead' : 'b-body b-ice'}>{p.text}</p>)}
            {hiddenParas > 0 ? <HiddenLine text={hiddenText(hiddenParas)} /> : null}
          </section>

          {ability ? <AbilityBody entry={entry} /> : null}
          {roster ? <Roster entry={entry} /> : null}
          {entry.kind === 'era' ? <EraEvents entry={entry} /> : null}

          <DossierBody id={entry.id} />

          <Connections entry={entry} links={links} network={network} />

          <DossierSources id={entry.id} />
        </div>

        <aside className="b-entry__aside" aria-label="Quick reference">
          {facts.length ? (
            <section aria-labelledby="b-facts">
              <SectionHeader index="DATA" title="At a glance" id="b-facts" level={3} />
              <Panel className="b-specs">{facts.map((f, i) => <SpecRow key={i} fact={f} />)}</Panel>
            </section>
          ) : null}
          {entry.place ? <AtlasLocator entry={entry} /> : null}
          {toc.length > 1 ? (
            <nav aria-label="On this page" className="b-toc">
              <p className="b-label b-muted">On this page</p>
              <ol>{toc.map((t) => <li key={t.key}><a href={`#${t.key}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.key)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{t.label}</a></li>)}</ol>
            </nav>
          ) : null}
          {entry.canonical ? <CrossUniverse entry={entry} /> : null}
        </aside>
      </div>
    </article>
  );
}

function Tags({ entry }: { entry: BorutoEntry }) {
  return (
    <div className="b-tags">
      {entry.era ? <MonoTag tone="accent">{ERA_LABEL[entry.era]}</MonoTag> : null}
      {entry.sources.filter((s) => !entry.era || SOURCE_LABEL[s] !== ERA_LABEL[entry.era]).map((s) => <MonoTag key={s}>{SOURCE_LABEL[s]}</MonoTag>)}
    </div>
  );
}

export function SpecRow({ fact }: { fact: BorutoFact }) {
  return <div className="b-spec"><span className="b-mono-sm b-muted">{fact.label}</span><span className="b-small">{fact.value}</span></div>;
}

/* Kind-specific bodies */

function AbilityBody({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const a = entry.ability;
  const profile = visible(a?.profile, spoilers);
  const mechanism = visible(a?.mechanism, spoilers);
  const limits = visible(a?.limits, spoilers);
  const users = usersOf(entry, spoilers);
  const karma = a?.type === 'karma';
  return (
    <>
      {profile.length ? (
        <section className="b-esec">
          <SectionHeader index="SPEC" title={karma ? 'Profile of the seal' : 'Classification'} />
          <Panel className="b-specs">{profile.map((f, i) => <SpecRow key={i} fact={f} />)}</Panel>
        </section>
      ) : null}
      {mechanism.length ? (
        <section className="b-esec">
          <SectionHeader index="MECH" title={karma ? 'How the Karma works' : 'How it works'} />
          <ol className="b-steps">{mechanism.map((m, i) => <li key={i}><span className="b-steps__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><p className="b-body b-ice">{m.text}</p></li>)}</ol>
        </section>
      ) : null}
      {limits.length ? (
        <section className="b-esec">
          <SectionHeader index="COST" title="Costs and limits" />
          <ul className="b-limits">{limits.map((l, i) => <li key={i} className="b-small b-ice">{l.text}</li>)}</ul>
        </section>
      ) : null}
      {users.length ? (
        <section className="b-esec">
          <SectionHeader index="USERS" title={karma ? 'Bearers' : 'Known users'} />
          <LinkGroup>{users.map((u) => <LinkRow key={u.entry.id} entry={u.entry} note={u.note} showType={u.entry.kind !== 'character'} contextEra={entry.era} />)}</LinkGroup>
        </section>
      ) : null}
    </>
  );
}

function Roster({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const members = membersOf(entry, spoilers).sort((x, y) => Number(y.type === 'leader') - Number(x.type === 'leader'));
  const hidden = (entry.links ?? []).filter((l) => (l.type === 'member' || l.type === 'leader') && borutoEntry(l.to)?.kind === 'character').length - members.filter((m) => !m.inverse).length;
  if (!members.length && hidden <= 0) return null;
  return (
    <section className="b-esec">
      <SectionHeader index="ROSTER" title="Members and leadership" />
      {members.length ? (
        <LinkGroup>{members.map((m) => <LinkRow key={m.entry.id} entry={m.entry} note={m.note} trailing={m.type === 'leader' ? 'Leader' : undefined} showType={false} contextEra={entry.era} />)}</LinkGroup>
      ) : null}
      {hidden > 0 ? <HiddenLine text={`${hidden} more ${hidden === 1 ? 'member' : 'members'} beyond your progress`} /> : null}
    </section>
  );
}

function AtlasLocator({ entry }: { entry: BorutoEntry }) {
  const id = atlasIdOf(entry);
  return (
    <section aria-labelledby="b-where">
      <SectionHeader index="ATLAS" title="Where it lies" id="b-where" level={3} />
      {id ? <MiniAtlas placeId={id} width={320} height={190} caption={entry.place!.region} /> : (
        <p className="b-hidden b-small b-muted">{entry.place!.region}. Its position on the shared map is not documented yet.</p>
      )}
    </section>
  );
}

function EraEvents({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const items = timeline(spoilers, entry.era);
  if (!items.length) return null;
  return (
    <section className="b-esec">
      <SectionHeader index="EVENTS" title="In this period" action={{ label: 'Chronicle', to: b({ screen: 'chronicle', ...(entry.era ? { era: entry.era } : {}) }) }} />
      <div className="b-grid b-grid--rows">
        {items.map((t) => (t.locked ? <LockedCard key={t.entry.id} compact hint={unlockHint(t.entry.gate)} /> : <EntryRow key={t.entry.id} entry={t.entry} />))}
      </div>
    </section>
  );
}

const FOLD_AFTER = 6;
const FOLDED = 5;

function Connections({ entry, links, network }: { entry: BorutoEntry; links: Connection[]; network?: string }) {
  if (!links.length) return null;
  const groups = groupConnections(links);
  return (
    <section className="b-esec" id="links" aria-labelledby="links-h">
      <SectionHeader index="LINKS" title="Connections" kanji="縁" id="links-h"
        lead={`${links.length} ${links.length === 1 ? 'link' : 'links'} in ${groups.length} ${groups.length === 1 ? 'group' : 'groups'}`}
        action={network ? { label: 'Network', to: b({ screen: 'network', id: network }) } : undefined} />
      <div className="b-linkgroups">
        {groups.map((g) => {
          const showType = !g.items.every((l) => l.entry.kind === 'character') && !g.items.every((l) => l.entry.kind === 'event');
          return <ConnectionGroup key={g.label} label={g.label} items={g.items} showType={showType} contextEra={entry.era} />;
        })}
      </div>
    </section>
  );
}

function ConnectionGroup({ label, items, showType, contextEra }: { label: string; items: Connection[]; showType: boolean; contextEra: BorutoEntry['era'] }) {
  const [open, setOpen] = useState(false);
  const folds = items.length > FOLD_AFTER;
  const shown = folds && !open ? items.slice(0, FOLDED) : items;
  return (
    <div className="b-stack" style={{ gap: 0 }}>
      <LinkGroup label={label} count={items.length}>
        {shown.map((l) => <LinkRow key={l.entry.id} entry={l.entry} note={l.note} showType={showType} contextEra={contextEra} />)}
      </LinkGroup>
      {folds ? (
        <button type="button" className="b-fold" aria-expanded={open} onClick={() => setOpen((o) => !o)}
          aria-label={open ? `Show fewer ${label.toLowerCase()}` : `Show all ${items.length} ${label.toLowerCase()}`}>
          {open ? 'Show fewer' : `Show all ${items.length}`}<Icon name={open ? 'up' : 'down'} size={13} />
        </button>
      ) : null}
    </div>
  );
}

/** Deliberate cross-universe link, offered only if the Naruto settings reveal the record (universe/access). */
function CrossUniverse({ entry }: { entry: BorutoEntry }) {
  const naruto = useUser((s) => s.progress);
  const ref = narutoCounterpart(entry, naruto, getVisibleEntity)?.ref;
  if (!ref) return null;
  return (
    <Link to={recordRoute(ref)} className="b-cross" aria-label={`Open ${entry.name} in the Naruto universe`}>
      <span className="b-cross__kanji" aria-hidden="true">忍</span>
      <span className="b-stack" style={{ gap: 2, flex: 1 }}>
        <span className="b-mono-sm b-muted">Same identity · Naruto universe</span>
        <span className="b-strong">See {entry.name} in the Naruto archive</span>
      </span>
      <Icon name="arrow" size={16} />
    </Link>
  );
}

function Locked({ entry }: { entry: BorutoEntry }) {
  const hint = unlockHint(entry.gate);
  return (
    <div className="b-page b-page--narrow b-locked-page">
      <LockedCard hint={hint} />
      <h1 className="b-heading">Beyond your progress</h1>
      <p className="b-body b-muted">This entry is hidden by spoiler protection. It opens once you have reached {hint || 'its reveal'}.</p>
      <BLinkButton action={{ label: 'Spoiler settings', to: b({ screen: 'spoilers' }) }} icon="eye" />
    </div>
  );
}
