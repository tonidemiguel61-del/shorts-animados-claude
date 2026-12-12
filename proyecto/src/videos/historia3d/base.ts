// Motor común de las «historias increíbles» en 3D (estilo melaza/emú): cielo pintado, sol relativo a la cámara y
// fijo por toma, niebla, nubes, personajes como tarjetas planas iluminadas y efectos 2D. Cada historia hereda de
// Base3D, construye su escenario en el constructor y pone el reparto de cada cuadro en pose().
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pen, bodyFront, Outfit, FrontOpts, fxPuff } from "../melaza/toon";
import { Pool, Actor, Fx, Stage, tier, light2D, blob, BODY } from "../melaza/troop";
import { NOINK } from "../melaza/ink";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../melaza/lights";
import { TONE, CHAR, twoTone, untone } from "../melaza/shade";
import { cloudHD, CLOUD_DAY, CLOUD_GOLD } from "../melaza/paint";
import { GradeParams, GRADES } from "../melaza/grade";

export type V3 = [number, number, number];
export const FPS = 30;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- materiales y geometría ----------------
const mats = new Map<string, THREE.MeshLambertMaterial>();
/** material de mundo con el sombreado a dos tonos, compartido por clave */
export const lam = (key: string, p: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(p())); mats.set(key, m); }
  return m;
};
const glows = new Map<string, THREE.MeshBasicMaterial>();
/** material sin luz (fuego, ventanas encendidas): no se oscurece de noche */
export const glow = (key: string, p: () => THREE.MeshBasicMaterialParameters) => {
  let m = glows.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial(p()); glows.set(key, m); }
  return m;
};
export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const x = (geo.index ? geo.toNonIndexed() : geo.clone());
    for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv"].includes(k)) x.deleteAttribute(k);
    if (!x.attributes.uv) x.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat); if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, shadow = true, noink = false) {
    const out: THREE.Mesh[] = [];
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      if (noink) mesh.layers.set(NOINK);
      parent.add(mesh); out.push(mesh);
    }
    this.g.clear();
    return out;
  }
}
/** caja alineada a los ejes; tile = metros por repetición de la textura (0 = una vez por cara) */
export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 0) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (tile) {
    const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i));
      const [a, b] = ax > 0.5 ? [pos.getZ(i), pos.getY(i)] : ay > 0.5 ? [pos.getX(i), pos.getZ(i)] : [pos.getX(i), pos.getY(i)];
      uv.setXY(i, a / tile, b / tile);
    }
  }
  return g;
};
/** varilla de sección cuadrada entre dos puntos */
export const rod = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
  const d = b.clone().sub(a), L = d.length();
  const g = new THREE.BoxGeometry(w, L, w);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)));
};
/** plano vertical de w x h con la base en y = 0, que mira a +z (o a -z con back) */
export const quad = (w: number, h: number, back = false) => {
  const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0);
  return back ? g.rotateY(Math.PI) : g;
};

// ---------------- tomas y cámara ----------------
export type Key = { f: number; pos: V3; look: V3; fov: number; glide?: boolean };
export type Shot<L extends string = string> = { id: number; a: number; b: number; light: L; keys: Key[]; dof?: number | ((f: number) => number) };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const camOf = (s: Shot, f: number): Cam => {
  const k = s.keys;
  if (f <= k[0].f) return { pos: k[0].pos, look: k[0].look, fov: k[0].fov, roll: 0 };
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) {
    const u = (f - k[i - 1].f) / (k[i].f - k[i - 1].f), t = k[i].glide ? smoother(u) : u;
    return { pos: lerp3(k[i - 1].pos, k[i].pos, t), look: lerp3(k[i - 1].look, k[i].look, t), fov: lerp(k[i - 1].fov, k[i].fov, t), roll: 0 };
  }
  const l = k[k.length - 1];
  return { pos: l.pos, look: l.look, fov: l.fov, roll: 0 };
};
/** sacudida lateral de cámara de amplitud a (en píxeles de 1080 aprox.) */
export const shake = (c: Cam, a: number): Cam => {
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: a * 0.004 };
};
/** capas visibles en el cuadro f: una toma, o dos fundiéndose donde se solapan */
export const layersOf = (shots: Shot[], f: number): { id: number; alpha: number }[] => {
  for (let i = shots.length - 1; i > 0; i--) {
    const s = shots[i], prev = shots[i - 1];
    if (f < s.a) continue;
    const cut = prev.b - s.a;
    if (cut <= 0 || f >= prev.b) return [{ id: s.id, alpha: 1 }];
    return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: (f - s.a + 1) / (cut + 1) }];
  }
  return [{ id: shots[0].id, alpha: 1 }];
};

