// Dublín, 18 de junio de 1875, de noche: una calle de ladrillo (eje x, la calle baja hacia +x), el almacén de Malone
// en el lado norte con la puerta abierta y los barriles dentro, y el río de whisky ardiendo que sale por la puerta y
// baja por la calle. Bomberos con casco de latón, gente bebiendo del arroyo y la barrera de arena y estiércol.
import * as THREE from "three";
import { Pen, Outfit, Expr, townsfolk, SKINS, fxBurst, fxSplash } from "../../melaza/toon";
import { NOINK } from "../../melaza/ink";
import { ctex, rep, brick, cobbleHD, stoneHD, planksHD, facadeHD, roofHD } from "../../melaza/paint";
import { Base3D, Batch, Ctx, box, rod, lam, glow, hh, V, smooth, clamp01, MOODS } from "../base";
import { fxFlame, fxGlow, fxSign, fxDrops, fxSmoke } from "../dibujos";
import { SHOTS, camAt, riverAt, XB, F, STREET } from "./story";

// ---------------- texturas ----------------
const whiskyTex = () => ctex("whiskyFlow", 512, 256, (g, r) => {
  g.fillStyle = "#b8641c"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 160; i++) {
    const x = r() * 512, y = r() * 256, l = 30 + r() * 90;
    g.strokeStyle = ["rgba(255,196,90,0.55)", "rgba(120,52,12,0.5)", "rgba(255,230,150,0.4)"][i % 3]; g.lineWidth = 2 + r() * 4;
    for (const ox of [0, -512, 512]) { g.beginPath(); g.moveTo(x + ox, y); g.bezierCurveTo(x + ox + l * 0.3, y + 4, x + ox + l * 0.6, y - 4, x + ox + l, y); g.stroke(); }
  }
});
const windowFire = () => ctex("winFire", 128, 256, (g) => {
  const gr = g.createLinearGradient(0, 256, 0, 0);
  gr.addColorStop(0, "#ffe08a"); gr.addColorStop(0.5, "#ff8a2a"); gr.addColorStop(1, "#c8361e");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "#2a1a14"; g.fillRect(58, 0, 12, 256); g.fillRect(0, 122, 128, 12);
  g.lineWidth = 10; g.strokeStyle = "#2a1a14"; g.strokeRect(0, 0, 128, 256);
});
const staves = () => ctex("staves", 512, 256, (g, r) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = ["#9a6034", "#8a5530", "#a8683a", "#93592f"][Math.floor(r() * 4)]; g.fillRect(i * 32, 0, 32, 256); g.fillStyle = "rgba(50,25,10,0.6)"; g.fillRect(i * 32, 0, 3, 256); }
  for (const y of [30, 70, 186, 226]) { g.fillStyle = "#2c2a2a"; g.fillRect(0, y, 512, 14); }
});

