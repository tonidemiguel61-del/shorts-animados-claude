// Línea de tiempo del short «La ola de melaza» (60,8 s de voz, 30 fps), sincronizada con
// videos/01-ola-de-melaza/palabras.json. Cada toma tiene llaves de cámara {f, pos, look, fov, glide}: entre llaves
// sin glide la cámara se arrastra lineal (nunca se queda quieta); con glide hace un deslizamiento suave.
//
// Palabras (cuadro de inicio): En 0 · 1919 4 · ola 60 · casa 123 · arrasó 131 · Boston 171 · Junto 187 · puerto 199 ·
// tanque 232 · gigante 241 · millones 276 · alcohol 344 · El tanque 365 · goteaba 377 · vecinos 419 · jarras 443 ·
// caía 464 · La empresa 483 · arregló 509 · pintó 534 · marrón 547 · notara 582 · El 15 600 · enero 615 · frío 658 ·
// helado 666 · temperatura 690 · subió 711 · golpe 723 · Al mediodía 741 · oyó 769 · ametralladora 828 · remaches 862 ·
// saltando 874 · El tanque 892 · reventó 910 · ola 947 · marrón 956 · salió 964 · cincuenta 976 · hora 1022 · Sacó 1037 ·
// vagón 1051 · tren 1065 · vías 1079 · Por suerte 1096 · lenta 1142 · Por desgracia 1159 · tarde 1198 · fue 1220 ·
// Fíjate 1233 · miel 1288 · Templada 1300 · corre 1323 · Fría 1342 · espesa 1372 · cemento 1400 · Al caer 1420 ·
// enfrió 1454 · atrapado 1488 · moverse 1527 · Murieron 1547 · veintiuna 1564 · puerto 1612 · marrón 1631 ·
// verano 1652 · Y dicen 1670 · calor 1716 · barrio 1736 · oliendo 1754 · caramelo 1772 · décadas 1803-1824
export const FPS = 30;
export const TOTAL = 1836;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- el mundo ----------------
/** centro del tanque (x, z), radio y alto (27 m de diámetro, 15 m de alto) */
export const TANK = { x: 0, z: 24, r: 13.7, h: 15.2 };
/** la calle corre a lo largo de x; la vía elevada va por encima */
export const STREET = { z0: -7, z1: 8 };
export const EL = { z0: -9.4, z1: -5.6, y: 6.6 };
export const QUAY_Z = 44;

// ---------------- la ola ----------------
/** radio del frente (m) a los a segundos del reventón: sale a ~15 m/s (56 km/h) y se frena */
export const waveR = (a: number) => TANK.r + 95 * (1 - Math.exp(-Math.max(0, a) / 6.3));
/** alto del frente: más alta que una casa al salir, baja mientras se extiende */
export const waveH = (a: number) => 1.1 + 7.5 * Math.exp(-Math.max(0, a) / 4.2);
/** capa que queda detrás del frente */
export const floodH = (a: number) => 0.25 + 0.85 * smooth(a / 1.5);
/** altura de la melaza a distancia r del tanque, a segundos del reventón */
export const molassesAt = (r: number, a: number) => {
  if (a <= 0) return 0;
  const R = waveR(a), H = waveH(a);
  if (r > R) return H * Math.exp(-(((r - R) / 1.6) ** 2));
  const behind = R - r;
  return Math.max(floodH(a) * (1 - 0.35 * smooth((behind - 30) / 60)), H * Math.exp(-((behind / 5) ** 2)));
};

// ---------------- tomas ----------------
export type Light = "winter" | "golden" | "summer";
export type TankState = { paint: number; leak: boolean; burst: number; gone: boolean; rivets: number };
export type ShotDef = {
  id: number; a: number; b: number; light: Light;
  keys: Key[];
  /** segundos desde el reventón para el cuadro f (null: no hay ola) */
  wave?: (f: number) => number | null;
  /** capa quieta de melaza (m) para las tomas de la tarde y del puerto */
  flood?: number;
  tank: (f: number) => TankState;
  snow?: boolean; harborBrown?: number;
};
type Key = { f: number; pos: V3; look: V3; fov: number; glide?: boolean };
const T = (f: number) => f / FPS;

