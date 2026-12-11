// 1816, el año sin verano: un pueblo europeo nevado en junio (calle en x, casas a los dos lados), el camino al sur
// (z = 14) por donde pasa la draisiana, el campo de cosechas perdidas con el caballo flaco (z 24..60), la villa junto
// al lago en x = 200, su sala a la luz de las velas en x = 300 (ROOM) y, muy lejos al oeste, el volcán Tambora.
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS, bodySide, horse } from "../../melaza/toon";
import { ctex, rep, facadeHD, roofHD, planksHD, stoneHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, glow, hh, V, MOODS, quad } from "../base";
import { fxFlame, fxGlow, fxSign, fxSmoke, fxFlake } from "../dibujos";
import { SHOTS, camAt, F, ROOM, prog, draisX } from "./story";

const coat = ["#4a5a7a", "#6a4a3a", "#3a5a4a", "#7a3a3a", "#5a4a6a"];
const man = (v: number): Outfit => ({ jacket: coat[v % 5], pants: "#3b3f52", boots: "#3a2a20", hat: v % 2 ? "tophat" : "cap", cap: "#4a4a4a", skin: SKINS[v % 3], moustache: v % 3 === 1 ? "#4a3020" : undefined });
const woman = (v: number): Outfit => ({ jacket: "#e8dcc8", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: ["#7a5a8a", "#5a7a9a", "#9a5a4a"][v % 3], skin: SKINS[v % 3] });
const MARY: Outfit = { jacket: "#3a3a5a", pants: "#2a2a3a", boots: "#2a2420", hat: "hair", hair: "#a8743a", dress: "#3a3a5a", skin: SKINS[0] };
const POET: Outfit = { jacket: "#2a2a30", pants: "#3b3f52", boots: "#1a1414", hat: "hair", hair: "#3a2a20", skin: SKINS[0], sash: "#f4efe2" };
const POET2: Outfit = { jacket: "#5a3a2a", pants: "#6a5a48", boots: "#2a2420", hat: "hair", hair: "#a8743a", skin: SKINS[2] };
const DRAIS: Outfit = { jacket: "#2f4f7a", pants: "#d8ccb0", boots: "#2a2420", hat: "tophat", skin: SKINS[0], moustache: "#5a3a26" };

const snowTex = () => ctex("snowGround", 512, 512, (g, r) => {
  g.fillStyle = "#eef2f6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(180,195,215,0.35)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 30, 3 + r() * 10, 0, 0, 7); g.fill(); }
});
const deadField = () => ctex("deadField", 512, 512, (g, r) => {
  g.fillStyle = "#8a7a5a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) { g.fillStyle = "rgba(70,55,40,0.5)"; g.fillRect(0, y, 512, 6); }
  for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(240,244,248,0.85)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 4 + r() * 10, 0, 0, 7); g.fill(); }
});
const rainWin = () => ctex("rainWin", 256, 384, (g, r) => {
  g.fillStyle = "#3a4a66"; g.fillRect(0, 0, 256, 384);
  for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(200,220,255,0.6)"; g.lineWidth = 2; const x = r() * 256, y = r() * 384; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 20); g.stroke(); }
  g.fillStyle = "#4a3426"; g.fillRect(122, 0, 12, 384); g.fillRect(0, 186, 256, 12); g.lineWidth = 16; g.strokeStyle = "#4a3426"; g.strokeRect(0, 0, 256, 384);
});
const wallpaper = () => ctex("wallpaper", 256, 256, (g) => {
  g.fillStyle = "#6a4a4a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.fillStyle = "rgba(220,180,120,0.25)"; g.beginPath(); g.ellipse(x + 32 + (y % 128 ? 32 : 0), y + 32, 8, 14, 0, 0, 7); g.fill(); }
});
const book = (p: Pen) => {
  p.poly([[30, 40], [482, 40], [482, 300], [30, 300]], "#5a1e28", 8);
  p.poly([[44, 52], [470, 52], [470, 288], [44, 288]], null, 3);
  const g = p.g; g.fillStyle = "#e8c45a"; g.font = "900 56px Georgia, serif"; g.textAlign = "center"; g.fillText("FRANKENSTEIN", 256, 170, 400);
  g.font = "30px Georgia, serif"; g.fillText("1818", 256, 230);
};
/** la draisiana de perfil (mira a +x) con su conductor, en 1200 x 1000 (suelo en y = 975) */
const draisine = (p: Pen, ph: number) => {
  const g = p.g, wheel = (cx: number) => {
    p.ell(cx, 830, 145, 145, "#6a4a2a", 9); p.ell(cx, 830, 120, 120, null, 4);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + ph * 2; p.stroke([[cx, 830], [cx + Math.cos(a) * 120, 830 + Math.sin(a) * 120]], 6, "#4a3426"); }
    p.dot(cx, 830, 16);
  };
  wheel(300);
  p.band([[260, 660], [940, 660]], "#a8743a", 34, 7, "round");
  p.band([[900, 660], [930, 830]], "#8a5a34", 16, 5);
  g.save(); g.translate(240, -260); bodySide(new Pen(g), DRAIS, { mode: "march", phase: ph, expr: "grin", stride: 1.2 }); g.restore();
  p.band([[860, 560], [960, 560]], "#3a2a20", 12, 4, "round");
  p.band([[910, 560], [910, 660]], "#3a2a20", 12, 4);
  wheel(920);
};

