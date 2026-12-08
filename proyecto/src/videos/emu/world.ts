// Australia Occidental, 1932: un campo de trigo (FIELD), la carretera de tierra al sur con su valla, la granja al otro
// lado de la carretera, eucaliptos, un molino de agua y colinas ocres al fondo. Un solo mundo three.js posado por cuadro.
// Personajes y emús: tarjetas planas iluminadas (troop.ts); el emú, la ametralladora y los efectos: dibujos.ts.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pen, bodyFront, Outfit, Expr, SKINS, FrontOpts, fxPuff, fxStars } from "../melaza/toon";
import { Pool, Actor, Fx, Stage, tier, light2D, blob, BODY } from "../melaza/troop";
import { NOINK } from "../melaza/ink";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../melaza/lights";
import { TONE, CHAR, twoTone, untone } from "../melaza/shade";
import { cloudHD, rep, ctex, rng, CLOUD_DAY, CLOUD_GOLD, planksHD } from "../melaza/paint";
import { FPS, SHOTS, FIELD, ROAD, FENCE_Z, GUN, truckX, camAt, smooth, clamp01, Light, firing, F_JAM } from "./story";
import { emu, EmuOpts, lewis, flash, casing, casingPile, report, emuSign, dust } from "./dibujos";

// ---------------- luz ----------------
const OUTBACK: LightPreset = { ...LIGHTS.day, el: 56, lit: [1.62, 1.5, 1.3], shade: [0.36, 0.33, 0.38], fog: "#d6dfe6", sky: "#e6f0ff" };
const OUTBACK_LOOK: WorldLook = { ...LOOK.day, sky: { c: ["#e7e2d6", "#cfdcea", "#a9c6e8", "#7eaee2", "#5b93d6"], e: [0, 3, 8, 16, 40] }, sat: 1.0 };
const PRESET: Record<Light, [LightPreset, WorldLook, "day" | "golden"]> = {
  day: [OUTBACK, OUTBACK_LOOK, "day"],
  golden: [LIGHTS.golden, LOOK.golden, "golden"],
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const mats = new Map<string, THREE.MeshLambertMaterial>();
const lam = (key: string, p: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(p())); mats.set(key, m); }
  return m;
};

class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const x = (geo.index ? geo.toNonIndexed() : geo.clone());
    for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv"].includes(k)) x.deleteAttribute(k);
    if (!x.attributes.uv) x.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat); if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, shadow = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 0) => {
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
const rod = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
  const d = b.clone().sub(a), L = d.length();
  const g = new THREE.BoxGeometry(w, L, w);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)));
};

// ---------------- texturas ----------------
const dryGrass = () => ctex("dryGrass", 512, 512, (g, r) => {
  g.fillStyle = "#b9a56a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.strokeStyle = ["rgba(140,120,70,0.5)", "rgba(214,196,130,0.5)", "rgba(120,130,80,0.35)"][i % 3]; g.lineWidth = 2;
    const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - 6 - r() * 10); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(170,100,60,0.25)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 6 + r() * 14, 0, 0, 7); g.fill(); }
});
const wheatGround = () => ctex("wheatGround", 512, 512, (g, r) => {
  g.fillStyle = "#d2a94e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) { g.fillStyle = ["rgba(235,196,96,0.7)", "rgba(176,132,52,0.6)", "rgba(248,220,140,0.6)"][i % 3]; g.fillRect(r() * 512, r() * 512, 2, 6 + r() * 6); }
});
const roadTex = () => ctex("road", 512, 512, (g, r) => {
  g.fillStyle = "#b8774a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(140,80,48,0.35)" : "rgba(214,160,112,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 6, 1 + r() * 3, 0, 0, 7); g.fill(); }
  for (const y of [170, 340]) { g.fillStyle = "rgba(120,70,40,0.35)"; g.fillRect(0, y - 14, 512, 28); }
});
/** fila de espigas (alfa): tallos verticales con la espiga arriba, alturas irregulares */
const wheatRow = () => { const t = ctex("wheatRow", 1024, 128, (g, r) => {
  g.clearRect(0, 0, 1024, 128);
  for (let i = 0; i < 260; i++) {
    const x = r() * 1024, top = 8 + r() * 26, lean = (r() - 0.5) * 10;
    g.strokeStyle = ["#c9963c", "#dcae52", "#b8843a"][i % 3]; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + lean * 0.3, 70, x + lean, top + 18); g.stroke();
    g.fillStyle = ["#e8bf5e", "#f3d27a", "#d8a948"][i % 3];
    g.beginPath(); g.ellipse(x + lean, top + 9, 4.5, 12, lean * 0.03, 0, 7); g.fill();
  }
  g.fillStyle = "#c69a44"; g.fillRect(0, 100, 1024, 28);
}); t.wrapS = THREE.RepeatWrapping; return t; };
const weatherboard = () => ctex("weatherboard", 1024, 256, (g) => {
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = "rgba(150,130,100,0.45)"; g.fillRect(0, y + 13, 1024, 3); }
  const win = (x: number) => { g.fillStyle = "#3f6a5a"; g.fillRect(x - 6, 70, 92, 112); g.fillStyle = "#9cc8e0"; g.fillRect(x, 76, 80, 100); g.fillStyle = "#efe4c8"; g.fillRect(x + 37, 76, 6, 100); g.fillRect(x, 123, 80, 6); };
  win(120); win(320); win(700); win(860);
  g.fillStyle = "#7a3b2b"; g.fillRect(492, 60, 70, 196); g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(548, 160, 5, 0, 7); g.fill();
});
const corrugated = (col: string) => ctex("corr" + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "rgba(255,255,255,0.25)"); gr.addColorStop(0.5, "rgba(0,0,0,0.15)"); gr.addColorStop(1, "rgba(255,255,255,0.25)"); g.fillStyle = gr; g.fillRect(x, 0, 16, 256); }
});

