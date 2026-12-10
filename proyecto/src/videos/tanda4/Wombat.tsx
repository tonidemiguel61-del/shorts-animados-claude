// «La caca cúbica del wombat» — estilo plastilina (formas infladas con relieve, huellas, tierra roja de Australia).
// Voz Kokoro (explainroo, em_alex) · tiempos faster-whisper → wombat.json
import React from "react";
import WORDS from "./wombat.json";
import { StyleShort, Look, SceneDef, Figure, Label, cueOf, prog, back, clamp01, lerp, wob, hash, easeOut, FONT, FPS, Word } from "./base";

const W = WORDS as Word[];
const c = cueOf(W);
export const WOMBAT_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);

const L: Look = {
  ink: "none", lw: 0, filter: "url(#clay)", obj: "url(#puff)",
  sub: { fill: "#fff", stroke: "#4a2a18", key: "#ffd04a" },
  label: { background: "#fbf2e0", color: "#4a2a18", borderRadius: 28, boxShadow: "0 10px 0 #b07548, 0 14px 30px rgba(0,0,0,0.3)" }, labelHi: "#d6232e",
};
const FUR = "#9a7458", FURD = "#7a5a42", FURL = "#c8a484", POO = "#6a4a30", POOD = "#4e3420";

const Bg: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1300} fill="#f2b45a" />
    <circle cx={850} cy={260} r={110} fill="#ffe08a" />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={(200 + i * 380 + f * 0.4) % 1300 - 100} cy={180 + 60 * i} rx={120} ry={46} fill="#fbe8c8" />)}
    <path d="M-10 1000 Q200 900 420 960 Q640 880 860 950 Q980 920 1090 960 V1300 H-10 Z" fill="#d88a4a" />
    <rect x={-10} y={1240} width={1100} height={700} fill="#c0603a" />
    {[...Array(26)].map((_, i) => <ellipse key={i} cx={hash(i, 1) * 1080} cy={1280 + hash(i, 2) * 620} rx={30 + 30 * hash(i, 3)} ry={12 + 8 * hash(i, 4)} fill="#a04e2e" opacity={0.7} />)}
  </g>
);
const NightBg: React.FC = () => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1300} fill="#2a2a5a" />
    {[...Array(24)].map((_, i) => <circle key={i} cx={hash(i, 1) * 1080} cy={hash(i, 2) * 800} r={4 + 4 * hash(i, 3)} fill="#fff4c0" />)}
    <circle cx={820} cy={240} r={90} fill="#fff4c0" />
    <rect x={-10} y={1240} width={1100} height={700} fill="#5a3a3a" />
  </g>
);

