// La prueba del cerebro (≈9,5 s, sin voz) en varios estilos: plastilina, anime, pixel art, flat vector y 3D.
// Misma coreografía que CartoonPrueba; cambia el decorado, la paleta, el trazo, la cadencia y los filtros.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { useFont, FONT } from "../c2d/kit";

export const TOTAL_ESTILO = 285;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const back = (x: number) => { const u = clamp01(x), c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const STOP = 84, BRAIN = 100, BATT = 140, SHOCK = 196, END = 236, FPS = 30;

type Pal = {
  ink: string; lw: number; step: number; // trazo (none = sin contorno), grosor relativo, cadencia (1 = 30 fps)
  skin: string; skinD: string; hair: string; shirt: string; shirtD: string; tie: string; pants: string; pantsD: string; shoe: string; belt: string; paper: string; paperD: string;
  shadow: string; filter?: string; manFilter?: string;
  cap: React.CSSProperties; capHi: string; cap2: React.CSSProperties;
  brain: string; brainD: string; batt: string; battFill: string; spark: string; pct: string;
};

// ---------------- decorados ----------------
type BgProps = { f: number; p: Pal };
const W = 1080;
const st = (p: Pal, k = 1) => ({ stroke: p.ink, strokeWidth: 9 * p.lw * k, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

/** muebles comunes: pizarra, reloj, mesa, monitor, silla; colores por estilo */
const Furniture: React.FC<{ p: Pal; board: [string, string, string[]]; clock: [string, string]; desk: [string, string]; monitor: [string, string, string[]]; chair: string; glow?: string; f: number }> = ({ p, board, clock, desk, monitor, chair, glow }) => (
  <g {...st(p)} filter={p.manFilter}>
    <rect x={70} y={360} width={360} height={330} rx={22 * p.lw + 4} fill={board[0]} />
    <rect x={100} y={390} width={300} height={270} rx={10} fill={board[1]} />
    {board[2].map((c, i) => <rect key={i} x={135 + i * 80} y={620 - (90 + 55 * i)} width={52} height={90 + 55 * i} fill={c} />)}
    <circle cx={520} cy={250} r={78} fill={clock[0]} />
    <path d="M520 250 V196 M520 250 L558 270" stroke={clock[1]} strokeWidth={11} fill="none" />
    <circle cx={520} cy={250} r={8} fill={clock[1]} stroke="none" />
    {glow && <ellipse cx={795} cy={1150} rx={190} ry={140} fill={glow} opacity={0.35} stroke="none" />}
    <rect x={700} y={1080} width={190} height={130} rx={14} fill={monitor[0]} />
    <rect x={716} y={1096} width={158} height={98} rx={6} fill={monitor[1]} />
    {monitor[2].map((c, i) => <rect key={i} x={736 + i * 34} y={1186 - (26 + 14 * ((i * 7) % 4))} width={22} height={26 + 14 * ((i * 7) % 4)} fill={c} strokeWidth={4 * p.lw} />)}
    <rect x={780} y={1210} width={30} height={40} fill={monitor[0]} />
    <rect x={740} y={1246} width={110} height={18} rx={8} fill={monitor[0]} />
    <rect x={640} y={1262} width={430} height={46} rx={12} fill={desk[0]} />
    <rect x={670} y={1306} width={44} height={224} rx={8} fill={desk[1]} />
    <rect x={1000} y={1306} width={44} height={224} rx={8} fill={desk[1]} />
    <rect x={880} y={1150} width={60} height={230} rx={22} fill={chair} />
    <rect x={790} y={1340} width={180} height={50} rx={18} fill={chair} />
    <path d="M880 1390 V1510 M810 1510 H950" stroke={chair === "none" ? p.ink : chair} strokeWidth={16} fill="none" />
  </g>
);

const WindowFrame: React.FC<{ p: Pal; frame: string; children: React.ReactNode; id: string; arch?: boolean }> = ({ p, frame, children, id, arch }) => {
  const d = arch ? "M660 860 V500 A170 170 0 0 1 1000 500 V860 Z" : "M660 330 H1000 V860 H660 Z";
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={d} fill="none" stroke={frame} strokeWidth={22} />
      {p.ink !== "none" && <path d={d} fill="none" {...st(p)} />}
      {!arch && <path d="M830 330 V860 M660 595 H1000" stroke={frame} strokeWidth={14} />}
    </g>
  );
};

const Plant: React.FC<{ p: Pal; pot: string; leaf: string; leafD: string }> = ({ p, pot, leaf, leafD }) => (
  <g {...st(p)} filter={p.manFilter}>
    {[[-60, -190, -0.5], [0, -250, 0], [60, -200, 0.5], [-30, -130, -0.9], [40, -140, 0.9]].map(([dx, dy, r], i) => (
      <ellipse key={i} cx={150 + dx} cy={1400 + dy} rx={46} ry={100} transform={`rotate(${r * 50} ${150 + dx} ${1400 + dy})`} fill={i % 2 ? leafD : leaf} />
    ))}
    <path d="M70 1410 H230 L210 1550 H90 Z" fill={pot} />
    <rect x={60} y={1400} width={180} height={40} rx={10} fill={pot} />
  </g>
);

// plastilina: pared arenisca, suelo terracota con huellas de pulgar, ciudad de barro tras la ventana
const ClayBg: React.FC<BgProps> = ({ p, f }) => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1380} fill="#d9a865" />
    <rect x={-10} y={1360} width={1100} height={580} fill="#c98a5a" />
    {[...Array(26)].map((_, i) => <ellipse key={i} cx={hash(i, 1) * W} cy={1400 + hash(i, 2) * 500} rx={30 + 30 * hash(i, 3)} ry={12 + 8 * hash(i, 4)} fill="#b07548" opacity={0.7} />)}
    <WindowFrame p={p} frame="#f0e2c8" id="wc">
      <rect x={650} y={320} width={370} height={560} fill="#f2b45a" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={660 + i * 72} y={560 - 90 * hash(i, 5)} width={62} height={400} rx={8} fill={["#8a6a8a", "#a07a5a", "#7a6a9a", "#b08060", "#8a7a6a"][i]} />)}
      {[...Array(14)].map((_, i) => <rect key={i} x={672 + (i % 5) * 72} y={600 + Math.floor(i / 5) * 70} width={16} height={22} rx={3} fill="#ffe0a0" />)}
    </WindowFrame>
    <Furniture f={f} p={p} board={["#f3ecdf", "#fbf6ee", ["#f08a3a", "#2fb0a8", "#3a6ad0"]]} clock={["#fbf8f0", "#2a2220"]} desk={["#9a6236", "#7a4a26"]} monitor={["#4a5058", "#2a3038", ["#f08a3a", "#2fb0a8", "#ffd04a", "#e8504a"]]} chair="#3a3638" />
    <Plant p={p} pot="#c0603a" leaf="#5aa04a" leafD="#3f8038" />
  </g>
);

