// «Cleopatra, la Luna y los mamuts» — estilo flat vector (formas planas sin contorno, paleta salvia, crema y oro).
// Voz Kokoro (explainroo, em_alex) · tiempos faster-whisper → cleopatra.json
import React from "react";
import WORDS from "./cleopatra.json";
import { StyleShort, Look, SceneDef, Figure, Label, cueOf, prog, back, clamp01, lerp, hash, easeOut, FONT, FPS, Word } from "./base";

const W = WORDS as Word[];
const c = cueOf(W);
export const CLEO_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);

const GREEN = "#2f5a3e", SAGE = "#a9bfa2", CREAM = "#f3e9d6", TERRA = "#d0805a", GOLD = "#e8b04a", SAND = "#e8c890", SANDD = "#c8a470", SKY = "#c8dcd0";
const L: Look = {
  ink: "none", lw: 0,
  sub: { fill: "#fff", stroke: GREEN, key: "#f6c25a" },
  label: { background: GREEN, color: CREAM, borderRadius: 16 }, labelHi: GOLD,
};

const Bg: React.FC<{ f: number }> = () => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1940} fill={SAGE} />
    <rect x={-10} y={-10} width={420} height={1300} fill="#9ab394" />
    <circle cx={830} cy={300} r={150} fill="#fff6e2" opacity={0.85} />
    <rect x={120} y={220} width={260} height={70} rx={35} fill="#c8d8c4" /><rect x={200} y={180} width={140} height={70} rx={35} fill="#c8d8c4" />
    <rect x={620} y={520} width={300} height={64} rx={32} fill="#bccfb8" />
    <rect x={-10} y={1250} width={1100} height={700} fill={CREAM} />
    <rect x={-10} y={1250} width={1100} height={26} fill="#e2d6bc" />
  </g>
);

