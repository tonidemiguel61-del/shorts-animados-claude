// Línea de tiempo de «La guerra del emú» (59,4 s de voz, 30 fps), sincronizada con
// videos/02-guerra-del-emu/palabras.json. Mismas reglas que la melaza: llaves de cámara {f, pos, look, fov, glide};
// las tomas que se solapan se funden; dos llaves seguidas a 1 cuadro de distancia son un corte seco.
//
// Palabras (cuadro): En 0 · 1932 6 · pájaros 148 · perdió 177 · Después 199 · Mundial 238 · soldados 266 · tierras 301 ·
// trigo 343 · Pero 361 · 1932 375 · llegaron 420 · visitantes 446 · veinte 476 · emús 500 · hambrientos 525 · comían 569 ·
// pisoteaban 587 · cosechas 615 · granjeros 642 · ayuda 671 · ejército 703 · mandó 723 · tres 740 · dos 767 ·
// ametralladoras 772 · diez mil 811 · balas 821 · Parecía 839 · fácil 858 · Pero 876 · quietos 926 · separaban 950 ·
// grupitos 971 · corrían 996 · cincuenta 1015 · hora 1054 · primera 1079 · emboscada 1090 · ametralladora 1117 ·
// atascó 1146 · semana 1181 · gastaron 1194 · miles 1206 · balas 1219 · apenas 1239 · pocos 1277 · Volvieron 1294 ·
// según 1345 · informe 1363 · oficial 1390 · diez 1426 · balas 1430 · emú 1456 · mayor 1487 · dijo 1496 · pájaros 1519 ·
// aguantaban 1542 · balas 1569 · tanque 1601 · Al final 1621 · retiró 1674 · Los emús 1697 · siguieron 1718 · allí 1732 ·
// siguen hoy 1757-1770
export const FPS = 30;
export const TOTAL = 1800;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };

// ---------------- el mundo ----------------
/** campo de trigo, carretera de tierra al sur (z 44..50) con valla en z = 42, granja al otro lado de la carretera */
export const FIELD = { x0: -80, x1: 80, z0: -40, z1: 40 };
export const ROAD = { z0: 44, z1: 50 };
export const FENCE_Z = 42;
/** puesto de la ametralladora: el tirador en GUN, el arma delante (apunta a -z, hacia el campo) */
export const GUN = { x: 10, z: 41 };
/** la camioneta: x del centro según el cuadro (llega a la granja, y se va al final) */
export const truckX = (f: number) => {
  if (f < 1600) return -34 - 86 * (1 - smooth((f - 640) / 150));
  return -34 + 70 * smooth((f - 1625) / 120) ** 1.2;
};

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; keys: Key[] };
type Key = { f: number; pos: V3; look: V3; fov: number; glide?: boolean };

