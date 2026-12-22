import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { create } from 'zustand';

import { useBoruto } from '@/boruto/store';
import { storyWorld, type Story, type World } from '@/features/news/edition';
import { exactDate } from '@/features/news/events';
import { canPush, pairingKey, previewUrl, studioAddress, refreshPress, useFeed, usePressSync } from '@/features/news/feed';
import { alertKey, defaultKinds, hourLabel, interests, interestsFor, isLocal, matches, notificationText, optionDetail, options, quietAt, reminders, topicKinds, type Option, type ReminderKind } from '@/features/news/preferences';
import { borutoAccess } from '@/universe/access';
import { useUniverse } from '@/universe/store';
import { libraryFor, useNews, useStories } from '@/features/news/store';
import { useUser } from '@/store/user';

import { inTauri } from '../platform/window';
import { navigate } from '../router/router';
import { Button } from '../ui/Button';
import { SidePanel } from '../ui/Dialog';
import { Icon } from '../ui/Icon';
import '../design/news.css';

type Panel = 'settings' | Story | null;
const usePanel = create<{ panel: Panel }>(() => ({ panel: null }));
const open = (panel: Panel) => usePanel.setState({ panel });
const close = () => open(null);
const toggle = <T,>(list:T[], key:T) => list.includes(key) ? list.filter(i=>i!==key) : [...list,key];

async function permission() {
  if (!inTauri()) return true;
  try {
    const notifications = await import('@tauri-apps/plugin-notification');
    return await notifications.isPermissionGranted() || await notifications.requestPermission() === 'granted';
  } catch { return false; }
}

export function StudioConnection() {
  const [message,setMessage] = useState('');
  const [checking,setChecking] = useState(false);
  const status = useFeed(s=>s.status);
  if (!inTauri()) return null;
  const paired = previewUrl === studioAddress;
  async function connect() {
    setChecking(true);
    try {
      if (!paired) {
        const response = await fetch(studioAddress+'/feed',{signal:AbortSignal.timeout(3500)});
        if (!response.ok || !Array.isArray((await response.json()).stories)) throw Error();
      }
      localStorage.setItem(pairingKey,paired?'off':'on');
      window.location.reload();
    } catch {
      setChecking(false);
      setMessage('Open Press Studio in local preview mode on this computer, then try again.');
    }
  }
  return <section className="settings-card" aria-labelledby="press-studio">
    <div><h2 className="subheading" id="press-studio">Press Studio preview</h2>
      <p className="small secondary" role="status">{message || (paired
        ? status==='online' ? 'Connected to this computer. Only local publications appear here.' : 'The local preview is selected. Open Press Studio to reconnect.'
        : 'Preview local publications and alerts on this computer. Connecting reloads the app.')}</p>
    </div>
    <Button variant="ghost" disabled={checking} onClick={()=>void connect()}>{paired?'Disconnect':'Connect Studio'}</Button>
  </section>;
}

export function PreferencesButton() {
  return <Button variant="ghost" icon="bell" onClick={() => open('settings')}>Notifications</Button>;
}

export function FollowButton({ story, small }: { story: Story; small?:boolean }) {
  const world = storyWorld(story);
  const following = useNews(world, s => s.followed.includes(story.topic));
  const active = useNews(world, s => s.prefs.enabled && !!topicKinds(s.prefs,story.topic).length);
  const title = (active ? 'Alerts on' : following ? 'Following' : 'Follow') + ' · ' + story.topic;
  return <button type="button" className={small ? 'icon-btn' : 'press-link'} aria-label={title} aria-haspopup="dialog"
    title={title} onClick={() => open(story)}><Icon name={active ? 'check' : 'bell'} size={18} />{!small && title}</button>;
}

function Switch({ label, on, change, disabled, detail }: {
  label:string; on:boolean; change:(value:boolean)=>void; disabled?:boolean; detail?:string;
}) {
  return <label className="press-option">
    <span>{label}{detail && <span className="caption secondary">{detail}</span>}</span>
    <input type="checkbox" role="switch" aria-label={label} checked={on} disabled={disabled} onChange={e => change(e.target.checked)} />
  </label>;
}

const denied = 'Allow SHINOBI notifications in system settings, or follow silently.';
const explanation = !inTauri() ? 'Browser preview shows alerts inside SHINOBI. Install the desktop app for system notifications.'
  : !canPush ? 'Reminders work while SHINOBI is running.'
  : 'Receive notifications on this computer while SHINOBI is running.';

