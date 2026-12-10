// «¿Por qué los precios acaban en 99?» — serie «¿Por qué pasa…?», estilo explainer plano.
// Voz Kokoro (em_alex) · tiempos faster-whisper → precios.json
import React from "react";
import WORDS from "./precios.json";
import { ExplainerShort, Scene, Hero, Card, Bubble, Tag, Sparkle, Shadow, C, RF, cueOf, prog, back, clamp01, lerp, hash, easeOut, FPS, Word } from "./explainer";

const W = WORDS as Word[];
const c = cueOf(W);
export const PRECIOS_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);
const T = (F: number, a: number) => (F - a) / FPS;

// ---------- escenarios ----------
const VP = { x: 540, y: 820 };
const PROD = ["#ef3e4a", "#ffd23f", "#2fc58a", "#2f6fe0", "#ff9636", "#f0388f", "#8a5cf0", "#ffffff"];
/** pasillo de supermercado en perspectiva */
export const Store: React.FC<{ dim?: number }> = ({ dim = 0 }) => {
  const shelf = (side: number) => {
    const out: React.ReactNode[] = [];
    const X0 = side < 0 ? 0 : 1080, X1 = side < 0 ? 330 : 750;
    const top = (u: number) => lerp(250, 560, u), bot = (u: number) => lerp(1500, 980, u);
    out.push(<path key="b" d={`M${X0} ${top(0)} L${X1} ${top(1)} L${X1} ${bot(1)} L${X0} ${bot(0)} Z`} fill="#d7dee8" />);
    for (let lv = 0; lv < 4; lv++) {
      for (let i = 0; i < 9; i++) {
        const u0 = i / 9 + 0.01, u1 = (i + 1) / 9 - 0.015;
        const xa = lerp(X0, X1, u0), xb = lerp(X0, X1, u1);
        const ya = (u: number) => lerp(top(u), bot(u), (lv + 1) / 4), hb = (u: number) => (bot(u) - top(u)) / 4;
        const h0 = hb(u0) * (0.55 + 0.3 * hash(i + lv * 9, side + 3)), h1 = hb(u1) * (0.55 + 0.3 * hash(i + lv * 9, side + 3));
        out.push(<path key={`p${lv}-${i}`} d={`M${xa} ${ya(u0) - 8} L${xb} ${ya(u1) - 8} L${xb} ${ya(u1) - 8 - h1} L${xa} ${ya(u0) - 8 - h0} Z`} fill={PROD[(i * 3 + lv * 5 + (side > 0 ? 2 : 0)) % PROD.length]} />);
      }
      out.push(<path key={`s${lv}`} d={`M${X0} ${lerp(top(0), bot(0), (lv + 1) / 4)} L${X1} ${lerp(top(1), bot(1), (lv + 1) / 4)}`} stroke="#9aa6b8" strokeWidth={14} />);
    }
    out.push(<path key="side" d={`M${X1} ${top(1)} L${X1} ${bot(1)}`} stroke="#b7c1cf" strokeWidth={18} />);
    return out;
  };
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#e9eef5" />
      <path d={`M0 0 H1080 L750 560 H330 Z`} fill="#c9d3e0" />
      {[0, 1, 2].map((i) => { const u = [0.25, 0.55, 0.8][i]; const y = lerp(60, 520, u), w = lerp(260, 90, u); return <rect key={i} x={540 - w / 2} y={y} width={w} height={lerp(26, 10, u)} rx={8} fill="#fffbe6" />; })}
      <rect x={330} y={560} width={420} height={420} fill="#f4f6fa" />
      <rect x={380} y={600} width={320} height={80} rx={14} fill={C.red} />
      <text x={540} y={655} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={46} fill="#fff">OFERTAS</text>
      <path d={`M0 1500 L330 980 H750 L1080 1500 V1920 H0 Z`} fill="#cdbfa8" />
      {[...Array(9)].map((_, i) => <path key={i} d={`M${330 + i * 52.5} 980 L${lerp(-700, 1780, i / 8)} 1920`} stroke="#bfae94" strokeWidth={4} />)}
      {[0, 1, 2, 3, 4].map((i) => { const y = 980 + (1920 - 980) * ((i + 1) / 6) ** 1.6; return <path key={`h${i}`} d={`M0 ${y} H1080`} stroke="#bfae94" strokeWidth={4} />; })}
      {shelf(-1)}{shelf(1)}
      {dim > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#0c1020" opacity={dim} />}
    </g>
  );
};
export const Dark: React.FC<{ f: number; spot?: string }> = ({ f, spot = "#ffd23f" }) => (
  <g>
    <defs><radialGradient id="spot" cx="0.5" cy="0.62" r="0.55"><stop offset="0" stopColor={spot} stopOpacity={0.35} /><stop offset="1" stopColor={spot} stopOpacity={0} /></radialGradient></defs>
    <rect x={0} y={0} width={1080} height={1920} fill="#1d2140" />
    <path d={`M470 0 H610 L${900 + 20 * Math.sin(f * 0.05)} 1560 H${180 + 20 * Math.sin(f * 0.05)} Z`} fill="#fff7c8" opacity={0.1} />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#spot)" />
    <rect x={0} y={1560} width={1080} height={360} fill="#151832" />
  </g>
);
export const Shop: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#f7e8de" />
    <rect x={0} y={0} width={1080} height={300} fill="#e8cfc0" />
    {[...Array(7)].map((_, i) => <rect key={i} x={i * 160} y={300} width={80} height={1100} fill="#f2ddd0" />)}
    <rect x={0} y={1400} width={1080} height={520} fill="#c99c82" />
    <rect x={0} y={1400} width={1080} height={20} fill="#b5866c" />
  </g>
);

