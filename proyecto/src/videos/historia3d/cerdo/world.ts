// Isla de San Juan, 1859: un prado verde con el patatal del granjero americano (x -6..6, z -4..4) y su cabaña de
// troncos (x = -12), los dos campamentos frente a frente (americanos en x = 30, ingleses en x = 50), la bahía al sur
// (z > 30) con los barcos de guerra ingleses y, aparte, el salón del káiser en Berlín (KAISER, x = 300).
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS } from "../../melaza/toon";
import { ctex, rep, grassHD, planksHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, hh, MOODS } from "../base";
import { fxBang, fxFlame, fxGlow, fxSmoke, fxWord } from "../dibujos";
import { tree, room, ship, usFlag, ukFlag, Flag } from "../kit";
import { SHOTS, camAt, F, KAISER, prog } from "./story";

const US = (v: number): Outfit => ({ jacket: "#2a3a6a", pants: "#7a90b8", boots: "#1a1414", hat: "cap", cap: "#24305a", belt: "#f1efe6", buttons: "#e8c45a", rifle: true, skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3020" : undefined });
const UK = (v: number): Outfit => ({ jacket: "#b8323a", pants: "#2a2a3a", boots: "#1a1414", hat: "shako", belt: "#f1efe6", buttons: "#e8c45a", rifle: true, skin: SKINS[v % 3], moustache: v % 3 === 2 ? "#6a4020" : undefined });
const CUTLAR: Outfit = { jacket: "#8a5a3a", pants: "#4a5a7a", boots: "#3a2a20", hat: "slouch", cap: "#7a6a4a", skin: SKINS[1], beard: "#6a4020" };
const GRIFFIN: Outfit = { jacket: "#3a4a3a", pants: "#6a5a48", boots: "#2a2018", hat: "tophat", skin: SKINS[0], moustache: "#a87040" };
const ADMIRAL: Outfit = { jacket: "#1e2440", pants: "#f4efe2", boots: "#141010", hat: "tophat", skin: SKINS[0], buttons: "#e8c45a", sash: "#e8c45a", moustache: "#d8d4cc", build: "stout" };
const KAISER_O: Outfit = { jacket: "#2a3450", pants: "#2a2a30", boots: "#141010", hat: "hair", hair: "#e8e4dc", skin: SKINS[0], buttons: "#e8c45a", sash: "#c0353a", moustache: "#f0ece4", beard: "#f0ece4", build: "stout" };

/** cerdito de perfil (mira a +x) en 512 x 384, suelo en y = 370; chew = boca masticando; dead = patas arriba */
const pig = (p: Pen, chew: number, dead = false, halo = false) => {
  const g = p.g;
  if (dead) { g.save(); g.translate(256, 300); g.rotate(Math.PI); g.translate(-256, -260); }
  for (const x of [170, 220, 300, 350]) p.band([[x, 280], [x, 360]], "#e88a9a", 26, 6, "round");
  p.ell(260, 230, 150, 90, "#f4a8b4", 8);
  p.ell(380, 200, 70, 62, "#f4a8b4", 8);
  p.ell(436, 214 + chew * 6, 26, 20, "#e88a9a", 6); p.dot(430, 210 + chew * 6, 4); p.dot(444, 210 + chew * 6, 4);
  p.poly([[350, 150], [372, 104], [390, 150]], "#e88a9a", 6);
  if (dead) { p.stroke([[392, 180], [408, 196]], 6); p.stroke([[408, 180], [392, 196]], 6); } else p.dot(398, 186, 7);
  p.arc(108, 200, 16, 16, 60, 400, 6);
  if (dead) g.restore();
  if (halo) { p.ell(380, 70, 60, 16, null, 0); g.lineWidth = 10; g.strokeStyle = "#ffd23f"; g.beginPath(); g.ellipse(380, 70, 60, 16, 0, 0, 7); g.stroke(); p.ell(200, 140, 70, 40, "#ffffff", 6); p.ell(300, 120, 60, 36, "#ffffff", 6); }
};
const potatoTex = () => ctex("soilRows", 512, 512, (g, r) => {
  g.fillStyle = "#6a4a2e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "#5a3c24"; g.fillRect(0, y, 512, 22); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(40,24,12,0.4)"; g.fillRect(r() * 512, r() * 512, 4, 3); }
});
const mapTex = () => ctex("islandMap", 512, 384, (g) => {
  g.fillStyle = "#e8dcb8"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#8fb0c8"; g.fillRect(20, 20, 472, 344);
  g.fillStyle = "#9ab878"; g.beginPath(); g.ellipse(256, 192, 150, 100, 0.3, 0, 7); g.fill(); g.strokeStyle = "#3a3020"; g.lineWidth = 6; g.stroke();
  g.font = "900 36px Georgia, serif"; g.fillStyle = "#3a3020"; g.textAlign = "center"; g.fillText("SAN JUAN", 256, 200);
});
const logTex = () => ctex("logs", 512, 512, (g, r) => {
  g.fillStyle = "#7a5432"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 42) { g.fillStyle = "#5a3a20"; g.fillRect(0, y, 512, 6); for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(60,36,18,0.4)"; g.fillRect(r() * 512, y + 10 + r() * 20, 40, 3); } }
});

export class CerdoWorld extends Base3D {
  private flags: Flag[] = [];
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const grassM = lam("cgrass", () => ({ map: rep(grassHD(), 60, 60), color: "#a8c878" }));
    const isl = new THREE.Mesh(new THREE.CircleGeometry(160, 48).rotateX(-Math.PI / 2).translate(20, 0, -30), grassM); isl.receiveShadow = true; R.add(isl);
    const beach = new THREE.Mesh(new THREE.RingGeometry(160, 168, 48).rotateX(-Math.PI / 2).translate(20, -0.05, -30), lam("sand", () => ({ color: "#e8d8a8" }))); R.add(beach);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2).translate(0, -0.3, 0), lam("sea2", () => ({ color: "#3a7aa8" }))); R.add(sea);
    // la bahía: el prado acaba en la playa en z = 30 (corte recto con un plano de arena encima del círculo)
    const bay = new THREE.Mesh(new THREE.PlaneGeometry(400, 200).rotateX(-Math.PI / 2).translate(40, 0.02, 130), lam("sea2", () => ({ color: "#3a7aa8" }))); R.add(bay);
    const shore = new THREE.Mesh(new THREE.PlaneGeometry(400, 6).rotateX(-Math.PI / 2).translate(40, 0.01, 28), lam("sand", () => ({ color: "#e8d8a8" }))); R.add(shore);
    // patatal y valla
    const soil = new THREE.Mesh(new THREE.PlaneGeometry(12, 8).rotateX(-Math.PI / 2).translate(0, 0.02, 0), lam("soil", () => ({ map: rep(potatoTex(), 2, 1) }))); soil.receiveShadow = true; R.add(soil);
    const leafM = lam("potLeaf", () => ({ color: "#4f8a3a" }));
    for (let x = -5.5; x <= 5.5; x += 0.9) for (let z = -3.5; z <= 3.5; z += 1.2) if (!(x > 0.5 && x < 3 && z > -0.5 && z < 2)) b.add(new THREE.IcosahedronGeometry(0.2, 1).scale(1, 0.75, 1).translate(x + 0.2 * hh(x, z), 0.2, z), leafM);
    const post = lam("cpost", () => ({ color: "#7a5a3a" }));
    for (let x = -6.5; x <= 6.5; x += 1.6) for (const z of [-4.5, 4.5]) if (!(z > 0 && Math.abs(x - 1) < 1.5)) b.add(box(x - 0.06, x + 0.06, 0, 1, z - 0.06, z + 0.06), post);
    for (const z of [-4.5, 4.5]) for (const y of [0.45, 0.85]) b.add(box(-6.5, z > 0 ? -0.6 : 6.5, y - 0.04, y + 0.04, z - 0.03, z + 0.03), post);
    b.add(box(2.4, 6.5, 0.41, 0.49, 4.47, 4.53), post); b.add(box(2.4, 6.5, 0.81, 0.89, 4.47, 4.53), post);
    // cabaña de troncos
    const logs = lam("logsK", () => ({ map: rep(logTex(), 2, 1) }));
    b.add(box(-15, -9, 0, 3, -5, 0), logs);
    b.add(new THREE.CylinderGeometry(0.01, 4.6, 2.4, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.8).translate(-12, 4.2, -2.5), lam("cabinRoof", () => ({ color: "#5a4030" })));
    b.add(box(-12.6, -11.4, 0, 2.1, 0, 0.05), lam("cabinDoor", () => ({ color: "#4a3020" })));
    // tumba del cerdo (x = 6, z = 1.6), solo en la toma 14 (se mueve aparte)
    // campamentos: tiendas blancas y cañones
    const canvas = lam("tent", () => ({ color: "#f2ead6" }));
    for (const [x0, sd] of [[26, -1], [54, 1]] as const) for (let k = 0; k < 6; k++) {
      const x = x0 + sd * (k % 2) * 3, z = -8 + Math.floor(k / 2) * 5;
      b.add(new THREE.CylinderGeometry(0.01, 1.6, 2.2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 1.4).translate(x, 1.1, z), canvas);
    }
    const iron = lam("cannon", () => ({ color: "#2a2a2e" })), wheel = lam("cwheel", () => ({ color: "#5a3a20" }));
    for (const [x, sd] of [[35.5, 1], [44.5, -1]] as const) for (const z of [-5, 5]) {
      b.add(new THREE.CylinderGeometry(0.16, 0.24, 2, 10).rotateZ(Math.PI / 2 * sd).translate(x + sd * 0.4, 0.7, z), iron);
      for (const dz of [-0.4, 0.4]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 12).rotateX(Math.PI / 2).translate(x, 0.45, z + dz), wheel);
    }
    this.flags.push(new Flag(R, b, usFlag(), 30, -10, 9, 3.2), new Flag(R, b, ukFlag(), 50, -10, 9, 3.2));
    // árboles (abetos de la isla)
    for (let i = 0; i < 70; i++) {
      const a = hh(i, 1) * Math.PI * 2, d = 40 + hh(i, 2) * 90, x = 20 + Math.cos(a) * d, z = -30 + Math.sin(a) * d * 0.8;
      if (z > 20) continue;
      tree(b, x, z, 1.4 + hh(i, 3), "#3a6a3a", true);
    }
    // barcos ingleses en la bahía
    ship(b, R, 60, 45, 0, 1, "#2a2420", "#e8d48a", ukFlag());
    ship(b, R, 30, 56, 0.2, 1, "#2a2420", "#e8d48a", ukFlag());
    ship(b, R, 95, 60, -0.15, 1, "#2a2420", "#e8d48a", ukFlag());
    // mesa de campaña (toma 16)
    b.add(box(69.1, 70.9, 0.84, 0.9, 0.3, 1.3), lam("ktable", () => ({ map: rep(planksHD(), 1, 1), color: "#6a3a1a" })));
    for (const [x, z] of [[69.2, 0.4], [70.8, 0.4], [69.2, 1.2], [70.8, 1.2]]) b.add(box(x - 0.05, x + 0.05, 0, 0.84, z - 0.05, z + 0.05), lam("ktable", () => ({ color: "#6a3a1a" })));
    // el salón del káiser
    const KX = KAISER.x;
    room(b, KX - 6, KX + 6, -5, 6, 5, lam("kwall", () => ({ color: "#8a6a5a" })), lam("kfloor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a5a3a" })), "#4a3020");
    b.add(box(KX - 1.6, KX + 1.6, 0.8, 0.88, -1.6, 0.2), lam("ktable", () => ({ map: rep(planksHD(), 1, 1), color: "#6a3a1a" })));
    for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 0.1], [1.5, 0.1]]) b.add(box(KX + x - 0.06, KX + x + 0.06, 0, 0.8, z - 0.06, z + 0.06), lam("ktable", () => ({ color: "#6a3a1a" })));
    b.add(box(KX - 0.9, KX + 0.9, 0, 3.2, -4.9, -4.3), lam("throne", () => ({ color: "#8a2a32" })));
    const map = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2).rotateX(-Math.PI / 2).translate(KX, 0.89, -0.7), new THREE.MeshLambertMaterial({ map: mapTex() })); R.add(map);
    for (const x of [-4, 4]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8).translate(KX + x, 2.5, -4.98), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.0, 0.8) })); w.layers.set(NOINK); R.add(w); }
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card, ph } = c;
    for (const fl of this.flags) fl.wave(t);
    const soldier = (i: number, x: number, z: number, o: Outfit, expr: Expr, facing: -1 | 0 | 1, extra: object = {}) =>
      person({ o, x, z, i, key: `s${i}`, opts: { mode: "stand", expr, facing, ...extra } });
    const army = (n: number, mood: Expr, sway = 0) => {
      for (let k = 0; k < n; k++) {
        const z = -6 + (k % 7) * 2, r = Math.floor(k / 7);
        soldier(100 + k, 34 - r * 1.5 + sway * Math.sin(t * 3 + k) * 0.02, z + r * 0.7, US(k), k % 3 ? mood : "stern", 1);
        soldier(200 + k, 46 + r * 1.5, z + r * 0.7 + 0.3, UK(k), k % 3 ? mood : "stern", -1);
      }
    };
    const pigCard = (x: number, z: number, s: number, chew: number, dead = false, mirror = false, key = "pig") => {
      const kk = `${key}${chew}${dead ? "d" : ""}${mirror ? "m" : ""}`;
      card(kk, 512, 384, (p) => { if (mirror) { p.g.translate(512, 0); p.g.scale(-1, 1); } pig(p, chew, dead); }, x, 0, z, 1.1 * s, 0.82 * s);
    };
    if (id === 1 || id === 9) army(id === 1 ? 14 : 21, id === 1 ? "stern" : "nervous");
    if (id === 1 || id === 2) pigCard(40, 0.4, 1, Math.floor(t * 4) % 2);
    if (id === 2) { army(14, "stern"); card("q", 512, 256, (p) => fxWord(p, "?", 512, "#ffffff", 200), 40.3, 1.0, 0.4, 0.4, 0.2); }
    if (id === 3 || id === 4) {
      const shot = id === 4 && f >= F.shot;
      if (!shot) pigCard(1.6, 0.8, 1, Math.floor(t * 5) % 2);
      else pigCard(1.6, 0.8, 1, 0, true);
      // patatas mordidas alrededor del cerdo
      for (let k = 0; k < 5; k++) card("potato", 128, 128, (p) => { p.ell(64, 70, 46, 34, "#c8a060", 6); p.ell(80, 60, 12, 10, "#f4e8c8", 0); }, 1.0 + k * 0.4, 0, 1.4 - (k % 2) * 0.6, 0.18, 0.14);
      const angry = id === 3 ? (f > SHOTS[2].a + 30 ? "shout" : "shock") : "stern";
      person({ o: CUTLAR, x: id === 3 ? -1.6 : -0.6, z: 0.6, i: 301, key: "cutlar", opts: { mode: "stand", expr: angry, facing: 1, wave: id === 3 ? 0.5 + 0.5 * Math.sin(t * 6) : undefined } });
      if (shot && f < F.shot + 8) card(`bang${Math.floor((f - F.shot) / 2)}`, 256, 256, (p) => fxBang(p, Math.floor((f - F.shot) / 2)), 0.2, 0.9, 0.9, 0.7, 0.7, { soft: true });
      if (shot) { const u = Math.min(1, (f - F.shot) / 30); card(`ps${Math.floor(u * 6)}`, 256, 256, (p) => fxSmoke(p, u, "200,200,200"), 0.4 + u * 0.5, 0.8 + u * 0.6, 0.9, 0.6 + u, 0.6 + u, { soft: true }); }
    }
    if (id === 5 || id === 11) army(14, "stern");
    if (id === 6) {
      person({ o: GRIFFIN, x: -7, z: 1.2, i: 601, key: "griffin", opts: { mode: "stand", expr: "shout", facing: 1, wave: 0.5 + 0.5 * Math.sin(t * 7) } });
      person({ o: CUTLAR, x: -5.2, z: 1.6, i: 602, key: "cutlar2", opts: { mode: "stand", expr: prog(id, f) > 0.5 ? "shout" : "stern", facing: -1, wave: prog(id, f) > 0.5 ? 0.5 + 0.5 * Math.sin(t * 8) : undefined } });
      const k = Math.floor(t * 6) % 3;
      card(`steam${k}`, 256, 256, (p) => fxSmoke(p, k * 0.2, "230,230,230"), -7, 2.4, 1.2, 0.5, 0.5, { soft: true });
    }
    if (id === 7) {
      for (let k = 0; k < 6; k++) soldier(700 + k, 30 + k * 1.5, 24, k % 2 ? UK(k) : US(k), "stern", 0, { mode: "march", phase: ph(700 + k, 2) });
      for (let k = 0; k < 3; k++) { const s = (t * 0.3 + k / 3) % 1, kk = Math.floor(s * 6) / 6; card(`cs${kk}`, 256, 256, (p) => fxSmoke(p, kk, "220,220,220"), 54 + k * 6, 3 + s * 4, 45, 3 + 3 * s, 3 + 3 * s, { soft: true }); }
    }
    if (id === 8) army(21, "stern");
    if (id === 10) {
      person({ o: ADMIRAL, x: 57.5, z: 45.5, y: 4, i: 1001, key: "admiral", opts: { mode: "stand", expr: f >= F.refuse ? "stern" : "neutral", facing: 0, headTilt: f >= F.refuse ? 10 * Math.sin(t * 6) : 0 } });
      for (let k = 0; k < 3; k++) person({ o: { ...UK(k), hat: "cap", cap: "#f4efe2", jacket: "#2a3450", rifle: false }, x: 55.5 - k * 1.3, z: 44.2, y: 4, i: 1002 + k, key: `sailor${k}`, opts: { mode: "stand", expr: "shock", facing: 1 } });
    }
    if (id === 12) {
      // soldados de los dos bandos merendando juntos alrededor de una hoguera
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + 0.3, x = 40 + Math.cos(a) * 1.7, z = 1.5 + Math.sin(a) * 1.2;
        person({ o: k % 2 ? { ...UK(k), rifle: false } : { ...US(k), rifle: false }, x, z, i: 1200 + k, key: `pic${k}`, opts: { mode: "sit", expr: k % 3 === 0 ? "laugh" : "grin", facing: x > 40 ? -1 : 1, prop: k === 1 ? "sip" : null } });
      }
      for (let k = 0; k < 4; k++) { const kk = Math.floor(t * 9 + k * 2) % 6; card(`camp${kk}`, 384, 384, (p) => fxFlame(p, kk, k, false), 40 + (k - 1.5) * 0.15, 0, 1.5, 0.5, 0.55, { soft: true }); }
      card("campGlow", 256, 256, (p) => fxGlow(p, "255,170,80"), 40, 0.2, 1.5, 2.4, 1.6, { soft: true });
    }
    if (id === 13) {
      const strike = Math.floor((f - SHOTS[12].a) / 10) % 2;
      person({ o: KAISER_O, x: KAISER.x, z: -1.9, i: 1301, key: "kaiser", opts: { mode: "stand", expr: "stern", facing: 0, prop: ["hammer", strike] } });
      person({ o: { ...US(1), rifle: false, hat: "tophat" }, x: KAISER.x - 2.4, z: 0.2, i: 1302, key: "usDip", opts: { mode: "stand", expr: "nervous", facing: 1 } });
      person({ o: { ...UK(1), rifle: false, hat: "tophat", jacket: "#2a2a32" }, x: KAISER.x + 2.4, z: 0.2, i: 1303, key: "ukDip", opts: { mode: "stand", expr: "nervous", facing: -1 } });
      for (const x of [-4, 4]) card("klamp", 256, 256, (p) => fxGlow(p, "255,210,140"), KAISER.x + x, 2.4, -4.6, 3, 3, { soft: true });
    }
    if (id === 14) {
      card("grave", 256, 256, (p) => {
        p.ell(128, 236, 110, 26, "#6a4a2e", 6);
        p.band([[128, 236], [128, 80]], "#8a6a4a", 18, 5); p.band([[86, 120], [170, 120]], "#8a6a4a", 18, 5);
        for (let i = 0; i < 5; i++) { p.dot(40 + i * 44, 226, 12, ["#e8402a", "#ffd23f", "#ffffff", "#c25a9a", "#e8402a"][i]); }
      }, 8.6, 0, 2.5, 0.9, 0.9);
      const bob = 0.1 * Math.sin(t * 2);
      card("pigAngel", 512, 384, (p) => pig(p, 0, false, true), 8.4, 0.95 + bob, 2.3, 0.6, 0.45, { soft: false });
    }
    if (id === 15) army(14, "grin");
    if (id === 16) {
      card("plate", 256, 128, (p) => { p.ell(128, 64, 120, 40, "#f4f4ec", 6); for (let i = 0; i < 3; i++) p.poly([[90 + i * 30, 50], [104 + i * 30, 50], [110 + i * 30, 30], [96 + i * 30, 30]], "#f2c24a", 4); }, 70, 0.92, 0.8, 0.5, 0.25, { flat: true });
      b2pull(c, t);
    }
  }
}

/** toma 16: un soldado de cada bando tirando de la última patata frita */
const b2pull = (c: Ctx, t: number) => {
  const tug = Math.sin(t * 5) * 0.06;
  c.person({ o: { ...US(2), rifle: false }, x: 69.5 + tug, z: 0.3, i: 1601, key: "fryUs", opts: { mode: "stand", expr: "shout", facing: 1, wave: 0.2 } });
  c.person({ o: { ...UK(2), rifle: false }, x: 70.5 + tug, z: 0.3, i: 1602, key: "fryUk", opts: { mode: "stand", expr: "shout", facing: -1, wave: 0.2 } });
  c.card("fry", 256, 64, (p) => p.poly([[10, 20], [246, 20], [246, 44], [10, 44]], "#f2c24a", 5), 70 + tug, 1.25, 0.6, 0.7, 0.18);
};
