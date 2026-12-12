import { useEffect, useMemo, useRef, useState } from 'react';

import { ROW_LAYOUT } from '@/boruto/ui/artPresentation';
import { content, useContentVersion } from '@/database/contentStore';
import { listArchive, listCharacters, listJutsu, refOf, sortForBrowsing, type AnyEntity } from '@/database/repository';
import type { ArchiveEntry } from '@/database/types';
import { normalize } from '@/features/search/search';
import { useUser } from '@/store/user';

import { keyOf } from '../lib/entities';
import { Link } from '../router/router';
import { ARCHIVE_SECTIONS, type ArchiveSection, type Route } from '../router/routes';
import { SECTION_META } from '../shell/meta';
import { Button } from '../ui/Button';
import { EditorialLabel } from '../ui/Editorial';
import { EntityCard } from '../ui/EntityCard';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../ui/States';

type ArchiveKind = ArchiveEntry['kind'];
interface Group { label: string; items: AnyEntity[]; total: number }

/** Same groups as the mobile Archives tab, so both platforms file records alike. */
function groupsFor(section: ArchiveSection, progress: ReturnType<typeof useUser.getState>['progress']): Group[] {
  const s = content().snapshot;
  const archive = (kind: ArchiveKind, label: string): Group => ({ label, items: listArchive(kind, progress), total: s.archive.filter((a) => a.kind === kind).length });
  switch (section) {
    case 'characters': return [{ label: 'Shinobi', items: listCharacters(progress), total: s.characters.length }];
    case 'jutsu': return [{ label: 'Techniques', items: listJutsu(progress), total: s.jutsu.length }];
    case 'clans': return [archive('clan', 'Clans'), archive('organization', 'Organizations')];
    // Events are browsed in the Timeline only; they are not listed a second time here.
    case 'history': return [archive('village', 'Villages'), archive('location', 'Lands & locations'), archive('era', 'Historical eras')];
  }
}

export function ArchivesScreen({ section }: { section: ArchiveSection }) {
  const progress = useUser((s) => s.progress);
  const version = useContentVersion();
  const [filter, setFilter] = useState('');
  const meta = SECTION_META[section];
  // Filters belong to one archive; switching section starts clean.
  useEffect(() => { setFilter(''); }, [section]);

  const groups = useMemo(() => groupsFor(section, progress).map((g) => ({ ...g, items: sortForBrowsing(g.items) })), [section, progress, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = normalize(filter);
  const filtered = useMemo(() => (q
    ? groups.map((g) => ({ ...g, items: g.items.filter((e) => normalize(`${e.name} ${e.romaji ?? ''} ${e.tagline}`).includes(q)) }))
    : groups), [groups, q]);
  const visible = groups.reduce((n, g) => n + g.items.length, 0);
  const total = groups.reduce((n, g) => n + g.total, 0);
  const matches = filtered.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="page">
      <header className="page-head">
        <EditorialLabel>{`Archives · ${meta.kanji}`}</EditorialLabel>
        <h1 className="title">{meta.label}</h1>
        <p className="body secondary page-head__lead">{meta.blurb}</p>
        <ArchiveDoor to={{ name: 'battles' }} kanji="戦" tone="seal" label="Battles" title="Battle Intelligence"
          blurb="How the fights were fought: tactics, techniques and what they changed." />
        <nav className="tabs" aria-label="Archive sections">
          {ARCHIVE_SECTIONS.map((s) => (
            <Link key={s} to={{ name: 'archives', section: s }} className="tab" aria-current={s === section ? 'page' : undefined}>
              <span className="jp-small" aria-hidden="true">{SECTION_META[s].kanji}</span>{SECTION_META[s].label}
            </Link>
          ))}
        </nav>
        <div className="toolbar">
          <label className="field">
            <Icon name="search" size={16} />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={`Filter ${meta.label.toLowerCase()} by name`} aria-label={`Filter ${meta.label}`} spellCheck={false} />
            {filter ? <button type="button" className="icon-btn" aria-label="Clear filter" onClick={() => setFilter('')}><Icon name="close" size={14} /></button> : null}
          </label>
          <p className="caption secondary toolbar__count" aria-live="polite">
            {q ? `${matches} of ${visible} records match` : `${visible.toLocaleString()} records`}
            {visible < total ? ` · ${(total - visible).toLocaleString()} hidden by spoiler protection` : ''}
          </p>
        </div>
      </header>

      {/* Events are browsed in the Living Timeline; History opens on the way there (phone: TimelineDoor). */}
      {section === 'history' ? (
        <ArchiveDoor to={{ name: 'timeline' }} kanji="史" label="Historical events" title="The Living Timeline"
          blurb="Every event, era by era, in the order the story tells them." />
      ) : null}
      {matches === 0 ? (
        q ? (
          <EmptyState kanji="無" title={`No ${meta.label.toLowerCase()} match “${filter.trim()}”`}
            action={<Button variant="ghost" onClick={() => setFilter('')}>Clear the filter</Button>}>
            The filter looks at names and taglines. Global search (Ctrl+K) also matches aliases and Japanese names.
          </EmptyState>
        ) : (
          <EmptyState kanji="護" title="Nothing here yet at your spoiler setting">
            Records in this archive appear as you reach them. You can move your setting forward in Spoiler protection.
          </EmptyState>
        )
      ) : filtered.filter((g) => g.items.length).map((g) => <GroupGrid key={`${section}-${g.label}`} group={g} showHeading={filtered.length > 1} />)}
    </div>
  );
}

/** A way out of the Archives to a place that browses a kind differently (phone: BattleDoor, TimelineDoor). */
function ArchiveDoor({ to, kanji, tone, label, title, blurb }: { to: Route; kanji: string; tone?: 'seal'; label: string; title: string; blurb: string }) {
  return (
    <Link to={to} className="archive-door" data-tone={tone} aria-label={`${label}: ${title}`}>
      <span className="jp-small archive-door__kanji" aria-hidden="true">{kanji}</span>
      <span className="archive-door__text">
        <span className="label muted">{label}</span>
        <span className="subheading">{title}</span>
        <span className="small secondary">{blurb}</span>
      </span>
      <Icon name="arrow" size={14} />
    </Link>
  );
}

const PAGE = 60;

/** Renders a long list in steps as it scrolls into view, so 500+ portraits never load at once. */
function GroupGrid({ group, showHeading }: { group: Group; showHeading: boolean }) {
  const [count, setCount] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);
  const more = count < group.items.length;
  useEffect(() => { setCount(PAGE); }, [group.items]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setCount((c) => c + PAGE);
    }, { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [more, count]);
  return (
    <section className="archive-group" aria-label={group.label}>
      {showHeading ? (
        <h2 className="archive-group__head"><span className="label">{group.label}</span><span className="caption muted">{group.items.length}</span></h2>
      ) : null}
      {/* Each group lists one kind, so its columns fit that kind's picture frame. */}
      <div className="card-grid" data-layout={group.items[0] ? ROW_LAYOUT[refOf(group.items[0]).kind] : undefined}>
        {group.items.slice(0, count).map((e) => <EntityCard key={keyOf(e)} entity={e} showKind={false} composed />)}
      </div>
      {more ? <div ref={sentinel} className="archive-group__more"><span className="caption muted">{`Showing ${count} of ${group.items.length}`}</span></div> : null}
    </section>
  );
}
