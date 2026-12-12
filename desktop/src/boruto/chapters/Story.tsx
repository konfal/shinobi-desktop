import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { momentFrame, storyPictures } from '@/boruto/content/chapters/momentFrame';
import { FRAME_LABEL, type ChapterStory, type MomentLinkView, type MomentView, type MomentVisualView } from '@/boruto/content/chapters/story';
import { useContentVersion } from '@/database/contentStore';
import { isUsable, type ImageRecord } from '@/database/media';
import { imageRecords } from '@/database/repository';

import { Link } from '../../router/router';
import { imageSrc } from '../../platform/images';
import { Icon } from '../../ui/Icon';
import { entryRoute } from '../ui/Cards';
import { SectionHeader } from '../ui/Kit';
import { RowArt } from '../ui/Picture';

import { MangaViewer } from './Viewer';

/* ------------------------------------------------------------------ */
/* Where the reader is in the story                                    */
/* ------------------------------------------------------------------ */

/**
 * Which moment is under the reading line of the app's main column, and a
 * way to bring any moment to the top (phone: useStoryNavigation). Positions
 * are read from the moments themselves, never fixed offsets; jumping marks
 * nothing as read.
 */
export function useStoryNavigation(count: number) {
  const [active, setActive] = useState(0);
  const [inStory, setInStory] = useState(false);
  const root = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main || !count) return;
    let raf = 0;
    const evaluate = () => {
      raf = 0;
      const top = main.getBoundingClientRect().top;
      const probe = top + main.clientHeight * 0.3;
      const moments = root.current?.querySelectorAll<HTMLElement>('[data-moment]') ?? [];
      let i = 0;
      moments.forEach((el, k) => { if (el.getBoundingClientRect().top <= probe) i = k; });
      setActive((a) => (a === i ? a : i));
      const r = root.current?.getBoundingClientRect();
      const shown = !!r && r.top < top + main.clientHeight * 0.55 && r.bottom > top + main.clientHeight * 0.25;
      setInStory((s) => (s === shown ? s : shown));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(evaluate); };
    main.addEventListener('scroll', onScroll, { passive: true });
    evaluate();
    return () => { main.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [count]);
  const jump = useCallback((index: number) => {
    const el = root.current?.querySelectorAll<HTMLElement>('[data-moment]')[index];
    if (!el) return;
    setActive(index);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
  }, []);
  return { root, active, inStory, jump };
}
export type StoryNavigation = ReturnType<typeof useStoryNavigation>;

/* ------------------------------------------------------------------ */
/* The story section                                                   */
/* ------------------------------------------------------------------ */

/** Opens the focused viewer on one of the chapter's pictures; the element is where focus returns on close. */
const OpenPicture = createContext<((assetId: string, from: HTMLElement) => void) | null>(null);

/** A picture the page draws: a usable registry record (the same check as hasPicture). */
const shown = (recordId: string) => { const r = recordById(recordId); return !!r && (r.module != null || isUsable(r)); };

/**
 * The chapter's introduction, then its moments in the order the manga shows
 * them (phone: StorySection). Owns the focused picture viewer: it opens over
 * the page (no navigation, so the scroll position is untouched) and moves
 * between the chapter's own pictures in story order.
 */
