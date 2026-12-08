// Dibujos propios del short «La guerra del emú»: el emú (de perfil, mirando a +x), la ametralladora Lewis,
// casquillos, el informe oficial y la señal de carretera. Todo en 2D sobre canvas, con el mismo trazo que toon.ts.
import { Pen, INK, shade } from "../melaza/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const qcurve = (a: P2, k: P2, b: P2, n = 14): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * k[0] + t * t * b[0], s * s * a[1] + 2 * s * t * k[1] + t * t * b[1]]); }
  return out;
};
const rot = (q: P2, a: number, c: P2): P2 => { const s = Math.sin(a), co = Math.cos(a); return [c[0] + (q[0] - c[0]) * co - (q[1] - c[1]) * s, c[1] + (q[0] - c[0]) * s + (q[1] - c[1]) * co]; };

// ---------------- el emú ----------------
export type EmuEye = "calm" | "wide" | "smug" | "shock" | "happy";
export type EmuOpts = {
  /** stand: quieto · run: corriendo (ph = fase 0..1) · peck: picoteando (peck 0..1 = cuello abajo) */
  mode: "stand" | "run" | "peck"; ph?: number; peck?: number; eye?: EmuEye; helmet?: boolean; blink?: number; seed?: number;
  /** giro de la cabeza hacia la cámara (0..1): el ojo se ve más grande */
  look?: number;
};
const FEATHER = "#5d4a3b", FEATHER_DK = "#3e3128", FEATHER_LT = "#8a735c", NECK = "#7d90aa", FACE = "#6a7c98", LEGC = "#8f877a", BEAK = "#3b3431";

