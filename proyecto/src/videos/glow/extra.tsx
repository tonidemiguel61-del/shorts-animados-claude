// Más dibujos del estilo «glow»: mechones de pelo (con canas), yema del dedo con huellas (remolino, presilla, arco),
// corte de las crestas de la huella con los sensores (corpúsculos) que vibran, koala y lupa.
import React from "react";
import { W, H, lerp, clamp01, smooth, hash, useId, Glow } from "./kit";

// ---------------------------------------------------------------- mechones de pelo en primer plano
/** white = fracción de canas 0..1 (las primeras en ponerse blancas son las de hash bajo) · grey = 0..1 tiñe todo de gris (vistos de lejos) */
export const HairStrands: React.FC<{ f: number; white: number; n?: number; seed?: number; glowWhite?: number }> = ({ f, white, n = 30, seed = 2, glowWhite = 0 }) => {
  const id = useId("hs");
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = -300 + (i / n) * (W + 700) + (hash(i, seed) - 0.5) * 60, w = 22 + hash(i, seed + 1) * 22;
    const isW = hash(i, seed + 2) < white;
    const sway = Math.sin(f / 40 + i * 0.7) * 14;
    const d = `M${x0} ${H + 200} C${x0 + 180 + sway} ${H * 0.66} ${x0 + 40 - sway} ${H * 0.33} ${x0 + 300 + sway} -200`;
    out.push(
      <g key={i}>
        <path d={d} stroke="rgba(0,0,0,0.35)" strokeWidth={w + 8} fill="none" transform="translate(10 6)" />
        <path d={d} stroke={isW ? `url(#${id}w)` : `url(#${id}b)`} strokeWidth={w} fill="none" />
        <path d={d} stroke={isW ? "rgba(255,255,255,0.9)" : "rgba(255,220,180,0.45)"} strokeWidth={w * 0.18} fill="none" transform={`translate(${-w * 0.22} 0)`} />
        {isW && glowWhite > 0 && <path d={d} stroke={`rgba(255,250,230,${0.35 * glowWhite})`} strokeWidth={w * 2.2} fill="none" style={{ mixBlendMode: "screen" }} />}
      </g>,
    );
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#24140c" /><stop offset="0.5" stopColor="#7a4a28" /><stop offset="1" stopColor="#2a160c" /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9a96a0" /><stop offset="0.5" stopColor="#f6f4f0" /><stop offset="1" stopColor="#a8a4ae" /></linearGradient>
      </defs>
      {out}
    </g>
  );
};

