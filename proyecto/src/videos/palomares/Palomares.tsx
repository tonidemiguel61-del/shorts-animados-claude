// «Las bombas de Palomares (1966)» · historia en 2D (plantilla c2d), estructura de 8 piezas con cierre en bucle.
import React from "react";
import WORDS from "./palabras.json";
import { FPS, W, H, Word, makeCue, Bg, Scene, Person, CAST, blinkAt, Stamp, BigNumber, smooth, easeOut, lerp, wob, clamp01, SceneDef, talker, C2DShort } from "../c2d/kit";

const words = WORDS as Word[];
const cue = makeCue(words);
const talk = talker(words);
// sin cola: «…mucha gente no sabe que» empalma con «En 1966…» al repetirse el short
export const TOTAL = Math.ceil((words[words.length - 1].end + 0.35) * FPS);
const KEYS = ["hidrógeno", "España.", "ochenta", "Hiroshima.", "chocó", "siete", "Palomares.", "nuclear.", "increíble.", "plutonio", "tercera", "cuarta?", "mar.", "barcos,", "pescador", "profundidad.", "Fraga", "bañó", "contaminada.", "sabe"];
const S = (text: string, n: number, render: SceneDef["render"]): SceneDef => ({ at: cue(text, n), render });
const SEA = "#2f7fb8", SEA_D = "#1d5a8a", SKY = "#9fd0f0", SAND = "#e8d4a0", OLIVE = "#5a6a48", METAL = "#9aa4ae", METAL_D = "#6a7480";
const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// ---------------- dibujos ----------------
/** bomba: cilindro con aletas, apuntando hacia abajo (rot 0) */
const Bomb: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-40 -150 L-70 -200 L70 -200 L40 -150 Z" fill={METAL_D} />
    <rect x={-45} y={-160} width={90} height={230} rx={20} fill={METAL} />
    <path d="M-45 60 Q0 140 45 60 Z" fill={METAL} />
    <rect x={-45} y={-60} width={90} height={14} fill="#e8c43a" />
    <rect x={-30} y={-140} width={12} height={180} rx={6} fill="#fff" opacity={0.35} />
  </g>
);
const Chute: React.FC<{ x: number; y: number; s?: number; sway?: number }> = ({ x, y, s = 1, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${s})`}>
    <path d="M-150 -330 Q0 -480 150 -330 Q100 -350 50 -330 Q0 -350 -50 -330 Q-100 -350 -150 -330 Z" fill="#f6f2ea" stroke="#d8cfc0" strokeWidth={6} />
    {[-150, -50, 50, 150].map((px, i) => <path key={i} d={`M${px} -330 L0 -200`} stroke="#ccc" strokeWidth={4} />)}
    <Bomb x={0} y={-30} s={0.8} />
  </g>
);
/** pueblo blanco de Almería */
const Village: React.FC<{ ground: number }> = ({ ground }) => (
  <g>
    <path d={`M-40 ${ground - 260} Q300 ${ground - 420} 600 ${ground - 300} Q850 ${ground - 200} 1120 ${ground - 330} L1120 ${ground} L-40 ${ground} Z`} fill="#c8a878" />
    {[...Array(9)].map((_, i) => {
      const x = -30 + i * 125 + 20 * hash(i, 1), w = 110 + 30 * hash(i, 2), h = 120 + 120 * hash(i, 3);
      return (
        <g key={i}>
          <rect x={x} y={ground - h} width={w} height={h + 10} fill={i % 3 ? "#fbf8f0" : "#f0ebe0"} stroke="#d8d0c0" strokeWidth={4} />
          <rect x={x + w * 0.3} y={ground - h * 0.6} width={w * 0.25} height={h * 0.35} fill="#3a6a9a" />
          {i % 2 === 0 && <rect x={x + w * 0.65} y={ground - h * 0.85} width={w * 0.18} height={h * 0.2} fill="#3a6a9a" />}
        </g>
      );
    })}
    <rect x={-40} y={ground} width={W + 80} height={H} fill={SAND} />
  </g>
);
const Waves: React.FC<{ y: number; f: number; col?: string }> = ({ y, f, col = SEA }) => {
  const pts: string[] = [];
  for (let x = -40; x <= W + 40; x += 20) pts.push(`${x},${y + 10 * Math.sin(x / 50 + f * 0.12)}`);
  return <g><polygon points={`-40,${H + 40} ${pts.join(" ")} ${W + 40},${H + 40}`} fill={col} /><polyline points={pts.join(" ")} stroke="#cfeaff" strokeWidth={8} fill="none" opacity={0.7} /></g>;
};
/** bombardero de lado (mirando a la derecha) */
const Bomber: React.FC<{ x: number; y: number; s?: number; bay?: number; rot?: number }> = ({ x, y, s = 1, bay = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-360 -10 L-430 -120 L-380 -120 L-300 -20 Z" fill={METAL_D} />
    <path d="M-380 -20 Q-380 -45 -300 -45 L300 -40 Q380 -35 400 0 Q380 30 300 30 L-300 25 Q-380 20 -380 -20 Z" fill="#b8c0c8" />
    <path d="M330 -30 Q360 -28 375 -8 L330 -8 Z" fill="#2a3a4a" />
    <path d="M-60 -10 L-200 160 L-130 160 L60 -5 Z" fill={METAL} />
    {[-170, -120].map((ex, i) => <rect key={i} x={ex} y={100 - i * 40} width={60} height={22} rx={10} fill={METAL_D} />)}
    {bay > 0 && <rect x={20} y={22} width={140} height={14 + 20 * bay} fill="#3a3a44" />}
    {bay > 0 && [0, 1, 2, 3].map((k) => <rect key={k} x={30 + k * 32} y={26} width={24} height={10 + 18 * bay} rx={8} fill={METAL} />)}
  </g>
);
const Tanker: React.FC<{ x: number; y: number; s?: number; hose?: number }> = ({ x, y, s = 1, hose = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M-300 20 L${-300 - 200 * hose} ${20 + 160 * hose}`} stroke="#555" strokeWidth={10} />
    <path d="M-330 -10 L-390 -100 L-350 -100 L-280 -15 Z" fill={METAL_D} />
    <path d="M-350 -10 Q-350 -35 -280 -35 L260 -32 Q330 -28 350 0 Q330 26 260 26 L-280 22 Q-350 18 -350 -10 Z" fill="#d8dce0" />
    <path d="M-40 0 L-160 130 L-100 130 L60 0 Z" fill={METAL} />
  </g>
);
const Ship: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = "#7a8490" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-200 0 L200 0 L160 70 L-170 70 Z" fill={col} />
    <rect x={-90} y={-70} width={130} height={70} fill="#9aa2ac" /><rect x={-50} y={-130} width={40} height={60} fill="#9aa2ac" />
    <rect x={-70} y={-55} width={90} height={20} fill="#2a3a4a" />
  </g>
);
const Sub: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M90 0 L${500} ${-120 + wob(f, 0.4, 30)} L${500} ${120 + wob(f, 0.4, 30)} Z`} fill="#fff6b0" opacity={0.25} />
    <ellipse rx={110} ry={50} fill="#e8b830" /><rect x={-40} y={-80} width={60} height={40} rx={12} fill="#e8b830" />
    <circle cx={50} r={20} fill="#9fd0f0" stroke="#7a6018" strokeWidth={6} />
    <path d="M-110 0 L-150 -40 L-150 40 Z" fill="#c89a20" />
  </g>
);
const Boat: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y + wob(f, 0.5, 8)}) rotate(${wob(f, 0.4, 3)}) scale(${s})`}>
    <path d="M-260 0 L260 0 Q230 110 0 110 Q-230 110 -260 0 Z" fill="#e8e0d0" /><path d="M-260 0 L260 0 L250 26 L-250 26 Z" fill="#3a7ac8" />
  </g>
);
const RadSign: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={100} fill="#ffd23f" stroke="#1d1a24" strokeWidth={10} />
    {[0, 120, 240].map((a) => <path key={a} d="M0 0 L-40 -69 A80 80 0 0 1 40 -69 Z" transform={`rotate(${a + 180})`} fill="#1d1a24" />)}
    <circle r={20} fill="#ffd23f" stroke="#1d1a24" strokeWidth={8} />
  </g>
);
const Calendar: React.FC<{ x: number; y: number; n: number; s?: number }> = ({ x, y, n, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-130} y={-140} width={260} height={280} rx={24} fill="#fff" stroke="#1d1a24" strokeWidth={8} />
    <rect x={-130} y={-140} width={260} height={70} rx={20} fill="#e8414b" />
    <text y={70} textAnchor="middle" fontSize={140} fontWeight={900} fill="#1d1a24" fontFamily="sans-serif">{n}</text>
  </g>
);
const AMB = { skin: "#f0c8a8", hair: "#6a5038", hairStyle: "short" as const, shirt: "#3f6fb5", eyes: "#4a6a8a" };

