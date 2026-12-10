// Estilo «explainer» de la serie «¿Por qué pasa…?»: ilustración plana SIN contorno, personajes de bloques
// (cabeza grande, ojos de punto, mejillas), escenarios completos, tarjetas/carteles/bocadillos con tipografía
// redondeada (Nunito) y subtítulos ARRIBA con la palabra clave en recuadro amarillo.
import React, { useEffect } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps, delayRender, continueRender } from "remotion";
import { chunkWords, Word, FPS } from "../c2d/kit";

export { FPS };
export type { Word };
export const RF = "ExpNunito";
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const back = (x: number) => { const u = clamp01(x), c = 1.7; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
export const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export const prog = (F: number, a: number, d = 10) => clamp01((F - a) / d);

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
export const cueOf = (words: Word[]) => (text: string, n = 1): number => {
  const parts = text.split(" ").map(norm);
  let seen = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    if (parts.every((q, k) => norm(words[i + k].w) === q) && ++seen === n) return Math.round(words[i].start * FPS);
  }
  throw new Error(`cue no encontrado: «${text}» (${n})`);
};

const useNunito = () => {
  const [h] = React.useState(() => delayRender("nunito"));
  useEffect(() => {
    const a = new FontFace(RF, `url(${staticFile("fonts/nunito-latin-900-normal.woff2")})`, { weight: "900" });
    const b = new FontFace(RF, `url(${staticFile("fonts/nunito-latin-800-normal.woff2")})`, { weight: "800" });
    Promise.all([a.load(), b.load()]).then((xs) => { xs.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---------- paleta ----------
export const C = {
  skin: "#f6c9a0", skinD: "#e8b088", blush: "#f39a9a", hair: "#2b2222", navy: "#27324d", shoe: "#1d2233",
  blue: "#2f6fe0", green: "#2fc58a", pink: "#f0388f", yellow: "#ffd23f", red: "#ef3e4a", orange: "#ff9636",
  card: "#ffffff", text: "#1e1e2a", grey: "#8a93a6", shadow: "rgba(10,14,30,0.22)",
};

// ---------- subtítulos arriba ----------
const STOP = new Set(["el", "la", "los", "las", "de", "del", "en", "y", "que", "se", "un", "una", "por", "con", "al", "lo", "es", "su", "a", "mas", "ni", "tu", "no", "hay"]);
export const TopSubs: React.FC<{ f: number; words: Word[]; keys: string[] }> = ({ f, words, keys }) => {
  const chunks = React.useMemo(() => chunkWords(words, 4, 22), [words]);
  const ks = React.useMemo(() => new Set(keys.map(norm)), [keys]);
  const t = f / FPS;
  let ci = -1;
  chunks.forEach((x, i) => { if (x.start <= t + 0.03) ci = i; });
  if (ci < 0) return null;
  const c = chunks[ci];
  if (t > c.end + 0.6 || t >= (chunks[ci + 1]?.start ?? 1e9) - 0.02) return null;
  let k = -1, bl = 3;
  c.words.forEach((w, i) => {
    const n = norm(w.w);
    if (ks.has(n)) { k = i; bl = 99; } else if (/\d/.test(w.w) && bl < 50) { k = i; bl = 50; } else if (!STOP.has(n) && n.length > bl && bl < 50) { k = i; bl = n.length; }
  });
  return (
    <div style={{ position: "absolute", top: 210, left: 50, right: 50, textAlign: "center", fontFamily: RF, fontWeight: 800, fontSize: 74, lineHeight: 1.25, color: "#f7f7fa",
      textShadow: "0 4px 14px rgba(0,0,0,0.55), 0 2px 3px rgba(0,0,0,0.5)" }}>
      {c.words.map((w, i) => {
        const on = t >= w.start - 0.03, a = clamp01((t - w.start + 0.03) / 0.09);
        const hi = i === k;
        return (
          <span key={i} style={{ display: "inline-block", opacity: on ? 1 : 0, transform: `translateY(${(1 - a) * 14}px)`, marginRight: 18,
            ...(hi ? { background: C.yellow, color: C.text, textShadow: "none", fontWeight: 900, borderRadius: 14, padding: "0 14px", boxShadow: "0 6px 0 rgba(0,0,0,0.25)" } : {}) }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// ---------- piezas ----------
export const Shadow: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 150 }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={C.shadow} />;

export type HeroP = {
  x: number; y: number; s?: number; f?: number; shirt?: string; pants?: string; hair?: string; long?: boolean; skin?: string;
  armL?: number; armR?: number; mouth?: "smile" | "o" | "flat" | "sad" | "grin"; blink?: boolean; look?: number; tilt?: number;
  holdR?: React.ReactNode; holdL?: React.ReactNode; brows?: "up" | "down" | "none"; walk?: number;
};
/** personaje de bloques sin contorno (pies en x,y; ~600 px de alto a s=1). Brazos en grados desde abajo (+ = hacia fuera). */
export const Hero: React.FC<HeroP> = ({ x, y, s = 1, f = 0, shirt = C.blue, pants = C.navy, hair = C.hair, long, skin = C.skin, armL = 8, armR = 8, mouth = "smile", blink, look = 0, tilt = 0, holdR, holdL, brows = "none", walk = 0 }) => {
  const br = 1 + 0.012 * Math.sin(f * 0.15);
  const bl = blink || (f % 97) > 93;
  const lw = walk ? 18 * Math.sin(f * 0.35) : 0;
  const arm = (side: number, ang: number, hold?: React.ReactNode) => {
    const a = (side * ang * Math.PI) / 180, sx = side * 98, sy = -395, L = 165;
    const ex = sx + L * Math.sin(a), ey = sy + L * Math.cos(a);
    return (
      <g>
        <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={shirt} strokeWidth={54} strokeLinecap="round" />
        <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke="rgba(0,0,0,0.08)" strokeWidth={54} strokeLinecap="round" />
        <circle cx={ex} cy={ey + 6} r={27} fill={skin} />
        {hold && <g transform={`translate(${ex} ${ey})`}>{hold}</g>}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={0} w={130} />
      <rect x={-68 + lw * 0.3} y={-215} width={58} height={215} rx={26} fill={pants} />
      <rect x={10 - lw * 0.3} y={-215} width={58} height={215} rx={26} fill={pants} />
      <ellipse cx={-42 + lw * 0.3} cy={-8} rx={44} ry={20} fill={C.shoe} />
      <ellipse cx={42 - lw * 0.3} cy={-8} rx={44} ry={20} fill={C.shoe} />
      <g transform={`scale(1 ${br}) translate(0 ${-0.5})`}>
        {arm(-1, armL, holdL)}
        <path d="M-120 -180 L-120 -350 Q-120 -440 0 -440 Q120 -440 120 -350 L120 -180 Q0 -160 -120 -180 Z" fill={shirt} />
        <path d="M-40 -440 Q0 -405 40 -440" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={10} strokeLinecap="round" />
        {arm(1, armR, holdR)}
        <g transform={`rotate(${tilt} 0 -470)`}>
          {long && <path d="M-118 -540 Q-130 -400 -100 -370 L100 -370 Q130 -400 118 -540 Z" fill={hair} />}
          <rect x={-26} y={-470} width={52} height={40} fill={C.skinD} />
          <circle cx={-104} cy={-535} r={20} fill={skin} /><circle cx={104} cy={-535} r={20} fill={skin} />
          <circle cx={0} cy={-545} r={108} fill={skin} />
          <path d={long ? "M-112 -540 Q-118 -660 0 -660 Q118 -660 112 -540 Q90 -610 20 -615 Q-60 -600 -112 -540 Z" : "M-112 -545 Q-116 -665 0 -662 Q116 -665 112 -545 Q100 -600 60 -605 Q0 -585 -60 -600 Q-100 -595 -112 -545 Z"} fill={hair} />
          {long && <circle cx={70} cy={-640} r={22} fill={C.pink} />}
          {bl ? <g stroke={C.text} strokeWidth={8} strokeLinecap="round"><path d={`M${-50 + look} -548 h24`} /><path d={`M${26 + look} -548 h24`} /></g>
            : <g fill={C.text}><circle cx={-38 + look} cy={-548} r={12} /><circle cx={38 + look} cy={-548} r={12} /><circle cx={-34 + look} cy={-552} r={4} fill="#fff" /><circle cx={42 + look} cy={-552} r={4} fill="#fff" /></g>}
          {brows !== "none" && <g stroke={C.hair} strokeWidth={9} strokeLinecap="round">
            <path d={brows === "up" ? "M-60 -588 Q-40 -600 -20 -590" : "M-60 -594 L-20 -580"} fill="none" />
            <path d={brows === "up" ? "M20 -590 Q40 -600 60 -588" : "M20 -580 L60 -594"} fill="none" /></g>}
          <circle cx={-66} cy={-508} r={18} fill={C.blush} opacity={0.75} /><circle cx={66} cy={-508} r={18} fill={C.blush} opacity={0.75} />
          {mouth === "smile" && <path d="M-30 -500 Q0 -478 30 -500" fill="none" stroke={C.text} strokeWidth={8} strokeLinecap="round" />}
          {mouth === "flat" && <path d="M-22 -494 H22" stroke={C.text} strokeWidth={8} strokeLinecap="round" />}
          {mouth === "sad" && <path d="M-26 -484 Q0 -500 26 -484" fill="none" stroke={C.text} strokeWidth={8} strokeLinecap="round" />}
          {mouth === "o" && <ellipse cx={0} cy={-492} rx={14} ry={18} fill={C.text} />}
          {mouth === "grin" && <g><path d="M-36 -505 Q0 -460 36 -505 Z" fill={C.text} /><path d="M-18 -482 Q0 -470 18 -482 Q0 -490 -18 -482 Z" fill="#ff7a8a" /></g>}
        </g>
      </g>
    </g>
  );
};

/** tarjeta blanca con sombra (contrato, cartel, rótulo); el contenido es HTML */
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; t: number; rot?: number; bg?: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ x, y, w, h = 400, t, rot = -2, bg = C.card, color = C.text, size = 64, children, style }) => t <= 0 ? null : (
    <foreignObject x={x - w / 2 - 40} y={y - h / 2} width={w + 80} height={h} style={{ overflow: "visible" }}>
      <div style={{ width: w + 80, height: h, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${back(t / 0.28)}) rotate(${rot}deg)`, background: bg, color, fontFamily: RF, fontWeight: 900, fontSize: size, lineHeight: 1.1, textAlign: "center",
          padding: "18px 34px", borderRadius: 26, boxShadow: "0 14px 0 rgba(0,0,0,0.16), 0 18px 34px rgba(0,0,0,0.25)", maxWidth: w, ...style }}>{children}</div>
      </div>
    </foreignObject>
  );

/** bocadillo de diálogo (tail abajo hacia tx,ty) */
export const Bubble: React.FC<{ x: number; y: number; t: number; tx: number; ty: number; size?: number; children: React.ReactNode; think?: boolean }> = ({ x, y, t, tx, ty, size = 56, children, think }) => t <= 0 ? null : (
  <g>
    <g opacity={clamp01(t / 0.15)}>
      {think ? <g fill="#fff">{[0.3, 0.6].map((k, i) => <circle key={i} cx={lerp(tx, x, k)} cy={lerp(ty, y, k)} r={10 + 10 * i} />)}</g>
        : <path d={`M${x - 40} ${y + 40} L${tx} ${ty} L${x + 40} ${y + 30} Z`} fill="#fff" />}
    </g>
    <Card x={x} y={y} w={760} t={t} rot={0} size={size} style={{ borderRadius: think ? 200 : 40, padding: think ? "40px 60px" : "18px 34px", boxShadow: "0 10px 26px rgba(0,0,0,0.25)" }}>{children}</Card>
  </g>
);

/** etiqueta de precio con agujero y cordel */
export const Tag: React.FC<{ x: number; y: number; s?: number; rot?: number; price: string; bg?: string; color?: string; t?: number; strike?: number }> = ({ x, y, s = 1, rot = -8, price, bg = C.yellow, color = C.text, t = 1, strike = 0 }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * back(t / 0.25)})`}>
    <path d="M-40 -150 Q-20 -210 30 -230" stroke="#9a8a7a" strokeWidth={6} fill="none" />
    <path d="M-170 -60 L-100 -130 L170 -130 Q190 -130 190 -110 L190 110 Q190 130 170 130 L-100 130 L-170 60 Z" fill="rgba(0,0,0,0.18)" transform="translate(8 14)" />
    <path d="M-170 -60 L-100 -130 L170 -130 Q190 -130 190 -110 L190 110 Q190 130 170 130 L-100 130 L-170 60 Z" fill={bg} />
    <circle cx={-110} cy={0} r={18} fill="rgba(0,0,0,0.25)" />
    <text x={45} y={38} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={price.length > 5 ? 96 : 120} fill={color}>{price}</text>
    {strike > 0 && <path d={`M-60 0 L${-60 + 260 * strike} 0`} stroke={C.red} strokeWidth={22} strokeLinecap="round" transform="rotate(-14 60 0)" />}
  </g>
);

export const Sparkle: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#fff" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30 Z" fill={c} />
);
export const Heartish: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = C.pink }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 C-50 -5 -30 -45 0 -20 C30 -45 50 -5 0 30 Z" fill={c} />
);

/** degradado oscuro arriba para que se lean los subtítulos */
export const TopShade: React.FC = () => (
  <g>
    <defs><linearGradient id="tshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1020" stopOpacity={0.75} /><stop offset="1" stopColor="#0c1020" stopOpacity={0} /></linearGradient></defs>
    <rect x={0} y={0} width={1080} height={520} fill="url(#tshade)" />
  </g>
);

export type Scene = { at: number; zoom?: number; render: (f: number, dur: number, F: number) => React.ReactNode };
/** short completo: escenas por cues con zoom lento + subtítulos arriba + marca de serie + audio */
export const ExplainerShort: React.FC<{ scenes: Scene[]; words: Word[]; keys: string[]; total: number; audio: string; series?: string }> = ({ scenes, words, keys, total, audio, series = "🧠 ¿POR QUÉ PASA?" }) => {
  useNunito();
  const F = useCurrentFrame();
  const p = getInputProps() as { mute?: boolean; nosubs?: boolean };
  const sc = [...scenes].sort((a, b) => a.at - b.at);
  let i = 0;
  for (let k = 0; k < sc.length; k++) if (F >= sc[k].at - 2) i = k;
  const start = Math.max(0, sc[i].at - 2), end = i + 1 < sc.length ? sc[i + 1].at - 2 : total;
  const f = F - start, dur = end - start;
  const z = lerp(1, sc[i].zoom ?? 1.04, smooth(f / Math.max(dur, 1))) * (0.97 + 0.03 * easeOut(f / 6));
  return (
    <AbsoluteFill style={{ background: "#151a2c" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100)`}>{sc[i].render(f, dur, F)}</g>
        <TopShade />
      </svg>
      <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center", fontFamily: RF, fontWeight: 900, fontSize: 34, color: "rgba(255,255,255,0.85)", letterSpacing: 1 }}>{series}</div>
      {!p.nosubs && <TopSubs f={F} words={words} keys={keys} />}
      {!p.mute && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
