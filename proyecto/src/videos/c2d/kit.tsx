// Kit 2D para los shorts de curiosidades: ilustración plana tipo póster (sin contorno negro, degradados suaves),
// personajes propios en SVG, tarjetas de «documento», sellos, subtítulos por frases con la palabra clave resaltada
// y escenas ancladas a palabras del guion (cue), para que todo se recoloque solo al cambiar la voz.
import React, { useEffect } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";

export const FPS = 30;
export const W = 1080, H = 1920;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
/** salto con rebote: 0 -> 1 con un pequeño sobrepaso */
export const pop = (x: number) => { const u = clamp01(x); return 1 + 1.7 * (u - 1) ** 3 + 0.7 * (u - 1) ** 2 * (u > 0 ? 1 : 0) - (u < 1 ? 0 : 0); };
export const back = (x: number) => { const u = clamp01(x), c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const wob = (f: number, hz = 0.5, amp = 1, ph = 0) => amp * Math.sin((f / FPS) * hz * Math.PI * 2 + ph);

// ---------------- palabras y cues ----------------
export type Word = { w: string; start: number; end: number };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
/** cuadro donde empieza la n-ésima aparición de una palabra (o de una frase de varias palabras) */
export const makeCue = (words: Word[]) => (text: string, n = 1): number => {
  const parts = text.split(" ").map(norm);
  let seen = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    if (parts.every((p, k) => norm(words[i + k].w) === p) && ++seen === n) return Math.round(words[i].start * FPS);
  }
  throw new Error(`cue no encontrado: «${text}» (${n})`);
};

