// «El hombre que vendió la Torre Eiffel» — estilo ink doodle (tinta sobre libreta, líneas que hierven).
// Voz Kokoro (explainroo, em_alex) · tiempos faster-whisper → palabras eiffel.json
import React from "react";
import WORDS from "./eiffel.json";
import { StyleShort, Look, SceneDef, Figure, FigProps, Bills, MoneyBag, Label, Arrow, st, cueOf, prog, back, clamp01, lerp, wob, hash, easeOut, FONT, FPS, Word } from "./base";

const W = WORDS as Word[];
const c = cueOf(W);
export const EIFFEL_TOTAL = Math.ceil((W[W.length - 1].end + 0.7) * FPS);

const INK = "#1c1a18", RED = "#e0343a", YEL = "#ffe27a", BLUE = "#c8d4ec", PINK = "#f7c8c8", GREEN = "#c8ecc0", PAPER = "#fffdf6";
const L: Look = {
  ink: INK, lw: 0.6, filter: "url(#boil)",
  sub: { fill: PAPER, stroke: INK, key: "#ffd23f" },
  label: { background: PAPER, color: INK, border: `5px solid ${INK}`, borderRadius: 18, boxShadow: `6px 7px 0 ${INK}` }, labelHi: RED,
};
const S = st(L), S2 = st(L, 0.6);

