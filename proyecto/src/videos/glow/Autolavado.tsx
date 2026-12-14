// «¿Cuánto gana un autolavado?» — vídeo 90. Estilo «glow» (formas con degradado, halos, bokeh, fondos de noche) con lo de la
// referencia del autolavado: nave de lavado de noche con espuma de neón, máquina de fichas con pantalla y contador, y
// subtítulos grandes de pocas palabras. Voz: ElevenLabs del autor, sin tocar.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import WORDS from "./autolavado.json";
import { Word, FPS, cueOf, Backdrop, PAL, Glow, Sparks, Pill, Scene, Scenes, prog, smooth, clamp01, lerp, back, useId, GF, hash, norm, useFigtree, TopShade } from "./kit";
import { Svg } from "./scene";
import { Person, Head, Look } from "./people";

const WS = WORDS as Word[];
export const AUTOLAVADO_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.9) * FPS);
const c = cueOf(WS);

const CLIENTE: Look = { hair: "short", hairC: "#2e1c12", top: "#2f8fd6", pants: "#24283c", skin: "#e8b48e" };
const DUENO: Look = { hair: "quiff", hairC: "#4a2e1c", top: "#7a5cff", pants: "#262a40", skin: "#f0c09c" };

const G = 1560; // suelo de la nave
const NAVE = { a: "#16304a", b: "#04070e", bokeh: "120,220,255" };

const T: React.FC<{ x: number; y: number; size?: number; color?: string; children: React.ReactNode; w?: number; anchor?: "middle" | "start" | "end"; ls?: number }> = ({ x, y, size = 56, color = "#fff", children, w = 800, anchor = "middle", ls = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={GF} fontWeight={w} fontSize={size} fill={color} dominantBaseline="middle" letterSpacing={ls}>{children}</text>
);

// ---------------------------------------------------------------- nave de lavado
/** nave de autolavado de noche: techo inclinado con tiras de luz, pilares y suelo mojado con reflejos */
const Bay: React.FC<{ f: number; seed?: number; neon?: string }> = ({ f, seed = 1, neon = "90,230,255" }) => {
  const id = useId("bay");
  return (
    <g>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2a3a" /><stop offset="1" stopColor="#0a121c" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14202c" /><stop offset="1" stopColor="#05080d" /></linearGradient>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2a3a4c" /><stop offset="1" stopColor="#141c26" /></linearGradient>
      </defs>
      <Backdrop f={f} pal={NAVE} cy={900} seed={seed} n={12} />
      {/* techo */}
      <path d="M-700 200 L1780 200 L1780 520 L540 700 L-700 520 Z" fill={`url(#${id}r)`} />
      {[-1, 0, 1].map((i) => {
        const x = 540 + i * 470;
        return (
          <g key={i}>
            <path d={`M${x - 170} ${600 - Math.abs(i) * 50} L${x + 170} ${640 - Math.abs(i) * 50}`} stroke={`rgba(${neon},0.95)`} strokeWidth={10} strokeLinecap="round" />
            <Glow x={x} y={620 - Math.abs(i) * 50} r={260} color={neon} k={0.55 + 0.1 * Math.sin(f / 9 + i)} />
          </g>
        );
      })}
      {/* conos de luz */}
      {[-1, 0, 1].map((i) => <path key={i} d={`M${540 + i * 470 - 150} ${620} L${540 + i * 470 + 150} ${640} L${540 + i * 470 + 330} ${G} L${540 + i * 470 - 330} ${G} Z`} fill={`rgba(${neon},0.05)`} />)}
      {/* pilares */}
      {[-90, 1170].map((x) => <rect key={x} x={x - 40} y={560} width={80} height={G - 560} fill={`url(#${id}p)`} />)}
      {/* suelo mojado */}
      <rect x={-1200} y={G} width={3500} height={1200} fill={`url(#${id}f)`} />
      <ellipse cx={540} cy={G + 40} rx={760} ry={90} fill={`rgba(${neon},0.10)`} />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={60 + hash(i, seed) * 900} y={G + 50 + i * 40} width={80 + hash(i, seed + 3) * 180} height={6} rx={3} fill={`rgba(${neon},${0.12 + 0.08 * Math.sin(f / 11 + i)})`} />)}
    </g>
  );
};

// ---------------------------------------------------------------- coche
/** coche de perfil (mira a la derecha); origen en el suelo, centro; foam 0..1 = espuma por encima */
const Car: React.FC<{ x: number; y: number; s?: number; f: number; color?: [string, string]; foam?: number; shine?: number; seed?: number }> = ({ x, y, s = 1, f, color = ["#e04a6a", "#7a1a34"], foam = 0, shine = 0, seed = 2 }) => {
  const id = useId("car");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color[0]} /><stop offset="1" stopColor={color[1]} /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9fd8ff" /><stop offset="1" stopColor="#1e3a5a" /></linearGradient>
        <radialGradient id={`${id}t`}><stop offset="0" stopColor="#4a4a56" /><stop offset="0.55" stopColor="#1c1c24" /><stop offset="0.62" stopColor="#111116" /><stop offset="1" stopColor="#0a0a0e" /></radialGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={380} ry={30} fill="rgba(0,0,0,0.5)" />
      <path d="M-330 -80 Q-334 -132 -288 -142 L-180 -154 Q-120 -244 -10 -248 L100 -248 Q172 -244 232 -162 L300 -146 Q338 -136 334 -90 L332 -62 Q330 -46 310 -46 L-312 -46 Q-332 -48 -330 -80 Z" fill={`url(#${id}b)`} />
      <path d="M-156 -158 Q-104 -230 -14 -232 L40 -232 L40 -158 Z" fill={`url(#${id}w)`} />
      <path d="M60 -232 L98 -232 Q160 -228 208 -160 L60 -158 Z" fill={`url(#${id}w)`} />
      <path d="M-300 -110 L310 -118" stroke="rgba(255,255,255,0.28)" strokeWidth={8} strokeLinecap="round" />
      <rect x={300} y={-128} width={30} height={22} rx={8} fill="#fff6c8" />
      <Glow x={330} y={-118} r={90} color="255,240,190" k={0.6} />
      <rect x={-336} y={-122} width={22} height={20} rx={6} fill="#ff4a5a" />
      {[-196, 206].map((wx) => <g key={wx}><circle cx={wx} cy={-46} r={66} fill="#08080c" /><circle cx={wx} cy={-46} r={56} fill={`url(#${id}t)`} /><circle cx={wx} cy={-46} r={22} fill="#9aa0b0" /></g>)}
      {shine > 0 && <g opacity={shine}>
        <path d={`M${-260 + ((f * 9) % 700)} -230 l60 0 l-120 190 l-60 0 Z`} fill="rgba(255,255,255,0.35)" />
        {[[-120, -200], [160, -180], [260, -120]].map(([sx, sy], i) => <Glow key={i} x={sx} y={sy} r={70} color="255,255,255" k={0.5 + 0.5 * Math.sin(f / 4 + i * 2)} />)}
      </g>}
      {foam > 0 && <Foam f={f} k={foam} seed={seed} />}
    </g>
  );
};

