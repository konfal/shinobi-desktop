import { useState, type FormEvent } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { allChapterSummaries, arcViews, chapterSummary, editorialChapters, listChapters, PARTS } from '@/database/manga/archive';
import { isChapterRevealed } from '@/database/manga/visibility';
import { parseJump } from '@/features/manga/browse';
import '@/features/manga/finder';
import { viewTrail } from '@/features/manga/progress';
import { selectTrail, useMangaTrail } from '@/features/manga/store';
import { visibleBookmarks } from '@/features/manga/reader/bookmarks';
import { useUser } from '@/store/user';

import { Link, navigate } from '../../router/router';
import { Button } from '../../ui/Button';
import { EditorialLabel, SectionHeader } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';

import { arcRoute, chapterRoute, Numeral, SealMark, Shelf, type ShelfCell } from './kit';

/**
 * The Manga Archive home (mobile ArchiveScreen). Same content and order —
 * continue, jump or ask the Finder, the whole manga, parts — laid out as a
 * reading desk: the shelf and parts on the left, the reader's own trail
 * (bookmarks, recent chapters and arcs, turning points) in a side column.
 */
export function MangaArchiveScreen() {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const trail = selectTrail(useMangaTrail());
  const [jump, setJump] = useState('');
  const [jumpError, setJumpError] = useState<string | null>(null);

  const visible = listChapters(progress);
  const arcs = arcViews(progress);
  const view = viewTrail(trail, progress, (id) => arcs.some((a) => a.id === id));
  const saved = visibleBookmarks(view.bookmarks, progress);
  const bookmarks = new Set(saved.filter((b) => b.kind === 'chapter').map((b) => b.chapter));
  const cells = new Map<number, ShelfCell>();
  for (const s of visible) cells.set(s.number, { n: s.number, depth: s.completeness, explored: view.isExplored(s.number), bookmarked: bookmarks.has(s.number), title: s.title });
  const continueAt = view.continueAt ? chapterSummary(view.continueAt) : undefined;
  const turning = editorialChapters()
    .filter((c) => c.narrativeImportance >= 5 && c.events.some((e) => e.importance === 'critical') && isChapterRevealed(c.number, progress))
    .map((c) => c.number);
  const parts = PARTS.map((p) => ({ ...p, visible: visible.filter((c) => c.part === p.id).length })).filter((p) => p.visible > 0);

  const submitJump = (e: FormEvent) => {
    e.preventDefault();
    const n = parseJump(jump);
    if (n === null) {
      setJumpError(null);
      // Not a number: search titles and arcs in Browse, as on mobile.
      if (jump.trim()) navigate({ name: 'manga-browse', params: { text: jump.trim() } });
      return;
    }
    if (!isChapterRevealed(n, progress)) { setJumpError(`Chapter ${n} is beyond your spoiler setting.`); return; }
    setJumpError(null); setJump('');
    navigate(chapterRoute(n));
  };

  return (
    <div className="page manga">
      <header className="page-head manga-head">
        <span className="manga-head__kanji" aria-hidden="true">漫画</span>
        <EditorialLabel>Manga Archive</EditorialLabel>
        <h1 className="title">The Manga Archive</h1>
        <p className="body secondary page-head__lead">Every chapter of Naruto, from the first to the 700th, with written explanations of what happens and why it matters.</p>
        <p className="manga-head__count"><span className="numeral" data-size="hero">{allChapterSummaries().length}</span><span className="small secondary">{`chapters in two parts and ${arcViews({ mode: 'full' }).length} arcs`}</span></p>
      </header>

      <div className="manga-desk">
        <div className="manga-desk__main">
          <div className="manga-tools">
            {continueAt ? (
              <Link to={chapterRoute(continueAt.number)} className="manga-continue">
                <Numeral n={continueAt.number} />
                <span className="manga-continue__text">
                  <span className="caption accent-2">Continue exploring</span>
                  <span className="subheading">{continueAt.title ?? 'Untitled'}</span>
                  <span className="caption muted">{continueAt.arcTitle}</span>
                </span>
                <Icon name="arrow" size={18} />
              </Link>
            ) : null}
            <form className="manga-jump" onSubmit={submitJump}>
              <label className="field">
                <span className="manga-jump__hash" aria-hidden="true">#</span>
                <input value={jump} onChange={(e) => { setJump(e.target.value); setJumpError(null); }} placeholder="Chapter number or title" aria-label="Go to a chapter by number or title" />
                <button type="submit" className="icon-btn" aria-label="Go"><Icon name="arrow" size={16} /></button>
              </label>
              {jumpError ? <p className="caption estimate" role="status">{jumpError}</p> : null}
            </form>
            <Link to={{ name: 'manga-finder' }} className="manga-finder-door">
              <Icon name="spark" size={20} />
              <span><span className="subheading">Find any moment</span><span className="caption secondary">Describe a scene in your own words and get the chapter</span></span>
              <Icon name="arrow" size={16} />
            </Link>
          </div>

          <section aria-labelledby="shelf-title">
            <SectionHeader title="The whole manga" id="shelf-title" caption="One square per chapter, one band per arc. Hover a square for its title; click it to open the chapter, or the arc name to open the arc." />
            {visible.length ? <Shelf arcs={arcs} cells={cells} lockedCount={700 - visible.length} /> : <EmptyState kanji="護" title="No chapters at your spoiler setting" />}
          </section>

          <section aria-labelledby="parts-title">
            <SectionHeader title="Parts" id="parts-title" action={<Link to={{ name: 'manga-browse' }} className="btn btn--quiet">Browse every chapter <Icon name="arrow" size={14} /></Link>} />
            <div className="parts-grid">
              {parts.map((p) => (
                <Link key={p.id} to={{ name: 'manga-browse', params: { part: p.id } }} className="part-card">
                  <span className="jp-small muted">{p.kanji}</span>
                  <span className="subheading">{p.label}</span>
                  <span className="caption secondary">{`Chapters ${p.range[0]}–${p.range[1]}`}</span>
                  <span className="caption muted">{p.blurb}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="manga-desk__side" aria-label="Your trail">
          <TrailList title="Bookmarked" empty="Bookmark chapters, moments or Finder results and they gather here."
            items={saved.map((b, i) => ({ key: `${b.kind}-${b.chapter}-${'eventId' in b ? b.eventId : ''}${'query' in b ? i : ''}`, n: b.chapter, moment: b.kind === 'event' ? b.eventId : undefined, note: b.kind === 'event' ? b.title : b.kind === 'result' && b.query ? `From “${b.query}”` : undefined, seal: true }))} />
          {view.recentChapters.length ? <TrailList title="Recently explored" items={view.recentChapters.map((n) => ({ key: String(n), n }))} /> : null}
          {view.recentArcs.length ? (
            <section className="panel">
              <span className="label muted panel__label">Arcs you opened recently</span>
              <div className="chips">
                {view.recentArcs.map((id) => { const a = arcs.find((x) => x.id === id)!; return <Link key={id} to={arcRoute(id)} className="arc-chip"><span className="jp-small">{a.kanji}</span>{a.title}</Link>; })}
              </div>
            </section>
          ) : null}
          {turning.length ? <TrailList title="Turning points" caption="Chapters whose breakdowns record a series-defining event." items={turning.map((n) => ({ key: String(n), n }))} /> : null}
        </aside>
      </div>
    </div>
  );
}

function TrailList({ title, caption, empty, items }: { title: string; caption?: string; empty?: string; items: { key: string; n: number; moment?: string; note?: string; seal?: boolean }[] }) {
  const [all, setAll] = useState(false);
  return (
    <section className="panel">
      <span className="label muted panel__label">{title}</span>
      {caption ? <p className="caption muted">{caption}</p> : null}
      {items.length ? (
        <div className="mini-list">
          {items.slice(0, all ? undefined : 12).map((it) => {
            const s = chapterSummary(it.n);
            if (!s) return null;
            return (
              <Link key={it.key} to={chapterRoute(it.n, it.moment)} className="mini-chapter">
                <Numeral n={it.n} size="mini" />
                <span className="mini-chapter__text">
                  <span className="mini-chapter__title">{s.title ?? 'Untitled'}</span>
                  <span className="caption muted">{it.note ?? s.arcTitle}</span>
                </span>
                {it.seal ? <SealMark /> : null}
              </Link>
            );
          })}
        </div>
      ) : <p className="caption secondary">{empty}</p>}
      {items.length > 12 && (
        <Button variant="quiet" iconAfter={all ? 'up' : 'down'} aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : 'Show all ' + items.length}
        </Button>
      )}
    </section>
  );
}
