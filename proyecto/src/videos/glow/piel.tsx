// Dibujos del estilo «glow» para temas de piel y pelo: superficie de la piel con pelitos y piel de gallina,
// corte de la piel (epidermis, dermis, grasa, folículo y músculo erector), gato erizado, ratón, nieve, notas y botón «Seguir».
import React from "react";
import { W, H, lerp, clamp01, smooth, hash, useId, Glow, GF, back } from "./kit";

const deg = (d: number) => (d * Math.PI) / 180;

// ---------------------------------------------------------------- superficie de la piel (vista rasante)
/** g = piel de gallina 0..1 · fur = pelo largo y denso (antepasados / abrigo) · hz = altura del horizonte del brazo */
export const SkinSurface: React.FC<{ f: number; g: number; fur?: number; hz?: number; tone?: [string, string]; hairC?: string; glowBumps?: number; seed?: number }> = ({ f, g, fur = 0, hz = 760, tone = ["#f0b498", "#b8705a"], hairC = "#4a3024", glowBumps = 0, seed = 7 }) => {
  const id = useId("sk");
  const rows = fur > 0 ? 26 : 15, cols = fur > 0 ? 16 : 9;
  const items: React.ReactNode[] = [];
  const bumps: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) {
    const v = (j + 0.5) / rows, py = hz + 40 + Math.pow(v, 1.5) * (H - hz + 120), s = 0.32 + 0.95 * v;
    for (let i = 0; i < cols; i++) {
      const k = j * 31 + i;
      const px = (i + 0.5 + (hash(k, seed) - 0.5) * 0.8 + (j % 2) * 0.5) / cols * (W + 240) - 120;
      const gi = smooth(clamp01(g * 1.6 - hash(k, seed + 1) * 0.6)); // no todos a la vez
      const br = (22 + hash(k, seed + 2) * 8) * s;
      if (fur <= 0) {
        bumps.push(
          <g key={`b${k}`}>
            <ellipse cx={px + 4 * s} cy={py + 6 * s} rx={br * 1.3} ry={br * 0.5 * gi + 1} fill={`rgba(110,40,30,${0.16 * gi})`} />
            <ellipse cx={px} cy={py - br * 0.18 * gi} rx={br * 1.25} ry={br * 0.7 * gi + 0.5} fill={`url(#${id}b)`} opacity={gi} />
            {glowBumps > 0 && <ellipse cx={px} cy={py - br * 0.25 * gi} rx={br * 1.4} ry={br * 0.85} fill="none" stroke={`rgba(255,230,150,${0.8 * glowBumps * (0.5 + 0.5 * Math.sin(f / 6 + k))})`} strokeWidth={3 * s} />}
          </g>,
        );
      }
      // pelo: tumbado (ángulo grande) → de punta (pequeño), con un poco de vaivén
      const len = (fur > 0 ? 150 + hash(k, 5) * 90 : 95 + hash(k, 5) * 55) * s * (fur > 0 ? fur : 1);
      const ang = deg(lerp(fur > 0 ? 62 : 74, fur > 0 ? 12 : 16, gi) + (hash(k, 6) - 0.5) * 18 + Math.sin(f / 30 + k) * 2.5);
      const rx = px, ry = py - br * 0.45 * gi;
      const tx = rx + Math.sin(ang) * len, ty = ry - Math.cos(ang) * len;
      const cx = rx + Math.sin(ang) * len * 0.5 + 10 * s, cy = ry - Math.cos(ang) * len * 0.5 - 6 * s;
      items.push(
        <g key={`h${k}`}>
          <path d={`M${rx} ${ry} Q${cx} ${cy} ${tx} ${ty}`} stroke={hairC} strokeWidth={(fur > 0 ? 5 : 2.6) * s} fill="none" strokeLinecap="round" />
          <path d={`M${rx} ${ry} Q${cx} ${cy} ${tx} ${ty}`} stroke="rgba(255,235,210,0.35)" strokeWidth={1.2 * s} fill="none" strokeLinecap="round" transform={`translate(${-1.5 * s} ${-1.5 * s})`} />
        </g>,
      );
    }
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1={hz} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={tone[1]} /><stop offset="0.25" stopColor={tone[0]} /><stop offset="1" stopColor={tone[1]} /></linearGradient>
        <radialGradient id={`${id}b`} cx="0.42" cy="0.35" r="0.6"><stop offset="0" stopColor="rgba(255,226,210,0.95)" /><stop offset="0.5" stopColor="rgba(246,190,165,0.6)" /><stop offset="1" stopColor="rgba(240,180,152,0)" /></radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1={hz - 40} x2="0" y2={hz + 60} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="rgba(255,220,200,0)" /><stop offset="0.5" stopColor="rgba(255,225,205,0.65)" /><stop offset="1" stopColor="rgba(255,220,200,0)" /></linearGradient>
      </defs>
      <path d={`M-340 ${hz + 120} L-60 ${hz + 60} Q540 ${hz - 70} 1140 ${hz + 60} L1400 ${hz + 120} L1400 ${H + 900} L-340 ${H + 900} Z`} fill={`url(#${id}s)`} />
      {/* poros y brillo suave */}
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={hash(i, 11) * W} cy={hz + 60 + hash(i, 12) * (H - hz)} r={1.5 + hash(i, 13) * 2} fill="rgba(120,50,40,0.25)" />)}
      <path d={`M-60 ${hz + 60} Q540 ${hz - 70} 1140 ${hz + 60}`} stroke={`url(#${id}r)`} strokeWidth={26} fill="none" />
      {bumps}
      {items}
    </g>
  );
};

