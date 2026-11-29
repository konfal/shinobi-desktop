import { getVisibleEntity } from '@/database/repository';
import { getCase } from '@/features/intel/cases';
import type { CanonNote } from '@/features/intel/engine/schema';
import { LAYER } from '@/features/intel/ui/theme';
import { useUser } from '@/store/user';

import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { goto, Tag } from './kit';

/** Shown when a case screen is opened without an assignment in progress. */
export function NoCase({ caseId }: { caseId: string }) {
  const spec = getCase(caseId);
  return (
    <div className="intel-page i-nocase">
      <span className="jp" style={{ fontSize: 44, color: 'var(--c-text-muted)' }}>封</span>
      <h1 className="subheading">{spec ? `${spec.code} is not assigned to you yet` : 'No such case'}</h1>
      <p className="small secondary">Cases are received at the assignment desk in headquarters.</p>
      <button type="button" className="btn btn--primary" onClick={() => goto('/intel/desk')}>Go to the desk</button>
    </div>
  );
}

/** A canon note: cited canon kept visibly apart from the inference drawn from it. */
export function CanonCard({ note }: { note: CanonNote }) {
  const progress = useUser((s) => s.progress);
  const refs = note.refs.map((r) => ({ r, e: getVisibleEntity(r, progress) })).filter((x) => x.e);
  return (
    <div className="i-canon">
      <div className="i-canon__head"><span className="jp-small" style={{ color: 'var(--c-canon)' }}>{note.kanji}</span><h3 className="subheading">{note.title}</h3></div>
      <Tag label={LAYER.canon.label} tint={LAYER.canon.tint} />
      {note.canon.map((t) => <p key={t} className="small">{t}</p>)}
      <span className="caption muted">{note.cite}</span>
      {note.inference.length ? (
        <div className="i-canon__inference">
          <Tag label={LAYER.inference.label} tint={LAYER.inference.tint} />
          {note.inference.map((t) => <p key={t} className="small secondary">{t}</p>)}
        </div>
      ) : null}
      {refs.length ? (
        <div className="i-links">
          {refs.map(({ r, e }) => <Link key={`${r.kind}:${r.id}`} to={recordRoute(r)} className="i-link caption">{`${e!.name} →`}</Link>)}
        </div>
      ) : null}
    </div>
  );
}