const Pyramid: React.FC<{ x: number; y: number; s?: number; t?: number; build?: number }> = ({ x, y, s = 1, t = 1, build = 1 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.35)})`}>
    <defs><clipPath id={`pb${Math.round(x)}`}><rect x={-400} y={-400 * build} width={800} height={400 * build + 2} /></clipPath></defs>
    <g clipPath={`url(#pb${Math.round(x)})`}>
      <path d="M-300 0 L0 -330 L0 0 Z" fill={SAND} />
      <path d="M0 -330 L300 0 L0 0 Z" fill={SANDD} />
      {[1, 2, 3, 4].map((k) => <path key={k} d={`M${-300 + k * 60} ${-k * 66} H${300 - k * 60}`} stroke="#b89460" strokeWidth={5} opacity={0.5} />)}
    </g>
  </g>
);
const Moon: React.FC<{ x: number; y: number; s?: number; t?: number; flag?: boolean }> = ({ x, y, s = 1, t = 1, flag }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.35)})`}>
    <circle cx={0} cy={0} r={150} fill="#e6e2d6" />
    <path d="M0 -150 A150 150 0 0 1 0 150 A110 150 0 0 0 0 -150 Z" fill="#cfcabc" />
    <circle cx={-50} cy={-40} r={26} fill="#cfcabc" /><circle cx={40} cy={50} r={34} fill="#bfbaac" /><circle cx={-20} cy={80} r={16} fill="#cfcabc" />
    {flag && <g><rect x={60} y={-260} width={8} height={130} fill="#8a8a8a" /><rect x={68} y={-260} width={80} height={50} fill={TERRA} /></g>}
  </g>
);
/** Cleopatra: personaje con melena negra, diadema de oro y vestido blanco */
const Cleo: React.FC<{ x: number; y: number; s?: number; t?: number; armR?: number; armL?: number; mouth?: "smile" | "o" | "grin" | "sad" }> = ({ x, y, s = 1, t = 1, armR, armL, mouth }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${back(t / 0.35)}) translate(${-x} ${-y})`}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-96} y={-560} width={192} height={250} rx={30} fill="#1a1614" />
    </g>
    <Figure L={L} x={x} y={y} s={s} skin="#c8906a" shirt="#fbf8f0" pants="#fbf8f0" shoe={GOLD} hair="#1a1614" armR={armR} armL={armL} mouth={mouth} />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-74 -545 Q0 -575 74 -545 L74 -528 Q0 -556 -74 -528 Z" fill={GOLD} />
      <circle cx={0} cy={-560} r={14} fill="#3a8a9a" />
      <path d="M-70 -410 Q0 -360 70 -410 L74 -392 Q0 -335 -74 -392 Z" fill={GOLD} />
      <path d="M-80 -560 Q-90 -600 0 -606 Q90 -600 80 -560 L80 -520 Q0 -548 -80 -520 Z" fill="#1a1614" />
    </g>
  </g>
);
const Astro: React.FC<{ x: number; y: number; s?: number; t?: number; armR?: number }> = ({ x, y, s = 1, t = 1, armR = 150 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${back(t / 0.35)}) translate(${-x} ${-y})`}>
    <Figure L={L} x={x} y={y} s={s} skin="#f0c8a8" shirt="#f4f4f0" pants="#e8e8e2" shoe="#9a9a9a" hair="#5a4030" armR={armR} mouth="grin" />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-490} r={96} fill="#bfe0f0" opacity={0.45} />
      <path d="M-60 -540 Q-30 -580 10 -570" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.8} />
      <rect x={-60} y={-370} width={50} height={30} rx={6} fill={TERRA} />
    </g>
  </g>
);
const Mammoth: React.FC<{ x: number; y: number; s?: number; t?: number; f: number }> = ({ x, y, s = 1, t = 1, f }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.4)})`}>
    {[-150, -70, 70, 140].map((lx, i) => <rect key={i} x={lx - 32} y={-130} width={64} height={130} rx={18} fill={i % 2 ? "#6a4030" : "#7a4a36"} />)}
    <ellipse cx={0} cy={-220} rx={230} ry={150} fill="#8a5a40" />
    <path d="M-230 -220 Q-200 -380 -40 -370 Q120 -380 160 -280 Z" fill="#7a4a36" />
    <circle cx={210} cy={-280} r={110} fill="#8a5a40" />
    <ellipse cx={180} cy={-260} rx={60} ry={80} fill="#7a4a36" />
    <path d={`M300 -260 Q340 -120 ${300 + 20 * Math.sin(f * 0.15)} -40 Q${290 + 20 * Math.sin(f * 0.15)} -20 270 -50 Q300 -130 260 -230 Z`} fill="#8a5a40" />
    <path d="M260 -200 Q330 -110 400 -170 Q410 -150 390 -130 Q320 -70 250 -170 Z" fill={CREAM} />
    <circle cx={240} cy={-310} r={12} fill="#1a1614" />
  </g>
);
const Oxford: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 1 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.35)})`}>
    <rect x={-220} y={-300} width={440} height={300} fill="#d8b48a" />
    {[-160, -60, 40, 140].map((ax, i) => <path key={i} d={`M${ax} 0 V-120 Q${ax + 20} -170 ${ax + 40} -120 V0 Z`} fill={GREEN} />)}
    {[-220, 180].map((tx, i) => <g key={i}><rect x={tx} y={-470} width={40} height={470} fill="#c8a47a" /><path d={`M${tx - 6} -470 L${tx + 20} -560 L${tx + 46} -470 Z`} fill={TERRA} /></g>)}
    <rect x={-60} y={-430} width={120} height={130} fill="#c8a47a" />
    <path d="M-80 -430 L0 -540 L80 -430 Z" fill={TERRA} />
    <circle cx={0} cy={-370} r={30} fill={CREAM} />
  </g>
);
const Temple: React.FC<{ x: number; y: number; s?: number; t?: number; lake?: boolean }> = ({ x, y, s = 1, t = 1, lake }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.35)})`}>
    {lake && <ellipse cx={0} cy={10} rx={330} ry={60} fill="#7ab0b8" />}
    {[0, 1, 2, 3].map((k) => <rect key={k} x={-240 + k * 50} y={-70 - k * 70} width={480 - k * 100} height={72} fill={k % 2 ? "#c89a6a" : "#d8aa78"} />)}
    <rect x={-40} y={-290} width={80} height={290} fill="#b88a5a" />
    <rect x={-110} y={-400} width={90} height={110} fill={TERRA} /><rect x={20} y={-400} width={90} height={110} fill="#3a8a9a" />
    <rect x={-120} y={-420} width={110} height={24} fill="#8a5a3a" /><rect x={10} y={-420} width={110} height={24} fill="#8a5a3a" />
  </g>
);
const Bar: React.FC<{ x0: number; x1: number; y: number; t: number; color: string; text: string; up?: boolean }> = ({ x0, x1, y, t, color, text, up }) => t <= 0 ? null : (
  <g>
    <rect x={x0} y={y - 16} width={Math.max(0, (x1 - x0) * easeOut(t))} height={32} rx={16} fill={color} />
    <text x={(x0 + x1) / 2} y={up ? y - 44 : y + 84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={color} opacity={clamp01(t * 2 - 1)}>{text}</text>
  </g>
);
const Year: React.FC<{ x: number; y: number; t: number; text: string; size?: number; color?: string }> = ({ x, y, t, text, size = 110, color = GREEN }) => t <= 0 ? null : (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size * back(t / 0.3)} fill={color}>{text}</text>
);

