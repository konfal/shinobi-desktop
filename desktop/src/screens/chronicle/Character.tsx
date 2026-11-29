import { useEffect, useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { currentRank, isInformative, PERIOD_LABEL, rankLabel, rankQualifier } from '@/database/ranks';
import { getCharacter, getVisibleEntity } from '@/database/repository';
import type { Character } from '@/database/types';
import { chronicleStatus, intersections, journey, MODES, STATUS_LABEL, type JourneyMode } from '@/features/chronicle/engine';
import { COVERAGE, rosterEntry } from '@/features/chronicle/roster';
import { useChronicle } from '@/features/chronicle/store';
import { isFactRevealed, reveal } from '@/features/spoilers/spoilers';
import { CATEGORY, type HistoryCategory } from '@/features/timeline/engine/history';
import { useEntityVisit } from '@/hooks/useEntityVisit';
import { useUser } from '@/store/user';

import { elementStyle } from '../../design/theme';
import { Link } from '../../router/router';
import { Art } from '../../ui/Art';
import { LinkButton } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { RecordActions } from '../timeline/shared';
import { ChronicleSealed } from './Event';
import { CoverageTag, MilestoneRow, ModeSwitch, StatusTag } from './kit';
import { SaveToJournal } from '../../ui/SaveToJournal';

type Tab = 'journey' | 'intersections' | 'development' | 'status';
const TABS: { key: Tab; label: string }[] = [
  { key: 'journey', label: 'Journey' }, { key: 'intersections', label: 'Intersections' },
  { key: 'development', label: 'Development' }, { key: 'status', label: 'Sources & status' },
];

/**
 * A character's Chronicle: the journey as a vertical timeline in three
 * views, journeys that cross it, and the Chronicle's sources and status.
 * Reopens on the last milestone the reader opened.
 */
export function ChronicleCharacterScreen({ id }: { id: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const mode = useChronicle((s) => s.mode);
  const setMode = useChronicle((s) => s.setMode);
  const opened = useChronicle((s) => s.opened);
  const last = useChronicle((s) => s.lastMilestone[id]);
  const [tab, setTab] = useState<Tab>('journey');
  const [category, setCategory] = useState<HistoryCategory | null>(null);
  const [query, setQuery] = useState('');
  const j = useMemo(() => journey(id, mode, progress), [id, mode, progress]);
  useEffect(() => { if (j) opened(id); }, [id, !!j]); // eslint-disable-line react-hooks/exhaustive-deps
  useEntityVisit(j ? { kind: 'character', id } : null);

  // Keep the reader's place when the view changes or the Chronicle reopens.
  useEffect(() => {
    if (tab !== 'journey' || !last) return;
    const t = window.setTimeout(() => document.getElementById(`ms-${last}`)?.scrollIntoView({ block: 'center' }), 60);
    return () => window.clearTimeout(t);
  }, [mode, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!j) return <ChronicleSealed exists={!!rosterEntry(id) && !!getCharacter(id)} />;
  const q = query.trim().toLowerCase();
  const milestones = j.milestones.filter((m) => (!category || m.category === category) && (!q || m.event.name.toLowerCase().includes(q) || (m.note ?? '').toLowerCase().includes(q)));
  const c = j.character;
  const full = getVisibleEntity({ kind: 'character', id }, progress) as Character | undefined;
  const aliases = full ? reveal(full.aliases, progress) : [];
  const villageId = full?.village && isFactRevealed(full.village, progress) ? full.village.value : undefined;
  const clanId = full?.clan && isFactRevealed(full.clan, progress) ? full.clan.value : undefined;
  const place = [clanId && getVisibleEntity({ kind: 'clan', id: clanId }, progress)?.name, villageId && getVisibleEntity({ kind: 'village', id: villageId }, progress)?.name].filter(Boolean).join(' · ');
  const latestRank = full ? currentRank(full, progress) : undefined;
  const rankLine = latestRank && isInformative(latestRank) ? [rankLabel(latestRank), PERIOD_LABEL[latestRank.period], rankQualifier(latestRank)].filter(Boolean).join(' · ') : undefined;
  const status = chronicleStatus(id)!;
  const categories = [...new Set(j.milestones.map((m) => m.category).filter((x): x is HistoryCategory => !!x))];

  return (
    <article className="page chronicle chron-character" style={elementStyle(c.element)}>
      <header className="chron-person">
        <Art entity={{ kind: 'character', id }} placement="portrait" element={c.element} mark={c.nameJp} className="chron-person__art" eager credit />
        <div className="chron-person__copy">
          <EditorialLabel accent="var(--c-paper)">{`Chronicle · ${place || COVERAGE[j.entry.coverage].label}`}</EditorialLabel>
          <h1 className="hero-title">{c.name}</h1>
          {aliases.length ? <p className="small muted">{`Also known as ${aliases.slice(0, 4).join(', ')}`}</p> : null}
          <p className="body secondary">{c.tagline}</p>
          {rankLine ? <p className="caption muted">{`Rank · ${rankLine}`}</p> : null}
          <div className="chips"><CoverageTag coverage={j.entry.coverage} /><StatusTag status={status.status} /></div>
          <div className="row-actions">
            <LinkButton to={{ name: 'record', ref: { kind: 'character', id } }} variant="ghost" icon="profile">Character profile</LinkButton>
            <LinkButton to={{ name: 'chronicle-compare', a: id }} variant="ghost" icon="split">Compare</LinkButton>
            <SaveToJournal entity={{ kind: 'character', id }} />
          </div>
          <RecordActions entity={{ kind: 'character', id }} />
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="Chronicle sections">
        {TABS.map((t) => <button key={t.key} type="button" role="tab" className="tab" aria-selected={t.key === tab} aria-current={t.key === tab ? 'page' : undefined} onClick={() => setTab(t.key)}>{t.label}</button>)}
      </nav>

      {tab === 'journey' ? (
        <div className="chron-journey">
          <aside className="chron-journey__tools">
            <ModeSwitch mode={mode} onChange={(m: JourneyMode) => setMode(m)} />
            <p className="caption muted">{mode === 'key' && j.keyDerived ? 'Key moments: chosen automatically from the major events of this journey until an editor selects them.' : MODES[mode].note}</p>
            <label className="field field--search">
              <Icon name="search" size={16} />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search this journey" aria-label="Search this Chronicle" autoComplete="off" />
            </label>
            {categories.length > 1 ? (
              <div className="chips" role="group" aria-label="Category">
                <button type="button" className="toggle-chip" aria-pressed={!category} onClick={() => setCategory(null)}>All</button>
                {categories.map((k) => <button key={k} type="button" className="toggle-chip" aria-pressed={category === k} onClick={() => setCategory(category === k ? null : k)}>{CATEGORY[k].plural}</button>)}
              </div>
            ) : null}
          </aside>
          <div className="chron-journey__list">
            {milestones.length ? milestones.map((m) => <MilestoneRow key={m.id} m={m} characterId={id} mode={mode} current={m.id === last} />)
              : <p className="small muted">No milestone matches at your spoiler setting.</p>}
            {j.hidden ? <p className="small muted">{`${j.hidden} more ${j.hidden === 1 ? 'milestone is' : 'milestones are'} sealed until you read further.`}</p> : null}
            <p className="caption muted">Milestones are the Living Timeline’s canonical events this character takes part in. More of this Chronicle is still being researched — see Sources &amp; status.</p>
          </div>
        </div>
      ) : tab === 'intersections' ? <Intersections id={id} /> : tab === 'development' ? (
        <div className="panel chron-note">
          <span className="subheading">Not written yet</span>
          <p className="small secondary">Themes, turning points and changing motivations will appear here once they have been researched and written against the source. Nothing is generated to fill the space.</p>
        </div>
      ) : <Status id={id} />}
    </article>
  );
}

function Intersections({ id }: { id: string }) {
  const progress = useUser((s) => s.progress);
  const rows = intersections(id, progress);
  if (!rows.length) return <p className="small muted">No shared events with other Chronicles at your spoiler setting.</p>;
  return (
    <div className="chron-cross">
      <p className="caption muted">Journeys that cross this one: each shared event is the same canonical record in both Chronicles.</p>
      {rows.map((r) => (
        <Link key={r.character.id} to={{ name: 'chronicle-compare', a: id, b: r.character.id }} className="cross-row" style={elementStyle(r.character.element)}>
          <Art entity={{ kind: 'character', id: r.character.id }} placement="thumbnail" element={r.character.element} mark={r.character.nameJp?.slice(0, 1)} className="entity-line__art" />
          <span className="entity-line__text"><span className="subheading">{r.character.name}</span><span className="caption secondary">{r.shared.map((s) => s.event.name).join(' · ')}</span></span>
          <span className="caption chron-gold">{`${r.shared.length} shared`}</span>
        </Link>
      ))}
    </div>
  );
}

function Status({ id }: { id: string }) {
  const s = chronicleStatus(id)!;
  const rows: [string, string][] = [
    ['Coverage', COVERAGE[s.coverage].label],
    ['Status', s.status === 'researching' ? 'Researching — canonical milestones linked, Chronicle narrative not yet written' : STATUS_LABEL[s.status]],
    ['Milestones linked', `${s.milestones} canonical events`],
    ['Character perspectives written', String(s.perspectives)],
    ['Perspectives verified by an editor', String(s.verifiedPerspectives)],
    ['Linked events reviewed by an editor', `${s.reviewedEvents} of ${s.milestones}`],
    ['Themes and turning points', 'Not started'],
  ];
  return (
    <div className="chron-status">
      <dl className="facts">{rows.map(([k, v]) => <div key={k} className="facts__row"><dt className="label muted">{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="caption muted">Counts are read from the records and include milestones beyond your spoiler setting. Chapter references marked “needs review” have not yet been checked by an editor.</p>
    </div>
  );
}
