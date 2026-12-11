// Foto de perfil de la cuenta «¿Por qué pasa?» (1080×1080, pensada para recorte circular).
// Cuadro 0, 1 y 2 = tres versiones.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Hero, Sparkle, C, RF } from "./explainer";

const Q: React.FC<{ x: number; y: number; size: number; color: string; rot: number; text?: string }> = ({ x, y, size, color, rot, text = "?" }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={size} fill={color} transform={`rotate(${rot} ${x} ${y})`}
    style={{ filter: "drop-shadow(0 14px 0 rgba(0,0,0,0.22))" }}>{text}</text>
);

export const Avatar: React.FC = () => {
  const v = useCurrentFrame() % 3;
  const bg = ["#ffd23f", "#2b3470", "#2f6fe0"][v];
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg viewBox="0 0 1080 1080" width={1080} height={1080}>
        {/* halo para separar del fondo dentro del círculo */}
        <circle cx={540} cy={560} r={430} fill={v === 0 ? "#ffe27a" : v === 1 ? "#3a4580" : "#4f86ea"} />
        {v === 0 && <g><Q x={250} y={470} size={330} color={C.blue} rot={-14} /><Q x={850} y={430} size={250} color={C.pink} rot={12} text="!" /></g>}
        {v === 1 && <g><Q x={230} y={480} size={300} color={C.yellow} rot={-14} text="¿" /><Q x={860} y={470} size={300} color={C.yellow} rot={14} /></g>}
        {v === 2 && <g><Q x={260} y={460} size={320} color={C.yellow} rot={-14} /><Q x={840} y={420} size={240} color={C.pink} rot={12} text="!" /></g>}
        <Hero x={540} y={1560} s={2.05} f={0} armR={160} mouth={v === 1 ? "o" : "grin"} brows="up" look={6} shirt={v === 0 ? C.blue : v === 1 ? C.pink : C.yellow} />
        <Sparkle x={820} y={720} s={1.3} c={v === 0 ? "#fff" : C.yellow} />
        <Sparkle x={250} y={760} s={0.9} c={v === 0 ? "#fff" : C.yellow} />
      </svg>
    </AbsoluteFill>
  );
};