// ---------------- reparto ----------------
const SOLDIER = (v: number): Outfit => ({ jacket: ["#8a7a52", "#7f7248", "#94845a"][v % 3], pants: "#6a5f44", boots: "#3a2a20", hat: "slouch", cap: "#9a8458", belt: "#5a4630", skin: SKINS[v % 3], moustache: v === 2 ? "#5a3a26" : undefined });
const MAJOR: Outfit = { jacket: "#7d7046", pants: "#6a5f44", boots: "#3a2a20", hat: "slouch", cap: "#8f7a4c", belt: "#5a4630", buttons: "#e8c45a", sash: "#b8322e", moustache: "#4a3020", build: "stout", skin: SKINS[0] };
const FARMER: Outfit = { jacket: "#c9b48a", pants: "#4f5a6e", boots: "#4a3426", hat: "slouch", cap: "#7a6440", skin: SKINS[1], moustache: "#6a4a30" };
const FARMER2: Outfit = { jacket: "#9a5a4a", pants: "#4a4038", boots: "#3a2a20", hat: "slouch", cap: "#6a5a3a", skin: SKINS[2] };
const FARMWIFE: Outfit = { jacket: "#e8d2b0", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", dress: "#6a8ab0", skin: SKINS[0] };

type Who = { o: Outfit; x: number; z: number; opts: FrontOpts; key: string; y?: number; i: number };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private fog = new THREE.Fog("#d6dfe6", 120, 900);
  private clouds: THREE.Mesh[] = []; private cloudMats: THREE.MeshBasicMaterial[] = [];
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  private truck: THREE.Group; private wheels: THREE.Mesh[] = []; private fan: THREE.Group; private crate: THREE.Mesh;

  constructor() {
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

    // ---- suelo: pasto seco, el campo de trigo y la carretera ----
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2).translate(0, -0.02, 0), lam("ground", () => ({ map: rep(dryGrass(), 300, 300) })));
    ground.receiveShadow = true; R.add(ground);
    const fw = FIELD.x1 - FIELD.x0, fd = FIELD.z1 - FIELD.z0;
    const field = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd).rotateX(-Math.PI / 2).translate(0, 0.005, 0), lam("field", () => ({ map: rep(wheatGround(), fw / 4, fd / 4) })));
    field.receiveShadow = true; R.add(field);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(1600, ROAD.z1 - ROAD.z0).rotateX(-Math.PI / 2).translate(0, 0.01, (ROAD.z0 + ROAD.z1) / 2), lam("road", () => ({ map: rep(roadTex(), 1600 / 6, 1) })));
    road.receiveShadow = true; R.add(road);
    // el trigo: filas de espigas (planos con alfa) en las dos direcciones
    const rows: THREE.BufferGeometry[] = [], H = 0.95;
    const rowGeo = (len: number, along: "x" | "z", c: number, k: number) => {
      const g = new THREE.PlaneGeometry(len, H).translate(0, H / 2, 0);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / 6) + hh(k, 3));
      if (along === "z") g.rotateY(Math.PI / 2).translate(c, 0, (FIELD.z0 + FIELD.z1) / 2); else g.translate((FIELD.x0 + FIELD.x1) / 2, 0, c);
      return g;
    };
    let k = 0;
    for (let z = FIELD.z0 + 0.4; z < FIELD.z1; z += 0.8) rows.push(rowGeo(fw, "x", z + (hh(k, 1) - 0.5) * 0.2, k++));
    for (let x = FIELD.x0 + 0.6; x < FIELD.x1; x += 1.2) rows.push(rowGeo(fd, "z", x + (hh(k, 1) - 0.5) * 0.3, k++));
    const wheat = new THREE.Mesh(mergeGeometries(rows, false), new THREE.MeshBasicMaterial({ map: wheatRow(), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.86, 0.8) }));
    wheat.receiveShadow = true; wheat.layers.set(NOINK); R.add(wheat);

    const b = new Batch();
    // valla entre el campo y la carretera
    const post = lam("post", () => ({ color: "#7a5a3a" })), wire = lam("wire", () => ({ color: "#5a5a5a" }));
    for (let x = FIELD.x0; x <= FIELD.x1; x += 3) b.add(box(x - 0.06, x + 0.06, 0, 1.15, FENCE_Z - 0.06, FENCE_Z + 0.06), post);
    for (const y of [0.55, 0.85, 1.1]) b.add(box(FIELD.x0, FIELD.x1, y - 0.012, y + 0.012, FENCE_Z - 0.012, FENCE_Z + 0.012), wire);

    // ---- la granja (al sur de la carretera, mirando al norte) ----
    const wb = lam("weatherboard", () => ({ map: weatherboard() }));
    const front = new THREE.PlaneGeometry(12, 3.2).rotateY(Math.PI).translate(-40, 1.6, 55.99); // mira a -z
    b.add(front, wb);
    b.add(box(-46, -34, 0, 3.2, 56, 64), lam("wall", () => ({ color: "#e8dcbc" })));
    const iron = lam("iron", () => ({ map: rep(corrugated("#aeb4b8"), 4, 1), side: THREE.DoubleSide }));
    for (const s of [-1, 1]) {
      const m = new THREE.Matrix4().compose(V(-40, 4.2, 60 + s * 2.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(s * 0.5, 0, 0)), V(1, 1, 1));
      b.add(box(-6.5, 6.5, -0.07, 0.07, -2.6, 2.6), iron, m);
    }
    b.add(box(-46.4, -33.6, 2.9, 3.0, 53.6, 56), iron); // porche
    for (const x of [-45.8, -40, -34.2]) b.add(box(x - 0.07, x + 0.07, 0, 2.95, 53.7, 53.84), post);
    b.add(box(-38, -37.2, 3.4, 5.6, 61, 61.8), lam("chimney", () => ({ color: "#a85a3a" })));
    // depósito de agua sobre su soporte
    const tank = new THREE.CylinderGeometry(1.4, 1.4, 2.2, 32, 1, false).translate(-30.5, 4.1, 60);
    b.add(tank, lam("tankIron", () => ({ map: rep(corrugated("#b8bec2"), 6, 1) })));
    for (const [x, z] of [[-31.6, 59], [-29.4, 59], [-31.6, 61], [-29.4, 61]]) b.add(box(x - 0.08, x + 0.08, 0, 3.0, z - 0.08, z + 0.08), post);
    b.add(box(-31.8, -29.2, 2.9, 3.0, 58.8, 61.2), lam("stand", () => ({ map: rep(planksHD(), 1, 1) })));
    // molino de agua
    const steel = lam("millSteel", () => ({ color: "#7c8286" })), top = V(-25, 9.5, 60.5);
    for (const [x, z] of [[-26.3, 59.2], [-23.7, 59.2], [-26.3, 61.8], [-23.7, 61.8]]) b.add(rod(V(x, 0, z), top.clone().add(V((x + 25) * 0.12, 0, (z - 60.5) * 0.12)), 0.09), steel);
    for (const y of [2.5, 5, 7.5]) { const s = 1 - (y / 9.5) * 0.88, h = 1.3 * s + 0.16; b.add(box(-25 - h, -25 + h, y - 0.04, y + 0.04, 60.5 - h, 60.5 + h), steel); }
    this.fan = new THREE.Group(); this.fan.position.set(-25, 9.7, 60.0); R.add(this.fan);
    const bladeM = lam("blade", () => ({ color: "#dfe3e6" }));
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.3, 0.03).translate(0, 1.0, 0), bladeM); m.rotation.z = (i / 16) * Math.PI * 2; m.rotation.y = 0.0; m.castShadow = true; this.fan.add(m); }
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 1.8).translate(0, 0, 1.4), lam("vane", () => ({ color: "#c0353a" }))); vane.castShadow = true; this.fan.add(vane);
    // eucaliptos sueltos
    const bark = lam("bark", () => ({ color: "#d8d2c4" })), leaf = lam("leaf", () => ({ color: "#7d8c56" })), leaf2 = lam("leaf2", () => ({ color: "#6a7a4a" }));
    const r = rng(32);
    const tree = (x: number, z: number, s: number) => {
      b.add(rod(V(x, 0, z), V(x + 0.4 * s, 5.5 * s, z), 0.35 * s), bark);
      b.add(rod(V(x + 0.3 * s, 4 * s, z), V(x + 1.8 * s, 6.5 * s, z + 0.6 * s), 0.18 * s), bark);
      for (let i = 0; i < 6; i++) {
        const g = new THREE.IcosahedronGeometry(1.7 * s * (0.8 + 0.4 * r()), 1).scale(1.2, 0.7, 1.1)
          .translate(x + (r() - 0.3) * 2.8 * s, (5.8 + r() * 2.2) * s, z + (r() - 0.5) * 2.4 * s);
        b.add(g, i % 2 ? leaf : leaf2);
      }
    };
    for (const [x, z, s] of [[-52, 58, 1.2], [-20, 66, 1.0], [-58, 66, 1.3], [12, 62, 1.1], [40, 58, 0.9], [88, 30, 1.2], [92, -10, 1.0], [-92, 10, 1.1], [-96, -28, 1.3], [60, -60, 1.2], [-10, -62, 1.4], [150, 46, 1.2], [170, -30, 1.1], [210, 10, 1.4], [26, 56, 0.8]] as const) tree(x, z, s);
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = 140 + r() * 260; tree(Math.cos(a) * d, Math.sin(a) * d, 0.9 + r() * 0.6); }
    b.build(R);
    // colinas ocres al fondo
    const hills = new Batch();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + hh(i, 40) * 0.3, d = 620 + hh(i, 41) * 300, w = 140 + hh(i, 42) * 160;
      hills.add(new THREE.SphereGeometry(1, 24, 12).scale(w, 28 + hh(i, 43) * 40, w * 0.6).translate(Math.cos(a) * d, -6, Math.sin(a) * d),
        lam("hill" + (i % 3), () => ({ color: ["#b98a5a", "#a89a6a", "#c49a6a"][i % 3] })));
    }
    hills.build(R, false);

    // ---- la camioneta del ejército (frente a +x, centrada en su eje) ----
    this.truck = new THREE.Group(); R.add(this.truck);
    const olive = lam("olive", () => ({ color: "#86935a" })), dark = lam("truckDark", () => ({ color: "#2c2c2a" })), glass = lam("glass", () => ({ color: "#9cc8e0" }));
    const wood = lam("crateWood", () => ({ map: rep(planksHD(), 1, 1) }));
    const tb = new Batch();
    tb.add(box(-3.0, 3.0, 0.55, 0.85, -0.95, 0.95), dark);
    tb.add(box(0.6, 2.0, 0.85, 2.45, -0.95, 0.95), olive);          // cabina
    tb.add(box(1.95, 2.02, 1.6, 2.25, -0.8, 0.8), glass);          // parabrisas
    tb.add(box(0.75, 1.75, 1.7, 2.25, 0.96, 0.98), glass); tb.add(box(0.75, 1.75, 1.7, 2.25, -0.98, -0.96), glass);
    tb.add(box(2.0, 3.0, 0.85, 1.75, -0.7, 0.7), olive);           // capó
    tb.add(box(3.0, 3.08, 0.9, 1.65, -0.6, 0.6), dark);            // rejilla
    tb.add(box(-3.0, 0.55, 0.85, 1.15, -1.0, 1.0), olive);         // suelo de la caja
    for (const z of [-1.0, 0.95]) tb.add(box(-3.0, 0.55, 1.15, 1.7, z, z + 0.05), olive);
    tb.add(box(-3.0, -2.95, 1.15, 1.7, -1.0, 1.0), olive);
    for (const [x, z] of [[-2.3, -0.5], [-2.3, 0.4], [-1.6, -0.55]] as const) tb.add(box(x - 0.3, x + 0.3, 1.15, 1.55, z - 0.22, z + 0.22), wood);
    for (const [x, s] of [[2.25, 1], [-2.0, 1], [2.25, -1], [-2.0, -1]] as const) tb.add(box(x - 0.55, x + 0.55, 0.95, 1.05, s * 0.95, s * 1.15), olive); // guardabarros
    tb.build(this.truck);
    for (const [x, z] of [[2.25, 1.0], [2.25, -1.0], [-2.0, 1.0], [-2.0, -1.0]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.26, 20).rotateX(Math.PI / 2), dark); w.position.set(x, 0.46, z); w.castShadow = true; this.truck.add(w); this.wheels.push(w);
    }
    // caja de madera para el informe
    this.crate = new THREE.Mesh(box(-0.45, 0.45, 0, 0.8, -0.35, 0.35), wood); this.crate.position.set(-33, 0, 50.85); this.crate.castShadow = this.crate.receiveShadow = true; R.add(this.crate);
  }

  private shotSun(id: number, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    const s = SHOTS[id - 1];
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const S = SHOTS[id - 1], t = f / FPS, [L, K, kind] = PRESET[S.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    if (c.roll) cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = c.pos[1] > 12 ? 0.5 : 0.08; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    this.fog.near = c.pos[1] > 12 ? 220 : 140; this.fog.far = c.pos[1] > 12 ? 1500 : 1100;
    scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.quaternion.copy(cam.quaternion);
    const cp = kind === "golden" ? CLOUD_GOLD : CLOUD_DAY;
    this.cloudMats.forEach((m, i) => { m.map = cloudHD(i % 4, cp); });

    // ---- piezas móviles ----
    this.fan.rotation.z = -t * 2.2;
    const tx = truckX(f);
    this.truck.position.set(tx, 0, (ROAD.z0 + ROAD.z1) / 2 - 0.4);
    const roll = tx / 0.46;
    for (const w of this.wheels) w.rotation.y = 0, w.rotation.z = -roll;
    this.truck.visible = id === 5 || id === 6 || id === 11 || id === 12 || id === 14 || (id === 7 && f >= 996);
    this.crate.visible = id === 11 || id === 12;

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
    const shadow = (x: number, y: number, z: number, d: number, sc = 1) => { if (d < 60) blob(st, sunDir, x, y, z, sc); };
    const person = (w: Who) => {
      const y = w.y ?? 0;
      if (!visible(w.x, y + 1.1, w.z, 3.5)) return;
      const d = cam.position.distanceTo(this.v.set(w.x, y + 1.2, w.z)), [cw, ch, k] = tier(d), near = d < 16;
      const o2: FrontOpts = { ...w.opts, light, seed: w.opts.seed ?? (w.i * 5 + 3) % 7 + 1, blink: near ? lidAt(w.i) : 0 };
      if (!near) o2.expr = w.opts.expr === "shock" ? "shock" : "neutral";
      st.places.push({ key: `${w.key}|${JSON.stringify(o2)}`, x: w.x, y, z: w.z, size: [cw, ch, k], draw: (p) => bodyFront(p, w.o, o2) });
      if (w.opts.mode !== "sit") shadow(w.x, y, w.z, d);
    };
    /** emú en (x, z) que mira hacia la dirección del mundo (dx, dz) */
    const bird = (i: number, x: number, z: number, dx: number, dz: number, o: EmuOpts, y = 0) => {
      if (!visible(x, y + 0.9, z, 2.2)) return;
      const d = cam.position.distanceTo(this.v.set(x, y + 1, z)), [cw, ch, k] = tier(d), near = d < 16;
      const o2: EmuOpts = { ...o, seed: o.seed ?? (i % 5) + 1, blink: near ? lidAt(i + 500) : 0 };
      if (o2.ph !== undefined) o2.ph = Math.floor(o2.ph * 8) / 8;
      if (o2.peck !== undefined) o2.peck = Math.round(o2.peck * 6) / 6;
      if (!near) { o2.blink = 0; o2.look = 0; }
      const mirror = dx * right.x + dz * right.z < 0;
      st.places.push({ key: `emu|${JSON.stringify(o2)}`, x, y, z, mirror, size: [cw, ch, k], draw: (p) => emu(p, o2) });
      shadow(x, y, z, d, 1.1);
    };
    const ph = (i: number, hz: number) => ((((t * hz + hh(i, 4)) % 1) + 1) % 1);
    const peckAt = (i: number) => { const u = ph(i, 0.45); return u < 0.5 ? smooth(u / 0.18) * (1 - smooth((u - 0.32) / 0.18)) : 0; };
    /** emús picoteando en una zona del campo */
    const flock = (n: number, cx: number, cz: number, rad: number, seed: number) => {
      for (let i = 0; i < n; i++) {
        const a = hh(i, seed) * Math.PI * 2, r = rad * Math.sqrt(hh(i, seed + 1));
        const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, dir = hh(i, seed + 2) < 0.5 ? 1 : -1;
        bird(1000 + seed * 40 + i, x, z, dir, 0.2, { mode: "peck", peck: peckAt(1000 + seed * 40 + i), eye: "calm" });
      }
    };
    /** emús corriendo en línea recta de (x0, z0) en dirección (dx, dz) a v m/s desde el cuadro f0 */
    const runner = (i: number, x0: number, z0: number, dx: number, dz: number, v: number, f0: number, o: Partial<EmuOpts> = {}) => {
      const s = Math.max(0, (f - f0) / FPS) * v;
      bird(i, x0 + dx * s, z0 + dz * s, dx, dz, { mode: "run", ph: ph(i, v * 0.55), eye: "wide", ...o });
    };
    /** la ametralladora: tarjeta de perfil; apunta a -z en el mundo; jam = atascada; el fogonazo si dispara */
    const gunAt = (x: number, z: number, jam: number, fire: boolean) => {
      const flip = -right.z < 0; // -z hacia la izquierda de la pantalla: se dibuja al revés
      st.fx.push({ key: `lewis${flip}${jam}`, cw: 512, ch: 256, draw: (p) => lewis(p, flip, jam), x, y: 0, z, w: 1.3, h: 0.65 });
      const s = flip ? -1 : 1, mx = x + right.x * 0.62 * s, mz = z + right.z * 0.62 * s;
      if (fire && f % 3 !== 2) {
        const k = (f * 7) % 5;
        st.fx.push({ key: `flash${k}`, cw: 256, ch: 256, draw: (p) => flash(p, k), x: mx, y: 0.17, z: mz, w: 0.34, h: 0.34 });
      }
      if (fire) for (let j = 0; j < 3; j++) {
        const u = ((f * 0.06 + j / 3) % 1);
        st.fx.push({ key: `puff${Math.floor(u * 6)}`, cw: 256, ch: 256, draw: (p) => fxPuff(p, Math.floor(u * 6) / 6), x: mx + right.x * s * 0.2 * u, y: 0.3 + 0.4 * u, z: mz + right.z * s * 0.2 * u - 0.05, w: 0.25 + 0.35 * u, h: 0.25 + 0.35 * u, soft: true });
      }
    };
    const casingsFall = (x: number, z: number, n: number) => {
      for (let j = 0; j < n; j++) {
        const u = ((f * 0.21 + j / n) % 1), a = hh(j, 70) * 2 - 1;
        st.fx.push({ key: "casing", cw: 64, ch: 32, draw: casing, x: x + 0.15 + 0.25 * u + a * 0.06, y: 0.42 - 0.42 * u * u + 0.1 * u, z: z + 0.25 + 0.35 * u, w: 0.07, h: 0.035 });
      }
    };
    const dustAt = (x: number, z: number, n: number, seed: number, size = 1) => {
      for (let j = 0; j < n; j++) {
        const u = ((t * 1.4 + j / n + hh(seed, j)) % 1);
        st.fx.push({ key: `dust${Math.floor(u * 6)}`, cw: 256, ch: 256, draw: (p) => dust(p, Math.floor(u * 6) / 6), x: x - u * 1.2 * size, y: 0.05 + 0.4 * u * size, z: z + (hh(j, seed) - 0.5) * 0.8, w: (0.6 + 0.9 * u) * size, h: (0.6 + 0.9 * u) * size, soft: true });
      }
    };
    const gunner = (expr: Expr) => person({ o: SOLDIER(0), x: GUN.x + 0.05, z: GUN.z + 0.35, i: 1, key: "gunner", opts: { mode: "sit", expr, facing: 0 } });
    const inTruck = (lean = 0) => {
      const y = 1.15;
      person({ o: SOLDIER(0), x: tx - 2.3, y, z: 46.1, i: 1, key: "tA", opts: { mode: "stand", expr: "neutral", facing: 0, tilt: lean } });
      person({ o: SOLDIER(1), x: tx - 1.4, y, z: 47.0, i: 2, key: "tB", opts: { mode: "stand", expr: "smile", facing: 0, tilt: lean } });
      person({ o: MAJOR, x: tx - 0.3, y, z: 46.4, i: 3, key: "tMaj", opts: { mode: "stand", expr: "grin", facing: 1, tilt: lean } });
    };

    if (id === 1) {
      const lost = f >= 176;
      gunner(lost ? "dazed" : firing(f) ? "stern" : "neutral");
      gunAt(GUN.x + 0.12, GUN.z - 0.55, 0, firing(f));
      if (firing(f)) casingsFall(GUN.x + 0.1, GUN.z - 0.55, 4);
      bird(1, 9.4, 39.55, 0, 1, { mode: f > 150 && f < 176 ? "peck" : "stand", peck: peckAt(1), eye: lost ? "happy" : "smug", look: 0.6 });
      flock(10, 6, 30, 6, 1);
    }
    if (id === 2) {
      const wave = f > 230 && f < 300 ? 0.5 + 0.5 * Math.sin(t * 9) : undefined;
      person({ o: FARMER, x: -30, z: 38.6, i: 11, key: "farmer", opts: { mode: "stand", expr: f > 260 ? "grin" : "smile", facing: 0, wave } });
      person({ o: FARMWIFE, x: -33.5, z: 52.6, i: 12, key: "wife", opts: { mode: "stand", expr: "smile", facing: 0 } });
      person({ o: { ...FARMER2, build: "kid" }, x: -26.4, z: 52.0, i: 13, key: "boy", opts: { mode: "stroll", phase: ph(13, 1.6), expr: "laugh", facing: 0 } });
    }
    if (id === 3) {
      // la manada: entra por el este y corre hacia el trigo (-x)
      for (let i = 0; i < 110; i++) {
        const x0 = 150 + 150 * hh(i, 31), z0 = -40 + 55 * hh(i, 32), v = 5 + 2.5 * hh(i, 33);
        runner(2000 + i, x0, z0, -1, 0.08 * (hh(i, 34) - 0.5), v, 355, { eye: "calm" });
      }
    }
    if (id === 4) {
      bird(41, 70.4, 0.4, -1, 0, { mode: "peck", peck: peckAt(41), eye: f > 590 ? "smug" : "calm" });
      bird(42, 71.7, -1.0, 1, 0, { mode: "peck", peck: peckAt(42), eye: "calm" });
      bird(43, 69.4, -1.3, 1, 0, { mode: f > 587 ? "run" : "peck", ph: ph(43, 2.2), peck: peckAt(43), eye: "happy" });
    }
    if (id === 5) {
      const help = f < 760;
      person({ o: FARMER, x: -24, z: 51.4, i: 51, key: "f1", opts: { mode: "stand", expr: help ? "nervous" : "relief", facing: -1, wave: help ? 0.5 + 0.5 * Math.sin(t * 10) : undefined } });
      person({ o: FARMER2, x: -22.6, z: 52.2, i: 52, key: "f2", opts: { mode: "stand", expr: help ? "nervous" : "relief", facing: -1, wave: help ? 0.5 + 0.5 * Math.sin(t * 10 + 1) : undefined } });
      inTruck();
      const moving = f < 790;
      st.fx.push({ key: `lewis${-right.z < 0}0`, cw: 512, ch: 256, draw: (p) => lewis(p, -right.z < 0, 0), x: tx - 2.5, y: 1.55, z: 46.6, w: 1.1, h: 0.55 });
      st.fx.push({ key: `lewis${-right.z < 0}0`, cw: 512, ch: 256, draw: (p) => lewis(p, -right.z < 0, 0), x: tx - 1.7, y: 1.55, z: 47.5, w: 1.1, h: 0.55 });
      if (moving) dustAt(tx - 3.2, 47, 5, 5, 1.2);
    }
    if (id === 6) {
      person({ o: MAJOR, x: -36.5, z: 50.3, i: 3, key: "major6", opts: { mode: "stand", expr: f < 856 ? "smile" : "grin", facing: 0, headTilt: f < 856 ? 0 : 4 } });
    }
    if (id === 7) {
      if (f < 996) {
        // grupo picoteando; en «quietos» se separan en cuatro grupitos que salen corriendo
        const dirs = [0.4, 2.0, 3.6, 5.1];
        for (let i = 0; i < 16; i++) {
          const a = hh(i, 61) * Math.PI * 2, r = 4 * Math.sqrt(hh(i, 62)), x0 = 20 + Math.cos(a) * r, z0 = 8 + Math.sin(a) * r;
          const g = i % 4, f0 = 935 + g * 9 + Math.floor(hh(i, 63) * 6);
          if (f < f0) bird(3000 + i, x0, z0, hh(i, 64) < 0.5 ? 1 : -1, 0, { mode: "peck", peck: peckAt(3000 + i), eye: f > 926 ? "wide" : "calm" });
          else runner(3000 + i, x0, z0, Math.cos(dirs[g]), Math.sin(dirs[g]), 7.5, f0, { eye: "wide" });
        }
        for (const [k, x, z] of [[0, 9, 25], [1, 11, 26]] as const) person({ o: { ...SOLDIER(k + 1), rifle: true }, x, z, i: 70 + k, key: `s7${k}`, opts: { mode: "stand", expr: f > 940 ? "shock" : "stern", facing: 1 } });
      } else {
        // el corredor a 50 km/h por la carretera, y dos detrás
        runner(3100, 69.6, 47, -1, 0, 13.9, 996, { eye: "smug" });
        runner(3101, 73.5, 47.9, -1, 0, 13.6, 996, { eye: "wide" });
        runner(3102, 77.0, 46.2, -1, 0, 13.5, 996, { eye: "wide" });
        const ex0 = 69.6 - 13.9 * ((f - 996) / FPS);
        dustAt(ex0 + 0.6, 47, 3, 7, 0.7);
      }
    }
    if (id === 8) {
      const jam = f >= F_JAM;
      gunner(jam ? (f < F_JAM + 20 ? "shock" : "dazed") : firing(f) ? "stern" : "neutral");
      gunAt(GUN.x + 0.12, GUN.z - 0.55, jam ? 1 : 0, firing(f));
      if (firing(f)) casingsFall(GUN.x + 0.1, GUN.z - 0.55, 4);
      if (jam) {
        for (let j = 0; j < 4; j++) { const u = (((f - F_JAM) * 0.03 + j / 4) % 1); st.fx.push({ key: `puff${Math.floor(u * 6)}`, cw: 256, ch: 256, draw: (p) => fxPuff(p, Math.floor(u * 6) / 6), x: GUN.x + 0.1, y: 0.45 + 0.7 * u, z: GUN.z - 0.6, w: 0.4 + 0.5 * u, h: 0.4 + 0.5 * u, soft: true }); }
        const u = ((f - F_JAM) % 12) / 12;
        st.fx.push({ key: `stars${Math.floor(u * 6)}`, cw: 256, ch: 256, draw: (p) => fxStars(p, Math.floor(u * 6) / 6), x: GUN.x + 0.05, y: 1.05, z: GUN.z + 0.35, w: 0.6, h: 0.35, soft: true });
      }
      for (let i = 0; i < 8; i++) runner(3200 + i, -10 - 12 * hh(i, 81), 22 + 8 * hh(i, 82), 1, -0.1, 7 + 2 * hh(i, 83), 1066, { eye: "happy" });
    }
    if (id === 9) {
      const fire = f >= 1166 && f < 1240;
      gunner(f > 1250 ? "dazed" : "stern");
      gunAt(GUN.x + 0.12, GUN.z - 0.55, 0, fire);
      if (fire) casingsFall(GUN.x + 0.1, GUN.z - 0.55, 6);
      const n = Math.round(30 + 170 * smooth((f - 1166) / 90));
      st.fx.push({ key: `pile${Math.round(n / 10)}`, cw: 256, ch: 256, draw: (p) => casingPile(p, Math.round(n / 10) * 10), x: GUN.x + 0.45, y: 0.012, z: GUN.z + 0.25, w: 0.55, h: 0.55, flat: true, rot: 0.3 });
      for (let i = 0; i < 6; i++) runner(3300 + i, 18 + 10 * hh(i, 91), 31 + 4 * hh(i, 92), -1, 0, 6 + 2 * hh(i, 93), 1162 + i * 12, { eye: "smug" });
    }
    if (id === 10) {
      for (let k = 0; k < 3; k++) {
        const z = 28.5 + 1.0 * (t - 1288 / FPS) + (k === 1 ? 0.6 : 0);
        person({ o: k === 2 ? MAJOR : { ...SOLDIER(k), rifle: true }, x: -3.4 + k * 1.3, z, i: 100 + k, key: `m10${k}`, opts: { mode: "march", phase: ph(100 + k, 1.4), expr: "stern", facing: 0 } });
      }
      flock(6, -6, 18, 5, 3);
    }
    if (id === 11 || id === 12) {
      if (id === 11) {
        const show = f < 1428 ? 0 : f < 1446 ? 1 : f < 1458 ? 2 : 3;
        st.fx.push({ key: `report${show}`, cw: 512, ch: 640, draw: (p) => report(p, show), x: -33, y: 0.806, z: 50.85, w: 0.5, h: 0.62, flat: true, rot: 0.06 });
      } else {
        const talk = Math.floor(f / 4) % 3;
        person({ o: MAJOR, x: -36.5, z: 50.3, i: 3, key: "major12", opts: { mode: "stand", expr: talk === 0 ? "shout" : talk === 1 ? "stern" : "nervous", facing: 0, wave: 0.5 + 0.5 * Math.sin(t * 5) } });
      }
    }
    if (id === 13) {
      const x = 4.6 - (2.6 * (f - 1534)) / 87;
      bird(130, x, 36, -1, 0, { mode: "run", ph: ph(130, 1.1), eye: f >= 1601 ? "happy" : "smug", helmet: true, look: 0.4 });
      for (const f0 of [1569, 1574, 1580, 1586, 1592, 1597]) if (f >= f0 && f < f0 + 3) {
        const k = (f0 * 3) % 5;
        st.fx.push({ key: `flash${k}`, cw: 256, ch: 256, draw: (p) => flash(p, k), x: x - 0.42 + hh(f0, 1) * 0.12, y: 1.62 + hh(f0, 2) * 0.12, z: 36.1, w: 0.22, h: 0.22 });
      }
      flock(4, -2, 30, 4, 5);
    }
    if (id === 14) {
      inTruck(0);
      dustAt(tx - 3.2, 47, 6, 9, 1.5);
    }
    if (id === 15) {
      bird(151, -39.6, 42.9, 1, 0.2, { mode: "stand", eye: "calm" });
      bird(152, -41.1, 43.4, 1, 0.2, { mode: "stand", eye: "smug" });
      bird(153, -42.6, 42.6, 1, 0.3, { mode: "peck", peck: peckAt(153), eye: "calm" });
    }
    if (id === 16) {
      st.fx.push({ key: "sign", cw: 512, ch: 768, draw: emuSign, x: 19.6, y: 0, z: 50.8, w: 1.0, h: 1.5 });
      const x = 20.9 - 1.2 * ((f - 1746) / FPS);
      bird(161, x, 52.7, -1, 0, { mode: "run", ph: ph(161, 0.9), eye: "smug", look: 0.5 });
    }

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
      if (!visible(p.x, p.y, p.z, Math.max(p.w, p.h))) continue;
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
    void clamp01;
    return focus;
  }
}
