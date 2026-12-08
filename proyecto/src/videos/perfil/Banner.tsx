// Banner del canal (2560 x 1440). Lo que se ve en todos los dispositivos es la franja central de 1546 x 423:
// ahí van el lema y los personajes; el resto es fondo que se recorta en móvil.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender, getInputProps } from "remotion";
import { Pen, bodyFront, Outfit } from "../melaza/toon";
import { emu } from "../emu/dibujos";

const NARRADOR: Outfit = { jacket: "#e8553a", pants: "#2f3b5a", boots: "#2a2230", hat: "hair", hair: "#4a3022", skin: "#ffe2c2" };
const W = 2560, H = 1440, SAFE = { x: (W - 1546) / 2, y: (H - 423) / 2, w: 1546, h: 423 };

export const Banner: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [hd] = React.useState(() => delayRender("banner"));
  const name = (getInputProps() as { name?: string }).name;
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const bg = g.createLinearGradient(0, 0, W, 0);
    bg.addColorStop(0, "#f07a2a"); bg.addColorStop(0.5, "#ffc14d"); bg.addColorStop(1, "#f07a2a");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // rayos desde el centro
    g.save(); g.translate(W / 2, H / 2);
    for (let i = 0; i < 28; i++) { g.rotate((Math.PI * 2) / 28); if (i % 2) { g.fillStyle = "rgba(255,255,255,0.09)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(1600, -150); g.lineTo(1600, 150); g.closePath(); g.fill(); } }
    g.restore();
    // iconos sueltos de fondo (fuera y dentro de la zona segura, tenues)
    g.font = "900 120px SubsInter, Arial Black, Arial"; g.textAlign = "center";
    const icons: [string, number, number, number][] = [["?", 380, 300, -0.2], ["!", 2200, 330, 0.2], ["?", 2330, 1120, 0.15], ["!", 260, 1100, -0.1], ["⚡", 640, 1240, 0], ["★", 1950, 220, 0.2]];
    for (const [s, x, y, r] of icons) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillText(s, 0, 0); g.restore(); }
    // narrador a la izquierda de la zona segura
    g.save(); g.translate(SAFE.x + 5, SAFE.y + SAFE.h - 975 * 0.41 - 6); g.scale(0.41, 0.41);
    bodyFront(new Pen(g), NARRADOR, { mode: "stand", expr: "grin", facing: 1, look: 1, seed: 3, wave: 0.8 });
    g.restore();
    // emú a la derecha, mirando hacia el texto
    g.save(); g.translate(SAFE.x + SAFE.w + 5, SAFE.y + SAFE.h - 975 * 0.41 - 6); g.scale(-0.41, 0.41);
    emu(new Pen(g), { mode: "stand", eye: "smug", look: 1 });
    g.restore();
    // texto
    const cx = W / 2;
    const txt = (s: string, y: number, size: number, fill: string, stroke = 22) => {
      g.font = `900 ${size}px SubsInter, Arial Black, Arial`; g.textAlign = "center"; g.lineJoin = "round";
      g.lineWidth = stroke; g.strokeStyle = "#241726"; g.strokeText(s, cx, y); g.fillStyle = fill; g.fillText(s, cx, y);
    };
    if (name) {
      txt(name, SAFE.y + 190, 112, "#ffffff", 22);
      txt("Ciencia · Historia · ¿Por qué pasa?", SAFE.y + 290, 56, "#ffe27a", 13);
    } else {
      txt("¿POR QUÉ PASA?", SAFE.y + 190, 112, "#ffffff", 22);
      txt("Ciencia · Historia · Curiosidades", SAFE.y + 290, 56, "#ffe27a", 13);
    }
    txt("Un short nuevo cada semana", SAFE.y + 370, 38, "#ffffff", 10);
    continueRender(hd);
  }, [hd, name]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} /></AbsoluteFill>;
};
