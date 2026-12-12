// «La lluvia de carne» (Kentucky, 1876): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("mujer", 1, -6), b3 = at("cuando", 1, -4), b4 = at("cubrieron", 1, -6), b5 = at("algunos", 1, -6), b6 = at("cielo", 2, -10),
  b7 = at("pero"), b8 = at("dos", 1, -6), b9 = at("dijeron", 1, -6), b10 = at("donde", 1, -8), b11 = at("explicacion", 1, -8),
  b12 = at("esos", 1, -6), b13 = at("sigueme"), b14 = at("compartelo", 1, -8);
export const F = { rain: b3 + 10, taste: at("probaron"), buitres: at("buitres") };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "clear" | "golden" | "candle";
/** la granja: casa de madera con porche en z = -8 (mirando a +z), el caldero del jabón en (2, -2), los campos alrededor,
 *  la valla del camino en z = 6; la cocina con la nevera de hielo en x = 300 */
export const KITCHEN = { x: 300, z: 0 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: llueve carne sobre los campos de Kentucky
  { id: 1, a: 0, b: b2 + X, light: "clear", keys: [k(0, [14, 2.2, 14], [0, 2.4, -6], 50), k(b2 + X, [12, 2.0, 12], [0, 2.2, -6], 48)] },
  // 2 · una mujer en su granja, haciendo jabón
  { id: 2, a: b2, b: b3 + X, light: "clear", dof: 6, keys: [k(b2, [4.6, 1.4, 2.2], [2, 1.0, -2], 44), k(b3 + X, [4.2, 1.4, 1.6], [2, 1.0, -2], 42)] },
  // 3 · empiezan a caer trozos de carne cruda, como copos de nieve
  { id: 3, a: b3, b: b4 + X, light: "clear", keys: [k(b3, [4.4, 1.2, 2.6], [2, 2.2, -2], 48), k(b4 + X, [4.6, 1.0, 2.8], [2, 2.6, -2], 50, true)] },
  // 4 · cubrieron el campo
  { id: 4, a: b4, b: b5 + X, light: "clear", keys: [k(b4, [18, 14, 22], [0, 0, 0], 46), k(b5 + X, [14, 12, 20], [0, 0, 0], 46, true)] },
  // 5 · trozos del tamaño de una mano (en el poste de la valla)
  { id: 5, a: b5, b: b6 + X, light: "clear", dof: 8, keys: [k(b5, [7.5, 1.35, 9.6], [7.4, 1.15, 6.8], 40), k(b6 + X, [7.5, 1.35, 9.2], [7.4, 1.15, 6.8], 38)] },
  // 6 · y el cielo completamente despejado
  { id: 6, a: b6, b: b7 + X, light: "clear", keys: [k(b6, [3, 1.2, 4], [0, 14, -8], 56), k(b7 + X, [3, 1.2, 4], [-2, 16, -8], 56)] },
  // 7 · «Pero hay algo más curioso»: la casa y el campo sembrado de carne
  { id: 7, a: b7, b: b8 + X, light: "clear", keys: [k(b7, [-8, 1.6, 10], [0, 1.6, -6], 46), k(b8 + X, [-7, 1.6, 9], [0, 1.6, -6], 46)] },
  // 8 · dos vecinos la probaron
  { id: 8, a: b8, b: b9 + X, light: "clear", dof: 6, keys: [k(b8, [-1.8, 1.6, 11.2], [-2.4, 1.3, 6.7], 44), k(b9 + X, [-2.0, 1.6, 10.7], [-2.4, 1.3, 6.7], 42)] },
  // 9 · sabía a cordero... o a venado
  { id: 9, a: b9, b: b10 + X, light: "clear", keys: [k(b9, [-2.4, 1.9, 11.8], [-2.4, 1.8, 6.6], 46), k(b10 + X, [-2.4, 1.9, 11.4], [-2.4, 1.8, 6.6], 46)] },
  // 10 · ¿y de dónde salió?
  { id: 10, a: b10, b: b11 + X, light: "clear", keys: [k(b10, [-0.3, 0.8, 12.0], [-0.3, 2.6, 4], 48), k(b11 + X, [-0.3, 0.8, 11.6], [-0.3, 3.0, 4], 48)] },
  // 11 · una bandada de buitres que vomitó a la vez al echar a volar
  { id: 11, a: b11, b: b12 + X, light: "clear", keys: [k(b11, [0, 1.4, 12], [0, 12, -4], 54), k(b12 + X, [0, 1.6, 10], [0, 14, -6], 54, true)] },
  // 12 · esos dos vecinos se comieron un vómito de buitre
  { id: 12, a: b12, b: b13 + X, light: "clear", dof: 6, keys: [k(b12, [-2.4, 1.6, 11.4], [-2.4, 1.4, 6.6], 44), k(b13 + X, [-2.4, 1.6, 10.9], [-2.4, 1.4, 6.6], 42)] },
  // 13 · sígueme: la granja al atardecer
  { id: 13, a: b13, b: b14 + X, light: "golden", keys: [k(b13, [26, 10, 26], [0, 2, -4], 46), k(b14 + X, [22, 9, 24], [0, 2, -4], 46)] },
  // 14 · el que se come cualquier cosa que encuentra en la nevera
  { id: 14, a: b14, b: TOTAL, light: "candle", dof: 8, keys: [k(b14, [KITCHEN.x + 1.2, 1.5, 3.4], [KITCHEN.x - 0.4, 1.2, -1.6], 42), k(TOTAL, [KITCHEN.x + 1.1, 1.5, 3.0], [KITCHEN.x - 0.4, 1.2, -1.6], 40)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "KENTUCKY", sub: "3 de marzo de 1876" },
  { a: at("buitres"), b: b12 - 2, label: "¿BUITRES?", sub: "la explicación más aceptada" },
];