const Paper: React.FC<{ f: number }> = () => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1940} fill="#f7f2e6" filter="url(#paper)" />
    {[...Array(23)].map((_, i) => <path key={i} d={`M-10 ${110 + i * 80} H1090`} stroke="#a8c4e0" strokeWidth={2} opacity={0.45} />)}
    <path d="M110 -10 V1930" stroke="#e8a0a0" strokeWidth={3} opacity={0.5} />
  </g>
);
const Ground: React.FC<{ y?: number }> = ({ y = 1250 }) => (
  <g>
    <path d={`M-10 ${y} Q300 ${y - 8} 540 ${y + 2} T1090 ${y - 4}`} fill="none" {...S} />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${40 + i * 120} ${y + 40 + 20 * (i % 3)} l50 -20`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
  </g>
);

/** Torre Eiffel garabateada; split separa los tramos (para «desmontarla») */
const Tower: React.FC<{ x: number; y: number; s?: number; split?: number }> = ({ x, y, s = 1, split = 0 }) => {
  const seg = (k: number) => ({ transform: `translate(${(k - 1.5) * 60 * split} ${-k * 90 * split}) rotate(${(k % 2 ? 6 : -6) * split})` });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g {...seg(0)}>
        <path d="M-260 0 Q-200 -120 -150 -280 L150 -280 Q200 -120 260 0 L190 0 Q120 -130 0 -150 Q-120 -130 -190 0 Z" fill={BLUE} {...S} />
        {[-1, 1].map((k) => <path key={k} d={`M${k * 200} -40 L${k * 160} -240 M${k * 160} -40 L${k * 200} -240`} stroke={INK} strokeWidth={3} opacity={0.6} />)}
        <rect x={-190} y={-310} width={380} height={40} fill={PAPER} {...S} />
      </g>
      <g {...seg(1)}>
        <path d="M-150 -310 Q-110 -440 -80 -560 L80 -560 Q110 -440 150 -310 Z" fill={BLUE} {...S} />
        <path d="M-120 -330 L80 -540 M120 -330 L-80 -540" stroke={INK} strokeWidth={3} opacity={0.5} />
        <rect x={-110} y={-585} width={220} height={30} fill={PAPER} {...S} />
      </g>
      <g {...seg(2)}>
        <path d="M-80 -585 Q-55 -760 -26 -880 L26 -880 Q55 -760 80 -585 Z" fill={BLUE} {...S} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={`M${-70 + k * 8} ${-620 - k * 70} L${70 - k * 8} ${-660 - k * 70}`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
      </g>
      <g {...seg(3)}>
        <rect x={-34} y={-905} width={68} height={28} fill={PAPER} {...S} />
        <path d="M-16 -905 L0 -1010 L16 -905 Z" fill={BLUE} {...S} />
        <path d="M0 -1010 V-1050" {...S} />
      </g>
    </g>
  );
};

const LUSTIG: Omit<FigProps, "x" | "y"> = { L, skin: "#fdf1e4", shirt: PAPER, coat: "#d8d0e8", pants: "#b8b0d0", hair: INK, hat: "top", hatColor: "#3a3640", mustache: true, tie: RED };
const Lustig: React.FC<Partial<FigProps> & { x: number; y: number }> = (p) => <Figure {...LUSTIG} {...p} />;
const Dealer: React.FC<{ x: number; y: number; k: number; mouth?: FigProps["mouth"]; s?: number; armR?: number; armL?: number; blush?: boolean }> = ({ x, y, k, mouth = "o", s = 0.75, armR, armL, blush }) => (
  <Figure L={L} x={x} y={y} s={s} skin="#fdf1e4" shirt={[GREEN, YEL, PINK, BLUE][k % 4]} pants="#e8dcc8" hat="cap" hatColor={["#b8a890", "#c8b8a0", "#a89880", "#d0c0a8"][k % 4]} mouth={mouth} armR={armR} armL={armL} blush={blush} />
);

const Sign: React.FC<{ text: string; color?: string }> = ({ text, color = YEL }) => (
  <g>
    <path d="M0 0 V-120" {...S} />
    <rect x={-150} y={-260} width={300} height={140} rx={10} fill={color} {...S} />
    <text x={0} y={-168} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>{text}</text>
  </g>
);
const Stamp: React.FC<{ x: number; y: number; t: number; text: string; rot?: number; size?: number }> = ({ x, y, t, text, rot = -12, size = 110 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${lerp(2.2, 1, easeOut(t / 0.25))})`} opacity={clamp01(t / 0.06)}>
    <rect x={-size * text.length * 0.36} y={-size * 0.75} width={size * text.length * 0.72} height={size * 1.25} rx={14} fill="none" stroke={RED} strokeWidth={12} />
    <text x={0} y={size * 0.33} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={RED} letterSpacing={4}>{text}</text>
  </g>
);
const Sparkles: React.FC<{ x: number; y: number; f: number; n?: number; r?: number }> = ({ x, y, f, n = 6, r = 140 }) => (
  <g>{[...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2 + f * 0.03; const k = 0.7 + 0.3 * Math.sin(f * 0.3 + i); return <path key={i} d={`M${x + r * Math.cos(a)} ${y + r * Math.sin(a)} l${22 * k} 0 M${x + r * Math.cos(a) + 11 * k} ${y + r * Math.sin(a) - 11 * k} l0 ${22 * k}`} stroke={INK} strokeWidth={5} />; })}</g>
);
const Speed: React.FC<{ x: number; y: number }> = ({ x, y }) => <g>{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x - 60 - i * 10} ${y - 380 + i * 90} h-${120 + 40 * (i % 2)}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}</g>;

