// «El hombre que vendió la Torre Eiffel» (París, 1925): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("dos", 1, -6), b3 = at("llamaba", 1, -8), b4 = at("reunio", 1, -6), b5 = at("dijo", 1, -6), b6 = at("uno", 1, -6),
  b7 = at("pero"), b8 = at("comprador", 1, -6), b9 = at("daba", 1, -6), b10 = at("hizo", 2, -8), b11 = at("volvio", 1, -6),
  b12 = at("segundo", 1, -6), b13 = at("pero", 2, -4), b14 = at("sigueme"), b15 = at("compartelo", 1, -8);
export const F = { pay: at("pago"), run: b13 };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "day" | "golden" | "candle";
/** el Campo de Marte con la torre (pies en x ±30, z ±30 alrededor de (0, -300)), la avenida con la gente (z 0..10),
 *  el salón del hotel (HOTEL, x = 300), la casa del comprador (x = 500) y la comisaría (x = 700) */
export const HOTEL = { x: 300, z: 0 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: un estafador vendió la Torre Eiffel
  { id: 1, a: 0, b: b2 + X, light: "day", keys: [k(0, [3, 1.3, 9.5], [0, 30, -300], 56), k(b2 + X, [3, 1.3, 8], [0, 34, -300], 56, true)] },
  // 2 · ...dos veces
  { id: 2, a: b2, b: b3 + X, light: "day", dof: 6, keys: [k(b2, [0.4, 1.6, 7.6], [0, 1.5, 4.4], 40), k(b3 + X, [0.4, 1.6, 7.2], [0, 1.5, 4.4], 38)] },
  // 3 · Victor Lustig, haciéndose pasar por un alto cargo del Gobierno
  { id: 3, a: b3, b: b4 + X, light: "day", dof: 6, keys: [k(b3, [1.6, 1.5, 8.0], [0, 1.4, 4.4], 42), k(b4 + X, [1.2, 1.5, 7.4], [0, 1.4, 4.4], 40)] },
  // 4 · reunió en secreto a varios chatarreros (el hotel)
  { id: 4, a: b4, b: b5 + X, light: "candle", keys: [k(b4, [HOTEL.x + 2.4, 2.2, 4.2], [HOTEL.x, 1.0, -1.2], 48), k(b5 + X, [HOTEL.x + 2.0, 2.0, 3.6], [HOTEL.x, 1.0, -1.2], 46, true)] },
  // 5 · les dijo que la torre se iba a vender como chatarra
  { id: 5, a: b5, b: b6 + X, light: "candle", dof: 6, keys: [k(b5, [HOTEL.x - 0.6, 1.6, 2.8], [HOTEL.x - 1.4, 1.5, -1.6], 42), k(b6 + X, [HOTEL.x - 0.7, 1.6, 2.3], [HOTEL.x - 1.4, 1.5, -1.6], 40)] },
  // 6 · uno picó y le pagó
  { id: 6, a: b6, b: b7 + X, light: "candle", dof: 6, keys: [k(b6, [HOTEL.x, 1.6, 3.0], [HOTEL.x, 1.3, -1.2], 44), k(b7 + X, [HOTEL.x, 1.6, 2.6], [HOTEL.x, 1.3, -1.2], 42)] },
  // 7 · «Pero hay algo más curioso»: la torre desde abajo
  { id: 7, a: b7, b: b8 + X, light: "day", keys: [k(b7, [54, 1.6, -222], [0, 64, -300], 58), k(b8 + X, [50, 1.6, -226], [0, 78, -300], 58, true)] },
  // 8 · el comprador no lo denunció
  { id: 8, a: b8, b: b9 + X, light: "candle", dof: 6, keys: [k(b8, [500.3, 1.5, 3.6], [500.25, 1.1, -0.4], 42), k(b9 + X, [500.3, 1.5, 3.2], [500.25, 1.1, -0.4], 40)] },
  // 9 · le daba demasiada vergüenza
  { id: 9, a: b9, b: b10 + X, light: "candle", dof: 8, keys: [k(b9, [500.1, 1.15, 2.2], [500, 1.0, -0.4], 38), k(b10 + X, [500.1, 1.15, 1.9], [500, 1.0, -0.4], 36)] },
  // 10 · ¿y qué hizo Lustig?
  { id: 10, a: b10, b: b11 + X, light: "day", dof: 6, keys: [k(b10, [-1.2, 1.5, 7.6], [0, 1.5, 4.4], 42), k(b11 + X, [-1.0, 1.5, 7.2], [0, 1.5, 4.4], 40)] },
  // 11 · volvió a París e intentó venderla otra vez
  { id: 11, a: b11, b: b12 + X, light: "day", keys: [k(b11, [4, 1.6, 9.5], [0, 14, -300], 50), k(b12 + X, [3.5, 1.6, 8.8], [0, 18, -300], 50)] },
  // 12 · el segundo comprador sí fue a la policía
  { id: 12, a: b12, b: b13 + X, light: "candle", dof: 6, keys: [k(b12, [702.4, 1.7, 4.2], [700, 1.4, -1], 46), k(b13 + X, [702.2, 1.7, 3.7], [700, 1.4, -1], 44)] },
  // 13 · pero Lustig escapó
  { id: 13, a: b13, b: b14 + X, light: "day", keys: [k(b13, [-6, 1.4, 6], [10, 1.3, 4], 46), k(b14 + X, [-4, 1.4, 6], [14, 1.3, 4], 46)] },
  // 14 · sígueme: la torre al atardecer
  { id: 14, a: b14, b: b15 + X, light: "golden", keys: [k(b14, [30, 14, 3], [0, 50, -300], 50), k(b15 + X, [26, 12, 3], [0, 50, -300], 50)] },
  // 15 · el que se cree todo lo que le dicen
  { id: 15, a: b15, b: TOTAL, light: "golden", dof: 8, keys: [k(b15, [0.3, 1.5, 8.6], [0, 1.6, 4.6], 42), k(TOTAL, [0.3, 1.5, 8.1], [0, 1.6, 4.6], 40)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "PARÍS", sub: "1925" },
  { a: at("dos"), b: b3 - 2, label: "× 2" },
  { a: at("victor|lustig"), b: b4 - 2, label: "VICTOR LUSTIG", sub: "estafador" },
];
