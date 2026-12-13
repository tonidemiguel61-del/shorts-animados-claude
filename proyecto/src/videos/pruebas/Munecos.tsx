// Prueba de estilo «muñecos»: personajes-píldora blancos con cabeza redonda y contorno negro fino,
// caras exageradas tipo meme (gota de sudor, ojos de susto), decorado cartoon con contorno y colores vivos,
// subtítulos de 1–2 palabras en el centro, blancos con contorno negro.
// Frase: «En la Edad Media, hasta a los cerdos los llevaban a juicio.»
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender } from "remotion";
import WORDS from "./juicio.json";
import { Word, FPS, W, H, cueOf, clamp01, smooth, lerp, prog, back } from "../glow/kit";

const WS = WORDS as Word[];
export const JUICIO_TOTAL = 5 * FPS;
const c = cueOf(WS);
const K = "#151515"; // contorno
const LW = 7;
const NF = "NunitoPrueba";

// ---------------------------------------------------------------- personaje píldora
type Face = "calm" | "scared" | "angry";
const Pill: React.FC<{ x: number; y: number; s?: number; face?: Face; sweat?: number; hat?: React.ReactNode; body?: string; arm?: number; children?: React.ReactNode }> = ({ x, y, s = 1, face = "calm", sweat = 0, hat, body = "#ffffff", arm = 0, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
    {/* piernas */}
    <line x1={-22} y1={150} x2={-26} y2={250} stroke={K} strokeWidth={LW} />
    <line x1={22} y1={150} x2={26} y2={250} stroke={K} strokeWidth={LW} />
    <path d="M-44 252 L-14 252" stroke={K} strokeWidth={LW} /><path d="M14 252 L44 252" stroke={K} strokeWidth={LW} />
    {/* cuerpo */}
    <rect x={-62} y={-40} width={124} height={210} rx={62} fill={body} stroke={K} strokeWidth={LW} />
    <rect x={-44} y={-20} width={22} height={150} rx={11} fill="rgba(255,255,255,0.35)" />
    {/* brazo (gira con «arm») */}
    <g transform={`rotate(${arm} 50 20)`}><line x1={50} y1={20} x2={130} y2={60} stroke={K} strokeWidth={LW} />{children}</g>
    <line x1={-50} y1={20} x2={-110} y2={90} stroke={K} strokeWidth={LW} />
    {/* cabeza */}
    <circle cx={0} cy={-120} r={92} fill="#ffffff" stroke={K} strokeWidth={LW} />
    {face === "calm" && <>
      <line x1={-42} y1={-130} x2={-14} y2={-130} stroke={K} strokeWidth={LW} /><line x1={14} y1={-130} x2={42} y2={-130} stroke={K} strokeWidth={LW} />
      <line x1={-18} y1={-80} x2={18} y2={-80} stroke={K} strokeWidth={LW} />
    </>}
    {face === "angry" && <>
      <line x1={-50} y1={-162} x2={-12} y2={-146} stroke={K} strokeWidth={LW + 2} /><line x1={50} y1={-162} x2={12} y2={-146} stroke={K} strokeWidth={LW + 2} />
      <circle cx={-30} cy={-126} r={9} fill={K} /><circle cx={30} cy={-126} r={9} fill={K} />
      <path d="M-26 -74 Q0 -92 26 -74" fill="none" stroke={K} strokeWidth={LW} />
    </>}
    {face === "scared" && <>
      <circle cx={-32} cy={-128} r={22} fill="#fff" stroke={K} strokeWidth={5} /><circle cx={32} cy={-128} r={22} fill="#fff" stroke={K} strokeWidth={5} />
      <circle cx={-32} cy={-126} r={7} fill={K} /><circle cx={32} cy={-126} r={7} fill={K} />
      <ellipse cx={0} cy={-72} rx={16} ry={20} fill={K} />
    </>}
    {sweat > 0 && <path d={`M58 -190 q 16 26 0 36 q -16 -10 0 -36 Z`} fill="#7cc8ff" stroke={K} strokeWidth={4} transform={`translate(0 ${sweat * 26})`} opacity={clamp01(sweat * 3)} />}
    {hat}
  </g>
);

/** cerdo cartoon con contorno */
const Pig: React.FC<{ x: number; y: number; s?: number; scared?: number; shake?: number }> = ({ x, y, s = 1, scared = 0, shake = 0 }) => (
  <g transform={`translate(${x + shake} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={60} rx={170} ry={120} fill="#f6a6b8" stroke={K} strokeWidth={LW} />
    <ellipse cx={-60} cy={20} rx={40} ry={60} fill="rgba(255,255,255,0.25)" />
    <path d="M-80 -110 L-120 -200 L-30 -140 Z" fill="#f08ca4" stroke={K} strokeWidth={LW} />
    <path d="M80 -110 L120 -200 L30 -140 Z" fill="#f08ca4" stroke={K} strokeWidth={LW} />
    <circle cx={0} cy={-60} r={115} fill="#f6a6b8" stroke={K} strokeWidth={LW} />
    <ellipse cx={0} cy={-30} rx={54} ry={38} fill="#ef8aa2" stroke={K} strokeWidth={LW} />
    <ellipse cx={-18} cy={-30} rx={8} ry={13} fill={K} /><ellipse cx={18} cy={-30} rx={8} ry={13} fill={K} />
    {scared > 0.5 ? <>
      <circle cx={-46} cy={-100} r={24} fill="#fff" stroke={K} strokeWidth={5} /><circle cx={46} cy={-100} r={24} fill="#fff" stroke={K} strokeWidth={5} />
      <circle cx={-46} cy={-98} r={8} fill={K} /><circle cx={46} cy={-98} r={8} fill={K} />
      <path d="M-14 26 Q0 14 14 26" fill="none" stroke={K} strokeWidth={6} />
      <path d="M98 -150 q 16 26 0 36 q -16 -10 0 -36 Z" fill="#7cc8ff" stroke={K} strokeWidth={4} />
    </> : <>
      <circle cx={-44} cy={-98} r={10} fill={K} /><circle cx={44} cy={-98} r={10} fill={K} />
      <path d="M-16 20 Q0 32 16 20" fill="none" stroke={K} strokeWidth={6} />
    </>}
  </g>
);

/** juez: gorro negro y toga */
const JudgeHat = <g><path d="M-96 -170 Q0 -250 96 -170 L84 -150 Q0 -190 -84 -150 Z" fill="#2b2b33" stroke={K} strokeWidth={LW} /><rect x={-20} y={-236} width={40} height={30} rx={8} fill="#2b2b33" stroke={K} strokeWidth={5} /></g>;
const Gavel = <g transform="translate(130 60) rotate(-20)"><rect x={-8} y={-90} width={16} height={100} rx={6} fill="#a8642a" stroke={K} strokeWidth={5} /><rect x={-44} y={-126} width={88} height={46} rx={12} fill="#8a4c1c" stroke={K} strokeWidth={LW} /></g>;

/** sala del tribunal: pared de piedra, ventana gótica, suelo de madera */
const Court: React.FC<{ f: number }> = ({ f }) => (
  <g strokeLinejoin="round">
    <rect x={-700} y={-900} width={W + 1400} height={H + 1800} fill="#d8b98a" />
    {Array.from({ length: 28 }, (_, r) => Array.from({ length: 12 }, (_, k) => (
      <rect key={`${r}-${k}`} x={-700 + k * 220 + (r % 2) * 110} y={-900 + r * 90} width={210} height={80} rx={10} fill={r % 3 ? "#cfae7e" : "#c9a573"} stroke="#a7834f" strokeWidth={4} />
    )))}
    {/* ventana gótica con luz */}
    <path d="M400 760 L400 420 Q540 250 680 420 L680 760 Z" fill="#9fd8ff" stroke={K} strokeWidth={LW} />
    <line x1={540} y1={330} x2={540} y2={760} stroke={K} strokeWidth={6} /><line x1={400} y1={560} x2={680} y2={560} stroke={K} strokeWidth={6} />
    {/* estandarte */}
    <path d="M120 300 L300 300 L300 700 L210 640 L120 700 Z" fill="#c33a3a" stroke={K} strokeWidth={LW} />
    <circle cx={210} cy={460} r={44} fill="#f4c542" stroke={K} strokeWidth={5} />
    <path d="M780 300 L960 300 L960 700 L870 640 L780 700 Z" fill="#c33a3a" stroke={K} strokeWidth={LW} />
    <circle cx={870} cy={460} r={44} fill="#f4c542" stroke={K} strokeWidth={5} />
    {/* suelo */}
    <rect x={-700} y={1500} width={W + 1400} height={1400} fill="#9a5f33" stroke={K} strokeWidth={LW} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-300 + i * 160} y1={1500} x2={-500 + i * 200} y2={H + 300} stroke="#7d4a25" strokeWidth={5} />)}
    {/* polvo de luz */}
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={430 + ((i * 53 + f * 0.7) % 240)} cy={460 + ((i * 97 + f * 1.3) % 300)} r={4} fill="rgba(255,255,230,0.7)" />)}
  </g>
);

/** estrado del juez (delante del juez) y banquillo del cerdo */
const Bench: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = "#b5753d" }) => (
  <g strokeLinejoin="round">
    <rect x={x} y={y} width={w} height={h} rx={10} fill={color} stroke={K} strokeWidth={LW} />
    <rect x={x - 16} y={y - 24} width={w + 32} height={34} rx={10} fill="#8a4c1c" stroke={K} strokeWidth={LW} />
    <rect x={x + 30} y={y + 40} width={w - 60} height={h - 80} rx={8} fill="none" stroke="#7d4a25" strokeWidth={5} />
  </g>
);

/** líneas de impacto */
const Bang: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0 || k >= 1) return null;
  const r0 = 60 + k * 80, r1 = 120 + k * 160;
  return <g opacity={1 - k}>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={K} strokeWidth={8} strokeLinecap="round" />; })}</g>;
};

// ---------------------------------------------------------------- subtítulos centrales de 1–2 palabras
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const chunks = React.useMemo(() => {
    const out: Word[][] = []; let cur: Word[] = [];
    for (const w of WS) { cur.push(w); if (cur.length >= 2 || /[.,:;?!]$/.test(w.w) || w.w.length > 7) { out.push(cur); cur = []; } }
    if (cur.length) out.push(cur);
    return out;
  }, []);
  let ci = -1;
  chunks.forEach((x, i) => { if (x[0].start <= t + 0.03) ci = i; });
  if (ci < 0) return null;
  const ch = chunks[ci];
  if (t > ch[ch.length - 1].end + 0.4) return null;
  return (
    <div style={{ position: "absolute", top: 1300, left: 60, right: 60, textAlign: "center", fontFamily: NF, fontWeight: 900, fontSize: 82, color: "#fff",
      WebkitTextStroke: "12px #111", paintOrder: "stroke fill", textShadow: "0 5px 0 #111" }}>
      {ch.map((w) => w.w).join(" ")}
    </div>
  );
};

export const Munecos: React.FC = () => {
  const [h] = React.useState(() => delayRender("nunito"));
  React.useEffect(() => {
    const ff = new FontFace(NF, `url(${staticFile("fonts/nunito-latin-900-normal.woff2")})`, { weight: "900" });
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const f = useCurrentFrame();
  const fC = c("cerdos"), fJ = c("juicio");
  // plano 1: sala entera · plano 2: primer plano del cerdo · plano 3: el juez da el mazazo
  const shot = f < fC - 3 ? 0 : f < fJ - 6 ? 1 : 2;
  const cams = [
    { x: 540, y: 1100, z: lerp(0.74, 0.8, clamp01(f / (fC - 3))) },
    { x: 760, y: 1250, z: lerp(1.15, 1.22, clamp01((f - fC) / 30)) },
    { x: 340, y: 1020, z: lerp(1.05, 1.0, clamp01((f - fJ) / 12)) },
  ];
  const cm = cams[shot];
  const hit = fJ + 3;
  const arm = shot < 2 ? -10 : f < hit ? lerp(-10, -70, smooth(prog(f, fJ - 6, 8))) : lerp(-70, 30, back(prog(f, hit, 4)));
  const shake = f >= hit && f < hit + 8 ? Math.sin((f - hit) * 2.6) * (12 - (f - hit) * 1.4) : 0;
  const pigShake = shot >= 1 ? Math.sin(f * 1.7) * 5 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${W / 2 + shake} ${H * 0.55}) scale(${cm.z}) translate(${-cm.x} ${-cm.y})`}>
          <Court f={f} />
          {/* juez detrás del estrado */}
          <Pill x={340} y={1060} s={1} face={shot === 2 ? "angry" : "calm"} hat={JudgeHat} body="#2f2f3a" arm={arm}>{Gavel}</Pill>
          <Bench x={90} y={1210} w={500} h={300} />
          <Bang x={470} y={1190} k={(f - hit) / 8} />
          {/* cerdo en el banquillo */}
          <Pig x={790} y={1280} s={0.95} scared={shot >= 1 ? 1 : 0} shake={pigShake} />
          <Bench x={620} y={1390} w={340} h={130} color="#c58547" />
          {/* público */}
          <Pill x={-60} y={1540} s={0.9} face={shot === 2 ? "scared" : "calm"} sweat={shot === 2 ? clamp01((f - hit) / 10) : 0} />
          <Pill x={1150} y={1560} s={0.9} face="scared" />
        </g>
      </svg>
      <Subs t={f / FPS} />
      <Audio src={staticFile("pruebas/juicio.wav")} />
    </AbsoluteFill>
  );
};
