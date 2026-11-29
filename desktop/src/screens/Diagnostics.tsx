import { useEffect, useState, type ReactNode } from 'react';

import { editorial } from '@/database/content/index';
import { content, useContentStore } from '@/database/contentStore';
import { isUsable } from '@/database/media';
import { imageRecords } from '@/database/repository';
import { runProbes } from '@/features/diagnostics/profile';
import { useDiagnostics } from '@/features/diagnostics/store';
import { useUser } from '@/store/user';

import { inTauri } from '../platform/window';
import { Button, LinkButton } from '../ui/Button';
import { EditorialLabel } from '../ui/Editorial';

const FPS_TARGET = 55;
const LOW1_TARGET = 40;

/** Desktop runtime details for the report (version from the native shell when available). */
function useRuntime() {
  const [version, setVersion] = useState<string>(inTauri() ? '…' : 'browser preview (development)');
  useEffect(() => {
    if (!inTauri()) return;
    import('@tauri-apps/api/app').then(({ getVersion, getTauriVersion }) => Promise.all([getVersion(), getTauriVersion()]))
      .then(([v, t]) => setVersion(`${v} · Tauri ${t}`)).catch(() => setVersion('unknown'));
  }, []);
  return version;
}

/**
 * Device report (mobile Profile → Diagnostics): this computer, processing
 * checks against the shared budgets, and the World Atlas frame-timing
 * benchmark. Nothing leaves the computer unless the reader copies or saves it.
 */
export function DiagnosticsScreen() {
  const progress = useUser((s) => s.progress);
  const contentState = useContentStore();
  const benchmarks = useDiagnostics((s) => s.benchmarks);
  const probes = useDiagnostics((s) => s.probes);
  const setProbes = useDiagnostics((s) => s.setProbes);
  const clear = useDiagnostics((s) => s.clear);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState<'copied' | 'failed' | null>(null);
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 });
  useEffect(() => {
    const on = () => setWin({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const version = useRuntime();

  const snap = content().snapshot;
  const images = imageRecords();
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const info: [string, string][] = [
    ['App', `SHINOBI Desktop ${version}${import.meta.env.DEV ? ' (development)' : ''}`],
    ['System', `${nav.userAgentData?.platform || navigator.platform || 'unknown'} · ${navigator.hardwareConcurrency ?? '?'} logical processors`],
    ['Web engine', /Edg\//.test(navigator.userAgent) ? 'WebView2 (Chromium)' : /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) ? 'WebKit' : 'Chromium'],
    ['Window', `${win.w}×${win.h} px @${win.dpr}x`],
    ['Content', `v${contentState.version} (${contentState.source}) · ${snap.characters.length} characters · ${snap.jutsu.length} jutsu · ${snap.archive.length} archive`],
    ['Editorial', `${Object.keys(editorial.entities).length} decisions · ${editorial.relationships.add.length + editorial.relationships.remove.length} relationship edits`],
    ['Images', `${images.filter(isUsable).length} approved of ${images.length}`],
    ['Spoilers', progress.mode === 'full' ? 'protection off' : progress.mode === 'manga' ? `manga ch. ${progress.chapter}` : `anime ${progress.series} ep. ${progress.episode}`],
  ];

  const run = () => {
    setRunning(true);
    // Let the button state paint before the synchronous work starts.
    window.setTimeout(() => { try { setProbes(runProbes(snap, progress)); } finally { setRunning(false); } }, 60);
  };
  const report = () => JSON.stringify({ generatedAt: new Date().toISOString(), device: Object.fromEntries(info), probes: probes?.results ?? [], atlasBenchmarks: benchmarks }, null, 2);
  const copy = async () => {
    try { await navigator.clipboard.writeText(report()); setCopied('copied'); } catch { setCopied('failed'); }
    window.setTimeout(() => setCopied(null), 2500);
  };
  const save = () => {
    const url = URL.createObjectURL(new Blob([report()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `shinobi-device-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="page page--narrow diagnostics">
      <header className="page-head">
        <EditorialLabel>Settings · Diagnostics</EditorialLabel>
        <h1 className="title">Device report</h1>
        <p className="small secondary">For testing SHINOBI on this computer: run the checks, run the World Atlas benchmark, then copy or save the report. Nothing is sent anywhere.</p>
      </header>

      <Block title="This computer">{info.map(([k, v]) => <Row key={k} label={k} value={v} />)}</Block>

      <Block title="Processing checks">
        {probes ? probes.results.map((p) => <Row key={p.key} label={p.label} value={`${p.ms} ms`} sub={`${p.detail ?? ''} · budget ${p.budgetMs} ms`} good={p.ok} />)
          : <p className="small muted">Not run yet on this computer.</p>}
        {probes ? <p className="caption muted">{`Last run ${new Date(probes.at).toLocaleString()}`}</p> : null}
        <div className="row-actions"><Button onClick={() => { if (!running) run(); }} disabled={running}>{running ? 'Running…' : 'Run checks'}</Button></div>
      </Block>

      <Block title="World Atlas benchmark">
        {benchmarks.length ? benchmarks.map((b) => (
          <Row key={b.at} label={new Date(b.at).toLocaleString()} value={`${b.avgFps} fps`} sub={`1% low ${b.low1Fps} fps · p95 ${b.p95Ms} ms · max ${b.maxMs} ms · ${b.frames} frames · ${b.device}`}
            good={b.avgFps >= FPS_TARGET && b.low1Fps >= LOW1_TARGET} />
        )) : <p className="small muted">No benchmark yet. “Run the atlas benchmark” flies the map across the world for about 9 seconds and measures every frame.</p>}
        <p className="caption muted">{`Target: ${FPS_TARGET} fps average and ${LOW1_TARGET} fps 1% low.`}</p>
        <div className="row-actions"><LinkButton to={{ name: 'world', bench: true }} variant="ghost" icon="explore">Run the atlas benchmark</LinkButton></div>
      </Block>

      <div className="row-actions">
        <Button icon="copy" onClick={() => void copy()}>{copied === 'copied' ? 'Copied' : copied === 'failed' ? 'Could not copy' : 'Copy report'}</Button>
        <Button variant="ghost" icon="share" onClick={save}>Save report…</Button>
        <Button variant="quiet" icon="trash" onClick={clear}>Clear measurements</Button>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="diag-block"><span className="label muted">{title}</span>{children}</section>;
}

function Row({ label, value, sub, good }: { label: string; value: string; sub?: string; good?: boolean }) {
  return (
    <div className="diag-row">
      <span className="diag-row__label"><span className="small secondary">{label}</span>{sub ? <span className="caption muted">{sub}</span> : null}</span>
      <span className="bodyStrong" data-good={good === undefined ? undefined : String(good)}>{value}</span>
    </div>
  );
}
