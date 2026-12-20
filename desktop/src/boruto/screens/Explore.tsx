import { ChapterDiscovery } from '../chapters/Discovery';
import { chapterMatches, libraryQuery } from '@/boruto/content/chapters/discovery';
import { ChapterLine } from '../chapters/Peek';
import { useMemo, useState } from 'react';

import { CATEGORY_META } from '@/boruto/explore/categoryMeta';
import { archive, ARCHIVE_CATEGORIES, CATEGORY_LABEL, isArchiveCategory, searchGrouped, type ArchiveCategory, type SearchGroup } from '@/boruto/content/repository';
import { c } from '@/boruto/design/tokens';
import { useBoruto } from '@/boruto/store';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { ArchiveEmblem, EmblemGlyph } from '../ui/ArchiveEmblem';
import { EntryRow } from '../ui/Cards';
import { BEmpty, PageHead } from '../ui/Kit';
import { SearchField } from '../ui/SearchField';

/**
 * Explore: the encyclopedia's index (phone: ExploreScreen). Seven archives,
 * each with the filters that suit it; no mixed "All", no Events archive
 * (events live in the Chronicle). Typing searches everything, and results
 * come back grouped by category, each group one click from its archive.
 */
const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

export function BorutoExplore() {
  const spoilers = useBoruto((s) => s.spoilers);
  const pushSearch = useBoruto((s) => s.pushSearch);
  const [query, setQuery] = useState<string>(() => history.state?.borutoExplore ?? '');

  const counts = useMemo(() => Object.fromEntries(ARCHIVE_CATEGORIES.map((k) => {
    const r = archive({ category: k }, spoilers);
    return [k, { open: r.open.length, locked: r.locked }];
  })) as Record<ArchiveCategory, { open: number; locked: number }>, [spoilers]);
  const total = ARCHIVE_CATEGORIES.reduce((n, k) => n + counts[k].open, 0);
  const groups = useMemo(() => (query.trim() ? searchGrouped(query, spoilers) : null), [query, spoilers]);
  const chapters = useMemo(() => chapterMatches(query, spoilers), [query, spoilers]);

  return (
    <div className="b-page b-page--narrow" onClickCapture={e => {
      if (e.target instanceof Element && e.target.closest('a')) {
        history.replaceState({ ...history.state, borutoExplore: query }, '');
      }
    }}>
      <PageHead eyebrow="Archive · 記録庫" title="Explore" lead={`${total} entries across ${ARCHIVE_CATEGORIES.length} archives, at your progress.`}>
        <SearchField value={query} onChange={setQuery} onSubmit={() => pushSearch(query)} autoFocus
          placeholder="Search names, aliases, chapters…" label="Search the whole Boruto encyclopedia" />
      </PageHead>

      {groups ? (
        <section aria-label="Search results" className="b-stack" style={{ gap: 28 }}>
          {libraryQuery(query) && <ChapterDiscovery compact />}
          {chapters.length > 0 && <ul className="b-chlines">{chapters.map(({ chapter }) => <li key={chapter.id} onClickCapture={() => pushSearch(query)}><ChapterLine chapter={chapter} progress={spoilers} /></li>)}</ul>}
          {groups.length ? groups.map((g) => <ResultGroup key={g.category} group={g} query={query} onOpen={() => pushSearch(query)} />) : chapters.length || libraryQuery(query) ? null : (
            <BEmpty kanji="探" title="Nothing matches" body="Try another spelling, a nickname or the Japanese name. Entries beyond your progress are never searched."
              action={{ label: 'Spoiler settings', to: b({ screen: 'spoilers' }) }} />
          )}
        </section>
      ) : (
        <>
          <ChapterDiscovery compact />
          <section aria-labelledby="b-index">
            <div className="b-indexhead"><h2 className="b-label b-muted" id="b-index">Index</h2><span className="b-mono-sm b-faint">索引</span></div>
            <ol className="b-index">
              {ARCHIVE_CATEGORIES.map((k, i) => {
                const m = CATEGORY_META[k];
                const { open, locked } = counts[k];
                return (
                  <li key={k}>
                    <Link to={b({ screen: 'archive', category: k })} className="b-indexrow" aria-label={`${m.title}. ${m.description} ${open} entries.`}>
                      <span className="b-indexrow__kanji" aria-hidden="true">{m.kanji}</span>
                      <ArchiveEmblem category={k} />
                      <span className="b-indexrow__text">
                        <span className="b-indexrow__title"><span className="b-mono-sm b-accent">{String(i + 1).padStart(2, '0')}</span><span className="b-subheading">{m.title}</span></span>
                        <span className="b-small b-muted">{m.description}</span>
                        <span className="b-indexrow__count">
                          <span className="b-mono-sm b-ice">{open} {open === 1 ? 'entry' : 'entries'}</span>
                          {locked ? <><Icon name="lock" size={11} className="b-faint" /><span className="b-mono-sm b-faint">{locked} beyond progress</span></> : null}
                        </span>
                      </span>
                      <Icon name="arrow" size={16} className="b-row__go" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
          <div className="b-grid">
            <Link to={b({ screen: 'chronicle' })} className="b-powers" aria-label="Open the Chronicle, the Boruto timeline">
              <ArchiveEmblem category="events" size={40} />
              <span className="b-setup__text"><span className="b-strong">Looking for when, rather than what?</span><span className="b-small b-muted">The Chronicle tells the story in order, era by era.</span></span>
              <Icon name="arrow" size={16} className="b-accent" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function ResultGroup({ group, query, onOpen }: { group: SearchGroup; query: string; onOpen: () => void }) {
  const title = CATEGORY_LABEL[group.category];
  const archiveOf = isArchiveCategory(group.category) ? group.category : undefined;
  const to = archiveOf ? b({ screen: 'archive', category: archiveOf, q: query.trim() }) : b({ screen: 'chronicle', q: query.trim() });
  return (
    <section aria-label={`${title}, ${group.total}`} className="b-stack">
      <div className="b-grouphead">
        <EmblemGlyph category={group.category} size={18} tint={c.lightBlue} />
        <h3 className="b-label b-ice">{title} · {group.total}</h3>
        <Link to={to} className="b-action" onClick={onOpen}
          aria-label={archiveOf ? `See all ${group.total} ${title} matching ${query}` : `Search the Chronicle for ${query}`}>
          <span className="b-mono-sm">{group.total > group.hits.length ? `All ${group.total}` : archiveOf ? 'Open archive' : 'In the Chronicle'}</span><Icon name="arrow" size={12} />
        </Link>
      </div>
      <div className="b-grid b-grid--rows" onClickCapture={onOpen}>
        {group.hits.map((h) => <EntryRow key={h.entry.id} entry={h.entry} note={h.matched !== h.entry.name ? `Matched “${h.matched}”` : undefined} />)}
      </div>
    </section>
  );
}
