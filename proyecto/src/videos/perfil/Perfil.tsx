// Foto de perfil del canal (1080 x 1080, pensada para el recorte en círculo): el narrador curioso con una
// interrogación, y un emú que se asoma. Dibujado en 2D con el mismo trazo que los vídeos.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, Outfit } from "../melaza/toon";
import { emu } from "../emu/dibujos";

const NARRADOR: Outfit = { jacket: "#e8553a", pants: "#2f3b5a", boots: "#2a2230", hat: "hair", hair: "#4a3022", skin: "#ffe2c2" };

export const Perfil: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = React.useState(() => delayRender("perfil"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const S = 1080;
    // fondo: degradado radial cálido con rayos suaves
    const bg = g.createRadialGradient(S / 2, S * 0.42, 40, S / 2, S / 2, S * 0.72);
    bg.addColorStop(0, "#ffe27a"); bg.addColorStop(0.55, "#ffb347"); bg.addColorStop(1, "#f07a2a");
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.save(); g.translate(S / 2, S * 0.42);
    for (let i = 0; i < 16; i++) { g.rotate((Math.PI * 2) / 16); g.fillStyle = i % 2 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.0)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -110); g.lineTo(900, 110); g.closePath(); g.fill(); }
    g.restore();
    // emú asomándose por la derecha
    g.save(); g.translate(1110, 150); g.scale(-0.95, 0.95);
    emu(new Pen(g), { mode: "stand", eye: "wide", look: 1 });
    g.restore();
    // narrador: medio cuerpo grande, mirando con curiosidad
    g.save(); g.translate(S / 2 - 300 * 1.6 - 30, 70); g.scale(1.6, 1.6);
    bodyFront(new Pen(g), NARRADOR, { mode: "stand", expr: "shock", facing: 1, look: 1, headTilt: -6, seed: 3 });
    g.restore();
    // interrogación amarilla con borde
    g.font = "900 330px SubsInter, Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round";
    g.save(); g.translate(320, 330); g.rotate(-0.18);
    g.lineWidth = 34; g.strokeStyle = "#241726"; g.strokeText("?", 0, 0);
    g.fillStyle = "#ffffff"; g.fillText("?", 0, 0);
    g.restore();
    continueRender(h);
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1080} /></AbsoluteFill>;
};
