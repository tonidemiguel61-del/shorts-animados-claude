// El barrio del puerto de Boston en 1919, un solo mundo three.js posado por cuadro (función pura de toma + cuadro).
// Calle a lo largo de x (z = -7..8) con almacenes de ladrillo a los dos lados, la vía elevada encima, el solar del
// tanque al sur (centro en TANK) y el puerto detrás (z > QUAY_Z). La ola es una malla que se recalcula cada cuadro
// con molassesAt(r, a) desde el centro del tanque. Personajes: tarjetas planas iluminadas (troop.ts).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pen, bodyFront, Outfit, Expr, SKINS, FrontOpts, fxPuff, fxPlank } from "./toon";
import { Pool, Actor, Fx, Stage, tier, light2D, blob, BODY } from "./troop";
import { NOINK } from "./ink";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { cloudHD, rep, ctex, facadeHD, cobbleHD, stoneHD, planksHD, grassHD, brick, rng, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { FPS, SHOTS, TANK, STREET, EL, QUAY_Z, camAt, smooth, clamp01, molassesAt, Light, F_BURST } from "./story";

// ---------------- luz por toma ----------------
const WINTER: LightPreset = { ...LIGHTS.day, el: 52, lit: [1.5, 1.48, 1.44], shade: [0.48, 0.46, 0.48], lift: [0.08, 0.08, 0.1],
  charTint: [0.97, 0.96, 1.0], sunCol: "#f4f6ff", sky: "#e2ecf8", fog: "#c9d6e6" };
const WINTER_LOOK: WorldLook = { ...LOOK.day, sky: { c: ["#d6e0ec", "#c3d4ea", "#a4c0e4", "#8aaedd", "#6f98d2"], e: [0, 3, 8, 16, 40] }, sat: 0.92 };
const PRESET: Record<Light, [LightPreset, WorldLook, "day" | "golden"]> = {
  winter: [WINTER, WINTER_LOOK, "day"],
  summer: [LIGHTS.day, LOOK.day, "day"],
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

// ---------------- geometría estática agrupada por material ----------------
class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const x = (geo.index ? geo.toNonIndexed() : geo.clone());
    for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv"].includes(k)) x.deleteAttribute(k);
    if (!x.attributes.uv) x.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat); if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D) {
    const out: THREE.Mesh[] = [];
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh); out.push(mesh);
    }
    this.g.clear();
    return out;
  }
}
/** caja con uv en metros / tile */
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
/** fachada plana con textura completa (u 0..1, v 0..1), normal hacia +z local */
const facadeQuad = (w: number, h: number) => new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0);

// ---------------- texturas pintadas propias ----------------
const steelTex = (brown: boolean) => ctex(brown ? "tankBrown" : "tankGrey", 4096, 512, (g, r) => {
  const W = 4096, H = 512;
  const base = brown ? "#9a5c38" : "#a3abb0", seam = brown ? "#6e3c20" : "#7a838a", rivet = brown ? "#5a3018" : "#5e666c";
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H; const gr = g.createRadialGradient(x, y, 0, x, y, 30 + r() * 80);
    gr.addColorStop(0, brown ? "rgba(40,20,8,0.10)" : "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - 120, y - 120, 240, 240); }
  // anillos de chapa (7) y juntas verticales cada 1/48, escalonadas
  const rows = 7;
  for (let k = 0; k <= rows; k++) {
    const y = (k * H) / rows;
    g.fillStyle = seam; g.fillRect(0, y - 2, W, 4);
    for (let x = 6; x < W; x += 13) { g.fillStyle = rivet; g.beginPath(); g.arc(x, y + 7, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(x + 6, y - 7, 2.6, 0, 7); g.fill(); }
  }
  for (let k = 0; k < rows; k++) for (let j = 0; j < 48; j++) {
    const x = ((j + (k % 2) * 0.5) * W) / 48, y0 = (k * H) / rows, y1 = ((k + 1) * H) / rows;
    g.fillStyle = seam; g.fillRect(x - 1.5, y0, 3, y1 - y0);
    for (let y = y0 + 8; y < y1 - 4; y += 11) { g.fillStyle = rivet; g.beginPath(); g.arc(x - 6, y, 2.4, 0, 7); g.fill(); g.beginPath(); g.arc(x + 6, y, 2.4, 0, 7); g.fill(); }
  }
  // goteras: chorretones de melaza bajo las juntas (en el gris se ven; en el marrón casi no)
  const drips = [0.47, 0.5, 0.5547, 0.58, 0.62, 0.36, 0.71, 0.18, 0.86];
  for (const u of drips) for (let k = 0; k < 3; k++) {
    const x = u * W + (r() - 0.5) * 40, y0 = H * (0.25 + r() * 0.45), len = H - y0;
    g.strokeStyle = brown ? "rgba(70,34,12,0.35)" : "rgba(92,48,18,0.85)"; g.lineWidth = 5 + r() * 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + 4, y0 + len * 0.3, x - 4, y0 + len * 0.6, x + (r() - 0.5) * 6, H); g.stroke();
  }
  if (!brown) { // letrero
    g.fillStyle = "rgba(245,240,226,0.95)"; g.font = "bold 92px Arial Black, Arial"; g.textAlign = "center"; g.fillText("MELAZA", 0.43 * W, 0.42 * H);
  } else {
    g.fillStyle = "rgba(242,226,196,0.9)"; g.font = "bold 92px Arial Black, Arial"; g.textAlign = "center"; g.fillText("MELAZA", 0.43 * W, 0.42 * H);
  }
  // el cilindro tiene v=0 abajo: el canvas se dibuja de arriba (v=1) hacia abajo, ya está bien con flipY
});
const dirtTex = () => ctex("lotDirt", 512, 512, (g, r) => {
  g.fillStyle = "#a08a6c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,72,56,0.35)" : "rgba(170,150,120,0.3)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 7, 1 + r() * 3, 0, 0, 6.3); g.fill(); }
});
const carTex = () => ctex("elCar", 1024, 256, (g) => {
  g.fillStyle = "#2f6a4a"; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#e8c45a"; g.fillRect(0, 196, 1024, 10); g.fillRect(0, 30, 1024, 8);
  for (let i = 0; i < 9; i++) { const x = 40 + i * 108; g.fillStyle = "#f4efe2"; g.fillRect(x - 4, 60, 78, 96); const gg = g.createLinearGradient(x, 64, x + 70, 150); gg.addColorStop(0, "#9fd4f2"); gg.addColorStop(1, "#4a86bf"); g.fillStyle = gg; g.fillRect(x, 64, 70, 88); }
  g.fillStyle = "#f4efe2"; g.font = "bold 30px Arial"; g.fillText("ATLANTIC AVE", 380, 236);
});
const skylineTex = (k: number) => ctex("sky" + k, 256, 512, (g, r) => {
  const cols = ["#b9a596", "#a98d80", "#c4b5a3", "#9e8b8b"];
  g.fillStyle = cols[k % 4]; g.fillRect(0, 0, 256, 512);
  for (let y = 24; y < 500; y += 40) for (let x = 16; x < 240; x += 40) { g.fillStyle = r() < 0.15 ? "#f3dc9a" : "#5d6f88"; g.fillRect(x, y, 20, 26); }
});
const waterTex = () => ctex("harborWater", 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,255,255,0.0)";
  for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, w = 20 + r() * 50; g.strokeStyle = "rgba(170,190,215,0.9)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke(); }
});