/** espuma de neón (rosa, violeta, azul) sobre el coche */
const Foam: React.FC<{ f: number; k: number; seed?: number; w?: number }> = ({ f, k, seed = 2, w = 330 }) => {
  const id = useId("fm");
  const cols = [["#ffb0e8", "#e040b0"], ["#d6b0ff", "#8a40e0"], ["#b0ecff", "#3aa0e0"]];
  const n = 34;
  return (
    <g>
      <defs>{cols.map(([a, b], i) => <radialGradient key={i} id={`${id}${i}`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.25" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>)}</defs>
      {Array.from({ length: n }, (_, i) => {
        const u = hash(i, seed), v = hash(i, seed + 1);
        const show = clamp01(k * n - i * 0.7);
        if (show <= 0) return null;
        const bx = (u * 2 - 1) * w, by = -60 - v * 200 - (1 - Math.abs(u * 2 - 1)) * 60;
        const r = (34 + hash(i, seed + 2) * 40) * back(show) * (1 + 0.04 * Math.sin(f / 7 + i));
        return <circle key={i} cx={bx} cy={by} r={r} fill={`url(#${id}${i % 3})`} />;
      })}
      <Glow x={0} y={-150} r={380} color="230,120,255" k={0.5 * k} />
    </g>
  );
};

// ---------------------------------------------------------------- máquina de fichas
const MENU: [string, string][] = [["PRELAVADO", "#3aa0ff"], ["ESPUMA", "#ff4ab0"], ["AGUA", "#9ae8ff"], ["CERA", "#ffc23a"]];
/** columna de pago: cartel, pantalla (label + big), ranura, menú (sel = índice encendido) y bandeja */
const Machine: React.FC<{ x: number; y: number; s?: number; f: number; label?: string; big: string; bigColor?: string; sel?: number; alarm?: number; slot?: number; sign?: string }> = ({ x, y, s = 1, f, label = "TIEMPO", big, bigColor = "#ffd23a", sel = -1, alarm = 0, slot = 0, sign = "LAVADO" }) => {
  const id = useId("mc");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7c8494" /><stop offset="0.45" stopColor="#c9ced8" /><stop offset="1" stopColor="#5a6070" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101418" /><stop offset="1" stopColor="#05070a" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={220} ry={26} fill="rgba(0,0,0,0.5)" />
      <rect x={-180} y={-1100} width={360} height={1100} rx={30} fill={`url(#${id}m)`} />
      {/* cartel */}
      <rect x={-170} y={-1190} width={340} height={110} rx={22} fill="#0e1218" stroke="#2a3240" strokeWidth={4} />
      <T x={0} y={-1134} size={62} color="#ffd98a" ls={4}>{sign}</T>
      <Glow x={0} y={-1134} r={220} color="255,200,110" k={0.55} />
      {/* pantalla */}
      <rect x={-140} y={-1040} width={280} height={250} rx={18} fill={`url(#${id}s)`} stroke="#2a3240" strokeWidth={6} />
      <T x={0} y={-990} size={30} color="#c9ced8" w={700} ls={2}>{label}</T>
      <T x={0} y={-880} size={92} color={alarm > 0 && Math.floor(f / 4) % 2 === 0 ? "#ff4a5a" : bigColor}>{big}</T>
      <Glow x={0} y={-890} r={200} color={alarm > 0 ? "255,80,90" : "255,210,90"} k={0.35 + 0.3 * alarm} />
      {/* ranura */}
      <rect x={-56} y={-760} width={112} height={90} rx={16} fill="#1a1f28" />
      <rect x={-8} y={-744} width={16} height={58} rx={6} fill="#05070a" />
      {slot > 0 && <Glow x={0} y={-715} r={120} color="255,210,90" k={slot} />}
      <T x={0} y={-640} size={22} color="#2a303c" w={700}>1 FICHA = 1 €</T>
      {/* menú */}
      {MENU.map(([t, col], i) => {
        const on = i === sel, yy = -560 + i * 92;
        return (
          <g key={t}>
            <rect x={-150} y={yy - 36} width={300} height={72} rx={18} fill={on ? "#1a2a3a" : "#12161e"} stroke={on ? col : "#2a3240"} strokeWidth={on ? 5 : 3} />
            <circle cx={-110} cy={yy} r={20} fill={col} />
            {on && <Glow x={-110} y={yy} r={80} color="255,255,255" k={0.5 + 0.3 * Math.sin(f / 3)} />}
            <T x={-76} y={yy + 2} size={30} anchor="start" color={on ? "#ffffff" : "#c9ced8"} w={800}>{t}</T>
          </g>
        );
      })}
      {/* bandeja de monedas */}
      <rect x={-120} y={-170} width={240} height={110} rx={20} fill="#0e1218" />
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={-84 + (i % 5) * 42} cy={-100 + Math.floor(i / 5) * 22} rx={26} ry={12} fill="#e8b43a" stroke="#a87a1a" strokeWidth={3} />)}
    </g>
  );
};

