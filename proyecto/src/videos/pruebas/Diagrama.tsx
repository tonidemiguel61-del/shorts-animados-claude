// Prueba de estilo «diagrama»: fondo casi negro, ilustración plana con degradados suaves, sol con halo,
// pantalla partida con divisoria blanca fina, rótulos pequeños en MAYÚSCULAS espaciadas con línea guía,
// barras de colores y subtítulos tipo Helvetica arriba. Frase: «Un rayo está cinco veces más caliente que la superficie del Sol.»
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import WORDS from "./rayo.json";
import { Word, FPS, W, H, Karaoke, cueOf, clamp01, smooth, lerp, prog, useId, back } from "../glow/kit";

const WS = WORDS as Word[];
export const RAYO_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.8) * FPS);
const c = cueOf(WS);
const BG = "#101215";
const SANS = "'Liberation Sans', 'Helvetica Neue', Arial, sans-serif";

/** rótulo pequeño en mayúsculas espaciadas con línea guía fina hasta (tx, ty) */
const Lbl: React.FC<{ x: number; y: number; tx?: number; ty?: number; text: string; k: number; color?: string; size?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, tx, ty, text, k, color = "#ffffff", size = 34, anchor = "start" }) => {
  if (k <= 0) return null;
  const e = smooth(k);
  return (
    <g opacity={e}>
      {tx !== undefined && ty !== undefined && <line x1={x + (anchor === "start" ? 0 : 0)} y1={y + 12} x2={lerp(x, tx, e)} y2={lerp(y + 12, ty, e)} stroke="rgba(255,255,255,0.85)" strokeWidth={2.4} />}
      <text x={x} y={y} fill={color} fontFamily={SANS} fontWeight={700} fontSize={size} letterSpacing={size * 0.2} textAnchor={anchor}>{text}</text>
    </g>
  );
};

/** nube plana con degradado vertical */
const Cloud: React.FC<{ x: number; y: number; s?: number; lit?: number }> = ({ x, y, s = 1, lit = 0 }) => {
  const id = useId("cl");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`rgb(${70 + lit * 120},${76 + lit * 120},${92 + lit * 130})`} /><stop offset="1" stopColor={`rgb(${34 + lit * 70},${38 + lit * 70},${50 + lit * 80})`} /></linearGradient></defs>
      <path d="M-330 60 C-340 -10 -260 -40 -210 -20 C-190 -110 -60 -130 -10 -60 C30 -140 190 -120 200 -30 C280 -50 350 10 320 60 Z" fill={`url(#${id})`} />
    </g>
  );
};

/** rayo en zigzag con núcleo blanco y halo azul */
const Bolt: React.FC<{ x: number; y0: number; y1: number; k: number; flash: number; w?: number }> = ({ x, y0, y1, k, flash, w = 1 }) => {
  const id = useId("bo");
  if (k <= 0) return null;
  const n = 7, pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) pts.push([x + (i % 2 ? 1 : -1) * (i === 0 || i === n ? 0 : 46 + ((i * 37) % 3) * 18) * w, lerp(y0, y1, i / n)]);
  const m = Math.max(1, Math.ceil(k * n));
  const shown = pts.slice(0, m + 1);
  const last = shown[shown.length - 1], prev = shown[shown.length - 2];
  const fr = k * n - (m - 1);
  shown[shown.length - 1] = [lerp(prev[0], last[0], clamp01(fr)), lerp(prev[1], last[1], clamp01(fr))];
  const d = shown.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <g>
      <defs><filter id={id} x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation={18} /></filter></defs>
      <path d={d} stroke={`rgba(120,170,255,${0.55 + 0.45 * flash})`} strokeWidth={46 * w} fill="none" strokeLinejoin="round" filter={`url(#${id})`} />
      <path d={d} stroke="#cfe0ff" strokeWidth={16 * w} fill="none" strokeLinejoin="round" />
      <path d={d} stroke="#ffffff" strokeWidth={6 * w} fill="none" strokeLinejoin="round" />
    </g>
  );
};

/** sol: disco crema con halo dorado */
const Sun: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const id = useId("su");
  return (
    <g>
      <defs><radialGradient id={id}><stop offset="0.3" stopColor="rgba(255,226,160,0.75)" /><stop offset="0.62" stopColor="rgba(255,200,120,0.22)" /><stop offset="1" stopColor="rgba(255,200,120,0)" /></radialGradient></defs>
      <circle cx={x} cy={y} r={r * 2.6} fill={`url(#${id})`} />
      <circle cx={x} cy={y} r={r} fill="#fffbee" />
    </g>
  );
};

