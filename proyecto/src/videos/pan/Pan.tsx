// «¿Por qué se pone duro el pan?» · curiosidades 2D (plantilla c2d). Escenas ancladas a palabras de la voz.
import React from "react";
import WORDS from "./palabras.json";
import { FPS, W, H, Word, makeCue, Bg, Scene, Person, CAST, blinkAt, Card, Stamp, BigNumber, smooth, easeOut, lerp, wob, clamp01, SceneDef, talker, C2DShort } from "../c2d/kit";

const words = WORDS as Word[];
const cue = makeCue(words);
const talk = talker(words);
export const TOTAL = Math.ceil((words[words.length - 1].end + 1.2) * FPS);
const KEYS = ["seca.", "cristalizando.", "almidón", "esponja", "cristales.", "duro.", "retrogradación.", "truco:", "tierno.", "horno…", "enseguida,", "nevera", "peor", "rápido", "congelador.", "pausa.", "tira"];
const S = (text: string, n: number, render: SceneDef["render"]): SceneDef => ({ at: cue(text, n), render });
const LU = CAST.lu;
const CRUST = "#d98a3a", CRUST_D = "#b56a24", CRUMB = "#fbe3b0", WATER = "#3fa9f5";
const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------------- dibujos ----------------
/** barra de pan en coordenadas absolutas del lienzo */
const Baguette: React.FC<{ x: number; y: number; s?: number; rot?: number; steam?: number; f?: number }> = ({ x, y, s = 1, rot = 0, steam = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-330 0 Q-340 -70 -250 -80 L250 -80 Q340 -70 330 0 Q340 70 250 80 L-250 80 Q-340 70 -330 0 Z" fill={CRUST} />
    <path d="M-300 -10 Q-300 -55 -240 -60 L240 -60 Q300 -55 300 -10" fill="none" stroke="#f0b060" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
    {[-200, -80, 40, 160].map((cx, i) => <path key={i} d={`M${cx - 50} 30 Q${cx} -60 ${cx + 60} -40`} stroke={CRUST_D} strokeWidth={18} fill="none" strokeLinecap="round" />)}
    {steam > 0 && [-150, 0, 150].map((cx, i) => <path key={i} d={`M${cx} -100 q30 -50 0 -100 q-30 -50 0 -100`} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={steam * (0.5 + 0.5 * Math.sin(f * 0.15 + i))} transform={`translate(0 ${-((f * 2 + i * 30) % 60)})`} />)}
  </g>
);
/** gránulo de almidón con carita; sw = hinchado 0..1; sq = cuadrado (cristal) 0..1 */
const Granule: React.FC<{ x: number; y: number; r: number; sw: number; sq?: number; f: number; i: number }> = ({ x, y, r, sw, sq = 0, f, i }) => {
  const R = r * (0.75 + 0.45 * sw), rx = lerp(R, R * 0.9, sq), corner = lerp(R, R * 0.18, sq);
  const jig = (1 - sq) * wob(f, 0.8 + hash(i, 1), 6, i);
  return (
    <g transform={`translate(${x} ${y + jig})`}>
      <rect x={-rx} y={-rx} width={rx * 2} height={rx * 2} rx={corner} fill={sq > 0.5 ? "#f4f0e2" : "#fff7e2"} stroke={sq > 0.5 ? "#c8d8e8" : "#e8c98a"} strokeWidth={6} />
      <circle cx={-R * 0.3} cy={-R * 0.1} r={R * 0.1} fill="#3a2a20" /><circle cx={R * 0.3} cy={-R * 0.1} r={R * 0.1} fill="#3a2a20" />
      {sq > 0.5 ? <path d={`M${-R * 0.25} ${R * 0.32} L${R * 0.25} ${R * 0.32}`} stroke="#3a2a20" strokeWidth={R * 0.08} strokeLinecap="round" />
        : <path d={`M${-R * 0.25} ${R * 0.25} Q0 ${R * 0.5} ${R * 0.25} ${R * 0.25}`} stroke="#3a2a20" strokeWidth={R * 0.08} fill="none" strokeLinecap="round" />}
      {sw > 0.2 && sq < 0.5 && <circle cx={-R * 0.55} cy={R * 0.2} r={R * 0.14} fill="#ff9a8a" opacity={0.5} />}
    </g>
  );
};
const Drop: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -34 Q26 0 22 14 Q18 34 0 34 Q-18 34 -22 14 Q-26 0 0 -34 Z" fill={WATER} opacity={o} />
);
/** gránulos en rejilla 4x4 que pasan de sueltos e hinchados a cristal ordenado */
const Starch: React.FC<{ f: number; sw: number; order: number; out: number; cx?: number; cy?: number }> = ({ f, sw, order, out, cx = 540, cy = 1100 }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    {[...Array(16)].map((_, i) => {
      const gx = cx + ((i % 4) - 1.5) * 190, gy = cy + (Math.floor(i / 4) - 1.5) * 190;
      const lx = cx + (hash(i, 2) - 0.5) * 760, ly = cy + (hash(i, 3) - 0.5) * 760;
      return <Granule key={i} x={lerp(lx, gx, order)} y={lerp(ly, gy, order)} r={70} sw={sw} sq={order} f={f} i={i} />;
    })}
    {out > 0 && [...Array(10)].map((_, i) => { const a = hash(i, 4) * Math.PI * 2, d = 380 + 500 * easeOut(out); return <Drop key={i} x={cx + d * Math.cos(a)} y={cy + d * Math.sin(a)} s={1.1} o={1 - clamp01(out - 0.6) * 2} />; })}
  </svg>
);
const Oven: React.FC<{ x: number; y: number; glow: number; children?: React.ReactNode }> = ({ x, y, glow, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-420} y={-360} width={840} height={720} rx={50} fill="#5a6070" />
    <rect x={-360} y={-250} width={720} height={520} rx={40} fill="#2a2430" />
    <rect x={-330} y={-220} width={660} height={460} rx={30} fill={`rgb(${lerp(60, 255, glow)},${lerp(50, 150, glow)},${lerp(60, 60, glow)})`} opacity={0.6} />
    {children}
    {[-250, -80, 90, 260].map((cx, i) => <circle key={i} cx={cx} cy={-305} r={26} fill="#8a90a0" />)}
    <rect x={-300} y={290} width={600} height={30} rx={15} fill="#8a90a0" />
  </g>
);
const Fridge: React.FC<{ x: number; y: number; freezer?: boolean; open: number; children?: React.ReactNode }> = ({ x, y, freezer, open, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={-560} width={600} height={1120} rx={50} fill={freezer ? "#cfe6fb" : "#eef2f6"} />
    <rect x={-270} y={-530} width={540} height={1060} rx={36} fill={freezer ? "#9ccbea" : "#d8e6f2"} />
    {children}
    <rect x={-270} y={-530} width={540 * (1 - open)} height={1060} rx={36} fill={freezer ? "#bcdcf4" : "#f6f8fa"} />
    <rect x={-240 + 540 * (1 - open) - 60} y={-200} width={22} height={260} rx={11} fill="#9aa4b4" opacity={1 - open} />
  </g>
);

// ---------------- escenas ----------------
const SCENES: SceneDef[] = [
  // 1 · gancho: el pan duro golpea la mesa
  S("Tu pan", 1, (f, d, F) => {
    const knock = [8, 20].map((k) => clamp01(1 - Math.abs(f - k) / 4));
    const cr = (F - cue("cristalizando.")) / FPS;
    return (
      <Bg top="#ffe1b8" bottom="#f0a868">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={1320} width={W} height={600} fill="#a8683a" /><rect x={0} y={1320} width={W} height={24} fill="#c48450" />
            <Baguette x={560} y={1210 + 60 * Math.max(...knock)} rot={-28 + 20 * Math.max(...knock)} s={1.2} />
            {knock.map((k, i) => k > 0.4 && <g key={i}>{[...Array(6)].map((_, j) => <path key={j} d={`M${300 + j * 30 - 60} 1330 l${-40 + j * 16} -50`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}</g>)}
          </svg>
          {f < 30 && <BigNumber x={300} y={1100} text="¡TOC!" size={110} color="#fff" t={(f - 8) / FPS} />}
          <Person d={LU} expr={cr > 0 ? "wow" : "worried"} look={-0.5} lookY={0.4} blink={blinkAt(f, 1)} style={{ position: "absolute", left: 560, top: 560, width: 560 }} />
          <Stamp x={330} y={760} text="CRISTALES" t={cr} color="#2f7fc0" rot={-8} size={92} />
        </Scene>
      </Bg>
    );
  }),
  // 2 · en el horno el almidón bebe agua y se hincha
  S("Al hornearlo,", 1, (f, d, F) => {
    const sw = smooth((F - cue("hincha,")) / 20), drops = smooth((F - cue("absorbe")) / 25);
    return (
      <Bg top="#ffd9a0" bottom="#f08a5a">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><Oven x={540} y={1080} glow={0.8 + 0.2 * Math.sin(f * 0.2)} /></svg>
          <div style={{ position: "absolute", inset: 0, transform: "scale(0.62)", transformOrigin: "540px 1100px" }}>
            <Starch f={F} sw={sw} order={0} out={0} />
            <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>{drops < 1 && [...Array(10)].map((_, i) => { const a = hash(i, 5) * Math.PI * 2, r = lerp(620, 100, drops); return <Drop key={i} x={540 + r * Math.cos(a)} y={1100 + r * Math.sin(a)} s={1.2} o={1 - drops} />; })}</svg>
          </div>
          {F >= cue("esponja") && <Card x={W / 2} y={600} w={560} h={120} rot={-2}><div style={{ fontSize: 66, textAlign: "center", lineHeight: "120px" }}>ALMIDÓN</div></Card>}
        </Scene>
      </Bg>
    );
  }),
  // 3 · al enfriarse se ordena en cristales y echa el agua
  S("Pero al enfriarse,", 1, (f, d, F) => {
    const order = smooth((F - cue("ordenarse")) / 30), out = (F - cue("expulsan")) / 24;
    return (
      <Bg top="#d6ecfb" bottom="#8ec2ea">
        <Scene f={f} dur={d}>
          <div style={{ position: "absolute", inset: 0, transform: "scale(0.85)", transformOrigin: "540px 1100px" }}>
            <Starch f={F} sw={1 - 0.6 * order} order={order} out={out} />
          </div>
          {F >= cue("cristales.") && <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>{[0, 1, 2].map((i) => { const t = ((F - cue("cristales.")) / 20 + i * 0.33) % 1; return <path key={i} d={`M${300 + i * 240} ${800 + i * 200} l0 -40 l12 28 l28 12 l-28 12 l-12 28 l-12 -28 l-28 -12 l28 -12 Z`} fill="#fff" opacity={Math.sin(Math.PI * t)} />; })}</svg>}
          <Stamp x={W / 2} y={1660} text="DURO" t={(F - cue("duro.")) / FPS} color="#5a4a7a" rot={4} size={110} />
        </Scene>
      </Bg>
    );
  }),
  // 4 · se llama retrogradación; y casi no pierde agua
  S("Se llama", 1, (f, d, F) => {
    const ag = cue("Y pasa"), lvl = smooth((F - ag) / 20);
    const Gauge: React.FC<{ x: number; label: string; v: number; hard?: boolean }> = ({ x, label, v, hard }) => (
      <div style={{ position: "absolute", left: x - 150, top: 1000, width: 300, textAlign: "center" }}>
        <svg viewBox="-150 -50 300 600" style={{ width: 300, height: 600 }}>
          <Baguette x={0} y={30} s={0.4} rot={hard ? -10 : 0} />
          <rect x={-60} y={130} width={120} height={360} rx={30} fill="#fff" stroke="#2a2340" strokeWidth={8} />
          <rect x={-52} y={138 + 344 * (1 - v)} width={104} height={344 * v} rx={24} fill={WATER} />
        </svg>
        <div style={{ fontSize: 52, fontFamily: "SubsInter", fontWeight: 900, color: "#2a2340" }}>{label}</div>
      </div>
    );
    return (
      <Bg top="#f3ecff" bottom="#cdbdf2">
        <Scene f={f} dur={d}>
          <Card x={W / 2} y={640} w={940} h={170} rot={-2} s={easeOut(f / 8)}><div style={{ fontSize: 92, textAlign: "center", lineHeight: "170px" }}>RETROGRADACIÓN</div></Card>
          {F >= ag && <><Gauge x={300} label="TIERNO" v={0.8 * lvl} /><Gauge x={780} label="DURO" v={0.76 * lvl} hard /></>}
          {F >= cue("casi no") && <BigNumber x={W / 2} y={900} text="CASI IGUAL" size={90} color="#1f6fb5" t={(F - cue("casi no")) / FPS} />}
        </Scene>
      </Bg>
    );
  }),
  // 5 · el truco: calor → se deshacen los cristales; agua por fuera + horno = recién hecho
  S("Por eso hay", 1, (f, d, F) => {
    const cal = cue("calientas,"), agua = cue("Un poco"), hor = cue("unos minutos"), rec = cue("recién");
    if (F < agua) {
      const melt = smooth((F - cal) / 30);
      return (
        <Bg top="#ffe1b8" bottom="#f59a6b">
          <Scene f={f} dur={d}>
            <div style={{ position: "absolute", inset: 0, transform: "scale(0.8)", transformOrigin: "540px 1100px" }}><Starch f={F} sw={melt} order={1 - melt} out={0} /></div>
            <BigNumber x={W / 2} y={600} text="TRUCO" size={140} t={f / FPS - 0.1} />
            <Stamp x={W / 2} y={1660} text="TIERNO" t={(F - cue("tierno.")) / FPS} color="#1f8a5a" rot={-4} size={110} />
          </Scene>
        </Bg>
      );
    }
    const inOven = F >= hor, done = F >= rec;
    return (
      <Bg top="#ffd9a0" bottom="#f08a5a">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            {inOven ? <Oven x={540} y={1120} glow={0.6 + 0.4 * Math.sin(F * 0.2)}><Baguette x={0} y={30 - (done ? 0 : 0)} s={0.85} steam={done ? 1 : 0} f={F} /></Oven> : (
              <g>
                <Baguette x={540} y={1250} s={1.1} rot={-6} />
                {[...Array(12)].map((_, i) => { const t = ((F - agua) / 14 + hash(i, 1)) % 1; return <Drop key={i} x={360 + hash(i, 2) * 360} y={900 + t * 300} s={0.8} o={1 - t} />; })}
                <g transform="translate(860 800) rotate(-25)"><rect x={-60} y={-40} width={120} height={200} rx={20} fill="#3fa9f5" /><rect x={-30} y={-100} width={60} height={70} fill="#2a2340" /><rect x={-90} y={-110} width={90} height={30} rx={10} fill="#2a2340" /></g>
              </g>
            )}
          </svg>
          {done && <Stamp x={W / 2} y={620} text="RECIÉN HECHO" t={(F - rec) / FPS} color="#1f8a5a" rot={-5} size={90} />}
        </Scene>
      </Bg>
    );
  }),
  // 6 · cómetelo enseguida
  S("Eso sí,", 1, (f, d, F) => {
    const en = (F - cue("endurecer.")) / FPS;
    return (
      <Bg top="#bfe9dc" bottom="#58b9a0">
        <Scene f={f} dur={d}>
          <Person d={LU} expr={en > 0 ? "worried" : "grin"} talk={en > 0 ? 0 : talk(F)} blink={blinkAt(f, 2)} arm="hold" style={{ position: "absolute", left: 60, top: 720, width: 960 }}
            hold={<g transform="translate(30 40) rotate(-60) scale(0.38)"><Baguette x={0} y={0} /></g>} />
          <BigNumber x={820} y={600} text="¡YA!" size={150} t={(F - cue("enseguida,")) / FPS} />
        </Scene>
      </Bg>
    );
  }),
  // 7 · la nevera, el peor sitio
  S("Y ojo:", 1, (f, d, F) => {
    const pe = (F - cue("peor")) / FPS, fr = F >= cue("Con ese frío,");
    return (
      <Bg top="#e8f0f8" bottom="#b8c8dc">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <Fridge x={fr ? 330 : 540} y={1140} open={smooth(f / 12)}>
              <rect x={-250} y={-40} width={500} height={14} fill="#fff" /><rect x={-250} y={260} width={500} height={14} fill="#fff" />
              <Baguette x={0} y={-90} s={0.6} />
              {fr && [...Array(9)].map((_, i) => { const t = clamp01(((F - cue("Con ese frío,")) / 6 - i) / 3); return <rect key={i} x={-150 + (i % 3) * 110} y={60 + Math.floor(i / 3) * 70} width={80 * t} height={50 * t} rx={8} fill="#f4f0e2" stroke="#9ccbea" strokeWidth={5} />; })}
            </Fridge>
            {fr && <g>
              <rect x={640} y={1300} width={440} height={30} fill="#a8683a" />
              <Baguette x={860} y={1240} s={0.55} />
              {[0, 1].map((i) => { const t = clamp01(((F - cue("Con ese frío,")) / 30 - i) / 3); return <rect key={i} x={790 + i * 100} y={1380} width={80 * t} height={50 * t} rx={8} fill="#f4f0e2" stroke="#9ccbea" strokeWidth={5} />; })}
            </g>}
          </svg>
          {fr && <BigNumber x={330} y={640} text="RÁPIDO" size={84} color="#e8414b" t={(F - cue("rápido")) / FPS} />}
          {fr && <BigNumber x={860} y={1050} text="LENTO" size={84} color="#1f8a5a" t={(F - cue("encimera.")) / FPS} />}
          <Stamp x={W / 2} y={fr ? 1750 : 620} text="PEOR SITIO" t={pe} color="#e8414b" rot={-6} size={96} />
        </Scene>
      </Bg>
    );
  }),
  // 8 · al congelador: en pausa
  S("¿Lo quieres", 1, (f, d, F) => {
    const co = cue("congelador."), pa = (F - cue("pausa.")) / FPS;
    return (
      <Bg top="#dff1ff" bottom="#7cc4ef">
        <Scene f={f} dur={d}>
          {F < co ? (
            <>
              <Person d={LU} expr="smile" talk={talk(F)} blink={blinkAt(f, 3)} look={0.3} style={{ position: "absolute", left: 140, top: 820, width: 800 }} />
              <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><Baguette x={540} y={620} s={0.8} /></svg>
            </>
          ) : (
            <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
              <Fridge x={540} y={1160} freezer open={smooth((F - co) / 12)}>
                <Baguette x={0} y={-60} s={0.7} />
                {[...Array(14)].map((_, i) => <path key={i} d={`M${-230 + hash(i, 1) * 460} ${-480 + hash(i, 2) * 940} l0 -16 l5 11 l11 5 l-11 5 l-5 11 l-5 -11 l-11 -5 l11 -5 Z`} fill="#fff" opacity={0.8} />)}
              </Fridge>
              {pa > 0 && <g transform={`translate(540 1160) scale(${easeOut(pa / 0.25)})`}><circle r={170} fill="#2a2340" opacity={0.85} /><rect x={-70} y={-80} width={45} height={160} rx={12} fill="#fff" /><rect x={25} y={-80} width={45} height={160} rx={12} fill="#fff" /></g>}
            </svg>
          )}
        </Scene>
      </Bg>
    );
  }),
  // 9 · compártelo con quien tira el pan
  S("Compártelo", 1, (f, d, F) => {
    const ti = cue("tira"), grab = smooth((F - ti - 10) / 12);
    return (
      <Bg top="#c9b8f0" bottom="#8a74d8">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <g transform="translate(820 1600)"><path d="M-150 -180 L150 -180 L120 200 L-120 200 Z" fill="#5a6070" /><rect x={-170} y={-210} width={340} height={40} rx={14} fill="#3e4452" />{[-70, 0, 70].map((x) => <rect key={x} x={x - 8} y={-130} width={16} height={290} rx={8} fill="#4a5060" />)}</g>
          </svg>
          <Person d={CAST.dani} expr="worried" look={0.6} lookY={0.3} blink={blinkAt(f, 4)} style={{ position: "absolute", left: 300, top: 880, width: 560 }} />
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><Baguette x={lerp(760, 250, grab)} y={lerp(1250, 1560, grab)} s={0.7} rot={lerp(-40, -70, grab)} /></svg>
          <Person d={LU} expr={grab > 0.5 ? "grin" : "wow"} look={0.6} blink={blinkAt(f, 5)} arm={grab > 0.5 ? "hold" : "point"} style={{ position: "absolute", left: -160, top: 1180, width: 620 }} />
          <BigNumber x={880} y={620} text="➤" size={170} color="#fff" t={f / FPS - 0.4} />
          <Stamp x={W / 2 - 60} y={640} text="¡NO!" t={(F - ti) / FPS} color="#e8414b" rot={-8} size={110} />
        </Scene>
      </Bg>
    );
  }),
];

export const Pan: React.FC = () => <C2DShort scenes={SCENES} words={words} keys={KEYS} total={TOTAL} audio="pan/mezcla.wav" />;
void H;