const FLAKES = Array.from({ length: 140 }, (_, i) => ({ x: hh(i, 1) - 0.5, y: hh(i, 2), z: hh(i, 3) - 0.5, s: 0.05 + 0.06 * hh(i, 4), v: 0.6 + 0.6 * hh(i, 5) }));

export class VeranoWorld extends Base3D {
  private ash: THREE.Group;
  private lightning: THREE.MeshBasicMaterial;
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const snow = lam("snow", () => ({ map: rep(snowTex(), 200, 200), color: "#e8eef4" }));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2).translate(100, 0, 0), snow); ground.receiveShadow = true; R.add(ground);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(120, 40).rotateX(-Math.PI / 2).translate(0, 0.01, 40), lam("dead", () => ({ map: rep(deadField(), 20, 8) }))); field.receiveShadow = true; R.add(field);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(240, 3).rotateX(-Math.PI / 2).translate(0, 0.015, 14), lam("mudRoad", () => ({ color: "#8a7a6a" }))); road.receiveShadow = true; R.add(road);

    // ---- el pueblo: casas de yeso con tejado nevado a los dos lados de la calle (eje x, z -6..6) ----
    const WALLS = ["#e8dcc0", "#d8c8a8", "#efe4cc", "#c8b89a", "#e0d0b8"];
    let si = 0;
    const house = (x: number, z: number, rotY: number, w: number, h: number) => {
      const s = si++, wall = WALLS[s % 5];
      const fm = lam(`vfac${s % 10}_${w}_${h}`, () => ({ map: facadeHD(`ver${s % 10}_${w}_${h}`, w, h, { wall, shutter: ["#3a5a4a", "#6a3a2a", "#3a4a6a"][s % 3], door: true, timber: s % 2 === 0 }) }));
      const m = new THREE.Matrix4().makeRotationY(rotY).setPosition(x, 0, z);
      b.add(quad(w, h), fm, m);
      b.add(box(-w / 2, w / 2, 0, h, -10, -0.01), lam("vpl" + (s % 5), () => ({ color: wall })), m);
      const rh = 3.2, sl = Math.atan2(rh, 5.3), L = Math.hypot(rh, 5.3) + 0.3;
      for (const sd of [-1, 1]) b.add(new THREE.PlaneGeometry(w + 0.4, L).rotateX(-Math.PI / 2 + sd * sl).translate(0, h + rh / 2, -5 + sd * 2.6), lam("snowRoof", () => ({ map: rep(roofHD("#dfe6ee"), 2, 2), color: "#ffffff", side: THREE.DoubleSide })), m);
      for (const sd of [-1, 1]) { const tri = new THREE.BufferGeometry().setFromPoints([V(-w / 2 * sd, h, 0), V(-w / 2 * sd, h, -10), V(-w / 2 * sd, h + rh, -5)]); tri.setIndex([0, 1, 2]); tri.computeVertexNormals(); b.add(tri, lam("vpl" + (s % 5), () => ({ color: wall, side: THREE.DoubleSide })), m); }
      b.add(box(w / 4 - 0.4, w / 4 + 0.4, h + 1, h + 3.6, -6, -5.2), lam("chim", () => ({ map: rep(stoneHD("chimHD"), 1, 1) })), m);
    };
    for (let x = -60; x < 60;) { const w = [7, 8, 9][si % 3], h = [6.5, 7.5, 8.5][(si * 7) % 3]; house(x + w / 2, -6, 0, w, h); x += w + 0.1; }
    for (let x = -60; x < 60;) { const w = [8, 7, 9][si % 3], h = [7.5, 6.5, 8.5][(si * 5) % 3]; if (x + w / 2 < -12 || x + w / 2 > 12) house(-(x + w / 2), 6, Math.PI, w, h); x += w + 0.1; }
    // árboles pelados con nieve
    const bark = lam("bark", () => ({ color: "#4a3a30" }));
    for (let i = 0; i < 40; i++) {
      const x = -60 + hh(i, 1) * 120, z = 18 + hh(i, 2) * 50;
      if (Math.abs(z - 30) < 8 && x > -12 && x < 18) continue;
      b.add(new THREE.CylinderGeometry(0.1, 0.25, 6, 6).translate(x, 3, z), bark);
      for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.03, 0.08, 2.6, 5).translate(0, 1.3, 0).rotateZ(0.7 * (k % 2 ? 1 : -1)).rotateY(k * 1.6).translate(x, 3.4 + k * 0.6, z), bark);
    }
    // valla del campo
    const post = lam("fpost", () => ({ color: "#6a5040" }));
    for (let x = -60; x <= 60; x += 2.5) b.add(box(x - 0.06, x + 0.06, 0, 1.1, 19.9, 20.1), post);
    for (const y of [0.5, 0.95]) b.add(box(-60, 60, y - 0.04, y + 0.04, 19.95, 20.05), post);

    // ---- la villa junto al lago (x = 200) ----
    const villa = lam("villa", () => ({ map: facadeHD("diodati", 22, 12, { wall: "#e8d4a8", shutter: "#4a5a6a", door: true }) }));
    b.add(quad(22, 12).translate(200, 0, 0), villa);
    b.add(box(189, 211, 0, 12, -14, -0.01), lam("villaW", () => ({ color: "#e8d4a8" })));
    b.add(new THREE.ConeGeometry(17, 5, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.55).translate(200, 14.5, -7), lam("villaRoof", () => ({ map: rep(roofHD("#6a6a72", true), 3, 3) })));
    for (const x of [192, 196, 200, 204, 208]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 4, 10).translate(x, 2, 1.6), lam("column", () => ({ color: "#f4efe2" })));
    b.add(box(190, 210, 4, 4.4, 0, 2.4), lam("column", () => ({ color: "#f4efe2" })));
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(600, 300).rotateX(-Math.PI / 2).translate(200, 0.02, -170), lam("lake", () => ({ color: "#5a6a80" }))); R.add(lake);
    b.add(new THREE.SphereGeometry(1, 24, 12).scale(260, 120, 80).translate(200, -10, -420), lam("alps", () => ({ color: "#7a8494" })));

    // ---- la sala de la villa a la luz de las velas (x 300..308, z -3..3) ----
    const X0 = ROOM.x - 4, X1 = ROOM.x + 4, Z0 = ROOM.z - 3, Z1 = ROOM.z + 3;
    const paper = lam("paper", () => ({ map: rep(wallpaper(), 6, 3) }));
    b.add(box(X0, X1, 0, 3.6, Z0 - 0.2, Z0), paper); b.add(box(X0 - 0.2, X0, 0, 3.6, Z0, Z1), paper); b.add(box(X1, X1 + 0.2, 0, 3.6, Z0, Z1), paper);
    b.add(box(X0, X1, 3.6, 3.8, Z0, Z1), lam("ceil", () => ({ color: "#3a2a24" })));
    b.add(box(X0, X1, -0.02, 0.02, Z0, Z1), lam("floor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a6a50" })));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0).translate(ROOM.x + 1.8, 1.9, Z0 + 0.01), new THREE.MeshBasicMaterial({ map: rainWin(), color: new THREE.Color(0.8, 0.85, 1) })); win.layers.set(NOINK); R.add(win);
    this.lightning = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0).translate(ROOM.x + 1.8, 1.9, Z0 + 0.02), this.lightning); flash.layers.set(NOINK); R.add(flash);
    // chimenea con fuego
    b.add(box(ROOM.x - 3.2, ROOM.x - 1.8, 0, 1.4, Z0, Z0 + 0.5), lam("fp", () => ({ map: rep(stoneHD("fpHD"), 1, 1) })));
    const hearth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8).translate(ROOM.x - 2.5, 0.4, Z0 + 0.52), glow("hearth", () => ({ color: new THREE.Color(1.4, 0.6, 0.2) }))); hearth.layers.set(NOINK); R.add(hearth);
    // mesa y velas
    const wood = lam("table", () => ({ map: rep(planksHD(), 1, 1), color: "#7a4a2a" }));
    b.add(box(ROOM.x - 1.2, ROOM.x + 1.0, 0.74, 0.8, -1.2, 0.4), wood);
    for (const [x, z] of [[-1.1, -1.1], [0.9, -1.1], [-1.1, 0.3], [0.9, 0.3]]) b.add(box(ROOM.x + x - 0.04, ROOM.x + x + 0.04, 0, 0.74, z - 0.04, z + 0.04), wood);
    for (const x of [-0.6, 0.5]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8).translate(ROOM.x + x, 0.93, -0.8), lam("candle", () => ({ color: "#f4efe2" })));

    // ---- el volcán Tambora, muy al oeste ----
    const vb = new Batch();
    vb.add(new THREE.CylinderGeometry(18, 260, 140, 48, 4, true).translate(-1600, 70, 0), lam("volcano", () => ({ color: "#6a5a50" })));
    vb.add(new THREE.CircleGeometry(18, 24).rotateX(-Math.PI / 2).translate(-1600, 139.5, 0), glow("crater", () => ({ color: new THREE.Color(1.8, 0.7, 0.2) })));
    vb.add(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2).translate(-1600, 0.5, 0), lam("sea", () => ({ color: "#3a6a8a" })));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; vb.add(new THREE.SphereGeometry(1, 16, 8).scale(60, 14, 60).translate(-1600 + Math.cos(a) * 280, 0, Math.sin(a) * 280), lam("isl", () => ({ color: "#5a7a4a" }))); }
    vb.build(R, true);
    this.ash = new THREE.Group(); R.add(this.ash);
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, cam, person, card, ph } = c;
    // nieve que cae alrededor de la cámara (en el pueblo y en el campo)
    if ([1, 3, 5, 6, 10, 12, 13].includes(id)) {
      const look = new THREE.Vector3(); cam.getWorldDirection(look);
      const cx = cam.position.x + look.x * 6, cz = cam.position.z + look.z * 6;
      for (let i = 0; i < FLAKES.length; i++) {
        const q = FLAKES[i], y = 8 - (((q.y * 8 + t * q.v) % 8) + 8) % 8;
        card("flake", 64, 64, fxFlake, cx + q.x * 16 + 0.3 * Math.sin(t + i), y, cz + q.z * 12, q.s, q.s, { soft: true });
      }
    }
    const shiver = (i: number, x: number, z: number, o: Outfit, expr: Expr = "nervous", facing: -1 | 0 | 1 = 0) =>
      person({ o, x: x + 0.012 * Math.sin(t * 40 + i), z, i, key: `sh${i}`, opts: { mode: "stand", expr, facing, tilt: 0 } });
    const breath = (x: number, y: number, z: number, i: number) => { const u = (t * 0.7 + hh(i, 3)) % 1; c.puff(x + 0.2 + u * 0.3, y + u * 0.2, z + 0.1, 0.2 + u * 0.3, u); };
    if (id === 1) {
      shiver(1, -1.5, 1.5, man(0)); breath(-1.5, 1.6, 1.5, 1);
      shiver(2, -3.2, 0.8, woman(1)); breath(-3.2, 1.5, 0.8, 2);
      shiver(3, -2.4, -1.5, { ...man(3), build: "kid" }, "shock", 1);
      for (let k = 0; k < 6; k++) shiver(10 + k, -12 + k * 3.5, -3.5 + (k % 2) * 6, k % 2 ? woman(k) : man(k), "nervous");
    }
    const drais = (x: number, i: number) => {
      const p = ph(i, 1.2);
      card(`drais${Math.floor(p * 8)}`, 1200, 1000, (pp) => draisine(pp, Math.floor(p * 8) / 8), x, 0, 14.2, 2.7, 2.25);
    };
    if (id === 2 || id === 8 || id === 9) {
      // la sala: Mary en la mesa, los demás alrededor
      const writing = id === 9 && f >= F.wrote;
      person({ o: MARY, x: ROOM.x - 1.6, z: -0.6, i: 801, key: "mary", opts: { mode: "sit", expr: id === 8 ? "dazed" : writing ? "grin" : "shock", headTilt: id === 8 ? -10 : 0, prop: writing ? ["quill", Math.floor(f / 4) % 2] : null, facing: id === 8 ? 0 : 1 } });
      if (id !== 2) {
        const tell = id === 9 && f >= F.story;
        person({ o: POET, x: ROOM.x + 1.6, z: -1.6, i: 802, key: "byron", opts: { mode: "stand", expr: tell ? "shout" : "neutral", wave: tell ? 0.5 + 0.5 * Math.sin(t * 4) : undefined, facing: -1 } });
        person({ o: POET2, x: ROOM.x + 0.2, z: -2.0, i: 803, key: "percy", opts: { mode: "sit", expr: tell ? "shock" : "dazed", facing: -1 } });
      }
      for (const x of [-0.6, 0.5]) { const k = Math.floor(t * 10 + x * 3) % 6; card(`cfl${k}`, 384, 384, (p) => fxFlame(p, k, 1, false), ROOM.x + x, 1.05, -0.8, 0.14, 0.16, { soft: true }); }
      card("cglow", 256, 256, (p) => fxGlow(p, "255,190,110"), ROOM.x, 0.7, -0.8, 2.4, 1.6, { soft: true });
      if (id === 2 || writing) card("book", 512, 340, book, ROOM.x + (id === 2 ? -0.1 : -1.0), 0.805, id === 2 ? -0.2 : -0.35, 0.42, 0.28, { flat: true, rot: 0.1 });
      for (let k = 0; k < 4; k++) { const kk = Math.floor(t * 9 + k * 2) % 6; card(`hfl${kk}`, 384, 384, (p) => fxFlame(p, kk, k, false), ROOM.x - 2.8 + k * 0.2, 0.05, -2.45, 0.45, 0.5, { soft: true }); }
      // relámpago en la ventana
      const lt = [f % 97 < 3, id === 9 && f >= F.wrote && f < F.wrote + 4].some(Boolean);
      this.lightning.opacity = lt ? 0.85 : 0;
    } else this.lightning.opacity = 0;
    if (id === 3) drais(draisX(id, f), 301);
    if (id === 11) { const x = draisX(id, f); drais(x, 1101); for (let k = 0; k < 3; k++) shiver(1110 + k, -2 + k * 1.4, 11.6, k % 2 ? woman(k) : man(k + 1), k === 1 ? "shock" : "grin", 1); }
    // ceniza del volcán
    if (id === 4) {
      const u = prog(id, f);
      for (let j = 0; j < 26; j++) {
        const s = ((t * 0.12 + j / 26) % 1), kk = Math.floor(s * 6) / 6, a = hh(j, 7) * Math.PI * 2;
        card(`ash${kk}`, 256, 256, (p) => fxSmoke(p, kk * 0.5, "70,62,64"), -1600 + Math.cos(a) * 40 * s * 3, 130 + s * 260 * (0.5 + u), Math.sin(a) * 40 * s * 3, 80 + 220 * s, 80 + 220 * s, { soft: true });
      }
      for (let j = 0; j < 6; j++) { const kk = Math.floor(t * 8 + j) % 6; card(`vfl${kk}`, 384, 384, (p) => fxFlame(p, kk, j, false), -1600 + (j - 2.5) * 9, 136, 0, 30, 34, { soft: true }); }
    }
    if (id === 5) {
      // el sol se apaga tras el velo de ceniza
      card("sun", 256, 256, (p) => fxGlow(p, "255,240,200"), -6, 22, 62, 26, 26, { soft: true });
      for (let j = 0; j < 14; j++) { const s = (t * 0.05 + j / 14) % 1, kk = Math.floor(s * 6) / 6; card(`veil${kk}`, 256, 256, (p) => fxSmoke(p, kk * 0.4, "110,104,108"), -40 + j * 7 + s * 8, 14 + hh(j, 2) * 16, 56 + hh(j, 3) * 4, 26, 18, { soft: true }); }
      shiver(501, 1.6, 12.5, man(2), "dazed", 0);
    }
    if (id === 6) {
      person({ o: man(4), x: -8, z: 29, i: 601, key: "farmer", opts: { mode: "stand", expr: "pained", facing: 0, headTilt: -8 } });
      person({ o: woman(0), x: -9.3, z: 28.4, i: 602, key: "fwife", opts: { mode: "stand", expr: "nervous", facing: 1 } });
      card("emptybasket", 256, 256, (p) => { p.ell(128, 170, 100, 60, "#a8743a", 7); p.ell(128, 130, 100, 24, "#5a3a20", 6); }, -7.4, 0, 29.2, 0.5, 0.5);
    }
    if (id === 7) {
      for (let j = 0; j < 60; j++) { const q = FLAKES[j], y = 12 - ((q.y * 12 + t * 9) % 12); card("rain", 64, 64, (p) => p.stroke([[34, 4], [30, 60]], 5, "#c8d8f0"), 200 + q.x * 40, y, 22 + q.z * 20, 0.06, 0.6, { soft: true }); }
      const win = Math.floor(f / 8) % 2;
      card("winlit", 256, 256, (p) => fxGlow(p, "255,200,120"), 196 + win * 0.01, 5, 0.3, 3, 3, { soft: true });
    }
    if (id === 10) {
      const hc = { coat: "#8a6a4a", mane: "#4a3020" };
      card("horse", 1000, 700, (p) => {
        p.g.save(); p.g.scale(0.5, 0.5); horse(p, hc, 1000, null);
        for (let k = 0; k < 5; k++) p.arc(960 + k * 40, 920, 60, 110, 200, 330, 6); // costillas
        p.g.restore();
      }, 10, 0, 30, 4.3, 3.0);
      shiver(1001, 7.6, 30.6, man(1), "pained", 1);
    }
    if (id === 12) { for (let k = 0; k < 8; k++) shiver(1200 + k, -10 + k * 3, (k % 2 ? 3 : -3), k % 2 ? woman(k) : man(k)); }
    if (id === 13) {
      shiver(1301, 4.6, 1.6, { ...man(2), hat: "tophat" }, "grin", 0);
      card("umbrella", 256, 256, (p) => { p.ell(128, 128, 120, 70, "#2a2a3a", 8, 180, 360); p.stroke([[128, 128], [128, 250]], 8); }, 4.95, 1.75, 1.6, 0.9, 0.9);
    }
    void fxSign; void ph;
  }
}