// ---------- objetos ----------
export const Cart: React.FC<{ x: number; y: number; s?: number; full?: boolean }> = ({ x, y, s = 1, full }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Shadow x={0} y={0} w={170} />
    {full && [...Array(6)].map((_, i) => <rect key={i} x={-130 + (i % 3) * 85} y={-300 - Math.floor(i / 3) * 60} width={70} height={90} rx={10} fill={PROD[i + 1]} />)}
    <path d="M-170 -260 H170 L140 -90 H-140 Z" fill="#c7d0dc" />
    {[...Array(5)].map((_, i) => <path key={i} d={`M${-130 + i * 65} -250 L${-110 + i * 55} -100`} stroke="#a7b2c2" strokeWidth={8} />)}
    <path d="M170 -260 L230 -320 H270" stroke="#7d889a" strokeWidth={16} strokeLinecap="round" fill="none" />
    <path d="M-140 -90 L-120 -40 H130" stroke="#7d889a" strokeWidth={12} fill="none" />
    <circle cx={-100} cy={-20} r={22} fill="#3a4256" /><circle cx={110} cy={-20} r={22} fill="#3a4256" />
  </g>
);
export const Brain: React.FC<{ x: number; y: number; s?: number; f: number; mouth?: "smile" | "o" }> = ({ x, y, s = 1, f, mouth = "smile" }) => (
  <g transform={`translate(${x} ${y + 8 * Math.sin(f * 0.25)}) scale(${s})`}>
    <Shadow x={0} y={170} w={150} />
    <path d="M-180 0 Q-200 -120 -100 -150 Q-60 -200 10 -170 Q80 -210 140 -140 Q210 -100 180 0 Q200 90 110 110 Q40 150 -40 120 Q-150 130 -180 0 Z" fill="#ff9bb8" />
    <path d="M0 -160 Q-20 -60 10 40 M-110 -90 Q-60 -60 -90 0 M90 -110 Q60 -50 110 10 M-60 70 Q-10 50 30 90" stroke="#e8708f" strokeWidth={12} fill="none" strokeLinecap="round" />
    <rect x={-60} y={110} width={20} height={70} rx={10} fill="#ff9bb8" /><rect x={40} y={110} width={20} height={70} rx={10} fill="#ff9bb8" />
    <circle cx={-50} cy={-20} r={14} fill={C.text} /><circle cx={50} cy={-20} r={14} fill={C.text} />
    {mouth === "smile" ? <path d="M-30 30 Q0 55 30 30" stroke={C.text} strokeWidth={9} fill="none" strokeLinecap="round" /> : <ellipse cx={0} cy={40} rx={16} ry={20} fill={C.text} />}
  </g>
);
const Trap: React.FC<{ x: number; y: number; snap: number }> = ({ x, y, snap }) => (
  <g transform={`translate(${x} ${y})`}>
    <Shadow x={0} y={10} w={230} />
    <rect x={-220} y={-40} width={440} height={50} rx={12} fill="#d9a066" />
    <rect x={-220} y={-40} width={440} height={14} rx={7} fill="#e8b87e" />
    <g transform={`rotate(${lerp(0, 170, snap)} -150 -40)`}><path d="M-150 -40 L-150 -200 H130 V-40" stroke="#9aa3b2" strokeWidth={12} fill="none" /></g>
    <g transform="translate(60 -110) scale(0.42) rotate(-6)"><Tag x={0} y={0} price="9,99" rot={0} /></g>
  </g>
);
const Dress: React.FC<{ x: number; y: number; col: string; s?: number }> = ({ x, y, col, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -40 Q0 -70 20 -70" stroke="#6b7385" strokeWidth={8} fill="none" />
    <path d="M-110 20 L0 -40 L110 20" stroke="#6b7385" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M-60 0 L-30 -20 Q0 0 30 -20 L60 0 L50 110 L150 420 Q0 450 -150 420 L-50 110 Z" fill={col} />
    <path d="M-52 105 H52" stroke="rgba(0,0,0,0.15)" strokeWidth={14} />
  </g>
);
export const Bag: React.FC<{ x: number; y: number; col: string; s?: number }> = ({ x, y, col, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 -110 Q-30 -160 0 -160 Q30 -160 30 -110" stroke="#6b5a4a" strokeWidth={8} fill="none" />
    <path d="M-60 -110 H60 L70 0 H-70 Z" fill={col} />
  </g>
);
export const Megaphone: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -30 L160 -110 V110 L0 30 Z" fill={C.red} />
    <rect x={-40} y={-34} width={50} height={68} rx={10} fill="#e0e4ec" />
    <ellipse cx={160} cy={0} rx={22} ry={110} fill="#c22f3a" />
    <rect x={-10} y={30} width={26} height={70} rx={10} fill="#3a4256" />
  </g>
);


/** botón «Seguir» que se pulsa con un dedo y pasa a «Siguiendo ✓» */
export const Follow: React.FC<{ x: number; y: number; s?: number; t: number; tap: number }> = ({ x, y, s = 1, t, tap }) => {
  if (t <= 0) return null;
  const done = tap >= 1, press = tap > 0 && tap < 1 ? 1 - 0.08 * Math.sin(Math.PI * tap) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.3) * press})`}>
      <rect x={-250} y={-70} width={500} height={140} rx={70} fill="rgba(0,0,0,0.2)" transform="translate(0 12)" />
      <rect x={-250} y={-70} width={500} height={140} rx={70} fill={done ? "#fff" : C.red} />
      <text x={0} y={24} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={68} fill={done ? C.text : "#fff"}>{done ? "Siguiendo ✓" : "+ Seguir"}</text>
      {tap < 1.4 && <g transform={`translate(${230 - 50 * clamp01(t / 0.6)} ${150 - 70 * clamp01(t / 0.6)})`} opacity={clamp01(2 - tap * 1.4)}>
        <path d="M0 0 L0 -90 Q0 -110 20 -110 Q40 -110 40 -90 L40 -40 L90 -30 Q115 -25 110 0 L100 60 Q95 80 75 80 L20 80 Q5 80 0 60 Z" fill="#fff" />
        <path d="M0 0 L0 -90 Q0 -110 20 -110 Q40 -110 40 -90 L40 -40 L90 -30 Q115 -25 110 0 L100 60 Q95 80 75 80 L20 80 Q5 80 0 60 Z" fill="none" stroke={C.text} strokeWidth={8} strokeLinejoin="round" />
      </g>}
      {done && [...Array(6)].map((_, i) => { const a = i * Math.PI / 3, r = 280 + 40 * clamp01(tap - 1); return <Sparkle key={i} x={r * Math.cos(a)} y={r * 0.5 * Math.sin(a)} s={0.8} c={C.yellow} />; })}
    </g>
  );
};

// ---------- escenas ----------
const scenes: Scene[] = [
  // gancho: ¿por qué casi todo cuesta 9,99… y no 10?
  { at: 0, zoom: 1.08, render: (f, _d, F) => (
    <g>
      <Store />
      <Cart x={760} y={1700} s={1.1} />
      <Hero x={380} y={1720} s={1.15} f={f} armR={lerp(8, 140, prog(F, c("9,99…"), 8))} mouth={F >= c("diez") ? "o" : "smile"} brows={F >= c("diez") ? "up" : "none"} look={8} />
      <Tag x={720} y={980} s={1.05} price="9,99 €" t={T(F, c("9,99…"))} />
      {F >= c("diez") && <Bubble x={380} y={700} t={T(F, c("diez"))} tx={360} ty={900} think size={60}>¿Y por qué no <span style={{ color: C.red }}>10&nbsp;€</span>?</Bubble>}
    </g>
  ) },
  // tu cerebro cae en una trampa… y ni lo notas
  { at: c("Porque"), render: (f, _d, F) => {
    const snap = clamp01((F - c("notas.")) / 4);
    return (
      <g>
        <Store dim={0.45} />
        <Trap x={540} y={1560} snap={snap} />
        <Brain x={lerp(170, 300, clamp01(f / 50))} y={1360} s={1} f={f} mouth={snap > 0 ? "o" : "smile"} />
        <Card x={540} y={720} w={800} t={T(F, c("trampa."))} rot={-3} size={78} bg={C.red} color="#fff">🪤 TRAMPA</Card>
        {snap > 0 && <text x={760} y={1250} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={110 * back(prog(F, c("notas."), 6))} fill={C.yellow} transform="rotate(8 760 1250)">¡ZAS!</text>}
      </g>
    );
  } },
  // leemos de izquierda a derecha, la primera cifra es la que más pesa
  { at: c("Leemos"), zoom: 1.02, render: (f, _d, F) => {
    const scan = clamp01((F - c("izquierda")) / 30);
    const first = prog(F, c("primera"), 10);
    const digits = ["9", ",", "9", "9"];
    return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#26305a" />
        {[...Array(14)].map((_, i) => <circle key={i} cx={hash(i, 1) * 1080} cy={500 + hash(i, 2) * 1300} r={4 + 6 * hash(i, 3)} fill="#3a4580" />)}
        <g transform="translate(540 1050)">
          <rect x={-470} y={-230} width={940} height={420} rx={50} fill={C.yellow} />
          <rect x={-470} y={150} width={940} height={40} rx={20} fill="rgba(0,0,0,0.12)" />
          {digits.map((d, i) => {
            const isF = i === 0, x = -330 + i * 190 - (i === 1 ? 40 : 0) - (i > 1 ? 80 : 0);
            const sc = isF ? 1 + 0.45 * first : 1 - 0.3 * first;
            return <text key={i} x={x} y={90} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={300 * sc} fill={isF && first > 0 ? C.red : C.text} opacity={isF ? 1 : 1 - 0.55 * first}>{d}</text>;
          })}
          <text x={360} y={60} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={150} fill={C.text} opacity={1 - 0.55 * first}>€</text>
          {scan > 0 && scan < 1 && <g transform={`translate(${lerp(-420, 420, scan)} -300)`}><ellipse cx={0} cy={0} rx={70} ry={44} fill="#fff" /><circle cx={10} cy={0} r={24} fill={C.text} /></g>}
          {scan > 0 && <path d={`M-420 230 H${lerp(-420, 420, scan)}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />}
          {scan > 0 && <path d={`M${lerp(-420, 420, scan) - 30} 205 L${lerp(-420, 420, scan) + 10} 230 L${lerp(-420, 420, scan) - 30} 255`} stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" />}
        </g>
        {F >= c("pesa.") && <g transform={`translate(300 1500) scale(${back(prog(F, c("pesa."), 8))})`}>
          <path d="M-110 100 L-80 -40 H80 L110 100 Z" fill="#3a4256" /><circle cx={0} cy={-60} r={30} fill="none" stroke="#3a4256" strokeWidth={16} />
          <text x={0} y={70} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={70} fill="#fff">9</text>
        </g>}
        <Card x={680} y={1500} w={520} t={T(F, c("pesa."))} rot={3} size={60}>¡LA QUE MÁS <span style={{ color: C.red }}>PESA</span>!</Card>
      </g>
    );
  } },
  // así que 9,99 se queda en «nueve y pico»
  { at: c("Así"), render: (f, _d, F) => (
    <g>
      <Store />
      <Hero x={540} y={1720} s={1.2} f={f} mouth="grin" armL={30} armR={150} holdR={<g transform="scale(0.45) rotate(10)"><Tag x={0} y={-60} price="9,99" rot={0} /></g>} />
      <Bubble x={540} y={700} t={T(F, c("queda"))} tx={520} ty={920} think size={84}>«9 y pico» 🤷</Bubble>
    </g>
  ) },
  // bucle: pero hay algo más raro
  { at: c("Pero"), render: (f, _d, F) => (
    <g>
      <Dark f={f} />
      <Hero x={540} y={1640} s={1.15} f={f} mouth="flat" brows="down" look={-10 + 20 * Math.sin(f * 0.12)} armL={20} armR={20} />
      <text x={300} y={900} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={200 * back(prog(F, c("raro."), 8))} fill={C.yellow} transform="rotate(-10 300 900)">?</text>
      <text x={800} y={850} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={170 * back(prog(F, c("raro.") + 5, 8))} fill={C.pink} transform="rotate(10 800 850)">!</text>
    </g>
  ) },
  // estudio: el mismo vestido se vendió más a 39 que a 34
  { at: c("En un estudio,"), render: (f, _d, F) => {
    const g = prog(F, c("vendió"), 40);
    return (
      <g>
        <Shop />
        <rect x={120} y={560} width={840} height={18} rx={9} fill="#6b7385" />
        <Dress x={330} y={600} col={C.green} s={1.05} />
        <Dress x={750} y={600} col={C.green} s={1.05} />
        <Card x={540} y={430} w={820} t={T(F, c("estudio,"))} rot={-2} size={46} bg="#fff">📋 ESTUDIO REAL · EE. UU.</Card>
        <Tag x={330} y={1150} s={0.7} price="$39" t={T(F, c("39"))} rot={-6} />
        <Tag x={750} y={1150} s={0.7} price="$34" t={T(F, c("34."))} rot={6} bg="#fff" />
        {[...Array(Math.round(g * 5))].map((_, i) => <Bag key={i} x={230 + (i % 3) * 100} y={1560 - Math.floor(i / 3) * 130} col={[C.pink, C.orange, C.blue][i % 3]} s={0.9} />)}
        {[...Array(Math.round(clamp01((F - c("34.")) / 10) * 2))].map((_, i) => <Bag key={i} x={690 + i * 110} y={1560} col={C.grey} s={0.9} />)}
        {F >= c("vendió") && g >= 1 && <g><Sparkle x={150} y={1300} s={1.4} c={C.yellow} /><Sparkle x={500} y={1280} s={1} c={C.yellow} /></g>}
      </g>
    );
  } },
  // ¿más caro… y se vendió más?
  { at: c("¿Más caro…"), render: (f, _d, F) => (
    <g>
      <Shop />
      <Hero x={540} y={1760} s={1.15} f={f} mouth="o" brows="up" armL={20} armR={160} tilt={8 * Math.sin(f * 0.15)} />
      <Tag x={260} y={760} s={0.6} price="$39" rot={-14} t={T(F, c("¿Más caro…"))} />
      <Tag x={820} y={760} s={0.6} price="$34" rot={14} bg="#fff" t={T(F, c("¿Más caro…")) - 0.1} />
      <text x={540} y={700} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={150 * back(prog(F, c("vendió", 2), 8))} fill={C.blue}>¿¿??</text>
    </g>
  ) },
  // sí: el nueve grita «oferta», aunque no lo sea
  { at: c("Sí."), render: (f, _d, F) => {
    const shout = F >= c("grita");
    const shake = shout ? 6 * Math.sin(f * 2.1) : 0;
    return (
      <g>
        <Dark f={f} spot={C.red} />
        <g transform={`translate(${430 + shake} 1550)`}>
          <Shadow x={0} y={0} w={170} />
          <rect x={-55} y={-150} width={24} height={150} rx={12} fill={C.text} /><rect x={30} y={-150} width={24} height={150} rx={12} fill={C.text} />
          <text x={0} y={-130} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={560} fill={C.yellow}>9</text>
          <circle cx={-40} cy={-430} r={16} fill={C.text} /><circle cx={40} cy={-430} r={16} fill={C.text} />
          <path d="M-60 -470 L-15 -455 M60 -470 L15 -455" stroke={C.text} strokeWidth={10} strokeLinecap="round" />
          {shout ? <ellipse cx={0} cy={-385} rx={26} ry={22} fill={C.text} /> : <path d="M-25 -390 Q0 -375 25 -390" stroke={C.text} strokeWidth={9} fill="none" />}
          {shout && <g transform="translate(120 -330) rotate(-12)"><Megaphone x={0} y={0} s={1} /></g>}
        </g>
        {shout && <g transform={`translate(760 820) scale(${back(prog(F, c("«oferta»,"), 8))}) rotate(-6)`}>
          <path d="M0 -190 L50 -110 L150 -150 L120 -50 L220 0 L120 50 L150 150 L50 110 L0 190 L-50 110 L-150 150 L-120 50 L-220 0 L-120 -50 L-150 -150 L-50 -110 Z" fill={C.yellow} />
          <text x={0} y={22} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={68} fill={C.red}>¡OFERTA!</text>
        </g>}
        {F >= c("aunque") && <Card x={720} y={1240} w={480} t={T(F, c("aunque"))} rot={6} size={54} bg="#fff" color={C.red} style={{ border: `8px solid ${C.red}` }}>…NO LO ES ❌</Card>}
      </g>
    );
  } },
  // consejo: redondea hacia arriba
  { at: c("Así", 2), render: (f, _d, F) => {
    const flip = prog(F, c("arriba."), 10);
    return (
      <g>
        <Store />
        <Hero x={330} y={1740} s={1.1} f={f} mouth="smile" armR={150} brows="up" />
        <Tag x={720} y={1150} s={0.9} price={flip > 0.5 ? "10 €" : "9,99 €"} rot={-6} t={1} />
        <g transform={`translate(720 ${880 - 60 * flip})`} opacity={clamp01((F - c("redondea")) / 6)}>
          <path d="M0 80 V-60" stroke={C.green} strokeWidth={30} strokeLinecap="round" />
          <path d="M-60 0 L0 -70 L60 0" stroke={C.green} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        {flip > 0.5 && <Sparkle x={880} y={1000} s={1.3} c={C.yellow} />}
        <Card x={540} y={620} w={800} t={T(F, c("redondea"))} rot={-2} size={64} bg={C.green} color="#fff">✅ REDONDEA HACIA ARRIBA</Card>
      </g>
    );
  } },
  // gancho de seguir: sígueme si quieres más porqués
  { at: c("Sígueme"), zoom: 1.03, render: (f, _d, F) => {
    const tap = (F - c("porqués.")) / 12;
    return (
      <g>
        <Dark f={f} spot={C.blue} />
        <Hero x={250} y={1640} s={1.05} f={f} mouth="grin" armR={100} brows="up" look={10} />
        <Card x={540} y={720} w={940} t={T(F, c("Sígueme"))} rot={-2} size={56}>Sígueme para más <span style={{ background: C.yellow, borderRadius: 12, padding: "0 10px", whiteSpace: "nowrap" }}>¿POR QUÉ?</span> 🧠</Card>
        <Follow x={720} y={1200} s={1} t={T(F, c("quieres"))} tap={tap} />
        {["¿", "?", "¿", "?"].map((q, i) => <text key={i} x={[150, 950, 880, 120][i]} y={[1000, 950, 1350, 1300][i] + 20 * Math.sin(f * 0.1 + i)} fontFamily={RF} fontWeight={900} fontSize={110} fill={[C.yellow, C.pink, C.green, C.blue][i]} opacity={0.8}>{q}</text>)}
      </g>
    );
  } },
  // remate: compártelo con quien siempre cae en las ofertas
  { at: c("Compártelo"), render: (f, _d, F) => (
    <g>
      <Store />
      <Cart x={820} y={1700} s={1} full />
      <Hero x={250} y={1720} s={1.0} f={f} mouth="grin" armL={30} armR={120} />
      <Hero x={620} y={1730} s={1.0} f={f + 30} shirt={C.pink} long mouth="grin" armL={20} armR={150} look={10}
        holdL={<g transform="translate(0 10)"><Bag x={0} y={60} col={C.orange} s={0.8} /></g>} />
      {[0, 1, 2].map((i) => <Tag key={i} x={540 + (i - 1) * 300} y={820 + 30 * Math.sin(f * 0.1 + i)} s={0.45} price="9,99" rot={-10 + i * 10} t={T(F, c("ofertas,")) - i * 0.1} />)}
      <Follow x={540} y={1840} s={0.55} t={1} tap={2} />
      <Card x={540} y={580} w={940} t={T(F, c("Compártelo"))} rot={-2} size={52} bg={C.blue} color="#fff">📤 Pásaselo a quien cae en todas</Card>
    </g>
  ) },
];

export const PreciosExplainer: React.FC = () => (
  <ExplainerShort scenes={scenes} words={W} keys={["9,99…", "trampa.", "izquierda", "primera", "pesa.", "pico».", "raro.", "39", "34.", "caro…", "«oferta»,", "arriba.", "ofertas,"]} total={PRECIOS_TOTAL} audio="tanda6/precios.wav" />
);