// anime: pared crema, suelo de roble, ventana a nubes y mar con fondo «pintado»
const AnimeBg: React.FC<BgProps> = ({ p, f }) => (
  <g>
    <defs>
      <linearGradient id="awall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4dc" /><stop offset="1" stopColor="#f0dcb8" /></linearGradient>
      <linearGradient id="asky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa0e8" /><stop offset="1" stopColor="#bfe6ff" /></linearGradient>
    </defs>
    <rect x={-10} y={-10} width={1100} height={1380} fill="url(#awall)" />
    {[...Array(30)].map((_, i) => <ellipse key={i} cx={hash(i, 1) * W} cy={hash(i, 2) * 1350} rx={60 + 80 * hash(i, 3)} ry={20 + 30 * hash(i, 4)} fill={hash(i, 5) > 0.5 ? "#fff8ea" : "#ead2aa"} opacity={0.35} />)}
    <rect x={-10} y={1360} width={1100} height={580} fill="#c89a62" />
    {[...Array(7)].map((_, i) => <path key={i} d={`M-10 ${1400 + i * 80} H1090`} stroke="#a87a48" strokeWidth={4} />)}
    {[...Array(12)].map((_, i) => <path key={i} d={`M${(i * 173) % W} ${1360 + Math.floor(i / 2) * 80} v80`} stroke="#a87a48" strokeWidth={4} />)}
    <path d="M-10 1360 L1090 1360 L1090 1500 L-10 1460 Z" fill="#8a5a30" opacity={0.18} />
    <WindowFrame p={p} frame="#ffffff" id="wa">
      <rect x={650} y={320} width={370} height={560} fill="url(#asky)" />
      {[[760, 470, 110], [900, 420, 130], [700, 560, 80], [980, 540, 90]].map(([x, y, r], i) => (
        <g key={i} fill="#ffffff">{[0, 1, 2, 3].map((k) => <circle key={k} cx={x + (k - 1.5) * r * 0.5} cy={y - (k % 2) * r * 0.35} r={r * (0.45 + 0.1 * (k % 2))} />)}<rect x={x - r} y={y} width={2 * r} height={r * 0.4} fill="#ffffff" /></g>
      ))}
      {[[760, 470, 110], [900, 420, 130]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y + r * 0.3} rx={r * 0.9} ry={r * 0.18} fill="#cfe0f0" />)}
      <path d="M650 700 Q760 640 860 690 Q950 650 1020 700 V880 H650 Z" fill="#4aa05a" />
      <rect x={650} y={740} width={370} height={140} fill="#1f8ad0" />
      {[...Array(10)].map((_, i) => <path key={i} d={`M${670 + hash(i, 7) * 330} ${760 + hash(i, 8) * 100} h${20 + 20 * hash(i, 9)}`} stroke="#fff" strokeWidth={4} opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.1 + i))} />)}
    </WindowFrame>
    <Furniture f={f} p={p} board={["#f8e0e8", "#fffaf2", ["#ffb0c0", "#a8d8f0", "#b8e8b0"]]} clock={["#fffdf6", "#4a2e1e"]} desk={["#c08850", "#9a6a3a"]} monitor={["#5a4a48", "#d8f0ff", ["#ff9fb0", "#8fc8f0", "#a8e0a0", "#ffd890"]]} chair="#7a9ac8" />
    <Plant p={p} pot="#e8a070" leaf="#6ac070" leafD="#4aa058" />
  </g>
);

