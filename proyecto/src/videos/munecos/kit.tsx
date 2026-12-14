// Kit «muñecos»: personajes-píldora con contorno negro, caras de meme, decorados cartoon y subtítulos de 1–2 palabras.
import React, { useEffect } from "react";
import { delayRender, continueRender, staticFile } from "remotion";
import { Word, clamp01 } from "../glow/kit";

export const K = "#151515";
export const LW = 7;
export const NF = "NunitoMunecos";

export const useNunito = () => {
  const [h] = React.useState(() => delayRender("nunito"));
  useEffect(() => {
    const ff = new FontFace(NF, `url(${staticFile("fonts/nunito-latin-900-normal.woff2")})`, { weight: "900" });
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---------------------------------------------------------------- caras
export type Face = "calm" | "smug" | "scared" | "angry" | "laugh" | "grin" | "sad" | "shock" | "flirt" | "talk";

/** cejas, ojos y boca dibujados sobre una cabeza de radio 92 centrada en (0,-120) */
const FaceDraw: React.FC<{ face: Face; f: number; ugly?: boolean; look?: number }> = ({ face, f, ugly, look = 0 }) => {
  const s = { stroke: K, strokeWidth: LW, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const lx = look * 8;
  const eyes = {
    dot: <><circle cx={-32 + lx} cy={-128} r={9} fill={K} /><circle cx={32 + lx} cy={-128} r={9} fill={K} /></>,
    line: <><line x1={-46} y1={-128} x2={-16} y2={-128} {...s} /><line x1={16} y1={-128} x2={46} y2={-128} {...s} /></>,
    big: <><circle cx={-32} cy={-130} r={24} fill="#fff" stroke={K} strokeWidth={5} /><circle cx={32} cy={-130} r={24} fill="#fff" stroke={K} strokeWidth={5} /><circle cx={-32 + lx} cy={-127} r={8} fill={K} /><circle cx={32 + lx} cy={-127} r={8} fill={K} /></>,
    happy: <><path d="M-48 -124 Q-32 -146 -16 -124" {...s} /><path d="M16 -124 Q32 -146 48 -124" {...s} /></>,
    half: <><path d="M-48 -128 L-16 -128" {...s} /><path d="M16 -128 L48 -128" {...s} /><path d="M-44 -128 Q-32 -116 -20 -128" fill={K} /><path d="M20 -128 Q32 -116 44 -128" fill={K} /></>,
  };
  const talk = 0.5 + 0.5 * Math.sin(f * 1.3);
  return (
    <g>
      {face === "calm" && <>{eyes.dot}<line x1={-18} y1={-78} x2={18} y2={-78} {...s} /></>}
      {face === "talk" && <>{eyes.dot}<ellipse cx={0} cy={-76} rx={16} ry={4 + 10 * talk} fill={K} /></>}
      {face === "smug" && <>{eyes.half}<path d="M-26 -82 Q8 -64 30 -90" {...s} /><path d="M-50 -160 L-16 -152" {...s} /><path d="M16 -156 L50 -164" {...s} /></>}
      {face === "flirt" && <>{eyes.half}<path d="M-30 -84 Q0 -60 30 -84" {...s} /></>}
      {face === "angry" && <>{eyes.dot}<path d="M-50 -162 L-14 -146" {...s} /><path d="M50 -162 L14 -146" {...s} /><path d="M-26 -74 Q0 -92 26 -74" {...s} /></>}
      {face === "scared" && <>{eyes.big}<ellipse cx={0} cy={-72} rx={14} ry={18} fill={K} /></>}
      {face === "shock" && <>{eyes.big}<ellipse cx={0} cy={-70} rx={22} ry={28} fill={K} /><ellipse cx={0} cy={-60} rx={12} ry={10} fill="#e45a6a" /></>}
      {face === "sad" && <>{eyes.dot}<path d="M-26 -70 Q0 -90 26 -70" {...s} /><path d="M-50 -150 L-16 -160" {...s} /><path d="M50 -150 L16 -160" {...s} /></>}
      {face === "laugh" && <>{eyes.happy}<path d={`M-36 -90 Q0 ${-90 + 2} 36 -90 Q30 ${-44 - 6 * talk} 0 ${-42 - 6 * talk} Q-30 ${-44 - 6 * talk} -36 -90 Z`} fill={K} /><path d={`M-18 ${-50 - 4 * talk} Q0 ${-62 - 4 * talk} 18 ${-50 - 4 * talk}`} fill="#e45a6a" /></>}
      {face === "grin" && <>{ugly ? eyes.dot : eyes.happy}
        <path d="M-40 -92 Q0 -40 40 -92 Z" fill="#fff" stroke={K} strokeWidth={LW} strokeLinejoin="round" />
        {ugly && <rect x={-6} y={-92} width={12} height={20} fill={K} />}
      </>}
      {/* rasgos del «feo»: narizota, uniceja y mejillas */}
      {ugly && <>
        <path d="M-56 -158 Q-28 -170 0 -156 Q28 -170 56 -158" stroke={K} strokeWidth={11} fill="none" strokeLinecap="round" />
        <ellipse cx={4} cy={-102} rx={22} ry={18} fill="#f0b9a0" stroke={K} strokeWidth={5} />
        <circle cx={-56} cy={-96} r={12} fill="rgba(240,120,120,0.35)" /><circle cx={60} cy={-96} r={12} fill="rgba(240,120,120,0.35)" />
      </>}
    </g>
  );
};

// ---------------------------------------------------------------- pelos y complementos
export type Hair = "none" | "quiff" | "messy" | "long" | "bun" | "bob" | "cap" | "curly";
const HairDraw: React.FC<{ hair: Hair; color: string; back?: boolean }> = ({ hair, color, back }) => {
  const st = { stroke: K, strokeWidth: LW, strokeLinejoin: "round" as const };
  if (back) {
    if (hair === "long") return <path d="M-100 -130 Q-110 30 -70 40 L70 40 Q110 30 100 -130 Z" fill={color} {...st} />;
    return null;
  }
  switch (hair) {
    case "quiff": return <path d="M-90 -150 Q-96 -230 -20 -236 Q40 -280 104 -226 Q120 -196 92 -168 Q60 -200 10 -190 Q-40 -200 -70 -160 Z" fill={color} {...st} />;
    case "messy": return <g>{[-60, -30, 0, 30, 60].map((x, i) => <path key={i} d={`M${x - 22} -196 L${x} ${-240 - (i % 2) * 18} L${x + 22} -196 Z`} fill={color} {...st} />)}<path d="M-84 -176 Q0 -230 84 -176 Q0 -200 -84 -176 Z" fill={color} {...st} /></g>;
    case "long": return <path d="M-96 -140 Q-90 -226 0 -222 Q90 -226 96 -140 Q40 -190 -20 -176 Q-60 -170 -96 -140 Z" fill={color} {...st} />;
    case "bob": return <path d="M-100 -96 Q-110 -226 0 -224 Q110 -226 100 -96 L76 -96 Q80 -170 0 -176 Q-80 -170 -76 -96 Z" fill={color} {...st} />;
    case "bun": return <g><circle cx={0} cy={-236} r={36} fill={color} {...st} /><path d="M-92 -140 Q-90 -222 0 -220 Q90 -222 92 -140 Q30 -186 -92 -140 Z" fill={color} {...st} /></g>;
    case "curly": return <g>{Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.05 + (i / 8) * 0.9); return <circle key={i} cx={Math.cos(a) * 88} cy={-120 + Math.sin(a) * 92} r={30} fill={color} {...st} />; })}</g>;
    case "cap": return <g><path d="M-94 -150 Q-90 -232 0 -230 Q90 -232 94 -150 Z" fill={color} {...st} /><path d="M40 -156 L150 -150 Q156 -132 40 -138 Z" fill={color} {...st} /></g>;
    default: return null;
  }
};

// ---------------------------------------------------------------- personaje
export type Arms = "down" | "crossed" | "wave" | "up" | "hips" | "point";
export const Guy: React.FC<{
  x: number; y: number; s?: number; f: number; face?: Face; ugly?: boolean; hair?: Hair; hairC?: string; body?: string; skin?: string;
  arms?: Arms; sweat?: number; tilt?: number; bounce?: number; flip?: boolean; shades?: boolean; sparkle?: number; look?: number; blush?: number; chubby?: boolean; glasses?: boolean; coat?: boolean;
}> = ({ x, y, s = 1, f, face = "calm", ugly, hair = "none", hairC = "#5a3a22", body = "#ffffff", skin = "#ffffff", arms = "down", sweat = 0, tilt = 0, bounce = 0, flip, shades, sparkle = 0, look = 0, blush = 0, chubby, glasses, coat }) => {
  const by = -Math.abs(Math.sin(f / 5)) * 10 * bounce;
  const bw = chubby ? 150 : 124;
  const sl = { stroke: K, strokeWidth: LW, strokeLinecap: "round" as const, fill: "none" };
  const arm = (side: 1 | -1) => {
    const sx = side * (bw / 2 - 12);
    switch (arms) {
      case "crossed": return <path d={`M${sx} 20 Q${-side * 10} 70 ${-side * 30} 50`} {...sl} />;
      case "wave": return side === 1 ? <path d={`M${sx} 20 L${sx + 60} ${-50 + Math.sin(f / 3) * 14} L${sx + 70} ${-110 + Math.sin(f / 3) * 20}`} {...sl} /> : <path d={`M${sx} 20 L${sx - 50} 100`} {...sl} />;
      case "up": return <path d={`M${sx} 20 L${sx + side * 60} -60 L${sx + side * 70} ${-120 + Math.sin(f / 2 + side) * 10}`} {...sl} />;
      case "hips": return <path d={`M${sx} 20 L${sx + side * 50} 60 L${sx + side * 6} 100`} {...sl} />;
      case "point": return side === 1 ? <path d={`M${sx} 20 L${sx + 110} 0`} {...sl} /> : <path d={`M${sx} 20 L${sx - 50} 100`} {...sl} />;
      default: return <path d={`M${sx} 20 L${sx + side * 50} 100`} {...sl} />;
    }
  };
  return (
    <g transform={`translate(${x} ${y + by}) rotate(${tilt}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round">
      <line x1={-22} y1={150} x2={-26} y2={250} {...sl} /><line x1={22} y1={150} x2={26} y2={250} {...sl} />
      <path d="M-46 252 L-14 252" {...sl} /><path d="M14 252 L46 252" {...sl} />
      <HairDraw hair={hair} color={hairC} back />
      <rect x={-bw / 2} y={-40} width={bw} height={210} rx={bw / 2} fill={body} stroke={K} strokeWidth={LW} />
      <rect x={-bw / 2 + 18} y={-20} width={22} height={150} rx={11} fill="rgba(255,255,255,0.3)" />
      {coat && <><path d={`M${-bw / 2 + 4} -10 L-14 60 L-14 160`} stroke={K} strokeWidth={5} fill="none" /><path d={`M${bw / 2 - 4} -10 L14 60 L14 160`} stroke={K} strokeWidth={5} fill="none" /><rect x={-8} y={60} width={16} height={100} fill="#7cc8ff" stroke={K} strokeWidth={4} /></>}
      {arm(1)}{arm(-1)}
      <circle cx={0} cy={-120} r={92} fill={skin} stroke={K} strokeWidth={LW} />
      {blush > 0 && <><ellipse cx={-52} cy={-96} rx={18} ry={10} fill={`rgba(240,110,130,${0.55 * blush})`} /><ellipse cx={52} cy={-96} rx={18} ry={10} fill={`rgba(240,110,130,${0.55 * blush})`} /></>}
      <FaceDraw face={face} f={f} ugly={ugly} look={look} />
      {glasses && <g fill="rgba(255,255,255,0.25)" stroke={K} strokeWidth={6}><circle cx={-32} cy={-128} r={26} /><circle cx={32} cy={-128} r={26} /><line x1={-6} y1={-128} x2={6} y2={-128} /></g>}
      {shades && <g><rect x={-62} y={-150} width={54} height={38} rx={12} fill={K} /><rect x={8} y={-150} width={54} height={38} rx={12} fill={K} /><line x1={-8} y1={-140} x2={8} y2={-140} stroke={K} strokeWidth={6} /><rect x={-54} y={-146} width={16} height={8} rx={4} fill="rgba(255,255,255,0.5)" /></g>}
      <HairDraw hair={hair} color={hairC} />
      {sweat > 0 && <path d="M66 -196 q 16 26 0 36 q -16 -10 0 -36 Z" fill="#7cc8ff" stroke={K} strokeWidth={4} transform={`translate(0 ${sweat * 30})`} opacity={clamp01(sweat * 3)} />}
      {sparkle > 0 && <Sparkle x={36} y={-70} r={34 * sparkle} rot={f * 3} />}
    </g>
  );
};

export const Sparkle: React.FC<{ x: number; y: number; r: number; rot?: number; color?: string }> = ({ x, y, r, rot = 0, color = "#fff6b0" }) => (
  r <= 0 ? null : <path transform={`translate(${x} ${y}) rotate(${rot})`} d={`M0 ${-r} Q${r * 0.18} ${-r * 0.18} ${r} 0 Q${r * 0.18} ${r * 0.18} 0 ${r} Q${-r * 0.18} ${r * 0.18} ${-r} 0 Q${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`} fill={color} stroke={K} strokeWidth={4} />
);

export const Heart: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 1, op = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={op} d="M0 30 C-60 -10 -40 -60 0 -30 C40 -60 60 -10 0 30 Z" fill="#ff5a7a" stroke={K} strokeWidth={5} strokeLinejoin="round" />
);

/** grillo (silencio incómodo) */
export const Cricket: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y + (Math.sin(f / 2) > 0.7 ? -10 : 0)})`} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={0} rx={46} ry={22} fill="#6bbf4e" stroke={K} strokeWidth={5} />
    <circle cx={44} cy={-8} r={18} fill="#6bbf4e" stroke={K} strokeWidth={5} /><circle cx={50} cy={-12} r={4} fill={K} />
    <path d="M56 -22 Q80 -70 110 -60" stroke={K} strokeWidth={4} fill="none" /><path d="M48 -24 Q60 -80 90 -84" stroke={K} strokeWidth={4} fill="none" />
    <path d="M-20 10 L-50 -30 L-60 30" stroke={K} strokeWidth={5} fill="none" /><path d="M10 18 L4 40" stroke={K} strokeWidth={5} /><path d="M24 18 L30 40" stroke={K} strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- subtítulos 1–2 palabras
export const chunkSubs = (ws: Word[]) => {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of ws) { cur.push(w); if (cur.length >= 2 || /[.,:;?!…]$/.test(w.w) || w.w.length > 7) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur);
  return out;
};
export const Subs: React.FC<{ t: number; words: Word[]; top?: number; hi?: string[] }> = ({ t, words, top = 1300, hi = [] }) => {
  const chunks = React.useMemo(() => chunkSubs(words), [words]);
  let ci = -1;
  chunks.forEach((x, i) => { if (x[0].start <= t + 0.03) ci = i; });
  if (ci < 0) return null;
  const ch = chunks[ci];
  if (t > ch[ch.length - 1].end + 0.4) return null;
  const pop = clamp01((t - ch[0].start + 0.03) / 0.08);
  const nrm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, textAlign: "center", fontFamily: NF, fontWeight: 900, fontSize: 84, color: "#fff",
      WebkitTextStroke: "12px #111", paintOrder: "stroke fill", textShadow: "0 5px 0 #111", transform: `scale(${0.9 + 0.1 * pop})` }}>
      {ch.map((w, i) => <span key={i} style={{ color: hi.includes(nrm(w.w)) ? "#ffd23f" : "#fff" }}>{w.w}{i < ch.length - 1 ? " " : ""}</span>)}
    </div>
  );
};

