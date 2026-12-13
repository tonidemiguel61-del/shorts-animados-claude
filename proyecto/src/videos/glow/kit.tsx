// Kit del estilo «glow»: ilustración semirrealista con degradados suaves, brillos y fondos oscuros con bokeh,
// subtítulos arriba tipo karaoke (palabra actual blanca en negrita, las dichas en gris) con alguna palabra
// «seleccionada» (caja azul con tiradores) y píldoras oscuras con cifras. Ficha: referencias/estilos/glow/ESTILO.md
import React, { useEffect } from "react";
import { AbsoluteFill, staticFile, delayRender, continueRender } from "remotion";
import { chunkWords, Word, FPS } from "../c2d/kit";

export { FPS };
export type { Word };
export const GF = "GlowFigtree";
export const W = 1080, H = 1920;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const back = (x: number) => { const u = clamp01(x), c = 1.7; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
export const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export const prog = (F: number, a: number, d = 10) => clamp01((F - a) / d);

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
/** cuadro en que empieza «texto» (n-ésima vez); varias palabras seguidas valen para desambiguar */
export const cueOf = (words: Word[]) => (text: string, n = 1): number => {
  const parts = text.split(" ").map(norm);
  let seen = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    if (parts.every((q, k) => norm(words[i + k].w) === q) && ++seen === n) return Math.round(words[i].start * FPS);
  }
  throw new Error(`cue no encontrado: «${text}» (${n})`);
};