// ---------------- luces ----------------
export type Mood = { L: LightPreset; K: WorldLook; clouds: "day" | "golden" | "none"; grade: GradeParams; gradeK: number; fog: [number, number] };
const C = (a: number, b: number, c: number): [number, number, number] => [a, b, c];
export const MOODS = {
  day: { L: LIGHTS.day, K: LOOK.day, clouds: "day", grade: GRADES.day, gradeK: 1, fog: [140, 1100] },
  golden: { L: LIGHTS.golden, K: LOOK.golden, clouds: "golden", grade: GRADES.golden, gradeK: 1, fog: [120, 900] },
  /** noche iluminada por un incendio: la «luz del sol» es el resplandor naranja, rasante */
  fire: {
    L: { ...LIGHTS.golden, el: 14, az: 30, lit: C(1.55, 0.78, 0.36), shade: C(0.09, 0.1, 0.22), lift: C(0.03, 0.04, 0.12), sunCol: "#ff9a4a", sunI: 5,
      charTint: C(1.0, 0.74, 0.55), charShade: 0.8, fog: "#2a2038", sky: "#3a3050", ground: "#40302a", hemiI: 0.35 },
    K: { ...LOOK.golden, sky: { c: ["#c8643a", "#7a3a3e", "#3a2742", "#211b36", "#14122a"], e: [0, 3, 9, 18, 40] }, sat: 1.05, bounce: C(0.06, 0.02, 0) },
    clouds: "none", grade: GRADES.golden, gradeK: 0.85, fog: [60, 520],
  },
  /** cielo gris, luz fría y apagada (el año sin verano, interiores de día nublado) */
  grey: {
    L: { ...LIGHTS.day, el: 62, lit: C(1.18, 1.18, 1.24), shade: C(0.42, 0.44, 0.54), lift: C(0.06, 0.07, 0.11), sunI: 1.8, charTint: C(0.96, 0.96, 1.0), charShade: 0.9, fog: "#b9bec6", sky: "#d8dde4" },
    K: { ...LOOK.day, sky: { c: ["#c6cad0", "#b8bec7", "#a9b0bb", "#9aa2ae", "#8a93a0"], e: [0, 3, 8, 16, 40] }, sat: 0.72 },
    clouds: "none", grade: GRADES.day, gradeK: 0.6, fog: [60, 700],
  },
  /** día tropical cálido (Tanzania) */
  warm: {
    L: { ...LIGHTS.day, el: 58, lit: C(1.66, 1.5, 1.24), shade: C(0.34, 0.3, 0.36) },
    K: { ...LOOK.day, sky: { c: ["#e9dcc4", "#bfd6ec", "#8cbbe6", "#5f9ee0", "#3f84d6"], e: [0, 3, 8, 16, 40] }, sat: 1.05 },
    clouds: "day", grade: GRADES.day, gradeK: 1, fog: [160, 1300],
  },
  /** interior a la luz de las velas */
  candle: {
    L: { ...LIGHTS.golden, el: 30, az: 60, lit: C(1.5, 0.95, 0.5), shade: C(0.12, 0.11, 0.2), lift: C(0.03, 0.03, 0.08), sunCol: "#ffb060", sunI: 4,
      charTint: C(1.0, 0.82, 0.62), charShade: 0.82, fog: "#201a24", sky: "#2a2230", ground: "#3a2a20", hemiI: 0.3 },
    K: { ...LOOK.golden, sky: { c: ["#2a2230", "#211b2a", "#1a1624", "#14111e", "#100e18"], e: [0, 3, 9, 18, 40] }, sat: 1.0, bounce: C(0.05, 0.02, 0) },
    clouds: "none", grade: GRADES.golden, gradeK: 0.7, fog: [30, 200],
  },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

export type Who = { o: Outfit; x: number; z: number; opts: FrontOpts; key: string; y?: number; i: number; scale?: number };

/** lo que pose() recibe en cada cuadro */
export type Ctx = {
  id: number; f: number; t: number; cam: THREE.PerspectiveCamera; st: Stage; right: THREE.Vector3; sun: THREE.Vector3; light: number;
  visible: (x: number, y: number, z: number, r: number) => boolean;
  dist: (x: number, y: number, z: number) => number;
  person: (w: Who) => void;
  /** tarjeta 2D vertical de w x h metros con la base en y, girada hacia la cámara */
  card: (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, o?: { soft?: boolean; flat?: boolean; rot?: number }) => void;
  puff: (x: number, y: number, z: number, s: number, u: number) => void;
  /** fase 0..1 periódica a hz por segundo, desfasada por i */
  ph: (i: number, hz: number) => number;
};

export abstract class Base3D {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  protected hemi: THREE.HemisphereLight; protected sun: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private fog = new THREE.Fog("#c9d6e6", 120, 900);
  private clouds: THREE.Mesh[] = []; private cloudMats: THREE.MeshBasicMaterial[] = [];
  private sunCache = new Map<string, THREE.Vector3>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  mood: Mood = MOODS.day;

  constructor(protected shots: Shot[], protected moods: Record<string, Mood>, protected camAt: (id: number, f: number) => Cam) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + hh(i, 20), d = 700 + hh(i, 21) * 600, w = 170 + hh(i, 23) * 150;
      const mat = new THREE.MeshBasicMaterial({ map: cloudHD(i % 4), color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.position.set(Math.cos(a) * d, 150 + hh(i, 22) * 260, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); this.cloudMats.push(mat); R.add(m);
    }
  }

  private shotSun(id: number, L: LightPreset) {
    const key = `${id}|${L.az}|${L.el}`; // por toma y luz: si la luz cambia dentro de la toma, cada luz tiene su sol
    let v = this.sunCache.get(key);
    if (v) return v;
    const s = this.shots.find((x) => x.id === id)!;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = this.camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(key, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** escenario y reparto del cuadro: lo escribe cada historia */
  protected abstract pose(c: Ctx): void;
  /** luz de la toma (por defecto la de su definición) */
  protected moodOf(id: number, _f: number): Mood { return this.moods[this.shots.find((x) => x.id === id)!.light]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, M = this.moodOf(id, f), { L, K } = M;
    this.mood = M;
    const c = this.camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    if (c.roll) cam.rotateZ(c.roll);
    const high = c.pos[1] > 12;
    cam.fov = c.fov; cam.near = high ? 0.5 : 0.08; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), sunDir = this.shotSun(id, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 9, 14, 140);
    this.sun.position.copy(focus).addScaledVector(sunDir, 300); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 700; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat * 0.85;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = M.fog[0] * (high ? 1.6 : 1); this.fog.far = M.fog[1] * (high ? 1.4 : 1);
    scene.fog = this.fog; scene.background = null;
    const showClouds = M.clouds !== "none";
    for (const m of this.clouds) { m.visible = showClouds; m.quaternion.copy(cam.quaternion); }
    if (showClouds) { const cp = M.clouds === "golden" ? CLOUD_GOLD : CLOUD_DAY; this.cloudMats.forEach((m, i) => { m.map = cloudHD(i % 4, cp); }); }

    // ---- reparto ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light = light2D(sunDir, right);
    const st: Stage = { places: [], fx: [] };
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const lidAt = (i: number) => {
      let s = Math.round(-60 * hh(i, 9));
      for (let n = 0; s <= f && n < 80; n++) { const k = f - s; if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
      return 0;
    };
    const visible = (x: number, y: number, z: number, r: number) => this.frustum.intersectsSphere(this.sph.set(this.v.set(x, y, z), r));
    const distTo = (x: number, y: number, z: number) => cam.position.distanceTo(this.v.set(x, y, z));
    const night = L.sunI > 4;
    const person = (w: Who) => {
      const y = w.y ?? 0, s = w.scale ?? 1;
      if (!visible(w.x, y + 1.1 * s, w.z, 3.5 * s)) return;
      const d = distTo(w.x, y + 1.2 * s, w.z) / s, [cw, ch, k] = tier(d), near = d < 16;
      const o2: FrontOpts = { ...w.opts, light, seed: w.opts.seed ?? (w.i * 5 + 3) % 7 + 1, blink: near ? lidAt(w.i) : 0 };
      if (o2.phase !== undefined) o2.phase = Math.floor(o2.phase * 8) / 8;
      if (o2.wave !== undefined) o2.wave = Math.round(o2.wave * 6) / 6;
      if (!near) o2.expr = w.opts.expr === "shock" || w.opts.expr === "laugh" ? w.opts.expr : "neutral";
      st.places.push({ key: `${w.key}|${JSON.stringify(o2)}`, x: w.x, y, z: w.z, scale: s, size: [cw, ch, k], draw: (p) => bodyFront(p, w.o, o2) });
      if (d < 60 && w.opts.mode !== "sit" && w.opts.mode !== "fall") blob(st, sunDir, w.x, y, w.z, s, night ? 1.2 : 1);
    };
    const card: Ctx["card"] = (key, cw, ch, draw, x, y, z, w, h, o = {}) => st.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...o });
    const puff = (x: number, y: number, z: number, s: number, u: number) => {
      const k = Math.floor(u * 6) / 6;
      st.fx.push({ key: `puff${k}`, cw: 256, ch: 256, draw: (p) => fxPuff(p, k), x, y, z, w: s, h: s, soft: true });
    };
    const ph = (i: number, hz: number) => ((((t * hz + hh(i, 4)) % 1) + 1) % 1);
    this.pose({ id, f, t, cam, st, right, sun: sunDir, light, visible, dist: distTo, person, card, puff, ph });

    // ---- volcar el escenario a las tarjetas ----
    let ai = 0;
    for (const p of st.places) {
      const a = this.actor(ai++), [w, h, k] = p.size, s = p.scale ?? 1;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.geometry = BODY;
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a.mesh.scale.set(p.mirror ? -s : s, s, s);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    for (const p of st.fx) {
      if (!visible(p.x, p.y + (p.flat ? 0 : p.h / 2), p.z, Math.max(p.w, p.h))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else {
        e.mesh.rotation.order = "YXZ"; e.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
        if (p.soft) e.mesh.quaternion.copy(cam.quaternion);
        e.mesh.position.y = p.y + p.h / 2;
      }
      e.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}

// ---------------- anclas en las palabras de la voz ----------------
export type Word = { w: string; start: number; end: number };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
/** cuadro en que empieza la n-ésima aparición de una palabra (sin tildes ni signos) */
export const anchors = (words: Word[]) => {
  const at = (w: string, n = 1, off = 0) => {
    const ks = w.split("|").map(norm);
    let c = 0;
    for (const x of words) if (ks.includes(norm(x.w)) && ++c === n) return Math.round(x.start * FPS) + off;
    throw new Error(`palabra no encontrada: ${w} #${n}`);
  };
  const end = Math.round((words[words.length - 1].end + 0.7) * FPS);
  return { at, end };
};
