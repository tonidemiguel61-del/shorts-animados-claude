// «¿Por qué tu amigo feo liga más que tú?» — vídeo 89, estilo «muñecos». Prueba de 5 s: el gancho.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import WORDS from "./feo.json";
import { Word, FPS, W, H, cueOf, clamp01, smooth, lerp, prog, back } from "../glow/kit";
import { K, LW, Guy, Heart, Cricket, Sparkle, Subs, useNunito } from "./kit";

const WS = WORDS as Word[];
const c = cueOf(WS);
export const FEO_PRUEBA_TOTAL = 5 * FPS;

const BULBS = ["#ff5a7a", "#ffd23f", "#5ad1ff", "#8dff6a", "#c77dff"];

/** fiesta: pared morada con paneles, guirnalda de bombillas, ventana con luna, barra con botellas, suelo de baldosas */
const Party: React.FC<{ f: number }> = ({ f }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id="fe-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2050" /><stop offset="1" stopColor="#4a3470" /></linearGradient>
      <radialGradient id="fe-spot" cx="0.5" cy="0.3" r="0.6"><stop offset="0" stopColor="rgba(255,120,200,0.35)" /><stop offset="1" stopColor="rgba(255,120,200,0)" /></radialGradient>
    </defs>
    <rect x={-900} y={-900} width={W + 1800} height={2500} fill="url(#fe-wall)" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-860 + i * 340} y={420} width={300} height={940} rx={18} fill="rgba(255,255,255,0.04)" stroke="rgba(0,0,0,0.35)" strokeWidth={6} />)}
    {/* ventana con luna */}
    <rect x={380} y={520} width={320} height={360} rx={20} fill="#1a2a5a" stroke={K} strokeWidth={LW} />
    <circle cx={600} cy={620} r={54} fill="#fff4c2" stroke={K} strokeWidth={5} />
    <circle cx={580} cy={606} r={10} fill="rgba(0,0,0,0.12)" /><circle cx={620} cy={640} r={14} fill="rgba(0,0,0,0.12)" />
    <line x1={540} y1={520} x2={540} y2={880} stroke={K} strokeWidth={6} /><line x1={380} y1={700} x2={700} y2={700} stroke={K} strokeWidth={6} />
    {/* barra a la derecha */}
    <rect x={1180} y={1080} width={700} height={320} rx={16} fill="#a8642a" stroke={K} strokeWidth={LW} />
    <rect x={1160} y={1056} width={740} height={40} rx={12} fill="#7d4a25" stroke={K} strokeWidth={LW} />
    {[1240, 1310, 1380].map((x, i) => <g key={i}><rect x={x} y={930 + (i % 2) * 20} width={40} height={130 - (i % 2) * 20} rx={10} fill={["#4ec27a", "#e0563b", "#5aa0ff"][i]} stroke={K} strokeWidth={5} /><rect x={x + 12} y={900 + (i % 2) * 20} width={16} height={36} fill={["#4ec27a", "#e0563b", "#5aa0ff"][i]} stroke={K} strokeWidth={5} /></g>)}
    {/* guirnalda */}
    <path d="M-900 300 Q-450 420 0 300 Q540 420 1080 300 Q1620 420 2100 300" stroke={K} strokeWidth={5} fill="none" />
    {Array.from({ length: 24 }, (_, i) => {
      const x = -880 + i * 125, seg = ((x + 900) % 540) / 540, y = 300 + Math.sin(seg * Math.PI) * 90 + 26;
      const on = 0.6 + 0.4 * Math.sin(f / 6 + i * 1.7);
      return <g key={i}><circle cx={x} cy={y} r={44} fill={BULBS[i % 5]} opacity={0.25 * on} /><circle cx={x} cy={y} r={18} fill={BULBS[i % 5]} stroke={K} strokeWidth={4} /></g>;
    })}
    {/* suelo */}
    <rect x={-900} y={1360} width={W + 1800} height={1400} fill="#2a2140" stroke={K} strokeWidth={LW} />
    {Array.from({ length: 14 }, (_, i) => Array.from({ length: 6 }, (_, r) => (i + r) % 2 ? null : <rect key={`${i}-${r}`} x={-900 + i * 200} y={1360 + r * 160} width={200} height={160} fill="#382c58" />))}
    <ellipse cx={540} cy={1500} rx={900} ry={260} fill="url(#fe-spot)" />
  </g>
);