// ---------------- tarjetas pintadas (efectos) ----------------
const dropDraw = (p: Pen) => { // 64 x 96, gota de melaza
  p.poly([[32, 6], [46, 46], [50, 66], [32, 90], [14, 66], [18, 46]], "#5a2a0e", 4);
  p.stroke([[26, 52], [24, 66]], 5, "rgba(255,220,170,0.7)");
};
const jetDraw = (p: Pen) => { // 256 x 128: chorro horizontal que sale de un agujero (a la izquierda) y cae
  p.line([[10, 30], [80, 34], [150, 52], [210, 90], [236, 124]], "#5a2a0e", 14);
};
const smellDraw = (p: Pen, t: number) => { // 256 x 256: tres líneas onduladas de olor que suben
  for (let k = 0; k < 3; k++) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 14; i++) { const y = 230 - i * 15, x = 70 + k * 58 + Math.sin(i * 0.8 + t * 5 + k) * 12; pts.push([x, y]); }
    p.line(pts, "#f0b45a", 9);
  }
};
const snowDraw = (p: Pen) => { // 256 x 128 mancha de nieve en el suelo
  const g = p.g; g.fillStyle = "rgba(250,252,255,0.95)";
  for (const [x, y, rx, ry] of [[128, 64, 110, 40], [70, 70, 60, 30], [190, 60, 56, 28]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
};
/** tarro de miel/melaza con cuchara (jarra de la comparación): warm = templada y corre; cold = fría y quieta */
const honeyJar = (p: Pen, warm: boolean, t: number) => { // 512 x 640
  const g = p.g;
  // cuchara levantada sobre el tarro
  const spoonY = warm ? 120 : 210;
  // tarro de vidrio
  const jar: [number, number][] = [[120, 300], [392, 300], [410, 600], [102, 600]];
  p.poly(jar, "#e3f1f4", 8);
  p.clip(jar, () => { p.poly([[90, warm ? 400 : 380], [430, warm ? 392 : 380], [430, 620], [90, 620]], warm ? "#c7741e" : "#6b3410", 0); });
  p.poly(jar, null, 8);
  p.poly([[112, 270], [400, 270], [400, 300], [112, 300]], "#c9a57a", 6);
  g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(150, 330, 16, 220);
  if (warm) {
    // el hilo de miel cae de la cuchara al tarro y ondula
    const sway = Math.sin(t * 6) * 8;
    p.line([[250, spoonY + 40], [252 + sway, 260], [256, 395]], "#e08a2a", 16);
    p.ell(256, 398, 26, 8, "#e08a2a", 0);
    p.band([[250, spoonY], [250, spoonY - 110]], "#cfd4d8", 16, 5, "round");
    p.ell(250, spoonY + 18, 40, 26, "#cfd4d8", 6);
    p.ell(250, spoonY + 30, 26, 14, "#e08a2a", 0);
    for (let k = 0; k < 3; k++) { const y0 = 230 + ((t * 60 + k * 40) % 120); p.arc(120 + k * 18, 640 - y0 - 330, 10, 16, 180, 360, 6, "rgba(255,170,80,0.9)"); }
    // sol pequeño: templada
    p.ell(440, 110, 36, 36, "#ffcc4a", 6);
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; p.stroke([[440 + 50 * Math.cos(a), 110 + 50 * Math.sin(a)], [440 + 66 * Math.cos(a), 110 + 66 * Math.sin(a)]], 8, "#ffb02a"); }
  } else {
    // la cuchara se queda clavada de pie, la melaza no se mueve
    p.band([[262, 400], [300, 150]], "#cfd4d8", 16, 5, "round");
    p.ell(258, 402, 30, 12, "#5a2a0e", 0);
    // escarcha y copo: fría
    g.fillStyle = "rgba(220,240,255,0.75)";
    for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(110 + (k * 23) % 300, 300 + (k * 37) % 290, 6 + (k % 3) * 3, 0, 7); g.fill(); }
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; p.stroke([[440, 110], [440 + 52 * Math.cos(a), 110 + 52 * Math.sin(a)]], 9, "#6fb6ea"); }
    p.ell(440, 110, 10, 10, "#6fb6ea", 0);
  }
};

