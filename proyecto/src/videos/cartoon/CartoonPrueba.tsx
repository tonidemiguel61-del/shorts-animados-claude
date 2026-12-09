// Prueba de estilo «cartoon» (sin voz, ~9 s): curiosidad del cerebro (2 % del peso, 20 % de la energía).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import FONDO from "./fondo.json";
import { useFont, FONT } from "../c2d/kit";

export const FPS = 30;
export const TOTAL = 285;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const back = (x: number) => { const u = clamp01(x), c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const INK = "#141018";

const STOP = 84; // deja de andar
const BRAIN = 100, BATT = 140, SHOCK = 196, END = 236;

/** pierna con contorno: cadera → rodilla → pie, con zapato */
const Leg: React.FC<{ hx: number; hy: number; a: number; bend: number; col: string }> = ({ hx, hy, a, bend, col }) => {
  const kx = hx + 215 * Math.sin(a), ky = hy + 215 * Math.cos(a);
  const fx = kx + 195 * Math.sin(a - bend), fy = ky + 195 * Math.cos(a - bend);
  const d = `M${hx} ${hy} L${kx} ${ky} L${fx} ${fy}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={100} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={82} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${fx} ${fy + 22}) rotate(${(-(a - bend) * 180) / Math.PI * 0.4})`}>
        <path d="M-45 18 Q-50 -22 0 -24 L50 -20 Q92 -14 90 20 Z" fill="#2b1d16" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** el hombre de perfil (coordenadas del dibujo original: cadera ≈ 540,1130) */
const Man: React.FC<{ f: number; walk: number; shock: number }> = ({ f, walk, shock }) => {
  const p = f * 0.32;
  const sw = 0.38 * walk;
  const bob = walk * 10 * Math.abs(Math.sin(p));
  const ba = -sw * Math.sin(p) - 0.12 * (1 - walk), fa = sw * Math.sin(p) + 0.12 * (1 - walk);
  const bb = walk * 0.5 * Math.max(0, -Math.cos(p)), fb = walk * 0.5 * Math.max(0, Math.cos(p));
  const jump = shock > 0 ? -40 * Math.sin(Math.PI * clamp01(shock * 2.5)) : 0;
  return (
    <g transform={`translate(0 ${-bob + jump})`} strokeLinecap="round" strokeLinejoin="round">
      <Leg hx={520} hy={1130} a={ba} bend={bb} col="#2a3460" />
      <Leg hx={560} hy={1130} a={fa} bend={fb} col="#33407a" />
      <path d="M520 820 L500 950 L610 930" fill="none" stroke={INK} strokeWidth={78} />
      <path d="M520 820 L500 950 L610 930" fill="none" stroke="#e8e8f2" strokeWidth={60} />
      <path d="M470 760 Q470 730 510 728 L600 728 Q640 732 640 780 L630 1140 L470 1140 Z" fill="#fbfbff" stroke={INK} strokeWidth={10} />
      <rect x={466} y={1100} width={168} height={40} fill="#1d1a2a" stroke={INK} strokeWidth={10} />
      <rect x={560} y={1104} width={26} height={32} fill="#c8a040" stroke={INK} strokeWidth={5} />
      <path d="M620 742 L648 742 L640 770 L655 960 L630 990 L612 958 L626 770 Z" fill="#e0242e" stroke={INK} strokeWidth={8} />
      <rect x={535} y={660} width={56} height={80} rx={20} fill="#f6c29a" stroke={INK} strokeWidth={9} />
      <g transform={`rotate(${shock > 0 ? -6 * clamp01(shock * 3) : 2 * Math.sin(p) * walk} 560 700)`}>
        <path d="M480 600 Q470 470 580 455 Q680 450 690 560 Q700 610 688 630 L705 655 Q708 668 690 670 L684 700 Q670 730 610 728 Q520 728 495 680 Q478 650 480 600 Z" fill="#f6c29a" stroke={INK} strokeWidth={10} />
        <path d="M472 610 Q450 470 560 440 Q660 420 690 520 Q650 500 610 520 Q600 560 560 560 Q545 600 525 640 Q500 660 480 640 Z" fill="#6a3a1c" stroke={INK} strokeWidth={10} />
        <ellipse cx={545} cy={610} rx={24} ry={32} fill="#f0b088" stroke={INK} strokeWidth={8} />
        {shock > 0 ? (
          <>
            <ellipse cx={640} cy={578} rx={20} ry={26} fill="#fff" stroke={INK} strokeWidth={7} /><circle cx={646} cy={580} r={9} fill={INK} />
            <path d="M616 530 Q640 512 666 526" fill="none" stroke={INK} strokeWidth={9} />
            <ellipse cx={658} cy={688} rx={16} ry={20} fill="#7a2030" stroke={INK} strokeWidth={7} />
          </>
        ) : (
          <>
            <ellipse cx={640} cy={580} rx={11} ry={f % 96 < 4 ? 2 : 16} fill={INK} />
            <path d="M620 548 Q640 536 662 546" fill="none" stroke={INK} strokeWidth={9} />
            <path d="M630 682 Q658 696 680 680" fill="none" stroke={INK} strokeWidth={8} />
          </>
        )}
      </g>
      <g stroke={INK} strokeWidth={8} transform={`translate(0 ${3 * Math.sin(p) * walk})`}>
        <rect x={590} y={868} width={190} height={34} rx={4} fill="#ffffff" />
        <rect x={598} y={836} width={180} height={34} rx={4} fill="#f4f4ec" transform="rotate(-2 690 853)" />
        {[0, 1].map((k) => {
          const t = shock > 0 ? clamp01(shock * 1.6 - k * 0.15) : 0;
          return <rect key={k} x={586 + k * 10} y={804 - k * 30} width={186 - k * 10} height={34} rx={4} fill={k ? "#f4f4ec" : "#fff"}
            transform={`translate(${t * (120 + 60 * k)} ${-t * (260 + 120 * k) + t * t * 200}) rotate(${(k ? -1 : 1.5) + t * (k ? -35 : 25)} 680 ${821 - k * 30})`} />;
        })}
      </g>
      <path d="M560 800 L555 930 L640 915" fill="none" stroke={INK} strokeWidth={82} />
      <path d="M560 800 L555 930 L640 915" fill="none" stroke="#ffffff" strokeWidth={64} />
      <circle cx={668} cy={905} r={30} fill="#f6c29a" stroke={INK} strokeWidth={9} />
    </g>
  );
};

const Brain: React.FC<{ t: number; glow: number; f: number }> = ({ t, glow, f }) => (
  <g transform={`translate(610 320) scale(${back(t) * (1 + 0.04 * Math.sin(f * 0.4) * glow)})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    {glow > 0 && [...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M${150 * Math.cos(a)} ${120 * Math.sin(a)} L${(185 + 15 * glow) * Math.cos(a)} ${(150 + 15 * glow) * Math.sin(a)}`} stroke="#ffe23a" strokeWidth={14} />; })}
    <path d="M-120 20 Q-150 -40 -100 -80 Q-80 -130 -20 -115 Q20 -140 70 -110 Q130 -110 130 -50 Q165 0 120 50 Q110 100 50 95 Q0 120 -50 95 Q-120 100 -120 20 Z" fill="#ff8fb8" />
    <path d="M0 -110 Q-15 -20 5 90 M-80 -60 Q-50 -40 -60 0 Q-70 40 -30 50 M60 -80 Q40 -40 70 -10 Q100 20 60 50" fill="none" stroke="#c04a7a" strokeWidth={8} />
  </g>
);