/** emú de perfil en el diseño de 600 x 1000 (suelo en y = 975, 1000 = 2,16 m): mide ~1,75 m */
export const emu = (p: Pen, o: EmuOpts) => {
  const G = 975, ph = o.ph ?? 0, seed = o.seed ?? 1, run = o.mode === "run", peck = o.mode === "peck" ? (o.peck ?? 0) : 0;
  const bob = run ? -14 * Math.abs(Math.sin(2 * Math.PI * ph)) : 0;
  const lean = run ? rad(10) : peck ? rad(14 * peck) : 0;
  const B: P2 = [250, 600 + bob];
  const R = (q: P2) => rot(q, lean, [250, 700]);
  // patas (la lejana primero, más oscura)
  const leg = (off: number, near: boolean) => {
    const hip = R([near ? 268 : 236, 690 + bob]);
    let foot: P2, knee: P2;
    if (run) {
      const s = Math.sin(2 * Math.PI * (ph + off)), lift = Math.max(0, Math.cos(2 * Math.PI * (ph + off))) * 110;
      foot = [hip[0] + 150 * s, G - 8 - lift];
      knee = [hip[0] - 55 + 60 * s, (hip[1] + foot[1]) / 2 + 10 - lift * 0.2];
    } else {
      foot = [hip[0] + (near ? 26 : -10), G - 8];
      knee = [hip[0] - 42, (hip[1] + foot[1]) / 2 + 6];
    }
    const col = near ? LEGC : shade(LEGC, 0.75);
    p.line([hip, knee, foot], col, 24);
    const lift = foot[1] < G - 20;
    const tA = lift ? 0.6 : 0.08;
    p.line([foot, [foot[0] + 52 * Math.cos(tA), foot[1] + 52 * Math.sin(tA)]], col, 12);
    p.line([foot, [foot[0] + 40 * Math.cos(tA - 0.35), foot[1] + 40 * Math.sin(tA - 0.35)]], col, 11);
    p.line([foot, [foot[0] - 22, foot[1] + 4]], col, 10);
  };
  leg(0.5, false);
  // cuerpo: bola de plumas con flecos abajo
  const n = 64, pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, low = Math.sin(a) > 0.2;
    let r = 1 + 0.035 * Math.sin(a * 11 + seed) + (low ? 0.07 * (i % 2 ? 1 : -0.4) : 0);
    if (o.eye === "shock") r *= 1.06;
    const x = B[0] + 210 * r * Math.cos(a) * (Math.cos(a) < 0 ? 1.08 : 1), y = B[1] + 140 * r * Math.sin(a) + (Math.cos(a) < -0.6 ? 30 * (-Math.cos(a) - 0.6) : 0);
    pts.push(R([x, y]));
  }
  p.gradFill(pts, FEATHER, FEATHER_DK, rad(-120), 0.3);
  // vetas de plumas
  for (let k = 0; k < 9; k++) {
    const x0 = B[0] - 150 + k * 36, y0 = B[1] - 60 + ((k * 37) % 50);
    p.stroke([R([x0, y0]), R([x0 - 24, y0 + 60]), R([x0 - 30, y0 + 105])], 7, k % 2 ? FEATHER_LT : FEATHER_DK);
  }
  p.poly(pts, null, 10);
  // cuello y cabeza
  const base = R([392, 530 + bob]);
  let head: P2, ctl: P2;
  if (peck > 0) { head = [lerp(452, 520, peck), lerp(232, 905, peck)]; ctl = [lerp(420, 560, peck), lerp(380, 600, peck)]; }
  else if (run) { head = [505, 300 + bob]; ctl = [430, 420 + bob]; }
  else { head = [440, 232]; ctl = [420, 380]; }
  const neck = qcurve(base, ctl, head);
  p.line(neck, NECK, 44);
  p.stroke(neck.slice(0, 7), 58, FEATHER); // plumas en la base del cuello
  for (let k = 1; k < 6; k++) { const [x, y] = neck[k]; p.stroke([[x - 18, y - 6], [x - 30, y + 18]], 6, FEATHER_DK); }
  const [hx, hy] = head, dir = peck > 0.5 ? 1.15 : 0; // con el pico hacia el suelo la cabeza gira
  const hr = (q: P2) => rot(q, dir, head);
  // pico
  p.poly([hr([hx + 30, hy - 6]), hr([hx + 82, hy + 6]), hr([hx + 28, hy + 18])], BEAK, 7);
  p.stroke([hr([hx + 32, hy + 7]), hr([hx + 74, hy + 7])], 3, "#1d1817");
  p.ell(hx, hy, 46, 36, FACE, 8, 0, 360, (dir * 180) / Math.PI);
  // plumón de la coronilla
  for (let k = 0; k < 5; k++) p.stroke([hr([hx - 26 + k * 12, hy - 30]), hr([hx - 32 + k * 12, hy - 48 - (k % 2) * 8])], 5, FEATHER_DK);
  // ojo
  const look = o.look ?? 0, eye = o.eye ?? "calm", ex = hx + 8 + 4 * look, ey = hy - 8;
  const big = eye === "wide" || eye === "shock" ? 1.35 : 1;
  const rx = (12 + 6 * look) * big, ry = (15 + 4 * look) * big;
  const [cx, cy] = hr([ex, ey]);
  p.ell(cx, cy, rx, ry, "#ffffff", 5);
  if (eye === "happy") { p.ell(cx, cy, rx + 3, ry + 3, FACE, 0); p.arc(cx, cy + 4, rx * 0.8, ry * 0.6, 200, 340, 5); }
  else {
    const pr = eye === "shock" ? 5 : 8;
    p.dot(cx + (eye === "shock" ? 0 : 4 + 2 * look), cy + 1, pr);
    const lid = Math.max(o.blink ?? 0, eye === "calm" ? 0.42 : eye === "smug" ? 0.55 : 0);
    if (lid > 0) {
      p.clip([[cx - rx - 2, cy - ry - 2], [cx + rx + 2, cy - ry - 2], [cx + rx + 2, cy - ry + 2 * ry * lid], [cx - rx - 2, cy - ry + 2 * ry * lid]],
        () => p.ell(cx, cy, rx + 1, ry + 1, FACE, 0));
      p.stroke([[cx - rx, cy - ry + 2 * ry * lid], [cx + rx, cy - ry + 2 * ry * lid]], 4);
    }
    if (eye === "smug") p.stroke([[cx - rx - 2, cy - ry - 8], [cx + rx + 4, cy - ry - 2]], 5); // ceja chulesca
  }
  // casco del ejército (gag)
  if (o.helmet) {
    const [tx, ty] = hr([hx - 4, hy - 26]);
    p.ell(tx, ty + 4, 84, 12, "#4f5b31", 7, 0, 360, (dir * 180) / Math.PI);
    p.ell(tx, ty, 52, 38, "#5f6c3c", 7, 180, 360, (dir * 180) / Math.PI);
    p.stroke([[tx - 30, ty + 10], [hx - 2, hy + 28]], 4, "#3a3026");
  }
  leg(0, true);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------- ametralladora Lewis (512 x 256, de perfil mirando a la derecha; suelo abajo) ----------------