/** moneda de euro dorada */
const Coin: React.FC<{ x: number; y: number; r?: number; rot?: number; op?: number }> = ({ x, y, r = 60, rot = 0, op = 1 }) => {
  const id = useId("cn");
  const sx = Math.max(0.12, Math.abs(Math.cos(rot)));
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={op}>
      <defs><radialGradient id={id} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff2b0" /><stop offset="0.5" stopColor="#ffc23a" /><stop offset="1" stopColor="#b07a10" /></radialGradient></defs>
      <circle r={r} fill={`url(#${id})`} />
      <circle r={r * 0.78} fill="none" stroke="rgba(120,70,0,0.45)" strokeWidth={r * 0.06} />
      <text textAnchor="middle" dominantBaseline="central" fontFamily={GF} fontWeight={800} fontSize={r * 1.0} fill="#8a5a08">€</text>
    </g>
  );
};

/** pistola de agua a presión que sale de la mano (pose point) y chorro hacia la derecha */
const Lance: React.FC<{ f: number; on: number; color?: string; len?: number }> = ({ f, on, color = "180,235,255", len = 420 }) => (
  <g>
    <path d="M60 -360 Q260 -200 300 -560" stroke="#20242c" strokeWidth={16} fill="none" />
    <g transform="translate(368 -582) rotate(-4)">
      <rect x={-40} y={-24} width={90} height={48} rx={14} fill="#ffd23a" />
      <rect x={40} y={-10} width={200} height={20} rx={8} fill="#c9ced8" />
      {on > 0 && <g>
        {Array.from({ length: 26 }, (_, i) => {
          const u = ((f * 0.09 + hash(i, 5)) % 1);
          return <circle key={i} cx={240 + u * len} cy={(hash(i, 6) - 0.5) * u * 120} r={4 + u * 8} fill={`rgba(${color},${(1 - u) * 0.9 * on})`} />;
        })}
        <Glow x={240 + len * 0.4} y={0} r={200} color={color} k={0.45 * on} />
      </g>}
    </g>
  </g>
);

/** cama con el dueño dormido y «Z» que suben */
const Sleeper: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const id = useId("bd");
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a7cff" /><stop offset="1" stopColor="#2a3a9a" /></linearGradient></defs>
      <rect x={-380} y={-40} width={760} height={120} rx={30} fill="#3a2a22" />
      <rect x={-400} y={-260} width={50} height={340} rx={20} fill="#4a3428" />
      <ellipse cx={-250} cy={-90} rx={130} ry={60} fill="#f4f2fa" />
      <g transform="translate(-250 -150) rotate(-12) scale(0.8)"><HeadOnly f={f} /></g>
      <path d={`M-150 -150 Q60 ${-200 + 6 * Math.sin(f / 12)} 360 -120 L370 -30 L-160 -30 Z`} fill={`url(#${id})`} />
      <path d="M-120 -140 Q60 -186 330 -116" stroke="rgba(255,255,255,0.2)" strokeWidth={10} fill="none" />
      {[0, 1, 2].map((i) => {
        const u = ((f / 50 + i / 3) % 1);
        return <text key={i} x={-170 + u * 140} y={-260 - u * 260} fontFamily={GF} fontWeight={800} fontSize={60 + 40 * u} fill={`rgba(200,220,255,${Math.sin(u * Math.PI)})`}>Z</text>;
      })}
    </g>
  );
};
const HeadOnly: React.FC<{ f: number }> = ({ f }) => <Head look={DUENO} expr="sleep" f={f} blush={0.3} />;

/** estación de aspirado */
const Vacuum: React.FC<{ f: number; x: number; y: number; k: number }> = ({ f, x, y, k }) => {
  const id = useId("vc");
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffd23a" /><stop offset="1" stopColor="#c08a10" /></linearGradient></defs>
      <ellipse cx={0} cy={6} rx={200} ry={24} fill="rgba(0,0,0,0.5)" />
      <rect x={-130} y={-820} width={260} height={820} rx={40} fill={`url(#${id})`} />
      <rect x={-110} y={-780} width={220} height={120} rx={20} fill="#0e1218" />
      <T x={0} y={-720} size={34} color="#ffd98a" ls={2}>ASPIRADOR</T>
      <rect x={-50} y={-610} width={100} height={80} rx={14} fill="#1a1f28" /><rect x={-7} y={-596} width={14} height={52} rx={5} fill="#05070a" />
      <Glow x={0} y={-570} r={110} color="255,210,90" k={0.6 * k} />
      <path d={`M100 -420 Q${330 + 20 * Math.sin(f / 10)} -500 ${330} -160 Q330 -20 230 -20`} stroke="#20242c" strokeWidth={30} fill="none" strokeLinecap="round" />
      <rect x={180} y={-40} width={110} height={40} rx={14} fill="#3a3f4c" />
    </g>
  );
};

