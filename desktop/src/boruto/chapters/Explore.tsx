import { memo, type ReactNode } from 'react';
import { roleLabel } from '@/boruto/content/chapters/story';
import type { Connection, Connections, Reader } from '@/boruto/chapters/reader';

import { Link } from '../../router/router';
import { Icon, type IconName } from '../../ui/Icon';
import { entryRoute } from '../ui/Cards';
import { BorutoImage, RowArt } from '../ui/Picture';
import { ChapterHeading, InlineEntry, Later, useChapterFold } from './ChapterParts';
import { category } from './ChapterNav';
import { pad } from './reading';

type Jump = (id: string) => void;
type ItemProps = { item: Connection; jump: Jump };
type Kind = Connections['key'];
const icons: Record<Kind, IconName> = { people: 'profile', groups: 'archives', abilities: 'spark', events: 'history', places: 'pin' };

export const Explore = memo(function Explore({ reader, jump }: { reader: Reader; jump: Jump }) {
  const { connections, hidden } = reader;
  if (!connections.length && !hidden) return null;
  return (
    <section className="bch-explore" data-stop="explore" data-section="explore" aria-label="Explore this chapter">
      <ChapterHeading title="Explore this chapter" index="03" kanji="探" />
      {connections.map(({ key, items }) => key === 'people'
        ? <People key={key} items={items} jump={jump} />
        : <Group key={key} kind={key} count={items.length}>
            <div className="bch-gallery" data-kind={key}>
              {items.map((item) => <Feature key={item.entry.id} item={item} jump={jump} kind={key} />)}
            </div>
          </Group>)}
      {hidden > 0 && <Later>{hidden} more {hidden === 1 ? 'connection opens' : 'connections open'} as you read on</Later>}
    </section>
  );
});

function Group({ kind, label, name, count, children }: { kind: Kind; label?: string; name?: string; count: number; children: ReactNode }) {
  return (
    <section className="bch-group" data-stop={name ?? kind} aria-label={label ?? category[kind]}>
      <h3 tabIndex={-1}><Icon name={icons[kind]} size={18} />{label ?? category[kind]}<span>{count}</span></h3>
      {children}
    </section>
  );
}

function People({ items, jump }: { items: Connection[]; jump: Jump }) {
  const cast = items.filter((i) => i.role && i.role !== 'mentioned');
  const mentions = items.filter((i) => i.role === 'mentioned');
  const related = items.filter((i) => !i.role);
  const [more, toggle] = useChapterFold('ensemble');
  const visible = cast.length > 6 && !more ? Math.max(4, cast.filter((i) => i.role === 'central' || i.role === 'introduced').length) : cast.length;
  const compact = cast.slice(visible);
  return (
    <>
      {cast.length > 0 && (
        <Group kind="people" label="Appearing in this chapter" count={cast.length}>
          <div className="bch-cast">
            {cast.slice(0, visible).map((item) => <Character item={item} key={item.entry.id} jump={jump} />)}
          </div>
          {compact.length > 0 && <div className="bch-people bch-compact">
            {compact.map((i) => <InlineEntry name="cast" key={i.entry.id} entry={i.entry} />)}
          </div>}
          {cast.length > 6 && (compact.length > 0 || more) && (
            <button type="button" className="bch-more" data-return="more-cast" aria-expanded={more} onClick={toggle}>
              {more ? 'Show fewer roles' : `Show ${compact.length} more character ${compact.length === 1 ? 'role' : 'roles'}`}
              <Icon name={more ? 'up' : 'down'} size={14} />
            </button>
          )}
        </Group>
      )}
      {mentions.length > 0 && <Supporting name="mentions" first={!cast.length} title="Mentioned only" items={mentions} jump={jump} />}
      {related.length > 0 && <Supporting name="related" first={!cast.length && !mentions.length} title="Related characters" items={related} jump={jump} />}
    </>
  );
}