// pixel art: oficina synthwave de noche
const PixelBg: React.FC<BgProps> = ({ p, f }) => (
  <g shapeRendering="crispEdges">
    <rect x={-10} y={-10} width={1100} height={1380} fill="#2a1a5e" />
    {[...Array(12)].map((_, i) => <rect key={i} x={0} y={i * 112} width={W} height={8} fill="#24164f" />)}
    <rect x={-10} y={1360} width={1100} height={580} fill="#14205a" />
    {[...Array(6)].map((_, r) => [...Array(7)].map((_, c) => <rect key={`${r}${c}`} x={c * 160 + (r % 2) * 80 - 40} y={1372 + r * 92} width={150} height={82} fill="#1a2a70" stroke="#0a1238" strokeWidth={8} />))}
    {[...Array(10)].map((_, i) => <rect key={i} x={hash(i, 1) * W} y={1380 + hash(i, 2) * 520} width={40} height={8} fill={i % 2 ? "#3fe0ff" : "#ff4fc8"} />)}
    <WindowFrame p={p} frame="#6a4ac8" id="wp">
      <rect x={650} y={320} width={370} height={560} fill="#3a1a6a" />
      <rect x={650} y={600} width={370} height={280} fill="#5a2a8a" />
      <circle cx={940} cy={440} r={50} fill="#ff8ad8" />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 660 + i * 74, y = 520 + 120 * hash(i, 3);
        return <g key={i}><rect x={x} y={y} width={64} height={400} fill="#1a0e3a" /><rect x={x} y={y} width={64} height={8} fill="#ff4fc8" />
          {[...Array(8)].map((_, k) => <rect key={k} x={x + 10 + (k % 2) * 28} y={y + 24 + Math.floor(k / 2) * 40} width={16} height={16} fill={(k + i + Math.floor(f / 15)) % 5 ? "#3fe0ff" : "#1a0e3a"} />)}</g>;
      })}
      <g fill="#0a0620"><rect x={710} y={640} width={14} height={240} /><rect x={660} y={620} width={110} height={16} /><rect x={680} y={600} width={70} height={16} /></g>
    </WindowFrame>
    <Furniture f={f} p={p} board={["#6a4ac8", "#1a0e3a", ["#ff4fc8", "#3fe0ff", "#ffe04a"]]} clock={["#3fe0ff", "#1a0e3a"]} desk={["#5a3a9a", "#3a2470"]} monitor={["#0a0620", "#103a5a", ["#3fe0ff", "#ff4fc8", "#ffe04a", "#3fe0ff"]]} chair="#ff4fc8" glow="#3fe0ff" />
    <Plant p={p} pot="#ff4fc8" leaf="#2ac870" leafD="#1a9850" />
  </g>
);

// flat vector: estudio botánico salvia y crema, arco verde y sol crema
const FlatBg: React.FC<BgProps> = ({ p, f }) => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1380} fill="#a9bfa2" />
    <rect x={-10} y={-10} width={460} height={1380} fill="#9ab394" />
    <rect x={-10} y={1360} width={1100} height={580} fill="#f3e9d6" />
    <path d="M630 880 V500 A200 200 0 0 1 1030 500 V880 Z" fill="#2f5a3e" />
    <WindowFrame p={p} frame="#2f5a3e" id="wf" arch>
      <rect x={650} y={320} width={370} height={560} fill="#e8dcc0" />
      <circle cx={830} cy={560} r={120} fill="#fff6e2" />
      {[...Array(6)].map((_, i) => <ellipse key={i} cx={680 + i * 60} cy={860 - 40 * (i % 2)} rx={40} ry={110} transform={`rotate(${(i - 2.5) * 18} ${680 + i * 60} ${860 - 40 * (i % 2)})`} fill={i % 2 ? "#3f7a4e" : "#5a9a64"} />)}
    </WindowFrame>
    <Furniture f={f} p={p} board={["#f3e9d6", "#fbf5ea", ["#2f5a3e", "#d89a6a", "#6a9a74"]]} clock={["#f3e9d6", "#2f5a3e"]} desk={["#d8b48a", "#b8946a"]} monitor={["#2f3a36", "#e8f0e0", ["#2f5a3e", "#d89a6a", "#6a9a74", "#d8b48a"]]} chair="#d0805a" />
    <Plant p={p} pot="#c8704a" leaf="#4a8a58" leafD="#2f6a40" />
  </g>
);