export const SHOTS: ShotDef[] = [
  // 1 · gancho: el tirador dispara al campo... y un emú está tan tranquilo a su lado
  { id: 1, a: 0, b: 199, light: "day", keys: [
    { f: 0, pos: [17.4, 1.3, 40.3], look: [10.5, 0.85, 40.4], fov: 36 },
    { f: 199, pos: [16.6, 1.25, 40.3], look: [10.5, 0.85, 40.4], fov: 35 },
  ] },
  // 2 · los veteranos reciben tierras: el granjero en su trigo; la cámara sube y enseña el campo y la granja
  { id: 2, a: 193, b: 361, light: "day", keys: [
    { f: 193, pos: [-30, 1.55, 34.0], look: [-30, 1.3, 38.0], fov: 40 },
    { f: 280, pos: [-30, 1.6, 34.5], look: [-30, 1.3, 38.0], fov: 40 },
    { f: 361, pos: [-30, 17, 18], look: [-30, 1, 46], fov: 46, glide: true },
  ] },
  // 3 · llegan los emús: una manada baja corriendo hacia el trigo; la cámara sube para ver cuántos son
  { id: 3, a: 355, b: 560, light: "day", keys: [
    { f: 355, pos: [108, 2.4, 26], look: [140, 2.2, 2], fov: 42 },
    { f: 470, pos: [107, 2.8, 27], look: [138, 2.2, 2], fov: 42 },
    { f: 540, pos: [104, 11, 36], look: [130, 0, -2], fov: 46, glide: true },
    { f: 560, pos: [103.5, 11.3, 36.4], look: [129, 0, -2], fov: 46 },
  ] },
  // 4 · se comen y pisotean el trigo; el granjero se desespera
  { id: 4, a: 554, b: 640, light: "day", keys: [
    { f: 554, pos: [67.4, 1.25, 4.6], look: [71.2, 0.8, -0.6], fov: 40 },
    { f: 640, pos: [67.9, 1.2, 4.0], look: [71.2, 0.8, -0.6], fov: 38 },
  ] },
  // 5 · los granjeros piden ayuda; llega la camioneta del ejército con 3 soldados, 2 ametralladoras y 10.000 balas
  { id: 5, a: 634, b: 839, light: "day", keys: [
    { f: 634, pos: [-16.5, 1.7, 57.5], look: [-24, 1.4, 50.5], fov: 42 },
    { f: 735, pos: [-17.2, 1.8, 57.8], look: [-25, 1.4, 50.0], fov: 42 },
    { f: 775, pos: [-30.6, 2.9, 54.2], look: [-35.6, 1.7, 47.2], fov: 44, glide: true },
    { f: 839, pos: [-31.0, 2.85, 54.0], look: [-35.6, 1.7, 47.2], fov: 43 },
  ] },
  // 6 · «Parecía fácil»: el mayor, muy seguro
  { id: 6, a: 833, b: 876, light: "day", keys: [
    { f: 833, pos: [-36.3, 1.62, 52.7], look: [-36.5, 1.52, 50.3], fov: 36 },
    { f: 876, pos: [-36.3, 1.6, 52.4], look: [-36.5, 1.52, 50.3], fov: 35 },
  ] },
  // 7 · los emús se dispersan en grupitos; luego la cámara corre al lado de uno a 50 km/h
  { id: 7, a: 870, b: 1072, light: "day", keys: [
    { f: 870, pos: [6, 3.4, 31], look: [20, 0.6, 8], fov: 42 },
    { f: 995, pos: [7, 4.2, 32], look: [20, 0.6, 8], fov: 44 },
    { f: 996, pos: [70.3, 1.15, 51.6], look: [69.6, 0.95, 47], fov: 42 },
    { f: 1072, pos: [70.3 - 13.9 * (76 / 30), 1.15, 51.6], look: [69.6 - 13.9 * (76 / 30), 0.95, 47], fov: 42 },
  ] },
  // 8 · la emboscada: dispara... y la ametralladora se atasca
  { id: 8, a: 1066, b: 1168, light: "day", keys: [
    { f: 1066, pos: [6.2, 1.25, 41.8], look: [10.4, 0.7, 40.4], fov: 40 },
    { f: 1168, pos: [6.9, 1.2, 41.75], look: [10.4, 0.7, 40.4], fov: 38 },
  ] },
  // 9 · miles de balas (casquillos que caen y se amontonan) y los emús pasan de largo
  { id: 9, a: 1162, b: 1294, light: "day", keys: [
    { f: 1162, pos: [12.6, 0.6, 41.85], look: [10.2, 0.3, 40.7], fov: 44 },
    { f: 1294, pos: [12.3, 0.65, 41.85], look: [10.2, 0.32, 40.7], fov: 42 },
  ] },
  // 10 · «Volvieron a intentarlo»: los tres vuelven al campo
  { id: 10, a: 1288, b: 1345, light: "day", keys: [
    { f: 1288, pos: [-2, 1.5, 37.5], look: [-2, 1.2, 30], fov: 42 },
    { f: 1345, pos: [-2, 1.55, 37.0], look: [-2, 1.2, 30], fov: 41 },
  ] },
  // 11 · el informe oficial: 9.860 balas, 986 emús: diez balas por emú
  { id: 11, a: 1339, b: 1473, light: "day", keys: [
    { f: 1339, pos: [-33, 2.25, 51.35], look: [-33, 0.84, 51.08], fov: 38 },
    { f: 1473, pos: [-33, 1.95, 51.25], look: [-33, 0.84, 51.08], fov: 36 },
  ] },
  // 12 · el mayor lo cuenta
  { id: 12, a: 1467, b: 1540, light: "day", keys: [
    { f: 1467, pos: [-35.6, 1.62, 52.6], look: [-36.5, 1.55, 50.3], fov: 37 },
    { f: 1540, pos: [-35.7, 1.6, 52.3], look: [-36.5, 1.55, 50.3], fov: 36 },
  ] },
  // 13 · «como un tanque»: un emú con casco pasea mientras las balas rebotan
  { id: 13, a: 1534, b: 1621, light: "day", keys: [
    { f: 1534, pos: [4.2, 1.5, 39.6], look: [4.2, 1.25, 36], fov: 40 },
    { f: 1621, pos: [1.6, 1.5, 39.6], look: [1.6, 1.25, 36], fov: 38 },
  ] },
  // 14 · el ejército se retira: la camioneta se aleja por la carretera al atardecer
  { id: 14, a: 1615, b: 1697, light: "golden", keys: [
    { f: 1615, pos: [-50, 2.2, 48.6], look: [-20, 1.5, 47], fov: 42 },
    { f: 1697, pos: [-49, 2.1, 48.5], look: [-20, 1.5, 47], fov: 40 },
  ] },
  // 15 · los emús lo ven marcharse
  { id: 15, a: 1691, b: 1752, light: "golden", keys: [
    { f: 1691, pos: [-45.4, 1.25, 43.3], look: [-20, 1.8, 46.0], fov: 42 },
    { f: 1752, pos: [-45.0, 1.25, 43.3], look: [-20, 1.8, 46.0], fov: 40 },
  ] },
  // 16 · «y siguen hoy»: la señal amarilla de la carretera y un emú que cruza
  { id: 16, a: 1746, b: TOTAL, light: "day", keys: [
    { f: 1746, pos: [17.4, 1.5, 56.6], look: [19.8, 1.5, 51.2], fov: 40 },
    { f: TOTAL, pos: [17.6, 1.5, 56.2], look: [19.8, 1.5, 51.2], fov: 38 },
  ] },
];
export const XFADE = 6;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const camRaw = (id: number, f: number): Cam => {
  const k = SHOTS[id - 1].keys;
  if (f <= k[0].f) return { pos: k[0].pos, look: k[0].look, fov: k[0].fov, roll: 0 };
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) {
    const u = (f - k[i - 1].f) / (k[i].f - k[i - 1].f), t = k[i].glide ? smoother(u) : u;
    return { pos: lerp3(k[i - 1].pos, k[i].pos, t), look: lerp3(k[i - 1].look, k[i].look, t), fov: lerp(k[i - 1].fov, k[i].fov, t), roll: 0 };
  }
  const l = k[k.length - 1];
  return { pos: l.pos, look: l.look, fov: l.fov, roll: 0 };
};

