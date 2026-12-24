import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { startUpdates, updateActions } from '@/features/updates/store';
import { hydrateCatalogue, useCatalogueSync } from '@/features/soundtracks/catalogue/store';
import { hydrateFromCache, useContentSync } from '@/services/content/sync';

import { loadFonts } from '../design/fonts';
import { AccountRuntime } from './AccountRuntime';
import { navigate } from '../router/router';
import type { Route } from '../router/routes';
import { ArchivesScreen } from '../screens/Archives';
import { DiscoverScreen } from '../screens/Discover';
import { PressRuntime } from '../screens/PressControls';
import { Soundtracks } from '../soundtracks/Soundtracks';
import { MusicRuntime } from '../soundtracks/MusicRuntime';
import { NewsScreen } from '../screens/News';
import { HomeScreen } from '../screens/Home';
import { MangaArcScreen } from '../screens/manga/Arc';
import { MangaArchiveScreen } from '../screens/manga/Archive';
import { MangaBrowseScreen } from '../screens/manga/Browse';
import { MangaChapterScreen } from '../screens/manga/Chapter';
import { MangaFinderScreen } from '../screens/manga/Finder';
import { AcademyScreen } from '../screens/academy/Academy';
import { IdentityScreen } from '../screens/academy/Identity';
import { QuizScreen } from '../screens/academy/Quiz';
import { AssistantScreen } from '../screens/Assistant';
import { MysteriesScreen, MysteryScreen } from '../screens/Mysteries';
import { NotFoundScreen } from '../screens/NotFound';
import { InvestigationHome } from '../screens/scenario/InvestigationHome';
import { ScenarioScreen } from '../screens/scenario/ScenarioScreen';
import { DIFFICULTIES, type Difficulty } from '@/features/scenario/schema';
import { RecordScreen } from '../screens/Record';
import { SettingsScreen } from '../screens/Settings';
import { AppearancesScreen } from '../screens/appearances/Appearances';
import { BattleScreen } from '../screens/battles/Battle';
import { BattleBrowseScreen, BattleCatalogueScreen } from '../screens/battles/Catalogue';
import { BattlesScreen } from '../screens/battles/Landing';
import { NetworkScreen } from '../screens/Network';
import { AtlasScreen } from '../screens/atlas/Atlas';
import { DiagnosticsScreen } from '../screens/Diagnostics';
import { ChronicleCharacterScreen } from '../screens/chronicle/Character';
import { ChronicleEventScreen } from '../screens/chronicle/Event';
import { ChronicleCompareScreen, ChronicleHomeScreen, ChronicleJourneysScreen } from '../screens/chronicle/Home';
import { TimelineAtlasScreen } from '../screens/timeline/Atlas';
import { TimelineConnectionsScreen } from '../screens/timeline/Connections';
import { TimelineEraScreen } from '../screens/timeline/Era';
import { TimelineEventScreen } from '../screens/timeline/Event';
import { TimelineExplorerScreen } from '../screens/timeline/Explorer';
import { TimelineLearnScreen } from '../screens/timeline/Learn';
import { TimelineLessonScreen } from '../screens/timeline/Lesson';
import { ClassicCaseScreen } from '../screens/intel';
import { JournalScreen } from '../screens/journal';
import { AccountScreen } from '../screens/account';
import { DESKTOP_UPDATE_POLICY, tauriUpdaterAdapter } from '../platform/tauriUpdater';
import { BorutoRoot } from '../boruto/screens/BorutoRoot';
import { UniverseSelectScreen } from '../boruto/screens/UniverseSelect';
import { useLaunch } from '../boruto/universe';
import { useUniverse } from '@/universe/store';
import { useRoute } from '../router/router';
import { AppShell } from '../shell/AppShell';
import { UpdateNotice } from '../shell/UpdateNotice';
import { LoadingState } from '../ui/States';

/** Same policy as the mobile root layout: the bundled archive works offline; updates arrive in the background. */
const queryClient = new QueryClient({
  defaultOptions: { queries: { networkMode: 'offlineFirst', refetchOnWindowFocus: false } },
});

/** Background content sync (shared): validated snapshots from Supabase, when configured. */
function ContentSync() {
  useContentSync();
  useCatalogueSync();
  return null;
}

/** Remembers which update the person postponed; local storage may be unavailable, which is fine. */
const updateStorage = {
  getItem: (key: string) => { try { return window.localStorage.getItem(key); } catch { return null; } },
  setItem: (key: string, value: string) => { try { window.localStorage.setItem(key, value); } catch { /* not remembered */ } },
};