// ---------------- reparto ----------------
const coat = ["#3f5f8a", "#7a3b3b", "#4d6a3c", "#6b5a3a", "#2f4f5a", "#5a4a7a", "#8a6a3a"];
const man = (v: number, extra: Partial<Outfit> = {}): Outfit => ({ jacket: coat[v % 7], pants: v % 2 ? "#3b3f52" : "#4a4038", boots: "#2e2420",
  hat: v % 3 === 0 ? "tophat" : "cap", cap: ["#4a4a52", "#6b5a44", "#3a4a5a"][v % 3], skin: SKINS[v % 4], moustache: v % 4 === 1 ? "#4a3426" : undefined, ...extra });
const woman = (v: number, extra: Partial<Outfit> = {}): Outfit => ({ jacket: coat[(v + 3) % 7], pants: "#3b3f52", boots: "#3a2a20", hat: "bonnet",
  dress: ["#8a4a5a", "#4a6a8a", "#6a7a4a", "#9a6a3a"][v % 4], skin: SKINS[(v + 1) % 4], ...extra });
const kid = (v: number, extra: Partial<Outfit> = {}): Outfit => ({ jacket: ["#c0603a", "#3a7ab0", "#d9a441"][v % 3], pants: "#3b4a6a", boots: "#2e2420",
  hat: "cap", cap: ["#3a4a5a", "#8a3a3a"][v % 2], build: "kid", skin: SKINS[v % 4], ...extra });
const PAINTER: Outfit = { jacket: "#d8d2c2", pants: "#5a6a8a", boots: "#3a2a20", hat: "cap", cap: "#d8d2c2", skin: SKINS[1], moustache: "#3a2a1a" };
const SUMMER_LADY: Outfit = { jacket: "#e8b0a0", pants: "#3b3f52", boots: "#6a4a3a", hat: "bonnet", dress: "#7ab0c8", skin: SKINS[0] };
const STROLLER: Outfit = { jacket: "#4a5a7a", pants: "#3b3f52", boots: "#2e2420", hat: "tophat", skin: SKINS[0], moustache: "#5a3a26" };

type Who = { o: Outfit; x: number; z: number; opts: FrontOpts; key: string; y?: number; i: number };

