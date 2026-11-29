import { getVisibleEntity } from '@/database/repository';
import { elements } from '@/design-system/tokens';
import { ACHIEVEMENTS } from '@/features/academy/achievements';
import { CATEGORIES } from '@/features/academy/challenges';
import { ranks } from '@/features/academy/ranks';
import { useAcademy } from '@/features/academy/useAcademy';
import { useUser } from '@/store/user';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { EditorialLabel, SectionHeader, Seal } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { RankChallengeList } from '../scenario/RankChallenges';

const NATURE_LABEL = { fire: 'Fire', wind: 'Wind', lightning: 'Lightning', earth: 'Earth', water: 'Water', yin: 'Yin', yang: 'Yang' } as const;
const quiz = (category: string): Route => ({ name: 'academy-quiz', category });

/**
 * Academy (mobile Academy tab): identity, rank challenges, archive rank,
 * knowledge quizzes and achievements — all from the shared `useAcademy`.
 * Desktop: identity and rank sit beside the quizzes; achievements in a grid.
 */
export function AcademyScreen() {
  const progress = useUser((s) => s.progress);
  const { pool, points, rank, state, achievements, titles, identity, mastered, missed } = useAcademy();
  const masteredSet = new Set(mastered);
  const village = identity.village ? getVisibleEntity({ kind: 'village', id: identity.village }, progress) : undefined;
  const clan = identity.clan ? getVisibleEntity({ kind: 'clan', id: identity.clan }, progress) : undefined;
  const title = identity.title && titles.includes(identity.title) ? identity.title : rank.rank.title;
  const tint = identity.nature && identity.nature in elements ? elements[identity.nature as keyof typeof elements].primary : undefined;
  const reviewable = pool.filter((q) => missed.includes(q.key)).length;
  const done = new Set(achievements.map((a) => a.key));
  const spec = identity.specialization ? identity.specialization[0]!.toUpperCase() + identity.specialization.slice(1) : undefined;

  return (
    <div className="page academy">
      <header className="page-head">
        <EditorialLabel>Academy · 忍者学校</EditorialLabel>
        <h1 className="title">Your path</h1>
      </header>

      <div className="academy__top">
        <Link to={{ name: 'academy-identity' }} className="identity-card" style={tint ? { borderColor: tint } : undefined}>
          <Seal size="lg">{rank.rank.kanji}</Seal>
          <span className="identity-card__text">
            <span className="label muted">{title}</span>
            <span className="heading">{identity.name || 'Unnamed shinobi'}</span>
            <span className="small secondary">{[village?.name, clan ? `${clan.name} (chosen)` : undefined, identity.nature ? `${NATURE_LABEL[identity.nature]} nature` : undefined, spec].filter(Boolean).join(' · ') || 'Choose a village, nature and specialization'}</span>
            <span className="caption muted">A fictional identity for fun — it says nothing about you.</span>
          </span>
          <Icon name="arrow" size={18} />
        </Link>

        <section className="panel rank-panel" aria-labelledby="rank-title">
          <span className="label muted" id="rank-title">Archive rank — earned by exploring and by quizzes</span>
          <div className="rank-panel__row"><span className="heading">{rank.rank.title}</span><span className="caption secondary">{`${points} points`}</span></div>
          <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(rank.progress * 100)}><span className="meter__fill" style={{ width: `${Math.round(rank.progress * 100)}%` }} /></div>
          <p className="caption muted">{`${rank.next ? `${rank.next.min - points} more to ${rank.next.title}` : 'Highest rank reached'} · 1 point per entry explored, 2 per question mastered. Repeats never count twice.`}</p>
          <div className="rank-ladder">
            {ranks.map((r, i) => <span key={r.key} className="jp-small" data-reached={i <= rank.index || undefined} title={`${r.title}${i <= rank.index ? ' — reached' : ` — at ${r.min} points`}`}>{r.kanji}</span>)}
          </div>
        </section>
      </div>

      <section aria-labelledby="rc-title">
        <SectionHeader index="01" kanji="任" title="Rank challenges" id="rc-title" caption="Original missions with Team 7 and others. Every rank is open — no points needed." />
        <RankChallengeList />
      </section>

      <section aria-labelledby="quiz-title">
        <SectionHeader index="02" kanji="試" title="Knowledge quizzes" id="quiz-title" caption="Built from the archive, filtered by your spoiler setting" />
        <div className="quiz-grid">
          <QuizCard to={quiz('mixed')} title="Mixed quiz" kanji="混" detail="Ten questions from every category except advanced lore."
            count={pool.filter((q) => q.category !== 'lore').length} mastered={pool.filter((q) => q.category !== 'lore' && masteredSet.has(q.key)).length} />
          {CATEGORIES.map((c) => {
            const qs = pool.filter((q) => q.category === c.key);
            return <QuizCard key={c.key} to={quiz(c.key)} title={c.title} kanji={c.kanji} detail={c.blurb} count={qs.length}
              mastered={qs.filter((q) => masteredSet.has(q.key)).length} locked={c.minRank !== undefined && rank.index < c.minRank} />;
          })}
          {reviewable ? <QuizCard to={quiz('review')} title="Review missed" kanji="復" detail="Questions you got wrong come back here." count={reviewable} mastered={0} /> : null}
        </div>
      </section>

      <section aria-labelledby="ach-title">
        <SectionHeader index="03" kanji="章" title="Achievements" id="ach-title" caption={`${achievements.length} of ${ACHIEVEMENTS.length}`} />
        <div className="badge-grid">
          {ACHIEVEMENTS.map((a) => {
            const got = done.has(a.key);
            const pct = Math.round(a.progress(state) * 100);
            return (
              <div key={a.key} className="badge" data-got={got || undefined}>
                <span className="jp-small badge__kanji">{a.kanji}</span>
                <span className="bodyStrong">{a.title}</span>
                <span className="caption muted">{a.detail}</span>
                <span className="caption badge__state">{got ? (a.grantsTitle ? `Unlocked · title “${a.grantsTitle}”` : 'Unlocked') : `${pct}%`}</span>
                {!got ? <span className="meter"><span className="meter__fill" style={{ width: `${pct}%` }} /></span> : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function QuizCard({ to, title, kanji, detail, count, mastered, locked }: { to: Route; title: string; kanji: string; detail: string; count: number; mastered: number; locked?: boolean }) {
  const off = locked || count === 0;
  const body = (
    <>
      <span className="quiz-card__kanji" aria-hidden="true">{kanji}</span>
      <span className="quiz-card__text">
        <span className="bodyStrong">{title}</span>
        <span className="caption muted">{locked ? 'Opens at Chunin rank.' : count === 0 ? 'Nothing available at your spoiler setting yet.' : detail}</span>
      </span>
      {locked ? <Icon name="lock" size={16} /> : <span className="caption secondary">{`${mastered}/${count}`}</span>}
    </>
  );
  return off ? <div className="quiz-card" aria-disabled="true">{body}</div> : <Link to={to} className="quiz-card">{body}</Link>;
}