const Battery: React.FC<{ t: number; fill: number }> = ({ t, fill }) => (
  <g transform={`translate(270 190) scale(${back(t)})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
    <rect x={-150} y={-70} width={280} height={140} rx={24} fill="#fff6d6" />
    <rect x={130} y={-30} width={30} height={60} rx={8} fill="#fff6d6" />
    <rect x={-136} y={-56} width={Math.max(0.1, 252 * fill)} height={112} rx={14} fill="#43c84a" strokeWidth={0} />
    <path d="M10 -50 L-25 8 L5 8 L-10 55 L35 -10 L5 -10 Z" fill="#ffe23a" strokeWidth={7} />
  </g>
);

const Caption: React.FC<{ text: React.ReactNode; t: number; y: number; bg?: string; size?: number; rot?: number }> = ({ text, t, y, bg = "#ffe23a", size = 66, rot = -2 }) => t <= 0 ? null : (
  <div style={{ position: "absolute", top: y, left: 50, right: 50, display: "flex", justifyContent: "center" }}>
    <div style={{ transform: `scale(${back(t)}) rotate(${rot}deg)`, background: bg, border: `8px solid ${INK}`, borderRadius: 28, padding: "18px 30px", boxShadow: `10px 12px 0 ${INK}`,
      fontFamily: FONT, fontWeight: 900, fontSize: size, color: INK, textAlign: "center", lineHeight: 1.12 }}>{text}</div>
  </div>
);

export const CartoonPrueba: React.FC = () => {
  useFont();
  const f = useCurrentFrame();
  const mute = (getInputProps() as { mute?: boolean }).mute;
  const walk = f < STOP ? 1 : Math.max(0, 1 - (f - STOP) / 8);
  const x = lerp(-620, 0, easeOut(f / STOP) * 0.25 + clamp01(f / STOP) * 0.75);
  const shock = f >= SHOCK ? (f - SHOCK) / FPS : 0;
  const fill = clamp01((f - BATT - 10) / 30) * 0.2;
  const pct = Math.round(fill * 100);
  const big = <span style={{ color: "#e0242e" }}>{f >= BATT ? "20 %" : "2 %"}</span>;
  return (
    <AbsoluteFill style={{ background: "#8b4fd6" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g dangerouslySetInnerHTML={{ __html: (FONDO as { svg: string }).svg }} />
        <ellipse cx={545 + x} cy={1580} rx={190 - 30 * walk * Math.abs(Math.sin(f * 0.32))} ry={34} fill="#d9620a" />
        <g transform={`translate(${x} 0)`}><Man f={f} walk={walk} shock={shock} /></g>
        {f >= BRAIN && <Brain t={(f - BRAIN) / 12} glow={f >= BATT ? clamp01((f - BATT) / 10) : 0} f={f} />}
        {f >= BATT && <Battery t={(f - BATT) / 12} fill={fill} />}
        {f >= BATT && <text x={270} y={335} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">{pct} %</text>}
      </svg>
      {f < END && <Caption t={(f - 12) / 10} y={1630} text={f < BATT ? <>Tu cerebro pesa solo<br />el {big} de tu cuerpo…</> : <>…pero gasta el {big}<br />de tu energía</>} />}
      <Caption t={(f - END) / 8} y={1640} text="¿Lo sabías? 🤯" bg="#3fe0ff" rot={2} size={80} />
      {!mute && <Audio src={staticFile("cartoon/mezcla.wav")} />}
    </AbsoluteFill>
  );
};
