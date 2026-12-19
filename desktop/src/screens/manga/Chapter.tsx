import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { getChapter, getArc, listChapters } from '@/database/manga/archive';
import { parseJump } from '@/features/manga/browse';
import { useReader, type Reader } from '@/features/manga/reader/resolve';
import { useGuide, type Guide } from '@/features/manga/reader/useGuide';
import { useMangaTrail } from '@/features/manga/store';
import { describeProgress } from '@/features/spoilers/spoilers';
import { MangaViewer } from '../../boruto/chapters/Viewer';
import { Link, navigate } from '../../router/router';
import { LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';
import { SaveToJournal } from '../../ui/SaveToJournal';
import { arcRoute, chapterRoute, ChapterRow } from './kit';
import { Context, Explore } from './Connections';
import { Mark, Overview, StorySection } from './Story';
import { useReading } from './useReading';
import '../../design/reader.css';

export function MangaChapterScreen({ n, moment }: { n: number; moment?: string }) {
  const { reader, key, status } = useReader(n);
  if (!reader)
    return (
      <div className="page">
        <EmptyState
          kanji={status === 'locked' ? '護' : '迷'}
          title={status === 'locked' ? 'Chapter ' + n + ' is beyond your spoiler setting' : 'No such chapter'}
          action={
            <div className="row-actions">
              {status === 'locked' && (
                <LinkButton to={{ name: 'settings' }} variant="ghost" icon="lock">
                  Spoiler protection
                </LinkButton>
              )}
              <LinkButton to={{ name: 'manga' }} variant="quiet">
                Back to the archive
              </LinkButton>
            </div>
          }
        />
      </div>
    );
  return <ReaderPage key={key} identity={key} reader={reader} moment={moment} />;
}

function ReaderPage({ reader, identity, moment }: { reader: Reader; identity: string; moment?: string }) {
  const [dialog, open] = useState<'ask' | 'navigation'>();
  const [picture, view] = useState<number>();
  const nav = useReading(reader, identity, moment);
  const guide = useGuide(reader, dialog === 'ask');
  const { ch, sections, art } = reader;
  const props = { nav, reader, view };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        document.querySelector('dialog[open],[role="dialog"]')
      )
        return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || t.closest('input, textarea, select, [role=slider]'))) return;
      const target = e.key === 'ArrowLeft' ? ch.previous : e.key === 'ArrowRight' ? ch.next : null;
      if (target) {
        e.preventDefault();
        navigate(chapterRoute(target));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ch]);
  return (
    <div className="cr" ref={nav.root}>
      <article>
        <nav className="cr-nav" aria-label="Chapter sections" ref={nav.bar}>
          <button className="cr-compact" aria-label="Chapter navigation" onClick={() => open('navigation')}>
            <Icon name="outline" size={16} /> {ch.number} <Icon name="down" size={12} />
          </button>
          <div>
            {sections.map((s) => (
              <button key={s} onClick={() => nav.jump(s)} aria-current={nav.active === s ? 'location' : undefined}>
                {s}
              </button>
            ))}
          </div>
          <Mark n={ch.number} />
          {(ch.content || reader.connections.length > 0) && (
            <button className="cr-ask" onClick={() => open('ask')} aria-label="Ask about this chapter">
              <Icon name="spark" size={16} /> Ask<span> about this chapter</span>
            </button>
          )}
        </nav>
        <Overview {...props} />
        <StorySection {...props} />
        <Explore {...props} />
        <Context {...props} />
        <Steps reader={reader} />
      </article>
      <aside className="cr-rail" aria-label="Chapter navigation">
        <Rail reader={reader} />
      </aside>
      {dialog && (
        <Sheet
          title={dialog === 'ask' ? 'Ask about Chapter ' + ch.number : 'Chapter navigation'}
          close={() => open(undefined)}
        >
          {dialog === 'ask' ? (
            <Questions
              reader={reader}
              guide={guide}
              visit={(id) => {
                open(undefined);
                requestAnimationFrame(() => nav.jump(id));
              }}
            />
          ) : (
            <Rail reader={reader} />
          )}
        </Sheet>
      )}
      {picture != null && art[picture] && (
        <MangaViewer
          pictures={art.map((a) => a.picture)}
          index={picture}
          record={(id) => art.find((a) => a.file.id === id)?.file}
          onClose={() => view(undefined)}
          onIndex={view}
        />
      )}
    </div>
  );
}

function Steps({ reader }: { reader: Reader }) {
  const { ch } = reader;
  return (
    <div className="cr-steps">
      {ch.previous ? (
        <Link to={chapterRoute(ch.previous)} aria-label={'Previous chapter, ' + ch.previous}>
          <Icon name="back" size={17} />
          <span>
            Previous<b>{ch.previous}</b>
          </span>
        </Link>
      ) : (
        <span>{ch.number === 1 ? 'First chapter' : 'Previous chapter locked'}</span>
      )}
      {ch.next ? (
        <Link to={chapterRoute(ch.next)} aria-label={'Next chapter, ' + ch.next}>
          <span>
            Next<b>{ch.next}</b>
          </span>
          <Icon name="arrow" size={17} />
        </Link>
      ) : (
        <span>{ch.number === 700 ? 'Final chapter' : 'Next chapter locked'}</span>
      )}
    </div>
  );
}