// ---------------------------------------------------------------- yema del dedo con huella
export type Pattern = "whorl" | "loop" | "arch";
const ridgePaths = (p: Pattern, cx: number, cy: number, R: number, seed: number): string[] => {
  const out: string[] = [];
  const d = 15;
  if (p === "whorl") {
    for (let k = 1; k * d < R * 1.5; k++) {
      let s = "";
      for (let a = 0; a <= 360; a += 6) {
        const t = (a * Math.PI) / 180, r = k * d * (1 + 0.06 * Math.sin(3 * t + k * 0.4 + seed));
        s += `${a ? "L" : "M"}${cx + Math.cos(t) * r * 0.82} ${cy + Math.sin(t) * r * 1.05 + k * 1.5}`;
      }
      out.push(s);
    }
  } else if (p === "loop") {
    // presilla: las crestas entran por la izquierda, dan la vuelta y vuelven a salir por la izquierda
    const hx = cx + R * 0.2;
    for (let k = 1; k * d < R * 2.4; k++) {
      const r = k * d, w = 1 + 0.04 * Math.sin(k * 0.7 + seed);
      out.push(`M${cx - R * 1.6} ${cy - r * 0.9 - 40} C${cx - R * 0.8} ${cy - r * w - 20} ${hx - R * 0.35} ${cy - r * w} ${hx} ${cy - r * w}`
        + ` A${r * 0.92} ${r * w} 0 0 1 ${hx} ${cy + r * w} C${hx - R * 0.35} ${cy + r * w} ${cx - R * 0.8} ${cy + r * 1.1 + 30} ${cx - R * 1.6} ${cy + r * 1.3 + 80}`);
    }
  } else {
    for (let k = -14; k < 30; k++) {
      const y = cy + R * 0.6 - k * d;
      const A = 22 + Math.max(0, 14 - Math.abs(k - 6)) * 5;
      out.push(`M${cx - R * 1.4} ${y + 40} C${cx - R * 0.4} ${y} ${cx - 60} ${y - A} ${cx} ${y - A} S${cx + R * 0.6} ${y + 10} ${cx + R * 1.4} ${y + 40}`);
    }
  }
  return out;
};
/** dedo visto de frente (la yema ocupa la parte de arriba); reveal = huella que aparece 0..1; scan = línea de luz que barre */
export const Fingertip: React.FC<{ f: number; x: number; y: number; s?: number; pattern: Pattern; reveal?: number; seed?: number; tone?: [string, string]; ridgeGlow?: number; koala?: boolean }> = ({ f, x, y, s = 1, pattern, reveal = 1, seed = 0, tone = ["#f2b49a", "#b86a54"], ridgeGlow = 0, koala = false }) => {
  const id = useId("ft");
  const R = 230, cy = -560;
  const paths = React.useMemo(() => ridgePaths(pattern, 0, cy, R, seed), [pattern, seed]);
  const shape = `M-250 300 L-250 ${cy} C-250 ${cy - 380} 250 ${cy - 380} 250 ${cy} L250 300 Z`;
  const tn: [string, string] = koala ? ["#4a4450", "#1e1a22"] : tone;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.38" cy="0.25" r="0.9"><stop offset="0" stopColor={koala ? "#7a7280" : "#ffe0d0"} /><stop offset="0.45" stopColor={tn[0]} /><stop offset="1" stopColor={tn[1]} /></radialGradient>
        <clipPath id={`${id}c`}><path d={shape} /></clipPath>
        <radialGradient id={`${id}m`} cx="0.5" cy="0.45" r="0.55"><stop offset="0.6" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={`${id}k`}><rect x={-300} y={cy - 420} width={600} height={1000} fill="black" /><ellipse cx={0} cy={cy - 20} rx={240} ry={330} fill={`url(#${id}m)`} /></mask>
      </defs>
      <ellipse cx={18} cy={40} rx={280} ry={60} fill="rgba(0,0,0,0.0)" />
      <path d={shape} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`} mask={`url(#${id}k)`}>
        {paths.map((d, i) => (
          <g key={i} opacity={clamp01(reveal * paths.length * 1.2 - i * 0.9)}>
            <path d={d} stroke={koala ? "rgba(10,8,14,0.65)" : "rgba(130,50,40,0.5)"} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={d} stroke={koala ? "rgba(160,150,175,0.35)" : "rgba(255,230,215,0.45)"} strokeWidth={2.2} fill="none" transform="translate(-2 -3)" />
          </g>
        ))}
        {ridgeGlow > 0 && paths.map((d, i) => <path key={`g${i}`} d={d} stroke={`rgba(255,220,140,${0.5 * ridgeGlow * (0.5 + 0.5 * Math.sin(f / 4 - i * 0.6))})`} strokeWidth={4} fill="none" style={{ mixBlendMode: "screen" }} />)}
      </g>
      {/* luz de borde */}
      <path d={`M-236 ${cy + 120} L-236 ${cy} C-236 ${cy - 360} 236 ${cy - 360} 236 ${cy}`} stroke="rgba(255,240,230,0.5)" strokeWidth={6} fill="none" />
    </g>
  );
};

// ---------------------------------------------------------------- corte de las crestas de la huella
/** vib = vibración 0..1 · slide = posición del objeto que roza (0..1) · hot = sensor encendido */
export const RidgeSection: React.FC<{ f: number; vib: number; slide: number; hot: number }> = ({ f, vib, slide, hot }) => {
  const id = useId("rs");
  const SY = 820;
  const amp = 7 * vib;
  const ridgeY = (x: number) => SY - 34 * Math.max(0, Math.sin((x / 92) * Math.PI)) ** 0.7 + Math.sin(f * 1.9 + x / 40) * amp;
  let surf = `M-300 ${ridgeY(-300)}`;
  for (let x = -300; x <= W + 300; x += 8) surf += ` L${x} ${ridgeY(x)}`;
  const body = `${surf} L${W + 300} ${H + 600} L-300 ${H + 600} Z`;
  const pac = [{ x: 330, y: 1450 }, { x: 760, y: 1500 }];
  const meis = [138, 322, 506, 690, 874];
  const ox = lerp(-500, 1500, slide);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}d`} x1="0" y1={SY - 40} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd0c0" /><stop offset="0.12" stopColor="#e88a84" /><stop offset="0.5" stopColor="#c45460" /><stop offset="1" stopColor="#6a1a2a" /></linearGradient>
        <radialGradient id={`${id}p`} cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#fff4e8" /><stop offset="0.6" stopColor="#f0c4b0" /><stop offset="1" stopColor="#c88a80" /></radialGradient>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a8a9a" /><stop offset="1" stopColor="#3a3a48" /></linearGradient>
      </defs>
      <path d={body} fill={`url(#${id}d)`} />
      <path d={surf} stroke="rgba(255,240,235,0.9)" strokeWidth={5} fill="none" />
      {/* capa de la epidermis */}
      <path d={surf} stroke="rgba(255,200,190,0.35)" strokeWidth={70} fill="none" transform="translate(0 50)" />
      {/* nervios */}
      {[...meis.map((x) => ({ x, y: SY + 120 })), ...pac].map((p, i) => (
        <path key={i} d={`M${p.x} ${p.y + 40} C${p.x + 40} ${p.y + 200} ${540 + (i - 3) * 30} ${1700} ${540 + (i - 3) * 40} ${H + 100}`} stroke="#ffd24a" strokeWidth={6} fill="none" opacity={0.85} />
      ))}
      {/* sensores pequeños bajo cada cresta */}
      {meis.map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={SY + 110} rx={24} ry={40} fill={`url(#${id}p)`} />
          <Glow x={x} y={SY + 110} r={80} color="255,210,110" k={hot * (0.5 + 0.5 * Math.sin(f / 3 + i))} />
        </g>
      ))}
      {/* sensores grandes «de cebolla» */}
      {pac.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${1 + 0.04 * vib * Math.sin(f * 2.3 + i)})`}>
          {[1, 0.8, 0.6, 0.4, 0.22].map((k, j) => <ellipse key={j} cx={0} cy={0} rx={70 * k} ry={120 * k} fill={j % 2 ? "#f6d6c8" : "#eab8a8"} stroke="rgba(160,80,70,0.4)" strokeWidth={2} />)}
          <Glow x={0} y={0} r={200} color="255,200,90" k={hot * (0.7 + 0.3 * Math.sin(f / 3 + i))} />
        </g>
      ))}
      {/* ondas de vibración que bajan desde las crestas */}
      {vib > 0 && [0, 1, 2, 3].map((k) => {
        const u = ((f / 20 + k / 4) % 1);
        return <path key={k} d={`M-100 ${SY + 60 + u * 600} Q540 ${SY + 20 + u * 600} ${W + 100} ${SY + 60 + u * 600}`} stroke={`rgba(255,240,200,${0.4 * vib * (1 - u)})`} strokeWidth={4} fill="none" />;
      })}
      {/* objeto que roza por encima (tela rugosa) */}
      <g transform={`translate(${ox} ${SY - 150})`}>
        <rect x={-360} y={-140} width={720} height={150} rx={40} fill={`url(#${id}o)`} />
        {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={-330 + i * 39} cy={10} r={12} fill="#5a5a6a" />)}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- koala (cara)
