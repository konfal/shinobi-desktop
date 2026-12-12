import { memo, type ReactNode } from 'react';

import { ABILITY_LABEL, ERA_LABEL, KIND_LABEL, membersOf } from '@/boruto/content/repository';
import type { BorutoEntry } from '@/boruto/content/schema';
import { useBoruto } from '@/boruto/store';
import { ROW_LAYOUT } from '@/boruto/ui/artPresentation';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';

import { MonoTag } from './Kit';
import { borutoArt, BorutoImage, RowArt } from './Picture';

/**
 * The Boruto universe's cards on the desktop (phone: src/boruto/ui/Cards.tsx).
 * Every card is one link (a real anchor: focusable, middle-click safe) to
 * the entry. Pictures keep their own regions: text sits on artwork only
 * where the phone does it (the portrait card's name over its fade).
 */

export const labelOf = (e: BorutoEntry) => (e.ability ? ABILITY_LABEL[e.ability.type] : KIND_LABEL[e.kind]);
export const entryRoute = (id: string): Route => ({ name: 'boruto', page: { screen: 'entry', id } });

/** Portrait card for people: 4:5 art, Japanese name and name over a fade at its foot. */
export const CharacterCard = memo(function CharacterCard({ entry, framed = true }: { entry: BorutoEntry; framed?: boolean }) {
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-portrait" aria-label={`${entry.name}. ${entry.tagline}`}>
      <BorutoImage entry={entry} placement="portrait" frame={4 / 5} framed={framed} className="b-portrait__art" decorative />
      <span className="b-portrait__fade" aria-hidden="true" />
      <span className="b-portrait__text">
        {entry.nameJp ? <span className="b-mono-sm b-accent">{entry.nameJp}</span> : null}
        <span className="b-subheading b-clamp2">{entry.name}</span>
      </span>
    </Link>
  );
});

/** Wide editorial card: the picture in its own band at its own proportions, then label, title and a line. */
export const EditorialCard = memo(function EditorialCard({ entry, eyebrow }: { entry: BorutoEntry; eyebrow?: string }) {
  const placement = entry.kind === 'village' || entry.kind === 'location' ? 'environment' : 'hero';
  const art = borutoArt(entry, placement);
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-editorial" aria-label={`${entry.name}. ${entry.tagline}`}>
      <span className="b-editorial__art" style={{ aspectRatio: art.frame }}>
        <BorutoImage entry={entry} placement={placement} frame={art.frame} decorative />
        <span className="b-fade b-fade--card" aria-hidden="true" />
      </span>
      <span className="b-editorial__text">
        <span className="b-mono b-accent">{eyebrow ?? labelOf(entry)}</span>
        <span className="b-title b-title--card">{entry.name}</span>
        <span className="b-small b-ice b-clamp2">{entry.tagline}</span>
      </span>
    </Link>
  );
});

/** Technical ability card: the row plate, mono classification, name, line and spec. */
export const AbilityCard = memo(function AbilityCard({ entry }: { entry: BorutoEntry }) {
  const spec = entry.ability?.profile?.find((f) => !f.gate)?.value;
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-ability" aria-label={`${entry.name}, ${labelOf(entry)}. ${entry.tagline}`}>
      <RowArt entry={entry} height={72} />
      <span className="b-ability__text">
        <span className="b-mono-sm b-accent">{labelOf(entry)}</span>
        <span className="b-subheading b-clamp1">{entry.name}</span>
        <span className="b-small b-muted b-clamp2">{entry.tagline}</span>
        {spec ? <span className="b-mono-sm b-faint b-clamp1">{spec}</span> : null}
      </span>
    </Link>
  );
});

/** Group card: the group's own picture in a 2:1 band, then what it is. */
export const GroupCard = memo(function GroupCard({ entry, members }: { entry: BorutoEntry; members?: number }) {
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-group" aria-label={`${entry.name}, ${labelOf(entry)}. ${entry.tagline}`}>
      <span className="b-group__art"><RowArt entry={entry} width={1000} /></span>
      <span className={`b-mono-sm ${entry.kind === 'clan' ? 'b-ice' : 'b-accent'}`}>{entry.kind === 'clan' ? 'Clan · bloodline' : labelOf(entry)}</span>
      <span className="b-subheading b-clamp2">{entry.name}</span>
      <span className="b-small b-muted b-clamp3">{entry.tagline}</span>
      {members ? <span className="b-mono-sm b-faint b-group__foot">{members} known members</span> : null}
    </Link>
  );
});

