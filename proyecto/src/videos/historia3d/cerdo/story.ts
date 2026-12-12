// «La guerra del cerdo» (isla de San Juan, 1859): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("cerdo", 1, -8), b3 = at("granjero", 1, -8), b4 = at("pego", 1, -6), b5 = at("isla", 1, -6), b6 = at("dueno", 1, -6),
  b7 = at("cada", 1, -4), b8 = at("pero"), b9 = at("habia", 1, -4), b10 = at("almirante", 1, -8), b11 = at("quien", 1, -8),
  b12 = at("ejercitos", 1, -8), b13 = at("final", 1, -6), b14 = at("unica", 1, -6), b15 = at("sigueme"), b16 = at("compartelo", 1, -8);
export const F = { shot: at("tiro"), refuse: at("nego") };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "day" | "golden" | "candle";
/** la granja (patatal en x -6..6, z -4..4; cabaña en x = -10), los dos campamentos frente a frente en el prado
 *  (americanos en x = 30, ingleses en x = 50, z = 0), la bahía al sur (z > 30) con los barcos, el salón del káiser en x = 300 */
export const KAISER = { x: 300, z: 0 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: dos ejércitos frente a frente
  { id: 1, a: 0, b: b2 + X, light: "day", keys: [k(0, [40, 2.6, 24], [40, 1.0, 0], 50), k(b2 + X, [40, 2.4, 21], [40, 1.0, 0], 48)] },
  // 2 · ...por un cerdo
  { id: 2, a: b2, b: b3 + X, light: "day", dof: 8, keys: [k(b2, [40.2, 0.6, 3.2], [40, 0.4, 0.4], 40), k(b3 + X, [40.2, 0.55, 2.6], [40, 0.4, 0.4], 38)] },
  // 3 · el cerdo se come las patatas del granjero americano
  { id: 3, a: b3, b: b4 + X, light: "day", dof: 6, keys: [k(b3, [0.8, 1.4, 6.6], [0.6, 0.6, 0.8], 44), k(b4 + X, [0.7, 1.4, 5.9], [0.6, 0.6, 0.8], 42)] },
  // 4 · y le pegó un tiro
  { id: 4, a: b4, b: b5 + X, light: "day", keys: [k(b4, [-0.6, 1.4, 6.4], [0.6, 0.8, 0.8], 46), k(b5 + X, [-0.7, 1.4, 6.0], [0.6, 0.8, 0.8], 44)] },
  // 5 · la isla, reclamada por los dos países (vista aérea con dos banderas)
  { id: 5, a: b5, b: b6 + X, light: "day", keys: [k(b5, [80, 70, 110], [20, 0, 0], 46), k(b6 + X, [64, 60, 104], [20, 0, 0], 46, true)] },
  // 6 · el dueño del cerdo pide justicia: discusión
  { id: 6, a: b6, b: b7 + X, light: "day", dof: 6, keys: [k(b6, [-4, 1.5, 6.5], [-6, 1.2, 1.5], 44), k(b7 + X, [-4.4, 1.5, 5.8], [-6, 1.2, 1.5], 42)] },
  // 7 · soldados, cañones y barcos de guerra en la bahía
  { id: 7, a: b7, b: b8 + X, light: "day", keys: [k(b7, [20, 6, 24], [40, 4, 60], 50), k(b8 + X, [24, 6, 24], [46, 4, 60], 50, true)] },
  // 8 · «Pero hay algo más curioso»: el prado entre los dos campamentos
  { id: 8, a: b8, b: b9 + X, light: "day", keys: [k(b8, [40, 12, 32], [40, 0, 0], 46), k(b9 + X, [40, 11, 29], [40, 0, 0], 46)] },
  // 9 · cientos de soldados frente a frente
  { id: 9, a: b9, b: b10 + X, light: "day", keys: [k(b9, [37, 1.6, 9], [46, 1.4, 0], 46), k(b10 + X, [37.5, 1.6, 8.5], [46, 1.4, 0], 44)] },
  // 10 · el almirante se niega a disparar
  { id: 10, a: b10, b: b11 + X, light: "day", dof: 6, keys: [k(b10, [59.9, 5.8, 49.4], [57.5, 5.2, 45.5], 42), k(b11 + X, [59.7, 5.8, 49.0], [57.5, 5.2, 45.5], 40)] },
  // 11 · ¿y de quién fue la isla?
  { id: 11, a: b11, b: b12 + X, light: "day", keys: [k(b11, [20, 30, 60], [30, 0, 0], 48), k(b12 + X, [16, 26, 56], [30, 0, 0], 48)] },
  // 12 · la compartieron doce años, en paz
  { id: 12, a: b12, b: b13 + X, light: "golden", dof: 6, keys: [k(b12, [40, 1.5, 7.5], [40, 0.9, 1.5], 44), k(b13 + X, [40.6, 1.5, 6.8], [40, 0.9, 1.5], 42)] },
  // 13 · lo decidió el emperador de Alemania, como árbitro
  { id: 13, a: b13, b: b14 + X, light: "candle", keys: [k(b13, [KAISER.x, 1.8, 3.4], [KAISER.x, 1.5, -2], 46), k(b14 + X, [KAISER.x, 1.7, 2.6], [KAISER.x, 1.5, -2], 44, true)] },
  // 14 · la única víctima fue el cerdo
  { id: 14, a: b14, b: b15 + X, light: "golden", dof: 8, keys: [k(b14, [9.0, 1.1, 6.0], [8.6, 0.85, 2.5], 42), k(b15 + X, [9.0, 1.1, 5.5], [8.6, 0.85, 2.5], 40)] },
  // 15 · sígueme: la isla al atardecer
  { id: 15, a: b15, b: b16 + X, light: "golden", keys: [k(b15, [-40, 26, 60], [30, 2, 10], 46), k(b16 + X, [-34, 22, 56], [30, 2, 10], 46)] },
  // 16 · el que se pelea por la última patata frita
  { id: 16, a: b16, b: TOTAL, light: "golden", dof: 8, keys: [k(b16, [70, 1.5, 4.8], [70, 1.1, 0.6], 42), k(TOTAL, [70, 1.5, 4.3], [70, 1.1, 0.6], 40)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "1859", sub: "isla de San Juan" },
  { a: at("doce|12"), b: b13 - 2, label: "12 AÑOS", sub: "de ocupación compartida" },
  { a: at("emperador"), b: b14 - 2, label: "1872", sub: "arbitraje del káiser" },
];
