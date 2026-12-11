// «El año sin verano» (1816): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("frankenstein", 1, -10), b2b = at("bicicleta", 1, -10), b3 = at("todo", 1, -6), b4 = at("ceniza", 1, -8), b5 = at("perdieron", 1, -8),
  b6 = at("pero"), b7 = at("encerrada"), b8 = at("hicieron"), b9 = at("bicicleta", 2, -10), b10 = at("siguiente", 1, -14),
  b11 = at("sigueme"), b12 = at("compartelo", 1, -8);
export const F = { story: at("miedo", 1, -6), wrote: at("escribio"), drais: b10 + 20 };
/** x de la draisiana (va hacia -x por el camino z = 14) */
export const draisX = (id: number, f: number) => (id === 3 ? 3 - 2.4 * ((f - b2b) / 30) : 4 - 2.4 * ((f - b10) / 30));
const dx = 2.4 * ((b11 + X - b10) / 30);

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "grey" | "golden" | "candle" | "day";
/** Villa Diodati por dentro: sala en x 300..308, z -3..3 */
export const ROOM = { x: 304, z: 0 };
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: nieva en pleno junio en un pueblo
  { id: 1, a: 0, b: b2 + X, light: "grey", keys: [k(0, [0, 1.6, 10], [-2, 1.6, 0], 44), k(b2 + X, [0, 1.7, 8], [-2, 1.6, 0], 44)] },
  // 2 · de ahí salió Frankenstein (el libro sobre la mesa, con un relámpago)
  { id: 2, a: b2, b: b2b + X, light: "candle", dof: 8, keys: [k(b2, [ROOM.x + 0.7, 1.35, 1.2], [ROOM.x, 0.85, -0.2], 40), k(b2b + X, [ROOM.x + 0.6, 1.3, 1.0], [ROOM.x, 0.85, -0.2], 38)] },
  // 2b · ...y la bicicleta (la draisiana pasa por el camino)
  { id: 3, a: b2b, b: b3 + X, light: "grey", keys: [k(b2b, [3.2, 1.3, 18.6], [1.6, 1.1, 14], 44), k(b3 + X, [2.6, 1.3, 18.6], [1.0, 1.1, 14], 44)] },
  // 3 · el volcán Tambora
  { id: 4, a: b3, b: b4 + X, light: "golden", keys: [k(b3, [-1300, 40, 420], [-1600, 70, 0], 44), k(b4 + X, [-1280, 50, 380], [-1600, 90, 0], 46, true)] },
  // 4 · la ceniza tapa el sol de medio mundo
  { id: 5, a: b4, b: b5 + X, light: "grey", keys: [k(b4, [0, 1.5, 9], [2, 14, 60], 50), k(b5 + X, [0, 1.5, 9], [0, 18, 60], 52)] },
  // 5 · se pierden las cosechas, hambre, y el verano no llega
  { id: 6, a: b5, b: b6 + X, light: "grey", dof: 6, keys: [k(b5, [-6, 1.5, 34], [-8, 1.1, 29], 42), k(b6 + X, [-5.6, 1.5, 33.4], [-8, 1.1, 29], 40)] },
  // 6 · «Pero hay algo más curioso»: la villa junto al lago, bajo la lluvia
  { id: 7, a: b6, b: b7 + X, light: "grey", keys: [k(b6, [200, 3, 40], [200, 6, 0], 44), k(b7 + X, [200, 3.4, 30], [200, 6, 0], 42, true)] },
  // 7 · Mary Shelley, dieciocho años, se aburre
  { id: 8, a: b7, b: b8 + X, light: "candle", dof: 8, keys: [k(b7, [ROOM.x - 1.2, 1.3, 2.4], [ROOM.x - 1.6, 1.0, -0.6], 42), k(b8 + X, [ROOM.x - 1.3, 1.25, 2.0], [ROOM.x - 1.6, 1.0, -0.6], 40)] },
  // 8 · concurso de historias de miedo... y escribe Frankenstein
  { id: 9, a: b8, b: b9 + X, light: "candle", keys: [k(b8, [ROOM.x + 2.6, 1.5, 2.6], [ROOM.x - 0.4, 0.9, -0.6], 46), k(b9 + X, [ROOM.x + 0.4, 1.25, 1.4], [ROOM.x - 1.6, 0.95, -0.6], 42, true)] },
  // 9 · ¿Y la bicicleta? los caballos mueren de hambre
  { id: 10, a: b9, b: b10 + X, light: "grey", dof: 6, keys: [k(b9, [14, 1.6, 36], [10, 1.2, 30], 42), k(b10 + X, [13.6, 1.6, 35.4], [10, 1.2, 30], 40)] },
  // 10 · 1817: la draisiana, la abuela de la bicicleta
  { id: 11, a: b10, b: b11 + X, light: "day", keys: [k(b10, [5.4, 1.3, 18.6], [3.6, 1.1, 14], 42), k(b11 + X, [5.4 - dx, 1.3, 18.6], [3.6 - dx, 1.1, 14], 42)] },
  // 11 · sígueme: el pueblo nevado al atardecer
  { id: 12, a: b11, b: b12 + X, light: "golden", keys: [k(b11, [36, 17, 36], [0, 2, 0], 46), k(b12 + X, [32, 15, 33], [0, 2, 0], 46)] },
  // 12 · el que dice que el tiempo está loco
  { id: 13, a: b12, b: TOTAL, light: "grey", dof: 8, keys: [k(b12, [4.6, 1.6, 5.2], [4.6, 1.4, 1.6], 42), k(TOTAL, [4.6, 1.6, 4.8], [4.6, 1.4, 1.6], 40)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "JUNIO 1816", sub: "nieve" },
  { a: at("tambora"), b: b4 - 2, label: "TAMBORA", sub: "Indonesia, 1815" },
  { a: at("dieciocho|18"), b: b8 - 2, label: "18 años", sub: "Mary Shelley" },
  { a: at("siguiente"), b: b11 - 2, label: "1817", sub: "la draisiana" },
];
