// «El río de whisky en llamas» (Dublín, 1875): tomas ancladas a las palabras de la voz (palabras.json).
import { Shot, Key, camOf, anchors, Word, V3, smooth, clamp01 } from "../base";
import WORDS from "./palabras.json";

export const W = WORDS as Word[];
const { at, end } = anchors(W);
export const TOTAL = end;
export const STREET = { z0: -4, z1: 4 };
/** x de la barrera de arena y estiércol */
export const XB = 52;

const X = 6; // fundido entre tomas
const b2 = at("leyenda", 1, -12), b3 = at("almacen", 2, -10), b4 = at("llamas", 1, -18), b5 = at("pero"), b6 = at("murieron"),
  b7 = at("todas"), b8 = at("como", 2, -8), b9 = at("agua", 1, -8), b10 = at("asi"), b11 = at("sigueme"), b12 = at("compartelo", 1, -8);
/** momentos sueltos */
export const F = { burst1: b3 + 14, burst2: at("reventaron", 1, -4), q2: at("bomberos"), flare: at("podia", 1, -6), end: TOTAL };

const k = (f: number, pos: V3, look: V3, fov: number, glide = false): Key => ({ f, pos, look, fov, glide });
type L = "fire" | "golden";
export const SHOTS: Shot<L>[] = [
  // 1 · gancho: el río en llamas baja por la calle hacia la cámara; la gente huye
  { id: 1, a: 0, b: b2 + X, light: "fire", dof: 6, keys: [k(0, [43, 1.25, 2.4], [20, 2.4, -1.2], 50), k(b2 + X, [49, 1.3, 2.6], [24, 2.6, -1.2], 48)] },
  // 2 · el almacén de Malone: miles de barriles
  { id: 2, a: b2, b: b3 + X, light: "fire", keys: [k(b2, [0.6, 1.7, 10], [0, 4.4, -6.5], 46), k(b3 + X, [0.3, 1.6, 3.8], [0, 1.4, -10], 44, true)] },
  // 3 · se incendia y los barriles revientan
  { id: 3, a: b3, b: b4 + X, light: "fire", dof: 6, keys: [k(b3, [3.6, 1.3, -1.6], [-0.4, 1.3, -9], 46), k(b4 + X, [3.2, 1.25, -2.4], [-0.4, 1.3, -9], 44)] },
  // 4 · baja por las calles como lava: vista alta, el frente avanza
  { id: 4, a: b4, b: b5 + X, light: "fire", keys: [k(b4, [-16, 17, 6], [22, 0, -0.5], 50), k(b5 + X, [-8, 14, 5], [34, 0, -0.5], 50, true)] },
  // 5 · «Pero hay algo más curioso»: las llamas de cerca
  { id: 5, a: b5, b: b6 + X, light: "fire", dof: 10, keys: [k(b5, [25, 0.55, 3.3], [18, 0.9, -0.5], 40), k(b6 + X, [23.6, 0.6, 3.0], [18, 0.9, -0.5], 38)] },
  // 6 · trece muertos, ninguno por el fuego: aguas abajo el whisky ya no arde y la gente se acerca
  { id: 6, a: b6, b: b7 + X, light: "fire", keys: [k(b6, [98.5, 1.8, 3.2], [98.5, 1.0, -4.6], 46), k(b7 + X, [98.2, 1.7, 2.6], [98.5, 1.0, -4.6], 44)] },
  // 7 · beben con gorros, zapatos o las manos
  { id: 7, a: b7, b: b8 + X, light: "fire", dof: 8, keys: [k(b7, [97.4, 0.95, -0.7], [97.4, 0.75, -3.6], 42), k(b8 + X, [99.6, 0.95, -0.8], [99.6, 0.75, -3.6], 42)] },
  // 8 · ¿cómo lo pararon los bomberos?
  { id: 8, a: b8, b: b9 + X, light: "fire", dof: 6, keys: [k(b8, [42.6, 1.6, 6.4], [40.2, 1.25, -1], 44), k(b9 + X, [42.4, 1.6, 6.0], [40.2, 1.25, -1], 42)] },
  // 9 · con agua no se podía: el agua lo extiende
  { id: 9, a: b9, b: b10 + X, light: "fire", keys: [k(b9, [44.6, 1.5, 5.6], [35.5, 1.1, -1.2], 46), k(b10 + X, [45.0, 1.6, 5.9], [35.5, 1.2, -1.2], 48)] },
  // 10 · barreras de arena y de estiércol
  { id: 10, a: b10, b: b11 + X, light: "fire", keys: [k(b10, [XB + 7.5, 2.3, 5.6], [XB - 1, 0.7, -0.5], 46), k(b11 + X, [XB + 6.5, 2.6, 5.2], [XB - 1, 0.7, -0.5], 46)] },
  // 11 · amanece: la barrera aguanta
  { id: 11, a: b11, b: b12 + X, light: "golden", keys: [k(b11, [XB + 26, 8, 3.5], [XB - 12, 1, 0], 46), k(b12 + X, [XB + 22, 7, 3.2], [XB - 12, 1, 0], 46)] },
  // 12 · el que se bebería hasta el agua de los charcos
  { id: 12, a: b12, b: TOTAL, light: "fire", dof: 8, keys: [k(b12, [121.8, 0.95, 0.9], [120, 0.6, 3.3], 42), k(TOTAL, [121.4, 0.9, 1.2], [120, 0.6, 3.3], 40)] },
];

export const camAt = (id: number, f: number) => camOf(SHOTS[id - 1], f);

/** estado del río por toma: front = hasta dónde llega el whisky, fire = hasta dónde arde, flare = tamaño de las llamas */
export const riverAt = (id: number, f: number) => {
  const s = SHOTS[id - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const r = { front: 40, fire: 40, flare: 1, barrier: 0, smoke: true };
  switch (id) {
    case 1: r.front = r.fire = 22 + 16 * u; break;
    case 2: r.front = r.fire = 26; break;
    case 3: r.front = r.fire = 4 + 8 * u; break;
    case 4: r.front = r.fire = 2 + 70 * smooth(u * 1.1); break;
    case 5: r.front = r.fire = 40; break;
    case 6: case 7: r.front = 112; r.fire = 60; break;
    case 8: r.front = r.fire = 37.5 + u; break;
    case 9: r.front = r.fire = 38.5 + 0.5 * u; r.flare = 1 + 0.9 * smooth((f - F.flare) / 20); break;
    case 10: r.front = XB - 1.0; r.fire = XB - 1.6; r.barrier = 0.35 + 0.65 * smooth(u * 1.3); break;
    case 11: r.front = XB - 1.0; r.fire = 10; r.flare = 0.6; r.barrier = 1; break;
    case 12: r.front = 108; r.fire = 60; break;
  }
  return r;
};

export const MARKS = [
  { a: 6, b: b2 - 2, label: "1875", sub: "Dublín" },
  { a: at("miles"), b: b3 + 4, label: "MILES", sub: "de barriles" },
  { a: at("trece|13"), b: at("ninguna", 1, -2), label: "13", sub: "muertos" },
  { a: at("ninguna"), b: b7, label: "0", sub: "por el fuego" },
];
