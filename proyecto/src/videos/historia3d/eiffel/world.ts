// París, 1925: el Campo de Marte con la torre de hierro (base cuadrada de 60 m centrada en (0, -60), 160 m de alto, a
// escala de dibujo), una avenida con edificios de piedra a los lados, el salón del hotel Crillon (HOTEL, x = 300),
// la casa del comprador engañado (x = 500) y la comisaría (x = 700).
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS } from "../../melaza/toon";
import { ctex, rep, grassHD, planksHD, cobbleHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, hh, MOODS, rod, V } from "../base";
import { fxGlow, fxMoney, fxWord, fxFlame } from "../dibujos";
import { tree, row, room } from "../kit";
import { SHOTS, camAt, F, HOTEL, prog } from "./story";

const LUSTIG: Outfit = { jacket: "#2a2a34", pants: "#3a3a44", boots: "#141010", hat: "tophat", skin: SKINS[0], moustache: "#3a2a1a", sash: "#c0353a", buttons: "#e8c45a" };
const DEALER = (v: number): Outfit => ({ jacket: ["#5a4a3a", "#3a4a5a", "#4a4a3a", "#6a5a4a", "#3a3a3a"][v % 5], pants: "#3a3630", boots: "#2a2018", hat: v % 2 ? "tophat" : "cap", cap: "#4a4a44", skin: SKINS[v % 4], moustache: v % 3 !== 2 ? ["#4a3020", "#8a8a8a", "#2a1a10"][v % 3] : undefined, build: v % 2 ? "stout" : "adult" });
const POISSON: Outfit = { ...DEALER(1), jacket: "#6a4a3a", hat: "hair", hair: "#6a4a2a" };
const WIFE: Outfit = { jacket: "#e8dcc8", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a2a1a", dress: "#7a5a8a", skin: SKINS[1] };
const GENDARME: Outfit = { jacket: "#2a3450", pants: "#2a2a3a", boots: "#141010", hat: "cap", cap: "#2a3450", skin: SKINS[0], moustache: "#3a2a1a", buttons: "#e8c45a", belt: "#f1efe6" };
const PARIS = (v: number): Outfit => ({ jacket: ["#4a5a7a", "#7a4a3a", "#3a5a4a", "#8a7a5a"][v % 4], pants: "#3b3f52", boots: "#2a2018", hat: v % 3 === 2 ? "bonnet" : v % 2 ? "tophat" : "cap", cap: "#4a4a44", dress: v % 3 === 2 ? ["#c25a7a", "#5a8fc2"][v % 2] : undefined, skin: SKINS[v % 4] });

const IRON = "#7a5444";
const card2 = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => ctex(key, w, h, draw);
/** carné falso de alto cargo, 256 x 160 */
const badge = (p: Pen) => {
  p.poly([[8, 8], [248, 8], [248, 152], [8, 152]], "#f4efe2", 6);
  p.poly([[8, 8], [248, 8], [248, 40], [8, 40]], "#2a3a7a", 0); p.poly([[8, 40], [248, 40], [248, 50], [8, 50]], "#c8323a", 0);
  const g = p.g; g.fillStyle = "#2a2a34"; g.font = "900 22px Georgia, serif"; g.textAlign = "center"; g.fillText("MINISTÈRE", 128, 82); g.font = "18px Georgia, serif"; g.fillText("des Postes et Télégraphes", 128, 108);
  p.ell(206, 130, 18, 18, "#c8a050", 4);
};
/** cartel de la torre con un sello de «CHATARRA», 384 x 512 */
const poster = (p: Pen) => {
  p.poly([[10, 10], [374, 10], [374, 502], [10, 502]], "#f4efe2", 8);
  p.stroke([[192, 60], [120, 440]], 10, IRON); p.stroke([[192, 60], [264, 440]], 10, IRON); p.stroke([[150, 300], [234, 300]], 8, IRON); p.stroke([[168, 200], [216, 200]], 8, IRON);
  const g = p.g; g.save(); g.translate(192, 330); g.rotate(-0.3); g.strokeStyle = "#c8323a"; g.lineWidth = 10; g.strokeRect(-150, -46, 300, 92);
  g.fillStyle = "#c8323a"; g.font = "900 58px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CHATARRA", 0, 4); g.restore();
};
/** título de propiedad «falso» de la última toma, 384 x 256 */
const deed = (p: Pen) => {
  p.poly([[10, 10], [374, 10], [374, 246], [10, 246]], "#f4e8c8", 7);
  const g = p.g; g.fillStyle = "#3a2a1a"; g.textAlign = "center"; g.font = "900 34px Georgia, serif"; g.fillText("TORRE EIFFEL", 192, 80); g.font = "26px Georgia, serif"; g.fillText("vendida a:  ¡usted!", 192, 130);
  p.ell(300, 196, 30, 30, "#c8323a", 4);
};
const stoneFac = () => ctex("parisFac", 1024, 1024, (g, r) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 40) { g.fillStyle = "rgba(160,140,110,0.25)"; g.fillRect(0, y, 1024, 3); }
  for (let fl = 0; fl < 5; fl++) for (let w = 0; w < 6; w++) {
    const x = 50 + w * 160, y = 120 + fl * 180;
    g.fillStyle = "#3a4458"; g.fillRect(x, y, 80, 120); g.strokeStyle = "#f4efe2"; g.lineWidth = 6; g.strokeRect(x, y, 80, 120);
    if (fl === 1 || fl === 4) { g.strokeStyle = "#2a2a2a"; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x - 10 + i * 20, y + 120); g.lineTo(x - 10 + i * 20, y + 150); g.stroke(); } g.beginPath(); g.moveTo(x - 14, y + 150); g.lineTo(x + 94, y + 150); g.stroke(); }
  }
  void r;
});
const salon = () => ctex("salonWall", 512, 512, (g) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#c8a860"; g.lineWidth = 8; for (let x = 0; x < 512; x += 128) g.strokeRect(x + 16, 60, 96, 380);
});

