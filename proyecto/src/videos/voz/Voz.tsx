// «¿Por qué tu voz grabada suena rara?» · curiosidades 2D (plantilla c2d). Escenas ancladas a palabras de la voz.
import React from "react";
import WORDS from "./palabras.json";
import { FPS, W, H, Word, makeCue, Bg, Scene, Person, CAST, blinkAt, Card, Stamp, BigNumber, smooth, easeOut, lerp, wob, clamp01, SceneDef, talker, Headphones, C2DShort } from "../c2d/kit";

const words = WORDS as Word[];
const cue = makeCue(words);
const talk = talker(words);
export const TOTAL = Math.ceil((words[words.length - 1].end + 1.2) * FPS);
const KEYS = ["odias", "verdad.", "caminos.", "aire,", "dentro:", "huesos", "graves.", "épica.", "grabadora", "demás.", "rara:", "experimento,", "suya.", "reconoció.", "nota", "sorpresa.", "audios"];
const S = (text: string, n: number, render: SceneDef["render"]): SceneDef => ({ at: cue(text, n), render });

const AIR = "#3fa9f5", BONE = "#ff9a3c", REC = "#e8414b";
const LU = CAST.lu;

// ---------------- dibujos ----------------
/** móvil con una nota de voz que se reproduce (p = progreso 0..1) */
const Phone: React.FC<{ x: number; y: number; s?: number; p: number; label?: string }> = ({ x, y, s = 1, p, label = "0:07" }) => (
  <svg viewBox="-260 -460 520 920" style={{ position: "absolute", left: x - 260 * s, top: y - 460 * s, width: 520 * s, height: 920 * s, overflow: "visible" }}>
    <rect x={-250} y={-450} width={500} height={900} rx={70} fill="#24203a" />
    <rect x={-222} y={-410} width={444} height={820} rx={46} fill="#eef3f7" />
    <rect x={-60} y={-432} width={120} height={22} rx={11} fill="#24203a" />
    <rect x={-190} y={-300} width={300} height={80} rx={30} fill="#fff" /><rect x={-170} y={-275} width={200} height={14} rx={7} fill="#c9d3dc" /><rect x={-170} y={-250} width={140} height={14} rx={7} fill="#c9d3dc" />
    <g transform="translate(-200 -60)">
      <rect x={0} y={0} width={390} height={130} rx={40} fill="#2bb59a" />
      <circle cx={64} cy={65} r={38} fill="#fff" />
      {p > 0 && p < 1 ? <g fill="#2bb59a"><rect x={50} y={47} width={10} height={36} rx={3} /><rect x={68} y={47} width={10} height={36} rx={3} /></g> : <path d="M54 45 L84 65 L54 85 Z" fill="#2bb59a" />}
      {[...Array(18)].map((_, i) => { const h = 16 + 44 * Math.abs(Math.sin(i * 1.7 + 0.4)); return <rect key={i} x={120 + i * 13} y={65 - h / 2} width={8} height={h} rx={4} fill={i / 18 < p ? "#fff" : "rgba(255,255,255,0.45)"} />; })}
      <text x={330} y={118} fontSize={22} fill="#e6fff8" fontFamily="sans-serif">{label}</text>
    </g>
    <rect x={-190} y={140} width={260} height={80} rx={30} fill="#fff" /><rect x={-170} y={165} width={180} height={14} rx={7} fill="#c9d3dc" />
  </svg>
);
/** cabeza de perfil mirando a la derecha; bones = 0..1 deja ver el hueso; muestra los dos caminos del sonido */
const Head: React.FC<{ F: number; air: number; bone: number; bones: number; talking?: boolean }> = ({ F, air, bone, bones, talking }) => {
  const sk = LU.skin, skD = "#e0b392";
  const zig = (t0: number) => {
    const pts: string[] = [];
    for (let k = 0; k <= 40; k++) {
      const t = k / 40, x = lerp(800, 545, t), y = lerp(1135, 1015, t) + 60 * Math.sin(Math.PI * t) * 0.6, a = 14 * Math.sin(k * 1.6 - F * 0.9);
      if (t <= t0) pts.push(`${x + a * 0.4},${y + a}`);
    }
    return pts.join(" ");
  };
  const mouthOpen = talking ? 6 + 10 * Math.abs(Math.sin(F * 0.7)) : 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <path d="M300 1250 C160 1100 180 760 420 690 C620 620 800 720 790 880 L800 950 L870 1030 L800 1060 L815 1110 L795 1130 L812 1160 C800 1230 760 1262 700 1266 L620 1272 L610 1560 L330 1560 Z" fill={sk} />
      <path d="M300 1250 C160 1100 180 760 420 690 C620 620 800 720 790 880 C700 800 560 790 470 860 C380 930 360 1100 330 1240 Z" fill={LU.hair} />
      <path d="M700 1266 C740 1240 790 1200 805 1160 L812 1160 C800 1230 760 1262 700 1266 Z" fill={LU.beard} />
      <path d="M560 1150 C620 1250 700 1250 790 1180 L800 1200 C770 1260 700 1275 620 1272 Z" fill={LU.beard} />
      <g opacity={0.15 + 0.85 * bones}>
        <path d="M330 1120 C250 960 300 760 470 730 C620 700 740 760 745 900 L750 1000 L700 1080 L740 1150 L720 1215 L630 1225" stroke="#fff4dc" strokeWidth={22} fill="none" strokeLinecap="round" opacity={bones} />
      </g>
      <ellipse cx={530} cy={1010} rx={44} ry={70} fill={skD} />
      <path d="M530 970 Q500 1010 530 1050" stroke="#c99a7c" strokeWidth={10} fill="none" />
      <ellipse cx={720} cy={915} rx={14} ry={18} fill="#1d1418" /><circle cx={725} cy={909} r={5} fill="#fff" />
      <rect x={680} y={862} width={70} height={12} rx={6} fill="#c9a24a" />
      <ellipse cx={812} cy={1140} rx={14} ry={mouthOpen} fill="#7a2335" />
      {air > 0 && <path d="M860 1120 C1040 1060 1010 640 760 600 C560 570 400 720 480 960" stroke={AIR} strokeWidth={22} fill="none" strokeLinecap="round"
        strokeDasharray="46 30" strokeDashoffset={-F * 7} pathLength={undefined} opacity={smooth(air)} />}
      {air > 0 && <path d="M450 925 L482 972 L512 920" stroke={AIR} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={smooth(air)} />}
      {bone > 0 && <polyline points={zig(easeOut(bone))} stroke={BONE} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};
/** onda que va de izquierda a derecha; stopAt = x donde rebota (agudos) */
const Wave: React.FC<{ F: number; y: number; amp: number; len: number; col: string; stopAt?: number; after?: number }> = ({ F, y, amp, len, col, stopAt, after = 1 }) => {
  const pts: string[] = [];
  const x1 = stopAt ?? W + 40;
  for (let x = -40; x <= x1; x += 6) {
    const k = stopAt == null && x > W / 2 ? after : 1;
    pts.push(`${x},${y + amp * k * Math.sin((x - F * 9) / len * Math.PI * 2)}`);
  }
  return <polyline points={pts.join(" ")} stroke={col} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};
const Mic: React.FC<{ x: number; y: number; F: number; s?: number }> = ({ x, y, F, s = 1 }) => (
  <svg viewBox="-150 -300 300 620" style={{ position: "absolute", left: x - 150 * s, top: y - 300 * s, width: 300 * s, height: 620 * s, overflow: "visible" }}>
    <rect x={-80} y={-280} width={160} height={260} rx={80} fill="#4a4660" />
    {[...Array(6)].map((_, i) => <rect key={i} x={-70} y={-240 + i * 36} width={140} height={10} rx={5} fill="#6a6684" />)}
    <path d="M-110 -110 Q-110 60 0 60 Q110 60 110 -110" stroke="#2a2340" strokeWidth={20} fill="none" />
    <rect x={-10} y={60} width={20} height={180} fill="#2a2340" /><rect x={-90} y={230} width={180} height={30} rx={15} fill="#2a2340" />
    <circle cx={0} cy={-330} r={26} fill={REC} opacity={Math.sin(F * 0.25) > 0 ? 1 : 0.25} />
    <text x={40} y={-318} fontSize={40} fontWeight={900} fill={REC} fontFamily="sans-serif">REC</text>
  </svg>
);
/** ondas en arcos que salen de (x,y) hacia la derecha */
const Arcs: React.FC<{ F: number; x: number; y: number; col: string; n?: number; reach?: number; dir?: number }> = ({ F, x, y, col, n = 4, reach = 420, dir = 1 }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    {[...Array(n)].map((_, i) => { const t = ((F / 30 + i / n) % 1), r = 40 + t * reach; return <path key={i} d={`M${x + dir * r * Math.cos(0.6)} ${y - r * Math.sin(0.6)} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * r * Math.cos(0.6)} ${y + r * Math.sin(0.6)}`} stroke={col} strokeWidth={16} fill="none" strokeLinecap="round" opacity={1 - t} />; })}
  </svg>
);
const BoneIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg viewBox="-160 -60 320 120" style={{ position: "absolute", left: x - 160 * s, top: y - 60 * s, width: 320 * s, height: 120 * s, overflow: "visible" }}>
    <g fill="#fff4dc"><rect x={-110} y={-22} width={220} height={44} rx={20} /><circle cx={-115} cy={-24} r={30} /><circle cx={-115} cy={24} r={30} /><circle cx={115} cy={-24} r={30} /><circle cx={115} cy={24} r={30} /></g>
    <path d="M-120 -80 L120 80 M120 -80 L-120 80" stroke={REC} strokeWidth={26} strokeLinecap="round" />
  </svg>
);
const ScoreCard: React.FC<{ n: string; t: number; good?: boolean }> = ({ n, t, good }) => t <= 0 ? null : (
  <g transform={`translate(200 ${-80 - 40 * easeOut(t / 0.3)}) scale(${0.6 + 0.4 * easeOut(t / 0.3)})`}>
    <rect x={-8} y={30} width={16} height={120} fill="#8a6a4a" />
    <rect x={-80} y={-70} width={160} height={120} rx={16} fill={good ? "#ffd23f" : "#fff"} stroke="#2a2340" strokeWidth={8} />
    <text x={0} y={20} textAnchor="middle" fontSize={84} fontWeight={900} fill="#2a2340" fontFamily="sans-serif">{n}</text>
  </g>
);
const Q: React.FC<{ t: number }> = ({ t }) => t <= 0 ? null : (
  <text x={200} y={-20} textAnchor="middle" fontSize={140} fontWeight={900} fill="#fff" stroke="#2a2340" strokeWidth={10} paintOrder="stroke" fontFamily="sans-serif" opacity={clamp01(t / 0.2)}>?</text>
);