const calm = (paint = 1, leak = true): TankState => ({ paint, leak, burst: -1, gone: false, rivets: 0 });
const GONE: TankState = { paint: 1, leak: false, burst: 99, gone: true, rivets: 0 };
/** reventón en «reventó» (cuadro 910) */
export const F_BURST = 912;

export const SHOTS: ShotDef[] = [
  // 1 · gancho: la ola entra por la calle hacia la cámara, un vecino corre delante de ella
  { id: 1, a: 0, b: 186, light: "winter", tank: () => GONE, snow: true,
    wave: (f) => 0.6 + T(f) * 0.62,
    keys: [
      { f: 0, pos: [-52, 1.9, 1.2], look: [-30, 3.2, 2.5], fov: 44 },
      { f: 100, pos: [-54, 2.1, 1.2], look: [-30, 3.6, 2.5], fov: 42 },
      { f: 140, pos: [-60, 7.5, -2], look: [-30, 4, 4], fov: 46, glide: true },
      { f: 186, pos: [-62, 8.2, -2.4], look: [-30, 4, 4], fov: 46 },
    ] },
  // 2 · el puerto y el tanque gigante; la cámara sube por su costado
  { id: 2, a: 180, b: 365, light: "winter", tank: () => calm(0), snow: true,
    keys: [
      { f: 180, pos: [-60, 34, -30], look: [0, 4, 20], fov: 44 },
      { f: 230, pos: [-54, 30, -26], look: [0, 6, 22], fov: 42 },
      { f: 262, pos: [-22, 3, 2], look: [-4, 12, 16], fov: 50, glide: true },
      { f: 330, pos: [-20.5, 4.5, 3.5], look: [-4, 15, 16], fov: 50 },
      { f: 365, pos: [-20, 5, 4], look: [-4, 15.5, 16], fov: 50 },
    ] },
  // 3 · gotea; un vecino llena su jarra
  { id: 3, a: 365, b: 483, light: "winter", tank: () => calm(0), snow: true,
    keys: [
      { f: 365, pos: [-8.4, 1.7, 6.6], look: [-3.8, 1.4, 11.0], fov: 42 },
      { f: 420, pos: [-8.0, 1.6, 7.1], look: [-4.2, 1.3, 11.1], fov: 40 },
      { f: 438, pos: [-6.6, 1.25, 8.3], look: [-4.75, 1.05, 10.9], fov: 38, glide: true },
      { f: 483, pos: [-6.5, 1.22, 8.45], look: [-4.75, 1.05, 10.9], fov: 37 },
    ] },
  // 4 · lo pintan de marrón para que no se note
  { id: 4, a: 477, b: 600, light: "winter", snow: true,
    tank: (f) => calm(smooth((f - 520) / 50), true),
    keys: [
      { f: 477, pos: [-9.6, 1.8, 7.2], look: [-6.4, 1.7, 11.2], fov: 42 },
      { f: 540, pos: [-9.9, 1.85, 6.8], look: [-6.4, 1.8, 11.2], fov: 42 },
      { f: 566, pos: [-30, 4.5, -2.5], look: [-2, 7, 18], fov: 46, glide: true },
      { f: 600, pos: [-31, 4.6, -3.2], look: [-2, 7, 18], fov: 46 },
    ] },
  // 5 · 15 de enero: frío helado, la temperatura sube de golpe
  { id: 5, a: 594, b: 741, light: "winter", snow: true, tank: () => calm(1),
    keys: [
      { f: 594, pos: [-30, 1.7, -3.5], look: [-24, 1.6, 2], fov: 42 },
      { f: 700, pos: [-29.4, 1.7, -2.9], look: [-24, 1.6, 2], fov: 41 },
      { f: 718, pos: [-28.6, 1.65, -2.0], look: [-24, 1.6, 2], fov: 40, glide: true },
      { f: 741, pos: [-28.3, 1.65, -1.7], look: [-24, 1.6, 2], fov: 40 },
    ] },
  // 6 · mediodía: ruido de ametralladora... los remaches saltan
  { id: 6, a: 735, b: 892, light: "winter", tank: (f) => ({ ...calm(1), rivets: Math.max(0, T(f) - T(830)) }),
    keys: [
      { f: 735, pos: [-24, 1.7, -2], look: [-16, 2.4, 5], fov: 42 },
      { f: 790, pos: [-23.5, 1.7, -1.4], look: [-16, 2.4, 5], fov: 41 },
      { f: 826, pos: [-6.5, 3.2, 6.6], look: [-3.4, 3.6, 10.6], fov: 40, glide: true },
      { f: 851, pos: [-6.3, 3.3, 6.9], look: [-3.4, 3.7, 10.6], fov: 39 },
      { f: 852, pos: [-21.5, 1.7, -2.2], look: [-14, 2.0, 4.5], fov: 40 },
      { f: 892, pos: [-21, 1.7, -1.8], look: [-14, 2.0, 4.5], fov: 39 },
    ] },
  // 7 · revienta; la ola sale; la cámara retrocede delante de ella
  { id: 7, a: 886, b: 1037, light: "winter",
    tank: (f) => ({ paint: 1, leak: false, burst: T(f) - T(F_BURST), gone: false, rivets: 3 }),
    wave: (f) => (f < F_BURST ? null : T(f) - T(F_BURST)),
    keys: [
      { f: 886, pos: [-44, 21, 1.5], look: [0, 6, 22], fov: 46 },
      { f: 930, pos: [-42, 20, 2.0], look: [0, 5, 22], fov: 46 },
      { f: 960, pos: [-40, 2.4, 1.5], look: [-14, 3.2, 3.2], fov: 50, glide: true },
      { f: 1037, pos: [-74, 4.2, 1.8], look: [-46, 3.4, 3.0], fov: 50 },
    ] },
  // 8 · saca un vagón del tren elevado
  { id: 8, a: 1031, b: 1096, light: "winter", tank: () => GONE,
    wave: (f) => 2.2 + (T(f) - T(1031)) * 0.9,
    keys: [
      { f: 1031, pos: [-34, 2.4, -1.5], look: [-14, 7.0, -6.8], fov: 50 },
      { f: 1096, pos: [-36, 2.5, -1.4], look: [-14, 7.2, -6.8], fov: 50 },
    ] },
  // 9 · «Por suerte, la melaza es lenta» (paseo tranquilo) / «Por desgracia...» (la ola llega por detrás)
  { id: 9, a: 1096, b: 1233, light: "winter", tank: () => GONE,
    wave: (f) => (f < 1150 ? null : 0.9 + (T(f) - T(1150)) * 1.0),
    keys: [
      { f: 1096, pos: [-49.5, 1.75, -1.2], look: [-44.5, 1.55, 2.0], fov: 38 },
      { f: 1158, pos: [-49.2, 1.75, -0.9], look: [-44.5, 1.55, 2.0], fov: 37 },
      { f: 1159, pos: [-56, 3.4, -3.5], look: [-42, 2.2, 3.0], fov: 46 },
      { f: 1233, pos: [-57.5, 3.6, -4.0], look: [-42, 2.4, 3.0], fov: 46 },
    ] },
  // 10 · la comparación: miel templada corre, miel fría no se mueve
  { id: 10, a: 1233, b: 1420, light: "summer", tank: () => GONE,
    keys: [
      { f: 1233, pos: [63.0, 1.75, 1.4], look: [63.0, 1.3, -3.0], fov: 40 },
      { f: 1290, pos: [63.0, 1.7, 1.1], look: [63.0, 1.3, -3.0], fov: 39 },
      { f: 1300, pos: [62.2, 1.45, -0.9], look: [62.2, 1.2, -3.0], fov: 38, glide: true },
      { f: 1336, pos: [62.2, 1.45, -1.1], look: [62.2, 1.2, -3.0], fov: 37 },
      { f: 1346, pos: [63.8, 1.45, -0.9], look: [63.8, 1.2, -3.0], fov: 38, glide: true },
      { f: 1420, pos: [63.8, 1.42, -1.25], look: [63.8, 1.2, -3.0], fov: 36 },
    ] },
  // 11 · cae la tarde: la melaza se enfría y atrapa a la gente
  { id: 11, a: 1414, b: 1547, light: "golden", tank: () => GONE, flood: 0.85,
    keys: [
      { f: 1414, pos: [-30, 3.4, -5.5], look: [-20, 1.2, 2.5], fov: 42 },
      { f: 1478, pos: [-28.5, 2.9, -4.4], look: [-20, 1.1, 2.5], fov: 41 },
      { f: 1500, pos: [-23.6, 1.25, -1.2], look: [-21, 1.05, 2.2], fov: 38, glide: true },
      { f: 1547, pos: [-23.3, 1.2, -0.9], look: [-21, 1.05, 2.2], fov: 37 },
    ] },
  // 12 · 21 muertos; el puerto marrón hasta el verano (vista alta)
  { id: 12, a: 1541, b: 1670, light: "winter", tank: () => GONE, flood: 0.6, harborBrown: 1,
    keys: [
      { f: 1541, pos: [-70, 62, -40], look: [10, 0, 40], fov: 46 },
      { f: 1670, pos: [-64, 58, -34], look: [10, 0, 42], fov: 45 },
    ] },
  // 13 · remate: verano, décadas después; el barrio todavía huele a caramelo
  { id: 13, a: 1664, b: TOTAL, light: "summer", tank: () => GONE, harborBrown: 0,
    keys: [
      { f: 1664, pos: [-12, 1.7, -2.5], look: [-8.5, 1.5, 2.2], fov: 42 },
      { f: 1748, pos: [-11.6, 1.7, -2.0], look: [-8.5, 1.5, 2.2], fov: 41 },
      { f: 1770, pos: [-11.2, 1.7, -1.4], look: [-8.5, 1.6, 2.2], fov: 38, glide: true },
      { f: TOTAL, pos: [-11.1, 1.7, -1.25], look: [-8.5, 1.6, 2.2], fov: 37 },
    ] },
];
/** fundido de 6 cuadros cuando cambia el lugar (las tomas se solapan 6 cuadros) */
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

