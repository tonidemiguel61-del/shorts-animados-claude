// «El juicio al papa muerto» (Roma, 897): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("meses", 1, -10), b3 = at("papa", 3, -8), b4 = at("vistieron", 1, -8), b5 = at("acusaron", 1, -6), b6 = at("por", 1, -4),
  b7 = at("pero"), b8 = at("declararon", 1, -6), b9 = at("cortaron", 1, -6), b10 = at("tiraron", 1, -6), b11 = at("paso", 1, -8),
  b12 = at("roma", 1, -6), b13 = at("acabo", 1, -6), b14 = at("sigueme"), b15 = at("compartelo", 1, -8);
export const F = { guilty: at("culpable"), splash: at("tiber", 1, 4), out: at("estrangulado", 1, 6), sat: at("sentaron") };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "candle" | "moon" | "fire" | "golden";
/** la basílica de Letrán (nave a lo largo de z, ábside en z = -30, el trono del muerto en (0, 0.6, -27)), el cementerio
 *  (x = 200), el Tíber (x = 400), la calle de Roma (x = 600), la celda (x = 800) y la taberna (x = 1000) */
export const THRONE = { x: 0, y: 0.6, z: -27 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: un papa lleva a juicio a otro papa (la basílica, el tribunal)
  { id: 1, a: 0, b: b2 + X, light: "candle", keys: [k(0, [0, 3.2, -6], [0, 1.6, -27], 46), k(b2 + X, [0, 2.6, -12], [0, 1.6, -27], 46, true)] },
  // 2 · ...que llevaba meses muerto
  { id: 2, a: b2, b: b3 + X, light: "candle", dof: 8, keys: [k(b2, [0.6, 1.6, -23.4], [0, 1.45, -26.8], 42), k(b3 + X, [0.5, 1.6, -23.9], [0, 1.45, -26.8], 40)] },
  // 3 · Esteban VI manda desenterrar a Formoso (el cementerio, de noche)
  { id: 3, a: b3, b: b4 + X, light: "moon", keys: [k(b3, [204, 1.6, 6], [200, 0.8, 0], 46), k(b4 + X, [203.4, 1.6, 5.2], [200, 0.8, 0], 44)] },
  // 4 · lo vistieron con sus ropas de papa y lo sentaron en un trono
  { id: 4, a: b4, b: b5 + X, light: "candle", dof: 6, keys: [k(b4, [2.6, 1.7, -22.6], [0, 1.4, -27], 44), k(b5 + X, [2.2, 1.7, -23.2], [0, 1.4, -27], 42)] },
  // 5 · y lo acusaron delante de un tribunal
  { id: 5, a: b5, b: b6 + X, light: "candle", keys: [k(b5, [-5, 3.6, -14], [0, 1.4, -24], 46), k(b6 + X, [-4.4, 3.2, -15], [0, 1.4, -24], 46)] },
  // 6 · por él contestaba un diácono, escondido detrás
  { id: 6, a: b6, b: b7 + X, light: "candle", dof: 6, keys: [k(b6, [2.7, 1.7, -29.7], [0.4, 1.5, -27.6], 50), k(b7 + X, [2.6, 1.7, -29.6], [0.4, 1.5, -27.6], 48)] },
  // 7 · «Pero hay algo más curioso»: la nave con las velas
  { id: 7, a: b7, b: b8 + X, light: "candle", keys: [k(b7, [0, 8, 6], [0, 2, -24], 46), k(b8 + X, [0, 7, 2], [0, 2, -24], 46)] },
  // 8 · lo declararon culpable
  { id: 8, a: b8, b: b9 + X, light: "candle", keys: [k(b8, [-1.8, 1.6, -21], [-1.6, 1.6, -25], 44), k(b9 + X, [-1.8, 1.6, -21.6], [-1.6, 1.6, -25], 42)] },
  // 9 · le cortaron los tres dedos con los que bendecía
  { id: 9, a: b9, b: b10 + X, light: "candle", dof: 8, keys: [k(b9, [0.5, 1.5, -24.8], [0.35, 1.5, -26.3], 38), k(b10 + X, [0.5, 1.5, -25.0], [0.35, 1.5, -26.3], 36)] },
  // 10 · y tiraron el cadáver al Tíber
  { id: 10, a: b10, b: b11 + X, light: "moon", keys: [k(b10, [408, 2.6, 8], [400, 0, -2], 46), k(b11 + X, [407, 2.4, 7], [400, 0, -2], 44)] },
  // 11 · ¿y qué le pasó al papa que lo juzgó?
  { id: 11, a: b11, b: b12 + X, light: "candle", dof: 6, keys: [k(b11, [-1.6, 1.7, -22.4], [-2.2, 1.5, -26], 42), k(b12 + X, [-1.7, 1.7, -23], [-2.2, 1.5, -26], 40)] },
  // 12 · Roma se indignó tanto que ese mismo año lo encarcelaron
  { id: 12, a: b12, b: b13 + X, light: "fire", keys: [k(b12, [600, 1.6, 12], [600, 1.8, 0], 48), k(b13 + X, [600, 1.6, 9], [600, 1.8, 0], 48)] },
  // 13 · y acabó estrangulado (la celda; la vela se apaga)
  { id: 13, a: b13, b: b14 + X, light: "moon", dof: 6, keys: [k(b13, [800, 1.15, 3.6], [800, 0.95, 0], 42), k(b14 + X, [800, 1.15, 3.2], [800, 0.95, 0], 40)] },
  // 14 · sígueme: los tejados de Roma al atardecer
  { id: 14, a: b14, b: b15 + X, light: "golden", keys: [k(b14, [620, 24, 40], [600, 4, 0], 46), k(b15 + X, [616, 21, 36], [600, 4, 0], 46)] },
  // 15 · el que sigue discutiendo de cosas que pasaron hace años
  { id: 15, a: b15, b: TOTAL, light: "candle", dof: 8, keys: [k(b15, [1000, 1.6, 3.9], [1000, 1.3, 0], 44), k(TOTAL, [1000, 1.6, 3.4], [1000, 1.3, 0], 42)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "ROMA", sub: "año 897" },
  { a: at("esteban"), b: at("formoso") - 2, label: "ESTEBAN VI", sub: "el papa juez" },
  { a: at("formoso"), b: b4 - 2, label: "FORMOSO", sub: "muerto hacía meses" },
  { a: at("culpable"), b: b9 - 2, label: "¡CULPABLE!" },
  { a: at("tiber"), b: b11 - 2, label: "RÍO TÍBER" },
];
