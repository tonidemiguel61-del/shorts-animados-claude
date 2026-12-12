// «La epidemia de risa» (Tanganica, 1962): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("empezo", 1, -6), b3 = at("tres", 1, -6), b4 = at("pocas", 1, -8), b5 = at("duraba"), b6 = at("cerraron"),
  b7 = at("volvieron", 1, -14), b8 = at("acabo"), b9 = at("provocaba", 1, -20), b10 = at("medicos", 1, -8), b11 = at("contagia", 1, -30), b12 = at("sigueme"), b13 = at("compartelo", 1, -8);
export const F = { laugh: at("reir"), faint: at("desmayos"), close: b6 + 8, burst: at("golpe", 1, -4), chain: b11 };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "warm" | "golden";
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: el colegio cerrado y las alumnas que no paran de reír
  { id: 1, a: 0, b: b2 + X, light: "warm", keys: [k(0, [2, 1.6, 9], [0, 1.6, -4], 44), k(b2 + X, [1.6, 1.6, 7.5], [0, 1.7, -4], 44)] },
  // 2 · un internado de chicas en Tanzania: vista general
  { id: 2, a: b2, b: b3 + X, light: "warm", keys: [k(b2, [26, 9, 30], [0, 2, -6], 46), k(b3 + X, [22, 7, 26], [0, 2, -6], 46, true)] },
  // 3 · tres alumnas se echan a reír en clase
  { id: 3, a: b3, b: b4 + X, light: "warm", dof: 8, keys: [k(b3, [45, 1.35, 4.2], [45, 1.0, -1.5], 44), k(b4 + X, [45, 1.3, 3.4], [45, 1.0, -1.5], 42)] },
  // 4 · en pocas semanas, casi cien alumnas
  { id: 4, a: b4, b: b5 + X, light: "warm", keys: [k(b4, [0, 3.2, 16], [0, 1, 2], 48), k(b5 + X, [0, 5, 19], [0, 0.8, 2], 50, true)] },
  // 5 · horas, con llantos y desmayos
  { id: 5, a: b5, b: b6 + X, light: "warm", dof: 8, keys: [k(b5, [-6, 1.35, 10.6], [-6.5, 1.0, 5], 40), k(b6 + X, [-6.2, 1.3, 10.1], [-6.5, 1.0, 5], 38)] },
  // 6 · cerraron el colegio · «Pero hay algo más curioso»
  { id: 6, a: b6, b: b7 + X, light: "warm", keys: [k(b6, [0, 1.7, 11], [0, 2, -4], 42), k(b7 + X, [0, 1.8, 6.5], [0, 2.2, -4], 40, true)] },
  // 7 · vuelven a sus pueblos y se llevan la risa
  { id: 7, a: b7, b: b8 + X, light: "warm", keys: [k(b7, [-72, 1.6, 12], [-80, 1.4, 4], 44), k(b8 + X, [-73, 1.7, 11], [-80, 1.4, 4], 44)] },
  // 8 · unas mil personas, durante meses
  { id: 8, a: b8, b: b9 + X, light: "warm", keys: [k(b8, [-66, 6, 18], [-82, 0, 0], 50), k(b9 + X, [-62, 12, 22], [-82, 0, -2], 52, true)] },
  // 9 · ¿qué la provocaba? ningún virus
  { id: 9, a: b9, b: b10 + X, light: "warm", dof: 8, keys: [k(b9, [21.4, 1.62, 2.2], [20.5, 1.45, -1], 40), k(b10 + X, [21.3, 1.6, 1.8], [20.5, 1.45, -1], 38)] },
  // 10 · el estrés: el cuerpo lo suelta todo de golpe
  { id: 10, a: b10, b: b11 + X, light: "warm", dof: 8, keys: [k(b10, [44.9, 1.5, -1.7], [44.6, 0.72, -5.6], 42), k(b11 + X, [44.85, 1.48, -2.1], [44.6, 0.72, -5.6], 40)] },
  // 11 · y la risa se contagia: una fila que se ríe de una en una
  { id: 11, a: b11, b: b12 + X, light: "warm", keys: [k(b11, [8, 1.4, 12], [3, 1.3, 8.5], 42), k(b12 + X, [7, 1.5, 12.5], [2, 1.3, 8.5], 44)] },
  // 12 · sígueme: el colegio al atardecer
  { id: 12, a: b12, b: b13 + X, light: "golden", keys: [k(b12, [24, 4, 26], [0, 3, -6], 44), k(b13 + X, [21, 4, 23], [0, 3, -6], 44)] },
  // 13 · el que se ríe en los momentos más serios
  { id: 13, a: b13, b: TOTAL, light: "warm", dof: 8, keys: [k(b13, [46.9, 1.35, -1.9], [46.6, 1.1, -5.6], 44), k(TOTAL, [46.85, 1.35, -2.2], [46.6, 1.1, -5.6], 42)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: at("ataque", 1, -2), label: "1962", sub: "Tanzania" },
  { a: at("catorce|14"), b: b2 - 2, label: "14", sub: "colegios cerrados" },
  { a: at("tres"), b: b4 - 2, label: "3", sub: "alumnas" },
  { a: at("cien|100"), b: b5 + 4, label: "≈ 100", sub: "alumnas" },
  { a: at("mil|1000", 2), b: b9 - 2, label: "≈ 1.000", sub: "personas" },
  { a: at("ningun"), b: b10 + 6, label: "0", sub: "virus" },
];
