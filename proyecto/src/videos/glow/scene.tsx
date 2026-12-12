// Piezas comunes de las escenas «glow»: lienzo SVG con cámara, gran «?» brillante y el armazón del vídeo.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { Word, W, H, useFigtree, Karaoke, Vignette, TopShade, CamG, Cam, camLerp, Scenes, Scene, clamp01, GF, back } from "./kit";

/** lienzo SVG a pantalla completa con cámara que va de `a` a `b` a lo largo de la escena (por defecto, zoom lento) */
export const Svg: React.FC<{ local: number; dur: number; a: Cam; b?: Cam; children: React.ReactNode; over?: React.ReactNode }> = ({ local, dur, a, b, children, over }) => {
  const cam = camLerp(a, b ?? { ...a, z: a.z * 1.07 }, clamp01(local / Math.max(1, dur)));
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <CamG cam={cam}>{children}</CamG>
        <Vignette />
      </svg>
      {over}
    </AbsoluteFill>
  );
};
export const C0: Cam = { x: 540, y: 1056, z: 1 };

export const BigQ: React.FC<{ f: number; local: number; text?: string; size?: number; y?: number }> = ({ f, local, text = "?", size = 460, y = 1100 }) => (
  <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${back(clamp01(local / 12)) * (1 + 0.03 * Math.sin(f / 6))})`, fontFamily: GF, fontWeight: 800, fontSize: size,
    color: "#fff4e0", textShadow: "0 0 40px rgba(255,190,110,0.9), 0 0 120px rgba(255,150,80,0.7)", whiteSpace: "nowrap" }}>{text}</div>
);

/** armazón: escenas + sombra arriba + karaoke + audio */
export const GlowShort: React.FC<{ scenes: Scene[]; total: number; words: Word[]; sel: [string, number?][]; audio: string }> = ({ scenes, total, words, sel, audio }) => {
  useFigtree();
  const f = useCurrentFrame();
  const p = getInputProps() as { mute?: boolean; nosubs?: boolean };
  return (
    <AbsoluteFill style={{ background: "#0e0812" }}>
      <Scenes f={f} scenes={scenes} total={total} />
      <TopShade />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 620px 210px at 50% 17%, rgba(8,4,10,0.5) 0%, rgba(8,4,10,0.28) 55%, rgba(8,4,10,0) 100%)" }} />
      {!p.nosubs && <Karaoke f={f} words={words} sel={sel} />}
      {!p.mute && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