// ---------------- escenas ----------------
const SCENES: SceneDef[] = [
  // 1 · GANCHO: cuatro paracaídas con bombas sobre un pueblo blanco
  S("En", 1, (f, d, F) => (
    <Bg top={SKY} bottom="#e8f4fa">
      <Scene f={f} dur={d} zoom={[1.0, 1.08]}>
        <Svg>
          <Village ground={1600} />
          {[0, 1, 2, 3].map((i) => <Chute key={i} x={170 + i * 250} y={lerp(1000 + 120 * hash(i, 1), 1350 + 80 * hash(i, 2), clamp01(f / 150))} s={0.7} sway={wob(F, 0.4, 6, i * 2)} />)}
        </Svg>
        <BigNumber x={W / 2} y={620} text="1966" size={190} t={(F - cue("1966,")) / FPS - 0.2} sub="ESPAÑA" />
      </Scene>
    </Bg>
  )),
  // 2 · INTRO: una estuvo perdida 80 días
  S("Y una de ellas", 1, (f, d, F) => (
    <Bg top="#2a3a5a" bottom="#0e1a2e">
      <Scene f={f} dur={d}>
        <Svg>
          <g opacity={0.35}>{[0, 1, 2].map((i) => <Bomb key={i} x={240 + i * 300} y={1250} s={0.9} />)}</g>
          <Bomb x={540 + wob(F, 0.6, 20)} y={1200} s={1.3} rot={wob(F, 0.5, 8)} />
          <text x={540} y={960} textAnchor="middle" fontSize={180} fontWeight={900} fill="#fff" fontFamily="sans-serif" opacity={clamp01(f / 8)}>?</text>
          {F >= cue("ochenta") && <g transform={`translate(800 1550) scale(${easeOut((F - cue("ochenta")) / 10)})`}><Calendar x={0} y={0} n={80} /></g>}
        </Svg>
        <BigNumber x={W / 2} y={640} text="PERDIDA" size={110} color="#fff" t={(F - cue("perdida")) / FPS} />
      </Scene>
    </Bg>
  )),
  // 3 · CUERPO 1: el bombardero sobre Almería con cuatro bombas
  S("Un bombardero", 1, (f, d, F) => {
    const hi = cue("Hiroshima.");
    return (
      <Bg top={SKY} bottom="#d8eef8">
        <Scene f={f} dur={d} zoom={[1.0, 1.06]}>
          <Svg>
            <Waves y={1500} f={F} />
            <path d="M-40 1500 Q200 1420 420 1500 Z" fill="#c8a878" />
            <Bomber x={lerp(400, 640, f / d)} y={1050 + wob(F, 0.3, 10)} s={1.1} bay={smooth((F - cue("cuatro", 2)) / 12)} />
          </Svg>
          {F < hi && <BigNumber x={W / 2} y={640} text="ALMERÍA" size={110} color="#1d3a5a" t={(F - cue("Almería")) / FPS} />}
          {F >= hi && <BigNumber x={W / 2} y={640} text="DECENAS DE HIROSHIMAS" size={66} color="#e8414b" t={(F - hi) / FPS} />}
        </Scene>
      </Bg>
    );
  }),
  // 3b · repostaje, choque y caída sobre Palomares
  S("Al repostar", 1, (f, d, F) => {
    const ch = cue("chocó"), mu = cue("Murieron"), pa = cue("y las bombas", 1);
    const k = (F - ch) / FPS;
    if (F >= pa) return (
      <Bg top={SKY} bottom="#e8f4fa">
        <Scene f={f} dur={d} zoom={[1.15, 1.0]}>
          <Svg>
            <Village ground={1550} />
            {[...Array(6)].map((_, i) => <path key={i} d={`M${-40 + i * 200} 1640 l180 0 l-20 -50 l-140 0 Z`} fill="#dfe8e8" opacity={0.9} />)}
            {[0, 1, 2, 3].map((i) => <Chute key={i} x={170 + i * 250} y={lerp(500, 1200, clamp01((F - pa) / 60)) + 70 * hash(i, 3)} s={0.6} sway={wob(F, 0.4, 6, i)} />)}
          </Svg>
          <BigNumber x={W / 2} y={640} text="PALOMARES" size={110} color="#1d3a5a" t={(F - cue("Palomares.")) / FPS} />
        </Scene>
      </Bg>
    );
    return (
      <Bg top={F >= mu ? "#3a3a4a" : SKY} bottom={F >= mu ? "#1d1d28" : "#d8eef8"}>
        <Scene f={f} dur={d} zoom={[1.0, 1.1]}>
          <Svg>
            {k < 0 && <><Tanker x={620} y={760} s={0.9} hose={smooth(f / 20)} /><Bomber x={lerp(300, 380, f / 40)} y={1150} s={0.9} /></>}
            {k >= 0 && <g opacity={F >= mu ? 0.4 : 1}>
              <Tanker x={620 + 60 * k} y={760 + 120 * k * k} s={0.9} hose={0} />
              <Bomber x={380 - 40 * k} y={1150 + 150 * k * k} s={0.9} rot={20 * clamp01(k)} />
              {[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2, r = 80 + 500 * easeOut(k * 1.5); return <circle key={i} cx={500 + r * Math.cos(a)} cy={950 + r * Math.sin(a)} r={50 * (1 - clamp01(k / 1.5)) + 6} fill={i % 2 ? "#ffb84a" : "#fff4c8"} opacity={1 - clamp01(k / 1.6)} />; })}
              <circle cx={500} cy={950} r={260 * easeOut(k * 3) * (1 - clamp01(k - 0.4))} fill="#fff" opacity={0.9} />
            </g>}
          </Svg>
          {F >= mu && <BigNumber x={W / 2} y={640} text="7" size={200} color="#fff" t={(F - cue("siete")) / FPS} sub="tripulantes" />}
        </Scene>
      </Bg>
    );
  }),
  // 4 · BUCLE: no hubo explosión nuclear… pero
  S("No hubo", 1, (f, d, F) => (
    <Bg top={SKY} bottom="#e8f4fa">
      <Scene f={f} dur={d} zoom={[1.0, 1.12]} origin="50% 70%">
        <Svg><Village ground={1500} /></Svg>
        <Stamp x={W / 2} y={700} text="SIN EXPLOSIÓN NUCLEAR" t={(F - cue("nuclear.")) / FPS} color="#2a8a4a" rot={-6} size={70} />
        <BigNumber x={W / 2} y={1000} text="PERO…" size={140} color="#e8414b" t={(F - cue("Pero lo que")) / FPS} />
      </Scene>
    </Bg>
  )),
  // 5 · CUERPO 2: dos bombas esparcen plutonio; la tercera en un río seco
  S("En dos bombas", 1, (f, d, F) => {
    const te = cue("La tercera");
    if (F >= te) return (
      <Bg top={SKY} bottom="#f0e8d0">
        <Scene f={f} dur={d}>
          <Svg>
            <rect x={-40} y={1200} width={W + 80} height={800} fill="#d8c090" />
            <path d="M-40 1400 Q300 1330 540 1420 Q800 1500 1120 1400 L1120 1560 Q800 1640 540 1560 Q300 1480 -40 1560 Z" fill="#b8a070" />
            {[...Array(12)].map((_, i) => <circle key={i} cx={hash(i, 1) * W} cy={1430 + 80 * hash(i, 2)} r={10 + 14 * hash(i, 3)} fill="#9a8460" />)}
            <Bomb x={560} y={1440} s={1.1} rot={70} />
          </Svg>
          <BigNumber x={W / 2} y={640} text="3.ª · CASI INTACTA" size={90} color="#1d3a5a" t={(F - te) / FPS} sub="en un río seco" />
        </Scene>
      </Bg>
    );
    const pl = (F - cue("plutonio")) / FPS, ex = (F - cue("estalló")) / FPS;
    return (
      <Bg top="#b8d0c0" bottom="#e0e8d0">
        <Scene f={f} dur={d} zoom={[1.0, 1.06]}>
          <Svg>
            <rect x={-40} y={1250} width={W + 80} height={800} fill={OLIVE} />
            {[...Array(6)].map((_, i) => <path key={i} d={`M-40 ${1300 + i * 110} L1120 ${1280 + i * 110}`} stroke="#4a5a3a" strokeWidth={10} />)}
            {[300, 780].map((bx, j) => ex > 0 && <g key={j}>
              <circle cx={bx} cy={1250} r={60 + 200 * easeOut(ex * 1.5)} fill="#fff4c8" opacity={1 - clamp01(ex * 1.2)} />
              {pl > -1 && [...Array(10)].map((_, i) => <circle key={i} cx={bx + (hash(i + j * 10, 1) - 0.5) * 600 * easeOut(clamp01(ex / 2))} cy={1200 - 200 * hash(i, 2) * easeOut(clamp01(ex / 2)) + wob(F, 0.3, 10, i)} r={60 + 60 * hash(i, 3)} fill="#9ad860" opacity={0.45} />)}
            </g>)}
            {pl > 0 && <g transform={`translate(540 950) scale(${easeOut(pl * 3)})`}><RadSign x={0} y={0} s={1} /></g>}
          </Svg>
          <BigNumber x={W / 2} y={640} text="PLUTONIO" size={130} color="#2a6a1a" t={pl} />
        </Scene>
      </Bg>
    );
  }),
  // 6 · OTRO BUCLE: ¿y la cuarta? desapareció en el mar
  S("Y la cuarta", 1, (f, d, F) => {
    const de = (F - cue("Desapareció")) / FPS;
    return (
      <Bg top={SKY} bottom="#d8eef8">
        <Scene f={f} dur={d}>
          <Svg>
            <Waves y={1050} f={F} />
            <rect x={-40} y={1300} width={W + 80} height={700} fill={SEA_D} opacity={0.6} />
            <g opacity={1 - clamp01(de / 1.4) * 0.7}><Chute x={540} y={de > 0 ? 1000 + 600 * easeOut(de / 1.2) : lerp(850, 1000, clamp01(f / 25))} s={0.9} sway={wob(F, 0.4, 8)} /></g>
            {de > 0 && [...Array(8)].map((_, i) => <circle key={i} cx={540 + (hash(i, 1) - 0.5) * 120} cy={1600 - ((de * 300 + i * 90) % 600)} r={8 + 10 * hash(i, 2)} fill="#cfeaff" opacity={0.7} />)}
          </Svg>
          <BigNumber x={W / 2} y={640} text="¿LA CUARTA?" size={130} color="#fff" t={f / FPS - 0.05} />
        </Scene>
      </Bg>
    );
  }),
  // 7 · ÚLTIMO CUERPO: búsqueda; el pescador; 80 días; el baño
  S("Estados Unidos", 1, (f, d, F) => {
    const al = cue("Al final,");
    if (F >= al) return (
      <Bg top={SKY} bottom="#d8eef8">
        <Scene f={f} dur={d}>
          <Svg><Waves y={1350} f={F} /></Svg>
          <Person d={CAST.dani} expr="smile" talk={talk(F)} blink={blinkAt(f, 3)} look={0.7} arm="point" style={{ position: "absolute", left: 140, top: 830, width: 520 }} over={<g><path d="M90 150 Q100 60 200 56 Q300 60 310 150 Z" fill="#2a3a5a" /><path d="M200 140 Q300 130 340 160 Q290 170 200 160 Z" fill="#2a3a5a" /></g>} />
          <Svg>
            <Boat x={400} y={1400} f={F} s={1.2} />
            <g transform="translate(860 1500)"><path d="M0 -60 L0 60 M-40 20 L0 60 L40 20" stroke="#e8414b" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(F * 0.3)} /></g>
          </Svg>
          <BigNumber x={W / 2} y={640} text="UN PESCADOR" size={110} color="#1d3a5a" t={(F - cue("pescador")) / FPS} />
        </Scene>
      </Bg>
    );
    return (
      <Bg top={SKY} bottom="#d8eef8">
        <Scene f={f} dur={d}>
          <Svg>
            <Waves y={1000} f={F} />
            {[0, 1, 2].map((i) => <Ship key={i} x={200 + i * 350} y={990 + wob(F, 0.4, 6, i)} s={0.7 + 0.15 * (i % 2)} />)}
            {F >= cue("submarinos") && <Sub x={lerp(-200, 300, clamp01((F - cue("submarinos")) / 30))} y={1450} s={1} f={F} />}
          </Svg>
          <BigNumber x={W / 2} y={640} text="MILES DE HOMBRES" size={84} color="#1d3a5a" t={(F - cue("miles")) / FPS} />
        </Scene>
      </Bg>
    );
  }),
  S("La sacaron", 1, (f, d, F) => {
    const up = clamp01(f / 50);
    return (
      <Bg top={SEA} bottom="#0a1a30">
        <Scene f={f} dur={d}>
          <Svg>
            <path d={`M540 0 L540 ${lerp(1600, 1100, up)}`} stroke="#ddd" strokeWidth={8} />
            <Bomb x={540} y={lerp(1750, 1250, up)} s={1} rot={180} />
            <g transform="translate(160 900)"><rect x={-20} y={0} width={40} height={800} rx={20} fill="#fff" opacity={0.3} /><rect x={-20} y={0} width={40} height={800 * smooth((F - cue("cientos")) / 30)} rx={20} fill="#ffd23f" /></g>
            <g transform={`translate(840 1500) scale(${easeOut(f / 10)})`}><Calendar x={0} y={0} n={80} s={0.9} /></g>
          </Svg>
          <BigNumber x={W / 2} y={640} text="CIENTOS DE METROS" size={84} color="#fff" t={(F - cue("cientos")) / FPS} />
        </Scene>
      </Bg>
    );
  }),
  S("Y para demostrar", 1, (f, d, F) => {
    const ba = (F - cue("bañó")) / FPS;
    return (
      <Bg top={SKY} bottom="#e8f4fa">
        <Scene f={f} dur={d}>
          {[CAST.dani, AMB].map((p, i) => (
            <Person key={i} d={p} expr={ba > 0 ? "grin" : "smile"} blink={blinkAt(f, 5 + i)} look={i ? -0.5 : 0.5} arm={i === 0 ? "wave" : null} armT={f / FPS}
              style={{ position: "absolute", left: 60 + i * 470, top: 980 + (ba > 0 ? 80 : 0) + wob(F, 0.6, 10, i), width: 480 }} />
          ))}
          <Svg>
            <Waves y={1520} f={F} />
            {[...Array(4)].map((_, i) => { const on = Math.sin(F * 0.7 + i * 2) > 0.85; return <g key={i} transform={`translate(${130 + i * 270} 1800)`}><rect x={-50} y={-40} width={100} height={70} rx={10} fill="#1d1a24" /><circle r={22} fill="#444" />{on && <circle r={90} fill="#fff" opacity={0.85} />}</g>; })}
          </Svg>
          <BigNumber x={W / 2} y={640} text="EL BAÑO DE FRAGA" size={90} color="#1d3a5a" t={(F - cue("Fraga")) / FPS} />
        </Scene>
      </Bg>
    );
  }),
  // 8 · REMATE en bucle: 60 años después… compártelo: mucha gente no sabe que → «En 1966…»
  S("Sesenta", 1, (f, d, F) => {
    const co = cue("Compártelo:");
    if (F >= co) return (
      <Bg top="#2a3a5a" bottom="#0e1a2e">
        <Scene f={f} dur={d}>
          <Person d={CAST.lu} expr="wow" talk={talk(F)} blink={blinkAt(f, 8)} look={0.4} arm="point" style={{ position: "absolute", left: 100, top: 860, width: 820 }} />
          <BigNumber x={900} y={600} text="➤" size={170} color="#fff" t={f / FPS - 0.2} />
        </Scene>
      </Bg>
    );
    return (
      <Bg top="#c8b890" bottom="#e8d8b0">
        <Scene f={f} dur={d} zoom={[1.0, 1.1]}>
          <Svg>
            <rect x={-40} y={1300} width={W + 80} height={700} fill="#b89a68" />
            {[...Array(8)].map((_, i) => <rect key={i} x={20 + i * 140} y={1050} width={14} height={300} fill="#6a6a70" />)}
            {[0, 1, 2, 3].map((r) => <path key={r} d={`M0 ${1080 + r * 70} L1080 ${1080 + r * 70}`} stroke="#8a8a90" strokeWidth={4} />)}
            <rect x={340} y={1060} width={400} height={240} rx={14} fill="#fff" stroke="#e8414b" strokeWidth={12} />
            <RadSign x={540} y={1180} s={0.9} />
          </Svg>
          <BigNumber x={W / 2} y={640} text="60 AÑOS" size={170} color="#fff" t={f / FPS - 0.1} sub="y sigue contaminada" />
        </Scene>
      </Bg>
    );
  }),
];

export const Palomares: React.FC = () => <C2DShort scenes={SCENES} words={words} keys={KEYS} total={TOTAL} audio="palomares/mezcla.wav" />;
void H;