function Supporting({ items, title, first, name, jump }: { items: Connection[]; title: string; first: boolean; name: string; jump: Jump }) {
  const [more, toggle] = useChapterFold(name);
  const details = items.some((i) => i.note || i.span || i.moments.length);
  return (
    <Group kind="people" name={first ? 'people' : name} count={items.length} label={title}>
      {more ? <div className="bch-cast">{items.map((i) => <Character key={i.entry.id} item={i} jump={jump} />)}</div>
        : <div className="bch-people">{items.map((i) => <InlineEntry name={name} key={i.entry.id} entry={i.entry} />)}</div>}
      {details && <button type="button" className="bch-more" data-return={name} aria-expanded={more} onClick={toggle}>
        {more ? 'Show less' : name === 'mentions' ? 'Where they’re mentioned' : 'How they connect'}
        <Icon name={more ? 'up' : 'down'} size={14} />
      </button>}
    </Group>
  );
}

function Character({ item, jump }: ItemProps) {
  const { entry, note, role, span } = item;
  const detail = role === 'introduced' ? roleLabel(role, entry.kind) : role === 'central' ? 'Central role' : undefined;
  return (
    <div className="bch-character" data-stop={`record-${entry.id}`}>
      <Link to={entryRoute(entry.id)} data-return={`record-${entry.id}`} className="bch-record">
        <RowArt entry={entry} width={62} />
        <div className="bch-description">
          <h4>{entry.name}<Icon name="arrow" size={16} /></h4>
          {(detail || span) && <small>{[detail, span?.label].filter(Boolean).join(' · ')}</small>}
          {note && <p>{note}</p>}
        </div>
      </Link>
      <Moments item={item} jump={jump} />
    </div>
  );
}

function Feature({ item, jump, kind }: ItemProps & { kind: Kind }) {
  const { entry, role, note, span } = item;
  const detail = role ? roleLabel(role, entry.kind) : span ? 'Across chapters' : null;
  const timeline = kind === 'events';
  const label = [timeline && 'View in Chronicle', detail, span?.label].filter(Boolean).join(' · ');
  return (
    <div className="bch-feature" data-stop={`record-${entry.id}`}>
      <Link className="bch-record" to={entryRoute(entry.id)} data-return={`record-${entry.id}`}>
        <div className="bch-plate">
          {kind === 'abilities' ? <RowArt entry={entry} fill /> : (
            <BorutoImage entry={entry} placement={kind === 'places' ? 'environment' : 'banner'}
              frame={kind === 'groups' ? 2 : 16/9} decorative framed={false} />
          )}
        </div>
        <div className="bch-description">
          <div className="bch-feature__title">
            <h4>{entry.name}<Icon name="arrow" size={16} /></h4>
            {label && <small>{label}</small>}
          </div>
          {note && <p>{note}</p>}
        </div>
      </Link>
      <Moments item={item} jump={jump} />
    </div>
  );
}

/** The archive link and scene references are siblings, including the keyboard targets. */
function Moments({ item, jump }: ItemProps) {
  const { moments, entry } = item;
  const [more, toggle] = useChapterFold('refs-' + entry.id);
  if (!moments.length) return null;
  return (
    <div className="bch-refs">
      {(more ? moments : moments.slice(0, 1)).map((m, i) => (
        <div key={m.id}>
          <button type="button" className="bch-jump" data-return={`ref-${entry.id}-${m.key}`} onClick={() => jump(m.key)}
            aria-label={`Go to moment ${m.index}, ${m.title}, for ${entry.name}`}>
            <Icon name="up" size={14} /><span>{pad(m.index)} · {m.title}</span>
          </button>
          {i === 0 && moments.length > 1 && <button type="button" aria-expanded={more}
            aria-label={`${more ? 'Hide' : 'Show'} ${moments.length - 1} more scenes for ${entry.name}`}
            data-return={`more-${entry.id}`} className="bch-extra" onClick={toggle}>
            {more ? 'Less' : `+${moments.length-1}`}<Icon name={more ? 'up' : 'down'} size={13} />
          </button>}
        </div>
      ))}
    </div>
  );
}
