import { intel } from '@/features/intel/ui/theme';

import type { SceneState } from './HQScene';

/** The headquarters artwork: converted from the mobile react-native-svg drawing (features/intel/ui/HQScene.tsx), same coordinates. */
export const SCENE_W = 1200;
export const SCENE_H = 1000;

const BOARD_CARDS: [number, number, number, number][] = [
  [340, 150, -4, 0], [450, 140, 3, 1], [580, 160, -2, 2], [710, 145, 5, 0], [800, 210, -6, 3],
  [360, 300, 2, 2], [480, 280, -5, 0], [610, 300, 4, 1], [740, 320, -3, 2],
  [400, 430, 5, 1], [540, 420, -3, 3], [690, 440, 2, 0],
];
const BOARD_LINKS: [number, number][] = [[0, 5], [1, 6], [2, 7], [5, 9], [6, 10], [7, 11], [3, 8], [4, 8], [1, 2], [9, 10], [6, 7], [0, 1]];

export function BackArt({ state }: { state: SceneState }) {
  const cards = state.hasCase ? Math.max(3, Math.min(BOARD_CARDS.length, state.cards)) : 2;
  const links = state.hasCase ? Math.min(BOARD_LINKS.filter(([a, b]) => a < cards && b < cards).length, state.links) : 0;
  const shownLinks = BOARD_LINKS.filter(([a, b]) => a < cards && b < cards).slice(0, links);
  const centre = (i: number) => [BOARD_CARDS[i]![0] + 34, BOARD_CARDS[i]![1] + 10] as const;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="hq-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E141C" /><stop offset="0.6" stopColor={intel.wall} /><stop offset="1" stopColor="#0A0E14" /></linearGradient>
        <linearGradient id="hq-cork" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={intel.cork} /><stop offset="1" stopColor={intel.corkDark} /></linearGradient>
        <linearGradient id="hq-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={intel.woodDark} /><stop offset="0.5" stopColor={intel.wood} /><stop offset="1" stopColor={intel.woodDark} /></linearGradient>
        <radialGradient id="hq-doorGlow" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stopColor={intel.lamp} stopOpacity="0.55" /><stop offset="1" stopColor={intel.lamp} stopOpacity="0.05" /></radialGradient>
        <linearGradient id="hq-moon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9EC4F2" stopOpacity="0.75" /><stop offset="1" stopColor="#5B7FAF" stopOpacity="0.35" /></linearGradient>
      </defs>
      <rect width={SCENE_W} height={SCENE_H} fill="url(#hq-wall)" />
      {/* clerestory */}
      <rect x={300} y={22} width={600} height={68} fill="url(#hq-moon)" />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={300 + i * 50} y1={22} x2={300 + i * 50} y2={90} stroke={intel.woodDark} strokeWidth={4} />)}
      <line x1={300} y1={56} x2={900} y2={56} stroke={intel.woodDark} strokeWidth={3} />
      <rect x={0} y={0} width={SCENE_W} height={20} fill={intel.woodDark} />
      <rect x={290} y={88} width={620} height={10} fill={intel.wood} />
      {/* posts */}
      <rect x={268} y={0} width={22} height={SCENE_H} fill="url(#hq-wood)" />
      <rect x={918} y={0} width={22} height={SCENE_H} fill="url(#hq-wood)" />
      {/* wainscot */}
      <rect x={0} y={650} width={SCENE_W} height={350} fill={intel.woodDark} />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={i * 40} y1={650} x2={i * 40} y2={1000} stroke="#170F09" strokeWidth={2} />)}
      <rect x={0} y={645} width={SCENE_W} height={8} fill={intel.wood} />

      {/* map scroll */}
      <rect x={40} y={62} width={210} height={10} rx={4} fill={intel.woodLight} />
      <rect x={52} y={72} width={186} height={226} fill="#D9CDAF" />
      <path d="M70 120 q40 -30 80 0 t70 10 M66 190 q50 30 100 -10 t60 20 M90 250 q40 -20 120 0" stroke="#7E8F6A" strokeWidth={3} fill="none" opacity={0.8} />
      <path d="M120 100 l20 40 l-30 50 l40 40" stroke="#8B6D47" strokeWidth={2} fill="none" strokeDasharray="5 5" />
      <circle cx={150} cy={175} r={7} fill={intel.seal} />
      <circle cx={110} cy={225} r={5} fill={intel.seal} opacity={0.7} />
      <text x={145} y={290} fontSize={16} fill="#5B4A33" textAnchor="middle">木ノ葉</text>
      <rect x={40} y={298} width={210} height={10} rx={4} fill={intel.woodLight} />

      {/* archive tansu */}
      <rect x={34} y={335} width={226} height={560} fill={intel.wood} stroke={intel.woodDark} strokeWidth={6} />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 2 }, (_, c) => {
        const open = state.requestReady && r === 2 && c === 1;
        const x = 46 + c * 106;
        const y = 350 + r * 106;
        return (
          <g key={`${r}-${c}`}>
            {open ? <rect x={x - 6} y={y + 8} width={104} height={92} fill="#120C07" /> : null}
            <rect x={open ? x - 10 : x} y={open ? y + 12 : y} width={96} height={94} fill={open ? intel.woodLight : '#4A3524'} stroke={intel.woodDark} strokeWidth={2} />
            <rect x={(open ? x - 10 : x) + 34} y={(open ? y + 12 : y) + 42} width={28} height={8} rx={3} fill="#9C8058" />
            <rect x={(open ? x - 10 : x) + 30} y={(open ? y + 12 : y) + 14} width={36} height={16} fill="#CFC2A3" opacity={0.75} />
          </g>
        );
      }))}

      {/* evidence wall */}
      <rect x={300} y={108} width={600} height={444} fill={intel.woodDark} />
      <rect x={312} y={120} width={576} height={420} fill="url(#hq-cork)" />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={320 + (i * 97) % 560} cy={130 + (i * 53) % 400} r={1.4} fill="#3E2E1D" opacity={0.6} />)}
      {BOARD_CARDS.slice(0, cards).map(([x, y, r, kind], i) => (
        <g key={i} transform={`rotate(${r} ${x + 34} ${y + 40})`}>
          <rect x={x + 3} y={y + 4} width={68} height={80} fill="#000" opacity={0.25} />
          <rect x={x} y={y} width={68} height={80} fill={kind === 1 ? '#CFC8B6' : kind === 2 ? '#E9E1CC' : '#DCD3BC'} />
          {kind === 1 ? <rect x={x + 8} y={y + 8} width={52} height={40} fill="#5D6670" /> : null}
          {[0, 1, 2].map((l) => <line key={l} x1={x + 8} y1={y + (kind === 1 ? 56 : 24) + l * 10} x2={x + 58 - l * 8} y2={y + (kind === 1 ? 56 : 24) + l * 10} stroke="#6E6354" strokeWidth={2} />)}
          {kind === 3 ? <rect x={x + 40} y={y + 52} width={20} height={20} fill="none" stroke={intel.seal} strokeWidth={2} /> : null}
          <circle cx={x + 34} cy={y + 6} r={5} fill={intel.pinHead} />
        </g>
      ))}
      {shownLinks.map(([a, b], i) => {
        const [x1, y1] = centre(a);
        const [x2, y2] = centre(b);
        return <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 26} ${x2} ${y2}`} stroke={intel.string} strokeWidth={2.2} fill="none" />;
      })}
      {!state.hasCase ? <text x={600} y={340} fontSize={22} fill="#3B2B1B" textAnchor="middle" opacity={0.8}>— no active assignment —</text> : null}

      {/* chronology rail */}
      <path d="M306 584 Q600 604 894 584" stroke="#2D2014" strokeWidth={3} fill="none" />
      {Array.from({ length: Math.min(14, Math.max(state.hasCase ? 3 : 0, state.chronoMarks)) }, (_, i) => {
        const x = 330 + i * 40;
        return (
          <g key={i}>
            <line x1={x} y1={588} x2={x} y2={598} stroke="#2D2014" strokeWidth={1.5} />
            <rect x={x - 12} y={598} width={24} height={22} fill="#DCD3BC" />
          </g>
        );
      })}
      {state.theftPlaced ? <rect x={570} y={594} width={44} height={30} fill="none" stroke={intel.seal} strokeWidth={3} /> : null}

      {/* interview door */}
      <rect x={950} y={170} width={220} height={650} fill="url(#hq-doorGlow)" />
      <rect x={950} y={170} width={220} height={650} fill="none" stroke={intel.woodDark} strokeWidth={10} />
      {Array.from({ length: 4 }, (_, i) => <line key={`v${i}`} x1={950 + (i + 1) * 44} y1={170} x2={950 + (i + 1) * 44} y2={820} stroke={intel.woodDark} strokeWidth={3} />)}
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={950} y1={170 + (i + 1) * 65} x2={1170} y2={170 + (i + 1) * 65} stroke={intel.woodDark} strokeWidth={3} />)}
      <rect x={1010} y={120} width={100} height={40} fill={intel.woodDark} />
      <text x={1060} y={148} fontSize={22} fill={intel.lamp} textAnchor="middle">取調</text>
      <ellipse cx={1040} cy={520} rx={34} ry={90} fill="#000" opacity={0.18} />
    </svg>
  );
}

export function Beams() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="hq-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9CBF5" stopOpacity="0.22" /><stop offset="1" stopColor="#A9CBF5" stopOpacity="0" /></linearGradient>
      </defs>
      <polygon points="320,90 470,90 640,1000 380,1000" fill="url(#hq-beam)" />
      <polygon points="600,90 720,90 900,1000 700,1000" fill="url(#hq-beam)" />
    </svg>
  );
}

export function FrontArt({ state }: { state: SceneState }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="hq-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B2216" /><stop offset="1" stopColor="#0D110B" /></linearGradient>
        <linearGradient id="hq-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={intel.woodLight} /><stop offset="1" stopColor={intel.wood} /></linearGradient>
        <radialGradient id="hq-lampPool" cx="0.5" cy="0.2" r="0.8"><stop offset="0" stopColor={intel.lamp} stopOpacity="0.5" /><stop offset="1" stopColor={intel.lamp} stopOpacity="0" /></radialGradient>
        <radialGradient id="hq-folderGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={intel.seal} stopOpacity="0.45" /><stop offset="1" stopColor={intel.seal} stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={0} y={900} width={SCENE_W} height={100} fill="url(#hq-floor)" />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={i * 160} y1={900} x2={i * 160 - 60} y2={1000} stroke="#2A3322" strokeWidth={2} />)}

      {/* communication set */}
      <polygon points="40,830 330,830 318,860 52,860" fill="url(#hq-top)" />
      <rect x={60} y={860} width={20} height={80} fill={intel.woodDark} />
      <rect x={290} y={860} width={20} height={80} fill={intel.woodDark} />
      <rect x={84} y={742} width={210} height={92} rx={6} fill="#2E3A34" stroke="#121815" strokeWidth={4} />
      <rect x={98} y={756} width={92} height={62} fill="#1A221E" />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={104} y1={762 + i * 10} x2={184} y2={762 + i * 10} stroke="#3A4A42" strokeWidth={3} />)}
      <circle cx={222} cy={786} r={18} fill="#56635C" stroke="#1A221E" strokeWidth={3} />
      <line x1={222} y1={786} x2={232} y2={774} stroke="#C8D2CC" strokeWidth={3} />
      <circle cx={274} cy={811} r={6} fill="#3A0B07" />
      <line x1={280} y1={742} x2={300} y2={672} stroke="#7C8780" strokeWidth={3} />
      <rect x={130} y={834} width={110} height={12} fill="#11161A" />

      {/* assignment desk */}
      <polygon points="380,780 830,780 812,822 398,822" fill="url(#hq-top)" />
      <rect x={398} y={822} width={414} height={102} fill={intel.wood} />
      <rect x={414} y={836} width={180} height={74} fill="none" stroke={intel.woodDark} strokeWidth={3} />
      <rect x={616} y={836} width={180} height={74} fill="none" stroke={intel.woodDark} strokeWidth={3} />
      <rect x={492} y={868} width={24} height={8} rx={3} fill="#9C8058" />
      <rect x={694} y={868} width={24} height={8} rx={3} fill="#9C8058" />
      {state.newAssignment ? <ellipse cx={560} cy={760} rx={130} ry={50} fill="url(#hq-folderGlow)" /> : null}
      <polygon points="470,742 640,742 650,788 462,788" fill={intel.paper} />
      <polygon points="476,736 646,736 654,782 470,782" fill="#E9E0CA" />
      <rect x={598} y={744} width={36} height={30} fill="none" stroke={intel.seal} strokeWidth={3} transform="rotate(-6 616 759)" />
      <text x={616} y={766} fontSize={14} fill={intel.seal} textAnchor="middle" transform="rotate(-6 616 759)">秘</text>
      {[0, 1, 2].map((l) => <line key={l} x1={490} y1={752 + l * 9} x2={580 - l * 10} y2={752 + l * 9} stroke="#8F8472" strokeWidth={2} />)}
      <rect x={690} y={752} width={56} height={30} rx={4} fill="#1A1A1A" />
      <line x1={760} y1={780} x2={800} y2={730} stroke="#2B2B2B" strokeWidth={5} />

      {/* analysis desk */}
      <polygon points="860,800 1180,800 1166,836 874,836" fill="url(#hq-top)" />
      <rect x={874} y={836} width={292} height={90} fill={intel.wood} />
      <ellipse cx={1010} cy={800} rx={140} ry={44} fill="url(#hq-lampPool)" />
      <line x1={1110} y1={800} x2={1110} y2={720} stroke="#2B2B2B" strokeWidth={6} />
      <line x1={1110} y1={720} x2={1060} y2={700} stroke="#2B2B2B" strokeWidth={6} />
      <polygon points="1030,690 1080,690 1072,716 1038,716" fill="#3D3A33" />
      <ellipse cx={1055} cy={717} rx={18} ry={4} fill={intel.lamp} />
      <polygon points="900,770 990,766 996,798 896,800" fill={intel.paper} transform="rotate(-4 946 784)" />
      <polygon points="940,776 1030,772 1034,800 936,802" fill="#E1D7C1" transform="rotate(5 985 788)" />
      <circle cx={1010} cy={782} r={18} fill="none" stroke="#B8913F" strokeWidth={4} />
      <line x1={1023} y1={795} x2={1046} y2={814} stroke="#3A2A1E" strokeWidth={6} />
    </svg>
  );
}

export function Lantern() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
      <defs>
        <radialGradient id="hq-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={intel.lamp} stopOpacity="0.38" /><stop offset="1" stopColor={intel.lamp} stopOpacity="0" /></radialGradient>
        <linearGradient id="hq-paperLamp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#C9772E" /><stop offset="0.5" stopColor="#FFD9A0" /><stop offset="1" stopColor="#C9772E" /></linearGradient>
      </defs>
      <line x1={642} y1={0} x2={642} y2={150} stroke="#1A120C" strokeWidth={3} />
      <circle cx={642} cy={215} r={170} fill="url(#hq-halo)" />
      <rect x={618} y={150} width={48} height={10} fill="#1A120C" />
      <ellipse cx={642} cy={215} rx={44} ry={58} fill="url(#hq-paperLamp)" />
      {[-30, -15, 0, 15, 30].map((dy) => <ellipse key={dy} cx={642} cy={215 + dy} rx={44 * Math.sqrt(1 - (dy / 58) ** 2)} ry={2} fill="#9A4F1B" opacity={0.35} />)}
      <text x={642} y={224} fontSize={26} fill="#7A2A12" textAnchor="middle" opacity={0.85}>情</text>
      <rect x={618} y={270} width={48} height={10} fill="#1A120C" />
    </svg>
  );
}

