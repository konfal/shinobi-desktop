import { useEffect } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { arcViews, getArc, listChapters, PARTS } from '@/database/manga/archive';
import { arcProgress, isBookmarked } from '@/features/manga/progress';
import { selectTrail, useMangaTrail } from '@/features/manga/store';
import { useUser } from '@/store/user';

import { LinkButton } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { EmptyState } from '../../ui/States';

import { ChapterRow, chapterRoute } from './kit';

/** One arc (mobile ArcScreen): premise, range, the reader's progress through it, and its chapters. */
export function MangaArcScreen({ id }: { id: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const trail = selectTrail(useMangaTrail());
  const openArc = useMangaTrail((s) => s.openArc);
  const arc = getArc(id);
  const view = arcViews(progress).find((a) => a.id === id);
  useEffect(() => { if (view) openArc(id); }, [id, !!view]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!arc) return <div className="page"><EmptyState kanji="迷" title="No such arc" action={<LinkButton to={{ name: 'manga' }}>Back to the archive</LinkButton>} /></div>;
  if (!view) return <div className="page"><EmptyState kanji="護" title="This arc is beyond your spoiler setting" action={<LinkButton to={{ name: 'settings' }} variant="ghost" icon="lock">Spoiler protection</LinkButton>} /></div>;

  const chapters = listChapters(progress).filter((c) => c.arcId === id);
  const p = arcProgress(trail, arc.range, progress);
  const part = PARTS.find((x) => x.id === arc.part)!;
  const firstUnexplored = chapters.find((c) => !trail.explored[c.number]);
  const hidden = view.count - view.revealed;
  const pct = p.visible ? Math.round((p.explored / p.visible) * 100) : 0;

  return (
    <div className="page manga">
      <div className="arc-layout">
        <header className="arc-head">
          <span className="arc-head__kanji" aria-hidden="true">{arc.kanji}</span>
          <EditorialLabel>{`${part.label} · chapters ${arc.range[0]}–${arc.range[1]}`}</EditorialLabel>
          <h1 className="title">{arc.title}</h1>
          {arc.premise ? <p className="body secondary">{arc.premise}</p> : null}
          <dl className="arc-stats">
            <div><dt className="caption muted">chapters</dt><dd className="arc-stats__v">{view.count}</dd></div>
            <div><dt className="caption muted">with a written breakdown</dt><dd className="arc-stats__v">{view.authored}</dd></div>
            <div><dt className="caption muted">{`of ${p.visible} explored`}</dt><dd className="arc-stats__v">{p.explored}</dd></div>
          </dl>
          <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${p.explored} of ${p.visible} chapters explored`}>
            <span className="meter__fill" style={{ width: `${pct}%` }} />
          </div>
          {firstUnexplored ? (
            <LinkButton to={chapterRoute(firstUnexplored.number)} iconAfter="arrow">
              {p.explored ? `Pick up at chapter ${firstUnexplored.number}` : `Start with chapter ${firstUnexplored.number}`}
            </LinkButton>
          ) : null}
          {arc.convention === 'shinobi' ? <p className="caption muted">{`Arc boundary set by SHINOBI: ${arc.source ?? ''}`}</p>
            : arc.source ? <p className="caption muted">Chapter range as given in the official databooks.</p> : null}
          {hidden > 0 ? <p className="caption muted">{`${hidden} chapters of this arc are beyond your spoiler setting.`}</p> : null}
          <LinkButton to={{ name: 'manga-browse', params: { arc: arc.id } }} variant="quiet" icon="outline">Filter this arc in Browse</LinkButton>
        </header>
        <section className="chapter-list" aria-label={`Chapters of ${arc.title}`}>
          {chapters.map((s) => <ChapterRow key={s.number} s={s} showArc={false} explored={!!trail.explored[s.number]} bookmarked={isBookmarked(trail, { kind: 'chapter', chapter: s.number })} />)}
        </section>
      </div>
    </div>
  );
}
