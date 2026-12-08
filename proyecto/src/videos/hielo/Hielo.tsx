// «¿Por qué flota el hielo?» · short de curiosidades en 2D (plantilla c2d). Cada escena empieza en una palabra
// del guion (cue): con la voz nueva solo hay que volver a sacar palabras.json.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import WORDS from "./palabras.json";
import { FPS, W, H, Word, makeCue, useFont, Subs, Bg, Scene, Person, CAST, blinkAt, Card, Stamp, BigNumber, smooth, easeOut, back, lerp, wob, clamp01 } from "../c2d/kit";

const words = WORDS as Word[];
const cue = makeCue(words);
export const TOTAL = Math.ceil((words[words.length - 1].end + 1.2) * FPS);
const KEYS = ["rarísimo", "encoge", "hunde", "no", "hexágonos", "huecos", "nueve", "punta", "tuberías", "lago", "cuatro", "tapa", "tranquilos", "fondo", "gracias", "café"];

// ---------------- dibujos ----------------
const ICE = "#dff4ff", ICE_D = "#a9d8f2", WATER = "#5bb8e8", WATER_D = "#2f7fc0";
/** vaso de agua con un cubito que flota (centro x, base y, escala) */
const Glass: React.FC<{ f: number; x: number; y: number; s?: number; sink?: number; tint?: string }> = ({ f, x, y, s = 1, sink = 0, tint = WATER }) => {
  const bob = wob(f, 0.6, 6), rot = wob(f, 0.4, 5);
  const iceY = lerp(-250, -60, sink);
  return (
    <svg viewBox="-260 -560 520 600" style={{ position: "absolute", left: x - 260 * s, top: y - 560 * s, width: 520 * s, height: 600 * s, overflow: "visible" }}>
      <ellipse cx={0} cy={20} rx={230} ry={26} fill="rgba(30,20,60,0.18)" />
      <path d="M-180 -500 L-150 0 L150 0 L180 -500 Z" fill="rgba(255,255,255,0.35)" />
      <path d="M-170 -330 L-151 -10 L151 -10 L170 -330 Z" fill={tint} opacity={0.85} />
      <path d="M-170 -330 Q0 -300 170 -330" stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} />
      <g transform={`translate(${-10} ${iceY + bob}) rotate(${rot})`}>
        <rect x={-75} y={-75} width={150} height={150} rx={26} fill={ICE} />
        <rect x={-75} y={-75} width={150} height={150} rx={26} fill="none" stroke={ICE_D} strokeWidth={8} />
        <path d="M-48 -45 L-10 -45" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
        <path d="M-48 -18 L-35 -18" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      </g>
      <path d="M-180 -500 L-150 0 L150 0 L180 -500" stroke="#fff" strokeWidth={10} fill="none" opacity={0.9} />
      <rect x={-140} y={-480} width={22} height={420} rx={11} fill="#fff" opacity={0.45} />
    </svg>
  );
};
/** olla con líquido y un bloque del mismo material que se hunde */
const Pot: React.FC<{ t: number; liquid: string; block: string; glow?: boolean; label: string }> = ({ t, liquid, block, glow, label }) => {
  const by = lerp(-150, 60, smooth(t / 1.4));
  return (
    <svg viewBox="-400 -500 800 900" style={{ position: "absolute", left: W / 2 - 400, top: 650, width: 800, height: 900, overflow: "visible" }}>
      {glow && <ellipse cx={0} cy={-60} rx={360} ry={200} fill="#ffb347" opacity={0.25} />}
      <path d="M-300 -120 L-260 300 Q0 360 260 300 L300 -120 Z" fill={glow ? "#5a4a5a" : "#7c8aa6"} />
      <clipPath id={`pot${label}`}><path d="M-290 -90 L-255 290 Q0 345 255 290 L290 -90 Z" /></clipPath>
      <g clipPath={`url(#pot${label})`}>
        <rect x={-300} y={-60} width={600} height={420} fill={liquid} />
        <rect x={-300} y={-60} width={600} height={24} fill="#fff" opacity={0.25} />
        <g transform={`translate(0 ${by}) rotate(${8 * Math.sin(t * 2)})`}>
          <rect x={-90} y={-60} width={180} height={120} rx={18} fill={block} />
          <rect x={-70} y={-48} width={70} height={14} rx={7} fill="#fff" opacity={0.4} />
        </g>
        {glow && [...Array(6)].map((_, i) => <circle key={i} cx={-200 + i * 80} cy={-40 - ((t * 60 + i * 37) % 60)} r={10} fill="#ffe08a" opacity={0.7} />)}
      </g>
      <rect x={-330} y={-140} width={660} height={44} rx={22} fill={glow ? "#3e3240" : "#5a6884"} />
      <path d="M0 -330 L0 -200" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={by > -40 ? 1 : 0} />
      <path d="M-40 -250 L0 -195 L40 -250" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={by > -40 ? 1 : 0} />
    </svg>
  );
};
/** molécula de agua con carita */
const Mol: React.FC<{ x: number; y: number; r?: number; a?: number; face?: boolean }> = ({ x, y, r = 34, a = 0, face = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <circle cx={-r * 0.95} cy={-r * 0.85} r={r * 0.58} fill="#f4f6fb" />
    <circle cx={r * 0.95} cy={-r * 0.85} r={r * 0.58} fill="#f4f6fb" />
    <circle cx={0} cy={0} r={r} fill="#e8505b" />
    <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.25} fill="#ff8a92" />
    {face && <g fill="#3a1520"><circle cx={-r * 0.3} cy={r * 0.05} r={r * 0.11} /><circle cx={r * 0.3} cy={r * 0.05} r={r * 0.11} /><path d={`M${-r * 0.22} ${r * 0.35} Q0 ${r * 0.55} ${r * 0.22} ${r * 0.35}`} stroke="#3a1520" strokeWidth={r * 0.08} fill="none" /></g>}
  </g>
);
const Fish: React.FC<{ x: number; y: number; s?: number; col: string; scarf?: string; flip?: boolean; f: number; frozen?: boolean }> = ({ x, y, s = 1, col, scarf, flip, f, frozen }) => {
  const sw = frozen ? 0 : wob(f, 1.2, 10);
  return (
    <g transform={`translate(${x} ${y + (frozen ? 0 : wob(f, 0.5, 8, x))}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-60 0 L-110 ${-40 + sw} L-110 ${40 + sw} Z`} fill={col} />
      <ellipse cx={0} cy={0} rx={80} ry={50} fill={col} />
      <ellipse cx={10} cy={16} rx={56} ry={24} fill="#fff" opacity={0.2} />
      <circle cx={38} cy={-10} r={15} fill="#fff" /><circle cx={42} cy={-10} r={8} fill="#1d1418" />
      {frozen ? <path d="M48 22 Q60 14 72 22" stroke="#1d1418" strokeWidth={5} fill="none" /> : <path d="M50 16 Q62 26 74 16" stroke="#1d1418" strokeWidth={5} fill="none" />}
      {scarf && <path d="M-6 -44 Q8 0 -6 46 L-26 44 Q-12 0 -26 -42 Z" fill={scarf} />}
      {scarf && <path d="M-14 40 L-30 80 L-14 78 Z" fill={scarf} />}
    </g>
  );
};
const Snow: React.FC<{ f: number; n?: number; seed?: number }> = ({ f, n = 40, seed = 1 }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    {[...Array(n)].map((_, i) => { const h = (k: number) => (Math.sin(i * 91.7 + seed * 13 + k * 7.3) + 1) / 2; const y = ((h(1) * H + f * (2 + 3 * h(2))) % (H + 40)) - 20; const x = h(3) * W + wob(f, 0.3, 30, i); return <circle key={i} cx={x} cy={y} r={5 + 7 * h(4)} fill="#fff" opacity={0.85} />; })}
  </svg>
);

