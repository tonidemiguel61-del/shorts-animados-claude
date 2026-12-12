// Japón, agosto de 1945, en tono respetuoso: una calle de Hiroshima con casas de madera (eje x) y, muy lejos al noroeste,
// el destello y la nube; el tren por el campo (x = 200); la bahía de Nagasaki con sus colinas (x = 500) y la oficina
// (OFFICE, x = 400) con su ventana; el jardín de los años de paz con el cerezo y las grullas de papel (x = 600).
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS } from "../../melaza/toon";
import { ctex, rep, grassHD, planksHD, roofHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, glow, hh, MOODS, quad } from "../base";
import { fxGlow, fxSmoke } from "../dibujos";
import { tree, room } from "../kit";
import { SHOTS, camAt, F, OFFICE, prog } from "./story";

const SK = "#f0cfa4";
const YAMA: Outfit = { jacket: "#d8d0bc", pants: "#5a5a50", boots: "#3a3028", hat: "hair", hair: "#1a1612", skin: SK };
const YAMA_B: Outfit = { ...YAMA, hat: "bandage" };
const YAMA_OLD: Outfit = { jacket: "#4a4a58", pants: "#3a3a44", boots: "#2a2420", hat: "hair", hair: "#e8e4dc", skin: SK };
const BOSS: Outfit = { jacket: "#3a3a44", pants: "#3a3a44", boots: "#1a1414", hat: "hair", hair: "#2a2420", skin: SK, moustache: "#2a2420" };
const PERSON = (v: number): Outfit => ({ jacket: ["#d8d0bc", "#5a6a7a", "#8a7a5a", "#f4f0e8"][v % 4], pants: ["#4a4a44", "#6a6458"][v % 2], boots: "#3a3028", hat: v % 3 === 2 ? "bonnet" : "hair", hair: "#1a1612", dress: v % 3 === 2 ? ["#7a8aa8", "#a87a7a"][v % 2] : undefined, skin: SK });
const KID = (v: number): Outfit => ({ jacket: ["#e8402a", "#3a7ad8", "#f2c24a", "#4aa86a"][v % 4], pants: "#3a3a4a", boots: "#f4f4ec", hat: "hair", hair: "#1a1612", skin: SK, build: "kid" });
const UNLUCKY: Outfit = { jacket: "#6a7a8a", pants: "#3a3a44", boots: "#2a2420", hat: "hair", hair: "#3a2a1a", skin: SKINS[0] };