const Rail = memo(function Rail({ reader }: { reader: Reader }) {
  const { ch, progress } = reader;
  const [jump, setJump] = useState('');
  const [msg, setMsg] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const explored = useMangaTrail((s) => s.explored);
  const bookmarks = useMangaTrail((s) => s.bookmarks);
  const arc = getArc(ch.arcId);
  const marked = new Set(bookmarks.filter((b) => b.kind === 'chapter').map((b) => b.chapter));
  const chapters = useMemo(() => listChapters(progress).filter((c) => c.arcId === ch.arcId), [progress, ch.arcId]);
  useLayoutEffect(() => {
    const box = list.current;
    const cur = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !cur) return;
    const center = () => {
      const row = cur.getBoundingClientRect();
      box.scrollTop += row.top - box.getBoundingClientRect().top + (row.height - box.clientHeight) / 2;
    };
    if (box.clientHeight) center();
    else {
      const frame = requestAnimationFrame(center);
      return () => cancelAnimationFrame(frame);
    }
  }, [ch.number]);
  function go(event: FormEvent) {
    event.preventDefault();
    const n = parseJump(jump);
    if (!n) return setMsg('Enter a chapter from 1 to 700.');
    if (getChapter(n, progress).status !== 'ok') return setMsg('Chapter ' + n + ' is beyond your spoiler setting.');
    if (n === ch.number) return setMsg('You’re on this chapter.');
    navigate(chapterRoute(n));
  }
  return (
    <div className="cr-index">
      <div className="cr-index-head">
        <Link to={{ name: 'manga' }}>
          <Icon name="archives" size={16} /> Manga Archive
        </Link>
        <span>← &nbsp; →</span>
      </div>
      <Steps reader={reader} />
      <form className="cr-field" onSubmit={go}>
        <span>#</span>
        <input
          inputMode="numeric"
          placeholder="Jump to chapter"
          aria-label="Jump to another chapter by number"
          value={jump}
          onChange={(e) => {
            setJump(e.target.value);
            setMsg('');
          }}
        />
        <button aria-label="Go to chapter">
          <Icon name="arrow" size={16} />
        </button>
      </form>
      {msg && (
        <div role="status" className="cr-note">
          {msg}
        </div>
      )}
      <SaveToJournal entity={{ kind: 'chapter', id: String(ch.number) }} />
      <Link className="cr-arc-link" to={arcRoute(ch.arcId)}>
        <span>
          {ch.arcTitle}
          {arc && <small>{arc.range[0] === arc.range[1] ? arc.range[0] : arc.range.join('–')}</small>}
        </span>
        <Icon name="arrow" size={16} />
      </Link>
      <div ref={list} className="chapter-rail__list">
        {chapters.map((s) => (
          <ChapterRow
            key={s.number}
            s={s}
            showArc={false}
            current={s.number === ch.number}
            explored={!!explored[s.number]}
            bookmarked={marked.has(s.number)}
          />
        ))}
      </div>
    </div>
  );
});

function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="cr-sheet"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

function Questions({ reader, guide: g, visit }: { reader: Reader; guide: Guide; visit: (id: string) => void }) {
  const { ch } = reader;
  return (
    <div className="cr-questions">
      <p className="cr-note">Chapter notes and linked records · {describeProgress(reader.progress)}</p>
      <form
        className="cr-field"
        onSubmit={(e) => {
          e.preventDefault();
          g.ask(g.query);
        }}
      >
        <input
          placeholder="Ask a question"
          aria-label="Your question"
          maxLength={380}
          value={g.query}
          onChange={(e) => g.setQuery(e.target.value)}
        />
        <button disabled={!g.query.trim()} aria-label="Send question">
          <Icon name="arrow" size={18} />
        </button>
      </form>
      <div aria-live="polite">
        {g.busy
          ? 'Checking chapter records…'
          : g.reply && (
              <div className="cr-reply">
                <h3>{g.reply.question}</h3>
                {g.reply.note && <p className="cr-note">{g.reply.note}</p>}
                {g.reply.passages.map((p, i) => (
                  <div key={i}>
                    <small>
                      {p.basis === 'interpretation'
                        ? 'Editorial reading'
                        : p.basis === 'linked-record'
                          ? 'Archive context'
                          : 'Chapter ' + p.chapter}
                    </small>
                    <p>{p.text}</p>
                    {p.from === 'other' ? (
                      <Link className="cr-inline" to={chapterRoute(p.chapter)}>
                        Open Chapter {p.chapter} <Icon name="arrow" size={14} />
                      </Link>
                    ) : (
                      <button className="cr-inline" onClick={() => visit(p.moment ?? 'Context')}>
                        Chapter {ch.number} · {reader.moments.find((m) => m.e.id === p.moment)?.e.title ?? 'Context'}{' '}
                        <Icon name="arrow" size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
      </div>
      <span className="cr-eyebrow">Suggested questions</span>
      {g.suggestions.map((p) => (
        <button key={p.question} onClick={() => g.ask(p.question)}>
          {p.question}
          <Icon name="arrow" size={15} />
        </button>
      ))}
    </div>
  );
}