// ---------------- escenas ----------------
const SCENES: SceneDef[] = [
  // 1 · gancho: tu nota de voz… y te mueres de vergüenza
  S("Esa", 1, (f, d, F) => {
    const v = cue("verdad.");
    return (
      <Bg top="#bfe9dc" bottom="#58b9a0">
        <Scene f={f} dur={d} zoom={[1.06, 1.0]}>
          <Phone x={W / 2} y={1000} s={1.15} p={clamp01(f / d)} />
          <Person d={LU} expr={F >= v ? "wow" : "worried"} look={-0.6} lookY={-0.4} tilt={-6} blink={blinkAt(f, 1)} style={{ position: "absolute", left: 560, top: 1280 + 160 * (1 - easeOut(f / 10)), width: 560 }} />
          <Stamp x={W / 2} y={880} text="LA REAL" t={(F - v) / FPS} color="#1f8a5a" rot={-8} size={110} />
        </Scene>
      </Bg>
    );
  }),
  // 2 · dos caminos: por el aire y por dentro
  S("Cuando hablas,", 1, (f, d, F) => (
    <Bg top="#f3ecff" bottom="#cdbdf2">
      <Scene f={f} dur={d} zoom={[1.0, 1.05]} origin="50% 55%">
        <Head F={F} air={(F - cue("Uno,")) / 10} bone={(F - cue("otro,")) / 20} bones={smooth((F - cue("huesos")) / 12)} talking />
        {F >= cue("Uno,") && <Card x={850} y={560} w={300} h={110} rot={4} color="#dff1ff"><div style={{ fontSize: 58, textAlign: "center", lineHeight: "110px", color: AIR }}>AIRE</div></Card>}
        {F >= cue("otro,") && <Card x={300} y={1420} w={340} h={110} rot={-3} color="#ffe9d6"><div style={{ fontSize: 58, textAlign: "center", lineHeight: "110px", color: BONE }}>HUESO</div></Card>}
      </Scene>
    </Bg>
  )),
  // 3 · el hueso deja pasar los graves; los agudos rebotan
  S("Y los huesos", 1, (f, d, F) => (
    <Bg top="#2b2350" bottom="#191433">
      <Scene f={f} dur={d}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Wave F={F} y={820} amp={110} len={420} col={BONE} after={0.85} />
          <Wave F={F} y={1300} amp={40} len={70} col={AIR} stopAt={500} />
          {[...Array(3)].map((_, i) => { const t = ((F / 20 + i / 3) % 1); return <path key={i} d={`M${500 - t * 160} ${1260 - t * 70} l-30 -20 M${500 - t * 160} ${1340 + t * 70} l-30 20`} stroke={AIR} strokeWidth={12} strokeLinecap="round" opacity={1 - t} />; })}
          <g transform="translate(540 1060)">
            <rect x={-46} y={-560} width={92} height={1120} rx={40} fill="#fff4dc" />
            <circle cx={-40} cy={-560} r={56} fill="#fff4dc" /><circle cx={40} cy={-560} r={56} fill="#fff4dc" />
            <circle cx={-40} cy={560} r={56} fill="#fff4dc" /><circle cx={40} cy={560} r={56} fill="#fff4dc" />
          </g>
        </svg>
        <BigNumber x={250} y={620} text="GRAVES" size={90} color={BONE} t={(F - cue("graves.")) / FPS + 0.2} />
        <BigNumber x={830} y={620} text="✓" size={130} color="#7ee08a" t={(F - cue("graves.")) / FPS - 0.1} />
        <BigNumber x={250} y={1480} text="AGUDOS" size={90} color={AIR} t={(F - cue("graves.")) / FPS + 0.2} />
        <BigNumber x={830} y={1300} text="✗" size={130} color={REC} t={(F - cue("graves.")) / FPS - 0.1} />
      </Scene>
    </Bg>
  )),
  // 4 · tú te oyes más grave, más llena… más épica
  S("Así que tú", 1, (f, d, F) => {
    const ep = (F - cue("épica.")) / FPS;
    return (
      <Bg top="#2a1c3e" bottom="#120c20">
        <Scene f={f} dur={d} zoom={[1.0, 1.08]} origin="50% 60%">
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <defs><radialGradient id="spot" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor="#fff6c8" stopOpacity={0.75} /><stop offset="100%" stopColor="#fff6c8" stopOpacity={0} /></radialGradient></defs>
            <path d="M440 0 L640 0 L1000 1920 L80 1920 Z" fill="url(#spot)" />
            <path d={`M300 1180 Q540 1100 780 1180 L${900 + wob(F, 0.8, 30)} 1920 L${180 + wob(F, 0.8, 30, 1)} 1920 Z`} fill="#c8323e" />
            {ep > 0 && [...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2 + F * 0.02, r = 380 + 60 * Math.sin(F * 0.2 + i); return <path key={i} d={`M${540 + r * Math.cos(a)} ${1100 + r * Math.sin(a)} l0 -26 l8 18 l18 8 l-18 8 l-8 18 l-8 -18 l-18 -8 l18 -8 Z`} fill="#ffd23f" opacity={clamp01(ep * 3)} />; })}
          </svg>
          <Person d={LU} expr={ep > 0 ? "grin" : "chill"} talk={ep > 0 ? 0 : talk(F)} tilt={-4 + wob(F, 0.3, 2)} lookY={-0.3} blink={blinkAt(f, 2)} style={{ position: "absolute", left: 140, top: 720, width: 800 }} />
          <Stamp x={W / 2} y={620} text="ÉPICA" t={ep} color="#ffd23f" rot={-6} size={120} />
        </Scene>
      </Bg>
    );
  }),
  // 5 · la grabadora solo pilla el aire: sin huesos, como los demás
  S("Pero la grabadora", 1, (f, d, F) => {
    const others = F >= cue("Justo"), nob = (F - cue("Sin")) / FPS;
    return (
      <Bg top="#e3f3ff" bottom="#a9d6f5">
        <Scene f={f} dur={d}>
          <Person d={LU} talk={talk(F)} look={0.5} blink={blinkAt(f, 3)} style={{ position: "absolute", left: -90, top: 900, width: 560 }} />
          <Arcs F={F} x={400} y={1130} col={AIR} reach={360} />
          {!others ? <Mic x={860} y={1180} F={F} s={0.95} /> : (
            <>
              <Person d={CAST.dani} expr="smile" look={-0.6} blink={blinkAt(f, 4)} style={{ position: "absolute", left: 690, top: 760, width: 400 }} />
              <Person d={CAST.ana} expr="smile" look={-0.6} blink={blinkAt(f, 5)} style={{ position: "absolute", left: 650, top: 1270, width: 400 }} />
            </>
          )}
          {nob > 0 && <div style={{ position: "absolute", inset: 0, transform: `scale(${lerp(1.6, 1, easeOut(nob / 0.25))})`, transformOrigin: "300px 720px" }}><BoneIcon x={300} y={720} s={0.9} /></div>}
        </Scene>
      </Bg>
    );
  }),
  // 6 · por eso te suena rara: no es peor
  S("Por eso te", 1, (f, d, F) => {
    const np = (F - cue("peor.")) / FPS, nv = F >= cue("Es que nunca");
    return (
      <Bg top="#ffe1b8" bottom="#f5a76c">
        <Scene f={f} dur={d}>
          <Person d={LU} expr={nv ? "wow" : "worried"} look={0.5} lookY={0.3} tilt={nv ? 0 : -5} blink={blinkAt(f, 6)} arm="hold" style={{ position: "absolute", left: 60, top: 700, width: 960 }}
            hold={<g transform="translate(50 150) scale(0.22)"><rect x={-250} y={-450} width={500} height={900} rx={70} fill="#24203a" /><rect x={-222} y={-410} width={444} height={820} rx={46} fill="#eef3f7" /><rect x={-200} y={-60} width={390} height={130} rx={40} fill="#2bb59a" /></g>} />
          {F < cue("peor.") && <BigNumber x={830} y={600} text="¿?" size={170} color="#fff" t={f / FPS - 0.2} />}
          <Stamp x={W / 2} y={620} text="NO ES PEOR" t={np} color="#1f8a5a" rot={-5} size={100} />
        </Scene>
      </Bg>
    );
  }),
  // 7-8 · el experimento: puntúan voces sin saber que está la suya… y se ponen mejor nota
  S("Y aquí viene", 1, (f, d, F) => {
    const exp = cue("experimento,"), sinA = cue("sin", 2), suya = cue("suya."), nadie = cue("Casi"), nota = cue("nota");
    const judges = [CAST.dani, LU, CAST.ana, CAST.sara];
    const scores = ["6", "9", "7", "6"];
    return (
      <Bg top="#2d6a8f" bottom="#173a55">
        <Scene f={f} dur={d} zoom={[1.0, 1.04]}>
          {F >= exp && <Card x={W / 2} y={560} w={720} h={130} rot={-2}><div style={{ fontSize: 76, textAlign: "center", lineHeight: "130px", letterSpacing: 3 }}>EXPERIMENTO</div></Card>}
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <g transform="translate(540 790)">
              <rect x={-90} y={-100} width={180} height={200} rx={30} fill="#2a2340" />
              <circle cx={0} cy={-30} r={50} fill="#4a4660" /><circle cx={0} cy={-30} r={20} fill="#1d1630" /><circle cx={0} cy={60} r={24} fill="#4a4660" />
            </g>
            {[...Array(3)].map((_, i) => { const t = ((F / 24 + i / 3) % 1), r = 120 + t * 160; return <g key={i} opacity={1 - t}><path d={`M${540 - r} ${830 - r * 0.5} A${r} ${r} 0 0 0 ${540 - r} ${830 + r * 0.5}`} stroke="#fff" strokeWidth={12} fill="none" transform={`translate(${2 * r - 2 * r} 0)`} /><path d={`M${540 + r} ${830 - r * 0.5} A${r} ${r} 0 0 1 ${540 + r} ${830 + r * 0.5}`} stroke="#fff" strokeWidth={12} fill="none" /></g>; })}
          </svg>
          {judges.map((j, i) => {
            const x = -60 + i * 270, isLu = i === 1;
            return (
              <Person key={i} d={j} expr={F >= nota ? (isLu ? "grin" : "smile") : F >= nadie ? "worried" : "chill"} look={(540 - (x + 150)) / 600} lookY={-0.3} blink={blinkAt(f, 10 + i)}
                style={{ position: "absolute", left: x, top: 1020, width: 340 }}
                over={<g><Headphones color={isLu && F >= suya && F < nadie ? "#ffd23f" : "#2a2340"} /><Q t={F >= nadie && F < nota ? (F - nadie) / FPS - i * 0.08 : 0} />
                  <ScoreCard n={scores[i]} good={isLu} t={(F - nota) / FPS - (isLu ? 0 : 0.5 + i * 0.12)} /></g>} />
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1470, height: 450, background: "linear-gradient(180deg,#8a5a3a,#6a4228)" }} />
          {F >= sinA && F < nadie && <Card x={W / 2} y={960} w={460} h={110} rot={2} color="#ffd23f"><div style={{ fontSize: 50, textAlign: "center", lineHeight: "110px" }}>{F >= suya ? "¡ES LA SUYA!" : "VOZ Nº 7"}</div></Card>}
          {F >= nota && <BigNumber x={W / 2} y={1680} text="se puntúan MEJOR" size={84} color="#ffd23f" t={(F - nota) / FPS - 0.9} />}
        </Scene>
      </Bg>
    );
  }),
  // 9 · no te disgusta tu voz: te disgusta la sorpresa
  S("O sea,", 1, (f, d, F) => {
    const sp = (F - cue("sorpresa.")) / FPS;
    return (
      <Bg top="#ffd9a0" bottom="#f59a6b">
        <Scene f={f} dur={d}>
          {sp > 0 && <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>{[...Array(40)].map((_, i) => { const h = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; const t = sp; return <rect key={i} x={540 + (h(1) - 0.5) * 1400 * easeOut(t / 0.6)} y={900 + (h(2) - 0.8) * 900 * easeOut(t / 0.6) + 600 * t * t} width={22} height={34} rx={4} fill={["#ffd23f", "#e8414b", "#3fa9f5", "#2bb59a"][i % 4]} transform={`rotate(${h(3) * 360 + t * 300} ${540} ${900})`} />; })}</svg>}
          <Person d={LU} expr={sp > 0 ? "wink" : "smile"} talk={sp > 0 ? 0 : talk(F)} blink={blinkAt(f, 7)} arm={sp > 0 ? null : "point"} style={{ position: "absolute", left: 90, top: 720, width: 900 }} />
          <Stamp x={W / 2} y={620} text="SORPRESA" t={sp} color="#e8414b" rot={-7} size={110} />
        </Scene>
      </Bg>
    );
  }),
  // 10 · compártelo con el amigo que nunca manda audios
  S("Compártelo", 1, (f, d, F) => (
    <Bg top="#c9b8f0" bottom="#8a74d8">
      <Scene f={f} dur={d}>
        {[0, 1, 2, 3].map((i) => { const t = (f - 6 - i * 8) / 8; return t <= 0 ? null : <Card key={i} x={i % 2 ? 640 : 560} y={520 + i * 140} w={i % 2 ? 560 : 660} h={100} rot={i % 2 ? 1 : -1} s={easeOut(t)} color="#ffffff"><div style={{ padding: "28px 34px" }}><div style={{ height: 16, width: "85%", background: "#c9d3dc", borderRadius: 8, marginBottom: 12 }} /><div style={{ height: 16, width: "55%", background: "#c9d3dc", borderRadius: 8 }} /></div></Card>; })}
        <Person d={CAST.dani} expr="worried" look={0.3} lookY={0.4} blink={blinkAt(f, 8)} arm="hold" style={{ position: "absolute", left: 200, top: 1060, width: 820 }}
          hold={<g transform="translate(50 150) scale(0.22)"><rect x={-250} y={-450} width={500} height={900} rx={70} fill="#24203a" /><rect x={-222} y={-410} width={444} height={820} rx={46} fill="#eef3f7" /></g>} />
        <Person d={LU} expr="grin" look={0.7} blink={blinkAt(f, 9)} arm="point" style={{ position: "absolute", left: -170, top: 1300, width: 560 }} />
        <BigNumber x={900} y={1180} text="➤" size={170} color="#fff" t={(F - cue("Compártelo")) / FPS - 0.4} />
      </Scene>
    </Bg>
  )),
];

export const Voz: React.FC = () => <C2DShort scenes={SCENES} words={words} keys={KEYS} total={TOTAL} audio="voz/mezcla.wav" />;
void H;
