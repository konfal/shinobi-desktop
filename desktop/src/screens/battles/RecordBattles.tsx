import { useMemo } from 'react';

import { catalogue, type BattleFilters } from '@/features/battles/model';
import { lookup, useBattles } from '@/features/battles/useBattles';

import { Link } from '../../router/router';
import { Icon } from '../../ui/Icon';
import { BattleRow } from './kit';

/**
 * "Battle analyses" on a character or technique record: the analyses this
 * record is genuinely part of, from the shared catalogue filter. That filter
 * only matches a character by a revealed, unmasked participation and a
 * technique by meaningful involvement, so a masked identity is never given
 * away here. Renders nothing when there is no analysis to point to.
 */
export function RecordBattles({ filter, name }: { filter: Pick<BattleFilters, 'character' | 'ability'>; name: string }) {
  const { battles, progress } = useBattles();
  const cards = useMemo(() => catalogue(battles, filter, progress, lookup), [battles, filter.character, filter.ability, progress]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!cards.length) return null;
  const params = filter.character ? { character: filter.character } : { ability: filter.ability! };
  return (
    <section className="record-block bi bi-recordblock" aria-labelledby="record-battles">
      <h2 className="record-block__head" id="record-battles"><span className="subheading">Battle analyses</span><span className="jp-small muted">戦</span></h2>
      <p className="small secondary">{filter.character ? `Fights ${name} took part in, analysed move by move from the manga.` : `Fights where ${name} made the difference, analysed move by move from the manga.`}</p>
      <div className="bi-rows">{cards.slice(0, 4).map((c) => <BattleRow key={c.id} card={c} />)}</div>
      {cards.length > 4 ? (
        <Link to={{ name: 'battles-catalogue', params }} className="bi-textlink">{`All ${cards.length} analyses`} <Icon name="arrow" size={14} /></Link>
      ) : null}
    </section>
  );
}