const scenes: SceneDef[] = [
  // 1 gancho: un hombre vendió la Torre Eiffel
  { at: 0, render: (f, _d, F) => (
    <g>
      <Ground />
      <Tower x={640} y={1250} s={0.95} />
      <Lustig x={250} y={1250} s={0.95} armR={150} holdR={<g transform="rotate(-10)"><Sign text="SE VENDE" /></g>} mouth="grin" />
      <Stamp x={700} y={330} t={(F - c("vendió")) / FPS} text="VENDIDA" rot={-8} />
    </g>
  ) },
  // 2 intro: … y luego intentó venderla otra vez
  { at: c("Y luego"), render: (f) => (
    <g>
      <Ground />
      <Tower x={640} y={1250} s={0.95} />
      <Lustig x={250} y={1250} s={0.95} armR={150} armL={30 + 10 * Math.sin(f * 0.3)} holdR={<g transform={`rotate(${-10 + 8 * Math.sin(f * 0.25)})`}><Sign text="¡OTRA VEZ!" color={PINK} /></g>} mouth="grin" />
      <text x={830} y={460} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={200 * back(f / 10)} fill={RED} stroke={INK} strokeWidth={6}>×2</text>
    </g>
  ) },
  // 3 cuerpo 1: 1925, Lustig lee el periódico
  { at: c("En 1925,"), render: (f, _d, F) => {
    const money = prog(F, c("carísimas."), 12);
    return (
      <g>
        <text x={540} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170 * back(f / 10)} fill={YEL} stroke={INK} strokeWidth={8} paintOrder="stroke">1925</text>
        <g transform={`translate(540 760) rotate(${-3 + wob(f, 0.4, 1.5)})`}>
          <rect x={-380} y={-300} width={760} height={560} fill={PAPER} {...S} />
          <path d="M0 -300 V260" stroke={INK} strokeWidth={4} opacity={0.6} />
          <text x={0} y={-215} textAnchor="middle" fontFamily="serif" fontWeight={900} fontSize={70} fill={INK}>LE JOURNAL</text>
          <path d="M-350 -180 H350" {...S2} />
          <text x={-190} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={RED}>¡LA TORRE</text>
          <text x={-190} y={-62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={RED}>NECESITA</text>
          <text x={-190} y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={RED}>OBRAS!</text>
          {[...Array(6)].map((_, i) => <path key={i} d={`M-340 ${30 + i * 36} H-40`} stroke={INK} strokeWidth={4} opacity={0.5} />)}
          <g transform="translate(190 -20) scale(0.36)"><Tower x={0} y={260} /></g>
          {[...Array(4)].map((_, i) => <path key={i} d={`M40 ${130 + i * 34} H340`} stroke={INK} strokeWidth={4} opacity={0.5} />)}
        </g>
        <g transform="translate(540 1250)">
          <circle cx={0} cy={-80} r={0} />
        </g>
        <g transform={`translate(0 ${-30 * easeOut(f / 12)})`}>
          <path d="M380 1060 Q360 990 420 975 L660 975 Q720 990 700 1060" fill="none" />
          {/* Lustig asoma por encima del periódico */}
          <g transform="translate(0 0)">
            <rect x={460} y={995} width={160} height={70} rx={30} fill="#3a3640" {...S2} />
            <ellipse cx={540} cy={1085} rx={78} ry={56} fill="#fdf1e4" {...S} />
            <g fill={INK}><ellipse cx={512} cy={1080} rx={9} ry={12} /><ellipse cx={568} cy={1080} rx={9} ry={12} /></g>
          </g>
        </g>
        {money > 0 && [...Array(7)].map((_, i) => <Bills key={i} L={L} x={180 + i * 120} y={lerp(1180, 1150 - 120 * hash(i, 3), easeOut(money))} rot={(hash(i, 1) - 0.5) * 50} s={0.75 * back(money)} />)}
      </g>
    );
  } },
  // 4 se hizo pasar por funcionario, reunión secreta
  { at: c("Se hizo"), render: (f, _d, F) => {
    const meet = prog(F, c("reunió"), 10);
    return (
      <g>
        <Ground />
        <Lustig x={260} y={1250} s={0.9} armR={70} armL={20} badge={YEL} mouth={F > c("secreto") ? "flat" : "smile"} />
        <Label L={L} x={400} y={330} t={(F - c("funcionario")) / FPS} size={60} rot={-4}><span style={{ color: RED }}>«FUNCIONARIO»</span></Label>
        {[0, 1, 2].map((k) => <g key={k} transform={`translate(${lerp(1300, 0, easeOut(meet - k * 0.15))} 0)`}><Dealer x={600 + k * 170} y={1250} k={k} s={0.62} mouth={F > c("París", 1) ? "o" : "flat"} /></g>)}
        {F >= c("secreto") && <g transform={`translate(330 800) scale(${back(prog(F, c("secreto"), 8))})`}><text x={0} y={0} fontFamily={FONT} fontWeight={900} fontSize={80} fill={INK}>¡shhh!</text></g>}
        {F >= c("París", 1) && (
          <g transform={`translate(780 650) scale(${back(prog(F, c("París", 1), 10))})`}>
            <ellipse cx={0} cy={0} rx={250} ry={210} fill={PAPER} {...S} />
            <path d="M-60 190 L-110 260 L-10 200" fill={PAPER} {...S} />
            <g transform="scale(0.36)"><Tower x={0} y={420} split={clamp01((F - c("desmontarla")) / 20)} /></g>
          </g>
        )}
        {F >= c("hierro.") && <Label L={L} x={780} y={380} t={(F - c("hierro.")) / FPS} size={74} rot={4}><span style={{ color: RED }}>HIERRO</span> = ₣₣₣</Label>}
      </g>
    );
  } },
  // 5 bucle: pero el truco de verdad no era la mentira
  { at: c("Pero el"), render: (f, _d, F) => (
    <g>
      <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={520 * back(f / 12)} fill={YEL} stroke={INK} strokeWidth={10}>?</text>
      <Label L={L} x={540} y={1000} t={(F - c("mentira.")) / FPS} size={90} rot={-3}><span style={{ textDecoration: `line-through ${RED} 12px` }}>MENTIRA</span></Label>
    </g>
  ) },
  // 6 cuerpo 2: el soborno
  { at: c("Era el"), render: (f, _d, F) => {
    const pay = prog(F, c("pagó"), 16), bribe = prog(F, c("además"), 14);
    const shrug = F >= c("insinuó") && F < c("Un empresario");
    return (
      <g>
        <Ground />
        <Stamp x={540} y={300} t={(F - c("soborno.")) / FPS} text="SOBORNO" rot={-6} size={100} />
        <Lustig x={300} y={1250} s={0.9} armL={shrug ? 120 : 20} armR={shrug ? 120 : 60} mouth={shrug ? "sad" : "smile"} />
        {shrug && <text x={300} y={600} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={INK}>cobro poco…</text>}
        <Dealer x={820} y={1250} k={1} s={0.85} mouth="smile" armL={F >= c("pagó") ? 80 : 15} />
        {F >= c("pagó") && <g transform={`translate(${lerp(700, 470, easeOut(pay))} ${lerp(920, 980, pay)})`}><MoneyBag L={L} x={0} y={0} s={0.75 * back(pay)} text="TORRE" /></g>}
        {F >= c("además") && <g transform={`translate(${lerp(700, 470, easeOut(bribe))} ${lerp(700, 720, bribe)})`}><MoneyBag L={L} x={0} y={0} s={0.6 * back(bribe)} color={PINK} text="SOBORNO" /></g>}
      </g>
    );
  } },
  // 7 huye con el dinero; el empresario, avergonzado, no lo denuncia
  { at: c("Lustig huyó"), render: (f, _d, F) => {
    const shame = F >= c("empresario", 2);
    return (
      <g>
        <Ground />
        <g transform={`translate(${lerp(560, 1400, clamp01(f / 60))} 0)`}>
          <Speed x={0} y={1250} />
          <Lustig x={0} y={1250} s={0.85} run={f} runAmt={1} armL={150} armR={150} mouth="grin" holdL={<MoneyBag L={L} x={0} y={-60} s={0.45} />} holdR={<MoneyBag L={L} x={0} y={-60} s={0.4} color={PINK} />} />
        </g>
        {shame && (
          <g transform={`translate(0 ${-10 * Math.sin(f * 0.2)})`}>
            <Dealer x={360} y={1250} k={1} s={1} mouth="sad" blush armL={160} armR={160} />
            <text x={360} y={580} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill={RED}>///</text>
          </g>
        )}
        {F >= c("denunció.") && <Label L={L} x={540} y={300} t={(F - c("denunció.")) / FPS} size={66} rot={-3}>¿Denunciar? <span style={{ color: RED }}>¡Qué vergüenza!</span></Label>}
      </g>
    );
  } },
  // 8 bucle: ¿y qué hizo Lustig?
  { at: c("¿Y qué"), render: (f) => (
    <g>
      <Ground />
      <Lustig x={540} y={1250} s={1.05} armL={120} armR={120} mouth="o" />
      {[0, 1, 2].map((k) => <text key={k} x={300 + k * 240} y={430 - 40 * (k % 2)} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150 * back((f - k * 4) / 8)} fill={YEL} stroke={INK} strokeWidth={6}>?</text>)}
    </g>
  ) },
  // 9 vuelve a París, lo delatan, escapa
  { at: c("Volvió"), render: (f, _d, F) => {
    const snitch = F >= c("delataron,"), run = F >= c("escapó.");
    return (
      <g>
        <Ground />
        <Tower x={820} y={1250} s={0.7} />
        <Label L={L} x={300} y={330} t={f / 30} size={80} rot={-4}>PARÍS <span style={{ color: RED }}>×2</span></Label>
        <g transform={`translate(${run ? lerp(0, -900, clamp01((F - c("escapó.")) / 30)) : 0} 0)`}>
          <Lustig x={360} y={1250} s={0.85} armR={run ? 150 : 140} armL={run ? 150 : 20} run={F} runAmt={run ? 1 : 0} flip={run} mouth={snitch ? "o" : "grin"} holdR={!run ? <g transform="rotate(-10) scale(0.8)"><Sign text="SE VENDE" /></g> : undefined} />
        </g>
        {snitch && <g transform={`translate(0 0)`}>
          <Dealer x={760} y={1250} k={2} s={0.8} mouth="o" armL={110} />
          <g transform={`translate(560 700) scale(${back(prog(F, c("delataron,"), 8))})`}>
            <ellipse cx={0} cy={0} rx={170} ry={100} fill={PAPER} {...S} />
            <text x={0} y={25} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={RED}>¡POLICÍA!</text>
          </g>
        </g>}
      </g>
    );
  } },
  // 10 Alcatraz por falsificar dinero
  { at: c("Años"), render: (f, _d, F) => (
    <g>
      <path d="M-10 1060 Q270 1040 540 1060 T1090 1050 V1300 H-10 Z" fill={BLUE} {...S2} />
      {[...Array(8)].map((_, i) => <path key={i} d={`M${60 + i * 130} ${1120 + 40 * (i % 2)} q20 -14 40 0 q20 14 40 0`} fill="none" stroke={INK} strokeWidth={4} />)}
      <path d="M180 1070 Q300 880 540 860 Q780 880 900 1070 Z" fill="#e8dcc8" {...S} />
      <rect x={330} y={690} width={420} height={210} fill={PAPER} {...S} />
      {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={360 + k * 80} y={740} width={36} height={60} fill={INK} />)}
      <rect x={700} y={560} width={40} height={140} fill={PAPER} {...S} />
      <Label L={L} x={540} y={420} t={(F - c("Alcatraz,")) / FPS} size={92} rot={-3}>ALCATRAZ</Label>
      {F >= c("falsificar") && <g transform={`translate(540 1500) scale(${back(prog(F, c("falsificar"), 10))})`}>
        <Bills L={L} x={-120} y={-60} rot={-12} s={1.4} mark="$" />
        <Bills L={L} x={120} y={-50} rot={10} s={1.4} mark="$" />
      </g>}
      <Stamp x={540} y={1450} t={(F - c("dinero.", 2)) / FPS} text="FALSO" rot={-8} size={90} />
    </g>
  ) },
  // 11 remate: la torre sigue en su sitio · compártelo
  { at: c("sigue"), render: (f, _d, F) => (
    <g>
      <Ground />
      <circle cx={880} cy={260} r={70} fill={YEL} {...S2} />
      {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2 + f * 0.01; return <path key={i} d={`M${880 + 95 * Math.cos(a)} ${260 + 95 * Math.sin(a)} l${30 * Math.cos(a)} ${30 * Math.sin(a)}`} stroke={INK} strokeWidth={5} />; })}
      <Tower x={540} y={1250} s={0.95} />
      <Sparkles x={540} y={500} f={f} r={260} n={8} />
      {F >= c("Compártelo") && <Label L={L} x={540} y={1060} t={(F - c("Compártelo")) / FPS} size={64} rot={-2} style={{ background: YEL }}>📤 Compártelo y dile que…</Label>}
    </g>
  ) },
];

export const EiffelInk: React.FC = () => <StyleShort L={L} Bg={Paper} scenes={scenes} words={W} keys={["Eiffel.", "1925,", "soborno.", "Alcatraz,", "vender.", "otra"]} total={EIFFEL_TOTAL} audio="tanda4/eiffel.wav" />;
