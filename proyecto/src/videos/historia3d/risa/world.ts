// Kashasha (Tanganica), enero de 1962: el internado de chicas (edificio encalado con tejado de chapa y porche), el
// patio de tierra roja, un aula abierta por delante (pizarra, pupitres), la mesa del médico y, al oeste, un pueblo
// de chozas redondas con techo de paja, plataneras y acacias. Colinas verdes al fondo.
import * as THREE from "three";
import { Pen, Outfit, Expr, FrontOpts } from "../../melaza/toon";
import { ctex, rep, facadeHD, planksHD, grassHD } from "../../melaza/paint";
import { Base3D, Batch, Ctx, box, rod, lam, hh, V, MOODS, quad } from "../base";
import { fxSign, fxTear, fxHaha } from "../dibujos";
import { SHOTS, camAt, F } from "./story";

const DARK = ["#7a4a30", "#8d5a3b", "#6b4028", "#9a6440", "#5e3a26"];
const GIRL = (v: number): Outfit => ({ jacket: "#f4f1ea", pants: "#2a2a30", boots: "#2a2420", hat: "hair", hair: "#17120f", dress: "#3f6fb5", skin: DARK[v % DARK.length], build: v % 4 === 1 ? "kid" : "adult" });
const KANGA = ["#e0a12a", "#c0353a", "#2f8a6a", "#7b4a9a", "#d96a2a", "#2f5fae"];
const villager = (v: number): Outfit => v % 2
  ? { jacket: KANGA[v % 6], pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#17120f", dress: KANGA[(v + 3) % 6], skin: DARK[v % 5] }
  : { jacket: ["#f2efe6", "#c9b48a", "#6a8ab0", "#9a5a4a"][v % 4], pants: ["#4a4038", "#3b3f52", "#6a5a48"][v % 3], boots: "#3a2a20", hat: v % 4 === 2 ? "cap" : "hair", cap: "#5a4a3a", hair: "#17120f", skin: DARK[(v + 2) % 5], moustache: v % 3 === 1 ? "#1a1410" : undefined };
const TEACHER: Outfit = { jacket: "#e8e0d0", pants: "#3b3f52", boots: "#2a2420", hat: "hair", hair: "#17120f", dress: "#8a5a3a", skin: DARK[3] };
const DOCTOR: Outfit = { jacket: "#f4f4f0", pants: "#5a5f6a", boots: "#2a2420", hat: "hair", hair: "#3a3a3a", skin: "#f0c9a0", moustache: "#6a6a6a", build: "stout" };

const earth = () => ctex("redEarth", 512, 512, (g, r) => {
  g.fillStyle = "#c27a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,80,40,0.35)" : "rgba(220,150,100,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 7, 1 + r() * 4, 0, 0, 7); g.fill(); }
});
const corrugated = () => ctex("corrR", 256, 256, (g) => {
  g.fillStyle = "#a9b0b4"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "rgba(255,255,255,0.25)"); gr.addColorStop(0.5, "rgba(0,0,0,0.15)"); gr.addColorStop(1, "rgba(255,255,255,0.25)"); g.fillStyle = gr; g.fillRect(x, 0, 16, 256); }
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(140,80,40,0.18)"; g.fillRect(Math.random() * 256, 0, 20, 256); }
});
const thatch = () => ctex("thatch", 256, 256, (g, r) => {
  g.fillStyle = "#c9a45a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) { g.strokeStyle = ["#a8843a", "#e0c070", "#8a6a30"][i % 3]; g.lineWidth = 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 14 + r() * 10); g.stroke(); }
});
const board = () => ctex("blackboard", 1024, 384, (g) => {
  g.fillStyle = "#2a3a30"; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = "#6a4a2a"; g.lineWidth = 24; g.strokeRect(0, 0, 1024, 384);
  g.fillStyle = "rgba(240,240,230,0.9)"; g.font = "bold 96px Georgia, serif"; g.textAlign = "center"; g.fillText("EXAMEN", 512, 150);
  g.font = "56px Georgia, serif"; g.fillText("12 × 7 = ?     1962", 512, 270);
});
const books = (p: Pen) => {
  const cols = ["#c0353a", "#2f5fae", "#e0a12a", "#2f8a6a", "#7b4a9a", "#d96a2a"];
  for (let i = 0; i < 6; i++) p.poly([[60 + (i % 2) * 14, 360 - i * 52], [440 - (i % 3) * 10, 360 - i * 52], [440 - (i % 3) * 10, 312 - i * 52], [60 + (i % 2) * 14, 312 - i * 52]], cols[i], 6);
};