/** estantería de ambientadores y bayetas */
const Shelf: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g>
    <rect x={150} y={640} width={780} height={900} rx={40} fill="rgba(20,26,36,0.92)" stroke="rgba(255,255,255,0.12)" strokeWidth={4} />
    <rect x={190} y={680} width={700} height={820} rx={24} fill="rgba(120,220,255,0.06)" />
    {[0, 1, 2].map((r) => <rect key={r} x={190} y={950 + r * 260} width={700} height={14} rx={7} fill="#3a4452" />)}
    {Array.from({ length: 4 }, (_, i) => {
      const kk = clamp01(k * 3 - i * 0.4), col = ["#4ad86a", "#ff6aa8", "#ffd23a", "#6ab8ff"][i];
      return (
        <g key={i} transform={`translate(${270 + i * 180} ${880}) scale(${back(kk)})`} opacity={clamp01(kk * 2)}>
          <rect x={-8} y={-110} width={16} height={40} rx={6} fill="#d8dce6" />
          <rect x={-52} y={-76} width={104} height={140} rx={30} fill={col} />
          <circle cx={0} cy={-6} r={26} fill="rgba(255,255,255,0.4)" />
          <Glow x={0} y={-6} r={90} color="255,255,255" k={0.25 + 0.15 * Math.sin(f / 6 + i)} />
        </g>
      );
    })}
    {Array.from({ length: 3 }, (_, i) => {
      const kk = clamp01(k * 3 - 1.2 - i * 0.4), col = ["#ffb03a", "#3ad8c8", "#b07aff"][i];
      return (
        <g key={i} transform={`translate(${310 + i * 230} ${1140}) scale(${back(kk)})`} opacity={clamp01(kk * 2)}>
          <path d="M-90 -50 Q0 -80 90 -50 L80 60 Q0 40 -80 60 Z" fill={col} />
          <path d="M-70 -20 L70 -30 M-66 10 L66 0 M-60 38 L60 28" stroke="rgba(255,255,255,0.35)" strokeWidth={6} />
        </g>
      );
    })}
    <T x={540} y={1400} size={60} color="#ffd98a">€ € €</T>
  </g>
);

/** tarjeta de bono */
const Card: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => {
  const id = useId("cd");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5af0ff" /><stop offset="0.5" stopColor="#3a7cff" /><stop offset="1" stopColor="#8a3aff" /></linearGradient></defs>
      <rect x={-250} y={-155} width={500} height={310} rx={34} fill={`url(#${id})`} />
      <rect x={-200} y={-80} width={90} height={66} rx={12} fill="#ffd98a" />
      <T x={-200} y={60} size={64} anchor="start" ls={6}>BONO</T>
      <T x={200} y={-100} size={34} anchor="end" color="rgba(255,255,255,0.8)" w={700}>LAVADO</T>
      <path d="M-250 -60 L250 -150" stroke="rgba(255,255,255,0.18)" strokeWidth={60} />
      <Glow x={0} y={0} r={360} color="90,180,255" k={0.4} />
    </g>
  );
};

