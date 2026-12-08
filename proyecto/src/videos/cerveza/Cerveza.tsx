// «La inundación de cerveza de Londres (1814)» · historia en 2D (plantilla c2d), estructura de 8 piezas con cierre en bucle.
import React from "react";
import WORDS from "./palabras.json";
import { FPS, W, H, Word, makeCue, Bg, Scene, Person, CAST, blinkAt, Card, Stamp, BigNumber, smooth, easeOut, lerp, wob, clamp01, SceneDef, talker, C2DShort } from "../c2d/kit";

const words = WORDS as Word[];
const cue = makeCue(words);
const talk = talker(words);
// sin cola: la última frase («…y cuéntale que») empalma con la primera al repetirse el short
export const TOTAL = Math.ceil((words[words.length - 1].end + 0.35) * FPS);
const KEYS = ["cerveza", "juez", "siete", "soltó.", "reventó…", "dominó.", "muro.", "pobres", "sótanos.", "ocho", "cazos", "leyenda…", "Dios.", "culpa.", "impuestos", "cervecero,"];
const S = (text: string, n: number, render: SceneDef["render"]): SceneDef => ({ at: cue(text, n), render });
const BEER = "#4a2a14", FOAM = "#efdcae", WOOD = "#8a5a32", WOOD_D = "#6a4224", IRON = "#3a3a44", BRICK = "#9a4a34";
const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------------- dibujos ----------------
/** ola/nivel de cerveza: rellena por debajo de y con espuma ondulada */
const BeerLevel: React.FC<{ y: number; f: number; x0?: number; x1?: number; amp?: number }> = ({ y, f, x0 = -40, x1 = W + 40, amp = 18 }) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 20) pts.push(`${x},${y + amp * Math.sin(x / 60 + f * 0.25) + 8 * Math.sin(x / 23 - f * 0.4)}`);
  const top = pts.join(" ");
  return (
    <g>
      <polygon points={`${x0},${H + 40} ${top} ${x1},${H + 40}`} fill={BEER} />
      <polyline points={top} stroke={FOAM} strokeWidth={34} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {[...Array(14)].map((_, i) => <circle key={i} cx={x0 + hash(i, 1) * (x1 - x0)} cy={y + 30 + hash(i, 2) * 200} r={6 + 8 * hash(i, 3)} fill="#c8a060" opacity={0.6} />)}
    </g>
  );
};
/** cuba de madera con aros; hoopDrop = el aro de abajo resbala (0..1); burst = reventada */
const Vat: React.FC<{ x: number; y: number; s?: number; hoopDrop?: number; burst?: number; tilt?: number }> = ({ x, y, s = 1, hoopDrop = 0, burst = 0, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    {burst > 0 && [...Array(8)].map((_, i) => { const a = -Math.PI * (0.15 + 0.7 * hash(i, 4)), L = 200 + 300 * easeOut(burst); return <path key={i} d={`M0 -150 l${L * Math.cos(a) * (i % 2 ? 1 : -1)} ${L * Math.sin(a) * 0.4}`} stroke={i % 3 ? BEER : FOAM} strokeWidth={30} strokeLinecap="round" opacity={1 - clamp01(burst - 1)} />; })}
    <path d="M-150 0 Q-170 -300 -140 -600 L140 -600 Q170 -300 150 0 Z" fill={WOOD} />
    {[-100, -40, 20, 80].map((sx, i) => <path key={i} d={`M${sx} -595 Q${sx * 1.15} -300 ${sx} -5`} stroke={WOOD_D} strokeWidth={6} fill="none" />)}
    {[-560, -380, -200].map((hy, i) => <rect key={i} x={-158} y={hy} width={316} height={22} rx={8} fill={IRON} />)}
    <rect x={-158} y={-60 + 50 * hoopDrop} width={316} height={22} rx={8} fill={IRON} transform={`rotate(${hoopDrop * 8} 0 -50)`} />
    {burst > 0 && <path d="M-150 -250 L-60 -330 L-110 -180 L0 -260 L-40 -120 Z" fill={BEER} />}
  </g>
);
/** casas pobres de ladrillo con ventanas de sótano a ras de suelo */
const Slum: React.FC<{ ground: number; f: number; lit?: boolean }> = ({ ground, f, lit }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const x = -40 + i * 290, h = 620 + 80 * hash(i, 1);
      return (
        <g key={i}>
          <rect x={x} y={ground - h} width={280} height={h + 200} fill={["#7a5a4a", "#6a4a3e", "#806050", "#5e4438"][i]} />
          <path d={`M${x - 10} ${ground - h} L${x + 140} ${ground - h - 110} L${x + 290} ${ground - h} Z`} fill="#3e2e28" />
          {[0, 1].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 50 + c * 110} y={ground - h + 90 + r * 200} width={70} height={110} fill={lit ? "#ffd98a" : "#2a2230"} />))}
          <rect x={x + 60} y={ground + 30} width={160} height={90} fill="#ffd98a" opacity={0.85} />
          <rect x={x + 60} y={ground + 30} width={160} height={90} fill="none" stroke="#3a2a20" strokeWidth={8} />
          <path d={`M${x + 140} ${ground + 30} l0 90`} stroke="#3a2a20" strokeWidth={6} />
        </g>
      );
    })}
    <rect x={-40} y={ground} width={W + 80} height={20} fill="#4a4048" />
    {[...Array(3)].map((_, i) => <path key={i} d={`M${200 + i * 300} ${ground - 700 - ((f * 2 + i * 50) % 120)} q20 -30 0 -60`} stroke="#bbb" strokeWidth={14} fill="none" opacity={0.4} strokeLinecap="round" />)}
  </g>
);
const TopHat: React.FC = () => <g><rect x={120} y={-10} width={160} height={110} rx={10} fill="#1d1a24" /><rect x={120} y={70} width={160} height={18} fill="#7a2335" /><rect x={80} y={96} width={240} height={24} rx={12} fill="#1d1a24" /></g>;
const Cap: React.FC<{ col?: string }> = ({ col = "#5a5048" }) => <g><path d="M90 150 Q100 60 200 56 Q300 60 310 150 Z" fill={col} /><path d="M200 140 Q300 130 340 160 Q290 170 200 160 Z" fill={col} /></g>;
const Wig: React.FC = () => (
  <g fill="#f4f0e8">{[...Array(9)].map((_, i) => <circle key={i} cx={110 + i * 22.5} cy={90 + 14 * Math.sin(i)} r={34} />)}
    {[0, 1, 2, 3].map((k) => <circle key={`l${k}`} cx={82} cy={160 + k * 52} r={34} />)}{[0, 1, 2, 3].map((k) => <circle key={`r${k}`} cx={318} cy={160 + k * 52} r={34} />)}</g>
);
const Gavel: React.FC<{ hit: number }> = ({ hit }) => (
  <g transform={`translate(0 0) rotate(${-40 + 40 * hit})`}><rect x={-12} y={-10} width={24} height={200} rx={10} fill="#6a4224" /><rect x={-70} y={-60} width={140} height={70} rx={16} fill="#8a5a32" /></g>
);
const Candle: React.FC<{ x: number; y: number; f: number; i: number }> = ({ x, y, f, i }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-22} y={0} width={44} height={150} rx={10} fill="#f6efe0" /><path d={`M0 -50 Q${18 + wob(f, 2, 4, i)} -10 0 0 Q${-18 + wob(f, 2, 4, i + 1)} -10 0 -50 Z`} fill="#ffb84a" /><circle cx={0} cy={-14} r={7} fill="#fff4c8" /></g>
);