// ---------------------------------------------------------------- corte de la piel
/** c = contracción del músculo 0..1 · nerve / stem / newHair = escena del estudio · hot = brillo del músculo */
/** hairC = degradado del pelo · mel = células del color (melanocitos) encendidas · melGray = agotadas · pig = granos de pigmento que suben */
export const Section: React.FC<{ f: number; c: number; hot?: number; nerve?: number; stem?: number; newHair?: number; cold?: number; hairC?: [string, string, string]; mel?: number; melGray?: number; pig?: number; newHairC?: string }> = ({ f, c, hot = 0, nerve = 0, stem = 0, newHair = 0, cold = 0, hairC = ["#2a1a14", "#6a4632", "#24140e"], mel = 0, melGray = 0, pig = 0, newHairC = "#f6d27a" }) => {
  const id = useId("sec");
  const SY = 760, EP = 70, FAT = 1420; // superficie, grosor de la epidermis, comienzo de la grasa
  const B = { x: 470, y: 1330 }; // bulbo
  const th = deg(lerp(48, 14, smooth(c)));
  const dir = { x: Math.sin(th), y: -Math.cos(th) };
  const tS = (B.y - SY) / Math.cos(th);
  const top = { x: B.x + dir.x * tS, y: SY };
  const bump = 46 * smooth(c);
  const surf = (x: number) => SY - bump * Math.exp(-(((x - top.x) / 110) ** 2));
  const P = { x: B.x + dir.x * tS * 0.48, y: B.y + dir.y * tS * 0.48 }; // donde se agarra el músculo
  const A = { x: top.x - 300, y: SY + EP + 40 }; // anclaje bajo la epidermis
  const sx = (x: number) => x;
  let surfD = `M-300 ${surf(-300)}`;
  for (let x = -300; x <= W + 300; x += 20) surfD += ` L${sx(x)} ${surf(x)}`;
  const epiD = `${surfD} L${W + 300} ${SY + EP} L-300 ${SY + EP} Z`;
  // pelo fuera de la piel
  const hl = 420, hx = top.x + dir.x * hl, hy = surf(top.x) + dir.y * hl;
  const mw = lerp(40, 58, smooth(c)); // el músculo se ensancha al encogerse
  const len = Math.hypot(P.x - A.x, P.y - A.y), nx = -(P.y - A.y) / len, ny = (P.x - A.x) / len;
  const mid = { x: (A.x + P.x) / 2 + nx * 10, y: (A.y + P.y) / 2 + ny * 10 };
  const musc = `M${A.x} ${A.y} Q${mid.x + nx * mw} ${mid.y + ny * mw} ${P.x} ${P.y} Q${mid.x - nx * mw} ${mid.y - ny * mw} ${A.x} ${A.y} Z`;
  const nh = smooth(newHair);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}e`} x1="0" y1={SY - 50} x2="0" y2={SY + EP} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd9cc" /><stop offset="1" stopColor="#e9958a" /></linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1={SY + EP} x2="0" y2={FAT} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#d36c72" /><stop offset="1" stopColor="#8a2a3a" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1={FAT} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7a2232" /><stop offset="1" stopColor="#3a0c18" /></linearGradient>
        <radialGradient id={`${id}y`} cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor="#fff2b0" /><stop offset="0.5" stopColor="#f2bd3c" /><stop offset="1" stopColor="#b8781a" /></radialGradient>
        <linearGradient id={`${id}m`} x1={A.x} y1={A.y} x2={P.x} y2={P.y} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b8323e" /><stop offset="0.5" stopColor="#ff6a6a" /><stop offset="1" stopColor="#b8323e" /></linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={hairC[0]} /><stop offset="0.45" stopColor={hairC[1]} /><stop offset="1" stopColor={hairC[2]} /></linearGradient>
      </defs>
      {/* dermis y grasa */}
      <rect x={-400} y={SY + EP - 2} width={W + 800} height={FAT - SY - EP + 4} fill={`url(#${id}d)`} />
      {Array.from({ length: 14 }, (_, i) => {
        const y = SY + EP + 40 + i * 44, o = hash(i, 2) * 200;
        return <path key={i} d={`M-40 ${y} C${200 + o} ${y - 30} ${500 - o} ${y + 34} ${W + 40} ${y - 8}`} stroke="rgba(255,160,170,0.16)" strokeWidth={3} fill="none" />;
      })}
      <rect x={-400} y={FAT} width={W + 800} height={H - FAT + 900} fill={`url(#${id}f)`} />
      {Array.from({ length: 33 }, (_, i) => {
        const x = (i % 11) * 150 - 270 + (Math.floor(i / 11) % 2) * 75, y = FAT + 70 + Math.floor(i / 11) * 150 + hash(i, 3) * 30, r = 52 + hash(i, 4) * 22;
        return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}y)`} opacity={0.92} />;
      })}
      {/* vaso sanguíneo */}
      <path d={`M-40 1220 C300 1180 600 1290 ${W + 40} 1210`} stroke="#5a1220" strokeWidth={30} fill="none" opacity={0.6} />
      <path d={`M-40 1220 C300 1180 600 1290 ${W + 40} 1210`} stroke="rgba(255,120,130,0.35)" strokeWidth={6} fill="none" transform="translate(0 -8)" />
      {/* folículo (vaina) y raíz */}
      <g>
        <line x1={B.x} y1={B.y} x2={top.x} y2={top.y + 4} stroke="#f2b8a8" strokeWidth={92} strokeLinecap="round" />
        <line x1={B.x} y1={B.y} x2={top.x} y2={top.y + 4} stroke="#d98a80" strokeWidth={66} strokeLinecap="round" />
        <ellipse cx={B.x} cy={B.y + 8} rx={48} ry={40} fill="#f0a898" transform={`rotate(${(th * 180) / Math.PI} ${B.x} ${B.y})`} />
        {/* glándula sebácea */}
        <circle cx={P.x + 46 * Math.cos(th)} cy={P.y - 30 + 46 * Math.sin(th)} r={34} fill={`url(#${id}y)`} />
        <circle cx={P.x + 60 * Math.cos(th)} cy={P.y + 6 + 50 * Math.sin(th)} r={26} fill={`url(#${id}y)`} />
        {/* pelo dentro del folículo */}
        <line x1={B.x} y1={B.y} x2={top.x} y2={top.y} stroke={`url(#${id}h)`} strokeWidth={22} strokeLinecap="round" />
        {pig > 0 && Array.from({ length: 14 }, (_, i) => {
          const u = (f * 0.012 + i / 14) % 1;
          return <circle key={`pg${i}`} cx={B.x + dir.x * tS * u + Math.sin(i * 3) * 6} cy={B.y + dir.y * tS * u} r={6} fill="#5a2e14" stroke="#c88a4a" strokeWidth={2} opacity={clamp01(pig) * Math.sin(u * Math.PI)} />;
        })}
        {(mel > 0 || melGray > 0) && Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + 0.3, mx = B.x + Math.cos(a) * 52, my = B.y + 6 + Math.sin(a) * 42, g = clamp01(melGray);
          const col = g > 0.5 ? "#a8a4ac" : "#8a4a22";
          return (
            <g key={`m${i}`} opacity={clamp01(mel + melGray)}>
              {[0, 1, 2].map((d) => <line key={d} x1={mx} y1={my} x2={mx + Math.cos(a + d * 2.1) * 26} y2={my + Math.sin(a + d * 2.1) * 26} stroke={col} strokeWidth={5} strokeLinecap="round" />)}
              <circle cx={mx} cy={my} r={lerp(15, 10, g)} fill={col} stroke={g > 0.5 ? "#d8d4dc" : "#e8a060"} strokeWidth={2} />
              <Glow x={mx} y={my} r={60} color="255,170,80" k={(1 - g) * mel * (0.6 + 0.4 * Math.sin(f / 5 + i))} />
            </g>
          );
        })}
        {nh > 0 && <line x1={B.x} y1={B.y + 10} x2={B.x + dir.x * tS * 0.7 * nh} y2={B.y + 10 + dir.y * tS * 0.7 * nh} stroke={newHairC} strokeWidth={11} strokeLinecap="round" opacity={0.95} />}
      </g>
      {/* músculo erector */}
      <path d={musc} fill={`url(#${id}m)`} stroke="rgba(255,190,190,0.7)" strokeWidth={2} />
      {Array.from({ length: 6 }, (_, i) => {
        const u = (i + 1) / 7, x = lerp(A.x, P.x, u), y = lerp(A.y, P.y, u), w = Math.sin(u * Math.PI) * mw * 0.75;
        return <line key={i} x1={x + nx * w} y1={y + ny * w} x2={x - nx * w} y2={y - ny * w} stroke="rgba(120,20,30,0.45)" strokeWidth={2.5} />;
      })}
      <Glow x={(A.x + P.x) / 2} y={(A.y + P.y) / 2} r={170} color="255,120,110" k={hot * (0.75 + 0.25 * Math.sin(f / 4))} />
      {/* nervio que abraza el músculo y células madre en la raíz */}
      {nerve > 0 && (
        <g opacity={clamp01(nerve)}>
          <path d={`M-40 1080 C120 1060 ${A.x - 40} ${A.y + 120} ${mid.x} ${mid.y} S ${P.x + 30} ${P.y + 60} ${B.x - 30} ${B.y - 60}`} stroke="#ffd94a" strokeWidth={9} fill="none" strokeDasharray="1600" strokeDashoffset={1600 * (1 - smooth(nerve))} strokeLinecap="round" />
          <Glow x={mid.x} y={mid.y} r={120} color="255,220,80" k={nerve * (0.6 + 0.4 * Math.sin(f / 5))} />
        </g>
      )}
      {stem > 0 && (
        <g>
          {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={B.x - 30 + (i % 4) * 18} cy={B.y - 40 - Math.floor(i / 4) * 20 + Math.sin(f / 7 + i) * 2} r={9} fill="#fff3a0" opacity={clamp01(stem)} />)}
          <Glow x={B.x} y={B.y - 40} r={200} color="255,210,90" k={stem * (0.7 + 0.3 * Math.sin(f / 4))} />
        </g>
      )}
      {/* epidermis encima de todo, con el bulto de la piel de gallina */}
      <path d={epiD} fill={`url(#${id}e)`} />
      <path d={surfD} stroke="rgba(255,240,235,0.9)" strokeWidth={5} fill="none" />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={i * 52 + 10} cy={surf(i * 52 + 10) + 40 + hash(i, 8) * 16} r={9} fill="none" stroke="rgba(200,110,100,0.35)" strokeWidth={2} />)}
      {/* pelo por fuera */}
      <path d={`M${top.x} ${surf(top.x)} Q${(top.x + hx) / 2 + 14} ${(surf(top.x) + hy) / 2} ${hx} ${hy}`} stroke={`url(#${id}h)`} strokeWidth={15} fill="none" strokeLinecap="round" />
      <path d={`M${top.x} ${surf(top.x)} Q${(top.x + hx) / 2 + 14} ${(surf(top.x) + hy) / 2} ${hx} ${hy}`} stroke="rgba(255,230,200,0.35)" strokeWidth={4} fill="none" strokeLinecap="round" transform="translate(-4 -2)" />
      {cold > 0 && <rect x={0} y={0} width={W} height={SY} fill={`rgba(110,160,255,${0.12 * cold})`} />}
    </g>
  );
};