/** ráfagas de la ametralladora: [desde, hasta] (cuadros) */
export const BURSTS: [number, number][] = [[52, 96], [118, 160], [1094, 1142]];
export const firing = (f: number) => BURSTS.some(([a, b]) => f >= a && f < b);
export const F_JAM = 1146;
const KICKS: [number, number][] = [[F_JAM, 1.0], [1601, 0.5]];
export const kickAt = (f: number) => {
  let a = firing(f) && f >= 1000 ? 0.18 * (f % 2 ? -1 : 1) : 0;
  for (const [f0, g] of KICKS) { const n = Math.floor(f - f0); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = camRaw(id, f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: a * 0.004 };
};

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (let i = SHOTS.length - 1; i > 0; i--) {
    const s = SHOTS[i], prev = SHOTS[i - 1];
    if (f < s.a) continue;
    const cut = prev.b - s.a;
    if (cut <= 0 || f >= prev.b) return [{ id: s.id, alpha: 1 }];
    return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: (f - s.a + 1) / (cut + 1) }];
  }
  return [{ id: 1, alpha: 1 }];
};

export const dofAt = (id: number, f: number): { cInf: number; focus?: V3 } => {
  switch (id) {
    case 1: return { cInf: 10 };
    case 2: return { cInf: lerp(12, 0, smooth((f - 280) / 40)) };
    case 4: return { cInf: 12 };
    case 6: case 12: return { cInf: 14 };
    case 7: return { cInf: f < 996 ? 0 : 10 };
    case 8: return { cInf: 8 };
    case 9: return { cInf: 12 };
    case 11: return { cInf: 6 };
    case 13: return { cInf: 10 };
    case 15: return { cInf: 6 };
    case 16: return { cInf: 10 };
    default: return { cInf: 0 };
  }
};

export const MARKS = [
  { a: 8, b: 120, label: "1932", sub: "Australia" },
  { a: 478, b: 552, label: "20.000", sub: "emús" },
  { a: 741, b: 766, label: "3", sub: "soldados" },
  { a: 768, b: 808, label: "2", sub: "ametralladoras" },
  { a: 812, b: 862, label: "10.000", sub: "balas" },
  { a: 1016, b: 1066, label: "50 km/h", sub: "" },
];