// ink doodle: dibujo a tinta sobre papel, líneas que «hierven» (cambian un poco cada 4 cuadros)
const InkBg: React.FC<BgProps> = ({ p, f }) => (
  <g>
    <defs>
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={Math.floor(f / 4) % 7} result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="paper" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0.09 0" result="g" />
        <feComposite in="g" in2="SourceGraphic" operator="over" />
      </filter>
    </defs>
    <rect x={-10} y={-10} width={1100} height={1940} fill="#f7f2e6" filter="url(#paper)" />
    {[...Array(22)].map((_, i) => <path key={i} d={`M-10 ${150 + i * 80} H1090`} stroke="#a8c4e0" strokeWidth={2} opacity={0.45} />)}
    <path d="M110 -10 V1930" stroke="#e8a0a0" strokeWidth={3} opacity={0.5} />
    <path d="M-10 1360 Q300 1352 540 1362 T1090 1356" fill="none" {...st(p)} />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${40 + i * 120} ${1420 + 30 * (i % 3)} l50 -20`} stroke={p.ink} strokeWidth={3} opacity={0.5} />)}
    <WindowFrame p={p} frame="#f7f2e6" id="wi">
      <rect x={650} y={320} width={370} height={560} fill="#f7f2e6" />
      <circle cx={900} cy={450} r={55} fill="#ffe27a" {...st(p, 0.6)} />
      {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M${900 + 75 * Math.cos(a)} ${450 + 75 * Math.sin(a)} l${25 * Math.cos(a)} ${25 * Math.sin(a)}`} stroke={p.ink} strokeWidth={4} />; })}
      <path d="M650 700 Q720 610 790 690 Q860 600 940 680 Q990 640 1020 670" fill="none" {...st(p, 0.6)} />
      {[...Array(6)].map((_, i) => <path key={i} d={`M${680 + i * 55} ${760 + 10 * (i % 2)} l30 -30`} stroke={p.ink} strokeWidth={3} opacity={0.6} />)}
      <path d="M700 520 q20 -12 40 0 q20 -12 40 0" fill="none" stroke={p.ink} strokeWidth={4} />
    </WindowFrame>
    <Furniture f={f} p={p} board={["#f7f2e6", "#fffdf6", ["#f7c8c8", "#bfe0f0", "#c8ecc0"]]} clock={["#fffdf6", p.ink]} desk={["#f0dcc0", "#e8d0b0"]} monitor={["#f7f2e6", "#fffdf6", ["#bfe0f0", "#f7c8c8", "#c8ecc0", "#ffe27a"]]} chair="#f7c8c8" />
    <Plant p={p} pot="#f0c0a0" leaf="#c8ecc0" leafD="#a8d8a0" />
  </g>
);

// 3D: estudio de noche, guirnalda de luces, suelo pulido, luna llena
const NightBg: React.FC<BgProps> = ({ p, f }) => (
  <g>
    <defs>
      <radialGradient id="nwall" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stopColor="#24305e" /><stop offset="1" stopColor="#0c1230" /></radialGradient>
      <linearGradient id="nfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2416" /><stop offset="1" stopColor="#1a0e08" /></linearGradient>
      <radialGradient id="spot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffc870" stopOpacity="0.55" /><stop offset="1" stopColor="#ffc870" stopOpacity="0" /></radialGradient>
      <radialGradient id="moon" cx="0.4" cy="0.4" r="0.6"><stop offset="0" stopColor="#fffbe8" /><stop offset="0.7" stopColor="#ffe6a8" /><stop offset="1" stopColor="#e8c070" /></radialGradient>
      <radialGradient id="bulb" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff2c0" /><stop offset="0.3" stopColor="#ffc860" stopOpacity="0.8" /><stop offset="1" stopColor="#ffb040" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={-10} y={-10} width={1100} height={1380} fill="url(#nwall)" />
    <rect x={-10} y={1360} width={1100} height={580} fill="url(#nfloor)" />
    {[...Array(6)].map((_, i) => <path key={i} d={`M-10 ${1420 + i * 90} H1090`} stroke="#120a06" strokeWidth={3} opacity={0.6} />)}
    <ellipse cx={540} cy={1600} rx={420} ry={120} fill="url(#spot)" />
    <ellipse cx={880} cy={1560} rx={260} ry={80} fill="url(#spot)" />
    <WindowFrame p={p} frame="#1a2040" id="wn">
      <rect x={650} y={320} width={370} height={560} fill="#0a1238" />
      <circle cx={840} cy={560} r={150} fill="url(#moon)" />
      <circle cx={840} cy={560} r={260} fill="#ffe6a8" opacity={0.12} />
      {[...Array(10)].map((_, i) => <circle key={i} cx={670 + hash(i, 3) * 330} cy={340 + hash(i, 4) * 200} r={2 + 2 * hash(i, 5)} fill="#fff" opacity={0.7} />)}
    </WindowFrame>
    <Furniture f={f} p={p} board={["#2a3460", "#e8eefc", ["#ffb050", "#4ac0e0", "#8a7af0"]]} clock={["#f4ecd8", "#1a1a2a"]} desk={["#7a4a26", "#5a3418"]} monitor={["#14182a", "#2a90d0", ["#ffd070", "#6ae0ff", "#ffd070", "#6ae0ff"]]} chair="#2a2a3a" glow="#4ab0ff" />
    <Plant p={p} pot="#8a4a2a" leaf="#3a8a4a" leafD="#2a6a38" />
    <path d="M-20 120 Q270 230 540 150 Q810 70 1100 180" fill="none" stroke="#1a1408" strokeWidth={4} />
    {[...Array(14)].map((_, i) => {
      const t = i / 13, x = -20 + t * 1120, y = t < 0.5 ? lerp(120, 150, t * 2) + 70 * Math.sin(t * Math.PI * 2) : lerp(150, 180, t * 2 - 1) - 60 * Math.sin((t - 0.5) * Math.PI * 2);
      return <circle key={i} cx={x} cy={y + 14} r={34 + 6 * Math.sin(f * 0.15 + i)} fill="url(#bulb)" />;
    })}
  </g>
);

