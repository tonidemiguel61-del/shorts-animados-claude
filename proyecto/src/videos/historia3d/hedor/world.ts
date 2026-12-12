// Londres, verano de 1858: el Támesis (agua parda, eje x, z -30..-2, un metro por debajo de las orillas), la orilla
// sur con su calle y casas de ladrillo, el desagüe que vierte al río en x = 10, el Parlamento en la orilla norte
// (fachada gótica en z = -34, torre del reloj en x = 45), la Cámara por dentro (HALL, x = 400) y el colector de
// Bazalgette (SEWER, un túnel de ladrillo a lo largo de z en x = 800).
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS } from "../../melaza/toon";
import { ctex, rep, stoneHD, planksHD, cobbleHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, glow, hh, MOODS, quad } from "../base";
import { fxGlow, fxSmoke, fxStink, fxFlame } from "../dibujos";
import { row, room } from "../kit";
import { SHOTS, camAt, F, HALL, SEWER, prog } from "./story";

const coat = ["#2a2a32", "#3a3048", "#4a3a2a", "#2a3a3a"];
const MP = (v: number): Outfit => ({ jacket: coat[v % 4], pants: "#2a2a30", boots: "#1a1414", hat: "tophat", skin: SKINS[v % 3], moustache: v % 2 ? "#4a3020" : undefined, sash: v % 3 === 0 ? "#f4efe2" : undefined });
const LADY = (v: number): Outfit => ({ jacket: "#e8dcc8", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: ["#7a5a8a", "#5a7a9a", "#9a6a4a"][v % 3], skin: SKINS[v % 3] });
const WORKER = (v: number): Outfit => ({ jacket: ["#6a5040", "#5a5a48", "#4a4038"][v % 3], pants: "#3a3630", boots: "#2a2018", hat: "cap", cap: "#3a3a3a", skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#3a2a1a" : undefined });
const LORD: Outfit = { jacket: "#1e1e26", pants: "#1e1e26", boots: "#141010", hat: "hair", hair: "#e8e4dc", skin: SKINS[0], sash: "#f4efe2", build: "stout" };

const riverTex = () => ctex("riverMud", 512, 512, (g, r) => {
  g.fillStyle = "#6e6a3c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,80,40,0.5)" : "rgba(150,150,80,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 2 + r() * 4, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(170,190,90,0.6)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 8, 2 + r() * 3, 0, 0, 7); g.fill(); }
});
const gothic = () => ctex("gothicFac", 2048, 512, (g) => {
  g.fillStyle = "#d6c08e"; g.fillRect(0, 0, 2048, 512);
  for (let x = 0; x < 2048; x += 64) {
    g.fillStyle = "#c2a874"; g.fillRect(x, 0, 8, 512);
    for (let y = 60; y < 480; y += 140) {
      g.fillStyle = "#3a4458"; g.beginPath(); g.moveTo(x + 18, y + 100); g.lineTo(x + 18, y + 30); g.lineTo(x + 34, y); g.lineTo(x + 50, y + 30); g.lineTo(x + 50, y + 100); g.fill();
      g.strokeStyle = "#a88a5a"; g.lineWidth = 3; g.stroke();
      g.fillStyle = "#c2a874"; g.fillRect(x + 32, y + 6, 4, 94);
    }
  }
  g.fillStyle = "#b89a68"; for (let y = 40; y < 512; y += 140) g.fillRect(0, y - 8, 2048, 6);
});
const clockFace = (p: Pen) => {
  p.ell(128, 128, 118, 118, "#f4efe2", 10); p.ell(128, 128, 96, 96, null, 4);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80], [128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94]], 6); }
  p.stroke([[128, 128], [128, 62]], 8); p.stroke([[128, 128], [176, 140]], 8); p.dot(128, 128, 10);
};
const benchTex = () => ctex("greenBench", 256, 256, (g, r) => {
  g.fillStyle = "#3a6a48"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(20,50,30,0.3)"; g.fillRect(r() * 256, r() * 256, 30, 3); }
});
const panelTex = () => ctex("oakPanel", 256, 256, (g) => {
  g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#4a3018"; g.lineWidth = 8; for (let x = 0; x < 256; x += 64) g.strokeRect(x + 8, 16, 48, 224);
});
const curtain = (p: Pen, wet: number) => {
  for (let i = 0; i < 6; i++) p.poly([[i * 42 + 4, 0], [i * 42 + 46, 0], [i * 42 + 40, 510], [i * 42 + 10, 510]], i % 2 ? "#8a2a32" : "#9a3a3a", 6);
  if (wet) for (let i = 0; i < 14; i++) { const x = 20 + ((i * 37) % 220), y = 120 + ((i * 53) % 360); p.ell(x, y, 10, 16, "rgba(244,244,236,0.9)", 0); p.stroke([[x, y + 14], [x, y + 40 + 20 * (i % 3)]], 6, "rgba(244,244,236,0.85)"); }
};
const brickTunnel = () => ctex("sewerBrick", 512, 512, (g, r) => {
  g.fillStyle = "#6a3a2a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0, k = 0; y < 512; y += 24, k++) for (let x = -(k % 2) * 32; x < 512; x += 64) { const c = 110 + r() * 50; g.fillStyle = `rgb(${c},${c * 0.52},${c * 0.36})`; g.fillRect(x + 2, y + 2, 60, 20); }
});