// ---------------- escenas ----------------
type SceneDef = { at: number; render: (f: number, dur: number, F: number) => React.ReactNode };
const S = (text: string, n: number, render: SceneDef["render"]): SceneDef => ({ at: cue(text, n), render });
const talkAt = (F: number) => { const t = F / FPS; const w = words.find((x) => t >= x.start && t <= x.end); return w ? 0.5 + 0.5 * Math.abs(Math.sin(t * 22)) : 0; };

const SCENES: SceneDef[] = [
  // 1 · gancho: tu vaso con hielo; la presentadora se asoma alucinada en «rarísimo»
  S("Mira", 1, (f, d, F) => (
    <Bg top="#ffd9a0" bottom="#f59a6b">
      <Scene f={f} dur={d} zoom={[1.08, 1.0]}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1420, height: 500, background: "#c9784a" }} />
        <Glass f={f} x={W / 2} y={1470} s={1.25} />
        {F >= cue("rarísimo") - 4 && <Person d={CAST.lu} expr="wow" look={0.6} blink={blinkAt(f, 1)} style={{ position: "absolute", left: -140, top: 1020 + 360 * (1 - back((F - cue("rarísimo") + 4) / 8)), width: 720 }} />}
      </Scene>
    </Bg>
  )),
  // 2 · casi todo se encoge al congelarse
  S("Casi", 1, (f, d, F) => (
    <Bg top="#bdeee0" bottom="#6cc6b5">
      <Scene f={f} dur={d}>
        <Person d={CAST.lu} expr="smile" talk={talkAt(F)} look={-0.2} blink={blinkAt(f, 2)} arm="point" style={{ position: "absolute", left: 140, top: 700, width: 800 }} />
        <BigNumber x={830} y={640} text="❄" size={170} t={f / FPS} color="#fff" />
      </Scene>
    </Bg>
  )),
  // 3 · la cera sólida se hunde en la cera derretida
  S("La cera", 1, (f, d) => (
    <Bg top="#fff1d6" bottom="#f6c98a">
      <Scene f={f} dur={d}><Pot t={f / FPS} liquid="#fbe3a6" block="#f4cf78" label="cera" /><Card x={W / 2} y={1660} w={520} h={130} rot={-2}><div style={{ fontSize: 70, textAlign: "center", lineHeight: "130px" }}>CERA</div></Card></Scene>
    </Bg>
  )),
  // 4 · el metal sólido en el metal fundido
  S("El metal", 1, (f, d) => (
    <Bg top="#3a2a4a" bottom="#1d1630">
      <Scene f={f} dur={d}><Pot t={f / FPS} liquid="#ff8a2a" block="#9aa3b5" glow label="metal" /><Card x={W / 2} y={1660} w={520} h={130} rot={2} color="#ffe3c4"><div style={{ fontSize: 70, textAlign: "center", lineHeight: "130px" }}>METAL</div></Card></Scene>
    </Bg>
  )),
  // 5 · el agua, no
  S("El agua, no.", 1, (f, d) => (
    <Bg top="#cfeeff" bottom="#7cc4ef">
      <Scene f={f} dur={d} zoom={[1.0, 1.08]}>
        <Glass f={f} x={W / 2} y={1500} s={1.3} />
        <Stamp x={W / 2} y={700} text="AL REVÉS" t={f / FPS - 0.25} color="#1f8a5a" rot={-8} />
      </Scene>
    </Bg>
  )),
  // 6 · hexágonos llenos de huecos
  S("Al congelarse,", 2, (f, d, F) => {
    const order = smooth((F - cue("hexágonos")) / 18), zoomIn = smooth((F - cue("huecos")) / 20);
    const a = 120, pts: [number, number][] = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const x = i * Math.sqrt(3) * a + (j % 2 ? Math.sqrt(3) * a / 2 : 0), y = j * 1.5 * a;
      pts.push([x, y - a / 2], [x, y + a / 2]);
    }
    const near = pts.filter(([x, y]) => Math.abs(x) < 620 && Math.abs(y) < 760);
    return (
      <Bg top="#16264a" bottom="#0e1630">
        <AbsoluteFill style={{ transform: `scale(${1 + 1.6 * zoomIn})`, transformOrigin: `${W / 2 + Math.sqrt(3) * a / 2}px ${1040}px` }}>
          <svg viewBox={`${-W / 2} ${-H / 2 + 80} ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            {order > 0.05 && near.map(([x, y], i) => near.slice(i + 1).filter(([u, v]) => Math.abs(Math.hypot(u - x, v - y) - a) < 2).map(([u, v], k) => <line key={`${i}_${k}`} x1={x} y1={y} x2={u} y2={v} stroke="#7cc4ef" strokeWidth={8} strokeDasharray="14 12" opacity={0.6 * order} />))}
            {near.map(([x, y], i) => {
              const h = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
              const rx = (h(1) - 0.5) * 900 + wob(F, 1.3 + h(2), 50, i), ry = (h(3) - 0.5) * 1300 + wob(F, 1.1 + h(4), 50, i * 2);
              return <Mol key={i} x={lerp(rx, x, order)} y={lerp(ry, y, order)} r={30} a={lerp(h(5) * 360 + F * 3 * (h(6) - 0.5), (i % 2) * 180, order)} />;
            })}
          </svg>
        </AbsoluteFill>
      </Bg>
    );
  }),
  // 7 · ocupa un 9 % más
  S("Por eso el hielo", 1, (f, d) => {
    const t = f / FPS, g = smooth((t - 0.4) / 0.8);
    return (
      <Bg top="#e8f6ff" bottom="#b8e0f8">
        <Scene f={f} dur={d}>
          <Card x={W / 2} y={1080} w={860} h={900}>
            <div style={{ position: "absolute", left: 120, bottom: 140, width: 240, height: 500, background: WATER, borderRadius: 18 }} />
            <div style={{ position: "absolute", right: 120, bottom: 140, width: 240, height: 500 * (1 + 0.09 * g), background: ICE, border: `8px solid ${ICE_D}`, borderRadius: 18 }} />
            <div style={{ position: "absolute", left: 120, bottom: 60, width: 240, textAlign: "center", fontSize: 52 }}>AGUA</div>
            <div style={{ position: "absolute", right: 120, bottom: 60, width: 240, textAlign: "center", fontSize: 52 }}>HIELO</div>
          </Card>
          <BigNumber x={W / 2 + 190} y={560} text="+9 %" t={t - 0.6} size={160} />
        </Scene>
      </Bg>
    );
  }),
  // 8 · del iceberg solo asoma la punta
  S("Por eso de", 1, (f, d) => (
    <Bg top="#bfe6ff" bottom="#bfe6ff">
      <Scene f={f} dur={d} zoom={[1.0, 1.05]}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: `linear-gradient(180deg, ${WATER} 0%, #1d4f8a 100%)` }} />
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(0 ${wob(f, 0.4, 10)})`}>
            <path d="M420 820 L470 640 L560 600 L640 690 L680 820 Z" fill="#f4fbff" />
            <path d="M300 820 L680 820 L840 1060 L800 1420 L600 1640 L360 1560 L220 1240 Z" fill="#cfeaff" opacity={0.92} />
            <path d="M470 640 L520 700 L560 600" fill="#fff" />
          </g>
          <path d="M0 820 Q270 800 540 820 T1080 820" stroke="#fff" strokeWidth={10} fill="none" opacity={0.8} />
        </svg>
        <BigNumber x={540} y={1180} text="≈ 90 %" sub="bajo el agua" t={f / FPS - 0.5} size={130} color="#fff" />
      </Scene>
    </Bg>
  )),
  // 9 · revientan las tuberías en invierno
  S("Y por eso revientan", 1, (f, d, F) => {
    const burst = F >= cue("invierno"), sw = smooth((F - cue("revientan")) / 30);
    return (
      <Bg top="#8fb3d9" bottom="#e8f0f8">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={1000} width={W} height={180} fill="#b8c4d4" />
            <path d={`M0 1010 L380 1010 Q540 ${1010 - 70 * sw} 700 1010 L${W} 1010 L${W} 1170 L700 1170 Q540 ${1170 + 70 * sw} 380 1170 L0 1170 Z`} fill="#c8743a" />
            <path d="M0 1040 L1080 1040" stroke="#f2b27a" strokeWidth={12} opacity={0.8} />
            {burst && [...Array(9)].map((_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.28, L = 220 * easeOut((F - cue("invierno")) / 8); return <path key={i} d={`M540 ${1000 - 50} l${L * Math.cos(a)} ${L * Math.sin(a)}`} stroke={i % 2 ? "#dff4ff" : "#7cc4ef"} strokeWidth={22} strokeLinecap="round" />; })}
            {burst && <path d="M500 960 L530 1000 L510 1040 L550 1080" stroke="#3a4a60" strokeWidth={10} fill="none" />}
          </svg>
          <Snow f={f} n={50} />
          <Stamp x={W / 2} y={1460} text="¡CRAC!" t={burst ? (F - cue("invierno")) / FPS : 0} color="#d6343a" rot={6} />
        </Scene>
      </Bg>
    );
  }),
  // 10 · lo importante pasa en un lago
  S("Pero lo importante", 1, (f, d) => (
    <Bg top="#9cc7ee" bottom="#e9f3fb">
      <Scene f={f} dur={d} zoom={[1.0, 1.1]} origin="50% 70%">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <path d="M-100 1000 L250 560 L520 1000 Z" fill="#7a92b8" /><path d="M250 560 L320 650 L270 640 L220 680 Z" fill="#fff" />
          <path d="M380 1000 L760 480 L1180 1000 Z" fill="#62789e" /><path d="M760 480 L850 600 L780 580 L700 620 Z" fill="#fff" />
          <rect x={0} y={1000} width={W} height={920} fill="#f2f7fc" />
          <ellipse cx={540} cy={1320} rx={520} ry={190} fill="#bfe4fa" />
          <ellipse cx={540} cy={1320} rx={470} ry={160} fill="#d8f0ff" />
          {[90, 200, 900, 1000].map((x, i) => <g key={i}><rect x={x - 10} y={1080 - (i % 2) * 40} width={20} height={70} fill="#6a4a3a" /><path d={`M${x - 60} ${1090 - (i % 2) * 40} L${x} ${930 - (i % 2) * 40} L${x + 60} ${1090 - (i % 2) * 40} Z`} fill="#2f6b4f" /></g>)}
        </svg>
        <Snow f={f} n={60} seed={3} />
      </Scene>
    </Bg>
  )),
  // 11-13 · corte del lago: abajo el agua a 4 °C; arriba se congela y hace de tapa; debajo, peces tan tranquilos
  S("El agua a cuatro", 1, (f, d, F) => {
    const t1 = cue("La más fría"), lid = smooth((F - cue("congela")) / 24), fishOn = F >= cue("Debajo,");
    return (
      <Bg top="#cfe6fb" bottom="#cfe6fb">
        <Scene f={f} dur={d} zoom={fishOn ? [1.0, 1.0] : [1.0, 1.04]}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={700} width={W} height={1220} fill="#2f7fc0" />
            <rect x={0} y={700} width={W} height={420} fill="#5bb8e8" />
            <rect x={0} y={1120} width={W} height={400} fill="#3f9ad6" />
            <rect x={0} y={1520} width={W} height={400} fill="#1f5f9e" />
            <rect x={0} y={700 - 4} width={W} height={130 * lid + 4} fill={ICE} />
            <rect x={0} y={700 + 130 * lid - 10} width={W} height={10} fill={ICE_D} opacity={lid} />
            {F < t1 && [...Array(5)].map((_, i) => { const y = 760 + ((F * 6 + i * 160) % 760); return <g key={i} opacity={0.8}><path d={`M${180 + i * 180} ${y} l0 80`} stroke="#fff" strokeWidth={14} strokeLinecap="round" /><path d={`M${150 + i * 180} ${y + 50} l30 36 l30 -36`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" /></g>; })}
            <path d="M0 1880 Q200 1800 400 1860 T800 1840 T1080 1860 L1080 1920 L0 1920 Z" fill="#6a5a4a" />
            {fishOn && <g><Fish x={330} y={1300} col="#ff9a4a" scarf="#d6343a" f={F} /><Fish x={760} y={1460} col="#ffd23f" scarf="#3f6fb5" flip f={F} /><Fish x={480} y={1640} s={0.8} col="#7ad67a" scarf="#e6a42c" f={F} /></g>}
          </svg>
          <BigNumber x={860} y={1700} text="4 °C" t={(F - cue("cuatro")) / FPS} size={110} color="#fff" />
          {F >= t1 && <BigNumber x={860} y={640} text="0 °C" t={(F - t1) / FPS} size={110} color="#fff" />}
          <Stamp x={330} y={765} text="TAPA" t={(F - cue("tapa")) / FPS} color="#1f6fb5" rot={-4} size={90} />
        </Scene>
      </Bg>
    );
  }),
  // 14 · si el hielo se hundiera: el lago se congela desde el fondo
  S("Si el hielo", 1, (f, d, F) => {
    const g = smooth((f / FPS - 0.3) / 2.2);
    return (
      <Bg top="#f2c8c8" bottom="#f2c8c8">
        <Scene f={f} dur={d}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={700} width={W} height={1220} fill="#3f8ac6" />
            <rect x={0} y={1920 - 1220 * g} width={W} height={1220 * g} fill={ICE} />
            {[...Array(6)].map((_, i) => { const y = lerp(720, 1850 - 1220 * g, smooth(((f + i * 9) % 50) / 50)); return <rect key={i} x={120 + i * 150} y={y} width={90} height={70} rx={14} fill={ICE} stroke={ICE_D} strokeWidth={6} />; })}
            <Fish x={540} y={1500} col="#ff9a4a" f={F} frozen={g > 0.6} />
          </svg>
          <Stamp x={W / 2} y={560} text="SIN VIDA" t={(F - cue("difícil.")) / FPS} color="#d6343a" rot={-6} size={100} />
        </Scene>
      </Bg>
    );
  }),
  // 15 · dale las gracias a tu hielo
  S("Así que", 1, (f, d, F) => (
    <Bg top="#ffd9a0" bottom="#f59a6b">
      <Scene f={f} dur={d}>
        <Person d={CAST.lu} expr={F >= cue("gracias.") ? "wink" : "smile"} talk={F < cue("gracias.") ? talkAt(F) : 0} blink={blinkAt(f, 5)} arm="hold" style={{ position: "absolute", left: 60, top: 640, width: 960 }}
          hold={<g transform="translate(20 110) scale(0.3)"><path d="M-180 -500 L-150 0 L150 0 L180 -500 Z" fill="rgba(255,255,255,0.6)" /><path d="M-170 -330 L-151 -10 L151 -10 L170 -330 Z" fill={WATER} /><rect x={-80} y={-330} width={150} height={150} rx={26} fill={ICE} stroke={ICE_D} strokeWidth={8} transform={`rotate(${wob(F, 0.5, 6)})`} /></g>} />
        {F >= cue("gracias.") && <BigNumber x={820} y={560} text="♥" size={200} color="#ff6b7a" t={(F - cue("gracias.")) / FPS} />}
      </Scene>
    </Bg>
  )),
  // 16 · compártelo con ese amigo del café con hielo
  S("Compártelo", 1, (f, d, F) => (
    <Bg top="#c9b8f0" bottom="#8a74d8">
      <Scene f={f} dur={d}>
        <Person d={CAST.dani} expr="grin" blink={blinkAt(f, 6)} arm="hold" style={{ position: "absolute", left: 220, top: 720, width: 820 }}
          hold={<g transform="translate(20 100) scale(0.34)"><path d="M-110 -320 L-90 40 L90 40 L110 -320 Z" fill="#fff" opacity={0.7} /><path d="M-104 -200 L-92 30 L92 30 L104 -200 Z" fill="#8a5a3a" /><rect x={-60} y={-200} width={70} height={70} rx={14} fill={ICE} /><rect x={10} y={-170} width={60} height={60} rx={12} fill={ICE} /><rect x={20} y={-420} width={16} height={240} rx={8} fill="#ff6b7a" /></g>} />
        <Person d={CAST.lu} expr="smile" blink={blinkAt(f, 7)} look={0.7} arm="point" style={{ position: "absolute", left: -150, top: 980, width: 560 }} />
        <BigNumber x={830} y={560} text="➤" size={170} color="#fff" t={f / FPS - 0.2} />
      </Scene>
    </Bg>
  )),
];
SCENES.sort((a, b) => a.at - b.at);

export const Hielo: React.FC = () => {
  const F = useCurrentFrame();
  useFont();
  const p = getInputProps() as { mute?: boolean };
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (F >= SCENES[k].at - 3) i = k;
  const sc = SCENES[i], start = Math.max(0, sc.at - 3), end = i + 1 < SCENES.length ? SCENES[i + 1].at - 3 : TOTAL;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {sc.render(F - start, end - start, F)}
      <Subs f={F} words={words} keys={KEYS} />
      {!p.mute && <Audio src={staticFile("hielo/mezcla.wav")} />}
    </AbsoluteFill>
  );
};
void H; void clamp01;
