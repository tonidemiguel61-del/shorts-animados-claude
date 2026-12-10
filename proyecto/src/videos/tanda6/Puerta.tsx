// «¿Por qué entras en una habitación y olvidas a qué ibas?» — serie «¿Por qué pasa…?», estilo explainer.
// Voz Kokoro (em_alex) · tiempos faster-whisper → puerta.json
import React from "react";
import WORDS from "./puerta.json";
import { ExplainerShort, Scene, Hero, Card, Bubble, Sparkle, Shadow, C, RF, cueOf, prog, back, clamp01, lerp, FPS, Word } from "./explainer";
import { Dark, Follow, Brain } from "./Precios";

const W = WORDS as Word[];
const c = cueOf(W);
export const PUERTA_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);
const T = (F: number, a: number) => (F - a) / FPS;

// ---------- escenario: salón | puerta | cocina ----------
export const FLOOR = 1450, DX = 540, DTOP = 760;
export const Glass: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 -50 L34 -50 L26 50 L-26 50 Z" fill="#d8eefc" />
    <path d="M-30 -5 L30 -5 L26 50 L-26 50 Z" fill="#5ab8f0" />
    <path d="M-20 -40 L-16 30" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
  </g>
);
const Sofa: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Shadow x={0} y={0} w={230} />
    <rect x={-220} y={-260} width={440} height={170} rx={50} fill="#6a4fd0" />
    <rect x={-250} y={-150} width={500} height={130} rx={40} fill="#7d63e0" />
    <rect x={-270} y={-200} width={80} height={180} rx={36} fill="#6a4fd0" /><rect x={190} y={-200} width={80} height={180} rx={36} fill="#6a4fd0" />
    <rect x={-200} y={-30} width={24} height={30} fill="#3a2a70" /><rect x={176} y={-30} width={24} height={30} fill="#3a2a70" />
  </g>
);
const Lamp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-6} y={-380} width={12} height={380} fill="#3a4256" /><ellipse cx={0} cy={0} rx={50} ry={12} fill="#3a4256" />
    <path d="M-70 -380 L-40 -480 H40 L70 -380 Z" fill={C.yellow} />
  </g>
);
const Fridge: React.FC<{ x: number; y: number; open?: number }> = ({ x, y, open = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Shadow x={0} y={0} w={140} />
    <rect x={-120} y={-620} width={240} height={620} rx={26} fill="#eef2f6" />
    {open > 0 && <g><rect x={-105} y={-600} width={210} height={580} rx={16} fill="#fdf6d8" />
      {[0, 1, 2].map((i) => <rect key={i} x={-105} y={-440 + i * 150} width={210} height={10} fill="#c8d0da" />)}
      <rect x={-70} y={-520} width={50} height={80} rx={10} fill={C.red} /><rect x={10} y={-370} width={60} height={70} rx={10} fill={C.green} /><Glass x={-40} y={-210} s={0.8} /></g>}
    {open > 0 ? <path d={`M-120 -620 L${-120 - 150 * open} -600 L${-120 - 150 * open} -20 L-120 0 Z`} fill="#dfe5ec" />
      : <g><path d="M-120 -420 H120" stroke="#c8d0da" strokeWidth={8} /><rect x={80} y={-560} width={14} height={90} rx={7} fill="#9aa6b8" /><rect x={80} y={-370} width={14} height={120} rx={7} fill="#9aa6b8" /></g>}
  </g>
);
const Counter: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 360 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-330} width={w} height={330} rx={10} fill="#e8a25a" />
    <rect x={-w / 2 - 14} y={-350} width={w + 28} height={30} rx={10} fill="#f4f1ea" />
    {[0, 1].map((i) => <rect key={i} x={-w / 2 + 20 + i * (w / 2)} y={-300} width={w / 2 - 40} height={260} rx={12} fill="#d88f48" />)}
    <path d={`M${-40} -350 Q-40 -420 20 -420`} stroke="#9aa6b8" strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);