export const FeoPrueba: React.FC = () => {
  useNunito();
  const f = useCurrentFrame();
  const fFeo = c("feo"), fTu = c("tú", 2) + 6;
  const shot = f < fFeo - 4 ? 0 : f < fTu ? 1 : 2;
  // cámara: general con empuje al guapo · barrido rápido al grupo del feo · el guapo solo
  const whip = smooth(prog(f, fFeo - 4, 7));
  const cam = shot === 0 ? { x: lerp(560, 380, smooth(clamp01(f / (fFeo - 4)))), y: lerp(1230, 1250, clamp01(f / fFeo)), z: lerp(0.78, 0.98, smooth(clamp01(f / (fFeo - 4)))) }
    : shot === 1 ? { x: lerp(380, 860, whip), y: 1270, z: lerp(1.05, 1.18, clamp01((f - fFeo) / 40)) }
    : { x: 360, y: 1330, z: lerp(1.5, 1.6, clamp01((f - fTu) / 50)) };
  const blur = shot === 1 && whip > 0.05 && whip < 0.95 ? 14 * Math.sin(whip * Math.PI) : 0;
  const lone = shot === 2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, filter: blur ? `blur(${blur}px)` : undefined }}>
        <g transform={`translate(${W / 2} ${H * 0.55}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          <Party f={f} />
          {/* grupo del feo: se ríen con él */}
          <Guy x={1060} y={1430} s={0.85} f={f} face="laugh" hair="curly" hairC="#2b1d14" body="#5ac8a8" bounce={0.6} />
          <Guy x={680} y={1440} s={0.9} f={f} face="laugh" hair="long" hairC="#e0a43a" body="#ff8fb1" bounce={0.8} blush={1} />
          <Guy x={1000} y={1460} s={0.92} f={f} face="flirt" hair="bob" hairC="#1d1d24" body="#ffd23f" bounce={0.4} blush={1} flip />
          <Guy x={850} y={1400} s={1} f={f} face={shot >= 1 ? "laugh" : "grin"} ugly hair="messy" hairC="#6a4a2a" body="#ff8a3d" arms="up" bounce={1} chubby />
          {shot >= 1 && [0, 1, 2, 3].map((i) => { const k = clamp01((f - fFeo - i * 7) / 30); return k > 0 && k < 1 ? <Heart key={i} x={760 + i * 70} y={1150 - k * 260} s={0.7 + 0.3 * Math.sin(k * 3)} op={1 - k} /> : null; })}
          {/* el guapo: posando y solo */}
          <Guy x={330} y={1410} s={1.02} f={f} face={lone ? "sad" : "smug"} hair="quiff" hairC="#3a2414" body="#2f6fd6" arms={lone ? "down" : "crossed"}
            sparkle={lone ? 0 : 0.6 + 0.4 * Math.sin(f / 4)} sweat={lone ? clamp01((f - fTu - 10) / 14) : 0} look={lone ? 1 : 0} />
          {!lone && <Sparkle x={250} y={1170} r={20 + 8 * Math.sin(f / 3)} rot={f * 4} />}
          {lone && <Cricket x={150} y={1640} f={f} />}
        </g>
      </svg>
      <Subs t={f / FPS} words={WS} top={1500} hi={["feo"]} />
      <Audio src={staticFile("munecos/feo_prueba.wav")} />
    </AbsoluteFill>
  );
};