// sacudidas en los golpes: cambian de signo cada cuadro y se apagan en 7
const KICKS: [number, number][] = [[828, 0.5], [836, 0.4], [844, 0.5], [852, 0.4], [860, 0.5], [868, 0.4], [F_BURST, 1.6], [1056, 1.2], [1219, 1.0]];
export const kickAt = (f: number) => {
  let a = 0;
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

/** una o dos capas: la toma siguiente aparece sobre la anterior durante XFADE cuadros */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (let i = SHOTS.length - 1; i > 0; i--) {
    const s = SHOTS[i], prev = SHOTS[i - 1];
    if (f < s.a) continue;
    const cut = prev.b - s.a; // solape con la anterior
    if (cut <= 0 || f >= prev.b) return [{ id: s.id, alpha: 1 }];
    return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: (f - s.a + 1) / (cut + 1) }];
  }
  return [{ id: 1, alpha: 1 }];
};

/** desenfoque: cInf = px de desenfoque al infinito (a 1080p); foco = punto (si no, el punto que mira la cámara) */
export const dofAt = (id: number, f: number): { cInf: number; focus?: V3 } => {
  switch (id) {
    case 1: return { cInf: lerp(10, 0, smooth((f - 120) / 30)) };
    case 3: return { cInf: 14 };
    case 4: return { cInf: lerp(10, 0, smooth((f - 540) / 30)) };
    case 5: return { cInf: 10 };
    case 6: return { cInf: f >= 826 && f < 852 ? 12 : 9 };
    case 9: return { cInf: f < 1159 ? 12 : 4 };
    case 10: return { cInf: 14 };
    case 11: return { cInf: f < 1490 ? 4 : 12 };
    case 13: return { cInf: f < 1760 ? 10 : 13 };
    default: return { cInf: 0 };
  }
};

/** cifras discretas arriba del cuadro */
export const MARKS = [
  { a: 8, b: 120, label: "1919", sub: "Boston" },
  { a: 652, b: 706, label: "−17 °C", sub: "14 de enero" },
  { a: 711, b: 740, label: "4 °C", sub: "15 de enero" },
  { a: 976, b: 1034, label: "56 km/h", sub: "" },
  { a: 1566, b: 1664, label: "21", sub: "muertos" },
];
