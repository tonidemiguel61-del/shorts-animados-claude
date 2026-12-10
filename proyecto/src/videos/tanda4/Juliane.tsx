// «La chica que cayó de un avión y sobrevivió» (Juliane Koepcke, 1971) — estilo cartoon (contorno negro grueso, colores planos saturados).
// Voz Kokoro (explainroo, em_alex) · tiempos faster-whisper → juliane.json
import React from "react";
import WORDS from "./juliane.json";
import { StyleShort, Look, SceneDef, Figure, FigProps, Label, st, cueOf, prog, back, clamp01, lerp, hash, easeOut, FONT, FPS, Word } from "./base";

const W = WORDS as Word[];
const c = cueOf(W);
export const JULIANE_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);

const INK = "#141018", YEL = "#ffe23a", RED = "#f0303a", CYAN = "#29c6e6", PINK = "#ff2f9a", LIME = "#a8e83a", GREEN = "#43c84a", GREEND = "#2a9a3a", ORANGE = "#ff8c1a", SKY = "#5ec8ff";
const L: Look = {
  ink: INK, lw: 1.05,
  sub: { fill: "#fff", stroke: INK, key: YEL, sw: 14 },
  label: { background: YEL, color: INK, border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 12px 0 ${INK}` }, labelHi: RED,
};
const S = st(L), S2 = st(L, 0.6);

const Sky: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1940} fill={SKY} />
    {[0, 1, 2, 3].map((i) => { const x = ((i * 330 - f * (0.6 + 0.2 * i)) % 1400 + 1400) % 1400 - 200; const y = 200 + i * 260;
      return <g key={i} transform={`translate(${x} ${y})`}><path d="M-120 40 Q-130 -20 -70 -30 Q-50 -90 20 -70 Q80 -100 110 -30 Q160 -20 150 40 Z" fill="#fff" {...S2} /></g>; })}
  </g>
);
const Jungle: React.FC<{ f: number; dark?: boolean }> = ({ f, dark }) => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1940} fill={dark ? "#1f6a3a" : "#7ad85a"} />
    {[...Array(7)].map((_, i) => <g key={i} transform={`translate(${i * 170 - 20} ${150 + 40 * (i % 2)})`}>
      <rect x={-22} y={0} width={44} height={1200} fill="#8a5a2a" {...S2} />
      <ellipse cx={0} cy={0} rx={140} ry={110} fill={i % 2 ? GREEN : GREEND} {...S} />
    </g>)}
    {[...Array(9)].map((_, i) => { const x = i * 130, sw = 6 * Math.sin(f * 0.08 + i);
      return <path key={i} d={`M${x} 1260 Q${x + 30 + sw} 1120 ${x + 90 + sw} 1060 Q${x + 50} 1150 ${x + 70} 1260 Z`} fill={i % 2 ? LIME : GREEN} {...S2} />; })}
    <rect x={-10} y={1250} width={1100} height={680} fill={dark ? "#4a3018" : "#9a6a3a"} />
    {dark && <rect x={-10} y={-10} width={1100} height={1940} fill="#0a1a10" opacity={0.25} />}
  </g>
);

/** Juliane: melena rubia, vestido amarillo; shoe = 1 (un solo zapato); sling = brazo vendado */
const Girl: React.FC<Partial<FigProps> & { x: number; y: number; shoe1?: boolean; sling?: boolean }> = ({ x, y, s = 1, shoe1, sling, ...p }) => (
  <g>
    <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-80 -520 Q-100 -400 -70 -330 L70 -330 Q100 -400 80 -520 Z" fill="#f2c640" {...S} /></g>
    <Figure L={L} x={x} y={y} s={s} skin="#ffd0b0" shirt={YEL} pants="#ffd0b0" shoe={PINK} hair="#f2c640" mouth="smile" {...p} />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {shoe1 && <ellipse cx={-36} cy={-4} rx={30} ry={16} fill="#ffd0b0" {...S2} />}
      {sling && <path d="M-60 -410 L40 -300 L70 -330" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" />}
      <path d="M-50 -560 Q0 -600 50 -560" fill="none" stroke={PINK} strokeWidth={14} strokeLinecap="round" />
    </g>
  </g>
);
const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number; split?: number; faces?: boolean }> = ({ x, y, s = 1, rot = 0, split = 0, faces }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <g transform={`translate(${-60 * split} ${40 * split}) rotate(${-12 * split})`}>
      <path d="M-420 -10 Q-430 -80 -340 -80 L0 -80 L0 80 L-340 80 Q-430 70 -420 -10 Z" fill="#fff" {...S} />
      <path d="M-380 -80 L-430 -200 L-340 -200 L-280 -80 Z" fill={RED} {...S} />
      <path d="M-160 40 L-260 220 L-180 220 L-60 40 Z" fill="#dfe6ee" {...S} />
      {[...Array(4)].map((_, i) => <circle key={i} cx={-300 + i * 70} cy={-20} r={20} fill={CYAN} {...S2} />)}
    </g>
    <g transform={`translate(${80 * split} ${-30 * split}) rotate(${10 * split})`}>
      <path d="M0 -80 L320 -80 Q440 -70 450 0 Q440 70 320 80 L0 80 Z" fill="#fff" {...S} />
      <path d="M380 -40 Q430 -30 440 0 L360 0 Z" fill={CYAN} {...S2} />
      <path d="M60 40 L-20 220 L60 220 L180 40 Z" fill="#dfe6ee" {...S} />
      {[...Array(4)].map((_, i) => <circle key={i} cx={40 + i * 70} cy={-20} r={20} fill={CYAN} {...S2} />)}
      {faces && <g><circle cx={110} cy={-20} r={20} fill="#ffd0b0" /><circle cx={180} cy={-20} r={20} fill="#ffd0b0" /><path d="M95 -40 Q110 -55 125 -40" stroke="#f2c640" strokeWidth={10} fill="none" /><path d="M165 -40 Q180 -55 195 -40" stroke="#7a4a2a" strokeWidth={10} fill="none" /></g>}
    </g>
  </g>
);
const Seat: React.FC<{ x: number; y: number; s?: number; rot?: number; girl?: boolean; f?: number }> = ({ x, y, s = 1, rot = 0, girl = true, f = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-330} width={220} height={300} rx={40} fill="#3a6ad0" {...S} />
    <rect x={-130} y={-60} width={260} height={90} rx={30} fill="#2a4ab0" {...S} />
    {girl && <g transform="translate(0 40) scale(0.62)">
      <Girl x={0} y={0} armL={150 + 15 * Math.sin(f * 0.5)} armR={150 + 15 * Math.cos(f * 0.5)} mouth="o" />
    </g>}
    <path d="M-120 -120 H120" stroke={INK} strokeWidth={12} />
  </g>
);
const Bolt: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * back(t / 0.2)})`}>
    <path d="M0 0 L-60 160 L10 150 L-50 330 L110 110 L30 120 L80 0 Z" fill={YEL} {...S} />
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s?: number; dark?: boolean }> = ({ x, y, s = 1, dark }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-200 60 Q-220 -30 -120 -40 Q-100 -130 0 -110 Q90 -150 140 -50 Q230 -40 210 60 Z" fill={dark ? "#5a5a7a" : "#fff"} {...S} /></g>
);
const Big: React.FC<{ x: number; y: number; t: number; text: string; size?: number; col?: string; rot?: number }> = ({ x, y, t, text, size = 130, col = YEL, rot = -4 }) => t <= 0 ? null : (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size * back(t / 0.3)} fill={col} stroke={INK} strokeWidth={16} paintOrder="stroke" transform={`rotate(${rot} ${x} ${y})`}>{text}</text>
);
const Dad: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <Figure L={L} x={x} y={y} s={s} skin="#ffd0b0" shirt="#e8e0c0" coat="#c8a878" pants="#6a5a40" hair="#8a6a4a" glasses mustache hat="cap" hatColor="#c8a878" armR={110} mouth="smile" />
);

