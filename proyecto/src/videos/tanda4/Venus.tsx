// «Un día en Venus» — estilo pixel art 16 bits (espacio synthwave). Se renderiza sin subtítulos (NOSUBS=1);
// luego ffmpeg lo pixela a 216×384 y quema los subtítulos ASS a esa resolución (videos/17-un-dia-en-venus/herramientas/pixelar.sh).
// Voz Kokoro (explainroo, em_alex) · tiempos faster-whisper → venus.json
import React from "react";
import WORDS from "./venus.json";
import { StyleShort, Look, SceneDef, Figure, Label, st, cueOf, prog, back, clamp01, lerp, hash, easeOut, FONT, FPS, Word } from "./base";

const W = WORDS as Word[];
const c = cueOf(W);
export const VENUS_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);

const INK = "#0a0620", CYAN = "#3fe0ff", PINK = "#ff4fc8", YEL = "#ffe04a", VEN = "#f0b04a", VEND = "#c87a2a", RED = "#ff4a3a";
const L: Look = {
  ink: INK, lw: 1.3,
  sub: { fill: "#fff", stroke: INK, key: YEL },
  label: { background: "#1a0e3a", color: "#fff", border: `8px solid ${CYAN}`, borderRadius: 0, boxShadow: `10px 10px 0 ${PINK}` }, labelHi: YEL,
};
const S = st(L), S2 = st(L, 0.6);

const Space: React.FC<{ f: number }> = ({ f }) => (
  <g shapeRendering="crispEdges">
    <rect x={-10} y={-10} width={1100} height={1940} fill="#1a0e3a" />
    <rect x={-10} y={1300} width={1100} height={640} fill="#140a30" />
    {[...Array(70)].map((_, i) => {
      const on = (i + Math.floor(f / 10)) % 7 !== 0;
      const sz = hash(i, 3) > 0.85 ? 18 : 10;
      return on ? <rect key={i} x={Math.floor(hash(i, 1) * 108) * 10} y={Math.floor(hash(i, 2) * 190) * 10} width={sz} height={sz} fill={i % 9 === 0 ? PINK : i % 5 === 0 ? CYAN : "#fff8d0"} /> : null;
    })}
  </g>
);