// ---------------- mundo ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private fog = new THREE.Fog("#c9d6e6", 120, 900);
  private clouds: THREE.Mesh[] = []; private cloudMats: THREE.MeshBasicMaterial[] = [];
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  // piezas que cambian
  private tank: THREE.Mesh; private tankPaint: THREE.Mesh; private tankRoof: THREE.Mesh; private paintPlane = new THREE.Plane(V(-1, 0, 0), 0);
  private panels: THREE.Mesh[] = []; private rivets: THREE.Mesh[] = [];
  private wave: THREE.Mesh; private waveGeo: THREE.BufferGeometry; private waveR0: Float32Array; private waveBase: Float32Array;
  private water: THREE.Mesh; private waterMat: THREE.MeshLambertMaterial;
  private elevated: THREE.Group; private cars: THREE.Group[] = [];
  private lot: THREE.Mesh; private park: THREE.Mesh;
  private lastWave = NaN;

  constructor() {
    const R = this.root;
    // cielo pintado por elevación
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
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + hh(i, 20), d = 700 + hh(i, 21) * 600, w = 170 + hh(i, 23) * 150;
      const mat = new THREE.MeshBasicMaterial({ map: cloudHD(i % 4), color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.position.set(Math.cos(a) * d, 130 + hh(i, 22) * 280, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); this.cloudMats.push(mat); R.add(m);
    }

    // ---- suelo ----
    const b = new Batch();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2).translate(0, -0.02, -200), lam("ground", () => ({ map: rep(dirtTex(), 200, 200), color: "#b8a890" })));
    ground.receiveShadow = true; R.add(ground);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(600, STREET.z1 - STREET.z0).rotateX(-Math.PI / 2).translate(0, 0, (STREET.z0 + STREET.z1) / 2),
      lam("street", () => ({ map: rep(cobbleHD(), 600 / 8, (STREET.z1 - STREET.z0) / 8) })));
    street.receiveShadow = true; R.add(street);
    const walk = lam("walk", () => ({ map: rep(stoneHD("walkHD"), 1, 1) }));
    b.add(box(-300, 300, 0, 0.16, STREET.z0 - 3.2, STREET.z0, 3), walk);
    b.add(box(-300, -20, 0, 0.16, STREET.z1, STREET.z1 + 3, 3), walk);
    b.add(box(20, 300, 0, 0.16, STREET.z1, STREET.z1 + 3, 3), walk);
    this.lot = new THREE.Mesh(new THREE.PlaneGeometry(40, QUAY_Z - STREET.z1).rotateX(-Math.PI / 2).translate(0, 0.01, (STREET.z1 + QUAY_Z) / 2), lam("lot", () => ({ map: rep(dirtTex(), 8, 8) })));
    this.lot.receiveShadow = true; R.add(this.lot);
    this.park = new THREE.Mesh(this.lot.geometry, lam("park", () => ({ map: rep(grassHD(), 8, 8) })));
    this.park.receiveShadow = true; this.park.visible = false; R.add(this.park);

    // ---- almacenes de ladrillo ----
    const r = rng(7);
    const WALLS = [{ wall: "#b85a3a", shutter: "#2f4f3a", brick: true }, { wall: "#b85a3a", shutter: "#5a2a2a", brick: true }, { wall: "#d9c09a", shutter: "#2f5f6a" }, { wall: "#c99a6a", shutter: "#3f4f6a" }];
    const roofM = lam("roofSnow", () => ({ color: "#e9eef2" }));
    const corniceM = lam("cornice", () => ({ color: "#e6dccb" }));
    const sideM = lam("sideBrick", () => ({ map: rep(brick(), 1, 1) }));
    const awnCols = ["#c0353a", "#2f6a4a", "#d9a441", "#3f6fb5"];
    const building = (x: number, front: number, dir: 1 | -1, w: number, h: number, d: number, si: number) => {
      const st = WALLS[si % WALLS.length];
      const fm = lam(`fac${si}_${w}_${h}`, () => ({ map: facadeHD(`b${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
      const m = new THREE.Matrix4().makeRotationY(dir > 0 ? 0 : Math.PI).setPosition(x, 0, front);
      b.add(facadeQuad(w, h), fm, m);
      const zb = front - dir * d, z0 = Math.min(front, zb), z1 = Math.max(front, zb);
      b.add(box(x - w / 2, x + w / 2, 0, h, z0 + (dir > 0 ? 0 : 0.01), z1 - (dir > 0 ? 0.01 : 0), 3), sideM);
      b.add(box(x - w / 2 - 0.15, x + w / 2 + 0.15, h, h + 0.12, z0 - 0.15, z1 + 0.15), roofM);
      b.add(box(x - w / 2 - 0.25, x + w / 2 + 0.25, h - 0.6, h + 0.5, dir > 0 ? front - 0.05 : front - 0.35, dir > 0 ? front + 0.35 : front + 0.05), corniceM);
      if (si % 3 !== 2) { // toldo de tienda en la planta baja
        const am = lam("awn" + (si % 4), () => ({ color: awnCols[si % 4], side: THREE.DoubleSide }));
        const g = new THREE.PlaneGeometry(w * 0.8, 1.6).rotateX(-Math.PI / 2 + 0.5).translate(0, 3.1, 0.7);
        b.add(g, am, m);
      }
    };
    const row = (front: number, dir: 1 | -1, x0: number, x1: number, skip?: [number, number]) => {
      let x = x0;
      while (x < x1) {
        const w = [10, 13, 16][Math.floor(r() * 3)], h = [10.4, 13.2, 16][Math.floor(r() * 3)];
        const cx = x + w / 2;
        if (!skip || cx + w / 2 < skip[0] || cx - w / 2 > skip[1]) building(cx, front, dir, w, h, 14, Math.floor(r() * 4));
        x += w + 0.05;
      }
    };
    row(STREET.z0 - 3.2, 1, -260, 260);
    row(STREET.z1 + 3, -1, -260, 260, [-21, 21]);
    // segunda fila al norte y la ciudad al fondo
    const far = new Batch();
    for (let i = 0; i < 140; i++) {
      const x = -320 + (i % 28) * 24 + hh(i, 1) * 6, z = -40 - Math.floor(i / 28) * 34 - hh(i, 2) * 10, h = 14 + hh(i, 3) * 26, w = 16 + hh(i, 4) * 8;
      far.add(box(x - w / 2, x + w / 2, 0, h, z - 14, z, 0), lam("skyl" + (i % 4), () => ({ map: skylineTex(i % 4) })));
      far.add(box(x - w / 2, x + w / 2, h, h + 0.2, z - 14, z), roofM);
    }
    // muelles al este y oeste del solar (entre la calle y el agua)
    for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) {
      const x = sx * (30 + k * 18), w = 14, h = 7 + hh(k + sx, 9) * 4;
      far.add(box(x - w / 2, x + w / 2, 0, h, STREET.z1 + 20, QUAY_Z - 4, 0), lam("whs" + (k % 4), () => ({ map: skylineTex(k % 4) })));
      far.add(box(x - w / 2, x + w / 2, h, h + 0.2, STREET.z1 + 20, QUAY_Z - 4), roofM);
    }
    // muelle de piedra y agua
    b.add(box(-400, 400, -2, 0.1, QUAY_Z - 1, QUAY_Z, 2), lam("quay", () => ({ map: rep(stoneHD("quayHD"), 1, 1) })));
    this.waterMat = lam("water", () => ({ map: rep(waterTex(), 60, 40), color: "#3f7fae" }));
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).rotateX(-Math.PI / 2).translate(0, -1.5, QUAY_Z + 350), this.waterMat);
    this.water.receiveShadow = true; R.add(this.water);
    // barcos sencillos en el puerto
    for (let k = 0; k < 5; k++) {
      const x = -120 + k * 60 + hh(k, 5) * 20, z = QUAY_Z + 18 + hh(k, 6) * 40, L = 22 + hh(k, 7) * 12;
      far.add(box(x - L / 2, x + L / 2, -1.6, 1.6, z - 3, z + 3), lam("hull" + (k % 2), () => ({ color: k % 2 ? "#3a3a44" : "#7a2a2a" })));
      far.add(box(x - L / 4, x + L / 6, 1.6, 4.2, z - 2, z + 2), lam("cabin", () => ({ color: "#efe8d8" })));
      far.add(box(x - 0.3, x + 0.3, 4.2, 9, z - 0.3, z + 0.3), lam("funnel", () => ({ color: "#2a2a2a" })));
    }
    // mesa de la comparación (toma 10)
    far.add(box(61.9, 64.1, 0.84, 0.92, -3.45, -2.55, 1), lam("tableTop", () => ({ map: rep(planksHD(), 1, 1) })));
    for (const [x, z] of [[62.0, -3.35], [64.0, -3.35], [62.0, -2.65], [64.0, -2.65]]) far.add(box(x - 0.05, x + 0.05, 0, 0.84, z - 0.05, z + 0.05), lam("tableLeg", () => ({ color: "#7a4f33" })));
    far.build(R);
    b.build(R);

    // ---- vía elevada y tren ----
    this.elevated = new THREE.Group(); R.add(this.elevated);
    const eb = new Batch(), steel = lam("elSteel", () => ({ color: "#3f5a4c" }));
    for (let x = -300; x <= 300; x += 10) for (const z of [EL.z0, EL.z1]) eb.add(box(x - 0.22, x + 0.22, 0, EL.y - 0.6, z - 0.22, z + 0.22), steel);
    eb.add(box(-300, 300, EL.y - 0.7, EL.y, EL.z0 - 0.4, EL.z1 + 0.4), steel);
    for (let x = -300; x <= 300; x += 2.5) eb.add(box(x - 0.08, x + 0.08, EL.y - 1.2, EL.y - 0.7, EL.z0 - 0.3, EL.z1 + 0.3), steel);
    for (const z of [EL.z0 + 1.1, EL.z1 - 1.1]) eb.add(box(-300, 300, EL.y, EL.y + 0.14, z - 0.07, z + 0.07), lam("rail", () => ({ color: "#6a6e74" })));
    eb.build(this.elevated);
    const carM = lam("car", () => ({ map: carTex() })), carEnd = lam("carEnd", () => ({ color: "#2f6a4a" })), carRoof = lam("carRoof", () => ({ color: "#55585e" }));
    for (let k = 0; k < 3; k++) {
      const g = new THREE.Group(), L = 12;
      const sides = new THREE.Mesh(new THREE.BoxGeometry(L, 3.0, 2.8), [carEnd, carEnd, carRoof, carEnd, carM, carM]);
      sides.position.y = 1.9; sides.castShadow = true; sides.receiveShadow = true; g.add(sides);
      for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 2.4), carRoof); w.position.set(sx * 4, 0.3, 0); g.add(w); }
      g.position.set(-14 + (k - 1) * 12.4, EL.y, (EL.z0 + EL.z1) / 2);
      this.cars.push(g); this.elevated.add(g);
    }

    // ---- el tanque ----
    const tg = new THREE.CylinderGeometry(TANK.r, TANK.r, TANK.h, 128, 1, true).translate(0, TANK.h / 2, 0);
    const grey = lam("tankGrey", () => ({ map: steelTex(false), side: THREE.DoubleSide }));
    const brown = twoTone(new THREE.MeshLambertMaterial({ map: steelTex(true), side: THREE.DoubleSide, clippingPlanes: [this.paintPlane] }));
    this.tank = new THREE.Mesh(tg, grey); this.tank.position.set(TANK.x, 0, TANK.z); this.tank.castShadow = this.tank.receiveShadow = true; R.add(this.tank);
    this.tankPaint = new THREE.Mesh(new THREE.CylinderGeometry(TANK.r + 0.03, TANK.r + 0.03, TANK.h, 128, 1, true).translate(0, TANK.h / 2, 0), brown);
    this.tankPaint.position.copy(this.tank.position); this.tankPaint.castShadow = this.tankPaint.receiveShadow = true; R.add(this.tankPaint);
    this.tankRoof = new THREE.Mesh(new THREE.ConeGeometry(TANK.r + 0.3, 2.2, 96, 1, false).translate(0, TANK.h + 1.1, 0), lam("tankRoof", () => ({ color: "#e9eef2" })));
    this.tankRoof.position.copy(this.tank.position); this.tankRoof.castShadow = true; R.add(this.tankRoof);
    const panelM = lam("panel", () => ({ map: rep(steelTex(true), 1 / 16, 1), side: THREE.DoubleSide }));
    for (let k = 0; k < 16; k++) {
      // segmento centrado en theta = 0 y movido al origen: el pivote queda en la base del panel, que mira a +z
      const D = Math.PI * 2 / 16, g = new THREE.CylinderGeometry(TANK.r, TANK.r, TANK.h, 10, 1, true, -D / 2, D).translate(0, TANK.h / 2, -TANK.r);
      const m = new THREE.Mesh(g, panelM); m.castShadow = true; m.visible = false;
      const holder = new THREE.Group(); holder.add(m); R.add(holder);
      this.panels.push(m);
    }
    const rivM = lam("rivet", () => ({ color: "#3a3e44" }));
    for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), rivM); m.visible = false; R.add(m); this.rivets.push(m); }

    // ---- la ola: malla que se mueve cada cuadro ----
    const NX = 300, NZ = 190, X0 = -130, X1 = 110, Z0 = -48, Z1 = 110;
    const wg = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
    const pos = wg.attributes.position;
    this.waveR0 = new Float32Array(pos.count); this.waveBase = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      this.waveR0[i] = Math.hypot(x - TANK.x, z - TANK.z);
      this.waveBase[i] = z > QUAY_Z ? -1.5 : 0;
    }
    wg.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(pos.count * 3), 3));
    this.waveGeo = wg;
    const wm = new THREE.MeshPhongMaterial({ vertexColors: true, color: "#ffffff", specular: "#9a6a40", shininess: 45, emissive: "#1a0800" });
    this.wave = new THREE.Mesh(wg, wm); this.wave.castShadow = true; this.wave.receiveShadow = true; this.wave.frustumCulled = false; this.wave.visible = false;
    R.add(this.wave);
  }

  /** sol relativo a la cámara, fijo por toma */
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

  private setWave(a: number | null, flood: number | undefined, t: number) {
    const key = a === null ? (flood ? -1000 - flood - t * 0.001 : NaN) : a;
    if (key === this.lastWave || (Number.isNaN(key) && Number.isNaN(this.lastWave))) return;
    this.lastWave = key;
    if (a === null && !flood) { this.wave.visible = false; return; }
    this.wave.visible = true;
    const pos = this.waveGeo.attributes.position as THREE.BufferAttribute, col = this.waveGeo.attributes.color as THREE.BufferAttribute;
    const dark = new THREE.Color("#3e1804"), lite = new THREE.Color("#a0561c"), foam = new THREE.Color("#d89a5a"), c = new THREE.Color();
    untone(dark, dark); untone(lite, lite); untone(foam, foam);
    for (let i = 0; i < pos.count; i++) {
      const r = this.waveR0[i], base = this.waveBase[i];
      const x = pos.getX(i), z = pos.getZ(i), th = Math.atan2(x - TANK.x, z - TANK.z);
      // el frente no es un círculo perfecto: avanza en lenguas y la superficie tiene olas
      const wob = a === null ? 0 : (2.2 * Math.sin(th * 7 + 1.3) + 1.4 * Math.sin(th * 13 + a * 2.1)) * smooth((a - 0.3) / 1.5);
      let h = a === null ? flood! * (r < 140 ? 1 : 0) : molassesAt(r + wob, a);
      if (a !== null && h > 0.05) h *= 1 + 0.12 * smooth((a - 0.3) / 1.5) * Math.sin(r * 0.9 - a * 9) * Math.sin(th * 23 + r * 0.3);
      if (a === null && flood) { h += 0.015 * Math.sin(x * 0.7 + t * 0.6) * Math.sin(z * 0.9); if (base < 0) h = 0.05; }
      if (base < 0 && a !== null) h = Math.max(0, h - 0.2);
      if (h < 0.03) { pos.setY(i, base - 0.4); col.setXYZ(i, dark.r, dark.g, dark.b); continue; }
      pos.setY(i, base + h);
      // cuerpo oscuro, vetas más claras, y espuma en la cresta del frente
      const streak = a === null ? 0.35 : 0.5 + 0.5 * Math.sin(r * 1.6 - a * 11 + Math.sin(th * 9) * 3);
      c.copy(dark).lerp(lite, smooth((h - 1.0) / 5) * 0.75 + 0.18 * streak * streak);
      if (a !== null) { const R0 = r + wob - (TANK.r + 95 * (1 - Math.exp(-a / 6.3))); const crest = Math.exp(-(((R0 + 1.2) / 1.1) ** 2)) * smooth((h - 0.8) / 2); c.lerp(foam, 0.75 * crest); }
      col.setXYZ(i, c.r, c.g, c.b);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    this.waveGeo.computeVertexNormals();
    this.waveGeo.computeBoundingSphere();
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const S = SHOTS[id - 1], t = f / FPS, [L, K, kind] = PRESET[S.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    if (c.roll) cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = c.pos[1] > 30 ? 1 : 0.1; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), sunDir = this.shotSun(id, L);
    // luces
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
    this.fog.near = c.pos[1] > 30 ? 160 : 90; this.fog.far = c.pos[1] > 30 ? 1400 : 900;
    scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.quaternion.copy(cam.quaternion);
    const cp = kind === "golden" ? CLOUD_GOLD : CLOUD_DAY;
    this.cloudMats.forEach((m, i) => { m.map = cloudHD(i % 4, cp); });

    // ---- piezas según la toma ----
    const summer13 = id === 13 || id === 10;
    this.elevated.visible = id !== 13;
    this.lot.visible = !summer13; this.park.visible = summer13;
    // agua del puerto: azul, o marrón después del desastre
    const brownK = S.harborBrown ?? 0;
    this.waterMat.color.set(kind === "golden" ? "#4a5a8a" : "#3f7fae").lerp(new THREE.Color("#5a2c10"), brownK);
    // tren: el vagón del medio sale de las vías en la toma 8 (y queda así después)
    const lift = id === 8 ? smooth((f - 1051) / 26) : id >= 9 && id !== 13 ? 1 : 0;
    const mid = this.cars[1];
    mid.position.set(-14, EL.y + 1.6 * lift, (EL.z0 + EL.z1) / 2 + 1.4 * lift);
    mid.rotation.set(0.55 * lift, 0, 0.12 * lift);
    // tanque
    const ts = S.tank(f);
    const intact = !ts.gone && ts.burst < 0;
    this.tank.visible = this.tankPaint.visible = this.tankRoof.visible = intact;
    if (intact) this.paintPlane.constant = -TANK.r - 0.5 + (2 * TANK.r + 1) * ts.paint; // pintado para x <= constante
    this.paintPlane.constant = intact ? this.paintPlane.constant : 999;
    const bursting = !ts.gone && ts.burst >= 0;
    this.panels.forEach((m, k) => {
      const holder = m.parent!;
      holder.visible = bursting; m.visible = bursting;
      if (!bursting) return;
      const a = ts.burst, th = (k / 16) * Math.PI * 2;
      // cada panel se abre hacia fuera desde su borde inferior y sale despedido
      const out = TANK.r + 2.5 * a + 5 * a * a, tip = Math.min(1.45, 2.6 * a * (0.7 + 0.6 * hh(k, 3)));
      holder.position.set(TANK.x + Math.sin(th) * out, 0, TANK.z + Math.cos(th) * out);
      holder.rotation.set(0, th, 0);
      m.rotation.set(tip, 0, 0);
    });
    // remaches que saltan como una ametralladora (toma 6)
    const nr = ts.rivets > 0 && intact ? Math.min(this.rivets.length, Math.floor(ts.rivets / 0.27) + 1) : 0;
    this.rivets.forEach((m, k) => {
      m.visible = k < nr;
      if (!m.visible) return;
      const a = ts.rivets - k * 0.27, th = Math.PI + 0.255 + (k % 2 ? 0.006 : -0.006), y0 = 3.9 - k * 0.18;
      const nx = Math.sin(th), nz = Math.cos(th);
      const d = 7 * a, y = y0 + 2.5 * a - 4.9 * a * a;
      m.position.set(TANK.x + nx * (TANK.r + 0.05 + d), Math.max(0.05, y), TANK.z + nz * (TANK.r + 0.05 + d) + (k % 3 - 1) * 0.6 * a);
    });
    // ola / capa de melaza
    const wa = S.wave ? S.wave(f) : null;
    this.setWave(wa, S.flood, S.flood ? t : 0);

    // ---- reparto y efectos ----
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
    const level = (x: number, z: number) => (wa !== null ? molassesAt(Math.hypot(x - TANK.x, z - TANK.z), wa) : S.flood ?? 0);
    const person = (w: Who) => {
      const y = w.y ?? 0;
      if (wa !== null && level(w.x, w.z) > 0.7) return; // tragado por la ola
      if (!visible(w.x, y + 1.1, w.z, 3.5)) return;
      const d = cam.position.distanceTo(this.v.set(w.x, y + 1.2, w.z)), [cw, ch, k] = tier(d), near = d < 16;
      const o2: FrontOpts = { ...w.opts, light, seed: w.opts.seed ?? (w.i * 5 + 3) % 7 + 1, blink: near ? lidAt(w.i) : 0 };
      if (!near) o2.expr = w.opts.expr === "shock" ? "shock" : "neutral";
      st.places.push({ key: `${w.key}|${JSON.stringify(o2)}`, x: w.x, y, z: w.z, size: [cw, ch, k], draw: (p) => bodyFront(p, w.o, o2) });
      if (d < 60 && !S.flood) blob(st, sunDir, w.x, y, w.z);
    };
    const ph = (i: number, hz: number) => Math.floor(((((t * hz + hh(i, 4)) % 1) + 1) % 1) * 8) / 8;
    const walkers = (n: number, x0: number, x1: number, seed: number, speed = 1.1) => {
      for (let i = 0; i < n; i++) {
        const dir = hh(i, seed) < 0.5 ? 1 : -1, span = x1 - x0;
        const x = x0 + ((((hh(i, seed + 1) * span + dir * speed * t) % span) + span) % span);
        const z = STREET.z0 - 1.6 + (hh(i, seed + 2) < 0.5 ? 0 : STREET.z1 - STREET.z0 + 3.0) + (hh(i, seed + 3) - 0.5) * 1.2;
        const o = i % 3 === 0 ? woman(i) : i % 5 === 1 ? kid(i) : man(i);
        person({ o, x, z, i: 100 + i + seed * 50, key: `w${seed}_${i}`, opts: { mode: "stroll", phase: ph(i, 0.9), expr: i % 4 === 0 ? "smile" : "neutral", facing: 0 } });
      }
    };

    if (id === 1) {
      // vecinos corriendo hacia la cámara delante de la ola
      const run = (i: number, x0: number, z0: number, z1: number, v: number, o: Outfit) => {
        const x = x0 - v * t, z = z0 + (z1 - z0) * clamp01((x0 - x) / 20);
        person({ o, x, z, i, key: `run${i}`, opts: { mode: "march", phase: ph(i, 2.4), expr: "shock", lift: 90, facing: 0 } });
      };
      run(1, -33, 1.8, -2.0, 4.0, man(2, { hat: "cap" }));
      run(2, -30, 4.5, 6.5, 3.7, woman(1));
      run(3, -27, 0.0, -4.0, 3.9, kid(0));
      for (let k = 0; k < 4; k++) st.fx.push({ key: "snow", cw: 256, ch: 128, draw: snowDraw, x: -50 + k * 6, y: 0.17, z: STREET.z0 - 1.5 + hh(k, 2), w: 2.4, h: 1.1, flat: true, rot: hh(k, 3) });
    }
    if (id === 2) { walkers(16, -60, 30, 1); }
    if (id === 3) {
      // gotera en la junta; el vecino recoge la melaza en su jarra
      const per = 0.55, k = ((t % per) + per) % per / per;
      st.fx.push({ key: "drop", cw: 64, ch: 96, draw: dropDraw, x: -4.6, y: 2.25 - 1.3 * k * k, z: 11.05, w: 0.08, h: 0.12 });
      person({ o: kid(1), x: -4.92, z: 10.55, i: 7, key: "jarKid", opts: { mode: "stand", expr: f > 440 ? "grin" : "smile", prop: "jar", facing: 1, look: 1 } });
      person({ o: woman(2, { hat: "bonnet" }), x: -3.0, z: 10.3, i: 8, key: "jarLady", opts: { mode: "stand", expr: "smile", prop: "jar", facing: -1 } });
      person({ o: man(4), x: -1.5, z: 10.05, i: 9, key: "jarMan", opts: { mode: "stand", expr: "neutral", prop: "jar", facing: -1 } });
    }
    if (id === 4) {
      const stroke = 0.5 + 0.5 * Math.sin(t * 7);
      person({ o: PAINTER, x: -6.6, z: 10.9, i: 11, key: "painter", opts: { mode: "stand", expr: f > 540 ? "whistle" : "neutral", prop: ["brush", stroke], facing: 1 } });
      person({ o: man(0, { hat: "tophat", moustache: "#2a201a" }), x: -9.6, z: 11.6, i: 12, key: "boss", opts: { mode: "stand", expr: "smile", facing: 1 } });
      if (f > 566) { const per = 0.7, k = ((t % per) + per) % per / per; st.fx.push({ key: "drop", cw: 64, ch: 96, draw: dropDraw, x: -4.6, y: 3.0 - 2.9 * k * k, z: 11.05, w: 0.14, h: 0.21 }); }
    }
    if (id === 5 || id === 6) {
      const warm = f >= 711;
      const ex: Expr = id === 6 && f >= 852 ? "shock" : warm ? "relief" : "nervous";
      const turn = id === 6 && f >= 852 ? 1 : 0;
      person({ o: man(1, { hat: "cap" }), x: -24.2, z: 2.0, i: 21, key: "n1", opts: { mode: "stand", expr: ex, facing: turn as 0 | 1 } });
      person({ o: woman(3), x: -22.6, z: 3.4, i: 22, key: "n2", opts: { mode: "stand", expr: ex === "relief" ? "smile" : ex, facing: turn as 0 | 1 } });
      person({ o: kid(2), x: -25.6, z: 3.0, i: 23, key: "n3", opts: { mode: "stand", expr: ex === "relief" ? "grin" : ex, facing: turn as 0 | 1 } });
      if (!warm && id === 5) for (const [x, z, i] of [[-24.2, 2.0, 0], [-22.6, 3.4, 1], [-25.6, 3.0, 2]] as const) {
        const u = (((t * 0.9 + i * 0.37) % 1) + 1) % 1;
        st.fx.push({ key: `puff${Math.floor(u * 6)}`, cw: 256, ch: 256, draw: (p) => fxPuff(p, Math.floor(u * 6) / 6), x: x + 0.25 + u * 0.3, y: (i === 2 ? 1.3 : 1.62) + u * 0.25, z: z - 0.2, w: 0.35 + u * 0.3, h: 0.35 + u * 0.3, soft: true });
      }
      walkers(6, -40, -5, 2, 0.9);
      if (id === 5 || f < 826) for (let k = 0; k < 6; k++) st.fx.push({ key: "snow", cw: 256, ch: 128, draw: snowDraw, x: -34 + k * 3.5, y: 0.02, z: -1 + hh(k, 7) * 6, w: 1.8, h: 0.8, flat: true, rot: hh(k, 3) });
      if (id === 6 && f >= 830 && f < 852) { // chorros de melaza por los agujeros de los remaches
        const n = Math.min(6, Math.floor((t - 830 / FPS) / 0.27) + 1);
        for (let k = 0; k < n; k++) {
          const th = Math.PI + 0.255, y0 = 3.9 - k * 0.18;
          st.fx.push({ key: "jet", cw: 256, ch: 128, draw: jetDraw, x: TANK.x + Math.sin(th) * (TANK.r + 0.35), y: y0 - 0.15, z: TANK.z + Math.cos(th) * (TANK.r + 0.35), w: 0.7, h: 0.35 });
        }
      }
    }
    if (id === 7) {
      walkers(10, -40, 12, 3, 1.0);
      person({ o: man(5), x: -16, z: 2.2, i: 31, key: "s7a", opts: { mode: "stand", expr: f > F_BURST ? "shock" : "neutral", facing: 1 } });
    }
    if (id === 9) {
      const x = -44 - 0.45 * (t - 1096 / FPS), shock = f > 1185;
      person({ o: STROLLER, x, z: 1.6, i: 41, key: "stroller", opts: { mode: shock ? "stand" : "stroll", phase: ph(41, 0.8), expr: shock ? "shock" : "smile_closed", facing: shock ? 1 : 0, look: shock ? 1 : 0 } });
    }
    if (id === 10) {
      // mesa con los dos tarros delante de una tienda
      st.fx.push({ key: `jarW${Math.floor(f / 2)}`, cw: 512, ch: 640, draw: (p) => honeyJar(p, true, Math.floor(f / 2) * 2 / FPS), x: 62.2, y: 0.93, z: -3.0, w: 0.5, h: 0.62 });
      st.fx.push({ key: "jarC", cw: 512, ch: 640, draw: (p) => honeyJar(p, false, 0), x: 63.8, y: 0.93, z: -3.0, w: 0.5, h: 0.62 });
      person({ o: { ...man(3), hat: "hair", hair: "#5a3b2a", jacket: "#f4efe2", pants: "#3b3f52", moustache: "#5a3b2a" }, x: 63.0, z: -5.0, i: 51, key: "cook",
        opts: { mode: "stand", expr: f < 1300 ? "smile" : f < 1342 ? "grin" : "stern", facing: f < 1300 ? 0 : f < 1342 ? -1 : 1 } });
    }
    if (id === 11) {
      // gente atrapada hasta la cintura en la melaza fría
      const stuck: [number, number, Outfit, Expr][] = [[-21, 2.2, man(6), "pained"], [-23.6, 4.2, woman(0), "nervous"], [-18.2, 0.4, man(1), "nervous"], [-26, 1.0, kid(1), "pained"], [-15.5, 3.6, man(2), "dazed"]];
      stuck.forEach(([x, z, o, ex], i) => person({ o, x, z, i: 61 + i, key: `stuck${i}`, opts: { mode: "stand", expr: ex, raise: 0, wave: i % 2 ? 0.5 + 0.5 * Math.sin(t * 3 + i) : undefined, facing: 0 } }));
      for (let k = 0; k < 5; k++) st.fx.push({ key: "plank", cw: 256, ch: 64, draw: fxPlank, x: -28 + k * 3.3, y: (S.flood ?? 0) + 0.04, z: -2 + hh(k, 8) * 7, w: 1.6, h: 0.4, flat: true, rot: hh(k, 9) * 3 });
    }
    if (id === 12) { /* vista alta: nadie en la calle */ }
    if (id === 13) {
      walkers(10, -40, 20, 4, 1.0);
      person({ o: SUMMER_LADY, x: -8.5, z: 2.2, i: 71, key: "lady", opts: { mode: "stand", expr: f < 1760 ? "smile" : "relief", facing: 0, look: 0, headTilt: f < 1760 ? 0 : -6 } });
      if (f > 1735) { const u = Math.floor(f / 2); st.fx.push({ key: `smell${u % 12}`, cw: 256, ch: 256, draw: (p) => smellDraw(p, (u % 12) / 6), x: -8.78, y: 1.5, z: 2.3, w: 0.45, h: 0.45, soft: true }); }
      for (const [x, z, i] of [[2, 30, 0], [-4, 26, 1], [6, 22, 2]] as const) person({ o: kid(i), x, z, i: 80 + i, key: `pk${i}`, opts: { mode: "stroll", phase: ph(80 + i, 1.6), expr: "laugh", facing: 0 } });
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
    return focus;
  }
}
