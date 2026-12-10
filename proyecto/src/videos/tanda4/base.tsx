// Base común de la tanda 4 (voz Kokoro + tiempos faster-whisper): un «look» por estilo, escenas ancladas a palabras,
// subtítulos con los colores del estilo y filtros SVG (tinta que hierve, plastilina, grano de papel).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { useFont, FONT, chunkWords, Word, FPS } from "../c2d/kit";

export { FONT, FPS };
export type { Word };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const back = (x: number) => { const u = clamp01(x), c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export const wob = (f: number, hz = 0.5, amp = 1, ph = 0) => amp * Math.sin((f / FPS) * hz * Math.PI * 2 + ph);

export type Look = {
  ink: string; lw: number;          // contorno ("none" = sin contorno) y grosor relativo (1 ≈ 9 px)
  filter?: string;                  // filtro de toda la escena (p. ej. url(#boil))
  obj?: string;                     // filtro de los objetos (p. ej. url(#puff) en plastilina)
  sub: { fill: string; stroke: string; key: string; size?: number; top?: number; sw?: number };
  label: React.CSSProperties;       // rótulos (cajas de texto dentro de la escena)
  labelHi: string;                  // color de la palabra destacada en rótulos
};
export const st = (L: Look, k = 1) => (L.ink === "none" ? {} : { stroke: L.ink, strokeWidth: 9 * L.lw * k, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

/** filtros SVG de todos los estilos */
export const Filters: React.FC<{ f: number }> = ({ f }) => (
  <defs>
    <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={Math.floor(f / 4) % 7} result="t" />
      <feDisplacementMap in="SourceGraphic" in2="t" scale={7} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="paper" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0.09 0" result="g" />
      <feComposite in="g" in2="SourceGraphic" operator="over" />
    </filter>
    <filter id="clay" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={3} seed={4} result="n" />
      <feDiffuseLighting in="n" surfaceScale={1.6} lightingColor="#ffffff" result="l"><feDistantLight azimuth={-40} elevation={60} /></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1={1.05} k2={0} k3={0} k4={0} result="t" />
      <feComposite in="t" in2="SourceAlpha" operator="in" />
    </filter>
    <filter id="puff" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={9} result="b" />
      <feDiffuseLighting in="b" surfaceScale={7} lightingColor="#ffffff" result="d"><feDistantLight azimuth={-50} elevation={50} /></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1={1.25} k2={0} k3={0} k4={0} result="lit" />
      <feComposite in="lit" in2="SourceAlpha" operator="in" result="body" />
      <feDropShadow dx={8} dy={10} stdDeviation={6} floodColor="#4a2a10" floodOpacity={0.35} />
    </filter>
  </defs>
);

/** rótulo dentro del SVG (foreignObject → mismo CSS que los rótulos del estilo) */
export const Label: React.FC<{ L: Look; x: number; y: number; t: number; w?: number; size?: number; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> =
  ({ L, x, y, t, w = 900, size = 70, rot = -2, style, children }) => t <= 0 ? null : (
    <foreignObject x={x - w / 2} y={y - 200} width={w} height={400} style={{ overflow: "visible" }}>
      <div style={{ width: w, height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${back(t / 0.3)}) rotate(${rot}deg)`, padding: "14px 30px", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.1, textAlign: "center", ...L.label, ...style }}>{children}</div>
      </div>
    </foreignObject>
  );

const STOPW = new Set(["el", "la", "los", "las", "de", "del", "en", "y", "que", "se", "un", "una", "por", "con", "al", "lo", "es", "sus", "su", "a", "mas", "solo", "tan", "le", "ni"]);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");

/** subtítulos por frases (palabra clave en color) con los colores del estilo */
export const StyleSubs: React.FC<{ f: number; words: Word[]; keys: string[]; L: Look }> = ({ f, words, keys, L }) => {
  const chunks = React.useMemo(() => chunkWords(words, 4, 20), [words]);
  const ks = React.useMemo(() => new Set(keys.map(norm)), [keys]);
  const t = f / FPS;
  let ci = -1;
  chunks.forEach((x, i) => { if (x.start <= t + 0.03) ci = i; });
  if (ci < 0) return null;
  const c = chunks[ci];
  if (t > c.end + 0.5 || t >= (chunks[ci + 1]?.start ?? 1e9)) return null;
  let k = -1, bl = 4;
  c.words.forEach((w, i) => {
    const n = norm(w.w);
    if (ks.has(n)) { k = i; bl = 99; } else if (/\d/.test(w.w) && bl < 50) { k = i; bl = 50; } else if (!STOPW.has(n) && n.length > bl && bl < 50) { k = i; bl = n.length; }
  });
  const s = back((t - c.start) / 0.14);
  const size = L.sub.size ?? 82;
  return (
    <div style={{ position: "absolute", top: L.sub.top ?? 1420, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.12,
      color: L.sub.fill, WebkitTextStroke: `${L.sub.sw ?? 13}px ${L.sub.stroke}`, paintOrder: "stroke fill", transform: `scale(${0.9 + 0.1 * s})`, wordSpacing: 14 }}>
      {c.words.map((w, i) => (
        <span key={i} style={{ color: i === k ? L.sub.key : L.sub.fill, opacity: t >= w.start - 0.02 ? 1 : 0.5 }}>{w.w}{i < c.words.length - 1 ? " " : ""}</span>
      ))}
    </div>
  );
};

/** escena que empieza en el cuadro `at`; render(f local, duración, F global) devuelve SVG */
export type SceneDef = { at: number; zoom?: number; render: (f: number, dur: number, F: number) => React.ReactNode };

/** short completo: fondo + escenas por cues (con zoom lento y entrada) + subtítulos + audio */
export const StyleShort: React.FC<{ L: Look; Bg: React.FC<{ f: number }>; scenes: SceneDef[]; words: Word[]; keys: string[]; total: number; audio: string; over?: (F: number) => React.ReactNode; shift?: number }> =
  ({ L, Bg, scenes, words, keys, total, audio, over, shift = 60 }) => {
  useFont();
  const F = useCurrentFrame();
  const p = getInputProps() as { mute?: boolean; nosubs?: boolean };
  const sc = [...scenes].sort((a, b) => a.at - b.at);
  let i = 0;
  for (let k = 0; k < sc.length; k++) if (F >= sc[k].at - 2) i = k;
  const start = Math.max(0, sc[i].at - 2), end = i + 1 < sc.length ? sc[i + 1].at - 2 : total;
  const f = F - start, dur = end - start;
  const z = lerp(1, sc[i].zoom ?? 1.05, smooth(f / Math.max(dur, 1))) * (0.96 + 0.04 * easeOut(f / 6));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Filters f={F} />
        <g filter={L.filter}>
          <Bg f={F} />
          <g transform={`translate(540 ${760 + shift}) scale(${z}) translate(-540 -760)`}>{sc[i].render(f, dur, F)}</g>
        </g>
      </svg>
      {over?.(F)}
      {!p.nosubs && <StyleSubs f={F} words={words} keys={keys} L={L} />}
      {!p.mute && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

/** cuadro de un cue (igual que makeCue) */
export const cueOf = (words: Word[]) => (text: string, n = 1): number => {
  const parts = text.split(" ").map(norm);
  let seen = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    if (parts.every((q, k) => norm(words[i + k].w) === q) && ++seen === n) return Math.round(words[i].start * FPS);
  }
  throw new Error(`cue no encontrado: «${text}» (${n})`);
};
/** progreso 0..1 desde el cuadro `a` durante `d` cuadros */
export const prog = (F: number, a: number, d = 10) => clamp01((F - a) / d);

/** flecha curva sencilla */
export const Arrow: React.FC<{ d: string; L: Look; color?: string; t?: number; w?: number }> = ({ d, L, color, t = 1, w = 1 }) => (
  <path d={d} fill="none" stroke={color ?? L.ink} strokeWidth={14 * w} strokeLinecap="round" strokeDasharray="3000" strokeDashoffset={3000 * (1 - clamp01(t))} />
);

/** personaje de cuerpo entero (pies en x,y; alto ≈ 560·s). Brazos: ángulo en grados desde «colgando» (0) hacia fuera/arriba (180).
 *  run = fase de carrera (cuadros), runAmt 0..1. mouth: smile | o | sad | flat | grin. */
export type FigProps = {
  L: Look; x: number; y: number; s?: number; skin: string; shirt: string; pants: string; shoe?: string; hair?: string;
  hat?: "top" | "cap" | "none"; hatColor?: string; mustache?: boolean; glasses?: boolean; coat?: string; tie?: string; badge?: string;
  armL?: number; armR?: number; run?: number; runAmt?: number; mouth?: "smile" | "o" | "sad" | "flat" | "grin"; blink?: boolean; flip?: boolean;
  blush?: boolean; holdR?: React.ReactNode; holdL?: React.ReactNode; f?: number;
};
export const Figure: React.FC<FigProps> = (P) => {
  const { L, x, y, s = 1, skin, shirt, pants, shoe = "#2a2622", hair = "#2a2622", hat = "none", hatColor = "#2a2622", armL = 12, armR = 12, run = 0, runAmt = 0, mouth = "smile", flip } = P;
  const S = st(L), S2 = st(L, 0.7);
  const ph = run * 0.45, bob = runAmt * 12 * Math.abs(Math.sin(ph));
  const leg = (side: number) => {
    const a = runAmt * 0.6 * Math.sin(ph + (side > 0 ? 0 : Math.PI));
    const hx = side * 34, hy = -210, kx = hx + 110 * Math.sin(a), ky = hy + 110 * Math.cos(a);
    const b = a - runAmt * 0.7 * Math.max(0, Math.sin(ph + (side > 0 ? Math.PI / 2 : -Math.PI / 2)));
    const fx = kx + 105 * Math.sin(b), fy = ky + 105 * Math.cos(b);
    const d = `M${hx} ${hy} L${kx} ${ky} L${fx} ${fy}`;
    return (
      <g key={side}>
        {L.ink !== "none" && <path d={d} fill="none" stroke={L.ink} strokeWidth={46 + 18 * L.lw} strokeLinecap="round" strokeLinejoin="round" />}
        <path d={d} fill="none" stroke={pants} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${fx - 26} ${fy + 14} Q${fx - 28} ${fy - 14} ${fx + 4} ${fy - 14} Q${fx + 46} ${fy - 10} ${fx + 46} ${fy + 14} Z`} fill={shoe} {...S2} />
      </g>
    );
  };
  const arm = (side: number, ang: number, hold?: React.ReactNode) => {
    const a = ((side * ang) * Math.PI) / 180, sx = side * 66, sy = -380, L1 = 95, L2 = 90;
    const ex = sx + L1 * Math.sin(a), ey = sy + L1 * Math.cos(a);
    const a2 = a + side * (ang > 100 ? 0.15 : 0.35);
    const hx = ex + L2 * Math.sin(a2), hy = ey + L2 * Math.cos(a2);
    const d = `M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`;
    const col = P.coat ?? shirt;
    return (
      <g key={`a${side}`}>
        {L.ink !== "none" && <path d={d} fill="none" stroke={L.ink} strokeWidth={40 + 18 * L.lw} strokeLinecap="round" strokeLinejoin="round" />}
        <path d={d} fill="none" stroke={col} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={24} fill={skin} {...S2} />
        {hold && <g transform={`translate(${hx} ${hy})`}>{hold}</g>}
      </g>
    );
  };
  const eyesY = -478;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`} filter={L.obj}>
      {leg(-1)}{leg(1)}
      {arm(-1, armL, P.holdL)}
      <path d="M-78 -395 Q-80 -410 -56 -412 L56 -412 Q80 -410 78 -392 L74 -205 L-74 -205 Z" fill={P.coat ?? shirt} {...S} />
      {P.coat && <path d="M-26 -412 L0 -330 L26 -412 Z" fill={shirt} {...S2} />}
      {P.tie && <path d="M-10 -400 L10 -400 L16 -300 L0 -280 L-16 -300 Z" fill={P.tie} {...S2} />}
      {P.badge && <circle cx={-40} cy={-350} r={16} fill={P.badge} {...S2} />}
      <rect x={-20} y={-430} width={40} height={30} fill={skin} {...S2} />
      <circle cx={0} cy={-490} r={72} fill={skin} {...S} />
      {hat === "none" && <path d="M-72 -500 Q-74 -570 0 -566 Q70 -566 72 -506 Q50 -540 10 -530 Q-30 -548 -72 -500 Z" fill={hair} {...S2} />}
      {hat === "top" && <g {...S2}><rect x={-92} y={-556} width={184} height={22} rx={8} fill={hatColor} /><rect x={-58} y={-660} width={116} height={110} rx={8} fill={hatColor} /><rect x={-58} y={-578} width={116} height={18} fill={P.tie ?? "#e0343a"} /></g>}
      {hat === "cap" && <g {...S2}><path d="M-70 -520 Q-66 -580 0 -582 Q66 -580 70 -520 Z" fill={hatColor} /><path d="M20 -522 Q90 -530 110 -512 L20 -508 Z" fill={hatColor} /></g>}
      {P.blink ? <path d={`M-38 ${eyesY} h22 M16 ${eyesY} h22`} stroke={L.ink === "none" ? "#2a2020" : L.ink} strokeWidth={7} strokeLinecap="round" />
        : <g fill={L.ink === "none" ? "#2a2020" : L.ink}><ellipse cx={-26} cy={eyesY} rx={9} ry={13} /><ellipse cx={26} cy={eyesY} rx={9} ry={13} /></g>}
      {P.glasses && <g fill="none" stroke={L.ink === "none" ? "#3a3030" : L.ink} strokeWidth={6}><circle cx={-26} cy={eyesY} r={24} /><circle cx={26} cy={eyesY} r={24} /><path d={`M-2 ${eyesY} h4`} /></g>}
      {P.blush && <g fill="#ff8a8a" opacity={0.55}><ellipse cx={-46} cy={-448} rx={16} ry={9} /><ellipse cx={46} cy={-448} rx={16} ry={9} /></g>}
      {P.mustache && <path d="M-46 -440 Q-24 -458 0 -444 Q24 -458 46 -440 Q30 -432 0 -438 Q-30 -432 -46 -440 Z" fill={hair} {...st(L, 0.5)} />}
      {mouth === "smile" && <path d="M-22 -425 Q0 -408 22 -425" fill="none" stroke={L.ink === "none" ? "#5a2a20" : L.ink} strokeWidth={6} strokeLinecap="round" />}
      {mouth === "grin" && <path d="M-26 -428 Q0 -398 26 -428 Z" fill="#7a2335" {...st(L, 0.5)} />}
      {mouth === "o" && <ellipse cx={0} cy={-420} rx={12} ry={16} fill="#7a2335" {...st(L, 0.5)} />}
      {mouth === "sad" && <path d="M-20 -414 Q0 -430 20 -414" fill="none" stroke={L.ink === "none" ? "#5a2a20" : L.ink} strokeWidth={6} strokeLinecap="round" />}
      {mouth === "flat" && <path d="M-18 -420 H18" stroke={L.ink === "none" ? "#5a2a20" : L.ink} strokeWidth={6} strokeLinecap="round" />}
      {arm(1, armR, P.holdR)}
    </g>
  );
};

/** fajo de billetes */
export const Bills: React.FC<{ L: Look; x: number; y: number; s?: number; rot?: number; color?: string; mark?: string }> = ({ L, x, y, s = 1, rot = 0, color = "#bfe3b0", mark = "₣" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} {...st(L, 0.6)}>
    <rect x={-70} y={-36} width={140} height={72} rx={6} fill={color} />
    <circle cx={0} cy={0} r={20} fill="none" />
    <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={L.ink === "none" ? "#2f5a3e" : L.ink} stroke="none">{mark}</text>
  </g>
);
/** saco de dinero */
export const MoneyBag: React.FC<{ L: Look; x: number; y: number; s?: number; color?: string; mark?: string; text?: string }> = ({ L, x, y, s = 1, color = "#e8d4a0", mark = "₣", text }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g {...st(L)}>
      <path d="M-40 -120 Q-20 -100 0 -104 Q20 -100 40 -120 L30 -84 Q110 -40 110 40 Q110 110 0 110 Q-110 110 -110 40 Q-110 -40 -30 -84 Z" fill={color} />
      <path d="M-34 -86 H34" fill="none" />
    </g>
    <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill={L.ink === "none" ? "#6a4a20" : L.ink}>{mark}</text>
    {text && <text x={0} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={L.ink === "none" ? "#2a2020" : L.ink}>{text}</text>}
  </g>
);
