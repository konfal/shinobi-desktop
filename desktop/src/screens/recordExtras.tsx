import { useEffect, useState } from 'react';

import type { Completeness } from '@/database/completeness';
import type { ImageRecord } from '@/database/media';
import { galleryImages } from '@/database/repository';
import type { EntityRef, Provenance } from '@/database/types';
import { placeById } from '@/features/atlas/data/places';
import { startComparisonWith } from '@/features/appearances/actions';
import { inRoster } from '@/features/chronicle/roster';
import { getFeature } from '@/features/directory/registry';
import { relatedExperiences, type RelatedLink, type RelatedTopic } from '@/features/directory/related';
import { useUser } from '@/store/user';

import { elementStyle } from '../design/theme';
import { fromMobileHref } from '../lib/features';
import { openExternal } from '../platform/external';
import { focusPosition, imageSrc } from '../platform/images';
import { navigate } from '../router/router';
import { Chip } from '../ui/Editorial';
import { Icon } from '../ui/Icon';

/* Gallery ----------------------------------------------------------------- */

const ROLE_LABEL: Record<ImageRecord['role'], string> = {
  portrait: 'Portrait', hero: 'Key art', thumbnail: 'Portrait', environment: 'Environment', banner: 'Banner',
  action: 'In action', transformation: 'Transformation', gallery: 'Reference',
};

/**
 * A record's approved images beyond its cover (shared `galleryImages`, which
 * applies provenance and visual spoiler gates). Click opens a lightbox;
 * ← / → move between images, Esc closes.
 */
