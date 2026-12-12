// Dibujos 2D comunes de las historias 3D (mismo trazo que toon.ts): llamas, chispas, letreros, gotas, notas.
import { Pen, INK, shade } from "../melaza/toon";

type P2 = [number, number];
const h1 = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** llama en un lienzo de 384 x 384 (base en y = 372): una mata de 3 lenguas con forma de gota;
 *  k = cuadro de parpadeo 0..5, v = variante; blue = borde azulado del alcohol en la base */
export const fxFlame = (p: Pen, k: number, v: number, blue = true) => {
  const base = 372;
  const tongue = (cx: number, w: number, h: number, col: string, ol: number, s: number) => {
    const L: P2[] = [], Rr: P2[] = [], n = 18;
    for (let i = 0; i <= n; i++) {
      const q = i / n, y = base - q * h;
      const hw = w * (q < 0.3 ? Math.sqrt(0.15 + 0.85 * q / 0.3) : Math.pow((1 - q) / 0.7, 1.25));
      const sway = Math.sin(k * 1.05 + s + q * 3.2) * 22 * q * q;
      L.push([cx - hw + sway, y]); Rr.push([cx + hw + sway, y]);
    }
    p.poly([...L, ...Rr.reverse()], col, ol);
  };
  const H = 250 + 70 * h1(v, 3);
  const xs = [192 - 70, 192 + 66, 192];
  for (let j = 0; j < 3; j++) {
    const s = v * 2.1 + j * 1.7, hj = H * (j === 2 ? 1 : 0.72 + 0.1 * Math.sin(k + j)), cx = xs[j] + 6 * Math.sin(k * 0.8 + s);
    tongue(cx, 78, hj, "#e8402a", 7, s);
  }
  for (let j = 0; j < 3; j++) {
    const s = v * 2.1 + j * 1.7, hj = H * (j === 2 ? 1 : 0.72 + 0.1 * Math.sin(k + j)), cx = xs[j] + 6 * Math.sin(k * 0.8 + s);
    tongue(cx + 4, 54, hj * 0.72, "#ff9a2a", 0, s + 0.6);
    tongue(cx + 2, 30, hj * 0.45, "#ffe27a", 0, s + 1.2);
  }
  if (blue) p.ell(192, base - 6, 150, 14, "#5aa0ff", 0);
  for (let j = 0; j < 4; j++) {
    const y = base - H - 10 - ((k * 9 + j * 23 + v * 11) % 50), x = 192 + (h1(j + v * 3, k) - 0.5) * 220;
    if (y > 4) p.dot(x, y, 5, "#ffd25a");
  }
};
/** humo oscuro (tarjeta soft) en 256 x 256; t 0..1 */
export const fxSmoke = (p: Pen, t: number, col = "58,48,56") => {
  const g = p.g;
  for (let i = 0; i < 6; i++) {
    const x = 128 + (h1(i, 7) - 0.5) * 120, y = 128 + (h1(i, 8) - 0.5) * 90, r = 50 + 30 * h1(i, 9);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${0.75 * (1 - t)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
};
/** resplandor suave (para tarjetas soft) en 256 x 256 */
export const fxGlow = (p: Pen, col = "255,150,60") => {
  const g = p.g, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, `rgba(${col},0.55)`); r.addColorStop(0.5, `rgba(${col},0.18)`); r.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
};
/** letrero de madera con texto, en 1024 x 256 */
export const fxSign = (p: Pen, text: string, bg = "#2a3a2e", fg = "#f0d27a") => {
  p.poly([[16, 16], [1008, 16], [1008, 240], [16, 240]], bg, 10);
  p.poly([[34, 34], [990, 34], [990, 222], [34, 222]], null, 4);
  const g = p.g;
  g.fillStyle = fg; g.font = "900 128px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 512, 134, 920);
};
/** gotas que salpican (agua o whisky) en 256 x 256; t 0..1 */
export const fxDrops = (p: Pen, t: number, col = "#bfe8ff") => {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (h1(i, 1) - 0.5) * 2.2, v = 60 + 80 * h1(i, 2);
    const x = 128 + Math.cos(a) * v * t, y = 220 + Math.sin(a) * v * t * 1.4 + 160 * t * t;
    p.ell(x, y, 9 - 4 * t, 12 - 5 * t, col, 3);
  }
};
/** montón de arena / estiércol visto de frente, 512 x 256, base en y = 250 */
export const fxHeap = (p: Pen, col: string, seed: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; pts.push([256 - Math.cos(a) * 240, 250 - Math.sin(a) ** 0.8 * (190 + 20 * Math.sin(i * 2.3 + seed))]); }
  p.poly(pts, col, 7);
  for (let i = 0; i < 18; i++) p.dot(60 + 390 * h1(i, seed), 120 + 120 * h1(i, seed + 1), 6, shade(col, 0.75));
};
/** lágrimas de risa (dos gotas azules) 128 x 128 */
export const fxTear = (p: Pen) => { p.ell(40, 64, 12, 18, "#8fd0ff", 4); p.ell(88, 70, 12, 18, "#8fd0ff", 4); };
/** «JA JA» de cómic, 512 x 256 */
export const fxHaha = (p: Pen, k: number, col = "#ffd23f") => {
  const g = p.g;
  g.save(); g.translate(256, 128); g.rotate(((k % 3) - 1) * 0.08);
  g.font = "900 140px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 22; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText("JA JA", 0, 0);
  g.fillStyle = col; g.fillText("JA JA", 0, 0);
  g.restore();
};
/** copo de nieve plano (blanco) 64 x 64 */
export const fxFlake = (p: Pen) => { p.dot(32, 32, 14, "#ffffff"); p.dot(32, 32, 9, "#f4f8ff"); };
/** líneas de peste (tres ondas verdes) 256 x 256; k = cuadro 0..5 */
export const fxStink = (p: Pen, k: number, col = "#8fbf3a") => {
  for (let j = 0; j < 3; j++) {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const y = 236 - i * 15, x = 70 + j * 58 + 16 * Math.sin(i * 0.8 + k * 1.05 + j * 2); pts.push([x, y]); }
    p.line(pts, col, 12);
  }
};
/** bolsa de dinero 256 x 256 */
export const fxMoney = (p: Pen) => {
  p.ell(128, 160, 86, 80, "#c8a85a", 8); p.poly([[96, 90], [160, 90], [176, 50], [80, 50]], "#c8a85a", 8);
  p.stroke([[92, 92], [164, 92]], 10, "#7a5a2a");
  const g = p.g; g.fillStyle = "#5a3a1a"; g.font = "900 96px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("₣", 128, 168);
};
/** fogonazo de disparo / chispa blanca y amarilla 256 x 256 */
export const fxBang = (p: Pen, k: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, r = i % 2 ? 50 + 10 * k : 110 + 14 * k; pts.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r]); }
  p.poly(pts, "#ffe27a", 7); p.ell(128, 128, 40, 40, "#ffffff", 0);
};
/** bocadillo de pensamiento con un dibujo dentro, 512 x 512 */
export const fxThink = (p: Pen, inner: (p: Pen) => void) => {
  p.ell(256, 220, 220, 180, "#ffffff", 10); p.ell(120, 440, 34, 28, "#ffffff", 8); p.ell(70, 492, 18, 15, "#ffffff", 6);
  p.g.save(); p.g.translate(256, 220); inner(p); p.g.restore();
};
/** texto grande de cómic con contorno, w x 256 */
export const fxWord = (p: Pen, text: string, w = 512, col = "#ffd23f", size = 130) => {
  const g = p.g;
  g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 22; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(text, w / 2, 128, w - 20);
  g.fillStyle = col; g.fillText(text, w / 2, 128, w - 20);
};