function TopicPanel({ story }: {story:Story}) {
  const world = storyWorld(story);
  const { prefs, configure, setTopic, followed } = useNews(world);
  const following = followed.includes(story.topic);
  const [values,set] = useState<Option[]>(following ? topicKinds(prefs,story.topic) : defaultKinds(canPush));
  const [error,setError] = useState(false);
  const [busy,wait] = useState(false);
  async function save(kinds: Option[], follow=true) {
    if (busy) return;
    if (kinds.length) {
      wait(true);
      if (!await permission()) { wait(false); setError(true); return; }
      if (!prefs.enabled) remember(world,{since:Date.now(),seen:[]});
      configure({enabled:true});
    }
    setTopic(story.topic,kinds,follow);
    close();
  }
  return <div className="press-preferences" data-universe={world}>
    <div className="label">{world === 'boruto' ? 'BORUTO PRESS' : 'SHINOBI PRESS'}</div>
    <h3 className="heading">{story.topic}</h3>
    <p className="small secondary">Choose which updates reach this computer.</p>
    <div>{(Object.keys(options) as Option[]).filter(k=>k!=='chapter'||story.category==='Manga').map(k=>
      <Switch key={k} label={options[k]} on={values.includes(k) && (canPush || isLocal(k))} change={()=>set(toggle(values,k))}
        disabled={!canPush && !isLocal(k)} detail={optionDetail(k, exactDate(story.event), canPush)} />)}</div>
    {error && <p role="alert">{denied}</p>}
    <Button disabled={busy} onClick={()=>void save(values)}>{!values.length ? 'Follow without alerts' : following ? 'Save preferences' : 'Enable notifications'}</Button>
    {!!values.length && <Button disabled={busy} variant="ghost" onClick={()=>void save([])}>Follow without alerts</Button>}
    {following && <Button disabled={busy} variant="quiet" onClick={()=>void save([],false)}>Unfollow topic</Button>}
    <p className="caption secondary">{explanation}</p>
  </div>;
}

function SettingsPanel({ world }: { world:World }) {
  const { prefs, configure } = useNews(world);
  const [error,setError] = useState(false);
  const narutoProtected = useUser(s => s.progress.mode !== 'full');
  const borutoProtected = useBoruto(s=>s.spoilers.protection);
  const locked = narutoProtected || borutoProtected;
  async function enable(enabled:boolean) {
    const ok = !enabled || await permission();
    setError(!ok);
    if (ok && enabled) remember(world,{since:Date.now(),seen:[]});
    if (ok) configure({enabled});
  }
  return <div className="press-preferences" data-universe={world}>
    <div className="label">{world === 'boruto' ? 'BORUTO PRESS' : 'SHINOBI PRESS'}</div>
    <p className="small secondary">Only {world === 'boruto' ? 'Boruto' : 'Naruto'} news is set here. Naruto and Boruto each have their own switch, and both can be on.</p>
    <div className="press-option-main"><Switch label="Desktop alerts" detail={explanation} on={prefs.enabled} change={on=>void enable(on)} /></div>
    {error && <p role="alert">{denied}</p>}
    <div className="label">Categories</div>
    {!canPush && <p className="caption secondary">Category alerts are coming later. For now, use the bell on a story or date for reminders.</p>}
    <div>{interestsFor(world).map(k=><Switch key={k} label={interests[k]} disabled={!canPush} on={canPush && prefs.interests.includes(k)}
      change={()=>configure({interests:toggle(prefs.interests,k)})} />)}</div>
    <div className="label">Privacy and timing</div>
    <div>
      <Switch label="Spoiler-free alerts" disabled={locked} on={locked||prefs.safe} change={safe=>configure({safe})}
        detail={locked ? 'Always on while either universe has spoiler protection.' : 'Hide story details in alerts.'} />
      <Switch label="Quiet hours" detail="Local time on this computer" on={prefs.quiet} change={quiet=>configure({quiet})} />
      {prefs.quiet && <div className="press-hours">{(['start','end'] as const).map(field=><label key={field}>{field==='start'?'From':'Until'}
        <select value={prefs[field]} onChange={e=>configure({[field]:Number(e.target.value)})}>{Array.from({length:24},(_,h)=>
          <option key={h} value={h} disabled={prefs[field==='start'?'end':'start']===h}>{hourLabel(h)}</option>)}</select></label>)}</div>}
    </div>
    <p className="caption secondary">Use the bell on an article or calendar entry to choose alerts for a single topic. Turning alerts off keeps your Following list.</p>
  </div>;
}

interface Alert { world:World; id:string; title:string; body:string }
const useNotice = create<{ notice:Alert|null }>(()=>({ notice:null }));
const dismiss = () => useNotice.setState({ notice:null });
const ledgerKey = (world: World) => 'shinobi-press-delivery-v1:' + (previewUrl || 'desktop') + (world === 'boruto' ? ':boruto' : '');
type Ledger = { since:number; seen:string[] };
const memory: Partial<Record<World, Ledger>> = {};
function ledger(world:World): Ledger {
  const cached = memory[world];
  if (cached) return cached;
  try {
    const saved:Ledger = JSON.parse(localStorage.getItem(ledgerKey(world)) || 'null');
    if (Number.isFinite(saved?.since) && Array.isArray(saved.seen)) return saved;
  } catch { /* Use session memory if local storage is unavailable. */ }
  return {since:Date.now(),seen:[]};
}
function remember(world:World,state:Ledger) {
  memory[world]=state;
  try { localStorage.setItem(ledgerKey(world),JSON.stringify(state)); } catch { /* Session only. */ }
}
async function systemAlert({world,title,body}:Alert) {
  // A window can be visible and still sit behind another one.
  if (!inTauri() || (!document.hidden && document.hasFocus())) return;
  try {
    const api = await import('@tauri-apps/plugin-notification');
    if (await api.isPermissionGranted() && libraryFor(world).getState().prefs.enabled) api.sendNotification({title,body});
  } catch { /* The in-app alert is still available. */ }
}