export const Koala: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => {
  const id = useId("ko");
  const bl = Math.abs(Math.sin(f / 50)) > 0.98 ? 0.15 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#c8c4cc" /><stop offset="0.6" stopColor="#8a8592" /><stop offset="1" stopColor="#4a4652" /></radialGradient>
        <radialGradient id={`${id}f`}><stop offset="0" stopColor="rgba(250,248,252,0.95)" /><stop offset="0.6" stopColor="rgba(240,236,244,0.55)" /><stop offset="1" stopColor="rgba(240,236,244,0)" /></radialGradient>
        <radialGradient id={`${id}n`} cx="0.35" cy="0.25" r="0.8"><stop offset="0" stopColor="#5a5260" /><stop offset="1" stopColor="#120e16" /></radialGradient>
      </defs>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <circle cx={sd * 250} cy={-170} r={150} fill={`url(#${id}g)`} />
          <circle cx={sd * 250} cy={-170} r={100} fill="#f0ecf2" />
          {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2 + sd * 0.3, rr = 112 + ((i * 37) % 5) * 6; return <circle key={i} cx={sd * 250 + Math.cos(a) * rr} cy={-170 + Math.sin(a) * rr} r={30 + ((i * 13) % 4) * 4} fill={`url(#${id}f)`} />; })}
          <circle cx={sd * 250} cy={-170} r={92} fill={`url(#${id}f)`} />
        </g>
      ))}
      <ellipse cx={0} cy={0} rx={270} ry={240} fill={`url(#${id}g)`} />
      <ellipse cx={0} cy={150} rx={130} ry={70} fill="#ece8ee" />
      {[-110, 110].map((ex, i) => (
        <g key={i}>
          <ellipse cx={ex} cy={-30} rx={24} ry={26 * bl} fill="#1a1418" />
          <circle cx={ex - 7} cy={-40} r={7 * bl} fill="#ffffff" />
        </g>
      ))}
      <ellipse cx={0} cy={50} rx={72} ry={100} fill={`url(#${id}n)`} />
      <ellipse cx={-22} cy={10} rx={14} ry={26} fill="rgba(255,255,255,0.35)" />
    </g>
  );
};

// ---------------------------------------------------------------- lupa
export const Loupe: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 170 }) => {
  const id = useId("lu");
  return (
    <g>
      <defs><radialGradient id={id} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="rgba(255,255,255,0.35)" /><stop offset="1" stopColor="rgba(180,210,255,0.08)" /></radialGradient></defs>
      <line x1={x + r * 0.72} y1={y + r * 0.72} x2={x + r * 1.7} y2={y + r * 1.7} stroke="#3a2a22" strokeWidth={44} strokeLinecap="round" />
      <line x1={x + r * 0.72} y1={y + r * 0.72} x2={x + r * 1.7} y2={y + r * 1.7} stroke="rgba(255,200,160,0.35)" strokeWidth={10} strokeLinecap="round" transform="translate(-8 -8)" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} stroke="#d8dce8" strokeWidth={22} />
      <circle cx={x} cy={y} r={r - 11} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
    </g>
  );
};

export { W, H, smooth };