/** pupitres del aula: (x, z) de cada alumna sentada; el pupitre va delante (+z) */
const SEATS: [number, number][] = [];
for (const z of [-5.2, -3.4, -1.6]) for (const x of [42.6, 44.6, 46.6, 48.4]) SEATS.push([x, z]);

export class RisaWorld extends Base3D {
  private closed: THREE.Mesh;
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), lam("earth", () => ({ map: rep(earth(), 400, 400) })));
    ground.receiveShadow = true; R.add(ground);
    const grassM = lam("grass", () => ({ map: rep(grassHD(), 4, 4), color: "#a8c070" }));
    for (let i = 0; i < 40; i++) {
      const x = -140 + hh(i, 1) * 280, z = -60 + hh(i, 2) * 120;
      if (Math.abs(x) < 20 && z > -14 && z < 16) continue;
      b.add(new THREE.CircleGeometry(4 + hh(i, 3) * 8, 16).rotateX(-Math.PI / 2).translate(x, 0.01, z), grassM);
    }

    // ---- el internado ----
    const fm = lam("school", () => ({ map: facadeHD("schoolTz", 30, 3.6, { wall: "#f4efe2", shutter: "#3a6aa0", door: true }) }));
    b.add(quad(30, 3.6).translate(0, 0, -4), fm);
    const white = lam("white", () => ({ color: "#f0ebde" }));
    b.add(box(-15, 15, 0, 3.6, -12, -4.01), white);
    const iron = lam("iron", () => ({ map: rep(corrugated(), 6, 2), side: THREE.DoubleSide }));
    for (const s of [-1, 1]) b.add(box(-15.6, 15.6, -0.06, 0.06, -4.6, 4.6), iron, new THREE.Matrix4().compose(V(0, 4.5, -8 + s * 2.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(s * 0.42, 0, 0)), V(1, 1, 1)));
    b.add(box(-15, 15, 3.2, 3.3, -4, -1.2), iron); // porche
    const post = lam("post", () => ({ color: "#6a4a2a" }));
    for (let x = -14.5; x <= 14.5; x += 4.83) b.add(box(x - 0.08, x + 0.08, 0, 3.2, -1.4, -1.24), post);
    b.add(box(-15, 15, 0, 0.18, -4, -1.2), lam("step", () => ({ color: "#b8a890" })));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshLambertMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; fxSign(new Pen(c.getContext("2d")!), "COLEGIO", "#2f5fae", "#f4efe2"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
    sign.position.set(0, 3.0, -1.15); R.add(sign);
    this.closed = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.45), new THREE.MeshLambertMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; fxSign(new Pen(c.getContext("2d")!), "CERRADO", "#7a2a2a", "#f4efe2"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
    this.closed.position.set(0, 1.3, -3.93); this.closed.rotation.z = 0.08; R.add(this.closed);
    // mástil con bandera
    b.add(box(9.9, 10.1, 0, 7, 3.9, 4.1), lam("pole", () => ({ color: "#d8d8d8" })));
    const flag = ["#1eb53a", "#fcd116", "#000000"];
    flag.forEach((col, i) => b.add(box(10.1, 11.9, 6.4 - i * 0.3, 6.7 - i * 0.3, 3.98, 4.02), lam("flag" + i, () => ({ color: col }))));

    // ---- aula abierta por delante (x 40..50, z -8..0) ----
    const wallM = lam("classWall", () => ({ color: "#ece2c8" }));
    b.add(box(40, 50, 0, 3, -8.2, -8), wallM); b.add(box(39.8, 40, 0, 3, -8.2, 0), wallM); b.add(box(50, 50.2, 0, 3, -8.2, 0), wallM);
    b.add(box(40, 50, -0.02, 0.02, -8, 0), lam("classFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#b89a7a" })));
    const bb = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.9).translate(45, 1.8, -7.98), lam("board", () => ({ map: board() }))); R.add(bb);
    const deskM = lam("desk", () => ({ map: rep(planksHD(), 1, 1), color: "#a07a52" }));
    for (const [x, z] of SEATS) {
      b.add(box(x - 0.55, x + 0.55, 0.68, 0.76, z + 0.25, z + 0.85), deskM);
      for (const dx of [-0.5, 0.5]) b.add(box(x + dx - 0.04, x + dx + 0.04, 0, 0.68, z + 0.5, z + 0.58), deskM);
    }
    // mesa del médico con el microscopio
    b.add(box(18.8, 20.4, 0.74, 0.8, -1.8, -0.8), deskM);
    for (const [x, z] of [[18.9, -1.7], [20.3, -1.7], [18.9, -0.9], [20.3, -0.9]]) b.add(box(x - 0.04, x + 0.04, 0, 0.74, z - 0.04, z + 0.04), deskM);
    const blk = lam("scope", () => ({ color: "#2a2c30" }));
    b.add(box(19.2, 19.6, 0.8, 0.86, -1.5, -1.1), blk);
    b.add(rod(V(19.4, 0.86, -1.45), V(19.45, 1.2, -1.35), 0.07), blk);
    b.add(rod(V(19.45, 1.15, -1.35), V(19.45, 1.32, -1.2), 0.1), blk);

    // ---- el pueblo: chozas redondas ----
    const mud = lam("mud", () => ({ color: "#b8865a" })), straw = lam("thatch", () => ({ map: rep(thatch(), 3, 2) }));
    for (let i = 0; i < 26; i++) {
      const a = hh(i, 11) * Math.PI * 2, d = 7 + 15 * Math.sqrt(hh(i, 12)), x = -80 + Math.cos(a) * d, z = -2 + Math.sin(a) * d * 0.8;
      if (Math.hypot(x + 79, z - 5) < 5 || Math.hypot(x + 72.5, z - 11.5) < 4.6) continue; // la plaza y el sitio de la cámara de la toma 7
      const r = 1.8 + hh(i, 13) * 0.8;
      b.add(new THREE.CylinderGeometry(r, r, 2.2, 20).translate(x, 1.1, z), mud);
      b.add(new THREE.ConeGeometry(r + 0.6, 2.4, 20).translate(x, 3.4, z), straw);
    }
    // ---- árboles: plataneras y acacias ----
    const trunk = lam("trunk", () => ({ color: "#7a5a3a" })), leaf = lam("leafB", () => ({ color: "#5f9a3a", side: THREE.DoubleSide })), leaf2 = lam("leafA", () => ({ color: "#6f8a3a" }));
    const banana = (x: number, z: number, s: number) => {
      b.add(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 2.6 * s, 8).translate(x, 1.3 * s, z), lam("bTrunk", () => ({ color: "#8a9a4a" })));
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + hh(k, x);
        b.add(new THREE.PlaneGeometry(2.2 * s, 0.6 * s).translate(1.1 * s, 0, 0).rotateZ(0.5).rotateY(a).translate(x, 2.6 * s, z), leaf);
      }
    };
    const acacia = (x: number, z: number, s: number) => {
      b.add(rod(V(x, 0, z), V(x + 0.6 * s, 4 * s, z), 0.3 * s), trunk);
      b.add(new THREE.CylinderGeometry(3.2 * s, 2.6 * s, 0.9 * s, 16).translate(x + 0.6 * s, 4.4 * s, z), leaf2);
    };
    for (let i = 0; i < 30; i++) { const x = -110 + hh(i, 21) * 60, z = -30 + hh(i, 22) * 50; if (Math.hypot(x + 80, z) > 24) banana(x, z, 0.9 + 0.4 * hh(i, 23)); }
    for (const [x, z] of [[-90, 10], [-68, -8], [-74, 16], [-96, -6], [-86, 14]]) banana(x, z, 1.1);
    for (const [x, z, s] of [[-22, -16, 1.2], [24, -18, 1.3], [32, 8, 1.0], [-26, 10, 1.1], [60, -20, 1.4], [-50, -30, 1.2], [70, 10, 1.1], [-40, 25, 1.2]] as const) acacia(x, z, s);
    for (let i = 0; i < 30; i++) { const a = hh(i, 30) * Math.PI * 2, d = 150 + hh(i, 31) * 200; acacia(Math.cos(a) * d, Math.sin(a) * d, 1 + hh(i, 32)); }
    b.build(R);
    // colinas verdes
    const hills = new Batch();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + hh(i, 40) * 0.3, d = 560 + hh(i, 41) * 300, w = 150 + hh(i, 42) * 170;
      hills.add(new THREE.SphereGeometry(1, 24, 12).scale(w, 50 + hh(i, 43) * 70, w * 0.6).translate(Math.cos(a) * d, -6, Math.sin(a) * d), lam("hill" + (i % 3), () => ({ color: ["#6f9a4a", "#5f8a4a", "#7fa85a"][i % 3] })));
    }
    hills.build(R, false);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card, ph } = c;
    this.closed.visible = id === 1 || (id === 6 && f >= F.close) || id === 12;
    /** alguien riéndose a carcajadas: cabeza atrás y adelante, a veces con el «JA JA» encima */
    const laugher = (i: number, x: number, z: number, o: Outfit, haha = false, extra: Partial<FrontOpts> = {}, y = 0) => {
      const s = Math.sin(t * 9 + i * 1.3);
      person({ o, x, y, z, i, key: `l${i}`, opts: { mode: "stand", expr: "laugh", headTilt: Math.round(s * 2) * 4, tilt: Math.round(Math.sin(t * 4.5 + i) * 2) * 3, facing: ((i % 3) - 1) as -1 | 0 | 1, ...extra } });
      if (haha) { const k = Math.floor(t * 6 + i) % 3; card(`haha${k}`, 512, 256, (p) => fxHaha(p, k), x + 0.3, y + 2.15 + 0.05 * s, z, 0.9, 0.45); }
    };
    const plain = (i: number, x: number, z: number, o: Outfit, expr: Expr, facing: -1 | 0 | 1 = 0, y = 0) => person({ o, x, y, z, i, key: `p${i}`, opts: { mode: "stand", expr, facing } });

    if (id === 1) { for (let k = 0; k < 9; k++) laugher(10 + k, -3.6 + k * 0.9, 0.2 + (k % 3) * 0.9, GIRL(k), k % 3 === 0); }
    if (id === 2 || id === 12) {
      for (let k = 0; k < 24; k++) { const x = -12 + hh(k, 5) * 24, z = 1 + hh(k, 6) * 11; id === 2 ? plain(200 + k, x, z, GIRL(k), "smile", 0) : laugher(200 + k, x, z, GIRL(k)); }
    }
    if (id === 3 || id === 10 || id === 13) {
      // el aula: alumnas sentadas tras los pupitres y la maestra en la pizarra
      SEATS.forEach(([x, z], k) => {
        if (id === 10 && (k === 1 || k === 5)) return;
        if (id === 13 && (k === 2 || k === 6)) return;
        const funny = id === 3 && k < 3 && f >= F.laugh + k * 6;
        const s = Math.sin(t * 9 + k);
        person({ o: GIRL(k + 3), x, z, i: 300 + k, key: `s${k}`, opts: { mode: "sit", expr: funny ? "laugh" : id === 13 ? "nervous" : id === 3 && f > F.laugh + 30 ? "shock" : "neutral", headTilt: funny ? Math.round(s * 2) * 4 : 0, facing: 0 } });
        if (funny && k === 0) { const kk = Math.floor(t * 6) % 3; card(`haha${kk}`, 512, 256, (p) => fxHaha(p, kk), x + 0.4, 1.45, z, 0.8, 0.4); }
      });
      if (id !== 10) person({ o: TEACHER, x: 46.8, z: -7.2, i: 320, key: "teacher", opts: { mode: "stand", expr: id === 3 && f > F.laugh + 20 ? "shock" : "stern", facing: -1, wave: id === 13 ? 0.5 + 0.5 * Math.sin(t * 4) : undefined } });
    }
    if (id === 10) {
      // la alumna con exceso de estrés: montaña de libros... y estalla de risa
      const burst = f >= F.burst;
      const [x, z] = SEATS[1];
      person({ o: GIRL(1), x, y: 0.28, z, i: 310, key: "stress", opts: burst ? { mode: "sit", expr: "laugh", headTilt: Math.round(Math.sin(t * 9) * 2) * 4, facing: 0 } : { mode: "sit", expr: "nervous", facing: 0, headTilt: -6 } });
      card("books", 512, 400, books, x + 0.42, 0.76, z + 0.6, 0.5, 0.4);
      if (burst) { const kk = Math.floor(t * 6) % 3; card(`haha${kk}`, 512, 256, (p) => fxHaha(p, kk), x + 0.1, 1.5, z, 0.9, 0.45); }
    }
    if (id === 4) {
      for (let k = 0; k < 100; k++) { const x = -13 + hh(k, 7) * 26, z = -0.5 + hh(k, 8) * 13; laugher(400 + k, x, z, GIRL(k), k % 9 === 0); }
    }
    if (id === 5) {
      // llantos y desmayos
      const [x0, z0] = [-6.5, 5];
      person({ o: GIRL(2), x: x0, z: z0, i: 501, key: "cry", opts: { mode: "stand", expr: "pained", facing: 0 } });
      card("tear", 128, 128, fxTear, x0 + 0.02, 1.52 - ((t * 0.8) % 0.25), z0 + 0.05, 0.28, 0.28);
      const down = f >= F.faint;
      person({ o: GIRL(4), x: x0 + 1.1, z: z0 - 0.6, i: 502, key: "faint", opts: down ? { mode: "sit", expr: "dazed", facing: 1, headTilt: 14 } : { mode: "stand", expr: "laugh", headTilt: Math.round(Math.sin(t * 9) * 2) * 4 } });
      laugher(503, x0 - 1.2, z0 - 0.9, GIRL(5));
      for (let k = 0; k < 10; k++) laugher(510 + k, -10 + hh(k, 50) * 8, -0.5 + hh(k, 51) * 3, GIRL(k + 2));
    }
    if (id === 6) { plain(601, 2.6, 0.6, TEACHER, "stern", -1); for (let k = 0; k < 6; k++) plain(610 + k, -4 + k * 1.2, 3 + (k % 2), GIRL(k), "nervous", 0); }
    if (id === 7 || id === 8) {
      const u = (f - SHOTS[6].a) / 30;
      if (id === 7) {
        person({ o: GIRL(0), x: -74 - Math.min(4, u * 0.9), z: 6.5, i: 701, key: "home", opts: { mode: u < 4.4 ? "stroll" : "stand", phase: ph(701, 1.6), expr: "laugh", facing: 0 } });
        const fam: [number, number, Outfit][] = [[-80.5, 3.5, villager(1)], [-82, 4.6, villager(2)], [-79.2, 2.8, { ...villager(3), build: "kid" }], [-83.4, 3.2, villager(4)]];
        fam.forEach(([x, z, o], k) => (f > SHOTS[6].a + 40 + k * 10 ? laugher(710 + k, x, z, o, k === 1) : plain(710 + k, x, z, o, "smile", 1)));
      } else {
        for (let k = 0; k < 70; k++) { const a = hh(k, 81) * Math.PI * 2, d = 3 + 16 * Math.sqrt(hh(k, 82)); laugher(800 + k, -80 + Math.cos(a) * d, 2 + Math.sin(a) * d * 0.8, k % 7 === 2 ? GIRL(k) : villager(k), k % 10 === 0); }
      }
    }
    if (id === 9) {
      const no = Math.floor(f / 7) % 2;
      person({ o: DOCTOR, x: 20.5, z: -1.05, i: 901, key: "doc", opts: { mode: "stand", expr: "stern", headTilt: no ? 7 : -7, facing: no ? 1 : -1 } });
    }
    if (id === 11) {
      // la risa se contagia de una en una por la fila
      for (let k = 0; k < 6; k++) {
        const x = 4.6 - k * 1.15, z = 8.4 + (k % 2) * 0.4, o = k % 2 ? GIRL(k) : villager(k + 1);
        if (f >= F.chain + 10 + k * 9) laugher(1100 + k, x, z, o, k === 0);
        else plain(1100 + k, x, z, o, "neutral", 1);
      }
    }
    if (id === 13) {
      // en pleno examen, uno se ríe
      const [x, z] = SEATS[2];
      person({ o: villager(2), x: x + 0.01, z: z - 0.01, i: 1301, key: "giggle", opts: { mode: "sit", expr: "laugh", headTilt: Math.round(Math.sin(t * 9) * 2) * 4, facing: 0 } });
    }
  }
}
