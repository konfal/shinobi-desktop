import type { Route } from '../../router/routes';
import { Analysis } from './Analysis';
import { Archives } from './Archives';
import { Briefing } from './Briefing';
import { Chronology } from './Chronology';
import { Desk } from './Desk';
import { EvidenceScreen } from './Evidence';
import { Headquarters } from './Headquarters';
import { Interview, Interviews } from './Interviews';
import { IntelMap } from './Map';
import { Report } from './Report';
import { Resolution } from './Resolution';
import { Scene } from './Scene';
import { Wall } from './Wall';

type IntelRoute = Extract<Route, { name: 'intel-hq' | 'intel-desk' | 'intel-case' | 'intel-evidence' | 'intel-interview' }>;

/** Classic Case 001 screens (mobile app/intel/*). */
export function ClassicCaseScreen({ route }: { route: IntelRoute }) {
  switch (route.name) {
    case 'intel-hq': return <Headquarters />;
    case 'intel-desk': return <Desk />;
    case 'intel-evidence': return <EvidenceScreen key={route.id} caseId={route.caseId} id={route.id} />;
    case 'intel-interview': return <Interview key={route.person} caseId={route.caseId} person={route.person} />;
    case 'intel-case': {
      const { caseId } = route;
      switch (route.view) {
        case 'briefing': return <Briefing caseId={caseId} />;
        case 'scene': return <Scene caseId={caseId} />;
        case 'interviews': return <Interviews caseId={caseId} />;
        case 'wall': return <Wall caseId={caseId} />;
        case 'chronology': return <Chronology caseId={caseId} />;
        case 'map': return <IntelMap key={route.focus ?? ''} caseId={caseId} focus={route.focus} />;
        case 'analysis': return <Analysis key={`${route.compare ?? ''}${route.tab ?? ''}`} caseId={caseId} compareWith={route.compare} tab={route.tab} />;
        case 'archives': return <Archives caseId={caseId} />;
        case 'report': return <Report caseId={caseId} />;
        case 'resolution': return <Resolution caseId={caseId} />;
      }
    }
  }
}