// ---------------- escenas ----------------
const SCENES: SceneDef[] = [
  // 1 · GANCHO: una ola de cerveza dobla la esquina de una calle de Londres
  S("En", 1, (f, d, F) => {
    const wv = easeOut(f / 50);
    return (
      <Bg top="#c9b89a" bottom="#8a7a68">
        <Scene f={f} dur={d} zoom={[1.1, 1.0]} origin="50% 70%">
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <Slum ground={1350} f={F} />
            <path d={`M${lerp(-600, -100, wv)} 1920 L${lerp(-600, -100, wv)} ${lerp(1500, 1050, wv)} Q${lerp(-300, 400, wv)} ${lerp(1350, 900, wv)} ${lerp(-100, 750, wv)} ${lerp(1500, 1250, wv)} Q${lerp(0, 900, wv)} 1400 ${lerp(100, 1200, wv)} 1920 Z`} fill={BEER} />
            <path d={`M${lerp(-600, -100, wv)} ${lerp(1500, 1050, wv)} Q${lerp(-300, 400, wv)} ${lerp(1350, 900, wv)} ${lerp(-100, 750, wv)} ${lerp(1500, 1250, wv)}`} stroke={FOAM} strokeWidth={44} fill="none" strokeLinecap="round" />
            {[...Array(10)].map((_, i) => <circle key={i} cx={lerp(-200, 700, wv) + hash(i, 1) * 300 - 150} cy={lerp(1300, 900, wv) - hash(i, 2) * 200 + wob(F, 1, 20, i)} r={14 + 16 * hash(i, 3)} fill={FOAM} />)}
          </svg>
          <BigNumber x={W / 2} y={620} text="1814" size={190} t={(F - cue("1814,")) / FPS - 0.2} sub="LONDRES" />
        </Scene>
      </Bg>
    );
  }),
  // 2 · INTRO: lo peor fue lo que dijo el juez
  S("Pero lo peor", 1, (f, d, F) => {
    const ju = F >= cue("juez");
    return (
      <Bg top="#3a2a3e" bottom="#1d1428">
        <Scene f={f} dur={d}>
          <Person d={CAST.sara} expr="chill" talk={0} blink={blinkAt(f, 1)} look={0.2} style={{ position: "absolute", left: 160, top: 760, width: 760, filter: ju ? "none" : "brightness(0)", opacity: ju ? 1 : 0.85 }} over={<Wig />} />
          {ju && <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><g transform="translate(860 1350)"><Gavel hit={clamp01(Math.sin((F - cue("juez")) * 0.5))} /></g></svg>}
          <BigNumber x={W / 2} y={620} text="?" size={220} color="#fff" t={f / FPS - 0.1} />
        </Scene>
      </Bg>
    );
  }),
  // 3 · CUERPO 1: las cubas gigantes; se suelta un aro
  S("En la fábrica", 1, (f, d, F) => {
    const drop = smooth((F - cue("soltó.")) / 10);
    return (
      <Bg top="#5a4636" bottom="#2e2420">
        <Scene f={f} dur={d} zoom={[1.0, F >= cue("soltó.") ? 1.25 : 1.05]} origin="50% 80%">
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={1600} width={W} height={320} fill="#3a2e28" />
            <Vat x={210} y={1600} s={0.9} />
            <Vat x={540} y={1620} s={1.05} hoopDrop={drop} />
            <Vat x={870} y={1600} s={0.9} />
          </svg>
          <Person d={CAST.dani} expr="wow" blink={blinkAt(f, 2)} look={-0.4} lookY={-0.6} style={{ position: "absolute", left: 640, top: 1440, width: 190 }} over={<Cap />} />
          <BigNumber x={360} y={700} text="≈ 7 m" size={130} color="#fff" t={(F - cue("siete")) / FPS} />
          {F < cue("siete") && <BigNumber x={W / 2} y={620} text="FÁBRICA MEUX" size={90} color={FOAM} t={f / FPS - 0.1} />}
        </Scene>
      </Bg>
    );
  }),
  // 3b · una hora después revienta y tumba a las demás
  S("Una hora", 1, (f, d, F) => {
    const rv = (F - cue("reventó…")) / FPS, dom = smooth((F - cue("tumbó")) / 30);
    return (
      <Bg top="#5a4636" bottom="#2e2420">
        <Scene f={f} dur={d} zoom={[1.0, 1.05]}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={1600} width={W} height={320} fill="#3a2e28" />
            {rv > 0 && <BeerLevel y={lerp(1700, 1250, smooth(rv / 2))} f={F} />}
            <Vat x={210} y={1600} s={0.9} tilt={-50 * dom} />
            <Vat x={540} y={1620} s={1.05} hoopDrop={1} burst={rv > 0 ? rv * 2 : 0} />
            <Vat x={870} y={1600} s={0.9} tilt={55 * dom} />
          </svg>
          {F < cue("reventó…") && <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><g transform="translate(540 700)"><circle r={130} fill="#fff" stroke="#2a2340" strokeWidth={14} /><path d={`M0 0 L0 -90`} stroke="#2a2340" strokeWidth={12} strokeLinecap="round" transform={`rotate(${f * 12})`} /><path d="M0 0 L60 0" stroke="#2a2340" strokeWidth={14} strokeLinecap="round" /></g></svg>}
          {F < cue("reventó…") && <BigNumber x={W / 2} y={920} text="+1 hora" size={100} color="#fff" t={f / FPS - 0.1} />}
          <Stamp x={W / 2} y={640} text="¡BUM!" t={rv} color="#e8414b" rot={-8} size={130} />
        </Scene>
      </Bg>
    );
  }),
  // 4 · BUCLE: ¿qué había detrás del muro?
  S("Pero el problema", 1, (f, d, F) => (
    <Bg top="#bcae98" bottom="#8a7a68">
      <Scene f={f} dur={d} zoom={[1.0, 1.12]} origin="50% 60%">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <g opacity={0.5}><Slum ground={1100} f={F} /></g>
          <rect x={0} y={1000} width={W} height={920} fill={BRICK} />
          {[...Array(24)].map((_, i) => <rect key={i} x={(i % 6) * 180 + (Math.floor(i / 6) % 2) * 90 - 40} y={1020 + Math.floor(i / 6) * 90} width={170} height={80} fill="none" stroke="#7a3624" strokeWidth={6} />)}
          <path d="M0 1000 L1080 1000" stroke="#6a2a1a" strokeWidth={20} />
        </svg>
        <BigNumber x={W / 2} y={700} text="?" size={240} color="#fff" t={(F - cue("detrás")) / FPS} />
      </Scene>
    </Bg>
  )),
  // 5 · CUERPO 2: Saint Giles, sótanos; la ola entra; ocho muertos
  S("Saint", 1, (f, d, F) => {
    const ci = cue("Cientos"), mu = cue("Murieron");
    const lvl = smooth((F - cue("llenaron")) / 30);
    if (F >= mu) return (
      <Bg top="#1d1428" bottom="#0e0a16">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>{[...Array(8)].map((_, i) => <g key={i} opacity={clamp01((F - mu - i * 2) / 5)}><g transform={`translate(${180 + (i % 4) * 240} ${950 + Math.floor(i / 4) * 420}) scale(1.6)`}><Candle x={0} y={0} f={F} i={i} /></g></g>)}</svg>
          <BigNumber x={W / 2} y={640} text="8" size={200} color="#ffd98a" t={(F - cue("ocho")) / FPS} />
        </Scene>
      </Bg>
    );
    return (
      <Bg top="#bcae98" bottom="#8a7a68">
        <Scene f={f} dur={d} zoom={[1.0, 1.05]}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={-40} y={1270} width={W + 80} height={700} fill="#3a3038" />
            <Slum ground={1250} f={F} />
            {F >= ci && <BeerLevel y={lerp(1900, 1180, Math.max(smooth((F - ci) / 25) * 0.5, lvl))} f={F} />}
          </svg>
          {F < ci && <BigNumber x={W / 2} y={640} text="SAINT GILES" size={100} color="#fff" t={f / FPS - 0.1} sub="uno de los barrios más pobres" />}
          {F >= ci && <BigNumber x={W / 2} y={640} text="cientos de miles de litros" size={70} color={FOAM} t={(F - ci) / FPS} />}
        </Scene>
      </Bg>
    );
  }),
  // 6 · OTRO BUCLE: ¿bebían de la calle? Puede que sea leyenda…
  S("Cuentan", 1, (f, d, F) => (
    <Bg top="#c9b89a" bottom="#8a7a68">
      <Scene f={f} dur={d}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><BeerLevel y={1560} f={F} amp={8} /></svg>
        {[CAST.dani, CAST.ana, CAST.sara].map((p, i) => (
          <Person key={i} d={p} expr={i === 1 ? "grin" : "wow"} blink={blinkAt(f, 3 + i)} lookY={0.5} tilt={(i - 1) * 6} arm="hold" style={{ position: "absolute", left: -40 + i * 360, top: 1080 + (i % 2) * 60, width: 400 }}
            over={i !== 1 ? <Cap col={["#5a5048", "", "#4a3e5a"][i]} /> : undefined}
            hold={<g transform="translate(10 20)"><path d="M0 0 L150 -40" stroke="#8a8a96" strokeWidth={14} strokeLinecap="round" /><path d="M140 -60 Q200 -20 240 -70 Z" fill="#8a8a96" /></g>} />
        ))}
        <Stamp x={W / 2} y={640} text="¿LEYENDA?" t={(F - cue("leyenda…")) / FPS} color="#b0204a" rot={-6} size={110} />
      </Scene>
    </Bg>
  )),
  // 7 · ÚLTIMO CUERPO: acto de Dios; nadie tuvo la culpa; y la fábrica recupera los impuestos
  S("En el juicio", 1, (f, d, F) => {
    const ad = (F - cue("Dios.")) / FPS, nc = F >= cue("Nadie");
    return (
      <Bg top="#3a2a3e" bottom="#1d1428">
        <Scene f={f} dur={d}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1500, height: 420, background: "linear-gradient(180deg,#6a4224,#4a2e18)" }} />
          <Person d={CAST.sara} expr={nc ? "chill" : "smile"} talk={nc ? 0 : talk(F)} blink={blinkAt(f, 6)} style={{ position: "absolute", left: 180, top: 820, width: 720 }} over={<Wig />} />
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><g transform="translate(880 1420)"><Gavel hit={ad > 0 ? clamp01(1 - Math.abs(ad - 0.1) * 6) : 0} /></g></svg>
          <Stamp x={W / 2} y={640} text="ACTO DE DIOS" t={ad} color="#e8414b" rot={-6} size={100} />
        </Scene>
      </Bg>
    );
  }),
  S("Y la fábrica,", 1, (f, d, F) => {
    const im = cue("impuestos");
    return (
      <Bg top="#d8c8a0" bottom="#a8905a">
        <Scene f={f} dur={d}>
          {F >= im && <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>{[...Array(24)].map((_, i) => { const t = (F - im) / FPS; const y = -100 + ((t * (500 + 300 * hash(i, 1)) + hash(i, 2) * 900) % 2100); return <g key={i} transform={`translate(${hash(i, 3) * W} ${y}) rotate(${t * 200 * (hash(i, 4) - 0.5)})`}><ellipse rx={36} ry={36} fill="#ffd23f" stroke="#c89a1a" strokeWidth={6} /><text y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill="#c89a1a" fontFamily="sans-serif">£</text></g>; })}</svg>}
          <Person d={CAST.dani} expr={F >= im ? "grin" : "smile"} blink={blinkAt(f, 7)} arm={F >= im ? "hold" : null} style={{ position: "absolute", left: 140, top: 780, width: 800 }} over={<TopHat />}
            hold={<g transform="translate(20 30)"><path d="M-70 -30 Q-80 90 0 100 Q80 90 70 -30 Q40 -60 0 -50 Q-40 -60 -70 -30 Z" fill="#c8a060" /><text y={50} textAnchor="middle" fontSize={70} fontWeight={900} fill="#6a4a20" fontFamily="sans-serif">£</text></g>} />
          <BigNumber x={W / 2} y={620} text="IMPUESTOS DEVUELTOS" size={62} color="#fff" t={(F - im) / FPS - 0.3} />
        </Scene>
      </Bg>
    );
  }),
  // 8 · REMATE en bucle: compártelo… y cuéntale que → (vuelve a «En 1814…»)
  S("Compártelo", 1, (f, d, F) => (
    <Bg top="#e8c070" bottom="#c88a3a">
      <Scene f={f} dur={d}>
        <Person d={CAST.dani} expr="grin" blink={blinkAt(f, 8)} arm="hold" look={-0.3} style={{ position: "absolute", left: 300, top: 860, width: 760 }}
          hold={<g transform="translate(20 20)"><rect x={-60} y={-160} width={120} height={180} rx={14} fill="#d89a3a" opacity={0.95} /><rect x={-60} y={-180} width={120} height={40} rx={18} fill={FOAM} /><path d="M60 -120 Q110 -110 100 -60 Q90 -20 60 -30" stroke="#d89a3a" strokeWidth={16} fill="none" /></g>} />
        <Person d={CAST.lu} expr="smile" talk={talk(F)} blink={blinkAt(f, 9)} look={0.6} arm="point" style={{ position: "absolute", left: -150, top: 1120, width: 600 }} />
        <BigNumber x={900} y={600} text="➤" size={170} color="#fff" t={f / FPS - 0.3} />
      </Scene>
    </Bg>
  )),
];

export const Cerveza: React.FC = () => <C2DShort scenes={SCENES} words={words} keys={KEYS} total={TOTAL} audio="cerveza/mezcla.wav" />;
void H;
