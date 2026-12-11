// «La plaga del baile» (Estrasburgo, 1518): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
const X = 6;
const b2 = at("todo", 1, -8), b3 = at("semana", 1, -12), b4 = at("mes", 1, -10), b5 = at("bailaban"), b6 = at("pero"),
  b7 = at("medicos", 1, -4), b8 = at("contrataron"), b9 = at("para", 1, -4), b10 = at("al", 1, -4), b11 = at("hoy"),
  b12 = at("sigueme"), b13 = at("compartelo", 1, -8);
export const F = { fall: b5 + 12, more: at("baile", 1), stage: b8 + 10, join: b10 + 6, ok: at("funciono") };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "day" | "golden" | "grey";
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: la plaza llena de gente que baila sin parar
  { id: 1, a: 0, b: b2 + X, light: "day", keys: [k(0, [0, 1.7, 20], [0, 1.4, 4], 44), k(b2 + X, [0, 1.8, 16.5], [0, 1.4, 4], 44)] },
  // 2 · una sola mujer, sola, durante días (la luz pasa por el día y la tarde)
  { id: 2, a: b2, b: b3 + X, light: "day", dof: 8, keys: [k(b2, [-14, 1.5, 9.5], [-16, 1.2, 5.5], 40), k(b3 + X, [-13.4, 1.5, 9.1], [-16, 1.2, 5.5], 38)] },
  // 3 · en una semana, decenas
  { id: 3, a: b3, b: b4 + X, light: "day", keys: [k(b3, [-4, 2.6, 16], [-8, 1, 2], 46), k(b4 + X, [-3, 3.2, 17], [-8, 1, 2], 46)] },
  // 4 · en un mes, cerca de cuatrocientas: vista alta
  { id: 4, a: b4, b: b5 + X, light: "day", keys: [k(b4, [0, 8, 21], [0, 0, 0], 52), k(b5 + X, [0, 19, 19], [0, 0, -3], 54, true)] },
  // 5 · bailaban hasta desplomarse
  { id: 5, a: b5, b: b6 + X, light: "golden", dof: 8, keys: [k(b5, [4, 1.2, 7.5], [5.5, 0.8, 3.5], 42), k(b6 + X, [4.3, 1.2, 7.3], [5.5, 0.8, 3.5], 40)] },
  // 6 · «Pero hay algo más curioso»: los médicos discuten
  { id: 6, a: b6, b: b7 + X, light: "day", dof: 8, keys: [k(b6, [13.5, 1.65, -3], [17.5, 1.5, -7], 44), k(b7 + X, [14.6, 1.65, -4.1], [17.5, 1.5, -7], 40)] },
  // 7 · recetaron... más baile
  { id: 7, a: b7, b: b8 + X, light: "day", dof: 10, keys: [k(b7, [15.4, 1.62, -4.4], [17.3, 1.55, -7], 38), k(b8 + X, [15.6, 1.62, -4.6], [17.3, 1.55, -7], 36)] },
  // 8 · contrataron músicos y montaron un escenario
  { id: 8, a: b8, b: b9 + X, light: "day", keys: [k(b8, [3, 2.4, -9], [0, 1.8, -18], 44), k(b9 + X, [1.5, 2.2, -10], [0, 2, -18], 44)] },
  // 9 · para que se les pasara bailando. ¿Y funcionó?
  { id: 9, a: b9, b: b10 + X, light: "day", keys: [k(b9, [-5, 4.2, -3], [0, 1.4, -15], 46), k(b10 + X, [-4, 3.8, -4.5], [0, 1.6, -15], 46)] },
  // 10 · al revés: se apuntó todavía más gente
  { id: 10, a: b10, b: b11 + X, light: "day", keys: [k(b10, [24, 2.2, 10], [10, 1.2, 2], 46), k(b11 + X, [22, 2.6, 12], [8, 1.2, 0], 48, true)] },
  // 11 · histeria colectiva, en un año de hambre y miedo
  { id: 11, a: b11, b: b12 + X, light: "grey", keys: [k(b11, [-6, 1.6, 6], [-9, 1.3, 1], 42), k(b12 + X, [-6.6, 1.65, 5.2], [-9, 1.3, 1], 40)] },
  // 12 · sígueme: la plaza al atardecer, la catedral al fondo
  { id: 12, a: b12, b: b13 + X, light: "golden", keys: [k(b12, [0, 6, 28], [0, 10, -60], 46), k(b13 + X, [0, 7, 24], [0, 12, -60], 46)] },
  // 13 · el que no para de bailar en las bodas
  { id: 13, a: b13, b: TOTAL, light: "day", dof: 8, keys: [k(b13, [-19.1, 1.6, -8.4], [-19.1, 1.3, -14.6], 44), k(TOTAL, [-19.0, 1.6, -8.9], [-19.1, 1.3, -14.6], 42)] },
];
export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);
export const prog = (id: number, f: number) => { const s = SHOTS[id - 1]; return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

export const MARKS = [
  { a: 6, b: b2 - 2, label: "1518", sub: "Estrasburgo" },
  { a: at("sola", 1), b: b3 - 2, label: "1", sub: "mujer" },
  { a: at("semana"), b: b4 - 2, label: "1 semana", sub: "decenas" },
  { a: at("cuatrocientas|400"), b: b5 + 4, label: "≈ 400", sub: "personas" },
  { a: F.more, b: b8, label: "RECETA:", sub: "más baile" },
];