// ---------------- personaje (paleta y trazo del estilo) ----------------
const Leg: React.FC<{ p: Pal; hx: number; hy: number; a: number; bend: number; col: string }> = ({ p, hx, hy, a, bend, col }) => {
  const kx = hx + 215 * Math.sin(a), ky = hy + 215 * Math.cos(a);
  const fx = kx + 195 * Math.sin(a - bend), fy = ky + 195 * Math.cos(a - bend);
  const d = `M${hx} ${hy} L${kx} ${ky} L${fx} ${fy}`;
  return (
    <g>
      {p.ink !== "none" && <path d={d} fill="none" stroke={p.ink} strokeWidth={82 + 18 * p.lw} strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d} fill="none" stroke={col} strokeWidth={82} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${fx} ${fy + 22}) rotate(${(-(a - bend) * 180) / Math.PI * 0.4})`}>
        <path d="M-45 18 Q-50 -22 0 -24 L50 -20 Q92 -14 90 20 Z" fill={p.shoe} {...st(p)} />
      </g>
    </g>
  );
};
const Limb: React.FC<{ p: Pal; d: string; w: number; col: string }> = ({ p, d, w, col }) => (
  <g>{p.ink !== "none" && <path d={d} fill="none" stroke={p.ink} strokeWidth={w + 18 * p.lw} strokeLinecap="round" strokeLinejoin="round" />}<path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);

const Man: React.FC<{ p: Pal; f: number; walk: number; shock: number }> = ({ p, f, walk, shock }) => {
  const ph = f * 0.32, sw = 0.38 * walk, bob = walk * 10 * Math.abs(Math.sin(ph));
  const ba = -sw * Math.sin(ph) - 0.12 * (1 - walk), fa = sw * Math.sin(ph) + 0.12 * (1 - walk);
  const bb = walk * 0.5 * Math.max(0, -Math.cos(ph)), fb = walk * 0.5 * Math.max(0, Math.cos(ph));
  const jump = shock > 0 ? -40 * Math.sin(Math.PI * clamp01(shock * 2.5)) : 0;
  const S = st(p);
  return (
    <g transform={`translate(0 ${-bob + jump})`}>
      <Leg p={p} hx={520} hy={1130} a={ba} bend={bb} col={p.pantsD} />
      <Leg p={p} hx={560} hy={1130} a={fa} bend={fb} col={p.pants} />
      <Limb p={p} d="M520 820 L500 950 L610 930" w={60} col={p.shirtD} />
      <path d="M470 760 Q470 730 510 728 L600 728 Q640 732 640 780 L630 1140 L470 1140 Z" fill={p.shirt} {...S} />
      <path d="M470 760 Q470 730 500 730 L520 730 L515 1100 L470 1100 Z" fill={p.shirtD} opacity={0.6} />
      <rect x={466} y={1100} width={168} height={40} fill={p.belt} {...S} />
      <rect x={560} y={1104} width={26} height={32} fill="#c8a040" {...st(p, 0.5)} />
      <path d="M620 742 L648 742 L640 770 L655 960 L630 990 L612 958 L626 770 Z" fill={p.tie} {...st(p, 0.85)} />
      <rect x={535} y={660} width={56} height={80} rx={20} fill={p.skinD} {...S} />
      <g transform={`rotate(${shock > 0 ? -6 * clamp01(shock * 3) : 2 * Math.sin(ph) * walk} 560 700)`}>
        <path d="M480 600 Q470 470 580 455 Q680 450 690 560 Q700 610 688 630 L705 655 Q708 668 690 670 L684 700 Q670 730 610 728 Q520 728 495 680 Q478 650 480 600 Z" fill={p.skin} {...S} />
        <path d="M500 640 Q520 700 600 715 Q540 728 505 690 Z" fill={p.skinD} opacity={0.7} />
        <path d="M472 610 Q450 470 560 440 Q660 420 690 520 Q650 500 610 520 Q600 560 560 560 Q545 600 525 640 Q500 660 480 640 Z" fill={p.hair} {...S} />
        <ellipse cx={545} cy={610} rx={24} ry={32} fill={p.skinD} {...st(p, 0.85)} />
        {shock > 0 ? (
          <>
            <ellipse cx={640} cy={578} rx={20} ry={26} fill="#fff" {...st(p, 0.75)} /><circle cx={646} cy={580} r={9} fill="#141018" />
            <path d="M616 530 Q640 512 666 526" fill="none" stroke={p.hair} strokeWidth={9} strokeLinecap="round" />
            <ellipse cx={658} cy={688} rx={16} ry={20} fill="#7a2030" {...st(p, 0.75)} />
          </>
        ) : (
          <>
            <ellipse cx={640} cy={580} rx={11} ry={f % 96 < 6 ? 2 : 16} fill="#1a1210" />
            <circle cx={644} cy={574} r={3.5} fill="#fff" />
            <path d="M620 548 Q640 536 662 546" fill="none" stroke={p.hair} strokeWidth={9} strokeLinecap="round" />
            <path d="M630 682 Q658 696 680 680" fill="none" stroke="#5a2a20" strokeWidth={7} strokeLinecap="round" />
          </>
        )}
      </g>
      <g {...st(p, 0.85)} transform={`translate(0 ${3 * Math.sin(ph) * walk})`}>
        <rect x={590} y={868} width={190} height={34} rx={4} fill={p.paper} />
        <rect x={598} y={836} width={180} height={34} rx={4} fill={p.paperD} transform="rotate(-2 690 853)" />
        {[0, 1].map((k) => {
          const t = shock > 0 ? clamp01(shock * 1.6 - k * 0.15) : 0;
          return <rect key={k} x={586 + k * 10} y={804 - k * 30} width={186 - k * 10} height={34} rx={4} fill={k ? p.paperD : p.paper}
            transform={`translate(${t * (120 + 60 * k)} ${-t * (260 + 120 * k) + t * t * 200}) rotate(${(k ? -1 : 1.5) + t * (k ? -35 : 25)} 680 ${821 - k * 30})`} />;
        })}
      </g>
      <Limb p={p} d="M560 800 L555 930 L640 915" w={64} col={p.shirt} />
      <circle cx={668} cy={905} r={30} fill={p.skin} {...S} />
    </g>
  );
};

const Brain: React.FC<{ p: Pal; t: number; glow: number; f: number }> = ({ p, t, glow, f }) => (
  <g transform={`translate(610 320) scale(${back(t) * (1 + 0.04 * Math.sin(f * 0.4) * glow)})`} {...st(p)} filter={p.manFilter}>
    {glow > 0 && [...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M${150 * Math.cos(a)} ${120 * Math.sin(a)} L${(185 + 15 * glow) * Math.cos(a)} ${(150 + 15 * glow) * Math.sin(a)}`} stroke={p.spark} strokeWidth={14} />; })}
    <path d="M-120 20 Q-150 -40 -100 -80 Q-80 -130 -20 -115 Q20 -140 70 -110 Q130 -110 130 -50 Q165 0 120 50 Q110 100 50 95 Q0 120 -50 95 Q-120 100 -120 20 Z" fill={p.brain} />
    <path d="M0 -110 Q-15 -20 5 90 M-80 -60 Q-50 -40 -60 0 Q-70 40 -30 50 M60 -80 Q40 -40 70 -10 Q100 20 60 50" fill="none" stroke={p.brainD} strokeWidth={8} />
  </g>
);
const Battery: React.FC<{ p: Pal; t: number; fill: number }> = ({ p, t, fill }) => (
  <g transform={`translate(270 190) scale(${back(t)})`} {...st(p, 1.1)} filter={p.manFilter}>
    <rect x={-150} y={-70} width={280} height={140} rx={24} fill={p.batt} />
    <rect x={130} y={-30} width={30} height={60} rx={8} fill={p.batt} />
    <rect x={-136} y={-56} width={Math.max(0.1, 252 * fill)} height={112} rx={14} fill={p.battFill} strokeWidth={0} />
    <path d="M10 -50 L-25 8 L5 8 L-10 55 L35 -10 L5 -10 Z" fill={p.spark} {...st(p, 0.75)} />
  </g>
);

