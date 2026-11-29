import { PERIOD_LABEL, rankLabel, rankTimeline } from '@/database/ranks';
import { getJutsu, getVisibleEntity } from '@/database/repository';
import type { Character } from '@/database/types';
import { clueById, questions, type Play } from '@/features/scenario/engine';
import type { CastMember, Scenario } from '@/features/scenario/schema';
import { CLUE_KIND } from '@/features/scenario/ui/theme';
import { isFactRevealed } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { markOf } from '../../lib/entities';
import { navigate } from '../../router/router';
import { Art } from '../../ui/Art';
import { SidePanel } from '../../ui/Dialog';

import { OriginalTag, Tag } from './kit';

const NATURE = { fire: 'Fire', wind: 'Wind', lightning: 'Lightning', earth: 'Earth', water: 'Water', yin: 'Yin', yang: 'Yang' } as const;

export interface CastAction { id: string; label: string; detail?: string; onPress: () => void }

/** A teammate's file (mobile CharacterSheet): their record as of the scenario's period, and what they can do here. */
export function CharacterPanel({ sc, member, onClose, actions = [] }: { sc: Scenario; member?: CastMember; onClose: () => void; actions?: CastAction[] }) {
  const progress = useUser((s) => s.progress);
  const c = member ? (getVisibleEntity({ kind: 'character', id: member.character }, progress) as Character | undefined) : undefined;
  const name = c?.name ?? member?.role ?? '';
  const village = c?.village && isFactRevealed(c.village, progress) ? getVisibleEntity({ kind: 'village', id: c.village.value }, progress)?.name : undefined;
  const clan = c?.clan && isFactRevealed(c.clan, progress) && c.clan.gateStatus !== 'inferred' ? getVisibleEntity({ kind: 'clan', id: c.clan.value }, progress)?.name : undefined;
  const rank = c ? rankTimeline(c, progress).filter((r) => r.period === sc.period).at(-1) : undefined;
  const natures = c ? c.natures.filter((n) => isFactRevealed(n, progress)).map((n) => NATURE[n.value]) : [];
  const techniques = c ? c.techniques.filter((t) => isFactRevealed(t, progress)).map((t) => getJutsu(t.value)).filter((j) => j && isFactRevealed(j, progress)).slice(0, 5).map((j) => j!.name) : [];
  const intro = c?.intro.find((p) => isFactRevealed(p, progress))?.value;
  return (
    <SidePanel open={!!member} onClose={onClose} title={name}>
      {member ? (
        <div className="cast-file">
          <div className="cast-file__head">
            {c ? <Art entity={{ kind: 'character', id: c.id }} placement="portrait" element={c.element} mark={markOf(c)} className="cast-file__art" /> : null}
            <div>
              {c?.nameJp ? <p className="jp-small secondary">{c.nameJp}</p> : null}
              {c?.tagline ? <p className="small secondary">{c.tagline}</p> : null}
            </div>
          </div>
          <dl className="facts">
            {village ? <Row k="Village" v={village} /> : null}
            {clan ? <Row k="Clan" v={clan} /> : null}
            <Row k={`Rank · ${PERIOD_LABEL[sc.period]}`} v={rank ? rankLabel(rank) : 'Not recorded for this period'} />
            {natures.length ? <Row k="Chakra natures" v={natures.join(', ')} /> : null}
            {techniques.length ? <Row k="Known techniques" v={techniques.join(', ')} /> : null}
          </dl>
          {intro ? <p className="small secondary">{intro}</p> : null}
          {c ? <button type="button" className="btn btn--ghost" onClick={() => { onClose(); navigate({ name: 'record', ref: { kind: 'character', id: c.id } }); }}>Full profile — your place is kept</button> : null}
          <hr className="rule" />
          <OriginalTag />
          <span className="label muted">In this scenario</span>
          {member.contributes ? <p className="small">{member.contributes}</p> : null}
          {actions.map((a) => (
            <button key={a.id} type="button" className="sc-action" onClick={a.onPress}>
              <span className="bodyStrong">{a.label}</span>
              {a.detail ? <span className="caption muted">{a.detail}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </SidePanel>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="facts__row"><dt className="label muted">{k}</dt><dd>{v}</dd></div>;
}

/** Objective, open questions, discoveries and people (mobile Notebook). Also shown inline on wide windows. */
export function NotebookBody({ sc, play }: { sc: Scenario; play: Play }) {
  const qs = questions(sc, play);
  const showQuestions = qs.length > 0 && play.difficulty !== 'anbu';
  const found = play.clues.map((id) => clueById(sc, id)).filter((c) => !!c);
  return (
    <div className="notebook">
      <span className="label muted">Objective</span>
      <p className="small">{sc.briefing.objective}</p>
      {showQuestions ? (
        <>
          <span className="label muted">Questions</span>
          <ul className="notebook__qs">
            {qs.map((q) => (
              <li key={q.id} data-closed={q.closed || undefined}>
                <span className="notebook__mark">{q.closed ? '✓' : '?'}</span>
                <span><span className="small">{q.text}</span>{q.closed ? <span className="caption muted">{q.answer}</span> : null}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <span className="label muted">{`Discoveries · ${found.length}`}</span>
      {found.length ? found.map((c) => (
        <div key={c.id} className="clue">
          <div className="clue__head"><Tag label={CLUE_KIND[c.kind]!.label.toUpperCase()} tint={CLUE_KIND[c.kind]!.tint} /><span className="caption muted">{c.source}</span></div>
          <p className="bodyStrong">{c.title}</p>
          <p className="small secondary">{c.text}</p>
        </div>
      )) : <p className="small muted">Nothing yet. Examine the scene, talk to people and ask your team.</p>}
      <span className="label muted">People</span>
      {sc.extras.map((x) => <p key={x.id} className="small secondary">{`${x.name} — ${x.role}`}</p>)}
      <p className="caption muted">Click a portrait in the scene to read about the Naruto characters on your team.</p>
    </div>
  );
}

export function NotebookPanel({ sc, play, open, onClose }: { sc: Scenario; play: Play; open: boolean; onClose: () => void }) {
  return <SidePanel open={open} onClose={onClose} title={sc.kind === 'investigation' ? 'Notebook' : 'Mission notes'}><NotebookBody sc={sc} play={play} /></SidePanel>;
}