/** dos habitaciones con una puerta en medio */
export const House: React.FC<{ f: number; left?: boolean; right?: boolean; fridgeOpen?: number }> = ({ f, left = true, right = true, fridgeOpen = 0 }) => (
  <g>
    <rect x={0} y={0} width={DX} height={FLOOR} fill="#f6d9a6" />
    <rect x={DX} y={0} width={1080 - DX} height={FLOOR} fill="#bfe6dc" />
    {[...Array(6)].map((_, i) => [...Array(12)].map((__, j) => <rect key={`${i}-${j}`} x={DX + 30 + i * 90} y={560 + j * 70} width={80} height={60} fill="#aedccf" opacity={j < 3 ? 1 : 0} />))}
    <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill="#c98f5a" />
    {[...Array(8)].map((_, i) => <path key={i} d={`M0 ${FLOOR + 40 + i * 60} H1080`} stroke="#b97f4c" strokeWidth={4} />)}
    <rect x={0} y={FLOOR - 24} width={1080} height={24} fill="#a8703f" />
    {left && <g>
      <rect x={70} y={560} width={220} height={160} rx={10} fill="#fff" /><rect x={84} y={574} width={192} height={132} rx={6} fill="#7fc8f8" />
      <path d="M84 706 L150 630 L200 680 L240 640 L276 706 Z" fill="#2fc58a" />
      <Lamp x={430} y={FLOOR} />
      <Sofa x={200} y={FLOOR} s={0.62} />
    </g>}
    {right && <g>
      <Counter x={760} y={FLOOR} w={300} />
      <Fridge x={960} y={FLOOR} open={fridgeOpen} />
      <circle cx={760} cy={620} r={60} fill="#fff" /><path d={`M760 620 L760 580 M760 620 L${760 + 30 * Math.cos(f * 0.05)} ${620 + 30 * Math.sin(f * 0.05)}`} stroke={C.text} strokeWidth={8} strokeLinecap="round" />
    </g>}
    {/* pared con hueco de puerta */}
    <rect x={DX - 40} y={0} width={80} height={DTOP} fill="#e7c48c" />
    <rect x={DX - 40} y={DTOP - 20} width={80} height={20} fill="#8a5a30" />
    <path d={`M${DX + 40} ${DTOP} L${DX + 120} ${DTOP + 40} L${DX + 120} ${FLOOR - 20} L${DX + 40} ${FLOOR}`} fill="#b97f4c" />
    <circle cx={DX + 100} cy={(DTOP + FLOOR) / 2 + 30} r={9} fill={C.yellow} />
  </g>
);
export const DoorPost: React.FC = () => <rect x={DX - 52} y={DTOP - 20} width={24} height={FLOOR - DTOP + 20} fill="#8a5a30" />;
export const Poof: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => t <= 0 || t > 0.5 ? null : (
  <g opacity={1 - t * 2}>{[...Array(7)].map((_, i) => { const a = (i / 7) * Math.PI * 2; return <circle key={i} cx={x + Math.cos(a) * 120 * t * 2} cy={y + Math.sin(a) * 80 * t * 2} r={30 * (1 - t)} fill="#fff" />; })}</g>
);
const walkX = (F: number, a: number, d: number, x0: number, x1: number) => lerp(x0, x1, clamp01((F - a) / d));