const Caption: React.FC<{ style: React.CSSProperties; text: React.ReactNode; t: number; y: number; rot?: number; size?: number }> = ({ style, text, t, y, rot = -2, size = 66 }) => t <= 0 ? null : (
  <div style={{ position: "absolute", top: y, left: 50, right: 50, display: "flex", justifyContent: "center" }}>
    <div style={{ transform: `scale(${back(t)}) rotate(${rot}deg)`, borderRadius: 28, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, fontSize: size, textAlign: "center", lineHeight: 1.12, ...style }}>{text}</div>
  </div>
);

// ---------------- paletas ----------------
const MAN = { skin: "#f6c29a", skinD: "#e0a47c", hair: "#3a2418", shirt: "#fbfaf4", shirtD: "#dcdad0", tie: "#d6232e", pants: "#2e3c72", pantsD: "#232e5a", shoe: "#24201e", belt: "#1d1a2a", paper: "#ffffff", paperD: "#eeeee6" };
export const STYLES: Record<string, { pal: Pal; Bg: React.FC<BgProps>; audio: string; seed?: number }> = {
  plastilina: {
    Bg: ClayBg, audio: "estilos/plastilina.wav",
    pal: { ...MAN, ink: "none", lw: 0, step: 1, skin: "#f0b68c", skinD: "#d8966c", hair: "#2a1c14", shadow: "#8a5a36", filter: "url(#clay)", manFilter: "url(#puff)",
      cap: { background: "#fbf2e0", color: "#4a2a18", boxShadow: "0 10px 0 #b07548, 0 14px 30px rgba(0,0,0,0.3)" }, capHi: "#d6232e", cap2: { background: "#2fb0a8", color: "#fff", boxShadow: "0 10px 0 #1a7a74" },
      brain: "#f4a0b0", brainD: "#c06a80", batt: "#fbf2e0", battFill: "#5aa04a", spark: "#ffd04a", pct: "#fff" },
  },
  anime: {
    Bg: AnimeBg, audio: "estilos/anime.wav",
    pal: { ...MAN, ink: "#4a2e1e", lw: 0.45, step: 1, hair: "#2a1a16", shirtD: "#d8dce8", skinD: "#eaa884", shadow: "#a07a48",
      cap: { background: "rgba(255,255,255,0.92)", color: "#3a2418", border: "4px solid #4a2e1e", borderRadius: 40 }, capHi: "#e0405a", cap2: { background: "#3aa0e8", color: "#fff", border: "4px solid #1a5a90", borderRadius: 40 },
      brain: "#ffb0c8", brainD: "#d0708a", batt: "#ffffff", battFill: "#6ac070", spark: "#ffe070", pct: "#fff" },
  },
  pixel: {
    Bg: PixelBg, audio: "estilos/pixel.wav",
    pal: { ...MAN, ink: "#0a0620", lw: 1.3, step: 1, shirtD: "#b8b0d8", pants: "#1a2a6a", pantsD: "#121e50", shadow: "#0a1238", skin: "#f0b088", skinD: "#c88868",
      cap: { background: "#1a0e3a", color: "#fff", border: "8px solid #3fe0ff", borderRadius: 0, boxShadow: "10px 10px 0 #ff4fc8" }, capHi: "#ffe04a", cap2: { background: "#ff4fc8", color: "#1a0e3a", border: "8px solid #fff", borderRadius: 0 },
      brain: "#ff8ad8", brainD: "#a03a8a", batt: "#1a0e3a", battFill: "#3fe0ff", spark: "#ffe04a", pct: "#3fe0ff" },
  },
  flat: {
    Bg: FlatBg, audio: "estilos/flat.wav",
    pal: { ...MAN, ink: "none", lw: 0, step: 1, shirtD: "#e2ddd0", pants: "#2a3a5a", pantsD: "#1e2c46", hair: "#2a2420", shadow: "#ddd0b8",
      cap: { background: "#2f5a3e", color: "#f3e9d6", borderRadius: 16 }, capHi: "#e8a070", cap2: { background: "#d0805a", color: "#fff", borderRadius: 16 },
      brain: "#e8a0a0", brainD: "#c07878", batt: "#f3e9d6", battFill: "#4a8a58", spark: "#e8a070", pct: "#2f5a3e" },
  },
  ink: {
    Bg: InkBg, audio: "estilos/ink.wav",
    pal: { ...MAN, ink: "#1c1a18", lw: 0.6, step: 1, skin: "#fdf1e4", skinD: "#f4dcc6", hair: "#2a2622", shirt: "#fffdf6", shirtD: "#ece6d8", tie: "#e0343a", pants: "#c8d4ec", pantsD: "#b4c2e0", shoe: "#2a2622", belt: "#2a2622", shadow: "#ddd2bc", filter: "url(#boil)",
      cap: { background: "#fffdf6", color: "#1c1a18", border: "5px solid #1c1a18", borderRadius: 18, boxShadow: "6px 7px 0 #1c1a18" }, capHi: "#e0343a", cap2: { background: "#ffe27a", color: "#1c1a18", border: "5px solid #1c1a18", borderRadius: 18 },
      brain: "#fbd0dc", brainD: "#1c1a18", batt: "#fffdf6", battFill: "#a8d8a0", spark: "#ffd23f", pct: "#fffdf6" },
  },
  "3d": {
    Bg: NightBg, audio: "estilos/3d.wav",
    pal: { ...MAN, ink: "none", lw: 0, step: 1, hair: "#3a2416", shadow: "#120804", manFilter: "url(#puff3d)",
      cap: { background: "rgba(14,18,40,0.82)", color: "#fff", border: "2px solid rgba(255,210,120,0.7)", boxShadow: "0 0 40px rgba(255,190,90,0.35)", borderRadius: 30 }, capHi: "#ffc860", cap2: { background: "linear-gradient(180deg,#ffd27a,#e89a30)", color: "#2a1a08", borderRadius: 30, boxShadow: "0 0 50px rgba(255,190,90,0.6)" },
      brain: "#ff9ab8", brainD: "#c05a80", batt: "#e8eefc", battFill: "#4ad08a", spark: "#ffd070", pct: "#ffd070" },
  },
};