// ---------------------------------------------------------------- nieve / aire frío
export const Snow: React.FC<{ f: number; k?: number; n?: number; y0?: number; y1?: number }> = ({ f, k = 1, n = 40, y0 = 0, y1 = H }) => (
  <g opacity={clamp01(k)}>
    {Array.from({ length: n }, (_, i) => {
      const sp = 1.2 + hash(i, 21) * 2, y = y0 + (((hash(i, 22) * (y1 - y0) + f * sp) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
      const x = hash(i, 23) * W + Math.sin(f / 25 + i) * 18, r = 3 + hash(i, 24) * 6;
      return <circle key={i} cx={x} cy={y} r={r} fill="rgba(230,240,255,0.85)" />;
    })}
  </g>
);

// ---------------------------------------------------------------- gato erizado (de perfil, lomo arqueado)
export const Cat: React.FC<{ f: number; x: number; y: number; s?: number; puff: number }> = ({ f, x, y, s = 1, puff }) => {
  const id = useId("cat");
  const p = smooth(puff);
  const arch = lerp(0.2, 1, p);
  // contorno del cuerpo (lomo arqueado) en coordenadas locales: patas en y=0
  const bodyPts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, bx = lerp(-230, 230, u), by = -230 - Math.sin(u * Math.PI) * 150 * arch;
    bodyPts.push([bx, by]);
  }
  const body = `M-250 -170 ${bodyPts.map(([a, b]) => `L${a} ${b}`).join(" ")} L250 -170 Q240 -110 190 -100 L-190 -100 Q-245 -110 -250 -170 Z`;
  const fur = bodyPts.map(([a, b], i) => {
    const l = (18 + p * 46) * (0.8 + hash(i, 31) * 0.5), nx = (a / 230) * 0.5, ny = -1;
    const j = Math.sin(f / 3 + i) * 3 * p;
    return <path key={i} d={`M${a - 14} ${b + 6} L${a + nx * l + j} ${b + ny * l} L${a + 14} ${b + 6} Z`} fill="#1a1622" />;
  });
  const tail = `M215 -150 Q${300 + 30 * p} -330 ${260 + 20 * Math.sin(f / 9)} ${-520 - 40 * p}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * lerp(1, 1.18, p)})`}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.45" cy="0.25" r="0.8"><stop offset="0" stopColor="#4a4258" /><stop offset="1" stopColor="#141018" /></radialGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={300} ry={26} fill="rgba(0,0,0,0.45)" />
      {/* patas rígidas */}
      {[-170, -120, 120, 170].map((lx, i) => <rect key={i} x={lx - 18} y={-130} width={36} height={130} rx={16} fill="#18141e" />)}
      <path d={tail} stroke="#18141e" strokeWidth={34 + p * 36} fill="none" strokeLinecap="round" />
      {fur}
      <path d={body} fill={`url(#${id}g)`} />
      <path d={`M-200 ${-240 - 120 * arch} Q0 ${-385 - 150 * arch} 200 ${-240 - 120 * arch}`} stroke="rgba(200,190,255,0.35)" strokeWidth={6} fill="none" />
      {/* cabeza */}
      <g transform={`translate(-280 ${-250 - 20 * p})`}>
        <path d="M-60 -60 L-48 -150 L-5 -80 Z" fill="#18141e" /><path d="M20 -80 L60 -150 L70 -55 Z" fill="#18141e" />
        <path d="M-46 -84 L-42 -128 L-18 -86 Z" fill="#8a5a7a" /><path d="M30 -84 L55 -128 L58 -72 Z" fill="#8a5a7a" />
        <circle r={100} fill={`url(#${id}g)`} />
        {[-38, 30].map((ex, i) => (
          <g key={i}>
            <ellipse cx={ex} cy={-10} rx={26} ry={30} fill="#ffd84a" />
            <ellipse cx={ex} cy={-10} rx={lerp(9, 4, p)} ry={26} fill="#1a1010" />
            <circle cx={ex - 7} cy={-20} r={6} fill="#ffffff" />
            <Glow x={ex} y={-10} r={70} color="255,220,80" k={0.45} />
          </g>
        ))}
        <path d="M-6 30 L6 30 L0 40 Z" fill="#c87a9a" />
        <path d="M-30 60 Q0 45 30 60" stroke="#e8e0f0" strokeWidth={4} fill="none" />
        {[-1, 1].map((sd) => [0, 1, 2].map((w) => <line key={`${sd}${w}`} x1={sd * 20} y1={38 + w * 8} x2={sd * 140} y2={20 + w * 20} stroke="rgba(240,240,255,0.8)" strokeWidth={2.5} />))}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- ratón (sentado, de frente)
export const Mouse: React.FC<{ f: number; x: number; y: number; s?: number; shiver?: number; tone?: [string, string, string]; op?: number }> = ({ f, x, y, s = 1, shiver = 0, tone = ["#d8d4dc", "#a8a2b0", "#6a6472"], op = 1 }) => {
  const id = useId("mo");
  const j = Math.sin(f * 1.7) * 3 * shiver;
  return (
    <g transform={`translate(${x + j} ${y}) scale(${s})`} opacity={op}>
      <defs>
        <radialGradient id={`${id}b`} cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor={tone[0]} /><stop offset="0.6" stopColor={tone[1]} /><stop offset="1" stopColor={tone[2]} /></radialGradient>
        <radialGradient id={`${id}e`} cx="0.5" cy="0.5" r="0.6"><stop offset="0" stopColor="#ffc8d0" /><stop offset="1" stopColor="#e88a9a" /></radialGradient>
      </defs>
      <ellipse cx={0} cy={10} rx={200} ry={24} fill="rgba(0,0,0,0.4)" />
      <path d={`M140 -20 C320 -10 340 -160 230 -${190 + 10 * Math.sin(f / 12)}`} stroke="#e8a0aa" strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-150} rx={170} ry={160} fill={`url(#${id}b)`} />
      <ellipse cx={0} cy={-100} rx={100} ry={95} fill="rgba(255,255,255,0.35)" />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <circle cx={sd * 120} cy={-420} r={95} fill={`url(#${id}b)`} />
          <circle cx={sd * 120} cy={-420} r={66} fill={`url(#${id}e)`} />
          <ellipse cx={sd * 60} cy={-20} rx={40} ry={22} fill="#f0b0ba" />
        </g>
      ))}
      <ellipse cx={0} cy={-330} rx={130} ry={115} fill={`url(#${id}b)`} />
      {[-48, 48].map((ex, i) => (
        <g key={i}><circle cx={ex} cy={-345} r={24} fill="#1a1418" /><circle cx={ex - 8} cy={-355} r={8} fill="#ffffff" /></g>
      ))}
      <ellipse cx={0} cy={-285} rx={18} ry={13} fill="#e87a8a" />
      {[-1, 1].map((sd) => [0, 1, 2].map((w) => <line key={`${sd}${w}`} x1={sd * 22} y1={-282 + w * 6} x2={sd * 150} y2={-300 + w * 22} stroke="rgba(255,255,255,0.7)" strokeWidth={2.5} />))}
    </g>
  );
};

