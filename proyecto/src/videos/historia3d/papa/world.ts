// Roma, enero de 897: la basílica de Letrán por dentro (nave a lo largo de z, columnas en x = ±5, ábside dorado en
// z = -30, el trono del papa muerto sobre un estrado), el cementerio de noche (x = 200), el Tíber con su puente (x = 400),
// una calle de Roma con la multitud y antorchas (x = 600), la celda (x = 800) y una taberna (x = 1000).
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS, fxSplash } from "../../melaza/toon";
import { ctex, rep, stoneHD, planksHD, cobbleHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, glow, hh, MOODS, Mood, rod, V } from "../base";
import { fxFlame, fxGlow, fxWord } from "../dibujos";
import { tree, row, room } from "../kit";
import { SHOTS, camAt, F, THRONE, prog } from "./story";

const C = (a: number, b: number, c: number): [number, number, number] => [a, b, c];
const MOON: Mood = {
  L: { ...MOODS.candle.L, el: 40, az: -40, lit: C(0.62, 0.72, 1.05), shade: C(0.08, 0.1, 0.22), lift: C(0.03, 0.04, 0.1), sunCol: "#9ab0ff", sunI: 4.2,
    charTint: C(0.78, 0.84, 1.0), charShade: 0.8, fog: "#141a2e", sky: "#1a2240", ground: "#1a1a24", hemiI: 0.35 },
  K: { ...MOODS.candle.K, sky: { c: ["#2a3458", "#1e2648", "#161c38", "#10142a", "#0a0e20"], e: [0, 3, 9, 18, 40] }, sat: 0.9, bounce: C(0, 0, 0.02) },
  clouds: "none", grade: MOODS.candle.grade, gradeK: 0.6, fog: [40, 420],
};
const MOODS2: Record<string, Mood> = { ...MOODS, moon: MOON };

const FORMOSO: Outfit = { jacket: "#f4efe2", pants: "#e8e0d0", boots: "#c8a050", hat: "mitre", dress: "#f4efe2", sash: "#e8c45a", skin: "#aebc9e", beard: "#d8d8d0" };
const ESTEBAN: Outfit = { jacket: "#b8323a", pants: "#e8e0d0", boots: "#8a2a32", hat: "mitre", cap: "#f0d27a", dress: "#f4efe2", sash: "#e8c45a", skin: SKINS[1], beard: "#3a2a1a" };
const CLERIC = (v: number): Outfit => ({ jacket: ["#8a2a5a", "#5a2a6a", "#2a2a3a"][v % 3], pants: "#2a2a30", boots: "#1a1414", hat: v % 2 ? "mitre" : "hair", hair: "#8a8a8a", dress: ["#8a2a5a", "#5a2a6a", "#2a2a3a"][v % 3], skin: SKINS[v % 4], beard: v % 3 === 1 ? "#5a4a3a" : undefined });
const DEACON: Outfit = { jacket: "#3a3a4a", pants: "#2a2a30", boots: "#1a1414", hat: "hair", hair: "#2a2018", dress: "#3a3a4a", skin: SKINS[0] };
const MONK = (v: number): Outfit => ({ jacket: "#6a4a2a", pants: "#4a3420", boots: "#2a2018", hat: "hair", hair: v % 2 ? "#3a2a1a" : "#8a8a8a", dress: "#6a4a2a", skin: SKINS[(v + 1) % 4] });
const ROMAN = (v: number): Outfit => ({ jacket: ["#a8743a", "#7a5a3a", "#8a3a2a", "#5a6a3a"][v % 4], pants: "#5a4a3a", boots: "#3a2a1a", hat: v % 3 === 0 ? "hair" : v % 3 === 1 ? "cap" : "bonnet", cap: "#6a5a40", hair: ["#2a1a10", "#5a3a20"][v % 2], dress: v % 3 === 2 ? ["#9a5a4a", "#6a7a9a"][v % 2] : undefined, skin: SKINS[v % 4], beard: v % 4 === 1 ? "#2a1a10" : undefined });

