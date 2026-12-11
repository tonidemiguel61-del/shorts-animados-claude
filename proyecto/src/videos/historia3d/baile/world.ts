// Estrasburgo, julio de 1518: una plaza de casas de entramado con tejados muy inclinados, una fuente en el centro,
// la catedral de piedra rosa al fondo (norte, -z) y, desde la toma 8, el escenario de madera con los músicos.
import * as THREE from "three";
import { Outfit, Expr, SKINS, FrontOpts, fxDrum, fxNote } from "../../melaza/toon";
import { rep, cobbleHD, facadeHD, roofHD, planksHD, stoneHD, grassHD } from "../../melaza/paint";
import { Base3D, Batch, Ctx, Mood, box, lam, hh, V, smooth, MOODS, quad } from "../base";
import { SHOTS, camAt, F, prog } from "./story";

const GOWNS = ["#b8463a", "#3f6fa5", "#5d7a3a", "#c9973a", "#7b4a8a", "#a86a4a", "#2f6a6a"];
const TUNICS = ["#8a5a3a", "#4a6a8a", "#6a7a3a", "#9a3a3a", "#5a4a6a", "#b07a3a"];
const woman = (v: number): Outfit => ({ jacket: ["#efe4cc", "#e0d2b0", "#d8c8a8"][v % 3], pants: "#3b3f52", boots: "#4a3426", hat: v % 3 === 2 ? "hair" : "bonnet", hair: ["#5a3b2a", "#a8743a", "#2a201a"][v % 3], dress: GOWNS[v % GOWNS.length], skin: SKINS[v % 4] });
const man = (v: number): Outfit => ({ jacket: TUNICS[v % TUNICS.length], pants: ["#5a4a3a", "#3b3f52", "#6a3a3a"][v % 3], boots: "#3a2a20", hat: v % 2 ? "cap" : "hair", cap: ["#6a2a2a", "#2a3a5a", "#4a4a2a"][v % 3], hair: ["#5a3b2a", "#2a201a", "#8a6a4a"][v % 3], skin: SKINS[(v + 1) % 4], moustache: v % 3 === 1 ? "#4a3020" : undefined, beard: v % 4 === 3 ? "#5a3b2a" : undefined });
const kid = (v: number): Outfit => ({ ...man(v + 2), build: "kid", moustache: undefined, beard: undefined });
const DOCTOR = (v: number): Outfit => ({ jacket: "#1f1b26", pants: "#1f1b26", boots: "#1a1414", hat: "tophat", dress: "#1f1b26", buttons: "#c9a24a", skin: SKINS[v % 3], beard: v % 2 ? "#8a8a8a" : "#4a3020", build: v === 1 ? "stout" : "adult" });
const anyone = (i: number) => (i % 7 === 3 ? kid(i) : i % 2 ? woman(i) : man(i));