export class EiffelWorld extends Base3D {
  constructor() {
    super(SHOTS, MOODS, camAt);
    const R = this.root, b = new Batch();
    const grassM = lam("eGrass", () => ({ map: rep(grassHD(), 60, 60), color: "#a8c878" }));
    const g0 = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, 0, -250), grassM); g0.receiveShadow = true; R.add(g0);
    const av = new THREE.Mesh(new THREE.PlaneGeometry(400, 16).rotateX(-Math.PI / 2).translate(0, 0.01, 4), lam("eAve", () => ({ map: rep(cobbleHD(), 60, 3), color: "#c8bca8" }))); av.receiveShadow = true; R.add(av);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(14, 300).rotateX(-Math.PI / 2).translate(0, 0.012, -150), lam("ePath", () => ({ color: "#d8c8a0" }))); R.add(path);
    // la torre: cuatro patas que se curvan hacia dentro, arriostradas, dos plataformas y la aguja
    const iron = lam("eiffelIron", () => ({ color: IRON }));
    const H = 160, hw = (y: number) => 2 + 28 * Math.pow(1 - y / H, 2.2), CZ = -300;
    const levels = [0, 8, 18, 30, 42, 56, 72, 90, 110, 130, 150, H];
    for (let i = 0; i < levels.length - 1; i++) {
      const y0 = levels[i], y1 = levels[i + 1], w0 = hw(y0), w1 = hw(y1);
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        // pata (dos varillas por arista para que se vea gruesa abajo)
        const leg = Math.max(0.35, 2.2 * (1 - y0 / H));
        b.add(rod(V(sx * w0, y0, CZ + sz * w0), V(sx * w1, y1, CZ + sz * w1), leg), iron);
        if (y0 < 56) b.add(rod(V(sx * (w0 - 5), y0, CZ + sz * (w0 - 5)), V(sx * (w1 - (y1 < 56 ? 5 : 0.5)), y1, CZ + sz * (w1 - (y1 < 56 ? 5 : 0.5))), leg * 0.7), iron);
      }
      // aspas en las cuatro caras
      for (let f = 0; f < 4; f++) {
        const c0 = [[-1, -1], [1, -1], [1, 1], [-1, 1]][f], c1 = [[-1, -1], [1, -1], [1, 1], [-1, 1]][(f + 1) % 4];
        const p = (c: number[], y: number, w: number) => V(c[0] * w, y, CZ + c[1] * w);
        if (y0 >= 30) { b.add(rod(p(c0, y0, w0), p(c1, y1, w1), 0.25), iron); b.add(rod(p(c1, y0, w0), p(c0, y1, w1), 0.25), iron); }
      }
    }
    // arcos de abajo
    for (let f = 0; f < 4; f++) {
      const ang = (f * Math.PI) / 2, arc = new THREE.TorusGeometry(19, 0.8, 6, 24, Math.PI).translate(0, 8, 0);
      arc.rotateY(ang); arc.translate(Math.sin(ang) * 23, 0, CZ + Math.cos(ang) * 23);
      b.add(arc, iron);
    }
    b.add(box(-hw(30) - 1, hw(30) + 1, 29, 31, CZ - hw(30) - 1, CZ + hw(30) + 1), iron);
    b.add(box(-hw(72) - 0.6, hw(72) + 0.6, 71, 72.6, CZ - hw(72) - 0.6, CZ + hw(72) + 0.6), iron);
    b.add(box(-2.6, 2.6, H, H + 4, CZ - 2.6, CZ + 2.6), iron);
    b.add(new THREE.CylinderGeometry(0.3, 0.6, 14, 6).translate(0, H + 11, CZ), iron);
    // avenida: edificios de piedra a los dos lados y árboles
    const fac = lam("parisFacM", () => ({ map: stoneFac() })), side = lam("parisSide", () => ({ color: "#e0d4bc" })), slate = lam("parisSlate", () => ({ color: "#5a6070" }));
    for (const [sd, z] of [[1, 14], [-1, 14]] as const) for (let x = sd > 0 ? 12 : -132; x < (sd > 0 ? 132 : -12); x += 20.4) {
      b.add(new THREE.PlaneGeometry(20, 20).rotateY(Math.PI).translate(x + 10, 10, z), fac);
      b.add(box(x, x + 20, 0, 20, z, z + 14), side); b.add(box(x - 0.2, x + 20.2, 20, 24, z + 1, z + 14), slate);
    }
    for (let x = -60; x <= 60; x += 8) if (Math.abs(x) > 6) tree(b, x, -2, 1.1, "#5a8a3a");
    // ---- el hotel Crillon ----
    const HX = HOTEL.x;
    room(b, HX - 4, HX + 4, -3, 5, 3.6, lam("salonM", () => ({ map: rep(salon(), 4, 1) })), lam("salonFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a6a3a" })), "#f4efe2");
    b.add(box(HX - 1.8, HX + 1.8, 0.76, 0.82, -1.4, 0.2), lam("salonTable", () => ({ map: rep(planksHD(), 1, 1), color: "#5a2a1a" })));
    for (const [x, z] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 0.1], [1.7, 0.1]]) b.add(box(HX + x - 0.05, HX + x + 0.05, 0, 0.76, z - 0.05, z + 0.05), lam("salonTable", () => ({ color: "#5a2a1a" })));
    for (const x of [-3, 3]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4).translate(HX + x, 1.8, -2.98), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.95, 1.1) })); w.layers.set(NOINK); R.add(w); }
    // ---- la casa del comprador (x = 500) ----
    room(b, 497, 503, -2.5, 3.5, 3, lam("homeWall", () => ({ color: "#b8a888" })), lam("homeFloor", () => ({ map: rep(planksHD(), 2, 2), color: "#7a5a3a" })), "#5a4030");
    b.add(box(499.2, 500.8, 0.76, 0.82, -1.2, -0.2), lam("salonTable", () => ({ color: "#5a2a1a" })));
    // ---- la comisaría (x = 700) ----
    room(b, 697, 703, -3, 4, 3.2, lam("polWall", () => ({ color: "#a8b0a0" })), lam("polFloor", () => ({ color: "#6a6a64" })), "#4a4a44");
    b.add(box(698.8, 701.2, 0, 1.05, -1.8, -1.0), lam("polDesk", () => ({ map: rep(planksHD(), 1, 1), color: "#5a3a20" })));
    void card2; void hh;
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card, ph } = c;
    const crowd = (n: number, i0: number) => { for (let k = 0; k < n; k++) person({ o: PARIS(k), x: -14 + k * 3.3 + (hh(k, 3) - 0.5), z: 1 + (k % 3) * 2.4, i: i0 + k, key: `pa${k}`, opts: { mode: "stroll", phase: ph(i0 + k, 1.4), expr: "neutral", facing: k % 2 ? 1 : -1 } }); };
    if (id === 1 || id === 2 || id === 3 || id === 10) {
      const expr: Expr = id === 2 ? "grin" : id === 10 ? "smile" : "grin";
      person({ o: LUSTIG, x: 0, z: 4.4, i: 1, key: "lustig", opts: { mode: "stand", expr, facing: id === 3 ? 1 : 0, wave: id === 2 ? 0.8 : undefined } });
      if (id === 3) card("badge", 256, 160, badge, 0.42, 1.12, 4.6, 0.36, 0.22);
      if (id === 1) crowd(8, 20);
    }
    if (id === 4 || id === 5 || id === 6) {
      const chand = Math.floor(t * 8) % 6;
      card(`chfl${chand}`, 256, 256, (p) => fxGlow(p, "255,220,150"), HOTEL.x, 2.6, -0.6, 2.4, 2.4, { soft: true });
      void fxFlame;
      const paid = id === 6 && f >= F.pay;
      person({ o: LUSTIG, x: HOTEL.x - 2.2, z: -1.2, i: 1, key: "lustigH", opts: { mode: "stand", expr: paid ? "grin" : id === 5 ? "shout" : "smile", facing: 1, wave: id === 5 ? 0.6 + 0.3 * Math.sin(t * 4) : undefined } });
      if (id !== 6) card("poster", 384, 512, poster, HOTEL.x - 2.4, 0.9, -2.2, 0.75, 1.0);
      const SEATS = [[-1.1, -1.9], [-0.1, -2.0], [0.9, -2.0], [1.9, -1.9], [2.4, -1.0]];
      for (let k = 0; k < 5; k++) {
        const x = HOTEL.x + SEATS[k][0], z = SEATS[k][1];
        const buyer = k === 2;
        person({ o: buyer ? POISSON : DEALER(k), x: buyer && id === 6 ? HOTEL.x + 0.5 : x, z: buyer && id === 6 ? -1.7 : z, i: 30 + k, key: `dl${k}`, opts: { mode: buyer && id === 6 ? "stand" : "sit", expr: id === 5 ? (k % 2 ? "shock" : "nervous") : buyer && id === 6 ? "grin" : "neutral", facing: -1 } });
      }
      if (id === 6) {
        const u = Math.max(0, Math.min(1, (f - F.pay + 10) / 20));
        card("money", 256, 256, fxMoney, HOTEL.x + 0.3 - u * 1.3, 1.1 + 0.2 * Math.sin(u * Math.PI), -1.6, 0.4, 0.4);
      }
    }
    if (id === 7) crowd(6, 70);
    if (id === 8 || id === 9) {
      card("homeLamp", 256, 256, (p) => fxGlow(p, "255,200,120"), 500, 1.6, -0.7, 2.4, 2.4, { soft: true });
      const blush = id === 9;
      person({ o: POISSON, x: 500, z: 0.25, i: 30 + 2, key: "poisson", opts: { mode: "sit", expr: blush ? "nervous" : "pained", facing: 0, headTilt: blush ? -12 : -4 } });
      if (blush) card("blush", 256, 128, (p) => { p.ell(70, 64, 44, 26, "rgba(240,90,110,0.8)", 0); p.ell(186, 64, 44, 26, "rgba(240,90,110,0.8)", 0); }, 500, 0.81, 0.62, 0.32, 0.16, { soft: true });
      if (id === 8) person({ o: WIFE, x: 500.9, z: -0.9, i: 80, key: "wife", opts: { mode: "stand", expr: "stern", facing: -1 } });
    }
    if (id === 11) {
      person({ o: LUSTIG, x: 1.4, z: 4.6, i: 1, key: "lustig2", opts: { mode: "stand", expr: "grin", facing: -1, wave: 0.7 } });
      for (let k = 0; k < 3; k++) person({ o: DEALER(k + 5), x: -0.6 - k * 1.1, z: 4.2 - (k % 2) * 0.5, i: 90 + k, key: `nd${k}`, opts: { mode: "stand", expr: "nervous", facing: 1 } });
      crowd(5, 100);
    }
    if (id === 12) {
      person({ o: GENDARME, x: 700, z: -2.2, i: 120, key: "gend", opts: { mode: "sit", expr: "stern", facing: 0 } });
      person({ o: DEALER(6), x: 700.9, z: -0.4, i: 121, key: "buyer2", opts: { mode: "stand", expr: "shout", facing: -1, wave: 0.5 + 0.5 * Math.sin(t * 7) } });
      card("polLamp", 256, 256, (p) => fxGlow(p, "255,220,160"), 700, 2.4, -2, 2.4, 2.4, { soft: true });
      card("polSign", 512, 256, (p) => fxWord(p, "POLICE", 512, "#ffffff", 110), 700, 2.2, -2.95, 1.2, 0.6);
    }
    if (id === 13) {
      const u = (f - F.run) / 30;
      person({ o: LUSTIG, x: -2 + 4.2 * u, z: 4, i: 1, key: "lustigRun", opts: { mode: "march", phase: ph(1, 2.6), expr: "grin", facing: 1, lift: 100 } });
      card("suitcase", 128, 128, (p) => p.poly([[10, 40], [118, 40], [118, 110], [10, 110]], "#7a4a2a", 6), -1.6 + 4.2 * u, 0.4, 4.05, 0.42, 0.4);
      if (u > 0.8) for (let k = 0; k < 2; k++) person({ o: GENDARME, x: -8 + 4.0 * (u - 0.8) * 3 - k * 1.2, z: 4.4 + k * 0.6, i: 130 + k, key: `gr${k}`, opts: { mode: "march", phase: ph(130 + k, 2.6), expr: "shout", facing: 1, lift: 100 } });
      crowd(5, 140);
    }
    if (id === 14) crowd(8, 160);
    if (id === 15) {
      person({ o: DEALER(3), x: 0, z: 4.6, i: 150, key: "gullible", opts: { mode: "stand", expr: "relief_open", facing: 0 } });
      card("deed", 384, 256, deed, 0, 0.78, 4.75, 0.6, 0.4);
    }
    void prog;
  }
}