const marble = () => ctex("marbleFloor", 512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#d8ccb4" : "#8a3a3a"; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(40,30,20,0.3)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
});
const mosaic = () => ctex("goldMosaic", 512, 512, (g, r) => {
  g.fillStyle = "#c8a050"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2000; i++) { const c = 170 + r() * 60; g.fillStyle = `rgb(${c},${c * 0.78},${c * 0.36})`; g.fillRect(r() * 512, r() * 512, 8, 8); }
  g.fillStyle = "#2a3a6a"; g.beginPath(); g.arc(256, 200, 90, 0, 7); g.fill();
  g.fillStyle = "#f4efe2"; g.fillRect(246, 120, 20, 160); g.fillRect(196, 170, 120, 20);
});
/** mano que bendice (tres dedos alzados) 256 x 256; cut = aspa roja encima */
const hand = (p: Pen, cut: boolean) => {
  p.poly([[70, 240], [70, 150], [86, 60], [104, 140], [110, 40], [130, 140], [136, 50], [154, 140], [168, 150], [190, 170], [180, 200], [170, 240]], "#aebc9e", 8);
  p.poly([[60, 256], [60, 236], [180, 236], [180, 256]], "#f4efe2", 7);
  if (cut) { p.g.save(); p.g.globalAlpha = 0.9; p.line([[40, 40], [216, 216]], "#d8323a", 22); p.line([[216, 40], [40, 216]], "#d8323a", 22); p.g.restore(); }
};
const bundle = (p: Pen) => { p.ell(128, 128, 110, 46, "#e8e0d0", 8); p.stroke([[60, 100], [60, 156]], 6); p.stroke([[196, 100], [196, 156]], 6); };