// ---------------- reparto ----------------
const FIREMAN = (v: number): Outfit => ({ jacket: "#26344f", pants: "#26344f", boots: "#1c1a1e", hat: "greek", belt: "#141414", buttons: "#e8c45a", skin: SKINS[v % 3], moustache: v % 2 ? "#4a3020" : undefined });
const WORKER = (v: number): Outfit => ({ jacket: ["#6a5a48", "#4a5a6a", "#7a4a3a", "#5a6048"][v % 4], pants: ["#3b3f52", "#4a3c30"][v % 2], boots: "#3a2a20", hat: "cap", cap: ["#4a4a4a", "#5a4a3a", "#3a4050"][v % 3], skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#5a3a26" : undefined });

// fila de flamas sobre el río: posiciones fijas
const FLAMES = Array.from({ length: 300 }, (_, i) => ({ x: -3 + i * 0.4 + (hh(i, 1) - 0.5) * 0.5, z: (hh(i, 2) - 0.5) * 6.4, s: 0.8 + 0.7 * hh(i, 3), v: i % 4 }));

export class WhiskyWorld extends Base3D {
  private river: THREE.Mesh; private riverMat: THREE.MeshBasicMaterial; private clipFront = new THREE.Plane(V(-1, 0, 0), 0);
  private riverTex: THREE.Texture;
  private winMat: THREE.MeshBasicMaterial; private doorGlow: THREE.MeshBasicMaterial;
  private barrier: THREE.Group; private cart: THREE.Group; private barrels: THREE.Group;

  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    // ---- suelo ----
    const cob = lam("cobble", () => ({ map: rep(cobbleHD(), 240 / 6, 8 / 6), color: "#b8aaa0" }));
    const street = new THREE.Mesh(new THREE.PlaneGeometry(240, STREET.z1 - STREET.z0).rotateX(-Math.PI / 2).translate(40, 0, 0), cob);
    street.receiveShadow = true; R.add(street);
    const walk = lam("walk", () => ({ map: rep(stoneHD("walkHD"), 1, 1), color: "#c8c0b8" }));
    b.add(box(-80, 160, 0, 0.15, -6.5, STREET.z0, 3), walk);
    b.add(box(-80, 160, 0, 0.15, STREET.z1, 6.5, 3), walk);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2).translate(0, -0.03, 0), lam("farGround", () => ({ color: "#4a4038" })));
    R.add(far);

    // ---- fachadas de ladrillo a los dos lados ----
    const WALLS = [{ wall: "#b85a3a", shutter: "#2f4f3a", brick: true }, { wall: "#c99a6a", shutter: "#5a2a2a" }, { wall: "#b85a3a", shutter: "#3f4f6a", brick: true }, { wall: "#d9c09a", shutter: "#2f5f6a" }];
    const sideM = lam("sideBrick", () => ({ map: rep(brick(), 1, 1) }));
    const roofM = lam("roofSlate", () => ({ map: rep(roofHD("#5a5f6a", true), 2, 2) }));
    const r = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
    const building = (x: number, front: number, dir: 1 | -1, w: number, h: number, si: number) => {
      const st = WALLS[si % WALLS.length];
      const fm = lam(`fac${si}_${w}_${h}`, () => ({ map: facadeHD(`dub${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
      const m = new THREE.Matrix4().makeRotationY(dir > 0 ? 0 : Math.PI).setPosition(x, 0, front);
      b.add(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), fm, m);
      const zb = front - dir * 12, z0 = Math.min(front, zb), z1 = Math.max(front, zb);
      b.add(box(x - w / 2, x + w / 2, 0, h, z0 + (dir > 0 ? 0 : 0.01), z1 - (dir > 0 ? 0.01 : 0), 2), sideM);
      b.add(box(x - w / 2 - 0.1, x + w / 2 + 0.1, h, h + 0.15, z0 - 0.1, z1 + 0.1), roofM);
      b.add(box(x - w / 2 - 0.2, x + w / 2 + 0.2, h - 0.5, h + 0.35, dir > 0 ? front - 0.05 : front - 0.3, dir > 0 ? front + 0.3 : front + 0.05), lam("cornice", () => ({ color: "#d8ccb8" })));
      // chimeneas
      for (const k of [-0.3, 0.3]) b.add(box(x + k * w - 0.4, x + k * w + 0.4, h, h + 1.8, (z0 + z1) / 2 - 0.4, (z0 + z1) / 2 + 0.4), sideM);
    };
    const row = (front: number, dir: 1 | -1, x0: number, x1: number, skip?: [number, number]) => {
      let x = x0;
      while (x < x1) {
        const w = [8, 10, 12][Math.floor(r() * 3)], h = [9.5, 12, 14][Math.floor(r() * 3)], cx = x + w / 2;
        if (!skip || cx + w / 2 < skip[0] || cx - w / 2 > skip[1]) building(cx, front, dir, w, h, Math.floor(r() * 4));
        x += w + 0.05;
      }
    };
    row(-6.5, 1, -90, 170, [-12.5, 12.5]);
    row(6.5, -1, -90, 170);
    // al fondo de la calle, a los dos extremos, más casas para cerrar la vista
    for (const [x, dir] of [[-92, 1], [172, -1]] as const) b.add(box(x - 1, x + 1, 0, 14, -8, 8, 2), sideM), void dir;

    // ---- el almacén de Malone (x -12..12, fachada en z = -6.5, puerta grande en el centro) ----
    const wh = lam("whBrick", () => ({ map: rep(brick(), 1, 1), color: "#c88a70" }));
    const F0 = -6.5, H = 15;
    b.add(box(-12, -2.4, 0, H, F0 - 0.6, F0, 2), wh);
    b.add(box(2.4, 12, 0, H, F0 - 0.6, F0, 2), wh);
    b.add(box(-2.4, 2.4, 5, H, F0 - 0.6, F0, 2), wh);
    b.add(box(-12, 12, 0, H, -30, -29.4, 2), wh);
    b.add(box(-12, -11.4, 0, H, -30, F0, 2), wh); b.add(box(11.4, 12, 0, H, -30, F0, 2), wh);
    b.add(box(-12.2, 12.2, H, H + 0.3, -30.2, F0 + 0.2), roofM);
    b.add(box(-12.4, 12.4, H - 0.6, H + 0.4, F0 - 0.1, F0 + 0.35), lam("cornice", () => ({ color: "#d8ccb8" })));
    // jambas y dintel de piedra
    const stoneM = lam("jamb", () => ({ map: rep(stoneHD("jambHD"), 1, 1) }));
    b.add(box(-2.8, -2.4, 0, 5.2, F0 - 0.05, F0 + 0.2, 1), stoneM); b.add(box(2.4, 2.8, 0, 5.2, F0 - 0.05, F0 + 0.2, 1), stoneM);
    b.add(box(-2.8, 2.8, 4.8, 5.4, F0 - 0.05, F0 + 0.25, 1), stoneM);
    // interior oscuro, con el suelo de tablas
    b.add(box(-11.4, 11.4, -0.02, 0.02, -29.4, F0 - 0.6), lam("whFloor", () => ({ map: rep(planksHD(), 4, 4), color: "#6a5040" })));
    // hojas de la puerta abiertas hacia fuera
    const doorM = lam("door", () => ({ map: rep(planksHD(), 1, 1), color: "#4a6a4a" }));
    for (const s of [-1, 1]) b.add(box(-0.08, 0.08, 0, 4.7, 0, 2.3), doorM, new THREE.Matrix4().makeRotationY(s * 0.25).setPosition(s * 2.45, 0, F0));
    // ventanas encendidas por el fuego de dentro
    this.winMat = new THREE.MeshBasicMaterial({ map: windowFire(), color: new THREE.Color(1.4, 1.1, 0.9) });
    const wins = new Batch();
    for (const y of [6.5, 10.5]) for (const x of [-9, -5.5, 5.5, 9, -1.6, 1.6]) wins.add(new THREE.PlaneGeometry(1.4, 2.6).translate(x, y, F0 + 0.02), this.winMat);
    for (const x of [-9, -5.5, 5.5, 9]) wins.add(new THREE.PlaneGeometry(1.4, 2.6).translate(x, 2.6, F0 + 0.02), this.winMat);
    wins.build(R, false, true);
    // resplandor del fuego en el interior
    this.doorGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.4, 0.15) });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(22, 14).translate(0, 7, -29.3), this.doorGlow); back.layers.set(NOINK); R.add(back);
    // letrero
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75).translate(0, 6.3, F0 + 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.75, 0.6), map: (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d")!; fxSign(new Pen(g), "MALONE · WHISKEY"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
    R.add(sign);

    // ---- barriles: geometría de torno con la barriga, duelas y aros ----
    const prof: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) { const y = i / 12; prof.push(new THREE.Vector2(0.3 + 0.07 * Math.sin(y * Math.PI), y * 0.95)); }
    const barrelG = new THREE.LatheGeometry(prof, 20);
    const capG = new THREE.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2).translate(0, 0.95, 0);
    const stM = lam("staves", () => ({ map: staves() })), capM = lam("cap", () => ({ color: "#7a4a2a" }));
    this.barrels = new THREE.Group(); R.add(this.barrels);
    const bb = new Batch();
    const barrel = (x: number, y: number, z: number, lying = false, rot = 0) => {
      const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lying ? Math.PI / 2 : 0, rot, 0)), V(1, 1, 1));
      bb.add(barrelG, stM, m); bb.add(capG, capM, m);
    };
    for (let k = 0; k < 3; k++) for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) {
      const x = -10 + i * 1.5, z = -9 - j * 2.6;
      if (Math.abs(x) < 2.2 && j < 1) continue;
      barrel(x, k * 0.98, z, false, hh(i + j * 7, k) * 6);
    }
    // barriles en la calle (rodando o tumbados)
    for (const [x, z, rot] of [[6, 2.2, 0.4], [9, -2.6, 1.2], [14, 1.0, 2.0], [-6, 2.8, 0.9]] as const) barrel(x, 0.37, z, true, rot);
    bb.build(this.barrels);

    // ---- farolas de gas ----
    const iron = lam("iron", () => ({ color: "#2a2c30" })), lampM = glow("lamp", () => ({ color: new THREE.Color(1.8, 1.4, 0.8) }));
    const lamps = new Batch();
    for (let x = -60; x <= 150; x += 18) for (const z of [-4.6, 4.6]) {
      if (Math.abs(x) < 14 && z < 0) continue;
      b.add(box(x - 0.07, x + 0.07, 0, 3.6, z - 0.07, z + 0.07), iron);
      lamps.add(box(x - 0.18, x + 0.18, 3.6, 4.1, z - 0.18, z + 0.18), lampM);
      b.add(box(x - 0.25, x + 0.25, 4.1, 4.2, z - 0.25, z + 0.25), iron);
    }
    lamps.build(R, false, true);
    b.build(R);

    // ---- el río de whisky: una lámina sin luz, recortada en el frente ----
    this.riverTex = rep(whiskyTex(), 240 / 6, 1);
    this.riverMat = new THREE.MeshBasicMaterial({ map: this.riverTex, color: new THREE.Color(1.5, 1.0, 0.6), clippingPlanes: [this.clipFront] });
    const rg = new THREE.PlaneGeometry(240, STREET.z1 - STREET.z0 - 0.2, 240, 8).rotateX(-Math.PI / 2).translate(117, 0.05, 0);
    // charco delante de la puerta
    const pool = new THREE.CircleGeometry(3.6, 32).rotateX(-Math.PI / 2).translate(0, 0.06, -3.2);
    pool.deleteAttribute("uv"); pool.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pool.attributes.position.count * 2), 2));
    const pos = rg.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, 0.05 + 0.03 * Math.sin(x * 1.7) * Math.cos(z * 2.1)); }
    rg.computeVertexNormals();
    this.river = new THREE.Mesh(rg, this.riverMat); this.river.layers.set(NOINK); R.add(this.river);
    const pm = new THREE.Mesh(pool, this.riverMat); pm.layers.set(NOINK); this.river.add(pm);

    // ---- barrera de arena y estiércol (crece en la toma 10) ----
    this.barrier = new THREE.Group(); this.barrier.position.set(XB, 0, 0); R.add(this.barrier);
    const sand = lam("sand", () => ({ color: "#ffe2a0" })), dung = lam("dung", () => ({ color: "#a87850" }));
    for (let k = 0; k < 6; k++) {
      const g = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, 1.0, 0.9).translate(0, 0, -3.4 + k * 1.36);
      const m = new THREE.Mesh(g, k % 2 ? dung : sand); m.castShadow = m.receiveShadow = true; this.barrier.add(m);
    }
    // carretilla del estiércol
    this.cart = new THREE.Group(); this.cart.position.set(XB + 4.5, 0, 5.2); R.add(this.cart);
    const cb = new Batch(), wood = lam("cartWood", () => ({ map: rep(planksHD(), 1, 1), color: "#a07a5a" }));
    cb.add(box(-1.2, 1.2, 0.6, 0.7, -0.7, 0.7), wood);
    for (const z of [-0.7, 0.65]) cb.add(box(-1.2, 1.2, 0.7, 1.2, z, z + 0.05), wood);
    for (const x of [-1.2, 1.15]) cb.add(box(x, x + 0.05, 0.7, 1.2, -0.7, 0.7), wood);
    cb.add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.1, 0.5, 0.6).translate(0, 1.1, 0), dung);
    cb.add(rod(V(1.2, 0.8, -0.5), V(2.6, 0.6, -0.5), 0.08), wood); cb.add(rod(V(1.2, 0.8, 0.5), V(2.6, 0.6, 0.5), 0.08), wood);
    cb.add(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 18).rotateX(Math.PI / 2).translate(-0.3, 0.6, 0.8), iron);
    cb.build(this.cart);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card, puff, ph } = c;
    const rv = riverAt(id, f);
    // río
    this.clipFront.constant = rv.front;
    this.river.visible = rv.front > -3;
    this.riverTex.offset.x = -t * 0.12;
    const hot = rv.fire > -3 ? 1 : 0;
    this.riverMat.color.setRGB(1.1 + 0.5 * hot, 0.75 + 0.25 * hot, 0.45 + 0.15 * hot);
    const fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3);
    this.winMat.color.setRGB(1.4 * fl, 1.1 * fl, 0.9 * fl);
    this.doorGlow.color.setRGB(0.9 * fl, 0.4 * fl, 0.15 * fl);
    this.barrier.visible = rv.barrier > 0;
    this.barrier.scale.set(1, Math.max(0.01, rv.barrier), 1);
    this.cart.visible = rv.barrier > 0;
    this.barrels.visible = id !== 11;

    // ---- llamas sobre el río ----
    const kf = (i: number) => Math.floor(((t * 11 + hh(i, 5) * 6) % 6));
    for (let i = 0; i < FLAMES.length; i++) {
      const q = FLAMES[i];
      if (q.x > rv.fire || q.x > rv.front - 0.2) continue;
      const near = q.x > rv.fire - 1.6 ? 0.6 : 1; // la punta del frente arde más bajo
      const s = q.s * near * rv.flare * (1 + 0.6 * smooth((rv.fire - q.x) / 30) * 0) ;
      const k = kf(i);
      card(`flame${k}_${q.v}`, 384, 384, (p) => fxFlame(p, k, q.v), q.x, 0.04, q.z, 1.3 * s, 1.3 * s, { soft: true });
    }
    // llamas dentro del almacén
    if (id <= 4 || id === 12) for (let i = 0; i < 14; i++) {
      const k = kf(i + 300), s = 1.6 + hh(i, 9) * 1.4;
      card(`flameI${k}_${i % 3}`, 384, 384, (p) => fxFlame(p, k, i % 3, false), -9 + (i % 7) * 3, i < 7 ? 1.9 : 0.1, -10 - Math.floor(i / 7) * 5, 1.5 * s, 1.5 * s, { soft: true });
    }
    // resplandores
    for (let x = -2; x < Math.min(rv.fire, rv.front); x += 7) card("glow", 256, 256, (p) => fxGlow(p), x, -0.5, 0, 7, 4, { soft: true });
    // humo de las ventanas
    if (rv.smoke) for (let j = 0; j < 8; j++) {
      const u = (t * 0.25 + j / 8) % 1, x = -9 + (j % 4) * 6;
      const kk = Math.floor(u * 6) / 6;
      card(`smoke${kk}`, 256, 256, (p) => fxSmoke(p, kk), x + u * 3, 12 + u * 9, -6, 4 + 6 * u, 4 + 6 * u, { soft: true });
    }

    // ---- reparto por toma ----
    const runner = (i: number, x0: number, z: number, v: number, o: Outfit, expr: Expr = "shock") =>
      person({ o, x: x0 + v * (t - SHOTS[id - 1].a / 30), z, i, key: `run${i}`, opts: { mode: "march", phase: ph(i, 2.4), expr, lift: 90, facing: 0 } });
    if (id === 1) {
      runner(1, 33, 1.6, 2.0, townsfolk(0));
      runner(2, 31, -1.4, 2.2, townsfolk(1));
      runner(3, 29.5, 0.4, 2.4, WORKER(1));
    }
    if (id === 3) {
      // barriles que revientan en la puerta
      for (const [f0, x, y, z] of [[F.burst1, -1.2, 1.2, -8.2], [F.burst2, 1.4, 0.6, -8.6], [F.burst2 + 9, 0.2, 2.0, -9.4]] as const) {
        const u = clamp01((f - f0) / 14);
        if (f >= f0 && u < 1) {
          const k = Math.floor(u * 6) / 6;
          card(`burst${k}`, 500, 500, (p) => fxBurst(p, k, "#ffd25a", 12), x, y - 0.6, z + 0.6, 2.2, 2.2, { soft: true });
          for (let j = 0; j < 5; j++) { const kk = (j + Math.floor(f / 2)) % 6; card(`flame${kk}_${j % 4}`, 384, 384, (p) => fxFlame(p, kk, j % 4), x + (j - 2) * 0.5 * u * 3, y + u * 1.5, z + 1, 1.1, 1.1, { soft: true }); }
        }
      }
    }
    if (id === 4) {
      for (let i = 0; i < 10; i++) runner(40 + i, 22 + hh(i, 41) * 30, (hh(i, 42) - 0.5) * 9, 3 + hh(i, 43), i % 2 ? WORKER(i) : townsfolk(i));
    }
    if (id === 6 || id === 7) {
      // río ya frío aguas abajo: la gente se acerca a beber
      const crowd: [number, number, Outfit, Expr][] = [[96, -4.9, townsfolk(2), "grin"], [99, -5.1, WORKER(0), "smile"], [101.5, -4.7, townsfolk(3), "neutral"], [94, 4.9, WORKER(2), "grin"], [104, 5.0, townsfolk(4), "smile"], [91, -5.2, WORKER(3), "neutral"]];
      if (id === 6) crowd.forEach(([x, z, o, e], i) => person({ o, x, z, y: 0.15, i: 60 + i, key: `cr${i}`, opts: { mode: "stand", expr: e, facing: 0 } }));
      const drinkers: [number, number, Outfit, "hatbowl" | "boot" | "sip"][] = [[97.2, -3.5, WORKER(1), "hatbowl"], [98.6, -3.4, townsfolk(5), "boot"], [100.0, -3.5, WORKER(3), "sip"], [96.0, 3.5, WORKER(0), "sip"]];
      drinkers.forEach(([x, z, o, prop], i) => person({ o: prop === "hatbowl" ? { ...o, hat: "hair", hair: "#4a3020" } : o, x, z, i: 70 + i, key: `dr${i}`, opts: { mode: "sit", expr: i % 2 ? "grin" : "smile_closed", prop, facing: 0 } }));
    }
    const firemen = (expr: Expr, hose: boolean, shovel: boolean) => {
      for (let k = 0; k < 3; k++) {
        const x = (id === 8 || hose ? 40.5 : XB + 1.4) + k * 0.9, z = -1.6 + k * 1.5;
        const dig = 0.5 + 0.5 * Math.sin(t * 6 + k * 1.7);
        person({ o: FIREMAN(k), x, z, i: 90 + k, key: `fm${k}`, opts: { mode: "stand", expr, facing: -1, prop: shovel ? ["shovel", dig] : hose && k === 0 ? ["hose", 0.5] : null } });
      }
    };
    if (id === 8) firemen(f > F.q2 ? "nervous" : "stern", false, false);
    if (id === 9) {
      firemen(f > F.flare + 10 ? "shock" : "stern", true, false);
      // chorro de agua: gotas a lo largo de una parábola hacia -x
      for (let j = 0; j < 14; j++) {
        const u = (j / 14 + t * 1.5) % 1, x = 40.0 - u * 9, y = 1.5 + 2.2 * u - 3.6 * u * u;
        card(`drop${Math.floor(u * 4)}`, 256, 256, (p) => fxDrops(p, Math.floor(u * 4) / 4), x, Math.max(0.1, y - 0.4), -1.6 + u * 0.4, 0.8, 0.8, { soft: true });
      }
      if (f > F.flare) { const u = ((f - F.flare) % 18) / 18, k = Math.floor(u * 6) / 6; card(`splash${k}`, 800, 800, (p) => fxSplash(p, k), 31, 0.05, -1.2, 3, 3, { soft: true }); }
    }
    if (id === 10) {
      firemen("stern", false, true);
      for (let k = 0; k < 3; k++) puff(XB + 0.6 + k * 0.9, 0.3, -1.4 + k * 1.5, 0.6, (t * 0.8 + k / 3) % 1);
    }
    if (id === 11) {
      firemen("relief", false, false);
      for (let j = 0; j < 10; j++) { const u = (t * 0.2 + j / 10) % 1, kk = Math.floor(u * 6) / 6; card(`smoke${kk}`, 256, 256, (p) => fxSmoke(p, kk), XB - 6 - j * 2.5, 0.5 + 6 * u, (hh(j, 3) - 0.5) * 4, 3 + 5 * u, 3 + 5 * u, { soft: true }); }
    }
    if (id === 12) {
      // el que se bebería hasta los charcos: a cuatro patas junto a un charco de whisky
      person({ o: WORKER(2), x: 120, z: 3.3, i: 120, key: "puddle", opts: { mode: "sit", expr: f > F.end - 40 ? "grin" : "smile_closed", prop: "sip", facing: 0, headTilt: 8 } });
      card("puddle", 512, 256, (p) => { p.ell(256, 128, 240, 110, "#5a4a40", 0); p.ell(256, 128, 200, 84, "#c9782a", 0); p.ell(200, 100, 60, 18, "#ffd9a0", 0); }, 120.2, 0.02, 2.5, 1.4, 0.7, { flat: true, rot: 0 });
    }
  }
}