export class BaileWorld extends Base3D {
  private stage: THREE.Group;
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const P = 26; // media anchura de la plaza
    const cob = lam("cobble", () => ({ map: rep(cobbleHD(), 2 * P / 6 + 20, 2 * P / 6 + 20), color: "#d8ccc0" }));
    const g = new THREE.Mesh(new THREE.PlaneGeometry(2 * P + 120, 2 * P + 120).rotateX(-Math.PI / 2), cob); g.receiveShadow = true; R.add(g);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2).translate(0, -0.05, 0), lam("far", () => ({ map: rep(grassHD(), 300, 300) })));
    R.add(far);

    // ---- casas de entramado con hastial a la plaza ----
    const WALLS = ["#f2e6cc", "#e8d2a8", "#f0dcc0", "#e6c8b0", "#dfe0c8", "#f4e2b8"];
    const roofs = ["#b04a32", "#a85a3a", "#8a3a2a"];
    let si = 0;
    const house = (x: number, z: number, rotY: number, w: number, h: number) => {
      const s = si++, wall = WALLS[s % WALLS.length];
      const fm = lam(`fac${s % 12}_${w}_${h}`, () => ({ map: facadeHD(`stb${s % 12}_${w}_${h}`, w, h, { wall, shutter: ["#3a6a4a", "#7a3a2a", "#3a4a7a"][s % 3], door: true, timber: true }) }));
      const m = new THREE.Matrix4().makeRotationY(rotY).setPosition(x, 0, z);
      b.add(quad(w, h), fm, m);
      const D = 11, rh = w * 0.85; // profundidad y altura del tejado
      const plaster = lam("pl" + (s % WALLS.length), () => ({ color: wall }));
      b.add(box(-w / 2, w / 2, 0, h, -D, -0.01), plaster, m);
      // hastial triangular
      const tri = new THREE.BufferGeometry().setFromPoints([V(-w / 2, h, 0.01), V(w / 2, h, 0.01), V(0, h + rh, 0.01)]);
      tri.setIndex([0, 1, 2]); tri.computeVertexNormals();
      b.add(tri, plaster, m);
      b.add(box(-w / 2, w / 2, h - 0.2, h + 0.05, -0.05, 0.25), lam("beam", () => ({ color: "#5b3a24" })), m);
      b.add(box(-0.12, 0.12, h, h + rh, -0.05, 0.18), lam("beam", () => ({ color: "#5b3a24" })), m);
      const rm = lam("roof" + (s % 3), () => ({ map: rep(roofHD(roofs[s % 3]), 2, 2), side: THREE.DoubleSide }));
      const slope = Math.atan2(rh, w / 2), L = Math.hypot(rh, w / 2) + 0.4;
      for (const sd of [-1, 1]) {
        const rg = new THREE.PlaneGeometry(L, D + 0.6).rotateX(-Math.PI / 2).rotateZ(sd * slope).translate(sd * (w / 4 + 0.1), h + rh / 2 + 0.1, -D / 2 + 0.2);
        b.add(rg, rm, m);
      }
    };
    const side = (rotY: number, place: (u: number) => [number, number]) => {
      let u = -P - 6;
      while (u < P + 6) { const w = [6, 7, 8][Math.floor(hh(si, 3) * 3)], h = [8, 9.5, 11][Math.floor(hh(si, 4) * 3)]; const [x, z] = place(u + w / 2); house(x, z, rotY, w, h); u += w + 0.04; }
    };
    side(0, (u) => [u, -P]);          // norte, mira a +z
    side(Math.PI, (u) => [-u, P]);    // sur
    side(Math.PI / 2, (u) => [-P, -u]); // oeste
    side(-Math.PI / 2, (u) => [P, u]); // este

    // ---- fuente en el centro ----
    const st = lam("fstone", () => ({ map: rep(stoneHD("fountHD", ["#d8a898", "#cc9a8a", "#e0b4a4", "#c49080"]), 1, 1) }));
    b.add(new THREE.CylinderGeometry(2.4, 2.5, 0.7, 28), st, new THREE.Matrix4().setPosition(0, 0.35, 0));
    b.add(new THREE.CylinderGeometry(2.1, 2.1, 0.05, 28), lam("fwater", () => ({ color: "#5a9ac0" })), new THREE.Matrix4().setPosition(0, 0.66, 0));
    b.add(new THREE.CylinderGeometry(0.3, 0.4, 2.6, 12), st, new THREE.Matrix4().setPosition(0, 1.3, 0));
    b.add(new THREE.CylinderGeometry(0.9, 0.5, 0.35, 16), st, new THREE.Matrix4().setPosition(0, 2.6, 0));

    // ---- la catedral al fondo: nave, fachada y la aguja ----
    const pink = lam("cath", () => ({ map: rep(stoneHD("cathHD", ["#d4968a", "#c88a7e", "#dca094", "#c08074"]), 4, 8) }));
    const cz = -150;
    b.add(box(-22, 22, 0, 60, cz - 20, cz), pink);
    b.add(box(-12, 12, 0, 40, cz - 120, cz - 20), pink);
    b.add(box(4, 18, 60, 72, cz - 16, cz - 4), pink);
    for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(4.5 - k, 5.5 - k, 10, 8), pink, new THREE.Matrix4().setPosition(11, 77 + k * 10, cz - 10));
    b.add(new THREE.ConeGeometry(1.6, 18, 8), pink, new THREE.Matrix4().setPosition(11, 126, cz - 10));
    const rose = new THREE.Mesh(new THREE.CircleGeometry(6, 32), lam("rose", () => ({ color: "#8a7ab0" })));
    rose.position.set(0, 38, cz + 0.05); R.add(rose);
    // casas lejanas alrededor para que no se vea el vacío
    const fb = new Batch();
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2, d = 70 + hh(i, 2) * 120, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.abs(x) < 30 && z < -60 && z > -200) continue;
      const w = 8 + hh(i, 3) * 6, h = 8 + hh(i, 4) * 6;
      fb.add(box(x - w / 2, x + w / 2, 0, h, z - w / 2, z + w / 2), lam("fh" + (i % 4), () => ({ color: WALLS[i % 4] })));
      fb.add(new THREE.ConeGeometry(w * 0.75, w * 0.8, 4).rotateY(Math.PI / 4), lam("roof" + (i % 3), () => ({ map: rep(roofHD(roofs[i % 3]), 2, 2) })), new THREE.Matrix4().setPosition(x, h + w * 0.4, z));
    }
    fb.build(R);

    // ---- escenario de madera (desde la toma 8) ----
    this.stage = new THREE.Group(); R.add(this.stage);
    const sb = new Batch(), wood = lam("stageWood", () => ({ map: rep(planksHD(), 2, 1) })), post = lam("post", () => ({ color: "#6a4a2a" }));
    sb.add(box(-4.5, 4.5, 0, 1.2, -20, -16), wood);
    for (let k = 0; k < 3; k++) sb.add(box(-1, 1, 0, 0.4 * (k + 1), -16 + 0.8 * (2 - k), -16 + 0.8 * (3 - k)), wood);
    for (const x of [-4.4, 4.4]) for (const z of [-19.9, -16.1]) sb.add(box(x - 0.1, x + 0.1, 1.2, 4.2, z - 0.1, z + 0.1), post);
    sb.add(box(-4.6, 4.6, 4.1, 4.3, -20.1, -15.9), post);
    const flags = ["#c0353a", "#f1d35a", "#2f6fae", "#f4efe2"];
    for (let i = 0; i < 12; i++) {
      const x = -4.2 + i * 0.76, tri = new THREE.BufferGeometry().setFromPoints([V(x - 0.3, 4.05, -15.95), V(x + 0.3, 4.05, -15.95), V(x, 3.5, -15.95)]);
      tri.setIndex([0, 1, 2]); tri.computeVertexNormals();
      sb.add(tri, lam("flag" + (i % 4), () => ({ color: flags[i % 4], side: THREE.DoubleSide })));
    }
    sb.build(this.stage);
    b.build(R);
  }

  protected moodOf(id: number, f: number): Mood {
    if (id === 2) { const u = prog(id, f); return u > 0.33 && u < 0.66 ? MOODS.golden : MOODS.day; } // pasan los días
    return super.moodOf(id, f);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card, ph } = c;
    this.stage.visible = id >= 8 && id !== 11;
    const EXPR: Expr[] = ["dazed", "laugh", "pained", "grin", "nervous", "dazed", "shock"];
    /** alguien bailando sin parar */
    const dancer = (i: number, x: number, z: number, o: Outfit, ex?: Expr, speed = 1.6) => {
      const p = ph(i, speed), s = Math.sin(2 * Math.PI * p);
      const opts: FrontOpts = { mode: "march", phase: p, lift: 110, expr: ex ?? EXPR[i % EXPR.length], wave: i % 3 === 0 ? undefined : 0.5 + 0.5 * Math.sin(t * 6 + i),
        tilt: Math.round(10 * s / 5) * 5, headTilt: Math.round(8 * Math.sin(t * 3 + i) / 4) * 4, facing: (i % 3 - 1) as -1 | 0 | 1 };
      person({ o, x, y: 0.05 * Math.abs(s), z, i, key: `d${i}`, opts });
    };
    /** n bailarines en un anillo/disco alrededor de (cx, cz) */
    const crowd = (n: number, cx: number, cz: number, r: number, seed: number, r0 = 0) => {
      for (let k = 0; k < n; k++) {
        const a = hh(k, seed) * Math.PI * 2, d = r0 + (r - r0) * Math.sqrt(hh(k, seed + 1));
        const x = cx + Math.cos(a) * d + 0.3 * Math.sin(t * 0.7 + k), z = cz + Math.sin(a) * d;
        dancer(1000 + seed * 200 + k, x, z, anyone(k + seed));
      }
    };
    const watcher = (i: number, x: number, z: number, o: Outfit, ex: Expr, facing: -1 | 0 | 1 = 0) => person({ o, x, z, i, key: `w${i}`, opts: { mode: "stand", expr: ex, facing } });

    if (id === 1) { crowd(30, 0, 9, 6, 1); crowd(20, 0, 0, 10, 21, 3.2); }
    if (id === 2) {
      dancer(1, -16, 5.5, { ...woman(0), dress: "#b8463a" }, prog(id, f) > 0.6 ? "dazed" : "grin", 1.4);
      watcher(2, -19.5, 2.5, man(1), "shock", 1); watcher(3, -12, 2, woman(3), "nervous", -1);
    }
    if (id === 3) { crowd(18, -8, 2, 4.5, 2); for (let k = 0; k < 5; k++) watcher(20 + k, -15 + k * 3.5, -3.5 - (k % 2), anyone(k + 5), "shock"); }
    if (id === 4) { crowd(150, 0, 0, 20, 3, 3); }
    if (id === 5) {
      // unos siguen; otros caen al suelo agotados
      dancer(51, 7.2, 2.2, woman(4), "pained");
      dancer(52, 3.4, 1.8, man(2), "dazed");
      const down = f > F.fall;
      person({ o: man(3), x: 5.5, z: 3.5, i: 53, key: "f1", opts: down ? { mode: "sit", expr: "dazed", facing: 0, tilt: -10 } : { mode: "march", phase: ph(53, 1.6), lift: 110, expr: "pained" } });
      person({ o: woman(5), x: 6.6, z: 3.0, i: 54, key: "f2", opts: f > F.fall + 14 ? { mode: "sit", expr: "dazed", facing: 1, headTilt: 12 } : { mode: "march", phase: ph(54, 1.6), lift: 110, expr: "nervous" } });
      crowd(16, 5, -3, 4, 5);
    }
    if (id === 6 || id === 7) {
      const talk = Math.floor(f / 5) % 3;
      const big = id === 7 && f > F.more;
      person({ o: DOCTOR(0), x: 17.3, z: -7, i: 61, key: "doc0", opts: { mode: "stand", expr: big ? "grin" : id === 7 ? (talk ? "stern" : "shout") : "stern", facing: -1, wave: big ? 0.5 + 0.5 * Math.sin(t * 5) : undefined } });
      person({ o: DOCTOR(1), x: 18.5, z: -7.6, i: 62, key: "doc1", opts: { mode: "stand", expr: id === 6 ? "nervous" : "smile", facing: -1 } });
      person({ o: DOCTOR(2), x: 16.2, z: -7.8, i: 63, key: "doc2", opts: { mode: "stand", expr: id === 6 ? "stern" : "grin", facing: 1 } });
      if (id === 6) crowd(10, 6, -2, 4, 6);
    }
    const band = (play: boolean) => {
      const bow = play ? Math.floor(f / 3) % 2 : 0;
      person({ o: { ...man(4), hat: "cap", cap: "#c0353a" }, x: -1.6, y: 1.2, z: -18, i: 81, key: "fid", opts: { mode: "stand", expr: play ? "smile_closed" : "neutral", prop: "fiddle", facing: 0, headTilt: play ? 6 + 4 * bow : 0 } });
      person({ o: { ...man(5), hat: "hair" }, x: 1.4, y: 1.2, z: -18, i: 82, key: "drm", opts: { mode: "stand", expr: play ? "grin" : "neutral", prop: ["hammer", play ? (Math.floor(f / 4) % 2) : 0], facing: 0 } });
      card("drum", 260, 240, fxDrum, 2.0, 1.2, -17.6, 0.75, 0.7);
      if (play) for (let j = 0; j < 3; j++) {
        const u = (t * 0.6 + j / 3) % 1, k = j % 2;
        card(`note${k}`, 256, 256, (p) => fxNote(p, k), -1.2 + j * 1.2 + u * 0.8, 3.0 + u * 1.6, -17.8, 0.45, 0.45);
      }
    };
    if (id === 8) {
      band(f > F.stage + 20);
      if (f < F.stage + 20) person({ o: man(0), x: 3.5, y: 1.2, z: -17.2, i: 83, key: "carp", opts: { mode: "stand", expr: "stern", prop: ["hammer", Math.floor(f / 5) % 2], facing: -1 } });
      for (let k = 0; k < 6; k++) dancer(870 + k, (k % 2 ? 1 : -1) * (5 + (k >> 1) * 1.2), -13 + (k >> 1) * 0.8, anyone(k + 3));
    }
    if (id === 9) { band(true); crowd(40, 0, -8, 7, 9, 1.5); }
    if (id === 10) {
      crowd(40, 4, 0, 10, 10);
      for (let k = 0; k < 14; k++) { // más gente que se suma corriendo desde las calles del este
        const x0 = 26 + hh(k, 71) * 8, z = -4 + hh(k, 72) * 12, x = x0 - 3.2 * Math.max(0, t - SHOTS[9].a / 30);
        if (x < 12) dancer(1300 + k, x, z, anyone(k + 30), "laugh");
        else person({ o: anyone(k + 30), x, z, i: 1300 + k, key: `j${k}`, opts: { mode: "march", phase: ph(1300 + k, 2.2), lift: 90, expr: k % 2 ? "grin" : "nervous" } });
      }
    }
    if (id === 11) {
      person({ o: { ...woman(6), dress: "#6a6a72" }, x: -9.3, z: 1.3, i: 111, key: "hungry", opts: { mode: "sit", expr: "pained", prop: "hatbowl", facing: 0 } });
      person({ o: { ...kid(1), jacket: "#7a7a80" }, x: -8.2, z: 0.9, i: 112, key: "hkid", opts: { mode: "stand", expr: "nervous", facing: -1 } });
      crowd(14, -10, -6, 4, 11);
    }
    if (id === 12) { crowd(60, 0, 2, 14, 12, 3); }
    if (id === 13) {
      // la boda: los novios y el tío que no para de bailar
      person({ o: { jacket: "#f4efe2", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#a8743a", dress: "#f7f3ea", skin: SKINS[0] }, x: -19.5, z: -15.2, i: 131, key: "bride", opts: { mode: "stand", expr: "laugh", facing: 1 } });
      person({ o: { ...man(1), jacket: "#2a3a5a", hat: "hair" }, x: -20.2, z: -15.4, i: 132, key: "groom", opts: { mode: "stand", expr: "nervous", facing: 1 } });
      dancer(133, -18.6, -14.2, { ...man(4), build: "stout", moustache: "#4a3020" }, "laugh", 2.2);
      watcher(134, -17.9, -15.6, woman(2), "grin", -1);
    }
    void smooth;
  }
}