export const StorySection = memo(function StorySection({ story, nav }: { story: ChapterStory; nav: StoryNavigation }) {
  useContentVersion();
  const pictures = useMemo(() => storyPictures(story.moments, shown), [story]);
  const [viewing, setViewing] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback((assetId: string, from: HTMLElement) => {
    const i = pictures.findIndex((p) => p.assetId === assetId);
    if (i < 0) return;
    opener.current = from;
    setViewing(i);
  }, [pictures]);
  const close = useCallback(() => {
    setViewing(null);
    // Back to the picture that was opened, without moving the page.
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);
  return (
    <OpenPicture.Provider value={open}>
    {viewing !== null && pictures[viewing] ? <MangaViewer pictures={pictures} index={viewing} record={recordById} onIndex={setViewing} onClose={close} /> : null}
    <section className="b-story" ref={(el) => { nav.root.current = el; }} aria-labelledby="b-story-h">
      {story.intro ? (
        <div className="b-story__intro">
          <p className="b-label b-accent">Before you read</p>
          <p className="b-lead b-ice">{story.intro.text}</p>
          {story.intro.people.length ? (
            <ul className="b-story__people">
              {story.intro.people.map((e) => (
                <li key={e.id}><Link to={entryRoute(e.id)} className="b-person" aria-label={e.name}><RowArt entry={e} width={28} /><span className="b-small b-clamp1">{e.name}</span></Link></li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <SectionHeader index="01" title="The story" kanji="話" id="b-story-h" lead={`${story.moments.length} moments, in the order the chapter shows them.`} />
      <ol className="b-moments">
        {story.moments.map((m, i) => <Moment key={m.id} m={m} total={story.moments.length} last={i === story.moments.length - 1} />)}
      </ol>
    </section>
    </OpenPicture.Provider>
  );
});

/**
 * The moment navigator (phone: a pill and a sheet): on the desktop, a list
 * of every moment in the chapter's side column, the current one marked as
 * the reader scrolls. Choosing one brings it to the top.
 */
export function MomentNavigator({ moments, nav }: { moments: MomentView[]; nav: StoryNavigation }) {
  const n = moments.length;
  return (
    <nav className="b-momentnav" aria-label="Moments" data-active={nav.inStory || undefined}>
      <div className="b-grouphead"><h2 className="b-label b-muted">Moments</h2><span className="b-mono-sm b-glow" aria-live="polite">{nav.active + 1} / {n}</span></div>
      <div className="b-momentnav__ticks" aria-hidden="true">{moments.map((m, i) => <span key={m.id} data-on={i === nav.active || undefined} />)}</div>
      <ol>
        {moments.map((m, i) => {
          const here = i === nav.active;
          const out = m.frame !== 'present' && m.frame !== 'parallel';
          return (
            <li key={m.id}>
              <button type="button" className="b-momentnav__item" aria-current={here ? 'step' : undefined} onClick={() => nav.jump(i)}
                aria-label={`Moment ${i + 1}: ${m.title}${out ? `, ${FRAME_LABEL[m.frame]}` : ''}${here ? ', you are here' : ''}`}>
                <span className="b-mono-sm">{String(i + 1).padStart(2, '0')}</span>
                <span className="b-stack" style={{ gap: 1, minWidth: 0 }}>
                  <span className="b-small b-clamp2">{m.title}</span>
                  <span className={`b-mono-sm ${out ? 'b-glow' : 'b-faint'} b-clamp1`}>{out ? `${FRAME_LABEL[m.frame]} · ${m.typeLabel}` : m.typeLabel}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* One moment                                                          */
/* ------------------------------------------------------------------ */

const EVIDENCE_TONE = { explicit: 'b-success', supported: 'b-accent', interpretation: 'b-warning' } as const;

/**
 * One moment in four layers (phone: story/Moment): what happens, understand
 * it, look closer, and the records in it. Moments sit on one spine; one that
 * steps out of the present says so on the spine. Opening a layer only grows
 * this moment downwards.
 */
const Moment = memo(function Moment({ m, total, last }: { m: MomentView; total: number; last: boolean }) {
  const [context, setContext] = useState(m.contextOpen);
  const [deeper, setDeeper] = useState(false);
  const out = m.frame !== 'present' && m.frame !== 'parallel';
  useContentVersion();
  const visuals = m.visuals.filter(hasPicture);
  const toggleContext = m.context.length > 0 && !m.contextOpen;
  return (
    <li className="b-moment" data-moment={m.index} data-out={out || undefined} data-last={last || undefined}>
      <span className="b-moment__node" aria-hidden="true">{String(m.index).padStart(2, '0')}</span>
      <div className="b-moment__body">
        <p className="b-moment__meta">
          {out ? <span className="b-badge">{FRAME_LABEL[m.frame]}</span> : null}
          <span className="b-mono-sm b-muted">{m.typeLabel}</span>
        </p>
        <h3 className="b-heading" tabIndex={-1} aria-label={`Moment ${m.index} of ${total}${out ? `, ${FRAME_LABEL[m.frame]}` : ''}: ${m.title}`}>{m.title}</h3>
        {m.scene || (out && m.chronology) ? (
          <p className="b-moment__where">
            {m.scene ? <span className="b-small b-muted">{m.scene}</span> : null}
            {out && m.chronology ? <span className="b-small b-accent">{m.chronology}</span> : null}
          </p>
        ) : null}
        <div className="b-prose">{m.essential.map((p, i) => <p key={i} className="b-body">{p}</p>)}</div>
        {visuals.length ? <div className="b-moment__visuals">{visuals.map((v) => <MomentVisual key={v.kind === 'image' ? v.assetId : v.key} v={v} />)}</div> : null}
        {m.context.length && m.contextOpen ? <Layer filled label="Understand this moment">{m.context.map((p, i) => <p key={i} className="b-body b-ice">{p}</p>)}</Layer> : null}
        {toggleContext || m.deeper.length ? (
          <div className="b-moment__controls">
            {toggleContext ? <Toggle open={context} onClick={() => setContext((v) => !v)} label="Understand this moment" filled /> : null}
            {m.deeper.length ? <Toggle open={deeper} onClick={() => setDeeper((v) => !v)} label={`Look closer · ${m.deeper.length}`} /> : null}
          </div>
        ) : null}
        {toggleContext && context ? <Layer filled>{m.context.map((p, i) => <p key={i} className="b-body b-ice">{p}</p>)}</Layer> : null}
        {deeper && m.deeper.length ? (
          <Layer label="Look closer">
            {m.deeper.map((d, i) => (
              <div key={i} className="b-stack" style={{ gap: 4 }}>
                <span className={`b-mono-sm ${EVIDENCE_TONE[d.evidence]} b-evidence`}>{d.label}</span>
                <p className="b-small b-ice">{d.text}</p>
              </div>
            ))}
          </Layer>
        ) : null}
        {!m.deeper.length && m.deeperHidden ? <Quiet text="A note on this moment opens as you read on" /> : null}
        {m.links.length ? <Links links={m.links} hidden={m.linksHidden} /> : m.linksHidden ? <Quiet text={`${m.linksHidden} connection${m.linksHidden === 1 ? ' opens' : 's open'} as you read on`} /> : null}
      </div>
    </li>
  );
});

function Toggle({ open, onClick, label, filled }: { open: boolean; onClick: () => void; label: string; filled?: boolean }) {
  return (
    <button type="button" className="b-layertoggle" data-filled={filled || undefined} aria-expanded={open} onClick={onClick}>
      {label}<Icon name={open ? 'up' : 'down'} size={12} />
    </button>
  );
}

function Layer({ label, filled, children }: { label?: string; filled?: boolean; children: ReactNode }) {
  return <div className="b-layer b-appear" data-filled={filled || undefined}>{label ? <p className="b-label b-accent">{label}</p> : null}{children}</div>;
}

function Links({ links, hidden }: { links: MomentLinkView[]; hidden: number }) {
  return (
    <div className="b-moment__links">
      <p className="b-mono-sm b-faint">In this moment</p>
      <ul className="b-chips">
        {links.map((l) => {
          const first = l.role === 'introduced';
          return (
            <li key={l.entry.id}>
              <Link to={entryRoute(l.entry.id)} className="b-chip" data-first={first || undefined} aria-label={`${l.entry.name}, ${l.label}`}>
                <span>{l.entry.name}</span>{first ? <span className="b-mono-sm b-glow">{l.label}</span> : null}
              </Link>
            </li>
          );
        })}
        {hidden ? <li className="b-small b-faint" style={{ alignSelf: 'center' }}>+{hidden} later</li> : null}
      </ul>
    </div>
  );
}

function Quiet({ text }: { text: string }) {
  return <p className="b-quiet"><Icon name="lock" size={12} /><span className="b-small b-muted">{text}</span></p>;
}

/* ------------------------------------------------------------------ */
/* Pictures and diagrams                                               */
/* ------------------------------------------------------------------ */

let recordIndex: { from: readonly ImageRecord[]; map: Map<string, ImageRecord> } | null = null;
function recordById(id: string): ImageRecord | undefined {
  const all = imageRecords();
  if (recordIndex?.from !== all) recordIndex = { from: all, map: new Map(all.map((r) => [r.id, r])) };
  return recordIndex.map.get(id);
}

/** Whether an image visual has a usable picture in the registry; the story leaves out slots that have none (as on the phone). */
export function hasPicture(v: MomentVisualView): boolean {
  if (v.kind !== 'image') return true;
  const r = recordById(v.recordId);
  return !!r && (r.module != null || isUsable(r));
}

function MomentVisual({ v }: { v: MomentVisualView }) {
  if (v.kind === 'image') return <MomentPicture v={v} />;
  if (v.diagram === 'chain') return <Chain title={v.title} steps={v.steps} />;
  return <Structure title={v.title} frames={v.frames} />;
}

/**
 * A moment's picture (phone: MomentVisual). Framed by the shared rule
 * (content/chapters/momentFrame.ts): a whole-page picture takes its own
 * proportions, so there is no empty band beside it, and an editor's crop
 * keeps its slot and focal point. Never taller than most of the window; a
 * tall page narrows instead, centred. The size is known from the registry
 * before the file loads, so nothing below moves when it arrives. A failure
 * leaves the alt text on the frame's quiet surface, never a broken image.
 *
 * The whole picture is a button: click (or Enter / Space) opens it in the
 * focused viewer; a small corner mark says so without covering the art.
 */
function MomentPicture({ v }: { v: Extract<MomentVisualView, { kind: 'image' }> }) {
  const record = recordById(v.recordId);
  const openPicture = useContext(OpenPicture);
  const id = record && `${record.id}:${record.uri ?? String(record.module)}`;
  const [state, setState] = useState<{ id?: string; s: 'loading' | 'loaded' | 'failed' }>({ s: 'loading' });
  const s = state.id === id ? state.s : 'loading';
  if (!record || (record.module == null && !isUsable(record))) return null;
  const src = imageSrc(record);
  const frame = momentFrame(v.slot, record);
  // The slot's optional alt text, else the editor's own subject line, so the picture is never unlabelled.
  const alt = v.slot.alt ?? v.slot.subject;
  const canOpen = !!openPicture && !!src && s !== 'failed';
  const style = { aspectRatio: String(frame.aspect), width: `min(100%, calc(${MAX_VH}vh * ${frame.aspect}))` };
  const img = src && s !== 'failed' ? (
    <img src={src} alt={canOpen ? '' : alt} loading="lazy" decoding="async" draggable={false}
      style={{ objectFit: frame.fit, objectPosition: frame.fit === 'cover' ? `${frame.focus.x * 100}% ${frame.focus.y * 100}%` : 'center' }}
      onLoad={() => setState({ id, s: 'loaded' })} onError={() => setState({ id, s: 'failed' })} />
  ) : <p className="b-small b-ice b-mpic__alt">{alt}</p>;
  return (
    <figure className="b-mpic" data-fit={frame.fit} style={style} data-loaded={s === 'loaded' || undefined}>
      {canOpen ? (
        <button type="button" className="b-mpic__open" data-asset={v.assetId} onClick={(e) => openPicture(v.assetId, e.currentTarget)}
          aria-label={`${alt}. Open the picture to zoom in${frame.fit === 'cover' ? ' and see the whole page' : ''}.`}>
          {img}
          <span className="b-mpic__mark" aria-hidden="true"><Icon name="search" size={14} /><span>{frame.fit === 'cover' ? 'Whole page' : 'Zoom'}</span></span>
        </button>
      ) : img}
    </figure>
  );
}

/** A moment picture is never taller than this share of the window (vh), so a whole page fits on screen with its text around it. */
const MAX_VH = 80;

function Chain({ title, steps }: { title: string; steps: { label: string; text: string }[] }) {
  return (
    <figure className="b-diagram" aria-label={`${title}. ${steps.map((s, i) => `Step ${i + 1}, ${s.label}: ${s.text}`).join(' ')}`}>
      <figcaption className="b-label b-muted">{title}</figcaption>
      <ol className="b-chain" aria-hidden="true">
        {steps.map((s, i) => (
          <li key={i} data-last={i === steps.length - 1 || undefined}>
            <span className="b-chain__n">{i + 1}</span>
            <span className="b-stack" style={{ gap: 2 }}><span className="b-strong">{s.label}</span><span className="b-small b-ice">{s.text}</span></span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Structure({ title, frames }: { title: string; frames: { index: number; title: string; frame: string }[] }) {
  const bands = ['flash-forward', 'present', 'flashback'] as const;
  const used = bands.filter((b) => frames.some((f) => (f.frame === 'parallel' ? 'present' : f.frame) === b));
  return (
    <figure className="b-diagram" aria-label={`${title}. ${frames.map((f) => `Moment ${f.index}: ${FRAME_LABEL[f.frame as keyof typeof FRAME_LABEL]}`).join('. ')}`}>
      <figcaption className="b-label b-muted">{title}</figcaption>
      <div className="b-structure" aria-hidden="true">
        {used.map((band) => (
          <div key={band} className="b-structure__band">
            <span className={`b-mono-sm ${band === 'present' ? 'b-muted' : 'b-accent'}`}>{band === 'flash-forward' ? 'Later' : band === 'present' ? 'Present' : 'Earlier'}</span>
            <span className="b-structure__cells">
              {frames.map((f) => {
                const here = (f.frame === 'parallel' ? 'present' : f.frame) === band;
                return <span key={f.index} className="b-structure__cell" data-on={here ? (band === 'present' ? 'present' : 'out') : undefined}>{here ? f.index : ''}</span>;
              })}
            </span>
          </div>
        ))}
      </div>
      <p className="b-small b-muted">Read left to right in page order. A moment above the present line happens later in the story than the ones around it.</p>
    </figure>
  );
}