// ---------------------------------------------------------------- piezas de cómic
/** bocadillo de diálogo o de pensamiento que aparece con un «pop» */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; tx: number; ty: number; think?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, k, tx, ty, think, children }) => {
  if (k <= 0) return null;
  const sc = k < 1 ? 0.3 + 0.7 * Math.min(1.12, k * 1.25) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`}>
      {think ? <>
        <circle cx={lerpN(x, tx, 0.55)} cy={lerpN(y + h / 2, ty, 0.55)} r={16} fill="#fff" stroke={K} strokeWidth={5} />
        <circle cx={lerpN(x, tx, 0.82)} cy={lerpN(y + h / 2, ty, 0.82)} r={10} fill="#fff" stroke={K} strokeWidth={5} />
      </> : <path d={`M${x - 30} ${y + h / 2 - 6} L${tx} ${ty} L${x + 30} ${y + h / 2 - 6} Z`} fill="#fff" stroke={K} strokeWidth={LW} strokeLinejoin="round" />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={think ? h / 2 : 40} fill="#fff" stroke={K} strokeWidth={LW} />
      {!think && <rect x={x - 26} y={y + h / 2 - 12} width={52} height={16} fill="#fff" />}
      {children}
    </g>
  );
};
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

/** texto de cómic grande con contorno (IMPONE, SÍ…) */
export const Pow: React.FC<{ x: number; y: number; text: string; k: number; size?: number; color?: string; rot?: number }> = ({ x, y, text, k, size = 120, color = "#ffd23f", rot = -6 }) => {
  if (k <= 0) return null;
  const sc = k < 1 ? Math.min(1.15, k * 1.4) : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={NF} fontWeight={900} fontSize={size} fill={color} stroke={K} strokeWidth={size * 0.14} paintOrder="stroke" strokeLinejoin="round">{text}</text>
    </g>
  );
};

/** fondo de rayos tipo cómic */
export const Rays: React.FC<{ cx: number; cy: number; a: string; b: string; f: number }> = ({ cx, cy, a, b, f }) => (
  <g>
    <rect x={-1200} y={-1200} width={3500} height={4400} fill={a} />
    {Array.from({ length: 16 }, (_, i) => { const a0 = (i / 16) * Math.PI * 2 + f / 120, a1 = a0 + Math.PI / 16; const R = 4000;
      return <path key={i} d={`M${cx} ${cy} L${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R} Z`} fill={b} />; })}
  </g>
);

/** mundo con cámara: centro (x, y) y zoom z */
export const World: React.FC<{ x: number; y: number; z: number; shake?: number; children: React.ReactNode }> = ({ x, y, z, shake = 0, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(${540 + shake} ${1920 * 0.55}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
  </svg>
);
