// Prueba de estilo «entrevista»: subtítulos gruesos en MAYÚSCULAS, 2–4 palabras, a media altura baja,
// la palabra que se dice en verde neón. Fondo: escenas propias del vídeo 88 (huellas), tramo 15,3–20,3 s.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, delayRender, continueRender } from "remotion";
import WORDS from "../glow/huellas.json";
import { Word, FPS, Scenes, clamp01, useFigtree } from "../glow/kit";
import { HUELLAS_SCENES, HUELLAS_TOTAL } from "../glow/Huellas";

const T0 = 15.3, DUR = 5;
export const ENTREVISTA_TOTAL = DUR * FPS;
const WS = (WORDS as Word[]).filter((w) => w.start >= T0 && w.end <= T0 + 4.8);
const IF = "InterBlackPrueba";

/** frases cortas: corta en signos de puntuación o a las 3 palabras / 18 letras */
const chunk = (ws: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ws) {
    const len = cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 18)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.,:;?!]$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

const Caps: React.FC<{ t: number }> = ({ t }) => {
  const chunks = React.useMemo(() => chunk(WS), []);
  let ci = -1;
  chunks.forEach((c, i) => { if (c[0].start <= t + 0.04) ci = i; });
  if (ci < 0) return null;
  const c = chunks[ci];
  if (t > c[c.length - 1].end + 0.5) return null;
  const pop = clamp01((t - c[0].start + 0.04) / 0.1);
  let cur = 0;
  c.forEach((w, i) => { if (t >= w.start - 0.04) cur = i; });
  return (
    <div style={{ position: "absolute", top: 1430, left: 90, right: 90, textAlign: "center", fontFamily: IF, fontSize: 84, lineHeight: 1.08, textTransform: "uppercase",
      transform: `scale(${0.86 + 0.14 * pop})`, opacity: pop }}>
      {c.map((w, i) => (
        <span key={i} style={{ display: "inline-block", margin: "0 20px", color: i === cur ? "#45ff3a" : "#ffffff",
          WebkitTextStroke: "11px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.5)",
          transform: i === cur ? "scale(1.08)" : "none" }}>{w.w.replace(/[.,:;]$/, "")}</span>
      ))}
    </div>
  );
};

export const Entrevista: React.FC = () => {
  const [h] = React.useState(() => delayRender("inter-black"));
  React.useEffect(() => {
    const ff = new FontFace(IF, `url(${staticFile("fonts/Inter-Black.otf")})`);
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  useFigtree();
  const f = useCurrentFrame();
  const g = f + Math.round(T0 * FPS);
  const vol = (fr: number) => interpolate(fr, [0, 6, (4.62) * FPS, 4.72 * FPS], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0e0812" }}>
      <Scenes f={g} scenes={HUELLAS_SCENES} total={HUELLAS_TOTAL} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 80%, rgba(0,0,0,0.15) 100%)" }} />
      <Caps t={g / FPS} />
      <Audio src={staticFile("glow/huellas.wav")} startFrom={Math.round(T0 * FPS)} volume={vol} />
    </AbsoluteFill>
  );
};
