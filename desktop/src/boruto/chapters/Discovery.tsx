import { useMemo, useState } from 'react';
import { isChapterReached, SERIES, type BorutoChapter } from '@/boruto/content/chapters';
import { chapterArtRecordId } from '@/boruto/content/chapters/chapterArt';
import { chapterSpotlight } from '@/boruto/content/chapters/discovery';
import type { BorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';
import { useContentVersion } from '@/database/contentStore';
import { isUsable } from '@/database/media';
import { imageSrc } from '../../platform/images';
import { Link } from '../../router/router';
import { Icon } from '../../ui/Icon';
import { recordById } from './recordById';
import './discovery.css';

export function useChapterArt(chapter: BorutoChapter, progress: BorutoProgress) {
  useContentVersion();
  const reached = isChapterReached(chapter.series, chapter.number, progress);
  const art = reached && recordById(chapterArtRecordId(chapter.id, 'cover'));
  const src = art && (art.module != null || isUsable(art)) && isChapterReached(chapter.series, Math.max(chapter.number, art.gate?.manga ?? 0), progress) && imageSrc(art);
  return src && art ? { src, wide: (art.width ?? 0) > (art.height ?? 0), focus: art.focus?.x ?? 0.5 } : undefined;
}

export function ChapterThumbnail({ chapter, progress, lazy }: { chapter: BorutoChapter; progress: BorutoProgress; lazy?: boolean }) {
  const art = useChapterArt(chapter, progress);
  const [failed, setFailed] = useState('');
  return <span className="b-bookthumb" aria-hidden="true">
    {art && failed !== art.src ? <img src={art.src} alt="" loading={lazy ? 'lazy' : 'eager'}
      style={art.wide ? { objectFit: 'cover', objectPosition: art.focus * 100 + '% 50%' } : undefined}
      onError={() => setFailed(art.src)} /> : isChapterReached(chapter.series, chapter.number, progress) ? '章' : <Icon name="lock" size={18} />}
  </span>;
}

export function ChapterDiscovery({ compact = false }: { compact?: boolean }) {
  const progress = useBoruto(s => s.spoilers);
  const opened = useBoruto(s => s.chaptersOpened);
  const { recent, picks } = useMemo(() => chapterSpotlight(progress, opened), [progress, opened]);
  const to = { name: 'boruto', page: { screen: 'chapters' } } as const;
  if (compact) return (
    <Link to={to} className="b-powers">
      {picks[0] ? <ChapterThumbnail chapter={picks[0]} progress={progress} /> : <Icon name="journal" size={30} />}
      <span className="b-setup__text"><span className="b-strong">Manga Chapters</span><span className="b-small b-muted">Naruto Next Generations and Two Blue Vortex</span></span>
      <Icon name="arrow" size={18} className="b-accent" />
    </Link>
  );
  return (
    <section className="b-library" aria-label="Manga Chapters">
      <div className="b-library__intro">
        <h2 className="b-heading">Manga Chapters</h2>
        <p className="b-muted">Explore chapter breakdowns, key moments, manga panels and story connections.</p>
        <div className="b-library__links">
          <Link className="b-btn" data-variant="primary" to={to}>Browse all chapters <Icon name="arrow" size={17} /></Link>
          {recent && <Link className="b-accent b-small" title={recent.title} to={{ name: 'boruto', page: { screen: 'chapter', id: recent.id } }}>Reopen {SERIES[recent.series].code} {recent.number} →</Link>}
        </div>
      </div>
      <div className="b-library__shelf">
        {picks.length ? picks.slice(0, 4).map(ch => (
          <Link key={ch.id} title={ch.title} aria-label={SERIES[ch.series].short + ' chapter ' + ch.number + ', ' + ch.title} to={{ name: 'boruto', page: { screen: 'chapter', id: ch.id } }}>
            <ChapterThumbnail chapter={ch} progress={progress} />
            <span className="b-mono-sm b-muted">{SERIES[ch.series].code} {String(ch.number).padStart(2, '0')}</span>
          </Link>
        )) : <Link className="b-library__safe b-muted" to={to}><Icon name="journal" size={34} />Naruto Next Generations<br />Two Blue Vortex</Link>}
      </div>
    </section>
  );
}
