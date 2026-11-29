import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { CASES, getCase } from '@/features/intel/cases';
import { visibleEvents } from '@/features/intel/engine/chronology';
import { stages } from '@/features/intel/engine/progress';
import { findingsView } from '@/features/intel/engine/reasoning';
import { DIFFICULTY_META, type CaseSpec } from '@/features/intel/engine/schema';
import { requestAvailable, type CaseProgress } from '@/features/intel/engine/state';
import { caseOpen } from '@/features/intel/engine/visibility';
import { useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';
import { useUser } from '@/store/user';

import { goBack } from '../../router/router';
import { Icon } from '../../ui/Icon';
import { play, releaseAudio, useAmbience } from './audio';
import { HQScene, STATIONS, type SceneState, type StationId } from './HQScene';
import { Choices, goto, Sheet, Toaster } from './kit';

const PANEL = 168;

/** Classic Case headquarters (mobile /intel/hq). */
export function Headquarters() {
  useAmbience();
  const progress = useUser((s) => s.progress);
  const activeId = useIntel((s) => s.active);
  const cases = useIntel((s) => s.cases);
  const st = activeId ? cases[activeId] : undefined;
  const spec = activeId ? getCase(activeId) : undefined;
  const live = useMemo(() => (spec && st && !st.submitted ? { spec, st } : undefined), [spec, st]);
  const [selected, setSelected] = useState<StationId | null>(null);
  const [soundOpen, setSoundOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Leaving the division (headquarters is its root) releases its sounds.
  useEffect(() => releaseAudio, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => { if (e) setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const openCases = CASES.filter((c) => caseOpen(c, progress));
  const newAssignment = openCases.some((c) => !cases[c.id]);

  const scene: SceneState = useMemo(() => ({
    hasCase: !!live,
    newAssignment,
    cards: live?.st.wall.cards.length || live?.st.discovered.length || 0,
    links: live?.st.wall.links.filter((l) => l.verdict === 'accepted').length ?? 0,
    requestReady: !!live && live.spec.requests.some((r) => !live.st.requests.includes(r.id) && requestAvailable(live.spec, live.st, r.id)),
    traffic: !!live && live.st.discovered.some((id) => live.spec.evidence.find((e) => e.id === id)?.via === 'intercept' && !live.st.opened.includes(id)),
    chronoMarks: live ? visibleEvents(live.spec, live.st).known.length : 0,
    theftPlaced: !!live && !!live.st.chrono.placements[live.spec.solution.theft.event],
  }), [live, newAssignment]);

  const station = STATIONS.find((s) => s.id === selected);
  const info = station ? describe(station.id, live, newAssignment) : null;

  const select = (id: StationId) => {
    play(id === 'archives' ? 'drawer' : id === 'desk' ? 'paper' : 'pin');
    setNote(null);
    setSelected(id === selected ? null : id);
  };
  const act = (route: string | null, msg?: string) => {
    if (msg) { setNote(msg); return; }
    if (route) { play('scroll'); goto(route); }
  };

  // Escape clears the selected station.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !soundOpen) setSelected(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, soundOpen]);

  return (
    <div className="hq-page">
      <div className="hq-page__stage" ref={box}>
        {size.w > 0 ? <HQScene width={size.w} height={size.h} state={scene} selected={selected} onSelect={select} /> : null}
        <div className="hq-page__top">
          <button type="button" className="hq-glass hq-round" aria-label="Leave headquarters" onClick={goBack}><Icon name="back" size={20} /></button>
          <div className="hq-glass hq-title">
            <span className="label" style={{ color: intel.lamp }}>情報部 · Konoha</span>
            <span className="small">Intelligence Division</span>
          </div>
          <button type="button" className="hq-glass hq-round" aria-label="Sound settings" title="Sound settings" onClick={() => setSoundOpen(true)}><span className="jp">音</span></button>
        </div>
      </div>

      <div className="hq-page__panel" style={{ minHeight: PANEL }}>
        <div className="hq-page__stations" role="toolbar" aria-label="Stations">
          {STATIONS.map((s) => (
            <button key={s.id} type="button" className="hq-chip" aria-pressed={selected === s.id} onClick={() => select(s.id)}>
              <span className="jp">{s.kanji}</span>{s.label}
            </button>
          ))}
        </div>
        {station && info ? (
          <div key={station.id} className="hq-prompt">
            <div className="hq-prompt__head">
              <span className="jp hq-prompt__kanji" style={{ fontSize: station.kanji.length > 1 ? 22 : 30 }}>{station.kanji}</span>
              <div>
                <h2 className="subheading">{station.label}</h2>
                <span className="caption secondary">{note ?? info.status}</span>
              </div>
            </div>
            <div className="hq-prompt__actions">
              {info.actions.map((a) => (
                <button key={a.label} type="button" className={`hq-action${a.primary ? ' hq-action--primary' : ''}`} onClick={() => act(a.route, a.message)}>{a.label}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="hq-prompt">
            {live ? <ActiveStrip spec={live.spec} st={live.st} /> : (
              <>
                <span className="label" style={{ color: intel.lamp }}>{newAssignment ? 'New assignment waiting' : 'No active assignment'}</span>
                <span className="small secondary">Drag to look around the room. Click the assignment desk to receive a case.</span>
              </>
            )}
          </div>
        )}
      </div>

      <Sheet visible={soundOpen} onClose={() => setSoundOpen(false)} title="Sound"><SoundSettings /></Sheet>
      <Toaster />
    </div>
  );
}

function ActiveStrip({ spec, st }: { spec: CaseSpec; st: CaseProgress }) {
  const list = stages(spec, st);
  const next = list.find((s) => !s.complete);
  const findings = findingsView(spec, st).length;
  return (
    <button type="button" className="hq-strip" onClick={() => goto(st.briefingRead ? `/intel/${spec.id}/scene` : `/intel/${spec.id}/briefing`)} aria-label={`Continue ${spec.code}`}>
      <span className="hq-prompt__head">
        <span className="label" style={{ color: intel.lamp, flex: 1 }}>{`${spec.code} · ${DIFFICULTY_META[st.difficulty].label}`}</span>
        <span className="caption muted">{`${st.discovered.length} records · ${findings} findings`}</span>
      </span>
      <span className="subheading">{spec.title}</span>
      <span className="hq-stages">
        {list.map((s) => <i key={s.id} data-done={s.complete || undefined} data-next={s.id === next?.id || undefined} title={`${s.title}${s.complete ? ' (done)' : ''}`} />)}
      </span>
      <span className="caption secondary">{next ? `Next: ${next.title} — ${next.description}` : 'All stages complete.'}</span>
    </button>
  );
}

interface Action { label: string; route: string | null; message?: string; primary?: boolean }

function describe(id: StationId, live: { spec: CaseSpec; st: CaseProgress } | undefined, fresh: boolean): { status: string; actions: Action[] } {
  const toDesk: Action = { label: 'Go to the desk', route: '/intel/desk', primary: true };
  if (id === 'desk') {
    return {
      status: live ? `${live.spec.code} in progress · ${DIFFICULTY_META[live.st.difficulty].label}` : fresh ? 'A classified assignment is waiting for you.' : 'Assignments, records and past investigations.',
      actions: [{ label: 'Open the desk', route: '/intel/desk', primary: true }, ...(live ? [{ label: 'Briefing', route: `/intel/${live.spec.id}/briefing` }] : [])],
    };
  }
  if (!live) return { status: 'No active assignment. Receive one at the desk first.', actions: [toDesk] };
  const { spec, st } = live;
  const base = `/intel/${spec.id}`;
  switch (id) {
    case 'wall': {
      const ok = st.wall.links.filter((l) => l.verdict === 'accepted').length;
      return { status: `${st.wall.cards.length} cards pinned · ${ok} established connections`, actions: [{ label: 'Open the wall', route: `${base}/wall`, primary: true }] };
    }
    case 'archives': {
      const open = spec.requests.filter((r) => !st.requests.includes(r.id) && requestAvailable(spec, st, r.id)).length;
      return { status: `${st.discovered.length} records in the case file · ${open} request${open === 1 ? '' : 's'} you can file`, actions: [{ label: 'Open the archives', route: `${base}/archives`, primary: true }] };
    }
    case 'map':
      return { status: `${st.routes.length} of ${spec.routes.length} routes measured`, actions: [{ label: 'Open the map', route: `${base}/map`, primary: true }] };
    case 'chrono': {
      const n = visibleEvents(spec, st).known.length;
      return { status: `${n} timed entries · theft ${st.chrono.placements[spec.solution.theft.event] ? 'placed' : 'not yet placed'}`, actions: [{ label: 'Reconstruct the night', route: `${base}/chronology`, primary: true }] };
    }
    case 'analysis':
      return { status: `${st.hypotheses.length} hypotheses · ${findingsView(spec, st).length} findings`, actions: [{ label: 'Open the analysis desk', route: `${base}/analysis`, primary: true }] };
    case 'door':
      return { status: `${spec.witnesses.length} people to question · ${st.topics.length} questions asked`, actions: [{ label: 'Interview rooms', route: `${base}/interviews`, primary: true }, { label: 'Go to the scene', route: `${base}/scene` }] };
    case 'comms': {
      const traffic = st.discovered.filter((eid) => spec.evidence.find((e) => e.id === eid)?.via === 'intercept');
      return traffic.length
        ? { status: `${traffic.length} decrypted intercept${traffic.length > 1 ? 's' : ''} on file`, actions: [{ label: 'Read the traffic', route: `${base}/evidence/${traffic[0]}`, primary: true }] }
        : { status: 'No traffic on the line. Decrypted intercepts arrive here.', actions: [{ label: 'Listen', route: null, message: 'Static. Nothing has been decrypted for this case yet.' }] };
    }
  }
  return { status: '', actions: [] };
}

export function SoundSettings() {
  const sound = useIntel((s) => s.sound);
  const set = useIntel((s) => s.setSound);
  const onOff = [{ id: 'on' as const, label: 'On' }, { id: 'off' as const, label: 'Off' }];
  return (
    <div className="stack-4">
      <div className="stack-2"><span className="label muted">Sound effects</span>
        <Choices options={onOff} value={sound.enabled ? 'on' : 'off'} onChange={(v) => set({ enabled: v === 'on' })} /></div>
      <div className="stack-2"><span className="label muted">Room ambience</span>
        <Choices options={onOff} value={sound.ambience ? 'on' : 'off'} onChange={(v) => set({ ambience: v === 'on' })} /></div>
      <div className="stack-2"><span className="label muted">Volume</span>
        <Choices options={[{ id: '0.3', label: 'Low' }, { id: '0.6', label: 'Medium' }, { id: '1', label: 'High' }]} value={String(sound.volume)} onChange={(v) => set({ volume: Number(v) })} /></div>
      <div className="stack-2"><span className="label muted">Sound captions</span>
        <span className="caption secondary">Describes each sound cue on screen, for playing muted.</span>
        <Choices options={onOff} value={sound.captions ? 'on' : 'off'} onChange={(v) => set({ captions: v === 'on' })} /></div>
      <span className="caption muted">All sounds are original and generated for SHINOBI. Animations follow your system’s reduced-motion setting.</span>
    </div>
  );
}
