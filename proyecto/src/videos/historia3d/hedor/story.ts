// «El Gran Hedor» (Londres, 1858): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("parlamento", 1, -8), b3 = at("era", 1, -6), b4 = at("llego", 1, -6), b5 = at("olor", 1, -8), b6 = at("pero"),
  b7 = at("diputados", 1, -6), b8 = at("como", 1, -4), b9 = at("hicieron", 1, -8), b10 = at("construir", 1, -6),
  b11 = at("londres", 2, -6), b12 = at("sigueme"), b13 = at("compartelo", 1, -8);
export const F = { vote: at("aprobaron") };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "warm" | "golden" | "candle" | "day";
/** la Cámara de los Comunes por dentro (x 394..406, z -6..6) y el colector (x = 800, a lo largo de z) */
export const HALL = { x: 400, z: 0 };
export const SEWER = { x: 800 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: el Támesis apesta, el Parlamento al otro lado
  { id: 1, a: 0, b: b2 + X, light: "warm", keys: [k(0, [4, 1.9, 5], [22, 6, -34], 50), k(b2 + X, [6, 1.9, 2.5], [22, 7, -34], 48)] },
  // 2 · los diputados huyen de la terraza tapándose la nariz
  { id: 2, a: b2, b: b3 + X, light: "warm", dof: 6, keys: [k(b2, [23.5, 1.5, -30.4], [32, 1.2, -32.4], 46), k(b3 + X, [24.5, 1.5, -30.5], [33, 1.2, -32.4], 44)] },
  // 3 · la ciudad tira sus aguas sucias al río
  { id: 3, a: b3, b: b4 + X, light: "warm", keys: [k(b3, [17, 0.4, -11], [10, -0.3, -2], 46), k(b4 + X, [15.5, 0.5, -9.5], [10, -0.3, -2], 44)] },
  // 4 · un verano de calor brutal: el sol cuece el río
  { id: 4, a: b4, b: b5 + X, light: "warm", keys: [k(b4, [-2, 1.4, 3], [-12, 12, -40], 52), k(b5 + X, [-2, 1.4, 1.5], [-12, 15, -40], 50, true)] },
  // 5 · el olor llena la ciudad: «el Gran Hedor»
  { id: 5, a: b5, b: b6 + X, light: "warm", keys: [k(b5, [70, 42, 46], [0, 0, -16], 46), k(b6 + X, [52, 36, 52], [0, 0, -16], 46, true)] },
  // 6 · «Pero hay algo más curioso»: la torre del reloj
  { id: 6, a: b6, b: b7 + X, light: "warm", keys: [k(b6, [52, 2.2, -12], [45, 26, -38], 50), k(b7 + X, [51, 2.2, -14], [45, 30, -38], 48, true)] },
  // 7 · empapan las cortinas en cal
  { id: 7, a: b7, b: b8 + X, light: "candle", dof: 6, keys: [k(b7, [HALL.x + 3.6, 1.6, 4.4], [HALL.x + 0.6, 1.8, -5.6], 44), k(b8 + X, [HALL.x + 3.2, 1.6, 3.6], [HALL.x + 0.6, 1.8, -5.6], 42)] },
  // 8 · como el olor les llegaba a ellos... ley en 18 días
  { id: 8, a: b8, b: b9 + X, light: "candle", keys: [k(b8, [HALL.x, 2.6, 5.6], [HALL.x, 1.1, -1], 50), k(b9 + X, [HALL.x, 2.2, 4.4], [HALL.x, 1.1, -1], 48, true)] },
  // 9 · ¿y qué hicieron con el río? (un barquero con pinza en la nariz)
  { id: 9, a: b9, b: b10 + X, light: "warm", dof: 6, keys: [k(b9, [-4, 0.4, -10], [-10, 0, -17], 44), k(b10 + X, [-4.4, 0.45, -10.6], [-10, 0, -17], 42)] },
  // 10 · más de 1.800 km de alcantarillas: obreros en el colector
  { id: 10, a: b10, b: b11 + X, light: "candle", keys: [k(b10, [SEWER.x, 2.2, 22], [SEWER.x, 1.8, 0], 52), k(b11 + X, [SEWER.x, 2.0, 15], [SEWER.x, 1.8, 0], 52, true)] },
  // 11 · y Londres las sigue usando hoy (el colector, con el agua corriendo)
  { id: 11, a: b11, b: b12 + X, light: "candle", keys: [k(b11, [SEWER.x + 1.2, 1.1, -10], [SEWER.x - 0.8, 1.4, -28], 50), k(b12 + X, [SEWER.x + 1.0, 1.1, -14], [SEWER.x - 0.8, 1.4, -32], 50)] },
  // 12 · sígueme: el Támesis y el Parlamento al atardecer
  { id: 12, a: b12, b: b13 + X, light: "golden", keys: [k(b12, [-60, 28, 40], [20, 6, -30], 46), k(b13 + X, [-52, 24, 36], [20, 6, -30], 46)] },
  // 13 · el que deja el baño oliendo a guerra
  { id: 13, a: b13, b: TOTAL, light: "warm", dof: 8, keys: [k(b13, [-20, 1.6, 13], [-20, 1.3, 6.5], 44), k(TOTAL, [-20, 1.6, 12.2], [-20, 1.3, 6.5], 42)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "LONDRES", sub: "1858" },
  { a: at("gran"), b: b6 - 2, label: "EL GRAN HEDOR", sub: "The Great Stink" },
  { a: at("dieciocho|18"), b: b9 - 2, label: "18 DÍAS", sub: "para aprobar la ley" },
  { a: at("mil", 2), b: b11 - 2, label: "+1.800 km", sub: "de alcantarillas" },
];
