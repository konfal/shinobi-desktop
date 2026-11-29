import type { Route } from '../../router/routes';
import { JournalCollection, JournalCollections } from './Collections';
import { JournalEditor } from './Editor';
import { JournalBackup, JournalExport } from './Export';
import { JournalHome } from './Home';
import { JournalInvestigation, JournalInvestigations } from './Investigations';
import { JournalLibrary } from './Library';
import { JournalReference } from './Reference';
import { JournalSave } from './Save';
import { JournalSearch } from './Search';
import { JournalVersions } from './Versions';
import { JournalDispatches, JournalStudio } from './Writing';

type JournalRoute = Extract<Route, { name: `journal${string}` }>;

/** SHINOBI Journal screens (mobile app/journal/*). */
export function JournalScreen({ route }: { route: JournalRoute }) {
  switch (route.name) {
    case 'journal': return <JournalHome />;
    case 'journal-library': return <JournalLibrary key={`${route.tag ?? ''}|${route.collection ?? ''}`} tag={route.tag} collection={route.collection} />;
    case 'journal-collections': return <JournalCollections />;
    case 'journal-collection': return <JournalCollection id={route.id} />;
    case 'journal-investigations': return <JournalInvestigations />;
    case 'journal-investigation': return <JournalInvestigation id={route.id} />;
    case 'journal-studio': return <JournalStudio />;
    case 'journal-doc': return <JournalEditor id={route.id} />;
    case 'journal-dispatches': return <JournalDispatches />;
    case 'journal-export': return <JournalExport id={route.id} type={route.type} />;
    case 'journal-backup': return <JournalBackup />;
    case 'journal-versions': return <JournalVersions id={route.id} />;
    case 'journal-save': return <JournalSave kind={route.kind} id={route.id} />;
    case 'journal-reference': return <JournalReference id={route.id} />;
    case 'journal-search': return <JournalSearch />;
  }
}