/** nube en forma de hongo, estilizada (sin detalle de daños), 512 x 768; u = cuánto ha crecido 0..1 */
const mushroom = (p: Pen, u: number) => {
  const g = p.g, k = 0.4 + 0.6 * u;
  g.save(); g.translate(256, 740); g.scale(k, k);
  p.poly([[-50, 0], [-36, -380], [36, -380], [50, 0]], "#d8d0c4", 0);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; p.ell(Math.cos(a) * 150, -470 + Math.sin(a) * 60, 110, 80, i % 2 ? "#e8e2d8" : "#d4ccc0", 0); }
  p.ell(0, -500, 170, 110, "#f0ebe2", 0);
  p.ell(0, -390, 80, 26, "#e8c49a", 0);
  for (let i = 0; i < 6; i++) p.ell(-140 + i * 56, 0, 70, 30, "#cfc6b8", 0);
  g.restore();
};
/** grulla de papel 128 x 128 */
const crane = (p: Pen, v: number) => {
  const col = ["#e8402a", "#f2c24a", "#3a7ad8", "#f4f0e8", "#c25a9a", "#4aa86a"][v % 6];
  p.poly([[20, 70], [64, 40], [108, 70], [64, 80]], col, 4); p.poly([[64, 40], [50, 10], [64, 60]], col, 4); p.poly([[64, 60], [90, 30], [100, 60]], col, 4);
};
const shoji = () => ctex("shoji", 512, 512, (g) => {
  g.fillStyle = "#e8e0c8"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#5a4030"; g.lineWidth = 10; for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
const woodHouse = () => ctex("jpHouse", 1024, 512, (g, r) => {
  g.fillStyle = "#6a5240"; g.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 16) { g.fillStyle = `rgba(40,28,18,${0.2 + r() * 0.2})`; g.fillRect(x, 0, 3, 512); }
  for (const x of [80, 400, 720]) { g.fillStyle = "#e8e0c8"; g.fillRect(x, 200, 220, 220); g.strokeStyle = "#3a2a1a"; g.lineWidth = 8; g.strokeRect(x, 200, 220, 220); g.beginPath(); g.moveTo(x + 110, 200); g.lineTo(x + 110, 420); g.moveTo(x, 310); g.lineTo(x + 220, 310); g.stroke(); }
  g.fillStyle = "#3a2a1a"; g.fillRect(0, 150, 1024, 14);
});
const windowView = () => ctex("nagWin", 512, 384, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#8cbbe6"); gr.addColorStop(1, "#d8e8f0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#6a8a5a"; g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(160, 180, 300, 260); g.quadraticCurveTo(420, 200, 512, 250); g.lineTo(512, 384); g.lineTo(0, 384); g.fill();
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 14; g.strokeRect(0, 0, 512, 384); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 384); g.moveTo(0, 192); g.lineTo(512, 192); g.stroke();
});
/** locomotora de vapor con dos vagones, de perfil (mira a -x), 2048 x 512 */
const train = (p: Pen, ph: number) => {
  const wheel = (x: number, r: number) => { p.ell(x, 450, r, r, "#2a2a2e", 7); p.stroke([[x, 450], [x + Math.cos(ph * 6.28) * r * 0.8, 450 + Math.sin(ph * 6.28) * r * 0.8]], 6, "#8a8a8a"); };
  p.poly([[40, 420], [40, 260], [260, 260], [300, 200], [520, 200], [520, 420]], "#2a2a32", 8);
  p.ell(110, 330, 70, 70, "#3a3a44", 7); p.poly([[90, 260], [90, 180], [140, 180], [140, 260]], "#2a2a32", 7);
  p.poly([[380, 200], [380, 140], [520, 140], [520, 200]], "#2a2a32", 7);
  for (const x of [100, 200, 300, 420]) wheel(x, x < 300 ? 52 : 40);
  for (let c = 0; c < 2; c++) {
    const x0 = 560 + c * 720;
    p.poly([[x0, 420], [x0, 190], [x0 + 680, 190], [x0 + 680, 420]], "#5a3a2a", 8);
    p.poly([[x0 - 10, 190], [x0 + 340, 160], [x0 + 690, 190]], "#3a2a22", 7);
    for (let w = 0; w < 5; w++) p.poly([[x0 + 40 + w * 128, 230], [x0 + 130 + w * 128, 230], [x0 + 130 + w * 128, 320], [x0 + 40 + w * 128, 320]], "#d8e0e8", 5);
    for (const x of [x0 + 90, x0 + 200, x0 + 480, x0 + 590]) wheel(x, 34);
  }
};
const unluckyCloud = (p: Pen, k: number) => {
  for (let i = 0; i < 5; i++) p.ell(60 + i * 34, 70 + (i % 2) * 14, 44, 34, "#7a808a", 6);
  for (let i = 0; i < 6; i++) { const x = 60 + i * 28, y = 130 + ((k * 23 + i * 37) % 100); p.stroke([[x, y], [x - 4, y + 22]], 6, "#8fb8e8"); }
};