// línea del tiempo: −2560 → −30 → 1969
const TX = (yr: number) => 200 + ((yr + 2560) / 4529) * 680;
const scenes: SceneDef[] = [
  // 1 gancho: Cleopatra más cerca de la Luna que de las pirámides
  { at: 0, render: (f, _d, F) => {
    const near = prog(F, c("cerca"), 14);
    return (
      <g>
        <rect x={60} y={1050} width={960} height={18} rx={9} fill={GREEN} opacity={0.5} />
        <Pyramid x={TX(-2560)} y={1040} s={0.55} t={(F - c("pirámides.")) / FPS + 0.2} />
        <Moon x={TX(1969)} y={860} s={0.95} t={(F - c("Luna")) / FPS + 0.2} flag />
        <Cleo x={lerp(540, TX(-30), near)} y={1040} s={0.95} armR={F >= c("Luna") ? 120 : 15} mouth="grin" />
        <Year x={TX(-2560)} y={1170} t={(F - c("pirámides.")) / FPS} text="2560 a. C." size={58} />
        <Year x={TX(-30)} y={1170} t={near} text="30 a. C." size={58} color={TERRA} />
        <Year x={TX(1969)} y={1170} t={(F - c("Luna")) / FPS} text="1969" size={58} />
        {F >= c("cerca") && <g opacity={near}><path d={`M${TX(-30) + 70} 470 H${TX(1969) - 40}`} stroke={GREEN} strokeWidth={14} strokeLinecap="round" /><path d={`M${TX(-2560) + 40} 380 H${TX(-30) - 70}`} stroke={TERRA} strokeWidth={14} strokeLinecap="round" />
          <text x={(TX(-30) + TX(1969)) / 2} y={440} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={GREEN}>cerca</text>
          <text x={(TX(-2560) + TX(-30)) / 2} y={350} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={TERRA}>lejos</text></g>}
      </g>
    );
  } },
  // 2 intro: y no es el dato más loco
  { at: c("Y no"), render: (f) => (
    <g>
      <g transform={`rotate(${3 * Math.sin(f * 0.6)} 540 900)`}>
        <Pyramid x={260} y={1250} s={0.6} /><Cleo x={540} y={1250} s={0.8} armL={150} armR={150} mouth="o" /><Moon x={850} y={1000} s={0.7} />
      </g>
      <Label L={L} x={540} y={360} t={f / 30} size={100} rot={-3} style={{ background: TERRA }}>¡Y HAY MÁS!</Label>
    </g>
  ) },
  // 3 cuerpo 1: 2560 a. C. → +2500 años → <2000 años
  { at: c("La Gran"), render: (f, _d, F) => {
    const tl = prog(F, c("Cleopatra", 2), 12);
    const big = 1 - tl;
    return (
      <g>
        {big > 0.01 && <g opacity={big}>
          <Pyramid x={540} y={1250} s={1.6} t={f / 30 + 0.2} />
          <Year x={540} y={420} t={(F - c("2560")) / FPS} text="2560 a. C." size={140} />
        </g>}
        {tl > 0 && <g opacity={tl}>
          <rect x={60} y={1050} width={960} height={18} rx={9} fill={GREEN} opacity={0.3} />
          <Pyramid x={TX(-2560)} y={1040} s={0.55} />
          <Cleo x={TX(-30)} y={1040} s={0.85} />
          <Bar x0={TX(-2560) - 40} x1={TX(-30) + 20} y={300} t={prog(F, c("2500"), 20)} color={TERRA} text="+2500 años" up />
          <Astro x={TX(1969)} y={1040} s={0.85} t={(F - c("Neil")) / FPS} />
          <Bar x0={TX(-30) - 20} x1={TX(1969) + 40} y={440} t={prog(F, c("menos"), 20)} color={GREEN} text="< 2000 años" up />
        </g>}
      </g>
    );
  } },
  // 4 bucle: lo de los mamuts es peor
  { at: c("Pero lo"), render: (f, _d, F) => (
    <g>
      <Mammoth x={480} y={1250} s={1.3} t={(F - c("mamuts")) / FPS + 0.2} f={f} />
      <Year x={760} y={460} t={(F - c("peor.")) / FPS} text="¡¡!!" size={200} color={TERRA} />
    </g>
  ) },
  // 5 cuerpo 2: mientras se construían las pirámides, había mamuts en una isla del Ártico
  { at: c("Mientras"), render: (f, _d, F) => {
    const isl = prog(F, c("todavía"), 14);
    return (
      <g>
        <rect x={-10} y={-10} width={1100} height={640} fill={SKY} />
        <Pyramid x={540} y={600} s={1.1} build={clamp01(f / 50)} />
        {[0, 1, 2].map((k) => <rect key={k} x={180 + k * 70 + ((f * 3 + k * 40) % 120)} y={560 - k * 6} width={50} height={36} fill={SANDD} />)}
        <rect x={-10} y={630} width={1100} height={16} fill={GREEN} />
        <g opacity={isl}>
          <rect x={-10} y={646} width={1100} height={604} fill="#d8e8f0" />
          <path d="M120 1180 Q200 1000 540 990 Q880 1000 960 1180 Z" fill="#f8fbff" />
          <Mammoth x={540} y={1120} s={0.7} t={isl} f={f} />
          {[...Array(20)].map((_, i) => <circle key={i} cx={(hash(i, 1) * 1080 + f * 1.5) % 1080} cy={660 + ((hash(i, 2) * 560 + f * 4) % 560)} r={7} fill="#fff" />)}
        </g>
        <Label L={L} x={540} y={760} t={(F - c("Ártico.")) / FPS} size={80} rot={-2} style={{ background: "#3a8a9a" }}>❄ ÁRTICO</Label>
        <Rect4 F={F} />
      </g>
    );
  } },
  // 6 bucle: ¿más antiguo que el Imperio azteca?
  { at: c("¿Y sabes"), render: (f, _d, F) => (
    <g>
      <Temple x={540} y={1250} s={1.3} t={(F - c("Imperio")) / FPS + 0.3} />
      <Year x={540} y={420} t={f / 30} text="?" size={300} color={TERRA} />
    </g>
  ) },
  // 7 cuerpo 3: Oxford 1096 · Tenochtitlan 1325
  { at: c("La Universidad"), render: (f, _d, F) => (
    <g>
      <Oxford x={290} y={1250} s={0.9} t={f / 30 + 0.2} />
      <Year x={290} y={620} t={(F - c("1096.")) / FPS} text="1096" size={120} />
      <Temple x={800} y={1250} s={0.75} t={(F - c("Tenochtitlan,")) / FPS} lake />
      <Year x={800} y={620} t={(F - c("fundó")) / FPS} text="1325" size={120} color={TERRA} />
      <Bar x0={290} x1={800} y={380} t={prog(F, c("200"), 20)} color={GREEN} text="+200 años" up />
    </g>
  ) },
  // 8 remate: la historia está más apretada · compártelo
  { at: c("La historia"), render: (f, _d, F) => {
    const sq = easeOut(prog(F, c("apretada"), 20));
    const xs = [-2560, -2000, -30, 1096, 1325, 1969].map((y, i) => lerp(110 + i * 172, 540 + (110 + i * 172 - 540) * 0.6, sq));
    return (
      <g>
        <rect x={lerp(60, 250, sq)} y={1050} width={lerp(960, 580, sq)} height={18} rx={9} fill={GREEN} opacity={0.5} />
        <Pyramid x={xs[0]} y={1040} s={0.4} />
        <Mammoth x={xs[1]} y={1040} s={0.3} f={f} />
        <Cleo x={xs[2]} y={1040} s={0.6} />
        <Oxford x={xs[3]} y={1040} s={0.35} />
        <Temple x={xs[4]} y={1040} s={0.3} />
        <Moon x={xs[5]} y={930} s={0.45} />
        {F >= c("Compártelo") && <Label L={L} x={540} y={520} t={(F - c("Compártelo")) / FPS} size={66} rot={-2} style={{ background: TERRA }}>📤 Compártelo y dile que…</Label>}
      </g>
    );
  } },
];
/** marco de separación entre las dos mitades (pirámides arriba, Ártico abajo) */
const Rect4: React.FC<{ F: number }> = () => null;

export const CleopatraFlat: React.FC = () => <StyleShort L={L} Bg={Bg} scenes={scenes} words={W} keys={["Luna", "pirámides.", "mamuts", "Ártico.", "Oxford.", "azteca?", "apretada"]} total={CLEO_TOTAL} audio="tanda4/cleopatra.wav" />;