/** el wombat (mira a la derecha; flip = a la izquierda) */
const Wombat: React.FC<{ x: number; y: number; s?: number; flip?: boolean; f: number; walk?: number; happy?: boolean; look?: number }> = ({ x, y, s = 1, flip, f, walk = 0, happy, look = 0 }) => {
  const step = walk * Math.sin(f * 0.5);
  return (
    <g transform={`translate(${x} ${y - walk * 6 * Math.abs(Math.sin(f * 0.5))}) scale(${flip ? -s : s} ${s})`} filter={L.obj}>
      {[-120, -40, 60, 130].map((lx, i) => <rect key={i} x={lx - 26 + (i % 2 ? step : -step) * 14} y={-70} width={54} height={80} rx={24} fill={FURD} />)}
      <ellipse cx={0} cy={-150} rx={210} ry={140} fill={FUR} />
      <ellipse cx={-20} cy={-110} rx={150} ry={70} fill={FURL} opacity={0.5} />
      <g transform={`translate(170 ${-190 + 4 * Math.sin(f * 0.15)}) rotate(${look})`}>
        <circle cx={-60} cy={-100} r={34} fill={FURD} /><circle cx={50} cy={-104} r={34} fill={FURD} />
        <circle cx={-60} cy={-100} r={16} fill="#e8a8a0" /><circle cx={50} cy={-104} r={16} fill="#e8a8a0" />
        <ellipse cx={0} cy={0} rx={120} ry={108} fill={FUR} />
        <ellipse cx={58} cy={38} rx={52} ry={40} fill="#3a2a22" />
        <ellipse cx={70} cy={26} rx={14} ry={8} fill="#8a7a70" />
        {happy ? <g fill="none" stroke="#1a1210" strokeWidth={8} strokeLinecap="round"><path d="M-40 -20 q14 -16 28 0" /><path d="M26 -26 q14 -16 28 0" /></g>
          : <g><circle cx={-24} cy={-22} r={13} fill="#1a1210" /><circle cx={40} cy={-26} r={13} fill="#1a1210" /><circle cx={-20} cy={-27} r={4} fill="#fff" /><circle cx={44} cy={-31} r={4} fill="#fff" /></g>}
        {happy && <path d="M20 80 q30 22 60 0" fill="none" stroke="#3a2a22" strokeWidth={8} strokeLinecap="round" />}
      </g>
    </g>
  );
};
/** cubito de caca de plastilina */
const Cube: React.FC<{ x: number; y: number; s?: number; t?: number; rot?: number }> = ({ x, y, s = 1, t = 1, rot = 0 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * back(t / 0.35)})`} filter={L.obj}>
    <rect x={-50} y={-100} width={100} height={100} rx={18} fill={POO} />
    <path d="M-50 -82 L-30 -100 L60 -100 L50 -82 Z" fill="#8a6440" />
    <path d="M50 -82 L66 -96 L66 -16 L50 0 Z" fill={POOD} />
    <ellipse cx={-14} cy={-58} rx={10} ry={6} fill="#4e3420" opacity={0.6} />
  </g>
);
const Koala: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.3)})`} filter={L.obj}>
    <ellipse cx={0} cy={-110} rx={110} ry={120} fill="#a8a8b0" />
    <circle cx={-110} cy={-250} r={60} fill="#a8a8b0" /><circle cx={110} cy={-250} r={60} fill="#a8a8b0" />
    <circle cx={-110} cy={-250} r={32} fill="#f0d8e0" /><circle cx={110} cy={-250} r={32} fill="#f0d8e0" />
    <circle cx={0} cy={-230} r={120} fill="#b8b8c0" />
    <ellipse cx={0} cy={-200} rx={34} ry={46} fill="#2a2a30" />
    <circle cx={-48} cy={-250} r={12} fill="#1a1a20" /><circle cx={48} cy={-250} r={12} fill="#1a1a20" />
  </g>
);
const Australia: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.4)})`} filter={L.obj}>
    <path d="M-300 -40 Q-310 -150 -200 -170 Q-150 -250 -60 -220 Q-10 -300 60 -240 Q80 -300 120 -280 Q140 -180 200 -170 Q300 -120 320 0 Q330 120 220 190 Q130 240 40 170 Q-30 200 -80 140 Q-200 160 -260 90 Q-320 40 -300 -40 Z" fill="#e8a050" />
    <ellipse cx={160} cy={280} rx={50} ry={34} fill="#e8a050" />
  </g>
);
const Scientist: React.FC<{ x: number; y: number; k: number; s?: number; mouth?: "smile" | "o" | "grin"; armR?: number; armL?: number; holdR?: React.ReactNode }> = ({ x, y, k, s = 0.8, mouth = "smile", armR, armL, holdR }) => (
  <Figure L={L} x={x} y={y} s={s} skin={["#f0b68c", "#c88a64"][k % 2]} shirt="#6ab0d0" coat="#fbfaf4" pants="#3a4a6a" hair={["#2a1c14", "#d8c8b0"][k % 2]} glasses mouth={mouth} armR={armR} armL={armL} holdR={holdR} />
);
const Trophy: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.4)})`} filter={L.obj}>
    <path d="M-120 -260 H120 Q120 -100 0 -80 Q-120 -100 -120 -260 Z" fill="#f0c040" />
    <path d="M-120 -230 Q-200 -230 -180 -160 Q-160 -110 -100 -120" fill="none" stroke="#f0c040" strokeWidth={26} />
    <path d="M120 -230 Q200 -230 180 -160 Q160 -110 100 -120" fill="none" stroke="#f0c040" strokeWidth={26} />
    <rect x={-24} y={-90} width={48} height={70} fill="#d8a030" />
    <rect x={-100} y={-30} width={200} height={50} rx={10} fill="#8a5a30" />
    <Cube x={0} y={-150} s={0.6} />
  </g>
);
const Rock: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter={L.obj}><path d="M-170 0 Q-180 -110 -80 -140 Q20 -190 110 -130 Q190 -90 170 0 Z" fill="#9a8a80" /><ellipse cx={-40} cy={-110} rx={50} ry={18} fill="#b8aaa0" /></g>
);
const Log: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} filter={L.obj}><rect x={-160} y={-80} width={320} height={80} rx={40} fill="#8a5a3a" /><ellipse cx={160} cy={-40} rx={30} ry={40} fill="#c89a6a" /></g>
);
const Q: React.FC<{ x: number; y: number; t: number; size?: number }> = ({ x, y, t, size = 160 }) => t <= 0 ? null : (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size * back(t / 0.3)} fill="#fbf2e0" stroke="#4a2a18" strokeWidth={10} paintOrder="stroke">?</text>
);