const STINK = Array.from({ length: 70 }, (_, i) => ({ x: (hh(i, 1) - 0.5) * 120, z: -28 + hh(i, 2) * 24, s: 1.2 + hh(i, 3) * 1.6, v: hh(i, 4) }));

export class HedorWorld extends Base3D {
  private boat: THREE.Group;
  private sewerWater: THREE.MeshLambertMaterial;
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const cob = lam("hCob", () => ({ map: rep(cobbleHD(), 30, 30), color: "#b8aa98" }));
    // orillas: sur (z > -2) y norte (z < -30), el río entre ellas un metro por debajo
    for (const [z0, z1] of [[-2, 120], [-140, -30]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(400, z1 - z0).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), cob); g.receiveShadow = true; R.add(g); }
    const river = new THREE.Mesh(new THREE.PlaneGeometry(400, 28).rotateX(-Math.PI / 2).translate(0, -1, -16), lam("thames", () => ({ map: rep(riverTex(), 40, 3) }))); river.receiveShadow = true; R.add(river);
    const wallM = lam("embank", () => ({ map: rep(stoneHD("embankHD"), 40, 1) }));
    b.add(box(-200, 200, -1.6, 0.25, -2.4, -2), wallM); b.add(box(-200, 200, -1.6, 0.25, -30, -29.6), wallM);
    // calle de la orilla sur: casas de ladrillo mirando al río
    row(b, "hsouth", -80, 80, 9, Math.PI, { walls: ["#c8b89a"], shutters: ["#2a3a2a", "#3a2a2a", "#2a2a3a"], roof: "#5a5a62", slate: true, brick: true, hs: [9, 11, 10], ws: [7, 8, 6] }, (x) => Math.abs(x + 20) < 4);
    // el retrete del patio (toma 13): caseta de tablas
    const plank = lam("privy", () => ({ map: rep(planksHD(), 1, 1), color: "#8a6a4a" }));
    b.add(box(-21, -19, 0, 2.4, 4.2, 6), plank); b.add(box(-21.2, -18.8, 2.4, 2.6, 4, 6.2), lam("privyRoof", () => ({ color: "#4a3a2a" })));
    // el desagüe que vierte al río (x = 10)
    b.add(new THREE.TorusGeometry(0.7, 0.14, 6, 16, Math.PI).translate(10, -0.9, -2.42), lam("archK", () => ({ color: "#5a4a40" })));
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16, 0, Math.PI).translate(10, -0.9, -2.41), glow("drainHole", () => ({ color: "#1a1410" }))); R.add(hole);

    // ---- el Parlamento (orilla norte) ----
    const gm = lam("gothic", () => ({ map: rep(gothic(), 3, 1) }));
    b.add(quad(120, 20).translate(-10, 0, -34), gm);
    b.add(box(-70, 50, 0, 20, -50, -34.02), lam("gothicSide", () => ({ color: "#d0b886" })));
    const roofP = lam("parlRoof", () => ({ color: "#5a6a6a" }));
    b.add(new THREE.CylinderGeometry(0.01, 6, 5, 4, 1).rotateY(Math.PI / 4).scale(10, 1, 1.4).translate(-10, 22.5, -42), roofP);
    for (let x = -68; x <= 48; x += 6) b.add(new THREE.ConeGeometry(0.5, 3, 4).translate(x, 21.5, -34.2), lam("pinnacle", () => ({ color: "#c8b080" })));
    // terraza junto al río
    b.add(box(20, 50, 0, 1.0, -31.4, -31.2), lam("terraceRail", () => ({ color: "#c8b080" })));
    // torre del reloj (x = 45) y torre Victoria (x = -60)
    const towerM = lam("towerK", () => ({ map: rep(gothic(), 0.4, 3) }));
    b.add(box(41, 49, 0, 62, -42, -34), towerM);
    b.add(box(40.5, 49.5, 62, 70, -42.5, -33.5), lam("clockRoom", () => ({ color: "#d6c08e" })));
    b.add(new THREE.ConeGeometry(6.4, 16, 4).rotateY(Math.PI / 4).translate(45, 78, -38), lam("spire", () => ({ color: "#4a5a5a" })));
    b.add(box(-68, -54, 0, 58, -50, -36), towerM);
    for (const [dx, dz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) b.add(new THREE.ConeGeometry(1, 6, 4).translate(-61 + dx * 0.9, 61, -43 + dz * 0.9), lam("pinnacle", () => ({ color: "#c8b080" })));
    const cf = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).translate(45, 66, -33.4), new THREE.MeshLambertMaterial({ map: ctex("clockFaceK", 256, 256, (g) => clockFace(new Pen(g))), transparent: true })); R.add(cf);
    // el puente al este y la ciudad al fondo
    b.add(box(80, 86, -0.4, 0.4, -32, 0), lam("bridge", () => ({ color: "#b8a888" })));
    for (let k = 0; k < 5; k++) b.add(box(81.5, 84.5, -1.6, -0.4, -27 + k * 6, -25 + k * 6), lam("bridge", () => ({ color: "#b8a888" })));
    row(b, "hnorth", -140, -72, -40, 0, { walls: ["#c8b89a"], shutters: ["#2a3a2a"], roof: "#5a5a62", slate: true, brick: true, hs: [10, 12] });
    row(b, "hnorth2", 52, 140, -40, 0, { walls: ["#c8b89a"], shutters: ["#3a2a2a"], roof: "#5a5a62", slate: true, brick: true, hs: [10, 12] });
    row(b, "hfar", -100, 100, 30, Math.PI, { walls: ["#c8b89a"], shutters: ["#2a2a3a"], roof: "#5a5a62", slate: true, brick: true, hs: [12, 14, 10] });
    // la cúpula de San Pablo, a lo lejos
    b.add(new THREE.SphereGeometry(16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(160, 40, -160), lam("dome", () => ({ color: "#8a9a9a" })));
    b.add(new THREE.CylinderGeometry(17, 17, 40, 24).translate(160, 20, -160), lam("domeBase", () => ({ color: "#c8bca0" })));

    // ---- la Cámara de los Comunes (HALL) ----
    const X0 = HALL.x - 6, X1 = HALL.x + 6, Z0 = -6, Z1 = 6;
    room(b, X0, X1, Z0, Z1, 5, lam("oakWall", () => ({ map: rep(panelTex(), 6, 2) })), lam("hallFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#7a5a3a" })), "#3a2a1c");
    const bench = lam("bench", () => ({ map: rep(benchTex(), 4, 1) }));
    for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) {
      const x = HALL.x + sd * (2.2 + r * 1.1);
      b.add(box(x - 0.45, x + 0.45, 0, 0.45 + r * 0.35, Z0 + 0.5, Z1 - 1.5), bench);
      b.add(box(x + sd * 0.4 - 0.08, x + sd * 0.4 + 0.08, 0.45 + r * 0.35, 1.0 + r * 0.35, Z0 + 0.5, Z1 - 1.5), bench);
    }
    b.add(box(HALL.x - 0.8, HALL.x + 0.8, 0, 0.9, -2.2, 0.6), lam("tableK", () => ({ map: rep(planksHD(), 1, 1), color: "#6a3a1a" })));
    b.add(box(HALL.x - 0.8, HALL.x + 0.8, 0, 2.6, Z0 + 0.05, Z0 + 0.8), lam("speaker", () => ({ map: rep(panelTex(), 1, 1), color: "#8a6a4a" })));
    // ventanas con cortinas en la pared del fondo
    for (const x of [-4, -2, 2, 4]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6).translate(HALL.x + x, 2.6, Z0 + 0.01), glow("hallWin", () => ({ color: new THREE.Color(1.15, 1.05, 0.8) }))); w.layers.set(NOINK); R.add(w);
    }

    // ---- el colector de Bazalgette (SEWER) ----
    const tun = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 80, 28, 1, true, 0, Math.PI * 2).rotateX(Math.PI / 2).translate(SEWER.x, 2.6, -10), lam("tunnel", () => ({ map: rep(brickTunnel(), 6, 20), side: THREE.BackSide })));
    tun.receiveShadow = true; R.add(tun);
    this.sewerWater = twoToneWater();
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 80).rotateX(-Math.PI / 2).translate(SEWER.x, 0.35, -10), this.sewerWater); R.add(sw);
    b.add(box(SEWER.x - 2.5, SEWER.x + 2.5, 0, 0.3, -50, 30), lam("sewerFloor", () => ({ color: "#5a4a40" })));

    // la barca del barquero (toma 9)
    this.boat = new THREE.Group();
    const hullG = new THREE.BoxGeometry(3.4, 0.5, 1.3); const hm = new THREE.Mesh(hullG, lam("boatK", () => ({ map: rep(planksHD(), 1, 1), color: "#6a4a2a" }))); hm.position.y = -0.85; hm.castShadow = true;
    this.boat.add(hm); this.boat.position.set(-10, 0, -17); R.add(this.boat);
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, cam, person, card, ph } = c;
    const stink = (x: number, y: number, z: number, s: number, i: number) => { if (c.dist(x, y + s / 2, z) < 2.2 * s) return; const k = Math.floor((t * 6 + i * 1.7) % 6); card(`stink${k}`, 256, 256, (p) => fxStink(p, k), x, y, z, s, s, { soft: true }); };
    const fume = (x: number, y: number, z: number, s: number, i: number) => { if (c.dist(x, y, z) < 2.5 * s) return; const u = (t * 0.25 + hh(i, 5)) % 1, kk = Math.floor(u * 6) / 6; card(`gfume${kk}`, 256, 256, (p) => fxSmoke(p, kk * 0.6, "130,150,70"), x, y + u * 3, z, s * (1 + u), s * (1 + u), { soft: true }); };
    const pinch = (i: number, x: number, z: number, o: Outfit, expr: Expr = "pained", facing: -1 | 0 | 1 = 0, y = 0) =>
      person({ o, x, z, i, y, key: `p${i}`, opts: { mode: "stand", expr, facing, headTilt: -6 + 4 * Math.sin(t * 2 + i) } });
    // el río humea en las tomas de fuera
    if ([1, 3, 4, 5, 6, 9, 12].includes(id)) {
      for (let i = 0; i < STINK.length; i++) {
        const s = STINK[i];
        if (id !== 5 && !c.visible(s.x, 0, s.z, 3)) continue;
        if (i % 2) stink(s.x, -1, s.z, s.s * (id === 5 ? 3 : 1), i); else fume(s.x, -1, s.z, s.s * (id === 5 ? 4 : 1.4), i);
      }
    }
    if (id === 1) {
      pinch(1, 2.5, -0.4, MP(0), "pained", -1); pinch(2, 1.2, -0.8, LADY(1), "shock", 0); pinch(3, 6.5, 0.3, WORKER(2), "pained", 1);
      for (let k = 0; k < 5; k++) pinch(10 + k, -6 - k * 3, 1 + (k % 2) * 2, k % 2 ? LADY(k) : MP(k + 1), k % 2 ? "nervous" : "pained");
    }
    if (id === 2) {
      // diputados corriendo por la terraza hacia la derecha, tapándose la nariz
      for (let k = 0; k < 7; k++) {
        const x = 44 - ((k * 3.1 + (f - SHOTS[1].a) * 0.07) % 18), z = -31.8 - (k % 3) * 0.7;
        person({ o: MP(k), x, z, i: 200 + k, key: `run${k}`, opts: { mode: "march", phase: ph(200 + k, 2.2), expr: k % 2 ? "pained" : "shock", facing: -1, lift: 90 } });
      }
      for (let k = 0; k < 6; k++) stink(30 + k * 3, 1.6, -32 - (k % 2), 0.8, k);
    }
    if (id === 3) {
      // chorro pardo del desagüe y un vecino que vacía un cubo
      for (let j = 0; j < 8; j++) { const u = ((t * 1.6 + j / 8) % 1); card("gush", 128, 128, (p) => p.ell(64, 64, 54, 40, "#5a4a2a", 6), 10 + (hh(j, 3) - 0.5) * 0.6, -0.9 - u * 0.4, -2.6 - u * 1.6, 0.5 + u * 0.4, 0.35); }
      pinch(301, 12.4, -1.2, WORKER(0), "neutral", -1);
      const u = (t * 0.8) % 1;
      if (u < 0.5) card(`slop${Math.floor(u * 10)}`, 128, 128, (p) => p.ell(64, 64, 50, 30, "#6a5a30", 6), 12.2, 0.6 - u * 2.6, -2.6 - u * 0.6, 0.5, 0.3);
    }
    if (id === 4) {
      card("sunHot", 256, 256, (p) => fxGlow(p, "255,230,150"), -40, 90, -150, 80, 80, { soft: true });
      card("sunCore", 256, 256, (p) => { p.ell(128, 128, 60, 60, "#fff4c0", 0); }, -40, 124, -151, 16, 16, { soft: true });
      for (let k = 0; k < 4; k++) pinch(400 + k, -4 - k * 1.6, -0.6 - (k % 2) * 0.8, k % 2 ? LADY(k) : MP(k), k === 1 ? "dazed" : "pained", k % 2 ? 1 : -1);
    }
    if (id === 5) for (let k = 0; k < 10; k++) pinch(500 + k, -40 + k * 9, 3 + (k % 3) * 1.5, k % 2 ? LADY(k) : WORKER(k), "pained");
    if (id === 6) {
      for (let k = 0; k < 3; k++) pinch(600 + k, 48 + k * 1.2, -30.8, MP(k + 2), "pained", -1);
    }
    if (id === 7 || id === 8) {
      // cortinas: empapadas de cal (gotean) en la 7, ya colgadas en la 8
      for (const x of [-4, -2, 2, 4]) card(`curtain${id === 7 ? 1 : 0}`, 256, 512, (p) => curtain(p, 1), HALL.x + x, 1.2, -5.85, 1.5, 3.0);
      // lámparas de gas
      for (const x of [-4, 0, 4]) { const k = Math.floor(t * 10 + x) % 6; card(`gas${k}`, 384, 384, (p) => fxFlame(p, k, 2, false), HALL.x + x, 3.9, -2, 0.18, 0.22, { soft: true }); card("gasGlow", 256, 256, (p) => fxGlow(p, "255,200,120"), HALL.x + x, 3.4, -2, 2.4, 2.0, { soft: true }); }
    }
    if (id === 7) {
      for (let k = 0; k < 3; k++) {
        const x = HALL.x + [-3, -1, 3][k];
        person({ o: WORKER(k), x, z: -5.0, i: 700 + k, key: `cw${k}`, opts: { mode: "stand", expr: "pained", facing: k === 2 ? -1 : 1, prop: ["brush", Math.floor(t * 3 + k) % 2] } });
      }
      card("bucket", 256, 256, (p) => { p.poly([[60, 60], [196, 60], [180, 240], [76, 240]], "#8a8a8a", 8); p.ell(128, 62, 68, 18, "#f4f4ec", 6); }, HALL.x - 2, 0, -4.6, 0.45, 0.45);
      for (let k = 0; k < 4; k++) pinch(710 + k, HALL.x + (k < 2 ? -2.2 - k * 1.1 : 2.2 + (k - 2) * 1.1), -1 + k * 0.6, MP(k), k % 2 ? "pained" : "nervous", k < 2 ? 1 : -1, 0.45 + (k % 2) * 0.35);
    }
    if (id === 8) {
      const voted = f >= F.vote;
      for (let k = 0; k < 12; k++) {
        const sd = k % 2 ? 1 : -1, r = Math.floor(k / 4) % 3, x = HALL.x + sd * (2.2 + r * 1.1), z = -4 + (k % 4) * 1.6 + r * 0.1;
        person({ o: MP(k), x, z, y: 0.45 + r * 0.35, i: 800 + k, key: `mp${k}`, opts: { mode: "sit", expr: voted ? "grin" : "pained", facing: sd > 0 ? -1 : 1, wave: voted ? 0.5 + 0.5 * Math.sin(t * 5 + k) : undefined } });
      }
      person({ o: LORD, x: HALL.x, z: -4.6, y: 0.8, i: 820, key: "speakerMan", opts: { mode: "sit", expr: voted ? "grin" : "stern", facing: 0 } });
    }
    if (id === 9) {
      this.boat.visible = true; this.boat.position.y = 0.05 * Math.sin(t * 2);
      person({ o: WORKER(1), x: -10, z: -17, y: -0.6, i: 901, key: "boatman", opts: { mode: "sit", expr: "pained", facing: 1, headTilt: -10 } });
      card("peg", 128, 128, (p) => { p.poly([[40, 30], [88, 30], [80, 110], [48, 110]], "#c8a060", 6); }, -9.93, 0.32, -16.7, 0.12, 0.12);
    } else this.boat.visible = false;
    if (id === 10 || id === 11) {
      this.sewerWater.map!.offset.y = -t * 0.5;
      for (let k = 0; k < 6; k++) { const z = 16 - k * 9; card("lantern", 256, 256, (p) => fxGlow(p, "255,190,100"), SEWER.x + (k % 2 ? 2.1 : -2.1), 2.3, z, 2.4, 2.4, { soft: true }); const kk = Math.floor(t * 9 + k) % 6; card(`lfl${kk}`, 384, 384, (p) => fxFlame(p, kk, k, false), SEWER.x + (k % 2 ? 2.1 : -2.1), 2.0, z, 0.2, 0.24, { soft: true }); }
    }
    if (id === 10) {
      const u = prog(id, f);
      for (let k = 0; k < 5; k++) {
        const x = SEWER.x + [-0.9, 0.9, -0.5, 0.8, -0.9][k], z = 8 - k * 3.4;
        person({ o: WORKER(k), x, z, y: 0.3, i: 1000 + k, key: `sw${k}`, opts: { mode: "stand", expr: k % 2 ? "grin" : "stern", facing: x > SEWER.x ? -1 : 1, prop: k % 2 ? ["hammer", Math.floor(t * 4 + k) % 2] : ["shovel", Math.floor(t * 3 + k) % 2] } });
      }
      person({ o: { ...MP(3), moustache: "#3a2a1a" }, x: SEWER.x + 0.3, z: 11 - 2 * u, y: 0.3, i: 1010, key: "bazalgette", opts: { mode: "stand", expr: "grin", facing: 0 } });
    }
    if (id === 12) for (let k = 0; k < 6; k++) pinch(1200 + k, -20 + k * 7, 2 + (k % 2), k % 2 ? LADY(k) : MP(k), "nervous");
    if (id === 13) {
      person({ o: { ...WORKER(2), build: "stout" }, x: -20, z: 6.4, i: 1301, key: "privyMan", opts: { mode: "stand", expr: "grin", facing: 0 } });
      pinch(1302, -21.8, 7.8, LADY(0), "pained", 1); pinch(1303, -18.2, 8.0, MP(1), "shock", -1);
      for (let k = 0; k < 4; k++) stink(-20 + (k - 1.5) * 0.7, 1.2 + (k % 2) * 0.6, 6.2, 0.9, k);
      for (let k = 0; k < 3; k++) fume(-20 + (k - 1) * 1.2, 0.2, 6.5, 1.2, k);
    }
  }
}

/** agua parda del colector, con la textura del río (se desliza en pose) */
const twoToneWater = () => {
  const t = riverTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 12); t.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map: t, color: "#9a8a5a" });
};