export class BombasWorld extends Base3D {
  private flashMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, fog: false });
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const dirt = lam("jpStreet", () => ({ color: "#b8a888" }));
    const g0 = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), dirt); g0.receiveShadow = true; R.add(g0);
    // casas de madera a los dos lados de la calle de Hiroshima
    const fac = lam("jpFac", () => ({ map: woodHouse() })), side = lam("jpSide", () => ({ color: "#5a4434" }));
    const roofM = lam("jpRoof", () => ({ map: rep(roofHD("#4a4e58", true), 2, 2), side: THREE.DoubleSide }));
    for (const [sd, z] of [[1, -5], [-1, 5]] as const) for (let x = -40; x < 40; x += 8.2) {
      if (sd < 0 && x > -10 && x < 2) continue;
      const m = new THREE.Matrix4().makeRotationY(sd > 0 ? 0 : Math.PI).setPosition(x + 4, 0, z);
      b.add(quad(8, 4.4), fac, m); b.add(box(-4, 4, 0, 4.4, -7, -0.01), side, m);
      for (const s2 of [-1, 1]) b.add(new THREE.PlaneGeometry(8.8, 4.4).rotateX(-Math.PI / 2 + s2 * 0.5).translate(0, 5.4, -3.5 + s2 * 1.9), roofM, m);
    }
    for (let i = 0; i < 10; i++) b.add(new THREE.CylinderGeometry(0.1, 0.12, 7, 6).translate(-36 + i * 8, 3.5, -4.2), lam("pole", () => ({ color: "#5a4a3a" })));
    b.add(box(-40, 40, 6.6, 6.64, -4.22, -4.18), lam("wire", () => ({ color: "#2a2a2a" })));
    // el campo y la vía del tren (x = 200)
    const fieldM = lam("jpField", () => ({ map: rep(grassHD(), 40, 40), color: "#9ac878" }));
    const fg = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2).translate(200, 0.01, 0), fieldM); fg.receiveShadow = true; R.add(fg);
    b.add(box(100, 300, 0, 0.3, -1.6, 1.6), lam("ballast", () => ({ color: "#8a8070" })));
    for (const z of [-0.7, 0.7]) b.add(box(100, 300, 0.3, 0.42, z - 0.05, z + 0.05), lam("rail", () => ({ color: "#5a5a60" })));
    for (let i = 0; i < 30; i++) b.add(new THREE.SphereGeometry(1, 16, 8).scale(20 + hh(i, 1) * 20, 8 + hh(i, 2) * 10, 14).translate(110 + i * 7, -2, -50 - hh(i, 3) * 30), lam("jpHill", () => ({ color: "#5a8a4a" })));
    for (let i = 0; i < 18; i++) tree(b, 120 + hh(i, 4) * 160, -8 - hh(i, 5) * 20, 1.2, "#4a7a3a", true);
    // Nagasaki: bahía y colinas (x = 500)
    const bay = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2).translate(470, 0.02, -100), lam("nagBay", () => ({ color: "#4a7aa8" }))); R.add(bay);
    for (let i = 0; i < 14; i++) b.add(new THREE.SphereGeometry(1, 16, 8).scale(40 + hh(i, 6) * 40, 30 + hh(i, 7) * 30, 30).translate(400 + i * 14, -6, -160 - hh(i, 8) * 30), lam("nagHill", () => ({ color: "#4a7a4a" })));
    for (let i = 0; i < 40; i++) { const x = 470 + (hh(i, 9) - 0.5) * 60, z = -2 - hh(i, 10) * 20; b.add(box(x - 1.6, x + 1.6, 0, 2.6, z - 1.4, z + 1.4), lam("nagH" + (i % 3), () => ({ color: ["#e8e0c8", "#d8c8a8", "#c8b898"][i % 3] }))); b.add(new THREE.ConeGeometry(2.4, 1.4, 4).rotateY(Math.PI / 4).translate(x, 3.3, z), roofM); }
    // la oficina
    const OX = OFFICE.x;
    room(b, OX - 3, OX + 3, -3, 4, 3, lam("offWall", () => ({ map: rep(shoji(), 3, 1) })), lam("offFloor", () => ({ map: rep(planksHD(), 2, 2), color: "#9a7a5a" })), "#5a4030");
    b.add(box(OX - 1.2, OX + 0.6, 0.72, 0.78, -1.9, -1.0), lam("desk", () => ({ map: rep(planksHD(), 1, 1), color: "#6a4a2a" })));
    for (const [x, z] of [[-1.1, -1.8], [0.5, -1.8], [-1.1, -1.1], [0.5, -1.1]]) b.add(box(OX + x - 0.05, OX + x + 0.05, 0, 0.72, z - 0.05, z + 0.05), lam("desk", () => ({ color: "#6a4a2a" })));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35).translate(OX - 0.6, 1.8, -2.98), new THREE.MeshBasicMaterial({ map: windowView() })); win.layers.set(NOINK); R.add(win);
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35).translate(OX - 0.6, 1.8, -2.97), this.flashMat); wf.layers.set(NOINK); R.add(wf);
    // el jardín (x = 600)
    const gg = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2).translate(600, 0.01, 0), lam("garden", () => ({ map: rep(grassHD(), 20, 20), color: "#a8c888" }))); gg.receiveShadow = true; R.add(gg);
    for (const [x, z] of [[596, -3], [605, -5], [592, 2]]) tree(b, x, z, 1.4, "#f2b8c8");
    b.add(box(597, 603, 0, 0.12, -1.0, 1.4), lam("path", () => ({ color: "#d8d0c0" })));
    // cuerdas de grullas (toma 12-14)
    for (const x of [598, 602]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5).translate(x, 1.3, -1.8), lam("pole", () => ({ color: "#5a4a3a" })));
    b.add(box(598, 602, 2.5, 2.53, -1.82, -1.78), lam("wire", () => ({ color: "#2a2a2a" })));
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card, ph } = c;
    const cloud = (x: number, z: number, f0: number, s: number) => {
      if (f < f0) return;
      const u = Math.min(1, (f - f0) / 90);
      if (f - f0 < 10) card("flash", 256, 256, (p) => fxGlow(p, "255,255,240"), x, 4, z, s * 2.2 * (1 - (f - f0) / 10) + s * 0.4, s * 2.2 * (1 - (f - f0) / 10) + s * 0.4, { soft: true });
      card(`mush${Math.floor(u * 8)}`, 512, 768, (p) => mushroom(p, Math.floor(u * 8) / 8), x, -s * 0.05, z, s * 0.66, s);
    };
    if (id === 1 || id === 4) cloud(-700, -150, id === 1 ? F.flash1 : -999, 360);
    if (id === 2) cloud(440, -400, F.flash2, 260);
    if (id === 1 || id === 3 || id === 4) {
      const walk = id === 3;
      const x = walk ? 2 - 0.8 * ((f - SHOTS[2].a) / 30) : 0.4;
      person({ o: YAMA, x, z: 0.6, i: 1, key: "yama", opts: { mode: walk ? "stroll" : "stand", phase: ph(1, 1.6), expr: id === 4 ? "shock" : id === 1 && f > F.flash1 ? "shock" : "neutral", facing: walk ? -1 : 0 } });
      if (walk) card("brief", 128, 128, (p) => p.poly([[14, 40], [114, 40], [114, 110], [14, 110]], "#4a3020", 6), x + 0.32, 0.55, 0.62, 0.32, 0.32);
      for (let k = 0; k < 4; k++) person({ o: PERSON(k), x: -6 - k * 3.4, z: -1 + (k % 2) * 2.4, i: 10 + k, key: `pp${k}`, opts: { mode: "stand", expr: id === 3 ? "neutral" : "shock", facing: 0 } });
    }
    if (id === 5) {
      person({ o: YAMA_B, x: -4.6, z: -3.6, i: 1, key: "yamaSit", opts: { mode: "sit", expr: "dazed", facing: 0, headTilt: -8 } });
      card("dust", 256, 256, (p) => fxSmoke(p, 0.5, "200,190,170"), -8, 1.6, -6, 6, 4, { soft: true });
    }
    if (id === 6 || id === 15) {
      const x = 208 - 3.5 * ((f - SHOTS[5].a) / 30);
      const k8 = Math.floor(ph(2, 2) * 8) / 8;
      if (id === 6) {
        card(`train${k8}`, 2048, 512, (p) => train(p, k8), x + 9, 0.3, 0, 18, 4.5);
        for (let j = 0; j < 6; j++) { const s = ((t * 0.5 + j / 6) % 1), kk = Math.floor(s * 6) / 6; card(`tsm${kk}`, 256, 256, (p) => fxSmoke(p, kk, "220,220,220"), x + 1.1 + s * 6, 4.4 + s * 3, 0, 1.5 + s * 3, 1.5 + s * 3, { soft: true }); }
      }
    }
    this.flashMat.opacity = id === 10 && f >= F.flash3 ? 1 : 0;
    if (id === 8 || id === 9 || id === 10) {
      const flash = id === 10 && f >= F.flash3;
      const walkIn = id === 8 ? Math.min(1, (f - F.arrive) / 40) : 1;
      person({ o: YAMA_B, x: OFFICE.x + 1.6 - 1.2 * walkIn, z: -0.4, i: 1, key: "yamaOff", opts: { mode: walkIn < 1 ? "stroll" : "stand", phase: ph(1, 1.6), expr: flash ? "shock" : id === 9 ? "shout" : "pained", facing: -1, wave: id === 9 ? 0.5 + 0.4 * Math.sin(t * 5) : undefined } });
      person({ o: BOSS, x: OFFICE.x - 0.6, z: -2.2, i: 2, key: "boss", opts: { mode: "sit", expr: flash ? "shock" : id === 9 ? "nervous" : "neutral", facing: 1 } });
      if (flash) {
        const u = (f - F.flash3) / 12;
        card("winFlash", 256, 256, (p) => fxGlow(p, "255,255,250"), OFFICE.x - 0.6, 0.2, -2.8, 5 + 6 * Math.min(1, u), 5 + 6 * Math.min(1, u), { soft: true });
      }
    }
    if (id >= 11 && id <= 14) {
      for (let j = 0; j < 14; j++) card(`crane${j % 6}`, 128, 128, (p) => crane(p, j), 598.2 + j * 0.27, 2.25 - (j % 3) * 0.12 + 0.03 * Math.sin(t * 2 + j), -1.8, 0.2, 0.2);
      person({ o: YAMA_OLD, x: 600, z: 0.2, i: 1, key: "yamaOld", opts: { mode: "stand", expr: id === 13 ? "smile_closed" : "smile", facing: id === 13 ? 1 : 0, wave: id === 13 ? 0.4 + 0.2 * Math.sin(t * 2) : undefined } });
      if (id !== 12) for (let k = 0; k < 4; k++) person({ o: KID(k), x: 601.2 + (k % 2) * 0.9, z: 1.4 + Math.floor(k / 2) * 0.8, i: 20 + k, key: `kid${k}`, opts: { mode: "sit", expr: "smile", facing: -1 } });
      for (let j = 0; j < 10; j++) { const y = 4 - (((hh(j, 1) * 4 + t * 0.5) % 4)); card("petal", 64, 64, (p) => p.ell(32, 32, 14, 9, "#f8c8d8", 3), 596 + hh(j, 2) * 8, y, -2 + hh(j, 3) * 4, 0.06, 0.04, { soft: true }); }
    }
    if (id === 15) {
      person({ o: UNLUCKY, x: 210, z: 5.6, i: 1501, key: "unlucky", opts: { mode: "stand", expr: "pained", facing: 0 } });
      const kk = Math.floor(t * 8) % 6;
      card(`rainCloud${kk}`, 256, 256, (p) => unluckyCloud(p, kk), 210, 1.85, 5.5, 1.0, 1.0);
    }
  }
}