/** barra con cifra encima y nombre debajo */
const Bar: React.FC<{ x: number; base: number; h: number; k: number; color: string; name: string; val: string }> = ({ x, base, h, k, color, name, val }) => {
  const e = back(clamp01(k)), hh = h * Math.max(0, e);
  if (k <= 0) return null;
  return (
    <g>
      <rect x={x - 70} y={base - hh} width={140} height={hh} rx={14} fill={color} />
      <rect x={x - 70} y={base - hh} width={36} height={hh} rx={14} fill="rgba(255,255,255,0.18)" />
      <text x={x} y={base - hh - 26} fill="#ffffff" fontFamily={SANS} fontWeight={700} fontSize={44} textAnchor="middle" opacity={clamp01(k * 2 - 0.6)}>{val}</text>
      <text x={x} y={base + 56} fill={color} fontFamily={SANS} fontWeight={700} fontSize={30} letterSpacing={6} textAnchor="middle">{name}</text>
    </g>
  );
};

export const Diagrama: React.FC = () => {
  const f = useCurrentFrame();
  const fRayo = c("rayo"), fSup = c("superficie"), fSol = c("Sol");
  // plano 1: tormenta y rayo
  const bolt = prog(f, fRayo - 6, 10);
  const flash = Math.max(0, 1 - Math.abs(f - (fRayo + 4)) / 5) + 0.6 * Math.max(0, 1 - Math.abs(f - (fRayo + 12)) / 3);
  // plano 2: pantalla partida (la divisoria entra desde la derecha)
  const split = smooth(prog(f, fSup - 8, 14));
  const divX = lerp(W + 4, W / 2, split);
  const bars = prog(f, fSol - 2, 16);
  const z = 1 + 0.03 * (f / RAYO_TOTAL);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="dg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0f18" /><stop offset="1" stopColor="#1a2234" /></linearGradient>
          <linearGradient id="dg-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3040" /><stop offset="1" stopColor="#14171f" /></linearGradient>
          <clipPath id="dg-left"><rect x={0} y={0} width={divX} height={H} /></clipPath>
          <clipPath id="dg-right"><rect x={divX} y={0} width={W - divX} height={H} /></clipPath>
        </defs>
        <g transform={`translate(${W / 2} ${H * 0.55}) scale(${z}) translate(${-W / 2} ${-H * 0.55})`}>
          {/* izquierda: tormenta (ocupa todo hasta que entra la divisoria) */}
          <g clipPath="url(#dg-left)">
            <rect x={-40} y={0} width={W + 80} height={H} fill="url(#dg-sky)" />
            <rect x={-40} y={0} width={W + 80} height={H} fill={`rgba(160,190,255,${0.16 * flash})`} />
            <Bolt x={lerp(540, 300, split)} y0={720} y1={1480} k={bolt} flash={flash} w={lerp(1, 0.8, split)} />
            <Cloud x={lerp(540, 290, split)} y={700} s={lerp(1.25, 0.9, split)} lit={flash * 0.5} />
            <Cloud x={lerp(880, 520, split)} y={640} s={0.7} lit={flash * 0.4} />
            <path d={`M-40 1480 Q 300 1450 540 1480 T ${W + 40} 1470 L ${W + 40} ${H} L -40 ${H} Z`} fill="url(#dg-ground)" />
            <Lbl x={lerp(640, 330, split)} y={1080} tx={lerp(560, 330, split) - 20} ty={1150} text="RAYO" k={prog(f, fRayo + 2, 10)} />
            <Lbl x={lerp(640, 330, split)} y={1020} text="≈ 30.000 °C" k={prog(f, c("cinco") - 2, 10) * (1 - split)} color="#9cc4ff" />
          </g>
          {/* derecha: el Sol en un cielo negro */}
          {split > 0 && (
            <g clipPath="url(#dg-right)">
              <rect x={divX} y={0} width={W} height={H} fill="#050506" />
              <Sun x={810} y={900} r={92} />
              <Lbl x={W - 40} y={1160} text="SUPERFICIE" k={prog(f, fSup + 2, 10)} anchor="end" color="#ffd98a" size={28} />
              <Lbl x={W - 40} y={1200} text="DEL SOL" k={prog(f, fSup + 6, 10)} anchor="end" color="#ffd98a" size={28} />
            </g>
          )}
          {split > 0 && <line x1={divX} y1={0} x2={divX} y2={H} stroke="#ffffff" strokeWidth={4} />}
        </g>
        {/* barras abajo, sobre una franja oscura (fuera del zoom, como un gráfico encima) */}
        {bars > 0 && (
          <g>
            <rect x={0} y={1290} width={W} height={H - 1290} fill={BG} opacity={smooth(clamp01(bars * 3))} />
            <Bar x={300} base={1760} h={380} k={prog(f, fSol + 4, 14)} color="#9cc4ff" name="RAYO" val="30.000 °C" />
            <Bar x={780} base={1760} h={76} k={bars} color="#ffb347" name="SOL" val="5.500 °C" />
            <text x={540} y={1560} fill="#ffffff" fontFamily={SANS} fontWeight={700} fontSize={84} textAnchor="middle" opacity={smooth(prog(f, fSol + 14, 8))}>×5</text>
          </g>
        )}
      </svg>
      <Karaoke f={f} words={WS} sel={[["cinco"]]} font={SANS} size={62} weights={[400, 700]} top={340} />
      <Audio src={staticFile("pruebas/rayo.wav")} />
    </AbsoluteFill>
  );
};