/** Archive row: the row picture, name, line, and a quiet type · era line. */
export const EntryRow = memo(function EntryRow({ entry, trailing, note }: { entry: BorutoEntry; trailing?: string; note?: string }) {
  return (
    <Link to={entryRoute(entry.id)} className="b-row" aria-label={`${entry.name}, ${labelOf(entry)}. ${note ?? entry.tagline}`}>
      <RowArt entry={entry} />
      <span className="b-row__text">
        <span className="b-strong b-clamp2">{entry.name}</span>
        <span className="b-small b-muted b-clamp2">{note ?? entry.tagline}</span>
        <span className="b-mono-sm b-faint b-clamp1">{[labelOf(entry), entry.era ? ERA_LABEL[entry.era] : undefined].filter(Boolean).join(' · ')}</span>
      </span>
      {trailing ? <MonoTag>{trailing}</MonoTag> : <Icon name="arrow" size={16} className="b-row__go" />}
    </Link>
  );
});

/** A link to another entry inside a LinkGroup: name, what it is to this page, quiet metadata. */
export const LinkRow = memo(function LinkRow({ entry, note, trailing, showType = true, contextEra }: {
  entry: BorutoEntry; note?: string; trailing?: string; showType?: boolean; contextEra?: BorutoEntry['era'];
}) {
  const type = showType ? labelOf(entry) : undefined;
  const era = entry.era && entry.era !== contextEra ? ERA_LABEL[entry.era] : undefined;
  const meta = [type, era].filter(Boolean).join(' · ');
  return (
    <li>
      <Link to={entryRoute(entry.id)} className="b-link" aria-label={[entry.name, note ?? entry.tagline, labelOf(entry), era].filter(Boolean).join('. ')}>
        <BorutoImage entry={entry} placement="thumbnail" framed={false} className="b-link__art" decorative />
        <span className="b-link__text">
          <span className="b-strong b-clamp2">{entry.name}</span>
          <span className={`b-small ${note ? 'b-ice' : 'b-muted'} b-clamp2`}>{note ?? entry.tagline}</span>
          {meta ? <span className="b-mono-sm b-faint b-clamp1">{meta}</span> : null}
        </span>
        {trailing ? <MonoTag tone="accent">{trailing}</MonoTag> : <Icon name="arrow" size={15} className="b-link__go" />}
      </Link>
    </li>
  );
});

/** A titled group of LinkRows on one quiet surface. */
export function LinkGroup({ label, count, children }: { label?: string; count?: number; children: ReactNode }) {
  return (
    <div className="b-linkgroup">
      {label ? (
        <div className="b-linkgroup__head">
          <h3 className="b-label b-ice">{label}</h3>
          {count !== undefined ? <span className="b-mono b-muted" aria-label={`${count} ${count === 1 ? 'link' : 'links'}`}>{count}</span> : null}
        </div>
      ) : null}
      <ul className="b-linkgroup__list">{children}</ul>
    </div>
  );
}

