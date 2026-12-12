// «El hombre que sobrevivió a dos bombas atómicas» (Tsutomu Yamaguchi, 1945): tomas ancladas a las palabras de la voz.
// Tono respetuoso: las explosiones solo se ven de lejos (destello y nube), sin daños ni heridos a la vista.
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("tres", 1, -6), b3 = at("llamaba", 1, -8), b4 = at("bomba", 2, -6), b5 = at("con", 1, -4), b6 = at("cogio", 1, -6),
  b7 = at("pero"), b8 = at("nueve", 1, -6), b9 = at("contando", 1, -10), b10 = at("cuando", 1, -4), b11 = at("fue", 2, -8),
  b12 = at("vivio", 1, -6), b13 = at("dedico", 1, -8), b14 = at("sigueme"), b15 = at("compartelo", 1, -8);
export const F = { flash1: 20, flash2: b2 + 22, flash3: at("destello", 1, -4), arrive: b8 };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "warm" | "golden" | "day";
/** Hiroshima: calle de casas de madera a lo largo de x (z -5..5); el tren por el campo (x = 200); Nagasaki: la bahía
 *  y las colinas (x = 500) y la oficina (OFFICE, x = 400); el jardín de los años de paz (x = 600) */
export const OFFICE = { x: 400, z: 0 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: un hombre en una calle de Hiroshima; destello y nube a lo lejos
  { id: 1, a: 0, b: b2 + X, light: "warm", keys: [k(0, [3, 1.5, 3.6], [-40, 6, -4], 48), k(b2 + X, [3.4, 1.5, 3.2], [-40, 8, -4], 48)] },
  // 2 · y tres días después, la de Nagasaki (la bahía, a lo lejos)
  { id: 2, a: b2, b: b3 + X, light: "warm", keys: [k(b2, [500, 12, 40], [470, 10, -80], 46), k(b3 + X, [500, 12, 36], [470, 12, -80], 46)] },
  // 3 · se llamaba Tsutomu Yamaguchi, en Hiroshima por un viaje de trabajo
  { id: 3, a: b3, b: b4 + X, light: "warm", dof: 6, keys: [k(b3, [4, 1.5, 4.4], [1, 1.3, 0], 42), k(b4 + X, [2.6, 1.5, 4.4], [-0.4, 1.3, 0], 42)] },
  // 4 · la bomba le cayó a unos tres kilómetros
  { id: 4, a: b4, b: b5 + X, light: "warm", keys: [k(b4, [1, 1.7, 3.4], [-40, 8, -4], 46), k(b5 + X, [1, 1.7, 3.0], [-40, 10, -4], 44, true)] },
  // 5 · con quemaduras y medio sordo
  { id: 5, a: b5, b: b6 + X, light: "warm", dof: 6, keys: [k(b5, [-3.2, 1.0, 1.4], [-4.6, 0.8, -3.6], 42), k(b6 + X, [-3.4, 1.0, 0.8], [-4.6, 0.8, -3.6], 40)] },
  // 6 · cogió un tren de vuelta a su casa... en Nagasaki
  { id: 6, a: b6, b: b7 + X, light: "warm", keys: [k(b6, [200, 2.4, 16], [196, 2, 0], 48), k(b7 + X, [204, 2.4, 15], [204, 2, 0], 48)] },
  // 7 · «Pero hay algo más curioso»: Nagasaki por la mañana
  { id: 7, a: b7, b: b8 + X, light: "warm", keys: [k(b7, [496, 3, 16], [480, 6, -40], 46), k(b8 + X, [497, 3, 14], [480, 6, -40], 46)] },
  // 8 · el nueve de agosto fue a la oficina vendado
  { id: 8, a: b8, b: b9 + X, light: "warm", dof: 6, keys: [k(b8, [OFFICE.x + 2.6, 1.6, 3.2], [OFFICE.x, 1.3, -1.4], 44), k(b9 + X, [OFFICE.x + 2.3, 1.6, 2.7], [OFFICE.x, 1.3, -1.4], 42)] },
  // 9 · le estaba contando a su jefe lo de Hiroshima
  { id: 9, a: b9, b: b10 + X, light: "warm", dof: 6, keys: [k(b9, [OFFICE.x - 0.4, 1.5, 2.6], [OFFICE.x - 0.2, 1.3, -1.2], 42), k(b10 + X, [OFFICE.x - 0.3, 1.5, 2.2], [OFFICE.x - 0.2, 1.3, -1.2], 40)] },
  // 10 · cuando vio el mismo destello por la ventana
  { id: 10, a: b10, b: b11 + X, light: "warm", keys: [k(b10, [OFFICE.x + 1.6, 1.5, 2.4], [OFFICE.x - 0.6, 1.8, -2.9], 44), k(b11 + X, [OFFICE.x + 1.4, 1.5, 2.0], [OFFICE.x - 0.6, 1.8, -2.9], 42)] },
  // 11 · ¿y qué fue de él? (el jardín, años después)
  { id: 11, a: b11, b: b12 + X, light: "warm", keys: [k(b11, [606, 2.2, 10], [600, 1.4, 0], 46), k(b12 + X, [605, 2.0, 8.5], [600, 1.4, 0], 46)] },
  // 12 · vivió hasta los noventa y tres años
  { id: 12, a: b12, b: b13 + X, light: "warm", dof: 6, keys: [k(b12, [600.6, 1.5, 3.6], [600, 1.3, 0.2], 42), k(b13 + X, [600.5, 1.5, 3.2], [600, 1.3, 0.2], 40)] },
  // 13 · dedicó su vida a pedir que nunca más se usaran esas bombas
  { id: 13, a: b13, b: b14 + X, light: "warm", keys: [k(b13, [603, 1.4, 5.4], [600.2, 1.1, 0.4], 46), k(b14 + X, [602.4, 1.4, 4.8], [600.2, 1.1, 0.4], 44)] },
  // 14 · sígueme: el jardín y las grullas al atardecer
  { id: 14, a: b14, b: b15 + X, light: "golden", keys: [k(b14, [612, 6, 14], [600, 2, 0], 46), k(b15 + X, [610, 5, 12], [600, 2, 0], 46)] },
  // 15 · el que siempre dice que tiene la peor suerte del mundo
  { id: 15, a: b15, b: TOTAL, light: "day", dof: 8, keys: [k(b15, [210, 1.6, 9.6], [210, 1.6, 5.6], 44), k(TOTAL, [210, 1.6, 9.2], [210, 1.6, 5.6], 42)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "HIROSHIMA", sub: "6 de agosto de 1945" },
  { a: at("nagasaki"), b: b3 - 2, label: "NAGASAKI", sub: "9 de agosto de 1945" },
  { a: at("tsutomu|yamaguchi"), b: b4 - 2, label: "YAMAGUCHI", sub: "Tsutomu, ingeniero naval, 29 años" },
  { a: at("kilometros|km"), b: b5 - 2, label: "3 km" },
  { a: at("noventa"), b: b13 - 2, label: "93 AÑOS", sub: "1916 – 2010" },
];