const scenes: SceneDef[] = [
  // 1 gancho: cayó de un avión a 3 km… y sobrevivió
  { at: 0, render: (f, _d, F) => {
    const fall = prog(F, c("cayó"), 50);
    const land = F >= c("sobrevivió.");
    return (
      <g>
        <Plane x={lerp(300, 1500, f / 120)} y={260} s={0.55} />
        {!land && <Seat x={540 + 40 * Math.sin(f * 0.2)} y={lerp(520, 1000, fall)} rot={14 * Math.sin(f * 0.25)} s={0.8} f={f} />}
        {!land && <g><path d="M900 300 V1200" stroke={INK} strokeWidth={8} /><path d="M870 300 H930 M870 1200 H930" stroke={INK} strokeWidth={8} /><Big x={930} y={780} t={(F - c("tres")) / FPS} text="3 km" size={110} rot={-90} /></g>}
        {land && <g>
          <rect x={-10} y={1180} width={1100} height={760} fill={GREEN} />
          <Seat x={540} y={1250} s={0.95} f={0} girl={false} />
          <Girl x={540} y={1250} s={0.85} armL={160} armR={160} mouth="grin" />
          <Big x={540} y={430} t={(F - c("sobrevivió.")) / FPS} text="¡VIVA!" size={170} />
        </g>}
      </g>
    );
  } },
  // 2 intro: y lo peor vino después
  { at: c("Y lo"), render: (f) => (
    <g>
      <Jungle f={f} dark />
      <Girl x={540} y={1250} s={0.9} mouth="o" armL={40} armR={40} />
      <Big x={300} y={520} t={f / 30} text="?" size={220} col={CYAN} />
      <Big x={780} y={480} t={(f - 6) / 30} text="!" size={240} col={RED} rot={6} />
    </g>
  ) },
  // 3 cuerpo 1: Perú 1971, un rayo parte el avión, cae atada a su asiento sobre la selva
  { at: c("Perú,"), render: (f, _d, F) => {
    const bolt = F >= c("rayo"), split = clamp01((F - c("partió")) / 12);
    const falling = F >= c("cayó",2);
    if (falling) {
      const t = prog(F, c("cayó",2), 55);
      return (
        <g>
          <rect x={-10} y={lerp(1900, 1100, t)} width={1100} height={900} fill={GREEND} />
          {[...Array(9)].map((_, i) => <ellipse key={i} cx={i * 130} cy={lerp(1900, 1110, t)} rx={110} ry={70} fill={i % 2 ? GREEN : GREEND} {...S} />)}
          {[...Array(6)].map((_, i) => <path key={`w${i}`} d={`M${120 + i * 170} ${((i * 300 - f * 30) % 1900 + 1900) % 1900} v-140`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />)}
          <Seat x={540 + 30 * Math.sin(f * 0.2)} y={760} rot={18 * Math.sin(f * 0.22)} s={0.9} f={f} />
          <Label L={L} x={540} y={250} t={(F - c("selva.")) / FPS} size={90} rot={-3} style={{ background: LIME }}>🌴 LA SELVA</Label>
        </g>
      );
    }
    return (
      <g>
        {!bolt && <Label L={L} x={540} y={230} t={f / 30} size={96} rot={-3}>PERÚ · <span style={{ color: RED }}>1971</span></Label>}
        {bolt && <Cloud x={420} y={380} s={1.3} dark />}
        <Plane x={560} y={700 + 10 * Math.sin(f * 0.2)} s={1} split={split} faces={!bolt} rot={split * 8} />
        <Bolt x={500} y={420} s={1} t={(F - c("rayo")) / FPS} />
        {F >= c("Juliane") && !bolt && <Label L={L} x={540} y={1060} t={(F - c("Juliane")) / FPS} size={70} rot={2} style={{ background: "#fff" }}>Juliane, <span style={{ color: RED }}>17 años</span></Label>}
        {split > 0 && [...Array(10)].map((_, i) => <rect key={i} x={540 + (hash(i, 1) - 0.5) * 600 * split} y={700 + (hash(i, 2) - 0.3) * 500 * split} width={24} height={24} fill={i % 2 ? ORANGE : YEL} {...S2} transform={`rotate(${f * 10 + i * 30} ${540 + (hash(i, 1) - 0.5) * 600 * split} ${700 + (hash(i, 2) - 0.3) * 500 * split})`} />)}
      </g>
    );
  } },
  // 4 bucle + 5: sobrevivir no bastaba · despertó sola, herida, con un solo zapato
  { at: c("Pero"), render: (f, _d, F) => {
    const awake = F >= c("Despertó");
    return (
      <g>
        <Jungle f={f} />
        <Seat x={250} y={1250} s={0.8} girl={false} rot={-20} />
        <Girl x={600} y={1250} s={0.95} blink={!awake} mouth={awake ? "sad" : "flat"} armL={awake ? 20 : 10} armR={awake ? 60 : 10} shoe1={F >= c("zapato.")} sling={F >= c("herida")} />
        {!awake && <Big x={540} y={480} t={f / 30} text="¿Y AHORA?" size={120} col={YEL} />}
        {awake && <Label L={L} x={760} y={420} t={(F - c("sola,")) / FPS} size={80} rot={4} style={{ background: "#fff" }}>SOLA</Label>}
        {F >= c("zapato.") && <g transform={`translate(560 1240) scale(${back(prog(F, c("zapato."), 8))})`}><circle cx={0} cy={0} r={90} fill="none" stroke={RED} strokeWidth={12} strokeDasharray="30 16" /></g>}
        {F >= c("zapato.") && <Big x={300} y={720} t={(F - c("zapato.")) / FPS} text="1 👟" size={120} col="#fff" />}
      </g>
    );
  } },
  // 6 bucle + 7: ¿cómo salió? el padre: sigue el agua · sigue un arroyo · leñadores
  { at: c("¿Cómo"), render: (f, _d, F) => {
    const walk = F >= c("Siguió");
    if (walk) {
      const found = F >= c("leñadores");
      const day = Math.floor(clamp01((F - c("Siguió")) / 60) * 8);
      return (
        <g>
          <Jungle f={f} />
          <path d={`M-10 1300 Q300 1250 540 1310 T1090 1290 V1420 H-10 Z`} fill={CYAN} {...S2} />
          {[...Array(6)].map((_, i) => <path key={i} d={`M${((i * 200 + f * 4) % 1200) - 100} 1350 q20 -12 40 0`} stroke="#fff" strokeWidth={6} fill="none" />)}
          {!found && <Girl x={lerp(200, 640, clamp01((F - c("Siguió")) / 70))} y={1250} s={0.85} run={f} runAmt={0.5} armL={30} armR={30} mouth="flat" shoe1 sling />}
          {!found && <g>{[...Array(day)].map((_, i) => <text key={i} x={180 + i * 100} y={300} textAnchor="middle" fontSize={80}>{i % 2 ? "🌙" : "☀️"}</text>)}</g>}
          {!found && <Big x={540} y={460} t={(F - c("días,")) / FPS} text="DÍAS…" size={110} col="#fff" />}
          {found && <g>
            <g transform="translate(900 1250) scale(0.8)"><rect x={-180} y={-260} width={360} height={260} fill={ORANGE} {...S} /><path d="M-220 -250 L0 -420 L220 -250 Z" fill={RED} {...S} /><rect x={-50} y={-140} width={100} height={140} fill="#7a4a2a" {...S2} /></g>
            <Figure L={L} x={560} y={1250} s={0.8} flip skin="#c88a64" shirt={RED} pants="#3a4a8a" hair="#2a1a14" hat="cap" hatColor={GREEND} armR={150} mouth="grin" />
            <Girl x={240} y={1250} s={0.85} armL={150} armR={150} mouth="grin" shoe1 sling />
            <Big x={600} y={520} t={(F - c("encontraron.")) / FPS} text="¡A SALVO!" size={140} col={LIME} />
          </g>}
        </g>
      );
    }
    return (
      <g>
        <Jungle f={f} />
        <Girl x={260} y={1250} s={0.8} mouth="o" sling shoe1 />
        {F < c("su",3) && <Big x={600} y={560} t={f / 30} text="???" size={170} col={CYAN} />}
        {F >= c("su",3) && <g transform={`translate(700 640) scale(${back(prog(F, c("su",3), 10))})`}>
          <ellipse cx={0} cy={0} rx={330} ry={300} fill="#fff" {...S} />
          <circle cx={-250} cy={330} r={30} fill="#fff" {...S2} /><circle cx={-310} cy={420} r={18} fill="#fff" {...S2} />
          <path d="M-280 160 Q-100 120 0 170 T280 150" fill="none" stroke={CYAN} strokeWidth={34} strokeLinecap="round" />
          <g transform="translate(-40 150) scale(0.5)"><Dad x={0} y={0} /></g>
          {F >= c("sigue") && <text x={0} y={-170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={INK}>SIGUE EL AGUA 💧</text>}
        </g>}
      </g>
    );
  } },
  // 8 remate: única superviviente · compártelo
  { at: c("Fue"), render: (f, _d, F) => (
    <g>
      <Sky f={f} />
      <rect x={-10} y={1250} width={1100} height={700} fill={GREEN} />
      <Girl x={540} y={1250} s={0.9} armL={160} armR={160} mouth="grin" />
      {[...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2 + f * 0.04; return <path key={i} transform={`translate(${540 + 330 * Math.cos(a)} ${880 + 300 * Math.sin(a)}) scale(${0.9 + 0.3 * Math.sin(f * 0.3 + i)})`} d="M0 -34 L10 -10 L34 0 L10 10 L0 34 L-10 10 L-34 0 L-10 -10 Z" fill={YEL} {...S2} />; })}
      <Label L={L} x={540} y={250} t={(F - c("única")) / FPS} size={84} rot={-3}>LA <span style={{ color: RED }}>ÚNICA</span> SUPERVIVIENTE</Label>
      {F >= c("Compártelo") && <Label L={L} x={540} y={520} t={(F - c("Compártelo")) / FPS} size={62} rot={-2} style={{ background: CYAN }}>📤 Compártelo y dile que…</Label>}
    </g>
  ) },
];

export const JulianeCartoon: React.FC = () => <StyleShort L={L} Bg={Sky} scenes={scenes} words={W} keys={["avión", "sobrevivió.", "1971.", "rayo", "selva.", "zapato.", "agua.", "leñadores", "única"]} total={JULIANE_TOTAL} audio="tanda4/juliane.wav" />;