/** Archive row for groups: the 2:1 group picture, what it is, the name, its line and its visible members. */
export const RosterRow = memo(function RosterRow({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const members = membersOf(entry, spoilers);
  const leader = members.find((m) => m.type === 'leader');
  return (
    <Link to={entryRoute(entry.id)} className="b-row" aria-label={`${entry.name}, ${labelOf(entry)}. ${entry.tagline}`}>
      <RowArt entry={entry} />
      <span className="b-row__text">
        <span className="b-mono-sm"><span className="b-accent">{labelOf(entry)}</span>{entry.era ? <span className="b-faint"> · {ERA_LABEL[entry.era]}</span> : null}</span>
        <span className="b-subheading b-clamp1">{entry.name}</span>
        <span className="b-small b-muted b-clamp2">{entry.tagline}</span>
        {members.length ? <span className="b-mono-sm b-faint b-clamp1">{members.length} known {members.length === 1 ? 'member' : 'members'}{leader ? ` · led by ${leader.entry.name}` : ''}</span> : null}
      </span>
      <Icon name="arrow" size={16} className="b-row__go" />
    </Link>
  );
});

/**
 * The desktop archive tile (teams, organisations, clans, places, abilities,
 * artifacts). The picture leads: it is the same record the phone's archive
 * row shows (borutoRowImage), at the row's own proportions (2:1 for a group,
 * 16:9 for a place, 4:3 for a technique or object) and with the same fit and
 * focal rules (rowPresentation), so a team shot that would lose members is
 * shown whole rather than cropped. Only the size changes: a monitor has room
 * to show who is in the picture. Text sits below the picture, never on it.
 */
export const ArchiveTile = memo(function ArchiveTile({ entry, note }: { entry: BorutoEntry; note?: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const layout = ROW_LAYOUT[entry.kind];
  const group = layout === 'group';
  const members = group ? membersOf(entry, spoilers) : [];
  const leader = members.find((m) => m.type === 'leader');
  const spec = entry.ability?.profile?.find((f) => !f.gate)?.value;
  const fact = group && members.length
    ? `${members.length} known ${members.length === 1 ? 'member' : 'members'}${leader ? ` · led by ${leader.entry.name}` : ''}`
    : spec;
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-tile" data-layout={layout} aria-label={`${entry.name}, ${labelOf(entry)}. ${note ?? entry.tagline}${fact ? `. ${fact}` : ''}`}>
      <span className="b-tile__art"><RowArt entry={entry} fill /></span>
      <span className="b-tile__text">
        <span className="b-mono-sm"><span className="b-accent">{labelOf(entry)}</span>{entry.era ? <span className="b-muted"> · {ERA_LABEL[entry.era]}</span> : null}</span>
        <span className="b-heading b-clamp2">{entry.name}</span>
        <span className="b-small b-ice b-clamp3">{note ?? entry.tagline}</span>
        {fact ? <span className="b-tile__fact b-small b-muted b-clamp2">{fact}</span> : null}
      </span>
    </Link>
  );
});

/**
 * Feature card for an ability or power system: art and text side by side
 * (the phone's split layout, which a desktop card is always wide enough
 * for), each in its own region, height following the content.
 */
export const FeatureCard = memo(function FeatureCard({ entry, eyebrow, tags }: { entry: BorutoEntry; eyebrow: string; tags?: { label: string; accent?: boolean }[] }) {
  const art = borutoArt(entry, 'hero', { range: [4 / 5, 4 / 3] });
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-feature" aria-label={`${entry.name}. ${entry.tagline}`}>
      <span className="b-feature__text">
        <span className="b-mono b-accent">{eyebrow}</span>
        <span className="b-title">{entry.name}</span>
        <span className="b-small b-ice b-clamp3">{entry.tagline}</span>
        {tags?.length ? <span className="b-feature__tags">{tags.map((t) => <MonoTag key={t.label} tone={t.accent ? 'accent' : undefined}>{t.label}</MonoTag>)}</span> : null}
      </span>
      <span className="b-feature__art" style={{ aspectRatio: art.frame }}>
        <BorutoImage entry={entry} placement="hero" framed={false} frame={art.frame} decorative />
        <span className="b-fade b-fade--side" aria-hidden="true" />
      </span>
    </Link>
  );
});

/** Banner card for teams and formations: the banner band at its own proportions, then the text. */
export const BannerCard = memo(function BannerCard({ entry, eyebrow, footer }: { entry: BorutoEntry; eyebrow: string; footer?: string }) {
  const art = borutoArt(entry, 'banner', { range: [2, 3] });
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-banner" aria-label={`${entry.name}. ${entry.tagline}`}>
      <span className="b-banner__art" style={{ aspectRatio: art.frame }}>
        <BorutoImage entry={entry} placement="banner" framed={false} frame={art.frame} decorative />
        <span className="b-fade b-fade--banner" aria-hidden="true" />
      </span>
      <span className="b-banner__text">
        <span className="b-mono-sm b-accent">{eyebrow}</span>
        <span className="b-heading b-clamp2">{entry.name}</span>
        <span className="b-small b-ice b-clamp2">{entry.tagline}</span>
        {footer ? <span className="b-mono-sm b-muted b-clamp1">{footer}</span> : null}
      </span>
    </Link>
  );
});
