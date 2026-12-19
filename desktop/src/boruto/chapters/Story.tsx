import { createContext, memo, useCallback, useContext, useMemo, useRef, useState } from 'react';

import { momentFrame, storyPictures } from '@/boruto/content/chapters/momentFrame';
import { FRAME_LABEL, type ChapterStory, type MomentView, type MomentVisualView } from '@/boruto/content/chapters/story';
import { useContentVersion } from '@/database/contentStore';
import { isUsable, type ImageRecord } from '@/database/media';
import { imageRecords } from '@/database/repository';

import { imageSrc } from '../../platform/images';
import { Icon } from '../../ui/Icon';
import type { Prompt } from '@/boruto/chapters/reader';
import { ChapterHeading, Disclosure, InlineEntry, Later } from './ChapterParts';
import { pad } from './reading';

import { MangaViewer } from './Viewer';

/** Opens the focused viewer on one of the chapter's pictures; the element is where focus returns on close. */
const OpenPicture = createContext<((assetId: string, from: HTMLElement) => void) | null>(null);

/** A picture the page draws: a usable registry record (the same check as hasPicture). */
const shown = (recordId: string, registry: readonly ImageRecord[]) => { const r = recordById(recordId, registry); return !!r && (r.module != null || isUsable(r)); };

export const StorySection = memo(function StorySection({ story, prompts }: { story: ChapterStory; prompts: Prompt[] }) {
  useContentVersion();
  const registry = imageRecords();
  const pictures = useMemo(() => storyPictures(story.moments, (id) => shown(id, registry)), [story, registry]);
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
    <section className="bch-story" data-stop="moments" data-section="moments" aria-label="Moments">
      <ChapterHeading title="Moments" index="02" kanji="話" />
      <ol className="bch-moments">
        {story.moments.map((m, i) => <Moment key={m.id} m={m} total={story.moments.length} prompt={prompts[i]} />)}
      </ol>
    </section>
    </OpenPicture.Provider>
  );
});

const EVIDENCE_TONE = { explicit: 'b-success', supported: 'b-accent', interpretation: 'b-warning' } as const;

const Moment = memo(function Moment({ m, total, prompt }: { m: MomentView; total: number; prompt: Prompt }) {
  useContentVersion();
  const visuals = m.visuals.filter(hasPicture);
  const title = prompt.context ?? 'Background to this scene';
  const context = m.context.map((p, i) => <p key={i}>{p}</p>);
  return (
    <li className="bch-scene" data-stop={m.key} data-moment={m.index} data-frame={m.frame}>
      <div className="bch-scene__title">
        <p><span>{pad(m.index)} / {pad(total)}</span>{m.frame !== 'present' && <strong>{FRAME_LABEL[m.frame]}</strong>}{m.typeLabel}</p>
        <h3 tabIndex={-1} aria-label={`Moment ${m.index} of ${total}, ${m.title}`}>{m.title}</h3>
      </div>
      {(m.scene || m.chronology) && <div className="bch-setting">
        {m.scene && <span><Icon name="pin" size={14} />{m.scene}</span>}
        {m.chronology && <span>{m.chronology}</span>}
      </div>}
      <div className="bch-prose">{m.essential.map((p, i) => <p key={i}>{p}</p>)}</div>
      {visuals.length > 0 && <div className="bch-art">
        {visuals.map((v) => <MomentVisual key={v.kind === 'image' ? v.assetId : v.key} v={v} />)}
      </div>}
      {m.context.length > 0 && (m.contextOpen
        ? <div className="bch-impact"><h4>{title}</h4>{context}</div>
        : <Disclosure id={`context-${m.key}`} label={title} icon="info" tone="note">{context}</Disclosure>)}
      {m.deeper.length > 0 && (
        <Disclosure id={`deeper-${m.key}`} label={prompt.deeper ?? 'Why this matters'} icon="spark" tone="note">
          {m.deeper.map((d, i) => (
            <div key={i}>
              <span className={`bch-evidence ${EVIDENCE_TONE[d.evidence]}`}>{d.label}</span>
              <p>{d.text}</p>
            </div>
          ))}
        </Disclosure>
      )}
      {m.links.length > 0 && (
        <div className="bch-people" role="group" aria-label="In this moment">
          {m.links.map((link) => (
            <InlineEntry key={link.entry.id} entry={link.entry} name={m.key}
              label={`${link.entry.name}, ${link.label}`} detail={link.role === 'introduced' ? link.label : undefined} />
          ))}
        </div>
      )}
      {m.deeperHidden || m.linksHidden ? <Later>More context opens as you read on</Later> : null}
    </li>
  );
});

/* ------------------------------------------------------------------ */
/* Pictures and diagrams                                               */
/* ------------------------------------------------------------------ */

let recordIndex: { from: readonly ImageRecord[]; map: Map<string, ImageRecord> } | null = null;
function recordById(id: string, all: readonly ImageRecord[] = imageRecords()): ImageRecord | undefined {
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
 * shows the panel description in a compact row, with a way to retry.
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
  if (!src || s === 'failed') {
    return (
      <figure className="b-mpic bch-missing">
        <figcaption className="b-mpic__alt">
          <strong>Panel unavailable</strong>
          <span>{alt}</span>
        </figcaption>
        {src && <button type="button" className="b-btn" data-variant="ghost" aria-label={`Retry loading this panel. ${alt}`}
          onClick={() => setState({ id, s: 'loading' })}>Retry</button>}
      </figure>
    );
  }
  const canOpen = !!openPicture;
  const style = { aspectRatio: String(frame.aspect), width: `min(100%, calc(${MAX_VH}vh * ${frame.aspect}))` };
  const img = (
    <img src={src} alt={canOpen ? '' : alt} loading="lazy" decoding="async" draggable={false}
      style={{ objectFit: frame.fit, objectPosition: frame.fit === 'cover' ? `${frame.focus.x * 100}% ${frame.focus.y * 100}%` : 'center' }}
      onLoad={() => setState({ id, s: 'loaded' })} onError={() => setState({ id, s: 'failed' })} />
  );
  return (
    <figure className="b-mpic" data-fit={frame.fit} style={style} data-loaded={s === 'loaded' || undefined}>
      {canOpen ? (
        <button type="button" className="b-mpic__open" data-asset={v.assetId} data-return={v.assetId} onClick={(e) => openPicture(v.assetId, e.currentTarget)}
          aria-label={`${alt}. Open the picture to zoom in${frame.fit === 'cover' ? ' and see the whole page' : ''}.`}>
          {img}
          <span className="b-mpic__mark" aria-hidden="true"><Icon name="search" size={14} /><span>{frame.fit === 'cover' ? 'View full page' : 'Zoom'}</span></span>
        </button>
      ) : img}
    </figure>
  );
}

/** A moment picture is never taller than this share of the window (vh), so a whole page fits on screen with its text around it. */
const MAX_VH = 69;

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