// ---------------------------------------------------------------- notas musicales
export const Notes: React.FC<{ f: number; k: number; x?: number; y?: number }> = ({ f, k, x = 540, y = 600 }) => (
  <g opacity={clamp01(k)} style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 7 }, (_, i) => {
      const u = ((f * 0.6 + i * 37) % 160) / 160, px = x + (hash(i, 41) - 0.5) * 760 + Math.sin(u * 8 + i) * 30, py = y + 260 - u * 520, s = 0.8 + hash(i, 42) * 0.7;
      const a = Math.sin(u * Math.PI);
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${s}) rotate(${(hash(i, 43) - 0.5) * 30})`} opacity={a}>
          <Glow x={0} y={0} r={90} color="255,200,120" k={0.6} />
          {i % 2 ? (
            <path d="M-20 30 a22 16 -20 1 0 0.1 0 M2 26 L2 -60 L52 -74 L52 14 M52 14 a22 16 -20 1 1 -0.1 0 M2 -40 L52 -54" stroke="#ffe7b8" strokeWidth={9} fill="#ffe7b8" strokeLinejoin="round" />
          ) : (
            <path d="M-6 30 a22 16 -20 1 0 0.1 0 M16 26 L16 -64 Q40 -50 46 -24" stroke="#ffe7b8" strokeWidth={9} fill="#ffe7b8" strokeLinecap="round" />
          )}
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- botón «Seguir» (HTML)
export const FollowBtn: React.FC<{ local: number; press: number }> = ({ local, press }) => {
  const k = back(clamp01(local / 12)), on = local >= press, pk = clamp01((local - press) / 6);
  const sc = k * (on ? 1 - 0.08 * Math.sin(pk * Math.PI) : 1);
  return (
    <div style={{ position: "absolute", left: 540, top: 1080, transform: `translate(-50%,-50%) scale(${sc})`, fontFamily: GF, fontWeight: 800, fontSize: 84, whiteSpace: "nowrap",
      padding: "34px 74px", borderRadius: 999, color: on ? "#1a1222" : "#ffffff", background: on ? "linear-gradient(180deg,#fff6d8,#ffd26a)" : "linear-gradient(180deg,#8a5cff,#5a2ee0)",
      boxShadow: on ? "0 0 90px rgba(255,210,110,0.8), 0 20px 50px rgba(0,0,0,0.4)" : "0 0 70px rgba(140,92,255,0.7), 0 20px 50px rgba(0,0,0,0.4)" }}>
      {on ? "Siguiendo ✓" : "+ Seguir"}
    </div>
  );
};

export { W, H };