export function PressRuntime() {
  usePressSync();
  const session = useUniverse(s=>s.session);
  // Both universes can alert, whichever one is open.
  return <>
    <Watcher world="naruto" /><Watcher world="boruto" />
    {session && <Toast />}
    {session && <Panels key={session} world={session} />}
  </>;
}

function Panels({ world }: { world:World }) {
  // Remount when changing universes so an open editor cannot cross over.
  useEffect(() => close, []);
  const panel = usePanel(s => !s.panel || s.panel === 'settings' || storyWorld(s.panel) === world ? s.panel : null);
  const unlocked = useUser(s => world === 'naruto' || borutoAccess(s.progress).open);
  return createPortal(<SidePanel open={!!panel && (panel === 'settings' || unlocked)} onClose={close} title={panel==='settings'?'Notifications':'Topic notifications'}>
    {panel==='settings' ? <SettingsPanel world={world} /> : panel ? <TopicPanel key={panel.id} story={panel} /> : null}
  </SidePanel>,document.body);
}

function Toast() {
  const notice = useNotice(s=>s.notice);
  useEffect(()=>{
    if (!notice) return;
    const timer=window.setTimeout(dismiss,14000);
    return ()=>window.clearTimeout(timer);
  },[notice]);
  if (!notice) return null;
  return createPortal(<aside className="press-toast" role="status" data-universe={notice.world}>
    <Icon name="bell" size={20} />
    <button onClick={()=>{
      const universe = useUniverse.getState();
      if (universe.session !== notice.world) universe.choose(notice.world);
      navigate({name:'news',id:notice.id||undefined}); close(); dismiss();
    }}>
      <strong className="subheading">{notice.title}</strong><span className="small secondary">{notice.body}</span>
    </button>
    <button className="icon-btn" aria-label="Dismiss notification" onClick={dismiss}><Icon name="close" size={16} /></button>
  </aside>,document.body);
}

function Watcher({ world }: { world:World }) {
  const unlocked = useUser(s => world === 'naruto' || borutoAccess(s.progress).open);
  const items = useStories();
  const prefs = useNews(world, s=>s.prefs);
  const protectedNaruto = useUser(s => s.progress.mode !== 'full');
  const protectedBoruto = useBoruto(s=>s.spoilers.protection);
  const safe = prefs.safe || protectedNaruto || protectedBoruto;
  useEffect(()=>{
    function check() {
      if (!libraryFor(world).persist.hasHydrated()) return;
      if (!prefs.enabled || !unlocked) return;
      const state=ledger(world);
      const now=new Date();
      const seen=new Set(state.seen);
      const due:Alert[]=[];
      const quiet=quietAt(prefs,now.getHours());
      const enqueue = (s:Story,key:string,at:number,selected:boolean,reminder?:ReminderKind) => {
        if (seen.has(key) || at>now.getTime()) return;
        if (selected && at>=state.since && now.getTime()-at<86400000) {
          if (quiet) return;
          due.push({world,id:s.id,...notificationText(s,safe,reminder)});
        }
        seen.add(key);
      };
      for (const story of items) {
        // An older story whose event has since changed must not alert with the old date.
        if (storyWorld(story)===world && story.revision && story.alert && !story.update) enqueue(story,alertKey(story),Date.parse(story.revision),matches(story,prefs,world));
      }
      const start = new Date(now);
      start.setHours(0,0,0,0);
      for (const r of reminders(items,prefs,start.getTime(),world)) {
        enqueue(r.story,r.identifier,r.time.getTime(),true,r.kind);
      }
      if (!memory[world] || seen.size!==state.seen.length) remember(world,{since:state.since,seen:[...seen].slice(-1200)});
      if (due.length) {
        const first=due[0];
        const shown=due.length===1 ? first : {world,id:'',title:world === 'boruto' ? 'Boruto Press' : 'SHINOBI Press',body:due.length+' new updates are ready to read.'};
        useNotice.setState({notice:shown});
        void systemAlert(shown);
      }
    }
    const hydrated=libraryFor(world).persist.onFinishHydration(check);
    check();
    const timer=prefs.enabled ? window.setInterval(check,30000) : undefined;
    const resume=()=>{ if (!document.hidden) void refreshPress(); };
    document.addEventListener('visibilitychange',resume);
    return ()=>{ hydrated(); window.clearInterval(timer); document.removeEventListener('visibilitychange',resume); };
  },[items,prefs,safe,world,unlocked]);
  return null;
}
