import { useState } from 'react';

import { TRIALS } from '@/features/scenario/content';
import { RANK_META, rankTier, type RankTier, type Trial } from '@/features/scenario/schema';
import { lastRun, useScenarios } from '@/features/scenario/store';
import { isRevealed } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { navigate } from '../../router/router';

import { Tag } from './kit';
import { SceneArt } from './SceneArt';

/** Ninja Rank Challenges (mobile RankChallenges): every rank open, one tab per rank. */
export function RankChallengeList() {
  const [rank, setRank] = useState<RankTier>('genin');
  const progress = useUser((s) => s.progress);
  const list = TRIALS.filter((t) => t.rank === rank);
  return (
    <div className="rank-challenges" style={{ ['--sc' as string]: 'var(--c-accent-bright)' }}>
      <div className="tabs" role="tablist" aria-label="Rank">
        {rankTier.options.map((r) => {
          const n = TRIALS.filter((t) => t.rank === r).length;
          return (
            <button key={r} type="button" role="tab" aria-selected={r === rank} className="tab" aria-current={r === rank ? 'page' : undefined} onClick={() => setRank(r)}>
              <span className="jp-small">{RANK_META[r].kanji}</span>{`${RANK_META[r].label}${n ? ` · ${n}` : ''}`}
            </button>
          );
        })}
      </div>
      <p className="small secondary">{RANK_META[rank].focus}</p>
      {list.length ? (
        <div className="trial-grid">
          {list.map((t) => (isRevealed(t.gate, progress) ? <TrialCard key={t.id} t={t} /> : <p key={t.id} className="caption muted">{`${t.code} is sealed — it relies on story you haven’t reached yet.`}</p>))}
        </div>
      ) : <p className="caption muted">No challenge at this rank yet — it’s being written. Every rank is open to you once it arrives.</p>}
    </div>
  );
}

function TrialCard({ t }: { t: Trial }) {
  const play = useScenarios((s) => s.plays[t.id]);
  const history = useScenarios((s) => s.history);
  const start = useScenarios((s) => s.start);
  const ongoing = play && play.phase !== 'done';
  const last = lastRun(history, t.id);
  const open = () => { if (!play || play.phase === 'done') start(t.id); navigate({ name: 'academy-trial', id: t.id }); };
  return (
    <button type="button" className="trial-card" onClick={open}>
      <span className="trial-card__art"><SceneArt preset={t.scenes[0]!.art} /></span>
      <span className="trial-card__body">
        <span className="label sc-accent">{`${t.code} · ${ongoing ? 'In progress' : last ? last.title : 'New'} · ${t.minutes}`}</span>
        <span className="subheading">{t.title}</span>
        <span className="small secondary">{t.premise}</span>
        <span className="chips">{t.tests.map((x) => <Tag key={x} label={x.toUpperCase()} tint="var(--c-text-secondary)" />)}</span>
        <span className="caption muted">{`${t.when} · SHINOBI Original Scenario`}</span>
        <span className="label sc-accent">{ongoing ? 'Continue' : last ? 'Play again' : 'Start'}</span>
      </span>
    </button>
  );
}