/** planeta con bandas; face = carita; spin desplaza las bandas (gira); dir = sentido */
const Planet: React.FC<{ x: number; y: number; r: number; col: string; band: string; f?: number; spin?: number; face?: "happy" | "wow" | "hot" | "wink"; t?: number; earth?: boolean }> =
  ({ x, y, r, col, band, f = 0, spin = 0, face, t = 1, earth }) => {
  if (t <= 0) return null;
  const id = `pl${Math.round(x)}${Math.round(y)}${Math.round(r)}`;
  const off = ((f * spin) % (r * 2) + r * 2) % (r * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${back(t / 0.35)})`}>
      <defs><clipPath id={id}><circle cx={0} cy={0} r={r} /></clipPath></defs>
      <circle cx={0} cy={0} r={r} fill={col} />
      <g clipPath={`url(#${id})`} shapeRendering="crispEdges">
        {earth ? [...Array(4)].map((_, i) => <rect key={i} x={-r * 2 + off + ((i * r * 0.9) % (r * 2)) - r} y={-r * 0.6 + i * r * 0.35} width={r * 0.7} height={r * 0.3} fill="#3ac870" />)
          .concat([...Array(4)].map((_, i) => <rect key={`b${i}`} x={off + ((i * r * 0.9) % (r * 2)) - r} y={-r * 0.6 + i * r * 0.35} width={r * 0.7} height={r * 0.3} fill="#3ac870" />))
          : [...Array(5)].map((_, i) => <rect key={i} x={-r} y={-r + i * r * 0.42 + r * 0.1} width={r * 2} height={r * 0.16} fill={band} />)}
        {!earth && [...Array(6)].map((_, i) => <rect key={`s${i}`} x={((i * r * 0.7 + off) % (r * 2.4)) - r * 1.2} y={-r * 0.5 + (i % 3) * r * 0.4} width={r * 0.3} height={r * 0.1} fill={band} opacity={0.8} />)}
        <rect x={r * 0.3} y={-r} width={r * 0.8} height={r * 2} fill={INK} opacity={0.18} />
      </g>
      <circle cx={0} cy={0} r={r} fill="none" {...S} />
      {face && (
        <g shapeRendering="crispEdges" fill={INK}>
          {face === "wink" ? <rect x={-r * 0.38} y={-r * 0.12} width={r * 0.2} height={r * 0.06} /> : <rect x={-r * 0.36} y={-r * 0.2} width={r * 0.12} height={r * (face === "wow" ? 0.22 : 0.16)} />}
          <rect x={r * 0.2} y={-r * 0.2} width={r * 0.12} height={r * (face === "wow" ? 0.22 : 0.16)} />
          {face === "wow" || face === "hot" ? <rect x={-r * 0.1} y={r * 0.12} width={r * 0.2} height={r * 0.22} fill="#7a1a30" /> : <path d={`M${-r * 0.2} ${r * 0.12} h${r * 0.08} v${r * 0.08} h${r * 0.24} v${-r * 0.08} h${r * 0.08} v${r * 0.16} h${-r * 0.4} Z`} />}
          {face === "hot" && <rect x={r * 0.45} y={-r * 0.45} width={r * 0.08} height={r * 0.16} fill={CYAN} />}
        </g>
      )}
    </g>
  );
};
const Sun: React.FC<{ x: number; y: number; r: number; f: number; t?: number }> = ({ x, y, r, f, t = 1 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${back(t / 0.35)})`} shapeRendering="crispEdges">
    {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; const d = r + 30 + 10 * ((Math.floor(f / 6) + i) % 2); return <rect key={i} x={d * Math.cos(a) - 14} y={d * Math.sin(a) - 14} width={28} height={28} fill={YEL} />; })}
    <circle cx={0} cy={0} r={r} fill={YEL} {...S} />
    <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.25} fill="#fff8c0" />
  </g>
);
/** flecha de giro alrededor de un planeta (dir 1 = antihorario visto desde arriba → izquierda a derecha por delante) */
const SpinArrow: React.FC<{ x: number; y: number; r: number; dir: number; col: string; f: number; t?: number }> = ({ x, y, r, dir, col, f, t = 1 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${back(t / 0.3)})`}>
    <path d={`M${-r * 1.2} 0 A${r * 1.2} ${r * 0.35} 0 0 0 ${r * 1.2} 0`} fill="none" stroke={col} strokeWidth={22} strokeDasharray="60 30" strokeDashoffset={-dir * f * 4} />
    <path d={dir > 0 ? `M${r * 1.2 + 34} -10 L${r * 1.2} 50 L${r * 1.2 - 40} -10 Z` : `M${-r * 1.2 - 34} -10 L${-r * 1.2} 50 L${-r * 1.2 + 40} -10 Z`} fill={col} {...S2} />
  </g>
);
const Big: React.FC<{ x: number; y: number; t: number; text: string; size?: number; col?: string }> = ({ x, y, t, text, size = 120, col = YEL }) => t <= 0 ? null : (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size * back(t / 0.3)} fill={col} stroke={INK} strokeWidth={16} paintOrder="stroke">{text}</text>
);
const Astro: React.FC<{ x: number; y: number; s?: number; mouth?: "o" | "grin" | "sad"; armL?: number; armR?: number }> = ({ x, y, s = 1, mouth = "o", armL = 30, armR = 30 }) => (
  <g>
    <Figure L={L} x={x} y={y} s={s} skin="#f0b088" shirt="#e8e8f0" pants="#d0d0e0" shoe="#5a5a7a" hair="#3a2418" mouth={mouth} armL={armL} armR={armR} />
    <g transform={`translate(${x} ${y}) scale(${s})`}><circle cx={0} cy={-490} r={100} fill={CYAN} opacity={0.3} {...S} /><rect x={-60} y={-560} width={30} height={30} fill="#fff" opacity={0.8} /></g>
  </g>
);
const Surface: React.FC<{ f: number }> = ({ f }) => (
  <g shapeRendering="crispEdges">
    <rect x={-10} y={-10} width={1100} height={1300} fill="#5a1a2a" />
    {[...Array(6)].map((_, i) => <rect key={i} x={-10} y={i * 110} width={1100} height={110} fill={["#3a1030", "#4a1430", "#5a1a2a", "#6a2228", "#7a2a24", "#8a3420"][i]} />)}
    <rect x={-10} y={1000} width={1100} height={300} fill="#b8602a" />
    {[...Array(12)].map((_, i) => <rect key={i} x={Math.floor(hash(i, 1) * 100) * 10} y={1040 + Math.floor(hash(i, 2) * 22) * 10} width={60 + 40 * hash(i, 3)} height={20} fill="#8a4020" />)}
    <path d="M-10 1000 L120 900 L240 960 L380 870 L520 1000 Z" fill="#8a3a20" {...S2} />
    <path d="M600 1000 L760 880 L880 940 L1090 860 V1000 Z" fill="#8a3a20" {...S2} />
    {[...Array(10)].map((_, i) => <rect key={`h${i}`} x={(i * 113 + f * 3) % 1100} y={1120 + (i % 3) * 50} width={40} height={8} fill="#ffb060" opacity={0.6} />)}
  </g>
);