// ---------------- fuente ----------------
export const FONT = "SubsInter";
export const useFont = () => {
  const [h] = React.useState(() => delayRender("font"));
  useEffect(() => {
    const ff = new FontFace(FONT, `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" });
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---------------- subtítulos por frases ----------------
type Chunk = { words: Word[]; start: number; end: number };
/** agrupa en frases de hasta `max` palabras / `chars` letras, cortando en la puntuación */
export const chunkWords = (ws: Word[], max = 4, chars = 20): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
  for (const w of ws) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= max || len > chars)) push();
    cur.push(w);
    if (/[.,:;!?…]$/.test(w.w)) push();
  }
  push();
  return out;
};
const STOP = new Set(["el", "la", "los", "las", "de", "del", "en", "y", "que", "se", "un", "una", "por", "con", "al", "lo", "es", "sus", "su", "a", "eso", "mas", "más", "solo", "tan", "ese", "esa"]);
/** la palabra clave de una frase: una cifra, o si no la palabra larga que no sea de relleno */
const keyIndex = (c: Chunk, keys: Set<string>) => {
  let best = -1, bl = 4;
  c.words.forEach((w, i) => {
    const n = norm(w.w);
    if (keys.has(n)) { best = i; bl = 99; }
    else if (/\d/.test(w.w) && bl < 50) { best = i; bl = 50; }
    else if (!STOP.has(n) && n.length > bl && bl < 50) { best = i; bl = n.length; }
  });
  return best;
};
export const Subs: React.FC<{ f: number; words: Word[]; keys?: string[]; top?: number }> = ({ f, words, keys = [], top = 270 }) => {
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  const ks = React.useMemo(() => new Set(keys.map(norm)), [keys]);
  const t = f / FPS;
  let c: Chunk | null = null;
  for (const x of chunks) if (x.start <= t + 0.03) c = x;
  if (!c || t > c.end + 0.5) return null;
  const nextStart = chunks[chunks.indexOf(c) + 1]?.start ?? 1e9;
  if (t >= nextStart) return null;
  const k = keyIndex(c, ks), s = back((t - c.start) / 0.14);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.12,
      color: "#fff", WebkitTextStroke: "12px #1d1630", paintOrder: "stroke fill", transform: `scale(${0.9 + 0.1 * s})`, letterSpacing: 0.5,
      textShadow: "0 6px 0 rgba(20,10,40,0.25)" }}>
      {c.words.map((w, i) => {
        const said = t >= w.start - 0.02;
        const isK = i === k;
        return (
          <span key={i} style={{ color: isK ? "#ffd23f" : "#fff", opacity: said ? 1 : 0.55 }}>
            {w.w.replace(/[{}]/g, "")}{i < c!.words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// ---------------- fondo y cámara ----------------
export const Bg: React.FC<{ top: string; bottom: string; children?: React.ReactNode }> = ({ top, bottom, children }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}>{children}</AbsoluteFill>
);
/** escena con un zoom lento (Ken Burns) y entrada rápida */
export const Scene: React.FC<{ f: number; dur: number; zoom?: [number, number]; origin?: string; children: React.ReactNode }> = ({ f, dur, zoom = [1.0, 1.06], origin = "50% 50%", children }) => {
  const z = lerp(zoom[0], zoom[1], smooth(f / Math.max(dur, 1)));
  const inn = easeOut(f / 5);
  return <AbsoluteFill style={{ transform: `scale(${z * (0.97 + 0.03 * inn)})`, transformOrigin: origin }}>{children}</AbsoluteFill>;
};

// ---------------- personajes ----------------
export type Expr = "smile" | "grin" | "wow" | "worried" | "sad" | "wink" | "chill" | "talk" | "yawn";
export type PersonDef = {
  skin: string; hair: string; hairStyle: "short" | "curly" | "bun" | "long" | "bald" | "wavy"; shirt: string; collar?: string;
  eyes?: string; glasses?: string; beard?: string; scarf?: string; cheeks?: string;
};
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1))));
  return `#${((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1)}`;
};
let gid = 0;
/** busto de personaje (viewBox 0 0 400 560): cabeza grande, ojos grandes con brillo, sin contorno negro.
 *  look = hacia dónde mira (-1..1), blink 0..1, arm = brazo levantado (wave/point/hold), talk = boca 0..1 */
export const Person: React.FC<{ d: PersonDef; expr?: Expr; look?: number; lookY?: number; blink?: number; tilt?: number; arm?: "wave" | "point" | "hold" | null; armT?: number; talk?: number; hold?: React.ReactNode; over?: React.ReactNode; style?: React.CSSProperties }> =
  ({ d, expr = "smile", look = 0, lookY = 0, blink = 0, tilt = 0, arm = null, armT = 0, talk = 0, hold, over, style }) => {
  const id = React.useMemo(() => `p${gid++}`, []);
  const sk = d.skin, skD = shade(sk, 0.86), hairD = shade(d.hair, 0.8), shirtD = shade(d.shirt, 0.82);
  const ex = 9 * look, ey = 6 * lookY;
  const lid = expr === "chill" ? 0.45 : expr === "wink" ? 0 : 0;
  const eyeH = expr === "yawn" ? 0.06 : Math.max(0.06, 1 - blink) * (expr === "wow" ? 1.15 : 1);
  const brow = expr === "worried" || expr === "sad" ? [10, -14] : expr === "wow" || expr === "yawn" ? [-10, -10] : [0, 0];
  const mouth = () => {
    const o = talk > 0 ? talk : 0;
    if (expr === "yawn") return <g><ellipse cx={200} cy={316} rx={34} ry={46} fill="#7a2335" /><ellipse cx={200} cy={340} rx={20} ry={14} fill="#e86a7a" /></g>;
    if (expr === "wow" || o > 0.05) { const r = expr === "wow" ? 22 : 8 + 16 * o; return <g><ellipse cx={200} cy={318} rx={expr === "wow" ? 20 : 26} ry={r} fill="#7a2335" /><ellipse cx={200} cy={318 + r * 0.45} rx={12} ry={r * 0.35} fill="#e86a7a" /></g>; }
    if (expr === "grin") return <g><path d="M150 300 Q200 360 250 300 Z" fill="#7a2335" /><path d="M156 302 L244 302 L238 316 L162 316 Z" fill="#fff" /></g>;
    if (expr === "worried") return <path d="M165 325 Q182 312 200 322 Q218 332 235 318" stroke="#7a2335" strokeWidth={7} fill="none" strokeLinecap="round" />;
    if (expr === "sad") return <path d="M168 328 Q200 305 232 328" stroke="#7a2335" strokeWidth={7} fill="none" strokeLinecap="round" />;
    return <path d="M162 306 Q200 342 238 306" stroke="#7a2335" strokeWidth={8} fill="none" strokeLinecap="round" />;
  };
  const eye = (cx: number, wink: boolean) => (
    <g>
      {wink || expr === "yawn" ? <path d={`M${cx - 22} 228 Q${cx} 212 ${cx + 22} 228`} stroke="#3a2230" strokeWidth={7} fill="none" strokeLinecap="round" /> : (
        <g transform={`translate(${cx} 226) scale(1 ${eyeH}) translate(${-cx} -226)`}>
          <ellipse cx={cx} cy={226} rx={25} ry={29} fill="#fff" />
          <circle cx={cx + ex} cy={229 + ey} r={17} fill={d.eyes ?? "#5a3a2a"} />
          <circle cx={cx + ex} cy={229 + ey} r={9} fill="#1d1418" />
          <circle cx={cx + ex + 6} cy={222 + ey} r={5} fill="#fff" />
          {lid > 0 && <rect x={cx - 27} y={196} width={54} height={30 * lid * 2} fill={sk} />}
          <path d={`M${cx - 26} ${226 - 2} Q${cx} ${193} ${cx + 26} ${226 - 2}`} stroke="#3a2230" strokeWidth={5} fill="none" />
        </g>
      )}
    </g>
  );
  const armPath = () => {
    if (!arm) return null;
    const a = arm === "wave" ? -0.5 + 0.35 * Math.sin(armT * 10) : arm === "point" ? -1.1 : 0;
    if (arm === "hold") return (
      <g>
        <path d="M300 560 Q318 470 262 432" stroke={d.shirt} strokeWidth={52} fill="none" strokeLinecap="round" />
        <circle cx={258} cy={426} r={26} fill={sk} />
        {hold && <g transform="translate(258 400)">{hold}</g>}
      </g>
    );
    const sx = 318, sy = 470, L = 140, hx = sx + L * Math.cos(a), hy = sy + L * Math.sin(a) - 60;
    return (
      <g>
        <path d={`M${sx - 20} 560 Q${sx + 10} ${sy} ${hx} ${hy}`} stroke={d.shirt} strokeWidth={50} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={26} fill={sk} />
        {arm === "point" && <rect x={hx - 6} y={hy - 58} width={14} height={40} rx={7} fill={sk} />}
      </g>
    );
  };
  const hairBack = () => {
    if (d.hairStyle === "long" || d.hairStyle === "wavy") return <path d="M88 200 Q80 380 120 430 L280 430 Q320 380 312 200 Z" fill={hairD} />;
    if (d.hairStyle === "curly") return <g fill={hairD}>{[...Array(14)].map((_, i) => { const a = Math.PI * (0.9 + (i / 13) * 1.2); return <circle key={i} cx={200 + 130 * Math.cos(a)} cy={210 + 135 * Math.sin(a)} r={42} />; })}</g>;
    return null;
  };
  const hairFront = () => {
    switch (d.hairStyle) {
      case "bald": return null;
      case "curly": return <g fill={d.hair}>{[...Array(11)].map((_, i) => <circle key={i} cx={110 + i * 18} cy={118 + 18 * Math.sin(i * 1.7)} r={36} />)}</g>;
      case "bun": return <g fill={d.hair}><circle cx={200} cy={62} r={46} /><path d="M92 210 Q92 92 200 88 Q308 92 308 210 Q290 140 200 132 Q110 140 92 210 Z" /></g>;
      case "wavy": return <path d="M88 230 Q80 86 200 84 Q320 86 312 230 Q300 150 250 138 Q230 170 200 140 Q170 170 140 140 Q100 160 88 230 Z" fill={d.hair} />;
      case "long": return <path d="M90 226 Q86 88 200 84 Q314 88 310 226 Q300 140 200 128 Q100 140 90 226 Z" fill={d.hair} />;
      default: return <path d="M94 196 Q92 90 200 86 Q306 90 306 196 Q290 136 236 128 L220 148 L206 126 Q120 130 94 196 Z" fill={d.hair} />;
    }
  };
  return (
    <svg viewBox="0 0 400 560" style={{ overflow: "visible", ...style }}>
      <defs>
        <radialGradient id={`${id}f`} cx="40%" cy="35%" r="70%"><stop offset="0%" stopColor={shade(sk, 1.06)} /><stop offset="100%" stopColor={skD} /></radialGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={d.shirt} /><stop offset="100%" stopColor={shirtD} /></linearGradient>
      </defs>
      <g transform={`rotate(${tilt} 200 300)`}>
        {hairBack()}
        <path d="M40 560 Q40 430 200 420 Q360 430 360 560 Z" fill={`url(#${id}s)`} />
        {d.collar && <path d="M160 424 L200 470 L240 424 Z" fill={d.collar} />}
        {d.scarf && <path d="M120 420 Q200 455 280 420 L286 450 Q200 488 114 450 Z" fill={d.scarf} />}
        <rect x={170} y={360} width={60} height={70} rx={20} fill={skD} />
        <ellipse cx={92} cy={236} rx={20} ry={28} fill={skD} />
        <ellipse cx={308} cy={236} rx={20} ry={28} fill={skD} />
        <ellipse cx={200} cy={226} rx={112} ry={132} fill={`url(#${id}f)`} />
        {hairFront()}
        {eye(156, false)}
        {eye(244, expr === "wink")}
        <rect x={126 + brow[0] * 0} y={176 + brow[0] * 0.3} width={56} height={11} rx={6} fill={hairD} transform={`rotate(${brow[0]} 154 182)`} />
        <rect x={218} y={176 + brow[1] * -0.3} width={56} height={11} rx={6} fill={hairD} transform={`rotate(${-brow[1]} 246 182)`} />
        <path d="M200 246 Q188 280 196 288 Q204 292 212 286" stroke={shade(sk, 0.72)} strokeWidth={6} fill="none" strokeLinecap="round" />
        <ellipse cx={128} cy={286} rx={22} ry={13} fill={d.cheeks ?? "#ff8a8a"} opacity={0.35} />
        <ellipse cx={272} cy={286} rx={22} ry={13} fill={d.cheeks ?? "#ff8a8a"} opacity={0.35} />
        {d.glasses && <g stroke={d.glasses} strokeWidth={7} fill="none"><circle cx={156} cy={228} r={38} /><circle cx={244} cy={228} r={38} /><path d="M194 226 Q200 220 206 226" /></g>}
        {d.beard && <path d="M110 270 Q120 380 200 392 Q280 380 290 270 Q270 330 200 336 Q130 330 110 270 Z" fill={d.beard} />}
        {mouth()}
        {armPath()}
        {over}
      </g>
    </svg>
  );
};

/** reparto propio de los vídeos de curiosidades */
export const CAST: Record<string, PersonDef> = {
  // el presentador: rubio, ojos azules, barba, sin gafas ni accesorios, camiseta turquesa
  lu: { skin: "#f4cdb0", hair: "#e9c25e", hairStyle: "short", shirt: "#2a9d8f", collar: "#e9f7f4", eyes: "#3a7bd5", beard: "#d6a948" },
  // su amigo: barba, pelo corto oscuro, camisa a cuadros (color plano)
  dani: { skin: "#d9a27c", hair: "#2e2420", hairStyle: "short", shirt: "#c8473c", beard: "#2e2420", eyes: "#4a2e1e" },
  // una niña curiosa
  ana: { skin: "#8a5a3e", hair: "#1e1614", hairStyle: "curly", shirt: "#3f8fd6", eyes: "#2e1a10" },
  // la científica
  sara: { skin: "#f2d0b8", hair: "#d8d8d8", hairStyle: "bun", shirt: "#f4f6f8", collar: "#3f6fb5", glasses: "#7a3a9a", eyes: "#5a7a9a" },
};

/** parpadeo pseudoaleatorio estable */
export const blinkAt = (f: number, seed = 1) => {
  let s = Math.round(-40 * ((Math.sin(seed * 12.9) + 1) / 2));
  for (let n = 0; s <= f && n < 200; n++) { const k = f - s; if (k >= 0 && k < 5) return [0.5, 1, 1, 0.6, 0.2][k]; s += 50 + Math.round(60 * ((Math.sin(seed * 7.1 + n * 3.3) + 1) / 2)); }
  return 0;
};

// ---------------- tarjetas y sellos ----------------
export const Card: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; s?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, rot = 0, s = 1, color = "#fbf6ea", children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${s})`, background: color, borderRadius: 22,
    boxShadow: "0 18px 0 rgba(30,20,60,0.12), 0 30px 60px rgba(30,20,60,0.25)", fontFamily: FONT, fontWeight: 900, color: "#2a2340", overflow: "hidden" }}>{children}</div>
);
export const Stamp: React.FC<{ x: number; y: number; text: string; t: number; color?: string; rot?: number; size?: number }> = ({ x, y, text, t, color = "#d6343a", rot = -12, size = 92 }) => {
  if (t <= 0) return null;
  const s = lerp(2.4, 1, easeOut(t / 0.25));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: clamp01(t / 0.08),
      border: `10px solid ${color}`, borderRadius: 18, padding: "6px 30px", color, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 4, whiteSpace: "nowrap", background: "rgba(255,255,255,0.35)" }}>{text}</div>
  );
};
/** cifra grande que aparece con salto */
export const BigNumber: React.FC<{ x: number; y: number; text: string; t: number; size?: number; color?: string; sub?: string }> = ({ x, y, text, t, size = 190, color = "#ffd23f", sub }) => {
  if (t <= 0) return null;
  const s = back(t / 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, textAlign: "center", fontFamily: FONT, fontWeight: 900, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: size, color, WebkitTextStroke: "16px #1d1630", paintOrder: "stroke fill", lineHeight: 1 }}>{text}</div>
      {sub && <div style={{ fontSize: size * 0.3, color: "#fff", WebkitTextStroke: "9px #1d1630", paintOrder: "stroke fill", marginTop: 10 }}>{sub}</div>}
    </div>
  );
};

// ---------------- motor de escenas ----------------
/** escena que empieza en el cuadro `at` (normalmente un cue). render(f local, duración, F global) */
export type SceneDef = { at: number; render: (f: number, dur: number, F: number) => React.ReactNode };
/** boca del presentador: se mueve mientras suena alguna palabra */
export const talker = (words: Word[]) => (F: number) => {
  const t = F / FPS; const w = words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.5 + 0.5 * Math.abs(Math.sin(t * 22)) : 0;
};
/** auriculares para Person (coordenadas del busto 400x560) */
export const Headphones: React.FC<{ color?: string }> = ({ color = "#2a2340" }) => (
  <g>
    <path d="M84 226 Q84 70 200 66 Q316 70 316 226" stroke={color} strokeWidth={16} fill="none" />
    <rect x={62} y={196} width={46} height={84} rx={20} fill={color} /><rect x={292} y={196} width={46} height={84} rx={20} fill={color} />
  </g>
);
/** short completo: escenas por cues + subtítulos + audio */
export const C2DShort: React.FC<{ scenes: SceneDef[]; words: Word[]; keys: string[]; total: number; audio: string }> = ({ scenes, words, keys, total, audio }) => {
  const F = useCurrentFrame();
  useFont();
  const p = getInputProps() as { mute?: boolean };
  const sc = [...scenes].sort((a, b) => a.at - b.at);
  let i = 0;
  for (let k = 0; k < sc.length; k++) if (F >= sc[k].at - 3) i = k;
  const start = Math.max(0, sc[i].at - 3), end = i + 1 < sc.length ? sc[i + 1].at - 3 : total;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {sc[i].render(F - start, end - start, F)}
      <Subs f={F} words={words} keys={keys} />
      {!p.mute && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