export class PapaWorld extends Base3D {
  constructor() {
    super(SHOTS, MOODS2, camAt);
    const R = this.root, b = new Batch();
    // ---- la basílica ----
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 46).rotateX(-Math.PI / 2).translate(0, 0, -10), lam("marble", () => ({ map: rep(marble(), 5, 11) }))); fl.receiveShadow = true; R.add(fl);
    const wallB = lam("basWall", () => ({ map: rep(stoneHD("basHD", ["#d8c8a8", "#cfbf9e", "#e0d0b0", "#c8b898"]), 6, 4) }));
    b.add(box(-10.4, -10, 0, 14, -32, 13), wallB); b.add(box(10, 10.4, 0, 14, -32, 13), wallB);
    b.add(box(-10, 10, 14, 14.4, -32, 13), lam("basCeil", () => ({ map: rep(planksHD(), 4, 8), color: "#5a3a24" })));
    b.add(box(-10, 10, 0, 14, 13, 13.4), wallB);
    for (const sd of [-1, 1]) {
      for (let z = 8; z >= -22; z -= 4) b.add(new THREE.CylinderGeometry(0.42, 0.5, 8, 14).translate(sd * 5, 4, z), lam("column", () => ({ color: "#e8e0d0" })));
      b.add(box(sd * 5 - 0.6, sd * 5 + 0.6, 8, 14, -24, 10), wallB);
      for (let z = 8; z >= -20; z -= 5) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6).rotateY(-sd * Math.PI / 2).translate(sd * 4.38, 11, z), glow("basWin", () => ({ color: new THREE.Color(0.9, 0.85, 0.7) }))); w.layers.set(NOINK); R.add(w); }
    }
    // ábside
    const apse = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 12, 32, 1, true, Math.PI / 2, Math.PI).translate(0, 6, -30), lam("apse", () => ({ map: rep(mosaic(), 3, 1), side: THREE.BackSide }))); apse.receiveShadow = true; R.add(apse);
    b.add(box(-8, 8, 0, 14, -30.2, -30), lam("apseWall", () => ({ map: rep(mosaic(), 2, 2), side: THREE.DoubleSide })));
    // estrado y tronos
    b.add(box(-3.2, 3.2, 0, THRONE.y, -29.5, -25), lam("dais", () => ({ color: "#8a3a3a" })));
    const gold = lam("throneGold", () => ({ color: "#c8a050" })), red = lam("throneRed", () => ({ color: "#8a2a32" }));
    b.add(box(-0.7, 0.7, THRONE.y, THRONE.y + 2.6, THRONE.z - 0.75, THRONE.z - 0.5), gold);
    b.add(box(-0.6, 0.6, THRONE.y, THRONE.y + 0.48, THRONE.z - 0.5, THRONE.z + 0.15), red);
    b.add(box(-2.8, -1.6, THRONE.y, THRONE.y + 2.0, -26.95, -26.75), gold);
    b.add(box(-2.75, -1.65, THRONE.y, THRONE.y + 0.46, -26.75, -26.15), red);
    // bancos del clero
    for (const sd of [-1, 1]) b.add(box(sd * 3.6 - 0.35, sd * 3.6 + 0.35, 0, 0.45, -22, -12), lam("pew", () => ({ map: rep(planksHD(), 1, 2), color: "#6a3a1a" })));
    // ---- el cementerio (x = 200) ----
    const dirt = lam("dirt", () => ({ color: "#4a3e34" }));
    const cg = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2).translate(200, 0, 0), dirt); cg.receiveShadow = true; R.add(cg);
    const tomb = lam("tomb", () => ({ map: rep(stoneHD("tombHD"), 1, 1), color: "#a8a8a0" }));
    for (let i = 0; i < 30; i++) { const x = 190 + (i % 6) * 3.4 + hh(i, 1), z = -12 + Math.floor(i / 6) * 3 + hh(i, 2); if (Math.abs(x - 200) < 3 && Math.abs(z) < 3) continue; b.add(box(x - 0.4, x + 0.4, 0, 0.9 + hh(i, 3) * 0.4, z - 0.12, z + 0.12), tomb); }
    for (let i = 0; i < 12; i++) tree(b, 180 + i * 4, -20 - hh(i, 4) * 6, 1.6, "#2a3a2a", true);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2).rotateX(-Math.PI / 2).translate(200, 0.01, 0), glow("holeK", () => ({ color: "#0e0a08" }))); R.add(hole);
    // ---- el Tíber (x = 400) ----
    for (const [z0, z1] of [[0, 60], [-80, -20]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(200, z1 - z0).rotateX(-Math.PI / 2).translate(400, 0, (z0 + z1) / 2), lam("tbank", () => ({ map: rep(cobbleHD(), 30, 10), color: "#8a8070" }))); R.add(g); }
    const tib = new THREE.Mesh(new THREE.PlaneGeometry(200, 20).rotateX(-Math.PI / 2).translate(400, -1, -10), lam("tiber", () => ({ color: "#1e2e48" }))); R.add(tib);
    b.add(box(300, 500, -1.5, 0, -0.4, 0), lam("tquay", () => ({ map: rep(stoneHD("quayHD"), 40, 1) }))); b.add(box(300, 500, -1.5, 0, -20, -19.6), lam("tquay", () => ({ map: rep(stoneHD("quayHD"), 40, 1) })));
    b.add(box(388, 392, 0.2, 1.2, -20, 0), lam("bridgeR", () => ({ color: "#a89878" })));
    for (let k = 0; k < 3; k++) b.add(box(388.6, 391.4, -1.5, 0.2, -16 + k * 6, -14 + k * 6), lam("bridgeR", () => ({ color: "#a89878" })));
    row(b, "tib", 330, 470, -26, 0, { walls: ["#c89a5a", "#b8804a", "#d8b07a"], shutters: ["#4a5a3a", "#6a3a2a"], roof: "#a8583a", hs: [9, 11, 8] });
    // ---- la calle de Roma (x = 600) ----
    const st = new THREE.Mesh(new THREE.PlaneGeometry(200, 80).rotateX(-Math.PI / 2).translate(600, 0, 0), lam("rstreet", () => ({ map: rep(cobbleHD(), 40, 16), color: "#a89880" }))); st.receiveShadow = true; R.add(st);
    row(b, "rN", 540, 660, -6, 0, { walls: ["#c89a5a", "#b8804a", "#d8b07a", "#c8a070"], shutters: ["#4a5a3a", "#6a3a2a"], roof: "#a8583a", hs: [8, 10, 9] });
    row(b, "rS", 540, 660, 18, Math.PI, { walls: ["#c89a5a", "#b8804a", "#d8b07a"], shutters: ["#4a5a3a", "#6a3a2a"], roof: "#a8583a", hs: [8, 10, 9] }, (x) => Math.abs(x - 600) < 9);
    b.add(new THREE.SphereGeometry(10, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(600, 18, -60), lam("rdome", () => ({ color: "#a89878" })));
    b.add(new THREE.CylinderGeometry(10.5, 10.5, 18, 24).translate(600, 9, -60), lam("rdomeB", () => ({ color: "#c8b898" })));
    // ---- la celda (x = 800) ----
    room(b, 798.5, 801.5, -1.5, 1.6, 2.8, lam("cellWall", () => ({ map: rep(stoneHD("cellHD", ["#6a6660", "#5a5650", "#7a7670", "#605c56"]), 2, 2) })), lam("cellFloor", () => ({ color: "#3a342c" })), "#2a2620");
    const iron = lam("bars", () => ({ color: "#2a2a2e" }));
    for (let x = 798.6; x <= 801.4; x += 0.28) b.add(rod(V(x, 0, 1.6), V(x, 2.8, 1.6), 0.05), iron);
    b.add(box(798.5, 801.5, 1.3, 1.36, 1.57, 1.63), iron);
    const strawM = lam("straw", () => ({ color: "#b89a5a" }));
    b.add(box(799, 800.4, 0, 0.12, -1.4, -0.4), strawM);
    // ---- la taberna (x = 1000) ----
    room(b, 997, 1003, -3, 3, 3, lam("tavWall", () => ({ color: "#8a6a4a" })), lam("tavFloor", () => ({ map: rep(planksHD(), 2, 2), color: "#7a5a3a" })), "#4a3020");
    b.add(box(999.2, 1000.8, 0.76, 0.82, -0.6, 0.4), lam("tavTable", () => ({ map: rep(planksHD(), 1, 1), color: "#6a3a1a" })));
    for (const [x, z] of [[999.3, -0.5], [1000.7, -0.5], [999.3, 0.3], [1000.7, 0.3]]) b.add(box(x - 0.05, x + 0.05, 0, 0.76, z - 0.05, z + 0.05), lam("tavTable", () => ({ color: "#6a3a1a" })));
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card } = c;
    const flame = (x: number, y: number, z: number, s: number, i: number, glowCol = "255,190,110", gs = 1.4) => {
      const kk = Math.floor(t * 10 + i * 1.7) % 6;
      card(`pfl${kk}`, 384, 384, (p) => fxFlame(p, kk, i % 4, false), x, y, z, s, s * 1.15, { soft: true });
      card(`pgl${glowCol}`, 256, 256, (p) => fxGlow(p, glowCol), x, y - gs * 0.3, z, gs, gs, { soft: true });
    };
    const inBasilica = [1, 2, 4, 5, 6, 7, 8, 9, 11].includes(id);
    if (inBasilica) {
      for (const sd of [-1, 1]) for (let z = -24; z <= 4; z += 4) flame(sd * 4.2, 1.9, z, 0.16, z + sd * 7);
      for (const x of [-2.6, 2.6]) flame(x, 1.75, -28.6, 0.18, x * 3, "255,190,110", 2.2);
      // el muerto en su trono (desde que lo sientan)
      person({ o: FORMOSO, x: THRONE.x, z: THRONE.z + 0.25, y: THRONE.y, i: 1, key: "formoso", opts: { mode: "sit", expr: "dead", facing: 0, headTilt: 12 } });
      // moscas
      if (id === 2 || id === 9) for (let k = 0; k < 4; k++) { const a = t * 3 + k * 1.6; card("fly", 64, 64, (p) => { p.dot(32, 34, 9); p.ell(24, 24, 9, 6, "#d8e8f0", 2); p.ell(40, 24, 9, 6, "#d8e8f0", 2); }, THRONE.x + Math.cos(a) * 0.35, THRONE.y + 1.6 + Math.sin(a * 1.3) * 0.15, THRONE.z + 0.3 + Math.sin(a) * 0.2, 0.06, 0.06, { soft: true }); }
      if (id !== 11) {
        const point = id === 1 || id === 5 || id === 8;
        const strike = id === 8 && f >= F.guilty ? Math.floor((f - F.guilty) / 8) % 2 : 0;
        person({ o: ESTEBAN, x: -1.6, z: -24.6, i: 2, key: "esteban", opts: { mode: "stand", expr: id === 8 && f >= F.guilty ? "shout" : point ? "stern" : "neutral", facing: 1, wave: point && id !== 8 ? 0.6 + 0.3 * Math.sin(t * 3) : undefined, prop: id === 8 ? ["hammer", strike] : null } });
      }
      if (id === 1 || id === 5 || id === 7 || id === 8) for (let k = 0; k < 8; k++) {
        const sd = k % 2 ? 1 : -1, z = -20.5 + Math.floor(k / 2) * 2.2;
        person({ o: CLERIC(k), x: sd * 3.6, z, y: 0.45, i: 10 + k, key: `cl${k}`, opts: { mode: "sit", expr: id === 8 && f >= F.guilty ? "shock" : k % 3 ? "nervous" : "stern", facing: sd > 0 ? -1 : 1 } });
      }
      if (id === 4) {
        const u = prog(id, f);
        person({ o: MONK(0), x: -1.0, z: -26.4, y: THRONE.y, i: 40, key: "dresser1", opts: { mode: "stand", expr: "pained", facing: 1, wave: 0.4 } });
        person({ o: MONK(1), x: 1.0, z: -26.4, y: THRONE.y, i: 41, key: "dresser2", opts: { mode: "stand", expr: "nervous", facing: -1, wave: 0.4 } });
        void u;
      }
      if (id === 6) {
        // el diácono asoma por detrás del trono y habla por el muerto
        const talk = Math.floor(f / 5) % 2;
        person({ o: DEACON, x: THRONE.x + 0.75, z: THRONE.z - 0.95, y: THRONE.y, i: 50, key: "deacon", opts: { mode: "stand", expr: talk ? "shout" : "nervous", facing: 1 } });
      }
      if (id === 9) card(`hand${f >= SHOTS[8].a + 14 ? 1 : 0}`, 256, 256, (p) => hand(p, f >= SHOTS[8].a + 14), THRONE.x + 0.35, THRONE.y + 0.75, THRONE.z + 0.7, 0.32, 0.32);
      if (id === 11) person({ o: ESTEBAN, x: -2.2, z: -26.2, y: THRONE.y, i: 2, key: "estebanSit", opts: { mode: "sit", expr: "nervous", facing: 1 } });
    }
    if (id === 3) {
      card("moon", 256, 256, (p) => { p.ell(128, 128, 100, 100, "#f4f0dc", 0); }, 220, 30, -60, 8, 8, { soft: true });
      card("moonGlow", 256, 256, (p) => fxGlow(p, "200,210,255"), 220, 26, -61, 26, 26, { soft: true });
      for (let k = 0; k < 2; k++) person({ o: MONK(k), x: 199.2 + k * 1.6, z: 0.5, i: 300 + k, key: `dig${k}`, opts: { mode: "stand", expr: "pained", facing: k ? -1 : 1, prop: ["shovel", Math.floor(t * 2.5 + k) % 2] } });
      person({ o: ESTEBAN, x: 201.6, z: 1.6, i: 302, key: "estebanG", opts: { mode: "stand", expr: "shout", facing: -1, wave: 0.6 + 0.3 * Math.sin(t * 4) } });
      card("dirtHeap", 256, 128, (p) => p.ell(128, 110, 120, 70, "#5a4a3a", 6, 180, 360), 201.6, 0, -0.6, 1.4, 0.7);
      flame(197.4, 1.5, 1.6, 0.25, 3, "255,170,80", 3);
      const u = prog(id, f);
      card("coffin", 256, 128, (p) => { p.poly([[10, 64], [60, 14], [246, 30], [246, 98], [60, 114]], "#5a3a20", 8); p.band([[120, 30], [120, 100]], "#c8a050", 10, 3); }, 200, -0.6 + u * 0.9, 0.1, 1.0, 0.5);
    }
    if (id === 10) {
      card("moon", 256, 256, (p) => { p.ell(128, 128, 100, 100, "#f4f0dc", 0); }, 380, 30, -70, 8, 8, { soft: true });
      const thrown = f >= F.splash - 20;
      if (!thrown) {
        for (let k = 0; k < 2; k++) person({ o: k ? ROMAN(1) : MONK(2), x: 399.4 + k * 1.2, z: 0.6, i: 1000 + k, key: `thr${k}`, opts: { mode: "stand", expr: "stern", facing: 0, wave: 0.8 } });
        card("bundleR", 256, 256, bundle, 400, 1.4, 0.4, 1.2, 0.5);
      } else {
        for (let k = 0; k < 2; k++) person({ o: k ? ROMAN(1) : MONK(2), x: 399.4 + k * 1.2, z: 0.6, i: 1000 + k, key: `thr${k}b`, opts: { mode: "stand", expr: "shock", facing: 0 } });
        const u = Math.min(1, (f - (F.splash - 20)) / 20);
        if (u < 1) card("bundleR", 256, 256, bundle, 400, 1.4 + 1.2 * Math.sin(u * Math.PI) - 2.4 * u, 0.4 - 4.4 * u, 1.2, 0.5);
        else { const s = Math.min(1, (f - F.splash) / 18); if (s < 1) card(`spl${Math.floor(s * 6)}`, 512, 512, (p) => fxSplash(p, Math.floor(s * 6) / 6), 400, -1.2, -4, 2.6, 2.6, { soft: true }); }
      }
      flame(398.4, 1.6, 0.8, 0.22, 7, "255,170,80", 2.4);
    }
    if (id === 12 || id === 14) {
      for (let k = 0; k < 16; k++) {
        const x = 594 + (k % 6) * 2.3 + hh(k, 2) * 0.6, z = 0.5 + Math.floor(k / 6) * 1.8 + hh(k, 3);
        person({ o: ROMAN(k), x, z, i: 1200 + k, key: `mob${k}`, opts: { mode: "stand", expr: id === 12 ? (k % 3 ? "shout" : "stern") : "neutral", facing: 0, wave: id === 12 ? 0.5 + 0.5 * Math.sin(t * 6 + k) : undefined } });
        if (id === 12 && k % 2 === 0) flame(x + 0.45, 2.15 + 0.1 * Math.sin(t * 6 + k), z, 0.3, k, "255,160,70", 2.6);
      }
    }
    if (id === 13) {
      const out = f >= F.out;
      person({ o: { ...ESTEBAN, hat: "hair", hair: "#3a2a1a", jacket: "#e8e0d0" }, x: 799.7, z: -0.8, y: 0.12, i: 1301, key: "cellE", opts: { mode: "sit", expr: out ? "dead" : "nervous", facing: 0, headTilt: -14 } });
      if (!out) flame(800.9, 0.25, -0.6, 0.14, 2, "255,190,110", 2.2);
      else { const u = Math.min(1, (f - F.out) / 30); card(`smk${Math.floor(u * 6)}`, 128, 128, (p) => { p.g.globalAlpha = 1 - u; p.stroke([[64, 120], [54, 90], [72, 60], [60, 30]], 6, "#c8c8d0"); }, 800.9, 0.25 + u * 0.4, -0.6, 0.18, 0.3, { soft: true }); }
      card("cellCandle", 64, 128, (p) => p.poly([[22, 30], [42, 30], [42, 126], [22, 126]], "#f4efe2", 4), 800.9, 0, -0.6, 0.05, 0.12);
      card("moonbeam", 256, 256, (p) => fxGlow(p, "150,170,255"), 800, 2.0, -1.4, 1.4, 1.4, { soft: true });
    }
    if (id === 15) {
      person({ o: ROMAN(2), x: 999.4, z: -0.9, i: 1501, key: "arg1", opts: { mode: "sit", expr: "shout", facing: 1, wave: 0.5 + 0.5 * Math.sin(t * 7) } });
      person({ o: ROMAN(1), x: 1000.6, z: -0.9, i: 1502, key: "arg2", opts: { mode: "sit", expr: Math.floor(t * 1.2) % 2 ? "shout" : "stern", facing: -1, wave: 0.5 + 0.5 * Math.sin(t * 6 + 1) } });
      flame(1000, 0.95, -0.1, 0.12, 4, "255,190,110", 2.4);
      card("bubbleArg", 512, 256, (p) => fxWord(p, "¡EN 897…!", 512, "#ffffff", 90), 999.7, 1.95, -0.9, 0.8, 0.4);
    }
  }
}
