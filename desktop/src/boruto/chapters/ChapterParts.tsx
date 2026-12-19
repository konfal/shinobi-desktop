import { useId, type ReactNode } from 'react';

import type { BorutoEntry } from '@/boruto/content/schema';
import { Icon, type IconName } from '../../ui/Icon';
import { Link } from '../../router/router';
import { useReadingFold } from '../useReadingFold';
import { RowArt } from '../ui/Picture';
import { entryRoute } from '../ui/Cards';

export function ChapterHeading({ index, title, kanji }: { index: string; title: string; kanji: string }) {
  return (
    <div className="bch-heading">
      <span aria-hidden="true">{index}<i />{kanji}</span>
      <h2 tabIndex={-1}>{title}</h2>
    </div>
  );
}

export function useChapterFold(id: string) {
  return useReadingFold(`chapter-${location.hash}-${id}`);
}

export function Disclosure({ id, label, icon, children, tone = 'plain' }: {
  id: string; label: string; icon: IconName; children: ReactNode; tone?: 'note' | 'plain' | 'recap';
}) {
  const panel = useId();
  const [open, toggle] = useChapterFold(id);
  return (
    <div className="bch-fold" data-tone={tone} data-open={open || undefined}>
      <button type="button" aria-expanded={open} aria-controls={panel} data-return={id} onClick={toggle}>
        <Icon name={icon} size={16} /><span>{label}</span><Icon name="down" size={14} />
      </button>
      <div id={panel} className="bch-fold__expand" inert={!open} aria-hidden={!open}>
        <div><div className="bch-fold__body">{children}</div></div>
      </div>
    </div>
  );
}

export function InlineEntry({ entry, detail, name, label }: {
  entry: BorutoEntry; detail?: string; name: string; label?: string;
}) {
  const width = entry.kind === 'character' ? 34 : entry.kind === 'ability' || entry.kind === 'artifact' ? 44 : 54;
  return (
    <Link to={entryRoute(entry.id)} data-return={`${name}-${entry.id}`} className="bch-person" aria-label={label}>
      <RowArt entry={entry} width={width} />
      <span>{entry.name}{detail && <small>{detail}</small>}</span>
      <Icon name="arrow" size={12} />
    </Link>
  );
}

export function Later({ children }: { children: ReactNode }) {
  return <p className="bch-later"><Icon name="lock" size={13} />{children}</p>;
}