/** App updates (signed Tauri updater): one check shortly after launch, then every six hours while open. */
function AppUpdates() {
  useEffect(() => {
    startUpdates(tauriUpdaterAdapter(), DESKTOP_UPDATE_POLICY, {
      storage: updateStorage,
      log: (message, detail) => console.info(`[updates] ${message}`, detail ?? ''),
    });
    const timer = window.setInterval(() => { void updateActions.resumed(); }, 30 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <UpdateNotice />;
}

function screenFor(route: Route) {
  switch (route.name) {
    case 'home': return <HomeScreen />;
    case 'news': return <NewsScreen id={route.id} />;
    case 'discover': return <DiscoverScreen category={route.category} />;
    case 'soundtracks': return <Soundtracks universe="naruto" collection={route.collection} />;
    case 'archives': return <ArchivesScreen section={route.section} />;
    case 'record': return <RecordScreen key={`${route.ref.kind}:${route.ref.id}`} entityRef={route.ref} />;
    case 'settings': return <SettingsScreen />;
    case 'account': case 'account-sign-in': case 'account-sign-up': case 'account-verify': case 'account-forgot':
    case 'account-reset': case 'account-settings': case 'account-delete':
      return <AccountScreen route={route} />;
    case 'manga': return <MangaArchiveScreen />;
    case 'manga-browse': return <MangaBrowseScreen params={route.params} />;
    case 'manga-finder': return <MangaFinderScreen initialQuery={route.q} />;
    case 'manga-arc': return <MangaArcScreen key={route.id} id={route.id} />;
    case 'manga-chapter': return <MangaChapterScreen key={route.n} n={route.n} moment={route.moment} />;
    case 'mysteries': return <MysteriesScreen />;
    case 'mystery': return <MysteryScreen key={route.id} id={route.id} />;
    case 'assistant': return <AssistantScreen />;
    case 'academy': return <AcademyScreen />;
    // The session id rides in the URL, so Back from a record (which unmounts the quiz) restores the same quiz.
    case 'academy-quiz': return <QuizScreen key={route.category} category={route.category} session={route.session} onSession={(session) => navigate({ ...route, session }, { replace: true })} />;
    case 'academy-identity': return <IdentityScreen />;
    case 'academy-trial': return <ScenarioScreen key={route.id} scenarioId={route.id} />;
    case 'intel': return <InvestigationHome />;
    case 'intel-play': return <ScenarioScreen key={route.id} scenarioId={route.id} difficulty={DIFFICULTIES.includes(route.d as Difficulty) ? (route.d as Difficulty) : undefined} />;
    case 'intel-hq': case 'intel-desk': case 'intel-case': case 'intel-evidence': case 'intel-interview': return <ClassicCaseScreen route={route} />;
    case 'journal': case 'journal-library': case 'journal-collections': case 'journal-collection': case 'journal-investigations':
    case 'journal-investigation': case 'journal-studio': case 'journal-doc': case 'journal-dispatches': case 'journal-export':
    case 'journal-backup': case 'journal-versions': case 'journal-save': case 'journal-reference': case 'journal-search':
      return <JournalScreen route={route} />;
    case 'timeline': return <TimelineAtlasScreen />;
    case 'timeline-era': return <TimelineEraScreen key={route.id} id={route.id} />;
    case 'timeline-event': return <TimelineEventScreen key={route.id} id={route.id} />;
    case 'timeline-explore': return <TimelineExplorerScreen era={route.era} entity={route.entity} />;
    case 'timeline-connections': return <TimelineConnectionsScreen focus={route.focus} />;
    case 'timeline-learn': return <TimelineLearnScreen />;
    case 'timeline-lesson': return <TimelineLessonScreen key={route.id} id={route.id} />;
    case 'appearances': return <AppearancesScreen />;
    case 'battles': return <BattlesScreen />;
    case 'battles-catalogue': return <BattleCatalogueScreen params={route.params} />;
    case 'battles-browse': return <BattleBrowseScreen by={route.by} />;
    case 'battle': return <BattleScreen key={route.id} id={route.id} section={route.section} />;
    case 'diagnostics': return <DiagnosticsScreen />;
    case 'world': return <AtlasScreen key={`${route.focus ?? ''}:${route.bench ? 1 : 0}`} focus={route.focus} bench={route.bench} />;
    case 'network': return <NetworkScreen key={route.id} id={route.id} />;
    case 'chronicle': return <ChronicleHomeScreen />;
    case 'chronicle-journeys': return <ChronicleJourneysScreen />;
    case 'chronicle-compare': return <ChronicleCompareScreen a={route.a} b={route.b} />;
    case 'chronicle-character': return <ChronicleCharacterScreen key={route.id} id={route.id} />;
    case 'chronicle-event': return <ChronicleEventScreen key={`${route.id}:${route.as ?? ''}`} id={route.id} as={route.as} />;
    case 'boruto': return <BorutoRoot page={route.page} />;
    // Drawn outside the shell (see Universes below); listed so every route has a screen.
    case 'universe': return <UniverseSelectScreen />;
    case 'not-found': return <NotFoundScreen path={route.path} />;
  }
}

/**
 * One app, two universes. Every fresh launch opens the universe selector
 * (full window, before any shell); after that, one shell shows whichever
 * universe the route belongs to (boruto/universe.ts).
 */
function Universes() {
  const route = useRoute();
  const session = useUniverse((s) => s.session);
  useLaunch(route);
  // Until the reader has chosen a world in this run, the selector is the only screen (no flash of either Home).
  if (route.name === 'universe' || session === null) return <UniverseSelectScreen />;
  return <AppShell>{screenFor}</AppShell>;
}

export function App() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Fonts and a previously downloaded content update, as on mobile; both fall back safely.
    Promise.allSettled([loadFonts(), hydrateFromCache(), hydrateCatalogue()]).then(() => setReady(true));
  }, []);

  if (!ready) return <div className="boot"><LoadingState label="Opening the archive" /></div>;
  return (
    <QueryClientProvider client={queryClient}>
      <ContentSync />
      <PressRuntime />
      <AccountRuntime />
      <MusicRuntime />
      <Universes />
      <AppUpdates />
    </QueryClientProvider>
  );
}
