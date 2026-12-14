// Personas en vector plano con degradados (sin contorno), estilo «glow»: cabeza grande, ojos de punto con brillo,
// mejillas, ropa con luz de borde. Origen = entre los pies.
import React from "react";
import { useId, clamp01, lerp } from "./kit";

export type Expr = "smile" | "laugh" | "sad" | "smug" | "shock" | "bored" | "talk" | "think" | "grin" | "flirt" | "sleep";
export type HairT = "quiff" | "messy" | "long" | "bob" | "bun" | "curly" | "short" | "bald";
export type Pose = "down" | "crossed" | "wave" | "up" | "hips" | "talk" | "ear" | "write" | "chin" | "point";

export type Look = {
  skin?: string; hair?: HairT; hairC?: string; top?: string; pants?: string; shoes?: string;
  ugly?: boolean; handsome?: boolean; glasses?: boolean; coat?: boolean; chubby?: boolean; fem?: boolean;
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

// ---------------------------------------------------------------- cabeza (centro 0,0; radio ~100)
export const Head: React.FC<{ look: Look; expr?: Expr; f: number; blush?: number; look_?: number; blink?: boolean }> = ({ look, expr = "smile", f, blush = 0.6, look_ = 0 }) => {
  const id = useId("hd");
  const skin = look.skin ?? "#f2c4a2";
  const hc = look.hairC ?? "#4a2e1c";
  const hair = look.hair ?? "short";
  const talk = 0.5 + 0.5 * Math.sin(f * 1.25);
  const blinkNow = (f % 97) < 4 && expr !== "laugh" && expr !== "smug" && expr !== "bored";
  const ex = look_ * 7;
  const D = "#2a1a1c";
  const eye = (x: number) => blinkNow
    ? <path key={x} d={`M${x - 12} -6 Q${x} 0 ${x + 12} -6`} stroke={D} strokeWidth={5} fill="none" strokeLinecap="round" />
    : <g key={x}><ellipse cx={x + ex} cy={-8} rx={11} ry={14} fill={D} /><circle cx={x + ex + 4} cy={-13} r={4} fill="#fff" /></g>;
  const hairBack = hair === "long" ? <path d="M-104 -30 Q-120 150 -80 190 L80 190 Q120 150 104 -30 Q0 -40 -104 -30 Z" fill={`url(#${id}h)`} />
    : hair === "bob" ? <path d="M-110 -20 Q-118 90 -86 100 L86 100 Q118 90 110 -20 Z" fill={`url(#${id}h)`} /> : null;
  const hairFront = {
    quiff: <path d="M-96 -40 Q-104 -120 -40 -132 Q20 -190 96 -136 Q118 -104 98 -50 Q80 -96 30 -98 Q-30 -104 -70 -70 Q-86 -60 -96 -40 Z" fill={`url(#${id}h)`} />,
    messy: <g fill={`url(#${id}h)`}><path d="M-98 -36 Q-108 -112 -40 -122 Q0 -150 50 -126 Q104 -116 98 -40 Q70 -84 20 -80 Q-50 -86 -98 -36 Z" />{[-60, -26, 8, 42, 72].map((x, i) => <path key={i} d={`M${x - 20} -110 L${x + 4} ${-150 - (i % 2) * 16} L${x + 22} -104 Z`} />)}</g>,
    long: <path d="M-100 -20 Q-104 -128 0 -126 Q104 -128 100 -20 Q60 -96 -10 -90 Q-50 -86 -100 -20 Z" fill={`url(#${id}h)`} />,
    bob: <path d="M-104 -10 Q-108 -128 0 -128 Q108 -128 104 -10 Q86 -82 30 -86 Q-40 -98 -104 -10 Z" fill={`url(#${id}h)`} />,
    bun: <g fill={`url(#${id}h)`}><circle cx={0} cy={-142} r={40} /><path d="M-98 -26 Q-102 -124 0 -122 Q102 -124 98 -26 Q50 -86 -98 -26 Z" /></g>,
    curly: <g fill={`url(#${id}h)`}>{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.0 + (i / 10) * 1.0); return <circle key={i} cx={Math.cos(a) * 92} cy={-20 + Math.sin(a) * 100} r={34} />; })}</g>,
    short: <path d="M-96 -36 Q-100 -124 0 -124 Q100 -124 96 -36 Q60 -86 0 -84 Q-60 -86 -96 -36 Z" fill={`url(#${id}h)`} />,
    bald: null,
  }[hair];
  const m = expr;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}s`} cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor={shade(skin, 0.18)} /><stop offset="1" stopColor={shade(skin, -0.12)} /></radialGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(hc, 0.22)} /><stop offset="1" stopColor={shade(hc, -0.25)} /></linearGradient>
      </defs>
      {hairBack}
      {/* orejas */}
      <ellipse cx={-98} cy={0} rx={look.ugly ? 26 : 18} ry={look.ugly ? 32 : 24} fill={shade(skin, -0.08)} />
      <ellipse cx={98} cy={0} rx={look.ugly ? 26 : 18} ry={look.ugly ? 32 : 24} fill={shade(skin, -0.08)} />
      {/* cara */}
      {look.handsome
        ? <path d="M-96 -20 Q-98 -120 0 -122 Q98 -120 96 -20 Q92 70 40 104 Q0 120 -40 104 Q-92 70 -96 -20 Z" fill={`url(#${id}s)`} />
        : <ellipse cx={0} cy={0} rx={look.chubby ? 106 : 98} ry={112} fill={`url(#${id}s)`} />}
      {look.handsome && <path d="M-70 50 Q0 110 70 50 Q60 96 0 112 Q-60 96 -70 50 Z" fill="rgba(60,40,30,0.10)" />}
      {/* mejillas */}
      <ellipse cx={-56} cy={30} rx={20} ry={12} fill={`rgba(240,110,120,${0.45 * blush})`} />
      <ellipse cx={56} cy={30} rx={20} ry={12} fill={`rgba(240,110,120,${0.45 * blush})`} />
      {/* ojos */}
      {m === "laugh" || m === "flirt" ? <>
        <path d="M-50 -4 Q-36 -22 -22 -4" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M22 -4 Q36 -22 50 -4" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />
      </> : m === "smug" || m === "bored" ? <>
        <path d="M-50 -8 L-22 -8" stroke={D} strokeWidth={6} strokeLinecap="round" /><path d="M-48 -8 Q-36 6 -24 -8" fill={D} />
        <path d="M22 -8 L50 -8" stroke={D} strokeWidth={6} strokeLinecap="round" /><path d="M24 -8 Q36 6 48 -8" fill={D} />
      </> : m === "sleep" ? <>
        <path d="M-50 -6 Q-36 6 -22 -6" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M22 -6 Q36 6 50 -6" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />
      </> : m === "shock" ? <>
        <circle cx={-36} cy={-8} r={17} fill="#fff" /><circle cx={-36} cy={-6} r={8} fill={D} />
        <circle cx={36} cy={-8} r={17} fill="#fff" /><circle cx={36} cy={-6} r={8} fill={D} />
      </> : <>{eye(-36)}{eye(36)}</>}
      {/* cejas */}
      {look.ugly
        ? <path d="M-62 -38 Q-30 -54 0 -40 Q30 -54 62 -38" stroke={shade(hc, -0.2)} strokeWidth={13} fill="none" strokeLinecap="round" />
        : m === "sad" ? <><path d="M-54 -34 L-22 -44" stroke={shade(hc, -0.1)} strokeWidth={8} strokeLinecap="round" /><path d="M54 -34 L22 -44" stroke={shade(hc, -0.1)} strokeWidth={8} strokeLinecap="round" /></>
        : m === "think" || m === "smug" ? <><path d="M-54 -40 L-22 -36" stroke={shade(hc, -0.1)} strokeWidth={8} strokeLinecap="round" /><path d="M22 -46 L54 -54" stroke={shade(hc, -0.1)} strokeWidth={8} strokeLinecap="round" /></>
        : <><path d="M-54 -38 Q-38 -48 -22 -40" stroke={shade(hc, -0.1)} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M22 -40 Q38 -48 54 -38" stroke={shade(hc, -0.1)} strokeWidth={8} fill="none" strokeLinecap="round" /></>}
      {/* nariz */}
      {look.ugly ? <ellipse cx={4} cy={26} rx={30} ry={24} fill={shade(skin, -0.12)} />
        : <path d="M-6 14 Q4 30 -8 34" stroke={shade(skin, -0.3)} strokeWidth={5} fill="none" strokeLinecap="round" />}
      {look.ugly && <ellipse cx={-4} cy={18} rx={10} ry={6} fill="rgba(255,255,255,0.35)" />}
      {/* boca */}
      {m === "smile" && <path d="M-26 56 Q0 76 26 56" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {m === "flirt" && <path d="M-24 56 Q0 74 24 56" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {m === "sad" && <path d="M-22 70 Q0 54 22 70" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {m === "think" && <path d="M-16 64 L18 58" stroke={D} strokeWidth={6} strokeLinecap="round" />}
      {m === "smug" && <path d="M-24 60 Q6 72 28 50" stroke={D} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {(m === "laugh" || m === "grin") && <g>
        <path d={`M-36 48 Q0 52 36 48 Q32 ${92 + (m === "laugh" ? 10 * talk : 0)} 0 ${96 + (m === "laugh" ? 10 * talk : 0)} Q-32 ${92 + (m === "laugh" ? 10 * talk : 0)} -36 48 Z`} fill="#5a1e2a" />
        <path d="M-32 49 Q0 53 32 49 L30 60 Q0 64 -30 60 Z" fill="#fff" />
        {look.ugly && <rect x={-5} y={49} width={10} height={13} fill="#5a1e2a" />}
        <ellipse cx={0} cy={84 + (m === "laugh" ? 8 * talk : 0)} rx={16} ry={7} fill="#e45a6a" />
      </g>}
      {m === "sleep" && <ellipse cx={0} cy={64} rx={10} ry={6 + 3 * Math.sin(f / 12)} fill="#5a1e2a" />}
      {m === "talk" && <ellipse cx={0} cy={62} rx={16} ry={5 + 11 * talk} fill="#5a1e2a" />}
      {m === "shock" && <ellipse cx={0} cy={66} rx={18} ry={24} fill="#5a1e2a" />}
      {m === "bored" && <ellipse cx={0} cy={66} rx={20} ry={8 + 18 * clamp01(Math.sin(f / 9))} fill="#5a1e2a" />}
      {look.glasses && <g fill="rgba(255,255,255,0.12)" stroke="#3a2a3a" strokeWidth={6}><circle cx={-36} cy={-8} r={28} /><circle cx={36} cy={-8} r={28} /><line x1={-8} y1={-10} x2={8} y2={-10} /></g>}
      {hairFront}
      {/* luz de borde */}
      <path d="M-70 -86 Q-96 -40 -92 10" stroke="rgba(255,255,255,0.22)" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- cuerpo completo
export const Person: React.FC<{ x: number; y: number; s?: number; f: number; look: Look; expr?: Expr; pose?: Pose; blush?: number; bob?: number; tilt?: number; flip?: boolean; eyes?: number; children?: React.ReactNode }> = ({ x, y, s = 1, f, look, expr = "smile", pose = "down", blush = 0.6, bob = 0, tilt = 0, flip, eyes = 0, children }) => {
  const id = useId("pp");
  const top = look.top ?? "#4a7cff", pants = look.pants ?? "#2a2f45", shoes = look.shoes ?? "#1c1c24";
  const skin = look.skin ?? "#f2c4a2";
  const bw = look.chubby ? 1.18 : 1;
  const by = -Math.abs(Math.sin(f / 6)) * 14 * bob;
  const sh = (look.fem ? 118 : 138) * bw, hp = (look.fem ? 112 : 110) * bw;
  const sleeve = look.coat ? "#f4f4fa" : top;
  const W2 = 54;
  // brazos: hombro → codo → mano (coordenadas locales)
  const wave = Math.sin(f / 4);
  const arms: Record<Pose, [number, number][][]> = {
    down: [[[-sh, -560], [-sh - 28, -440], [-sh - 20, -330]], [[sh, -560], [sh + 28, -440], [sh + 20, -330]]],
    crossed: [[[-sh, -560], [-sh + 10, -450], [sh - 50, -470]], [[sh, -560], [sh - 10, -440], [-sh + 50, -455]]],
    wave: [[[-sh, -560], [-sh - 28, -440], [-sh - 20, -330]], [[sh, -560], [sh + 90, -620], [sh + 110 + wave * 20, -760]]],
    up: [[[-sh, -560], [-sh - 90, -660], [-sh - 100, -800 + wave * 10]], [[sh, -560], [sh + 90, -660], [sh + 100, -800 - wave * 10]]],
    hips: [[[-sh, -560], [-sh - 80, -450], [-hp + 4, -360]], [[sh, -560], [sh + 80, -450], [hp - 4, -360]]],
    talk: [[[-sh, -560], [-sh - 28, -440], [-sh - 20, -330]], [[sh, -560], [sh + 70, -470], [sh + 40 + wave * 18, -560 + Math.cos(f / 4) * 12]]],
    ear: [[[-sh, -560], [-sh - 28, -440], [-sh - 20, -330]], [[sh, -560], [sh + 70, -640], [112, -780]]],
    write: [[[-sh, -560], [-sh + 20, -450], [-30, -470]], [[sh, -560], [sh - 10, -450], [40 + Math.sin(f / 2) * 10, -480]]],
    chin: [[[-sh, -560], [-sh + 10, -450], [sh - 60, -470]], [[sh, -560], [sh + 30, -460], [40, -640]]],
    point: [[[-sh, -560], [-sh - 28, -440], [-sh - 20, -330]], [[sh, -560], [sh + 120, -560], [sh + 230, -580]]],
  };
  const armPath = (p: [number, number][]) => `M${p[0][0]} ${p[0][1]} Q${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]}`;
  return (
    <g transform={`translate(${x} ${y + by}) rotate(${tilt}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={shade(top, 0.2)} /><stop offset="1" stopColor={shade(top, -0.22)} /></linearGradient>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={shade(pants, 0.15)} /><stop offset="1" stopColor={shade(pants, -0.2)} /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c9c8de" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={170 * bw} ry={26} fill="rgba(0,0,0,0.35)" />
      {/* piernas */}
      <rect x={-hp + 14} y={-350} width={hp - 22} height={340} rx={40} fill={`url(#${id}p)`} />
      <rect x={8} y={-350} width={hp - 22} height={340} rx={40} fill={`url(#${id}p)`} />
      <ellipse cx={-hp / 2 - 6} cy={-8} rx={62} ry={26} fill={shoes} /><ellipse cx={hp / 2 + 6} cy={-8} rx={62} ry={26} fill={shoes} />
      {/* brazo de atrás si cruza */}
      {/* torso */}
      <path d={`M${-sh} -540 Q${-sh} -600 ${-sh + 50} -604 L${sh - 50} -604 Q${sh} -600 ${sh} -540 L${hp} -330 Q${hp} -300 ${hp - 30} -300 L${-hp + 30} -300 Q${-hp} -300 ${-hp} -330 Z`} fill={look.coat ? `url(#${id}c)` : `url(#${id}t)`} />
      {look.coat && <path d={`M-60 -604 L0 -470 L60 -604 Z`} fill={`url(#${id}t)`} />}
      {look.coat && <><path d={`M-60 -604 L-10 -440 L-10 -300`} stroke="#b9b8d0" strokeWidth={6} fill="none" /><path d={`M60 -604 L10 -440 L10 -300`} stroke="#b9b8d0" strokeWidth={6} fill="none" /></>}
      {!look.coat && <path d={`M-44 -604 Q0 -560 44 -604 Z`} fill={shade(skin, -0.05)} />}
      <path d={`M${-sh + 18} -560 Q${-sh + 10} -440 ${-hp + 18} -320`} stroke="rgba(255,255,255,0.22)" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* cuello */}
      <rect x={-34} y={-660} width={68} height={70} rx={20} fill={shade(skin, -0.1)} />
      {/* brazos */}
      {arms[pose].map((p, i) => (
        <g key={i}>
          <path d={armPath(p)} stroke={look.coat ? "#e8e7f2" : shade(sleeve, -0.05)} strokeWidth={W2} fill="none" strokeLinecap="round" />
          <circle cx={p[2][0]} cy={p[2][1]} r={30} fill={skin} />
        </g>
      ))}
      {children}
      {/* cabeza */}
      <g transform={`translate(0 -770)`}><Head look={look} expr={expr} f={f} blush={blush} look_={eyes} /></g>
    </g>
  );
};

/** corazón con brillo */
export const Heart: React.FC<{ x: number; y: number; s?: number; op?: number; color?: string }> = ({ x, y, s = 1, op = 1, color = "#ff5a8a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M0 34 C-70 -10 -46 -70 0 -36 C46 -70 70 -10 0 34 Z" fill={color} />
    <ellipse cx={-22} cy={-30} rx={10} ry={6} fill="rgba(255,255,255,0.6)" transform="rotate(-30 -22 -30)" />
  </g>
);

export const Hearts: React.FC<{ f: number; t0: number; x: number; y: number; n?: number; spread?: number }> = ({ f, t0, x, y, n = 5, spread = 160 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const k = clamp01((f - t0 - i * 8) / 40); return k > 0 && k < 1 ? <Heart key={i} x={x + Math.sin(i * 2.3) * spread * (0.4 + k)} y={y - k * 300} s={0.6 + 0.4 * Math.sin(k * 3)} op={1 - k} /> : null; })}</g>
);

/** destello de cuatro puntas */
export const Twinkle: React.FC<{ x: number; y: number; r: number; rot?: number }> = ({ x, y, r, rot = 0 }) => r <= 0 ? null : (
  <path transform={`translate(${x} ${y}) rotate(${rot})`} d={`M0 ${-r} Q${r * 0.15} ${-r * 0.15} ${r} 0 Q${r * 0.15} ${r * 0.15} 0 ${r} Q${-r * 0.15} ${r * 0.15} ${-r} 0 Q${-r * 0.15} ${-r * 0.15} 0 ${-r} Z`} fill="#fffbe0" />
);

export { lerp };