const scenes: SceneDef[] = [
  // 1 gancho: en Venus un día dura más que un año
  { at: 0, render: (f, _d, F) => (
    <g>
      <Planet x={540} y={760} r={330} col={VEN} band={VEND} f={f} spin={0.6} face="happy" />
      {F >= c("año.") && <Label L={L} x={540} y={300} t={(F - c("año.")) / FPS} size={90} rot={0}>1 DÍA <span style={{ color: YEL }}>&gt;</span> 1 AÑO</Label>}
    </g>
  ) },
  // 2 intro: y eso no es lo más raro
  { at: c("Y eso"), render: (f) => (
    <g>
      <Planet x={540} y={800} r={300} col={VEN} band={VEND} f={f} spin={0.6} face="wink" />
      {[0, 1, 2].map((k) => <Big key={k} x={260 + k * 280} y={370 + 40 * (k % 2)} t={(f - k * 5) / 30} text={k === 1 ? "!" : "?"} size={190} col={k === 1 ? PINK : CYAN} />)}
    </g>
  ) },
  // 3 cuerpo 1: 243 días en girar sobre sí mismo · 225 días en dar la vuelta al Sol
  { at: c("Venus tarda"), render: (f, _d, F) => {
    const d1 = Math.round(243 * easeOut(prog(F, c("243"), 40)));
    const orb = prog(F, c("225"), 60);
    const a = -Math.PI / 2 + orb * Math.PI * 2;
    return (
      <g>
        <Planet x={300} y={420} r={170} col={VEN} band={VEND} f={f} spin={0.4} face="happy" />
        <SpinArrow x={300} y={420} r={170} dir={-1} col={CYAN} f={f} />
        <Big x={760} y={400} t={(F - c("243")) / FPS} text={`${d1}`} size={170} col={CYAN} />
        <Big x={760} y={500} t={(F - c("243")) / FPS} text="DÍAS ⟲" size={80} col="#fff" />
        <rect x={60} y={660} width={960} height={10} fill={CYAN} opacity={0.4} />
        {F >= c("pero", 1) && <g>
          <ellipse cx={360} cy={1010} rx={270} ry={190} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="20 20" opacity={0.6} />
          <Sun x={360} y={1010} r={80} f={f} />
          <Planet x={360 + 270 * Math.cos(a)} y={1010 + 190 * Math.sin(a)} r={60} col={VEN} band={VEND} f={f} />
          <Big x={820} y={1000} t={(F - c("225")) / FPS} text={`${Math.round(225 * orb)}`} size={170} col={PINK} />
          <Big x={820} y={1100} t={(F - c("225")) / FPS} text="DÍAS ☀" size={80} col="#fff" />
        </g>}
      </g>
    );
  } },
  // 4 bucle: además gira al revés
  { at: c("Pero espera,"), render: (f, _d, F) => (
    <g>
      <Planet x={290} y={760} r={180} col="#3a7ad8" band="#2a5ab0" f={f} spin={2} earth face="happy" />
      <SpinArrow x={290} y={760} r={180} dir={1} col={CYAN} f={f} />
      <Planet x={790} y={760} r={180} col={VEN} band={VEND} f={f} spin={-2} face="wow" />
      <SpinArrow x={790} y={760} r={180} dir={-1} col={RED} f={f} t={(F - c("gira", 1)) / FPS} />
      <Label L={L} x={540} y={330} t={(F - c("revés.")) / FPS} size={110} rot={-3} style={{ borderColor: RED, boxShadow: `10px 10px 0 ${YEL}` }}>¡AL REVÉS!</Label>
    </g>
  ) },
  // 5 cuerpo 2: todos giran igual menos Venus; el Sol sale por el oeste
  { at: c("Casi"), render: (f, _d, F) => {
    const vno = F >= c("no", 2);
    const cols = [["#a0a0b0", "#808090"], [VEN, VEND], ["#3a7ad8", "#2a5ab0"], ["#d85a3a", "#a84020"], ["#e8c090", "#c09060"], ["#e8d8a0", "#c8b880"], ["#8ad8e8", "#6ab8c8"], ["#4a6ae8", "#3a4ac8"]];
    return (
      <g>
        {cols.map(([cl, bd], i) => {
          const x = 140 + (i % 4) * 265, y = 560 + Math.floor(i / 4) * 420, isV = i === 1;
          return <g key={i}>
            <Planet x={x} y={y} r={90} col={cl} band={bd} f={f} spin={isV && vno ? -2 : 2} t={(F - c("Casi")) / FPS * 3 - i * 0.12} face={isV ? (vno ? "wow" : "happy") : undefined} />
            <SpinArrow x={x} y={y} r={90} dir={isV && vno ? -1 : 1} col={isV && vno ? RED : CYAN} f={f} t={(F - c("giran")) / FPS - i * 0.05} />
          </g>;
        })}
        {vno && <Big x={405} y={330} t={(F - c("no", 2)) / FPS} text="VENUS: NO" size={110} col={RED} />}
      </g>
    );
  } },
  { at: c("Allí"), render: (f, _d, F) => {
    const rise = prog(F, c("sale"), 30), set = prog(F, c("pone"), 30);
    const sx = lerp(180, 900, set), sy = lerp(1000, 430, easeOut(rise)) + lerp(0, 570, set * set);
    return (
      <g>
        <Surface f={f} />
        <Sun x={sx} y={sy} r={90} f={f} />
        <path d="M-10 1000 L120 900 L240 960 L380 870 L520 1000 Z" fill="#8a3a20" />
        <path d="M600 1000 L760 880 L880 940 L1090 860 V1000 Z" fill="#8a3a20" />
        <rect x={-10} y={1000} width={1100} height={300} fill="#b8602a" />
        <Big x={190} y={1200} t={(F - c("oeste")) / FPS} text="OESTE" size={90} col={YEL} />
        <Big x={880} y={1200} t={(F - c("este.")) / FPS} text="ESTE" size={90} col={CYAN} />
        {F >= c("sale") && F < c("pone") && <Big x={190} y={1100} t={(F - c("sale")) / FPS} text="↑" size={110} col={YEL} />}
        {F >= c("pone") && <Big x={880} y={1100} t={(F - c("pone")) / FPS} text="↓" size={110} col={CYAN} />}
      </g>
    );
  } },
  // 6 bucle: ¿y si pudieras pisarlo?
  { at: c("¿Y si"), render: (f) => (
    <g>
      <Surface f={f} />
      <g transform={`translate(0 ${lerp(-700, 0, easeOut(f / 25))})`}><Astro x={540} y={1150} s={1} armL={150} armR={150} mouth="grin" /></g>
    </g>
  ) },
  // 7 cuerpo 3: 460 °C, se funde el plomo, el más caliente aunque Mercurio está más cerca
  { at: c("no", 3), render: (f, _d, F) => {
    const heat = easeOut(prog(F, c("460"), 30));
    const melt = prog(F, c("plomo."), 25);
    const hot = F >= c("Es el");
    if (hot) {
      const k = prog(F, c("Es el"), 12);
      return (
        <g>
          <Sun x={130} y={760} r={210} f={f} t={k} />
          <Planet x={500} y={760} r={70} col="#a0a0b0" band="#808090" f={f} t={(F - c("Mercurio")) / FPS} />
          <Planet x={820} y={760} r={150} col={RED} band="#c02a20" f={f} spin={0.5} face="hot" t={k} />
          {[...Array(6)].map((_, i) => <rect key={i} x={760 + i * 24} y={560 - ((f * 6 + i * 37) % 90)} width={20} height={20} fill={i % 2 ? YEL : RED} />)}
          <Big x={820} y={470} t={(F - c("caliente")) / FPS} text="🔥 N.º 1" size={90} col={YEL} />
          <Big x={500} y={1010} t={(F - c("cerca")) / FPS} text="más cerca" size={60} col="#fff" />
          <Big x={500} y={1090} t={(F - c("cerca")) / FPS} text="pero menos caliente" size={46} col={CYAN} />
        </g>
      );
    }
    return (
      <g>
        <Surface f={f} />
        <g transform="translate(300 0)">
          <rect x={-60} y={300} width={120} height={640} rx={60} fill="#fff" {...S} />
          <rect x={-34} y={lerp(880, 340, heat)} width={68} height={lerp(60, 600, heat)} fill={RED} />
          <circle cx={0} cy={960} r={100} fill={RED} {...S} />
        </g>
        <Big x={720} y={500} t={(F - c("460")) / FPS} text={`${Math.round(460 * heat)} °C`} size={150} col={YEL} />
        {F >= c("plomo.") - 20 && <g transform="translate(740 980)">
          <ellipse cx={0} cy={40} rx={lerp(100, 230, melt)} ry={lerp(10, 40, melt)} fill="#8a8aa0" {...S2} />
          <rect x={-100} y={lerp(-120, 20, melt)} width={200} height={lerp(160, 20, melt)} fill="#a0a0b8" {...S} />
          <Big x={0} y={-160} t={1} text="Pb" size={90} col="#d0d0e0" />
        </g>}
        {F < c("460") && <Astro x={720} y={1150} s={0.8} mouth="sad" armL={120} armR={120} />}
      </g>
    );
  } },
  // 8 remate: el planeta hermano de la Tierra · compártelo
  { at: c("Y lo"), render: (f, _d, F) => (
    <g>
      <Planet x={290} y={760} r={190} col="#3a7ad8" band="#2a5ab0" f={f} spin={1.5} earth face="happy" />
      <Planet x={790} y={760} r={180} col={RED} band="#c02a20" f={f} spin={-1} face="hot" />
      <Big x={540} y={790} t={(F - c("hermano")) / FPS} text="♥?" size={150} col={PINK} />
      <Label L={L} x={540} y={330} t={(F - c("hermano")) / FPS} size={86} rot={-2}>¿HERMANOS?</Label>
      {F >= c("Compártelo") && <Label L={L} x={540} y={1150} t={(F - c("Compártelo")) / FPS} size={62} rot={-2} style={{ background: PINK, color: INK, borderColor: "#fff" }}>📤 Compártelo y dile que…</Label>}
    </g>
  ) },
];

export const VenusPixel: React.FC = () => <StyleShort L={L} Bg={Space} scenes={scenes} words={W} keys={["año.", "243", "225", "revés.", "oeste", "460", "plomo.", "Tierra."]} total={VENUS_TOTAL} audio="tanda4/venus.wav" />;
