// Piezas comunes de escenario para las historias 3D (casas con fachada pintada, árboles, salas, barcos, banderas).
import * as THREE from "three";
import { ctex, rep, facadeHD, roofHD, stoneHD } from "../melaza/paint";
import { Batch, box, lam, quad, V, hh } from "./base";

export type HouseOpts = { wall: string; shutter: string; roof: string; slate?: boolean; brick?: boolean; timber?: boolean; door?: boolean; depth?: number; flat?: boolean; chimney?: boolean };
/** casa de w x h con la fachada pintada mirando a +z (antes de girar rotY) en (x, z); fondo `depth` hacia -z */
export const house = (b: Batch, key: string, x: number, z: number, rotY: number, w: number, h: number, o: HouseOpts) => {
  const d = o.depth ?? 9;
  const fm = lam(`fac_${key}_${w}_${h}`, () => ({ map: facadeHD(`k_${key}_${w}_${h}`, w, h, { wall: o.wall, shutter: o.shutter, door: o.door ?? true, timber: o.timber, brick: o.brick }) }));
  const side = lam(`side_${o.wall}_${o.brick ? 1 : 0}`, () => ({ color: o.brick ? "#9a5a44" : o.wall }));
  const m = new THREE.Matrix4().makeRotationY(rotY).setPosition(x, 0, z);
  b.add(quad(w, h), fm, m);
  b.add(box(-w / 2, w / 2, 0, h, -d, -0.01), side, m);
  const roofM = lam(`roof_${o.roof}_${o.slate ? 1 : 0}`, () => ({ map: rep(roofHD(o.roof, o.slate), 2, 2), side: THREE.DoubleSide }));
  if (o.flat) {
    b.add(box(-w / 2 - 0.1, w / 2 + 0.1, h, h + 0.5, -d - 0.1, 0.15), lam("cornice", () => ({ color: "#d8d0c0" })), m);
  } else {
    const rh = d * 0.32, sl = Math.atan2(rh, d / 2), L = Math.hypot(rh, d / 2) + 0.3;
    for (const sd of [-1, 1]) b.add(new THREE.PlaneGeometry(w + 0.4, L).rotateX(-Math.PI / 2 + sd * sl).translate(0, h + rh / 2, -d / 2 + sd * (d / 4 + 0.05)), roofM, m);
    const sm = lam(`gable_${o.wall}_${o.brick ? 1 : 0}`, () => ({ color: o.brick ? "#9a5a44" : o.wall, side: THREE.DoubleSide }));
    for (const sd of [-1, 1]) { const tri = new THREE.BufferGeometry().setFromPoints([V(-w / 2 * sd, h, 0), V(-w / 2 * sd, h, -d), V(-w / 2 * sd, h + rh, -d / 2)]); tri.setIndex([0, 1, 2]); tri.computeVertexNormals(); b.add(tri, sm, m); }
  }
  if (o.chimney !== false) b.add(box(w / 4 - 0.4, w / 4 + 0.4, h + 0.4, h + 3, -d / 2 - 1, -d / 2 - 0.2), lam("chimK", () => ({ map: rep(stoneHD("chimK"), 1, 1) })), m);
};
/** fila de casas a lo largo de x entre x0 y x1, fachada a +z (rotY = 0) o a -z (rotY = PI) */
export const row = (b: Batch, key: string, x0: number, x1: number, z: number, rotY: number, o: Omit<HouseOpts, "wall" | "shutter"> & { walls: string[]; shutters: string[]; ws?: number[]; hs?: number[] }, skip?: (x: number) => boolean) => {
  const ws = o.ws ?? [7, 8, 9], hs = o.hs ?? [7, 8.5, 6.5];
  let i = 0;
  for (let x = x0; x < x1; i++) {
    const w = ws[i % ws.length], h = hs[(i * 7) % hs.length], cx = rotY ? x1 - (x - x0) - w / 2 : x + w / 2;
    if (!skip?.(cx)) house(b, `${key}${i % 6}`, cx, z, rotY, w, h, { ...o, wall: o.walls[i % o.walls.length], shutter: o.shutters[i % o.shutters.length] });
    x += w + 0.1;
  }
};
/** árbol de copa redonda (o pino con cone) */
export const tree = (b: Batch, x: number, z: number, s = 1, leaf = "#4f8a3a", pine = false) => {
  b.add(new THREE.CylinderGeometry(0.12 * s, 0.22 * s, 2.4 * s, 6).translate(x, 1.2 * s, z), lam("trunkK", () => ({ color: "#5a4030" })));
  const lm = lam("leaf" + leaf, () => ({ color: leaf }));
  if (pine) { for (let k = 0; k < 3; k++) b.add(new THREE.ConeGeometry((1.6 - 0.4 * k) * s, 2 * s, 8).translate(x, (2.4 + 1.1 * k) * s, z), lm); return; }
  for (let k = 0; k < 3; k++) b.add(new THREE.IcosahedronGeometry((1.2 + 0.3 * hh(k + x, z)) * s, 1).translate(x + (k - 1) * 0.6 * s, (2.8 + (k % 2) * 0.6) * s, z + (hh(k, x) - 0.5) * 0.6 * s), lm);
};
/** sala cerrada por tres lados (abierta hacia +z, donde va la cámara), con techo */
export const room = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, wall: THREE.Material, floor: THREE.Material, ceil = "#3a2a24", sides = true) => {
  b.add(box(x0, x1, 0, h, z0 - 0.2, z0), wall);
  if (sides) { b.add(box(x0 - 0.2, x0, 0, h, z0, z1), wall); b.add(box(x1, x1 + 0.2, 0, h, z0, z1), wall); }
  b.add(box(x0, x1, h, h + 0.2, z0, z1), lam("ceil" + ceil, () => ({ color: ceil })));
  b.add(box(x0, x1, -0.02, 0.02, z0, z1), floor);
};
/** velero de guerra de tres palos: casco a lo largo de su eje x local, proa a +x */
export const ship = (b: Batch, R: THREE.Object3D, x: number, z: number, rotY: number, s = 1, hull = "#3a2a20", stripe = "#e8d48a", flag?: THREE.Texture) => {
  const m = new THREE.Matrix4().makeRotationY(rotY).setPosition(x, 0, z), S = new THREE.Matrix4().makeScale(s, s, s), M = m.clone().multiply(S);
  const shape = new THREE.Shape([new THREE.Vector2(-14, 4), new THREE.Vector2(14, 4), new THREE.Vector2(18, 5.5), new THREE.Vector2(13, -1), new THREE.Vector2(-12, -1), new THREE.Vector2(-15, 5)]);
  const hg = new THREE.ExtrudeGeometry(shape, { depth: 7, bevelEnabled: false }).translate(0, 0, -3.5);
  b.add(hg, lam("hull" + hull, () => ({ color: hull })), M);
  b.add(box(-13.5, 14, 2.6, 3.3, -3.55, 3.55), lam("stripe" + stripe, () => ({ color: stripe })), M);
  b.add(box(-13, 13, 3.98, 4.06, -3.3, 3.3), lam("deckK", () => ({ color: "#b8956a" })), M);
  for (let k = -12; k <= 11; k += 2.4) for (const sd of [-1, 1]) b.add(box(k, k + 0.7, 2.75, 3.15, sd * 3.6 - 0.05, sd * 3.6 + 0.05), lam("gunport", () => ({ color: "#1a1414" })), M);
  const wood = lam("mastK", () => ({ color: "#6a4a2a" })), sail = lam("sailK", () => ({ color: "#f2ead6", side: THREE.DoubleSide }));
  for (const [mx, mh] of [[-8, 20], [1, 24], [9, 19]]) {
    b.add(new THREE.CylinderGeometry(0.25, 0.35, mh, 6).translate(mx, 4 + mh / 2, 0), wood, M);
    for (let k = 0; k < 3; k++) {
      const y = 8 + k * (mh - 6) / 3, w = 9 - k * 2;
      b.add(new THREE.CylinderGeometry(0.12, 0.12, w + 1, 5).rotateX(Math.PI / 2).translate(mx, y + 4.6, 0), wood, M);
      const sg = new THREE.PlaneGeometry(w, 4.4, 4, 1);
      const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.8 * Math.cos((p.getX(i) / w) * Math.PI));
      sg.computeVertexNormals();
      b.add(sg.rotateY(Math.PI / 2).translate(mx + 0.5, y + 2.4, 0), sail, M);
    }
  }
  if (flag) {
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4).translate(-2, 0, 0), new THREE.MeshLambertMaterial({ map: flag, side: THREE.DoubleSide }));
    fm.position.set(-14.5, 10, 0); fm.applyMatrix4(M); fm.updateMatrix(); R.add(fm);
    b.add(new THREE.CylinderGeometry(0.1, 0.1, 7, 5).translate(-14.5, 7.5, 0), wood, M);
  }
};
/** bandera de Estados Unidos (de 1859, sin rigor en el número de estrellas) */
export const usFlag = () => ctex("usFlag", 512, 300, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e8" : "#b8323a"; g.fillRect(0, (i * 300) / 13, 512, 300 / 13 + 1); }
  g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 220, 162);
  g.fillStyle = "#f4f0e8"; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(20 + x * 36, 18 + y * 32, 6, 0, 7); g.fill(); }
});
/** bandera del Reino Unido (Union Jack simplificada) */
export const ukFlag = () => ctex("ukFlag", 512, 300, (g) => {
  g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, 512, 300);
  g.lineCap = "butt";
  g.strokeStyle = "#f4f0e8"; g.lineWidth = 60; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 300); g.moveTo(512, 0); g.lineTo(0, 300); g.stroke();
  g.strokeStyle = "#c8323a"; g.lineWidth = 20; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 300); g.moveTo(512, 0); g.lineTo(0, 300); g.stroke();
  g.fillStyle = "#f4f0e8"; g.fillRect(206, 0, 100, 300); g.fillRect(0, 100, 512, 100);
  g.fillStyle = "#c8323a"; g.fillRect(226, 0, 60, 300); g.fillRect(0, 120, 512, 60);
});
/** mástil con bandera ondeando (la tela es una malla que se dobla en update con t) */
export class Flag {
  mesh: THREE.Mesh; private base: Float32Array;
  constructor(R: THREE.Object3D, b: Batch, tex: THREE.Texture, x: number, z: number, h = 8, w = 3) {
    b.add(new THREE.CylinderGeometry(0.08, 0.1, h, 6).translate(x, h / 2, z), lam("poleK", () => ({ color: "#d8d0c0" })));
    const g = new THREE.PlaneGeometry(w, w * 0.6, 12, 1).translate(w / 2, 0, 0);
    this.base = Float32Array.from(g.attributes.position.array as Float32Array);
    this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
    this.mesh.position.set(x, h - w * 0.3 - 0.1, z); R.add(this.mesh);
  }
  wave(t: number, yaw = 0) {
    const p = this.mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = this.base[i * 3]; p.setZ(i, 0.25 * x / 3 * Math.sin(x * 2 - t * 6)); }
    p.needsUpdate = true; this.mesh.rotation.y = yaw;
  }
}