const scenes: SceneDef[] = [
  // 1 gancho: caca en forma de cubo
  { at: 0, render: (f, _d, F) => (
    <g>
      <Wombat x={420} y={1250} s={1.1} f={f} walk={clamp01(1 - f / 40)} />
      <Cube x={820} y={1250} s={1.5} t={(F - c("caca")) / FPS} />
      {F >= c("cubo.") && <Label L={L} x={760} y={520} t={(F - c("cubo.")) / FPS} size={110} rot={5}>¡<span style={{ color: L.labelHi }}>CUBO</span>!</Label>}
    </g>
  ) },
  // 2 intro: y el porqué es todavía mejor
  { at: c("Y el"), render: (f) => (
    <g>
      <Wombat x={420} y={1250} s={1.1} f={f} look={-8} />
      <Cube x={820} y={1250} s={1.5} />
      <Q x={300} y={560} t={f / 30} /><Q x={520} y={460} t={(f - 6) / 30} size={200} /><Q x={760} y={560} t={(f - 12) / 30} />
    </g>
  ) },
  // 3 el wombat, Australia, pariente del koala
  { at: c("Es el"), render: (f, _d, F) => (
    <g>
      <Australia x={540} y={520} s={1.15} t={(F - c("Australia,")) / FPS} />
      {F >= c("Australia,") && <Label L={L} x={540} y={520} t={(F - c("Australia,")) / FPS} size={70} rot={-3}>AUSTRALIA</Label>}
      <Wombat x={380} y={1250} s={0.9} f={f} happy={F >= c("koala.")} />
      <Koala x={860} y={1250} s={0.85} t={(F - c("koala.")) / FPS} />
      {F >= c("koala.") && <text x={640} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110 * back(prog(F, c("koala."), 8))} fill="#d6232e" stroke="#fbf2e0" strokeWidth={10} paintOrder="stroke">♥</text>}
    </g>
  ) },
  // 4 cada noche decenas de cubitos con esquinas
  { at: c("Cada"), render: (f, _d, F) => {
    const n = Math.floor(clamp01((F - c("decenas")) / 50) * 18);
    return (
      <g>
        <NightBg />
        <Wombat x={260} y={1250} s={0.75} f={f} walk={0.6} />
        {[...Array(n)].map((_, i) => <Cube key={i} x={530 + (i % 6) * 96} y={1250 - Math.floor(i / 6) * 100} s={0.9} t={1} />)}
        {F >= c("decenas") && <text x={700} y={860} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#ffd04a" stroke="#2a1a10" strokeWidth={12} paintOrder="stroke" transform={`rotate(-4 700 860)`}>¡DECENAS!</text>}
        {F >= c("esquinas") && [...Array(4)].map((_, i) => { const t = prog(F, c("esquinas") + i * 4, 6); const px = [530 - 50, 530 + 50, 1010 - 50, 1010 + 50][i], py = [1050 - 100, 1050 - 100, 1250, 1250][i];
          return <g key={i} transform={`translate(${px} ${py}) scale(${back(t)})`}><path d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill="#fff4c0" /></g>; })}
      </g>
    );
  } },
  // 5 bucle: les valió un premio a unos científicos
  { at: c("Pero descubrir"), render: (f, _d, F) => (
    <g>
      <Scientist x={330} y={1250} k={0} s={0.95} mouth="o" armR={100} />
      <Scientist x={760} y={1250} k={1} s={0.95} mouth="smile" armL={60} />
      <Cube x={540} y={1250} s={1.2} />
      <g opacity={0.9}><Trophy x={540} y={600} s={1.1} t={(F - c("premio")) / FPS} /></g>
      {F >= c("premio") && <Q x={540} y={330} t={(F - c("premio")) / FPS} size={140} />}
    </g>
  ) },
  // 6 cuerpo 2: el intestino con zonas rígidas y elásticas moldea la caca
  { at: c("Su intestino"), render: (f, _d, F) => {
    const push = clamp01((F - c("apretar,")) / 70);
    const bx = lerp(130, 950, push);
    const cube = clamp01((bx - 700) / 200);
    return (
      <g>
        <g filter={L.obj}>
          <rect x={60} y={560} width={960} height={260} rx={130} fill="#e89a9a" />
          {[...Array(6)].map((_, i) => <rect key={i} x={120 + i * 150} y={570} width={70} height={240} rx={30} fill={i % 2 ? "#c05a6a" : "#f4bcbc"} />)}
        </g>
        {F >= c("rígidas") && <Label L={L} x={330} y={400} t={(F - c("rígidas")) / FPS} size={62} rot={-3}><span style={{ color: "#c05a6a" }}>■</span> RÍGIDO</Label>}
        {F >= c("elásticas.") && <Label L={L} x={760} y={400} t={(F - c("elásticas.")) / FPS} size={62} rot={3}><span style={{ color: "#f4bcbc" }}>■</span> ELÁSTICO</Label>}
        {F >= c("apretar,") && (
          <g transform={`translate(${bx} 690)`} filter={L.obj}>
            <rect x={-70 - 10 * Math.sin(F * 0.4) * (1 - cube)} y={-70} width={140} height={140} rx={lerp(70, 22, cube)} fill={POO} />
          </g>
        )}
        {cube > 0.95 && <Cube x={960} y={1250} s={1.4} t={(F - c("esquinas", 2)) / FPS + 0.4} />}
        <Wombat x={300} y={1250} s={0.7} f={f} happy={cube > 0.9} />
      </g>
    );
  } },
  // 7 el Ig Nobel
  { at: c("Ganaron"), render: (f, _d, F) => (
    <g>
      <Trophy x={540} y={820} s={1.6} t={f / 30} />
      <Label L={L} x={540} y={300} t={(F - c("Ig")) / FPS} size={110} rot={-3} style={{ background: "#ffd04a" }}>IG NOBEL</Label>
      <Scientist x={200} y={1250} k={0} s={0.8} mouth="grin" armL={160} armR={160} />
      <Scientist x={880} y={1250} k={1} s={0.8} mouth="grin" armL={160} armR={160} />
      {F >= c("reír.") && <text x={540} y={1130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100 * back(prog(F, c("reír."), 8))} fill="#ffd04a" stroke="#4a2a18" strokeWidth={10} paintOrder="stroke">¡JA, JA!</text>}
      {[...Array(18)].map((_, i) => { const t = (f - 6) / 40; if (t <= 0) return null; return <rect key={i} x={540 + (hash(i, 1) - 0.5) * 1000 * t} y={300 + 900 * t * t * hash(i, 2) - 300 * t} width={24} height={14} rx={4} fill={["#ffd04a", "#2fb0a8", "#d6232e", "#3a6ad0"][i % 4]} transform={`rotate(${i * 40 + f * 8} ${540 + (hash(i, 1) - 0.5) * 1000 * t} ${300 + 900 * t * t * hash(i, 2) - 300 * t})`} />; })}
    </g>
  ) },
  // 8 bucle: ¿para qué quiere caca cuadrada?
  { at: c("¿Y para"), render: (f) => (
    <g>
      <Wombat x={420} y={1250} s={1.1} f={f} look={-10} />
      <Cube x={820} y={1250} s={1.5} />
      <Q x={540} y={560} t={f / 30} size={280} />
    </g>
  ) },
  // 9 marca su territorio: encima de rocas y troncos, y no rueda
  { at: c("Se cree"), render: (f, _d, F) => {
    const roll = clamp01((F - c("no")) / 40);
    return (
      <g>
        <Rock x={300} y={1150} s={1.2} />
        <Log x={800} y={1180} />
        <Cube x={300} y={990} s={1.1} t={(F - c("rocas")) / FPS} />
        <Cube x={800} y={1100} s={1} t={(F - c("troncos,")) / FPS} />
        {F >= c("territorio.") && <g transform={`translate(560 640) scale(${back(prog(F, c("territorio."), 10))})`}>
          <Label L={L} x={0} y={0} t={1} size={70} rot={-3}>¡ESTO ES <span style={{ color: L.labelHi }}>MÍO</span>!</Label>
        </g>}
        {F >= c("como", 2) && <g filter={L.obj}>
          <circle cx={lerp(300, 1250, roll * roll)} cy={lerp(830, 1180, Math.min(1, roll * 3))} r={46} fill={POO} />
        </g>}
        {F >= c("no") && <text x={300} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90 * back(prog(F, c("rueda."), 8))} fill="#2fb0a8" stroke="#fbf2e0" strokeWidth={10} paintOrder="stroke">✔</text>}
        <Wombat x={560} y={1260} s={0.5} f={f} happy />
      </g>
    );
  } },
  // 10 remate
  { at: c("La naturaleza"), render: (f, _d, F) => (
    <g>
      <Wombat x={400} y={1250} s={1.05} f={f} happy />
      {[0, 1, 2].map((i) => <Cube key={i} x={760 + (i % 2) * 110} y={1250 - (i === 2 ? 100 : 0) + 0 * i} s={1.1} />)}
      {[...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2 + f * 0.05; return <path key={i} transform={`translate(${815 + 200 * Math.cos(a)} ${1080 + 150 * Math.sin(a)}) scale(${0.8 + 0.3 * Math.sin(f * 0.3 + i)})`} d="M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8 Z" fill="#fff4c0" />; })}
      {F >= c("Compártelo") && <Label L={L} x={540} y={520} t={(F - c("Compártelo")) / FPS} size={66} rot={-2} style={{ background: "#2fb0a8", color: "#fff" }}>📤 Compártelo y dile que…</Label>}
    </g>
  ) },
];

export const WombatClay: React.FC = () => <StyleShort L={L} Bg={Bg} scenes={scenes} words={W} keys={["cubo.", "wombat,", "koala.", "esquinas", "Nobel,", "territorio.", "rueda.", "cuadrada?"]} total={WOMBAT_TOTAL} audio="tanda4/wombat.wav" />;
