// Cierre «opción A / opción B»: dos tarjetas grandes para que la gente comente su elección.
import React from "react";
import { GF, clamp01, back, smooth, lerp, prog } from "./kit";

const Card: React.FC<{ f: number; k: number; y: number; letter: string; text: string; color: string; phase: number }> = ({ f, k, y, letter, text, color, phase }) => {
  if (k <= 0.01) return null;
  const pulse = 0.5 + 0.5 * Math.sin(f / 7 + phase);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, height: 230, transform: `translateX(${lerp(phase ? 140 : -140, 0, smooth(k))}px) scale(${back(k)})`, opacity: clamp01(k * 2),
      display: "flex", alignItems: "center", gap: 34, padding: "0 40px", borderRadius: 48, background: "rgba(16,20,30,0.88)",
      border: `4px solid ${color}`, boxShadow: `0 0 ${30 + 40 * pulse}px ${color}88, inset 0 0 40px ${color}22`, fontFamily: GF }}>
      <div style={{ flex: "0 0 150px", height: 150, borderRadius: 75, background: color, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 104, fontWeight: 800, color: "#0a0d14", boxShadow: `0 0 50px ${color}` }}>{letter}</div>
      <div style={{ fontSize: 66, fontWeight: 800, color: "#ffffff", lineHeight: 1.08 }}>{text}</div>
    </div>
  );
};

/** dos opciones (A arriba, B abajo) y la llamada a comentar.
 *  tA / tB: cuadro en que entra cada tarjeta; tCall: cuadro en que aparece «Comenta A o B» */
export const ABChoice: React.FC<{ f: number; tA: number; tB: number; tCall: number; a: string; b: string; colorA?: string; colorB?: string; top?: number; call?: string }> = ({ f, tA, tB, tCall, a, b, colorA = "#5ae6ff", colorB = "#ff6ab8", top = 700, call = "Comenta A o B" }) => {
  const kc = prog(f, tCall, 10);
  return (
    <>
      <Card f={f} k={prog(f, tA, 12)} y={top} letter="A" text={a} color={colorA} phase={0} />
      <Card f={f} k={prog(f, tB, 12)} y={top + 300} letter="B" text={b} color={colorB} phase={Math.PI} />
      {kc > 0.01 && (
        <div style={{ position: "absolute", left: 540, top: top + 640, transform: `translate(-50%,0) scale(${back(kc) * (1 + 0.04 * Math.sin(f / 5))})`, opacity: clamp01(kc * 2),
          fontFamily: GF, fontWeight: 800, fontSize: 72, color: "#ffffff", padding: "20px 46px", borderRadius: 60, whiteSpace: "nowrap",
          background: "linear-gradient(90deg, #2a7cff, #b03aff)", boxShadow: "0 0 60px rgba(150,90,255,0.6)" }}>{call}</div>
      )}
    </>
  );
};