/** filtros SVG: plastilina (bultos + huellas), «inflado» 3D con brillo */
const Filters: React.FC = () => (
  <defs>
    <filter id="clay" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={3} seed={4} result="n" />
      <feDiffuseLighting in="n" surfaceScale={1.6} lightingColor="#ffffff" result="l"><feDistantLight azimuth={-40} elevation={60} /></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1={1.05} k2={0} k3={0} k4={0} result="t" />
      <feComposite in="t" in2="SourceAlpha" operator="in" />
    </filter>
    <filter id="puff" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={9} result="b" />
      <feDiffuseLighting in="b" surfaceScale={7} lightingColor="#ffffff" result="d"><feDistantLight azimuth={-50} elevation={50} /></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1={1.25} k2={0} k3={0} k4={0} result="lit" />
      <feComposite in="lit" in2="SourceAlpha" operator="in" result="body" />
      <feDropShadow dx={8} dy={10} stdDeviation={6} floodColor="#4a2a10" floodOpacity={0.35} />
    </filter>
    <filter id="puff3d" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={12} result="b" />
      <feDiffuseLighting in="b" surfaceScale={8} lightingColor="#ffe2b0" result="d"><feDistantLight azimuth={-30} elevation={45} /></feDiffuseLighting>
      <feSpecularLighting in="b" surfaceScale={8} specularConstant={0.7} specularExponent={22} lightingColor="#fff0d0" result="s"><feDistantLight azimuth={-30} elevation={40} /></feSpecularLighting>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1={1.1} k2={0.15} k3={0} k4={0} result="lit" />
      <feComposite in="s" in2="SourceAlpha" operator="in" result="sp" />
      <feComposite in="lit" in2="sp" operator="arithmetic" k1={0} k2={1} k3={0.6} k4={0} result="all" />
      <feComposite in="all" in2="SourceAlpha" operator="in" />
    </filter>
  </defs>
);