export function Gallery({ entity, title = 'Gallery' }: { entity: EntityRef; title?: string }) {
  const progress = useUser((s) => s.progress);
  const { images, withheld } = galleryImages(entity, progress);
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length && !withheld) return null;
  return (
    <section className="record-block gallery">
      <h2 className="record-block__head"><span className="subheading">{title}</span><span className="jp-small muted">絵</span></h2>
      {withheld ? <p className="caption muted">{`${withheld} more sealed until you read further`}</p> : null}
      {images.length ? (
        <div className="gallery__strip">
          {images.map((r, i) => {
            const ratio = r.width && r.height ? r.width / r.height : 4 / 5;
            return (
              <button key={r.id} type="button" className="gallery__item" style={{ width: Math.min(300, Math.max(120, 180 * ratio)) }} onClick={() => setOpen(i)} aria-label={r.caption ?? ROLE_LABEL[r.role]}>
                <img src={imageSrc(r)} alt="" loading="lazy" style={{ objectPosition: focusPosition(r) }} />
                <span className="caption muted">{r.caption ?? ROLE_LABEL[r.role]}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      {open !== null ? <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}

function Lightbox({ images, index, onIndex, onClose }: { images: ImageRecord[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const r = images[index];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      else if (e.key === 'ArrowRight' && index < images.length - 1) onIndex(index + 1);
      else if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [index, images.length, onIndex, onClose]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={r.caption ?? 'Image'} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <img src={imageSrc(r)} alt={r.caption ?? ''} />
      <div className="lightbox__meta">
        {r.caption ? <span className="body">{r.caption}</span> : null}
        <span className="caption muted">{[r.attribution, r.source].filter(Boolean).join(' · ')}</span>
        {images.length > 1 ? <span className="caption muted">{`${index + 1} of ${images.length} · ← → to move`}</span> : null}
      </div>
      <button type="button" className="icon-btn lightbox__close" aria-label="Close image" onClick={onClose}><Icon name="close" size={20} /></button>
      {index > 0 ? <button type="button" className="icon-btn lightbox__nav lightbox__nav--prev" aria-label="Previous image" onClick={() => onIndex(index - 1)}><Icon name="back" size={20} /></button> : null}
      {index < images.length - 1 ? <button type="button" className="icon-btn lightbox__nav lightbox__nav--next" aria-label="Next image" onClick={() => onIndex(index + 1)}><Icon name="arrow" size={20} /></button> : null}
    </div>
  );
}

/* Record panel ------------------------------------------------------------ */

const STATUS: Record<Provenance['status'], { label: string; tone?: 'canon' | 'estimate' | 'accent' }> = {
  imported: { label: 'Imported · unreviewed', tone: 'estimate' },
  normalized: { label: 'Imported · unreviewed', tone: 'estimate' },
  'needs-review': { label: 'Awaiting editorial verification', tone: 'estimate' },
  reviewed: { label: 'Reviewed', tone: 'accent' },
  verified: { label: 'Verified', tone: 'canon' },
};
const TIER = { complete: 'Complete profile', partial: 'Partial profile', stub: 'Basic record' } as const;

/** Where an entry comes from and how complete it is (mobile RecordPanel); never hides gaps. */
export function RecordPanel({ provenance, completeness, awaiting = 0, shownUnverified = 0, debut }: {
  provenance: Provenance; completeness: Completeness; awaiting?: number; shownUnverified?: number; debut?: string;
}) {
  const s = STATUS[provenance.status];
  return (
    <div className="record-panel">
      {debut ? <p className="small secondary">{debut}</p> : null}
      <div className="chips">
        <Chip tone={completeness.tier === 'complete' ? 'canon' : undefined}>{TIER[completeness.tier]}</Chip>
        <Chip tone={s.tone}>{s.label}</Chip>
        {provenance.conflicts?.length ? <span className="chip chip--speculation">{`${provenance.conflicts.length} source conflict${provenance.conflicts.length > 1 ? 's' : ''}`}</span> : null}
      </div>
      {completeness.missing.length ? <p className="caption muted">{`Not yet recorded: ${completeness.missing.join(', ')}.`}</p> : null}
      {awaiting > 0 ? <p className="caption muted">{`${awaiting} imported ${awaiting === 1 ? 'detail is' : 'details are'} hidden until an editor confirms when ${awaiting === 1 ? 'it is' : 'they are'} revealed in the story.`}</p> : null}
      {shownUnverified > 0 ? <p className="caption muted">{`${shownUnverified} ${shownUnverified === 1 ? 'detail' : 'details'} on this page ${shownUnverified === 1 ? 'is an unverified import' : 'are unverified imports'} (source listings not yet checked against the manga) — treat ${shownUnverified === 1 ? 'it' : 'them'} as leads, not confirmed facts.`}</p> : null}
      {provenance.conflicts?.length ? <p className="caption muted">{`Sources disagree: ${provenance.conflicts.join('; ')}.`}</p> : null}
      <ul className="record-panel__sources">
        {provenance.sources.map((src, i) => (
          <li key={`${src.work}-${i}`}>
            {src.url ? (
              <button type="button" className="link-btn caption accent-link" onClick={() => void openExternal(src.url!)}>{`${src.work}${src.externalId ? ` · ${src.externalId}` : ''}`}</button>
            ) : <span className="caption muted">{`${src.work}${src.locator ? ` · ${src.locator}` : ''}${src.externalId ? ` · ${src.externalId}` : ''}`}</span>}
            {src.licence ? <span className="caption muted record-panel__licence">{src.licence}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Related experiences ------------------------------------------------------ */

/** The other SHINOBI experiences that say more about a record (shared `relatedExperiences`). */
export function relatedFor(ref: EntityRef, name: string, exclude: RelatedTopic[] = []): RelatedLink[] {
  return relatedExperiences({
    ref, name,
    inChronicle: ref.kind === 'character' && inRoster(ref.id),
    onAtlas: (ref.kind === 'village' || ref.kind === 'location') && placeById.has(ref.id),
  }).filter((l) => !exclude.includes(l.topic) && !!fromMobileHref(l.href));
}

export function openRelated(link: RelatedLink) {
  if (link.appearancesPick) startComparisonWith(link.appearancesPick);
  const to = fromMobileHref(link.href);
  if (to) navigate(to);
}

export function RelatedExperiences({ links, title = 'Across SHINOBI' }: { links: RelatedLink[]; title?: string }) {
  if (!links.length) return null;
  return (
    <section className="record-block">
      <h2 className="record-block__head"><span className="subheading">{title}</span><span className="jp-small muted">繋</span></h2>
      <div className="related-list">
        {links.map((l) => {
          const f = getFeature(l.featureId);
          return (
            <button key={l.href} type="button" className="related-row" onClick={() => openRelated(l)} style={f ? elementStyle(f.element) : undefined}>
              <span className="related-row__seal">{f?.kanji}</span>
              <span className="related-row__text"><span className="bodyStrong">{l.label}</span><span className="caption secondary">{l.caption}</span></span>
              <Icon name="arrow" size={14} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