/** casilla con check (lista final) */
const Check: React.FC<{ y: number; k: number; text: string }> = ({ y, k, text }) => (
  <g opacity={clamp01(k * 2)} transform={`translate(${lerp(-40, 0, smooth(k))} 0)`}>
    <rect x={150} y={y - 75} width={780} height={150} rx={36} fill="rgba(22,30,42,0.9)" stroke="rgba(90,230,255,0.35)" strokeWidth={4} />
    <circle cx={240} cy={y} r={44} fill="#2ecf7a" />
    <path d={`M218 ${y} L234 ${y + 18} L264 ${y - 16}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={312} y={y + 2} fontFamily={GF} fontWeight={800} fontSize={58} fill="#ffffff" dominantBaseline="middle">{text}</text>
  </g>
);

// ---------------------------------------------------------------- subtítulos grandes (como en la referencia)
const KEY: Record<string, string> = {
  empleados: "#5ae6ff", "24": "#5ae6ff", dinero: "#ffd23a", duerme: "#b9a8ff", tu: "#5ae6ff", gratis: "#4af08a", poco: "#4af08a", beneficio: "#4af08a",
  caro: "#ff6a7a", trucos: "#ff6ab8", moneda: "#ffd23a", aparte: "#ffd23a", bono: "#5ae6ff", saldo: "#ffd23a", semana: "#5ae6ff", comentarios: "#ff6ab8",
};
type Chunk = { words: Word[]; start: number; end: number };
const chunkBig = (ws: Word[]): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
  ws.forEach((w, i) => {
    const len = [...cur, w].map((x) => x.w).join(" ").length;
    if (cur.length && (cur.length >= 3 || len > 17 || w.start - ws[i - 1].end > 0.35)) push();
    cur.push(w);
    if (/[.,?:;]$/.test(w.w)) push();
  });
  push();
  return out;
};
const BigSubs: React.FC<{ f: number; words: Word[]; top?: number }> = ({ f, words, top = 300 }) => {
  const chunks = React.useMemo(() => chunkBig(words), [words]);
  const t = f / FPS;
  let ci = -1;
  chunks.forEach((x, i) => { if (x.start <= t + 0.03) ci = i; });
  if (ci < 0) return null;
  const ch = chunks[ci];
  if (t > ch.end + 0.5 || t >= (chunks[ci + 1]?.start ?? 1e9) - 0.02) return null;
  let cur = -1;
  ch.words.forEach((w, i) => { if (t >= w.start - 0.03) cur = i; });
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, textAlign: "center", fontFamily: GF, fontWeight: 800, fontSize: 92, lineHeight: 1.12 }}>
      {ch.words.map((w, i) => {
        if (i > cur) return null;
        const a = clamp01((t - w.start + 0.03) / 0.12);
        const col = KEY[norm(w.w)];
        const now = i === cur;
        const txt = w.w.replace(/[.,:;]$/, "");
        return (
          <span key={i} style={{ display: "inline-block", marginRight: 22, transform: `scale(${lerp(0.7, 1, back(a))})`, color: col ?? "#ffffff",
            WebkitTextStroke: "10px rgba(6,8,14,0.95)", paintOrder: "stroke fill",
            textShadow: col ? `0 0 34px ${col}99, 0 6px 20px rgba(0,0,0,0.6)` : `0 6px 20px rgba(0,0,0,0.6)${now ? ", 0 0 26px rgba(255,255,255,0.35)" : ""}` }}>{txt}</span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- escenas
const timer = (secs: number) => `${Math.floor(Math.max(0, secs) / 60)}:${String(Math.floor(Math.max(0, secs) % 60)).padStart(2, "0")}`;

const scenes: Scene[] = [
  // 1 · un negocio sin empleados
  { at: 0, el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1180, z: 0.78 }} b={{ x: 560, y: 1200, z: 0.9 }}
      over={<Pill x={540} y={1720} big="0" small="empleados" k={prog(f, c("empleados"), 10)} size={90} color="#5ae6ff" />}>
      <Bay f={f} seed={1} />
      <Car x={420} y={G} s={1.05} f={f} foam={0.55} seed={3} />
      <Machine x={960} y={G} s={0.62} f={f} big="0:00" />
    </Svg>
  ) },
  // 2 · abre 24 horas
  { at: c("abre"), el: (f, l, d) => {
    const k = prog(f, c("abre"), 14);
    const ang = (f - c("abre")) * 9;
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1060, z: 0.96 }} b={{ x: 540, y: 1060, z: 1.06 }}>
        <Backdrop f={f} pal={PAL.night} seed={21} />
        <g transform={`translate(540 1040) scale(${back(k)})`}>
          <circle r={330} fill="rgba(14,20,34,0.9)" stroke="#5ae6ff" strokeWidth={14} />
          <Glow x={0} y={0} r={520} color="90,230,255" k={0.55} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-6} y={-300} width={12} height={i % 3 ? 26 : 46} rx={5} fill="#9adfff" transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={0} x2={0} y2={-190} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" transform={`rotate(${ang / 12})`} />
          <line x1={0} y1={0} x2={0} y2={-250} stroke="#5ae6ff" strokeWidth={10} strokeLinecap="round" transform={`rotate(${ang})`} />
          <circle r={20} fill="#fff" />
        </g>
        <g opacity={smooth(prog(f, c("24"), 8))}>
          <T x={540} y={1560} size={200} color="#eaffff">24 h</T>
          <Glow x={540} y={1560} r={420} color="90,230,255" k={0.6} />
        </g>
      </Svg>
    );
  } },
  // 3 · gana dinero mientras su dueño duerme
  { at: c("y gana"), el: (f, l, d) => {
    const t0 = c("dinero");
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 0.9 }} b={{ x: 540, y: 1150, z: 0.98 }}>
        <Backdrop f={f} pal={PAL.night} cy={700} seed={31} />
        {/* ventana con luna */}
        <rect x={140} y={560} width={360} height={420} rx={24} fill="#0a1430" stroke="#2a3a60" strokeWidth={14} />
        <circle cx={360} cy={700} r={70} fill="#fff6d8" /><circle cx={390} cy={680} r={62} fill="#0a1430" />
        <Glow x={340} y={700} r={200} color="255,240,200" k={0.5} />
        {[[200, 620], [260, 900], [440, 880]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} />)}
        <Sleeper f={f} x={480} y={1500} />
        {/* monedas que caen en la caja */}
        <rect x={700} y={1080} width={280} height={200} rx={26} fill="#2a1e12" stroke="#ffd23a" strokeWidth={6} />
        <T x={840} y={1180} size={54} color="#ffd23a">CAJA</T>
        <Glow x={840} y={1080} r={260} color="255,200,90" k={0.4 * prog(f, t0, 10)} />
        {f >= t0 && Array.from({ length: 8 }, (_, i) => {
          const u = ((f - t0) / 22 - i * 0.35);
          if (u < 0 || u > 1) return null;
          return <Coin key={i} x={840 + (hash(i, 7) - 0.5) * 120} y={lerp(560, 1080, u * u)} r={46} rot={f / 4 + i} />;
        })}
      </Svg>
    );
  } },
  // 4 · el trabajo lo haces tú
  { at: c("El truco"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 520, y: 1180, z: 0.8 }} b={{ x: 560, y: 1180, z: 0.9 }}
      over={<Pill x={300} y={640} big="tú" k={prog(f, c("tú"), 8)} size={110} color="#5ae6ff" />}>
      <Bay f={f} seed={4} neon="255,110,210" />
      <Car x={700} y={G} s={0.9} f={f} foam={lerp(0.3, 0.9, prog(f, c("El truco"), 60))} color={["#3a8cff", "#14306a"]} seed={5} />
      <Person x={150} y={G} s={0.7} f={f} look={CLIENTE} expr="bored" pose="point">
        <Lance f={f} on={1} color="255,170,230" />
      </Person>
    </Svg>
  ) },
  // 5 · pagas unos pocos euros por unos minutos de agua y jabón
  { at: c("Pagas"), el: (f, l, d) => {
    const tin = c("euros"), tm = c("minutos");
    const cu = prog(f, tin - 6, 10);
    const secs = f < tm ? 0 : Math.max(0, 240 - (f - tm) / FPS * 20);
    const sel = f >= c("jabón") ? 1 : f >= c("agua") ? 2 : -1;
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 920, z: 1.0 }} b={{ x: 540, y: 920, z: 1.07 }}>
        <Bay f={f} seed={5} />
        <Machine x={540} y={1820} s={1.2} f={f} big={f < tm ? "--:--" : timer(secs)} sel={sel} slot={prog(f, tin, 6) * (1 - prog(f, tin + 20, 10))} />
        {cu < 1 && <Coin x={lerp(860, 540, smooth(cu))} y={lerp(700, 962, smooth(cu))} r={52} rot={cu * 6} />}
        {f >= tin && <Sparks f={f} x={540} y={960} spread={90} n={10} />}
      </Svg>
    );
  } },
  // 6 · el cliente pone la mano de obra gratis
  { at: c("y el cliente"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 600, y: 1200, z: 0.86 }} b={{ x: 640, y: 1190, z: 0.96 }}
      over={<>
        <Pill x={540} y={600} big="mano de obra" k={prog(f, c("mano"), 10)} size={62} />
        <Pill x={540} y={740} big="0 €" small="gratis" k={prog(f, c("gratis"), 8)} size={96} color="#4af08a" />
      </>}>
      <Bay f={f} seed={6} neon="160,120,255" />
      <Car x={680} y={G} s={0.95} f={f} foam={0.85} color={["#ffb03a", "#8a4a08"]} seed={7} />
      <Person x={250} y={G} s={0.72} f={f} look={CLIENTE} expr="talk" pose="point">
        <g transform={`translate(${380 + 30 * Math.sin(f / 3)} ${-560 + 20 * Math.cos(f / 3)})`}><rect x={-60} y={-40} width={120} height={80} rx={26} fill="#ff6ab8" /><Glow x={0} y={0} r={90} color="255,140,220" k={0.5} /></g>
      </Person>
      <Sparks f={f} x={700} y={1300} spread={300} n={14} color="255,190,240" />
    </Svg>
  ) },
  // 7 · ¿cuánto le cuesta al dueño cada lavado? muy poco
  { at: c("¿Y cuánto"), el: (f, l, d) => {
    const mp = c("Muy");
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1200, z: 1.0 }} b={{ x: 540, y: 1190, z: 1.1 }}
        over={<Pill x={540} y={1740} big="muy poco" k={prog(f, mp, 8)} size={92} color="#4af08a" />}>
        <Backdrop f={f} pal={PAL.night} cy={700} seed={71} />
        <ellipse cx={540} cy={G + 10} rx={500} ry={70} fill="rgba(90,230,255,0.08)" />
        <Person x={540} y={G} s={0.85} f={f} look={DUENO} expr={f >= mp ? "smug" : "think"} pose={f >= mp ? "hips" : "chin"} />
        {f < mp && <g transform={`translate(840 760) scale(${back(prog(f, c("cuesta"), 10))})`}>
          <circle r={120} fill="rgba(22,30,42,0.9)" stroke="rgba(255,255,255,0.14)" strokeWidth={4} />
          <T x={0} y={6} size={120} color="#ffd23a">€?</T>
        </g>}
        {f >= mp && <Coin x={840} y={780} r={lerp(120, 50, smooth(prog(f, mp, 12)))} rot={f / 6} />}
      </Svg>
    );
  } },
  // 8 · agua, jabón concentrado y luz
  { at: c("Un poco"), el: (f, l, d) => {
    const items: [string, number, string][] = [["agua", c("agua", 2), "90,200,255"], ["jabón", c("jabón", 2), "255,120,210"], ["luz", c("luz"), "255,220,90"]];
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 0.96 }} b={{ x: 540, y: 1100, z: 1.04 }}>
        <Backdrop f={f} pal={PAL.night} seed={81} />
        {items.map(([name, at, col], i) => {
          const k = prog(f, at - 3, 10), x = 540, y = 680 + i * 360;
          return (
            <g key={name} opacity={clamp01(k * 2)} transform={`translate(${lerp(-60, 0, smooth(k))} 0)`}>
              <rect x={150} y={y - 140} width={780} height={280} rx={60} fill="rgba(20,28,40,0.85)" stroke={`rgba(${col},0.45)`} strokeWidth={4} />
              <g transform={`translate(310 ${y}) scale(${back(k)})`}>
                <Glow x={0} y={0} r={190} color={col} k={0.6} />
                {i === 0 && <path d="M0 -100 Q70 -10 70 30 A70 70 0 0 1 -70 30 Q-70 -10 0 -100 Z" fill="#5ac8ff" />}
                {i === 1 && <g><rect x={-60} y={-60} width={120} height={150} rx={30} fill="#ff6ab8" /><rect x={-20} y={-110} width={40} height={56} rx={10} fill="#ffd0ea" />{[0, 1, 2].map((b) => <circle key={b} cx={-50 + b * 50} cy={-130 - ((f / 2 + b * 9) % 30)} r={14} fill="rgba(255,220,250,0.7)" />)}</g>}
                {i === 2 && <path d="M20 -110 L-60 20 L0 20 L-20 110 L70 -30 L10 -30 Z" fill="#ffd23a" />}
              </g>
              <T x={470} y={y + 4} size={80} anchor="start">{name}</T>
            </g>
          );
        })}
      </Svg>
    );
  } },
  // 9 · la mayor parte de lo que pagas es beneficio
  { at: c("La mayor"), el: (f, l, d) => {
    const k = smooth(prog(f, c("beneficio") - 4, 16));
    const R = 330, a0 = -Math.PI / 2, cost = 0.22;
    const arc = (from: number, to: number) => { const p = (a: number) => `${540 + Math.cos(a) * R} ${1080 + Math.sin(a) * R}`; return `M540 1080 L${p(from)} A${R} ${R} 0 ${to - from > Math.PI ? 1 : 0} 1 ${p(to)} Z`; };
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1080, z: 0.96 }} b={{ x: 540, y: 1080, z: 1.05 }}
        over={<>
          <Pill x={300} y={1600} big="costes" k={prog(f, c("La mayor"), 10)} size={48} color="#c9ced8" />
          <Pill x={760} y={1600} big="beneficio" k={prog(f, c("beneficio"), 8)} size={64} color="#4af08a" />
        </>}>
        <Backdrop f={f} pal={PAL.teal} seed={91} />
        <Coin x={540} y={1080} r={R + 30} />
        <path d={arc(a0, a0 + 2 * Math.PI * cost)} fill="#5a6070" opacity={0.9} />
        {k > 0 && <path d={arc(a0 + 2 * Math.PI * cost + 0.02, a0 + 2 * Math.PI * lerp(cost + 0.01, 0.999, k))} fill="#2ecf7a" opacity={0.92} />}
        <Glow x={540} y={1080} r={560} color="80,240,140" k={0.5 * k} />
        <Sparks f={f} x={540} y={1100} spread={380} n={16} color="160,255,200" k={k} />
      </Svg>
    );
  } },
  // 10 · lo caro es montarlo: el terreno y las máquinas
  { at: c("Lo caro"), el: (f, l, d) => {
    const kt = prog(f, c("terreno") - 3, 12), km = prog(f, c("máquinas") - 3, 12);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 0.86 }} b={{ x: 540, y: 1150, z: 0.94 }}
        over={<Pill x={540} y={620} big="lo caro" k={prog(f, c("caro"), 8)} size={92} color="#ff6a7a" />}>
        <Backdrop f={f} pal={PAL.plum} seed={101} />
        {/* terreno */}
        <g opacity={clamp01(kt * 2)} transform={`translate(0 ${lerp(80, 0, smooth(kt))})`}>
          <path d="M80 1560 L540 1360 L1000 1560 L540 1760 Z" fill="#2a5a3a" />
          <path d="M80 1560 L540 1760 L540 1820 L80 1620 Z" fill="#1a3a24" /><path d="M1000 1560 L540 1760 L540 1820 L1000 1620 Z" fill="#12301c" />
          <path d="M150 1560 L540 1390 L930 1560 L540 1730 Z" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={5} strokeDasharray="14 14" />
          <Pill x={540} y={1880} big="terreno" k={kt} size={44} color="#9af0b0" />
        </g>
        {/* máquinas */}
        {[[360, 1520], [720, 1520]].map(([mx, my], i) => {
          const kk = clamp01(km * 1.6 - i * 0.4);
          return <g key={i} opacity={clamp01(kk * 2)} transform={`translate(0 ${lerp(-260, 0, back(kk))})`}><Machine x={mx} y={my} s={0.5} f={f} big="€" /></g>;
        })}
        {km > 0.5 && Array.from({ length: 5 }, (_, i) => {
          const u = ((f - c("máquinas")) / 26 + i * 0.2) % 1;
          return <T key={i} x={220 + i * 160} y={900 - u * 220} size={70} color={`rgba(255,106,122,${Math.sin(u * Math.PI)})`}>€</T>;
        })}
      </Svg>
    );
  } },
  // 11 · y hay trucos
  { at: c("Y hay"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 1.1 }} b={{ x: 540, y: 1100, z: 1.22 }}
      over={<Pill x={540} y={1770} big="trucos" k={prog(f, c("trucos"), 8)} size={110} color="#ff6ab8" />}>
      <Bay f={f} seed={11} neon="255,110,210" />
      <Machine x={540} y={1600} s={0.82} f={f} big="?" sel={Math.floor(f / 6) % 4} />
      <Glow x={540} y={900} r={520} color="255,110,210" k={0.35} />
    </Svg>
  ) },
  // 12 · el tiempo se acaba justo cuando estás aclarando
  { at: c("El tiempo"), el: (f, l, d) => {
    const t0 = c("El tiempo"), tend = c("aclarando") + 4;
    const secs = Math.max(0, 6 * (1 - (f - t0) / Math.max(1, tend - t0)));
    const fin = f >= tend;
    return (
      <Svg local={l} dur={d} a={{ x: 600, y: 1150, z: 0.82 }} b={{ x: 620, y: 1150, z: 0.9 }}
        over={fin ? <Pill x={540} y={640} big="¡se acabó!" k={prog(f, tend, 6)} size={80} color="#ff4a5a" /> : undefined}>
        <Bay f={f} seed={12} />
        <Car x={640} y={G} s={0.9} f={f} foam={0.6} color={["#e04a6a", "#7a1a34"]} seed={9} />
        <Person x={130} y={G} s={0.66} f={f} look={CLIENTE} expr={fin ? "shock" : "talk"} pose="point">
          <Lance f={f} on={fin ? 0 : 1} />
        </Person>
        <Machine x={980} y={G} s={0.58} f={f} big={timer(secs)} alarm={fin ? 1 : secs < 3 ? 0.6 : 0} sel={2} />
      </Svg>
    );
  } },
  // 13 · así que echas otra moneda
  { at: c("así que"), el: (f, l, d) => {
    const tc = c("moneda") - 4, cu = prog(f, tc - 10, 12);
    const refill = f >= tc + 2;
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 920, z: 1.04 }} b={{ x: 540, y: 920, z: 1.12 }}>
        <Bay f={f} seed={13} />
        <Machine x={540} y={1820} s={1.2} f={f} big={refill ? timer(120 - (f - tc) / FPS) : "0:00"} alarm={refill ? 0 : 1} sel={2} slot={prog(f, tc, 5) * (1 - prog(f, tc + 18, 8))} />
        {cu < 1 && <Coin x={lerp(880, 540, smooth(cu))} y={lerp(640, 962, smooth(cu))} r={52} rot={cu * 6} />}
        {refill && <Sparks f={f} x={540} y={960} spread={90} n={10} />}
      </Svg>
    );
  } },
  // 14 · la aspiradora se paga aparte
  { at: c("Luego"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 560, y: 1180, z: 0.84 }} b={{ x: 580, y: 1180, z: 0.94 }}
      over={<Pill x={540} y={1740} big="aparte" k={prog(f, c("aparte"), 8)} size={92} color="#ffd23a" />}>
      <Bay f={f} seed={14} neon="255,210,90" />
      <Car x={760} y={G} s={0.86} f={f} shine={0.6} color={["#3a8cff", "#14306a"]} />
      <Vacuum f={f} x={250} y={G} k={prog(f, c("aspiradora"), 10)} />
      {f >= c("paga") && <Coin x={250} y={lerp(800, 960, smooth(prog(f, c("paga"), 10)))} r={40} rot={f / 4} op={1 - prog(f, c("paga") + 10, 6)} />}
    </Svg>
  ) },
  // 15 · los ambientadores y las bayetas también
  { at: c("y los ambientadores"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1090, z: 0.96 }} b={{ x: 540, y: 1090, z: 1.04 }}>
      <Backdrop f={f} pal={PAL.night} seed={151} />
      <Shelf f={f} k={prog(f, c("ambientadores") - 4, 40)} />
    </Svg>
  ) },
  // 16 · cada vez más usan tarjetas de bono
  { at: c("Además"), el: (f, l, d) => {
    const k = prog(f, c("tarjetas") - 4, 14);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 0.96 }} b={{ x: 540, y: 1100, z: 1.06 }}>
        <Backdrop f={f} pal={PAL.night} seed={161} />
        <g opacity={clamp01(k * 2)}><Card x={540} y={lerp(1300, 1080, back(k))} s={1.1} rot={lerp(-12, -4, smooth(k)) + 2 * Math.sin(f / 12)} /></g>
        <Sparks f={f} x={540} y={1100} spread={360} n={14} color="150,220,255" k={k} />
      </Svg>
    );
  } },
  // 17 · pagas por adelantado y muchos nunca gastan todo el saldo
  { at: c("Pagas", 3), el: (f, l, d) => {
    const t0 = c("Pagas", 3), ti = prog(f, t0 + 4, 14), spent = prog(f, c("gastan"), 30);
    const saldo = lerp(20, 3.5, smooth(spent));
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 920, z: 0.98 }} b={{ x: 540, y: 920, z: 1.04 }}
        over={<Pill x={540} y={1760} big="sin gastar" k={prog(f, c("saldo"), 8)} size={80} color="#ffd23a" />}>
        <Bay f={f} seed={17} />
        <Machine x={540} y={1820} s={1.2} f={f} label="SALDO" big={`${saldo.toFixed(2).replace(".", ",")} €`} bigColor={f >= c("saldo") ? "#ffd23a" : "#5ae6ff"} />
        <g opacity={1 - prog(f, t0 + 18, 6)}><Card x={lerp(900, 560, smooth(ti))} y={lerp(1500, 960, smooth(ti))} s={0.4} rot={lerp(-30, 0, ti)} /></g>
        {f >= c("saldo") && <Glow x={540} y={760} r={420} color="255,210,90" k={0.5} />}
      </Svg>
    );
  } },
  // 18 · poca plantilla, costes bajos y clientes que vuelven cada semana
  { at: c("Poca"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 0.98 }} b={{ x: 540, y: 1100, z: 1.04 }}>
      <Backdrop f={f} pal={PAL.teal} seed={181} />
      <Check y={760} k={prog(f, c("Poca"), 10)} text="Poca plantilla" />
      <Check y={980} k={prog(f, c("costes"), 10)} text="Costes bajos" />
      <Check y={1200} k={prog(f, c("clientes"), 10)} text="Clientes fieles" />
      <g opacity={smooth(prog(f, c("semana") - 4, 10))}>
        <rect x={250} y={1380} width={580} height={130} rx={30} fill="rgba(22,30,42,0.9)" />
        {["L", "M", "X", "J", "V", "S", "D"].map((dd, i) => <g key={dd}><circle cx={310 + i * 77} cy={1445} r={30} fill={i === 5 ? "#5ae6ff" : "rgba(255,255,255,0.1)"} /><T x={310 + i * 77} y={1447} size={30} color={i === 5 ? "#05202a" : "#c9ced8"}>{dd}</T></g>)}
        <Glow x={695} y={1445} r={110} color="90,230,255" k={0.6} />
      </g>
    </Svg>
  ) },
  // 19 · ¿montarías uno? te leo en comentarios
  { at: c("¿Montarías"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1200, z: 0.8 }} b={{ x: 540, y: 1180, z: 0.92 }}
      over={<Pill x={540} y={1720} big="te leo" small="en comentarios" k={prog(f, c("Te"), 8)} size={70} color="#ff6ab8" />}>
      <Bay f={f} seed={19} neon="255,110,210" />
      <Car x={540} y={G} s={1.0} f={f} shine={1} color={["#e04a6a", "#7a1a34"]} />
      <g transform={`translate(540 760) scale(${back(prog(f, c("¿Montarías"), 12)) * (1 + 0.03 * Math.sin(f / 6))})`}>
        <text textAnchor="middle" dominantBaseline="central" fontFamily={GF} fontWeight={800} fontSize={300} fill="#fff4fb">?</text>
        <Glow x={0} y={0} r={300} color="255,110,210" k={0.7} />
      </g>
    </Svg>
  ) },
];

export const Autolavado: React.FC = () => {
  useFigtree();
  const f = useCurrentFrame();
  const p = getInputProps() as { mute?: boolean; nosubs?: boolean };
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <Scenes f={f} scenes={scenes} total={AUTOLAVADO_TOTAL} />
      <TopShade />
      {!p.nosubs && <BigSubs f={f} words={WS} />}
      {!p.mute && <Audio src={staticFile("glow/autolavado.wav")} />}
    </AbsoluteFill>
  );
};