export const BrainStyle: React.FC<{ style: string }> = ({ style }) => {
  useFont();
  const raw = useCurrentFrame();
  const { pal: p, Bg, audio } = STYLES[style];
  const f = Math.floor(raw / p.step) * p.step;
  const mute = (getInputProps() as { mute?: boolean }).mute;
  const walk = f < STOP ? 1 : Math.max(0, 1 - (f - STOP) / 8);
  const x = lerp(-620, 0, easeOut(f / STOP) * 0.25 + clamp01(f / STOP) * 0.75);
  const shock = f >= SHOCK ? (f - SHOCK) / FPS : 0;
  const fill = clamp01((f - BATT - 10) / 30) * 0.2;
  const big = <span style={{ color: p.capHi }}>{f >= BATT ? "20 %" : "2 %"}</span>;
  const man = <Man p={p} f={f} walk={walk} shock={shock} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Filters />
        <g filter={p.filter}>
          <Bg p={p} f={f} />
          <ellipse cx={545 + x} cy={1580} rx={190 - 30 * walk * Math.abs(Math.sin(f * 0.32))} ry={34} fill={p.shadow} opacity={style === "3d" ? 0.8 : 1} />
          {style === "3d" && <g transform={`translate(${x} 3170) scale(1 -1)`} opacity={0.22} style={{ filter: "blur(6px)" }}>{man}</g>}
          <g transform={`translate(${x} 0)`} filter={p.manFilter}>{man}</g>
          {f >= BRAIN && <Brain p={p} t={(f - BRAIN) / 12} glow={f >= BATT ? clamp01((f - BATT) / 10) : 0} f={f} />}
          {f >= BATT && <Battery p={p} t={(f - BATT) / 12} fill={fill} />}
          {f >= BATT && <text x={270} y={335} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill={p.pct} stroke={p.ink === "none" ? "rgba(0,0,0,0.55)" : p.ink} strokeWidth={10} paintOrder="stroke">{Math.round(fill * 100)} %</text>}
        </g>
        {style === "3d" && <rect x={0} y={0} width={1080} height={1920} fill="url(#vig3d)" />}
        <defs><radialGradient id="vig3d" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient></defs>
      </svg>
      {f < END && <Caption style={p.cap} t={(f - 12) / 10} y={1630} text={f < BATT ? <>Tu cerebro pesa solo<br />el {big} de tu cuerpo…</> : <>…pero gasta el {big}<br />de tu energía</>} />}
      <Caption style={p.cap2} t={(f - END) / 8} y={1640} text="¿Lo sabías? 🤯" rot={2} size={80} />
      {!mute && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

export const BrainPlastilina: React.FC = () => <BrainStyle style="plastilina" />;
export const BrainAnime: React.FC = () => <BrainStyle style="anime" />;
export const BrainPixel: React.FC = () => <BrainStyle style="pixel" />;
export const BrainFlat: React.FC = () => <BrainStyle style="flat" />;
export const Brain3D: React.FC = () => <BrainStyle style="3d" />;
export const BrainInk: React.FC = () => <BrainStyle style="ink" />;