export const useFigtree = () => {
  const [h] = React.useState(() => delayRender("figtree"));
  useEffect(() => {
    const fs = [500, 700, 800].map((w) => new FontFace(GF, `url(${staticFile(`fonts/figtree-latin-${w}-normal.woff2`)})`, { weight: String(w) }));
    Promise.all(fs.map((x) => x.load())).then((xs) => { xs.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---------------------------------------------------------------- subtítulos karaoke
const GREY = "#8d939b";
export const Karaoke: React.FC<{ f: number; words: Word[]; sel?: [string, number?][]; top?: number; font?: string; size?: number; weights?: [number, number] }> = ({ f, words, sel = [], top = 330, font = GF, size = 64, weights = [500, 700] }) => {
  const chunks = React.useMemo(() => chunkWords(words, 6, 34), [words]);
  // índices de palabras «seleccionadas» (caja azul)
  const selIdx = React.useMemo(() => {
    const out = new Set<number>();
    for (const [w, n = 1] of sel) { let seen = 0; words.forEach((x, i) => { if (norm(x.w) === norm(w) && ++seen === n) out.add(i); }); }
    return out;
  }, [words, sel]);
  const t = f / FPS;
  let ci = -1;
  chunks.forEach((x, i) => { if (x.start <= t + 0.03) ci = i; });
  if (ci < 0) return null;
  const c = chunks[ci];
  if (t > c.end + 0.7 || t >= (chunks[ci + 1]?.start ?? 1e9) - 0.02) return null;
  const base = words.indexOf(c.words[0]);
  let cur = -1;
  c.words.forEach((w, i) => { if (t >= w.start - 0.03) cur = i; });
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: font, fontSize: size, lineHeight: 1.32, letterSpacing: 0.2 }}>
      {c.words.map((w, i) => {
        const on = i <= cur, now = i === cur, s = selIdx.has(base + i) && on;
        const a = clamp01((t - w.start + 0.03) / 0.08);
        return (
          <span key={i} style={{ display: "inline-grid", marginRight: 16, position: "relative", opacity: on ? 1 : 0 }}>
            {/* dos capas en la misma celda: la negrita fija el ancho, así nada salta al cambiar de peso */}
            <span style={{ gridArea: "1/1", fontWeight: weights[1], visibility: "hidden" }}>{w.w}</span>
            <span style={{ gridArea: "1/1", fontWeight: now || s ? weights[1] : weights[0], color: now || s ? "#ffffff" : GREY, transform: `translateY(${(1 - a) * 6}px)`,
              textShadow: "0 2px 18px rgba(0,0,0,0.45)" }}>{w.w}</span>
            {s && <Selection />}
          </span>
        );
      })}
    </div>
  );
};
const Selection: React.FC = () => (
  <span style={{ position: "absolute", left: -8, right: -8, top: 4, bottom: 2, border: "3px solid #4a8cff", background: "rgba(74,140,255,0.26)", borderRadius: 4, pointerEvents: "none" }}>
    <span style={{ position: "absolute", left: -9, top: -15, width: 14, height: 14, borderRadius: 7, background: "#4a8cff" }} />
    <span style={{ position: "absolute", right: -9, bottom: -15, width: 14, height: 14, borderRadius: 7, background: "#4a8cff" }} />
  </span>
);

// ---------------------------------------------------------------- fondo, bokeh, viñeta
export type Pal = { a: string; b: string; bokeh: string };
export const PAL = {
  flesh: { a: "#7a2a34", b: "#24090f", bokeh: "255,170,160" },
  plum: { a: "#3a2048", b: "#0e0812", bokeh: "190,140,255" },
  amber: { a: "#5a3a22", b: "#140c06", bokeh: "255,200,120" },
  night: { a: "#1e2c5a", b: "#070a18", bokeh: "150,190,255" },
  teal: { a: "#1f4a4a", b: "#061414", bokeh: "150,255,220" },
} satisfies Record<string, Pal>;

let uid = 0;
export const useId = (p: string) => React.useMemo(() => `${p}${++uid}`, [p]);

export const Backdrop: React.FC<{ f: number; pal: Pal; cx?: number; cy?: number; n?: number; seed?: number }> = ({ f, pal, cx = 540, cy = 900, n = 16, seed = 1 }) => {
  const id = useId("bg");
  return (
    <g>
      <defs>
        <radialGradient id={id} cx={cx} cy={cy} r={1350} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={pal.a} /><stop offset="1" stopColor={pal.b} /></radialGradient>
        <radialGradient id={`${id}k`}><stop offset="0" stopColor={`rgba(${pal.bokeh},0.30)`} /><stop offset="0.7" stopColor={`rgba(${pal.bokeh},0.12)`} /><stop offset="1" stopColor={`rgba(${pal.bokeh},0)`} /></radialGradient>
      </defs>
      <rect x={-1200} y={-1200} width={W + 2400} height={H + 2400} fill={`url(#${id})`} />
      {Array.from({ length: n }, (_, i) => {
        const r = 40 + hash(i, seed) * 110, x = (hash(i, seed + 1) * 1.3 - 0.15) * W + Math.sin(f / 90 + i) * 30, y = ((hash(i, seed + 2) * H - f * (0.25 + hash(i, 4) * 0.4)) % (H + 300) + H + 300) % (H + 300) - 150;
        return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}k)`} opacity={0.5 + 0.5 * Math.sin(f / 40 + i * 2)} />;
      })}
    </g>
  );
};
export const Vignette: React.FC<{ k?: number }> = ({ k = 0.75 }) => {
  const id = useId("vg");
  return (
    <g>
      <defs><radialGradient id={id} cx={540} cy={1000} r={1250} gradientUnits="userSpaceOnUse"><stop offset="0.45" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor={`rgba(0,0,0,${k})`} /></radialGradient></defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
    </g>
  );
};
/** degradado oscuro arriba para que los subtítulos se lean */
export const TopShade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.12) 22%, rgba(0,0,0,0) 34%)" }} />
);

// ---------------------------------------------------------------- brillo
/** punto de luz con halo (núcleo blanco → color → transparente) */
export const Glow: React.FC<{ x: number; y: number; r: number; color?: string; k?: number }> = ({ x, y, r, color = "255,200,90", k = 1 }) => {
  const id = useId("gl");
  if (k <= 0.01) return null;
  return (
    <g opacity={clamp01(k)}>
      <defs><radialGradient id={id}><stop offset="0" stopColor="rgba(255,255,245,1)" /><stop offset="0.16" stopColor={`rgba(${color},0.95)`} /><stop offset="0.45" stopColor={`rgba(${color},0.35)`} /><stop offset="1" stopColor={`rgba(${color},0)`} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} style={{ mixBlendMode: "screen" }} />
    </g>
  );
};
/** chispas que suben y se apagan alrededor de un punto */
export const Sparks: React.FC<{ f: number; x: number; y: number; spread?: number; n?: number; color?: string; k?: number; seed?: number }> = ({ f, x, y, spread = 160, n = 14, color = "255,220,140", k = 1, seed = 3 }) => (
  <g opacity={clamp01(k)} style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const life = 50 + hash(i, seed) * 40, u = ((f + hash(i, seed + 1) * life) % life) / life;
      const px = x + (hash(i, seed + 2) - 0.5) * spread * 2 + Math.sin(u * 6 + i) * 10, py = y + (hash(i, seed + 3) - 0.5) * spread - u * spread * 0.8;
      return <circle key={i} cx={px} cy={py} r={2 + hash(i, seed + 4) * 4} fill={`rgba(${color},${(Math.sin(u * Math.PI)) * 0.9})`} />;
    })}
  </g>
);

// ---------------------------------------------------------------- rótulos
/** píldora oscura translúcida con cifra grande y unidad pequeña (p. ej. «2,5 cm») */
export const Pill: React.FC<{ x: number; y: number; big: string; small?: string; color?: string; k: number; size?: number }> = ({ x, y, big, small, color = "#ffffff", k, size = 64 }) => {
  if (k <= 0.01) return null;
  const s = back(k);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: clamp01(k * 2), fontFamily: GF, fontWeight: 800,
      background: "rgba(22,18,30,0.72)", borderRadius: 22, padding: `${size * 0.16}px ${size * 0.38}px`, color, whiteSpace: "nowrap", boxShadow: "0 10px 40px rgba(0,0,0,0.35)", border: "1.5px solid rgba(255,255,255,0.10)" }}>
      <span style={{ fontSize: size }}>{big}</span>{small && <span style={{ fontSize: size * 0.42, fontWeight: 700, marginLeft: 8, opacity: 0.9 }}>{small}</span>}
    </div>
  );
};
/** etiqueta de término (texto de color sobre píldora oscura) con línea que la une al objeto */
export const Term: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; color?: string; k: number }> = ({ x, y, tx, ty, text, color = "#c8ff5a", k }) => {
  if (k <= 0.01) return null;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={x} y1={y} x2={lerp(x, tx, easeOut(k))} y2={lerp(y, ty, easeOut(k))} stroke="rgba(255,255,255,0.75)" strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" />
        <circle cx={tx} cy={ty} r={7 * clamp01(k * 2)} fill="#ffffff" />
      </svg>
      <Pill x={x} y={y} big={text} color={color} k={k} size={46} />
    </>
  );
};

// ---------------------------------------------------------------- cámara y escenas
export type Cam = { x: number; y: number; z: number };
/** envuelve una escena SVG con una cámara (centro x,y en coordenadas de la escena, zoom z) */
export const CamG: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <g transform={`translate(${W / 2} ${H * 0.55}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
);
export const camLerp = (a: Cam, b: Cam, t: number): Cam => { const u = smooth(t); return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: a.z * Math.pow(b.z / a.z, u) }; };

export type Scene = { at: number; el: (f: number, local: number, dur: number) => React.ReactNode };
/** escenas por cue con fundido corto; `local` = cuadros desde que empieza la escena */
export const Scenes: React.FC<{ f: number; scenes: Scene[]; total: number; fade?: number }> = ({ f, scenes, total, fade = 7 }) => {
  const S = [...scenes].sort((a, b) => a.at - b.at);
  let i = 0;
  S.forEach((s, k) => { if (s.at <= f) i = k; });
  const end = (k: number) => (S[k + 1]?.at ?? total);
  const cur = S[i], prev = i > 0 && f - cur.at < fade ? S[i - 1] : null;
  return (
    <AbsoluteFill>
      {prev && <AbsoluteFill>{prev.el(f, f - prev.at, end(i - 1) - prev.at)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: prev ? clamp01((f - cur.at) / fade) : 1 }}>{cur.el(f, f - cur.at, end(i) - cur.at)}</AbsoluteFill>
    </AbsoluteFill>
  );
};