// ---------- escenas ----------
const scenes: Scene[] = [
  // gancho: entras en una habitación… y olvidas a qué ibas
  { at: 0, zoom: 1.05, render: (f, _d, F) => {
    const x = walkX(F, 8, 50, 170, 800), crossed = x > DX, stop = F >= 58;
    return (
      <g>
        <House f={f} />
        <Hero x={x} y={FLOOR + 40} s={0.88} f={f} walk={stop ? 0 : 1} mouth={F >= c("olvidas") ? "o" : "smile"} brows={F >= c("olvidas") ? "up" : "none"} look={stop ? 0 : 10} armR={F >= c("olvidas") ? 150 : 10} />
        <DoorPost />
        {!crossed && <Bubble x={x + 60} y={560} t={(F + 5) / FPS} tx={x + 20} ty={760} think size={60}>🥛 ¡Agua!</Bubble>}
        <Poof x={DX + 80} y={560} t={(F - (8 + 50 * (DX - 170) / 630)) / FPS} />
        {F >= c("olvidas") && <Bubble x={720} y={560} t={T(F, c("olvidas"))} tx={790} ty={780} think size={90}>¿…?</Bubble>}
      </g>
    );
  } },
  // no es mala memoria: es culpa de la puerta
  { at: c("No"), render: (f, _d, F) => (
    <g>
      <Dark f={f} />
      <Card x={540} y={640} w={760} t={T(F, c("No"))} rot={-2} size={60} bg="#fff" color={C.text}><s style={{ textDecorationColor: C.red, textDecorationThickness: 8 }}>MALA MEMORIA</s> ❌</Card>
      {F >= c("culpa") && <g transform={`translate(720 1560) scale(${back(prog(F, c("culpa"), 10))})`}>
        <Shadow x={0} y={0} w={170} />
        <rect x={-150} y={-620} width={300} height={620} rx={14} fill="#8a5a30" />
        <rect x={-120} y={-590} width={240} height={590} rx={10} fill="#c98f5a" />
        <rect x={-90} y={-550} width={180} height={220} rx={10} fill="#b97f4c" /><rect x={-90} y={-290} width={180} height={220} rx={10} fill="#b97f4c" />
        <circle cx={80} cy={-300} r={14} fill={C.yellow} />
        <g fill={C.text}><circle cx={-40} cy={-450} r={16} /><circle cx={40} cy={-450} r={16} /></g>
        <path d="M-70 -495 L-20 -475 M70 -495 L20 -475" stroke={C.text} strokeWidth={10} strokeLinecap="round" />
        <path d="M-35 -390 Q0 -370 35 -390" stroke={C.text} strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>}
      <Hero x={260} y={1600} s={0.85} f={f} mouth="o" armR={100} brows="up" look={12} />
      <Card x={720} y={860} w={500} t={T(F, c("puerta."))} rot={4} size={58} bg={C.red} color="#fff">🚪 ¡LA CULPABLE!</Card>
    </g>
  ) },
  // tu cerebro guarda lo que vives por capítulos
  { at: c("Tu"), render: (f, _d, F) => (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#2b3470" />
      <Brain x={540} y={1450} s={1.2} f={f} />
      {[0, 1, 2].map((i) => {
        const t = T(F, c("guarda")) - i * 0.45;
        return <Card key={i} x={250 + i * 290} y={820 + (i === 1 ? -40 : 0)} w={250} t={t} rot={-8 + i * 8} size={40} bg={["#fff", C.yellow, "#fff"][i]}>
          <div style={{ fontSize: 28, opacity: 0.6 }}>CAPÍTULO</div><div style={{ fontSize: 90 }}>{i + 1}</div><div style={{ fontSize: 30 }}>{["🛋️ SALÓN", "🚪 PASILLO", "🍳 COCINA"][i]}</div>
        </Card>;
      })}
    </g>
  ) },
  // al cruzar una puerta cierra uno y abre otro… y tu idea se queda atrás
  { at: c("Al"), zoom: 1.03, render: (f, _d, F) => {
    const x = walkX(F, c("cruzar"), 30, 230, 790), crossed = x > DX - 20;
    const closed = F >= c("cierra"), opened = F >= c("abre");
    return (
      <g>
        <House f={f} />
        <Card x={270} y={420} w={420} t={1} rot={-3} size={46} bg={closed ? "#c8ccd6" : "#fff"} color={closed ? C.grey : C.text}>CAPÍTULO 1 {closed ? "🔒" : ""}</Card>
        {opened && <Card x={810} y={420} w={420} t={T(F, c("abre"))} rot={3} size={46} bg={C.yellow}>CAPÍTULO 2 ✨</Card>}
        <Hero x={x} y={FLOOR + 40} s={0.88} f={f} walk={x < 790 && F > c("cruzar") ? 1 : 0} mouth={F >= c("idea") ? "flat" : "smile"} look={crossed && F >= c("atrás.") ? -14 : 10} />
        <DoorPost />
        <g opacity={F >= c("idea") ? 0.55 : 1}>
          <Bubble x={crossed ? 280 : x + 40} y={620} t={1} tx={crossed ? 300 : x + 10} ty={crossed ? 800 : 780} think size={60}>🥛 ¡Agua!</Bubble>
        </g>
        {F >= c("atrás.") && <path d="M520 760 Q420 700 380 700" stroke="#fff" strokeWidth={10} strokeDasharray="20 16" fill="none" />}
      </g>
    );
  } },
  // bucle: pero hay algo más curioso
  { at: c("Pero"), render: (f, _d, F) => (
    <g>
      <Dark f={f} />
      <Hero x={540} y={1640} s={1.1} f={f} mouth="flat" brows="down" look={-10 + 20 * Math.sin(f * 0.12)} armL={20} armR={20} />
      <text x={300} y={900} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={200 * back(prog(F, c("curioso."), 8))} fill={C.yellow} transform="rotate(-10 300 900)">?</text>
      <text x={800} y={850} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={170 * back(prog(F, c("curioso.") + 5, 8))} fill={C.pink} transform="rotate(10 800 850)">!</text>
    </g>
  ) },
  // estudio: con puerta se olvida más que sin puerta
  { at: c("En un estudio,"), render: (f, _d, F) => {
    const a = c("olvidaba"), x = walkX(F, a, 70, 150, 900);
    const lane = (y0: number, door: boolean) => {
      const fl = y0 + 470;
      return (
        <g>
          <rect x={30} y={y0} width={1020} height={470} rx={30} fill={door ? "#bfe6dc" : "#f6d9a6"} />
          <rect x={30} y={fl - 60} width={1020} height={60} fill="#c98f5a" />
          {door && <g><rect x={500} y={y0} width={80} height={130} fill="#e7c48c" /><rect x={488} y={y0 + 120} width={22} height={290} fill="#8a5a30" /></g>}
          <Hero x={x} y={fl - 30} s={0.5} f={f} walk={x < 900 ? 1 : 0} mouth={door && x > 540 ? "o" : "smile"} />
          {!(door && x > 540) && <Bubble x={x + 20} y={y0 + 70} t={1} tx={x} ty={y0 + 140} think size={38}>🥛</Bubble>}
          {door && <Poof x={560} y={y0 + 70} t={(F - (a + 70 * (540 - 150) / 750)) / FPS} />}
          <Card x={210} y={y0 + 60} w={300} t={1} rot={-4} size={34} bg={door ? C.red : C.green} color="#fff">{door ? "🚪 CON PUERTA" : "SIN PUERTA"}</Card>
          {F >= c("ella.") && <Card x={560} y={y0 + 250} w={380} t={T(F, c("ella."))} rot={4} size={44} bg="#fff" color={door ? C.red : C.green}>{door ? "✗ SE OLVIDA" : "✓ SE ACUERDA"}</Card>}
        </g>
      );
    };
    return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#2b3470" />
        <Card x={540} y={500} w={700} t={T(F, c("estudio,"))} rot={-2} size={44}>📋 ESTUDIO REAL · Univ. Notre Dame</Card>
        {lane(620, false)}
        {lane(1160, true)}
      </g>
    );
  } },
  // ¿y cómo lo evitas?
  { at: c("¿Y cómo"), render: (f, _d, F) => (
    <g>
      <Dark f={f} spot={C.green} />
      <Hero x={540} y={1640} s={1.1} f={f} mouth="flat" armR={160} brows="up" look={10} tilt={6} />
      <text x={760} y={820} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={190 * back(prog(F, c("evitas?"), 8))}>💡</text>
    </g>
  ) },
  // repite en voz alta a qué vas
  { at: c("Repite"), zoom: 1.03, render: (f, _d, F) => {
    const x = walkX(F, c("Repite") + 4, 50, 200, 760), done = F >= c("vas.");
    return (
      <g>
        <House f={f} fridgeOpen={done ? clamp01((F - c("vas.")) / 8) : 0} />
        <Hero x={x} y={FLOOR + 40} s={0.88} f={f} walk={x < 760 ? 1 : 0} mouth="grin" armR={done ? 150 : 10} holdR={done ? <Glass x={0} y={-40} s={0.9} /> : undefined} />
        <DoorPost />
        <Bubble x={Math.min(x + 40, 700)} y={600} t={T(F, c("Repite"))} tx={x + 10} ty={760} size={52}>🗣️ ¡Agua, agua, agua!</Bubble>
        {done && <g><Sparkle x={900} y={820} s={1.3} c={C.yellow} /><Sparkle x={620} y={900} s={0.9} c={C.yellow} /></g>}
        <Card x={540} y={1650} w={760} t={T(F, c("voz"))} rot={-2} size={56} bg={C.green} color="#fff">✅ DILO EN VOZ ALTA</Card>
      </g>
    );
  } },
  // gancho de seguir
  { at: c("Sígueme"), zoom: 1.03, render: (f, _d, F) => (
    <g>
      <Dark f={f} spot={C.blue} />
      <Hero x={250} y={1640} s={1.05} f={f} mouth="grin" armR={100} brows="up" look={10} />
      <Card x={540} y={720} w={940} t={T(F, c("Sígueme"))} rot={-2} size={56}>Sígueme para más <span style={{ background: C.yellow, borderRadius: 12, padding: "0 10px", whiteSpace: "nowrap" }}>¿POR QUÉ?</span> 🧠</Card>
      <Follow x={720} y={1200} s={1} t={T(F, c("quieres"))} tap={(F - c("porqués.")) / 12} />
      {["¿", "?", "¿", "?"].map((q, i) => <text key={i} x={[150, 950, 880, 120][i]} y={[1000, 950, 1350, 1300][i] + 20 * Math.sin(f * 0.1 + i)} fontFamily={RF} fontWeight={900} fontSize={110} fill={[C.yellow, C.pink, C.green, C.blue][i]} opacity={0.8}>{q}</text>)}
    </g>
  ) },
  // remate: compártelo con quien siempre se queda en blanco
  { at: c("compártelo"), render: (f, _d, F) => (
    <g>
      <House f={f} fridgeOpen={1} />
      <Hero x={720} y={FLOOR + 40} s={0.85} f={f} shirt={C.pink} long mouth="o" brows="up" look={14} armL={20} armR={20} />
      <Hero x={240} y={FLOOR + 40} s={0.85} f={f + 20} mouth="grin" armR={110} look={12} />
      <DoorPost />
      <Bubble x={760} y={560} t={T(F, c("blanco,"))} tx={720} ty={780} think size={90}>…</Bubble>
      <Card x={540} y={1680} w={940} t={T(F, c("compártelo"))} rot={-2} size={44} bg={C.blue} color="#fff">📤 Pásaselo a quien se queda en blanco</Card>
      <Follow x={540} y={1850} s={0.5} t={1} tap={2} />
    </g>
  ) },
];

export const PuertaExplainer: React.FC = () => (
  <ExplainerShort scenes={scenes} words={W} keys={["habitación…", "olvidas", "memoria.", "puerta.", "capítulos.", "puerta,", "atrás.", "curioso.", "estudio,", "olvidaba", "evitas?", "alta", "porqués.", "blanco,"]} total={PUERTA_TOTAL} audio="tanda6/puerta.wav" />
);
