import { useState, type ReactNode } from 'react';
import { frameRatio } from '@/database/manga/art';
import type { ImageRecord } from '@/database/media';
import { coverImage } from '@/database/repository';
import type { ChapterEvent } from '@/database/manga/schema';
import { isBookmarked } from '@/features/manga/progress';
import type { Reader } from '@/features/manga/reader/resolve';
import { keyOf, momentKind, verification, type LinkInfo, type Moment } from '@/features/manga/reader/story';
import { useMangaTrail } from '@/features/manga/store';
import { kanjiNumber } from '@/features/manga/browse';
import { imageSrc, focusPosition } from '../../platform/images';
import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { arcRoute } from './kit';
import type { Reading } from './useReading';

export interface PageProps {
  reader: Reader;
  nav: Reading;
  view: (index: number) => void;
}

function Art({ file, alt, priority = false }: { file: ImageRecord; alt: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  const src = imageSrc(file);
  if (!src || failed)
    return (
      <span className="cr-monogram" aria-hidden>
        {alt.slice(0, 1)}
      </span>
    );
  return (
    <img
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      src={src}
      style={{ objectPosition: focusPosition(file, 'center 25%') }}
      onError={() => setFailed(true)}
    />
  );
}

export function Portrait({ item, reader, wide }: { item: LinkInfo; reader: Reader; wide?: boolean }) {
  const file = item.ref && coverImage(item.ref, wide ? 'hero' : 'thumbnail', reader.progress);
  return (
    <span className={wide ? 'cr-landscape' : 'cr-portrait'} aria-hidden>
      {file ? (
        <Art file={file} alt={item.name} />
      ) : (
        <span className="cr-monogram">{item.ref ? item.name[0] : '忍'}</span>
      )}
    </span>
  );
}

export function Plate({ reader, name, view }: Pick<PageProps, 'reader' | 'view'> & { name: string }) {
  const index = reader.art.findIndex((a) => a.slot.key === name);
  if (index < 0) return null;
  const { slot, file, picture } = reader.art[index];
  return (
    <button
      className="cr-plate"
      onClick={() => view(index)}
      style={{ aspectRatio: frameRatio(slot, file) }}
      aria-label={'Enlarge ' + picture.alt}
    >
      <Art file={file} alt={picture.alt} priority={name === 'intro'} />
      <span>
        <Icon name="image" size={16} /> Expand
      </span>
    </button>
  );
}

export function Fold({
  id,
  nav,
  children,
  title,
  className = '',
}: {
  id: string;
  nav: Reading;
  children: ReactNode;
  title: ReactNode;
  className?: string;
}) {
  const shown = nav.expanded.has(id);
  return (
    <div
      className={'cr-fold ' + className}
      data-anchor={id === 'sources' ? 'sources' : undefined}
      tabIndex={id === 'sources' ? -1 : undefined}
    >
      <button className="cr-toggle" aria-expanded={shown} onClick={() => nav.toggle(id)}>
        {title}
        <Icon name={shown ? 'up' : 'down'} size={15} />
      </button>
      {shown && <div className="cr-fold-body">{children}</div>}
    </div>
  );
}

export function Mark({ n, e }: { n: number; e?: ChapterEvent }) {
  const saved = useMangaTrail((s) =>
    isBookmarked(s, e ? { kind: 'event', chapter: n, eventId: e.id } : { kind: 'chapter', chapter: n }),
  );
  const toggle = useMangaTrail((s) => s.toggleBookmark);
  const target = e ? '“' + e.title + '”' : 'chapter ' + n;
  const label = (saved ? 'Remove bookmark from ' : 'Bookmark ') + target;
  return (
    <button
      type="button"
      className="cr-mark"
      aria-pressed={saved}
      title={label}
      aria-label={label}
      onClick={() =>
        toggle(
          e
            ? { kind: 'event', chapter: n, eventId: e.id, title: e.title, savedAt: Date.now() }
            : { kind: 'chapter', chapter: n, savedAt: Date.now() },
        )
      }
    >
      <Icon name={saved ? 'bookmarkFilled' : 'bookmark'} size={18} />
    </button>
  );
}

export function Heading({ name, kanji, children }: { name: string; kanji: string; children?: ReactNode }) {
  return (
    <div className="cr-heading">
      <h2>
        <span aria-hidden>{kanji}</span>
        {name}
      </h2>
      <div />
      {children}
    </div>
  );
}

export function Overview({ reader, nav, view }: PageProps) {
  const { ch, portraits, moments } = reader;
  const c = ch.content;
  const intro = reader.art.some((a) => a.slot.key === 'intro');
  return (
    <section tabIndex={-1} data-section="Overview" data-anchor="Overview" className="cr-overview">
      <div className="cr-meta">
        <span>Chapter {ch.number}</span>
        <span className="cr-jp" aria-hidden>
          第{kanjiNumber(ch.number)}話
        </span>
        <Link to={arcRoute(ch.arcId)}>
          {ch.part === 'part-1' ? 'Part I' : 'Part II'} · {ch.arcTitle} <Icon name="arrow" size={13} />
        </Link>
      </div>
      <h1>{ch.title ?? 'Title awaiting confirmation'}</h1>
      {ch.titleStatus === 'needs-review' && <p className="cr-note">Chapter title awaiting confirmation</p>}
      {intro ? (
        <Plate name="intro" reader={reader} view={view} />
      ) : (
        portraits.length > 0 && (
          <div className="cr-montage" aria-label="Cast portraits" data-count={portraits.length}>
            {portraits.map((person) => (
              <Link key={person.ref.id} to={recordRoute(person.ref)} aria-label={'Open ' + person.name}>
                <Art file={person.file} alt={person.name} priority />
                <span>{person.name.split(' ')[0]}</span>
              </Link>
            ))}
          </div>
        )
      )}
      {c ? (
        <>
          <p className="cr-lead">{c.summary}</p>
          <div className="cr-facts">
            {moments.length > 0 && (
              <button onClick={() => nav.jump('Story')}>
                <Icon name="outline" size={15} />
                {moments.length} {moments.length === 1 ? 'moment' : 'moments'}
              </button>
            )}
            {reader.people.length > 0 && (
              <button onClick={() => nav.jump('Explore')}>
                <Icon name="profile" size={15} />
                {reader.people.length} {reader.people.length === 1 ? 'character' : 'characters'}
              </button>
            )}
            <button
              onClick={() => {
                if (!nav.expanded.has('sources')) nav.toggle('sources');
                requestAnimationFrame(() => nav.jump('sources'));
              }}
            >
              <Icon name="info" size={15} />
              {verification(c)}
            </button>
          </div>
          {c.developments.length > 0 && (
            <Fold nav={nav} id="changes" title="What changes in this chapter">
              <ul>
                {c.developments.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Fold>
          )}
        </>
      ) : (
        <p className="cr-lead">
          A written breakdown isn’t available yet.
          {reader.connections.length ? ' See Context for archive records that cite the chapter.' : ''}
        </p>
      )}
    </section>
  );
}

function CastLine({ moment, reader, nav }: { moment: Moment; reader: Reader; nav: Reading }) {
  const { people } = moment;
  const id = 'cast-' + moment.e.id;
  const all = nav.expanded.has(id);
  return (
    <div className="cr-cast-line">
      {people.slice(0, all ? undefined : 4).map((p, i) =>
        p.ref ? (
          <Link key={keyOf(p.ref)} to={recordRoute(p.ref)} aria-label={'Open ' + p.name} title={p.name}>
            <Portrait item={p} reader={reader} />
            {p.name.split(' ')[0]}
            <Icon name="arrow" size={12} />
          </Link>
        ) : (
          <span key={i}>{p.name}</span>
        ),
      )}
      {people.length > 4 && (
        <button onClick={() => nav.toggle(id)} aria-expanded={all}>
          {all ? 'Show fewer' : '+' + (people.length - 4) + ' more'}
        </button>
      )}
    </div>
  );
}

export function StorySection({ reader, nav, view }: PageProps) {
  const { ch, moments, keys } = reader;
  if (!moments.length) return null;
  return (
    <section className="cr-section" tabIndex={-1} data-section="Story" data-anchor="Story">
      <Heading name="Story" kanji="物語">
        {keys.length === 1 && (
          <button className="cr-jump" onClick={() => nav.jump(keys[0].e.id)}>
            Key moment <Icon name="down" size={13} />
          </button>
        )}
        {keys.length > 1 && (
          <button className="cr-jump" aria-expanded={nav.expanded.has('keys')} onClick={() => nav.toggle('keys')}>
            {keys.length} key moments <Icon name={nav.expanded.has('keys') ? 'up' : 'down'} size={13} />
          </button>
        )}
      </Heading>
      {keys.length > 1 && nav.expanded.has('keys') && (
        <div className="cr-key-links">
          {keys.map((m) => (
            <button key={m.e.id} onClick={() => nav.jump(m.e.id)}>
              {m.number} · {m.e.title} <Icon name="down" size={13} />
            </button>
          ))}
        </div>
      )}
      <ol className="cr-story">
        {moments.map((m) => {
          const { e } = m;
          return (
            <li tabIndex={-1} key={e.id} data-anchor={e.id} data-key={e.importance === 'critical' || undefined}>
              <span className="cr-order">{String(m.number).padStart(2, '0')}</span>
              <div className="cr-moment">
                <div className="cr-moment-head">
                  <div>
                    {momentKind(e) && <span className="cr-eyebrow">{momentKind(e)}</span>}
                    <h3>{e.title}</h3>
                  </div>
                  <Mark n={ch.number} e={e} />
                </div>
                <Plate reader={reader} view={view} name={'moment-' + e.id} />
                {e.setting && <p className="cr-note">{e.setting}</p>}
                <p>{e.description}</p>
                {m.people.length > 0 && <CastLine reader={reader} moment={m} nav={nav} />}
                {m.techniques.map((t) => (
                  <div key={t.ref.id} className="cr-tech-link">
                    {t.detail ? (
                      <Fold id={e.id + '-' + t.ref.id} nav={nav} title={'How ' + t.name + ' works'}>
                        <p>{t.detail}</p>
                        <Link to={recordRoute(t.ref)}>
                          Open technique <Icon name="arrow" size={14} />
                        </Link>
                      </Fold>
                    ) : (
                      <Link to={recordRoute(t.ref)}>
                        {t.name} <Icon name="arrow" size={14} />
                      </Link>
                    )}
                  </div>
                ))}
                {e.consequence && (
                  <Fold nav={nav} id={e.id + '-effect'} title="What changes after this moment">
                    <p>{e.consequence}</p>
                  </Fold>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