export const lewis = (p: Pen, flip = false, jam = 0) => {
  const g = p.g;
  g.save();
  if (flip) { g.translate(512, 0); g.scale(-1, 1); }
  // bípode
  p.line([[372, 132], [340, 248]], "#3a3d3c", 8);
  p.line([[378, 132], [414, 248]], "#2c2f2e", 8);
  // culata de madera
  p.poly([[20, 150], [118, 128], [150, 128], [150, 158], [60, 178], [24, 176]], "#8a5a34", 7);
  // cajón y empuñadura
  p.poly([[140, 118], [250, 118], [250, 156], [140, 156]], "#3b3f3e", 7);
  p.poly([[168, 152], [190, 152], [182, 196], [160, 196]], "#6e4a2c", 6);
  // camisa de refrigeración gruesa con aletas
  p.poly([[246, 108], [430, 112], [430, 150], [246, 160]], "#2f3332", 7);
  for (let x = 262; x < 426; x += 16) p.stroke([[x, 112], [x, 154]], 3, "#4a504e");
  // cañón y bocacha
  p.poly([[430, 122], [486, 124], [486, 138], [430, 140]], "#232625", 6);
  // cargador de plato encima
  p.ell(200, 108, 74, 14, "#4a4f4d", 6);
  p.poly([[126, 108], [274, 108], [274, 92], [126, 92]], "#3b403e", 6);
  p.ell(200, 92, 74, 14, "#5a605d", 6);
  p.ell(200, 92, 16, 5, "#2a2d2c", 3);
  if (jam > 0) { // atascado: el cerrojo saltó y sale un muelle
    p.line([[250, 120], [262, 70], [240, 56], [266, 42], [244, 28], [270, 14]], "#c9ccd2", 6);
  }
  g.restore();
};
/** fogonazo en la boca del cañón (256 x 256) */
export const flash = (p: Pen, k: number) => {
  const n = 9, pts: P2[] = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + k, r = i % 2 ? 46 : 118 - 30 * ((i * 7 + Math.round(k * 10)) % 3) / 2; pts.push([128 + r * Math.cos(a), 128 + r * Math.sin(a)]); }
  p.poly(pts, "#ffd54a", 7);
  p.ell(128, 128, 40, 40, "#fff6c8", 0);
};
/** casquillo de latón (64 x 32) */
export const casing = (p: Pen) => { p.poly([[6, 10], [46, 8], [58, 16], [46, 24], [6, 22]], "#d9a63a", 4); p.stroke([[12, 13], [42, 12]], 3, "#f4d27a"); };
/** montón de casquillos visto desde arriba (256 x 256); n = cuántos */
export const casingPile = (p: Pen, n: number) => {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, r = 10 + 105 * Math.sqrt(i / Math.max(n, 1)), x = 128 + r * Math.cos(a), y = 128 + r * Math.sin(a), t = a * 3;
    const c = Math.cos(t), s = Math.sin(t);
    const P = (u: number, v: number): P2 => [x + u * c - v * s, y + u * s + v * c];
    p.poly([P(-12, -4), P(10, -5), P(16, 0), P(10, 5), P(-12, 4)], i % 3 ? "#d9a63a" : "#c48f2c", 2.5);
  }
};
/** el informe oficial (512 x 640): papel con membrete y las cifras */
export const report = (p: Pen, show: number) => {
  const g = p.g;
  p.poly([[40, 30], [472, 18], [486, 618], [32, 628]], "#f4ecd6", 8);
  g.fillStyle = "#2a2a3a"; g.textAlign = "center";
  g.font = "900 46px SubsInter, Arial Black, Arial"; g.fillText("INFORME", 258, 110);
  g.font = "900 30px SubsInter, Arial Black, Arial"; g.fillText("OFICIAL · 1932", 258, 152);
  p.stroke([[80, 180], [436, 176]], 4, "#2a2a3a");
  for (let k = 0; k < 4; k++) p.stroke([[90, 220 + k * 30], [400 - k * 40, 218 + k * 30]], 6, "#b9b2a0");
  g.textAlign = "left";
  if (show > 0) { g.font = "900 58px SubsInter, Arial Black, Arial"; g.fillStyle = "#2a2a3a"; g.fillText("9.860 balas", 72, 420); }
  if (show > 1) { g.fillText("986 emús", 72, 500); }
  if (show > 2) { g.save(); g.translate(330, 570); g.rotate(-0.18); p.ell(0, 0, 120, 44, null, 7); g.font = "900 34px SubsInter, Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = "#b8322e"; g.fillText("10 por emú", 0, 12); g.restore(); }
  // sello
  g.save(); g.translate(420, 250); g.rotate(0.2); g.strokeStyle = "rgba(184,50,46,0.8)"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.restore();
};
/** señal amarilla de «cuidado: emús» (512 x 768): rombo con un emú negro, en su poste */
export const emuSign = (p: Pen) => {
  p.poly([[244, 440], [268, 440], [268, 768], [244, 768]], "#9aa0a6", 6);
  p.poly([[256, 24], [488, 256], [256, 488], [24, 256]], "#1d1d1d", 0);
  p.poly([[256, 44], [468, 256], [256, 468], [44, 256]], "#f6c623", 6);
  const g = p.g; g.save(); g.translate(256 - 150, 256 - 190); g.scale(0.38, 0.38);
  const q = new Pen(g); q.ol = 0;
  // silueta del emú en negro
  q.ell(250, 600, 210, 140, "#1d1d1d", 0);
  q.line(qcurve([392, 530], [420, 380], [440, 232]), "#1d1d1d", 50, false);
  q.ell(440, 232, 48, 38, "#1d1d1d", 0);
  q.poly([[470, 226], [526, 238], [470, 250]], "#1d1d1d", 0);
  q.line([[268, 690], [226, 830], [252, 965]], "#1d1d1d", 30, false);
  q.line([[236, 690], [300, 830], [330, 965]], "#1d1d1d", 30, false);
  g.restore();
};
/** polvo/puff marrón claro que sale de las ruedas o de las patas (256 x 256) */
export const dust = (p: Pen, t: number) => {
  const g = p.g, a = 0.55 * (1 - t);
  for (const [x, y, r] of [[110, 150, 70], [160, 130, 60], [140, 100, 50], [80, 120, 40]] as const) {
    const s = 0.6 + 0.6 * t; g.fillStyle = `rgba(214,184,140,${a})`; g.beginPath(); g.arc(128 + (x - 128) * s, 128 + (y - 128) * s, r * s, 0, 7); g.fill();
  }
};
export { INK };
