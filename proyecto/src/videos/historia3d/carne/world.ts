// Condado de Bath (Kentucky), 3 de marzo de 1876, cielo despejado: una granja de madera con porche (z = -8), el caldero
// del jabón en el patio (2, -2), campos de principios de primavera, la valla del camino (z = 6) y, al caer la carne,
// trozos rojos por todas partes. Buitres en el cielo (toma 11) y la cocina con la nevera de hielo (KITCHEN, x = 300).
import * as THREE from "three";
import { Pen, Outfit, Expr, SKINS } from "../../melaza/toon";
import { ctex, rep, grassHD, planksHD } from "../../melaza/paint";
import { NOINK } from "../../melaza/ink";
import { Base3D, Batch, Ctx, box, lam, hh, MOODS, Mood } from "../base";
import { fxFlame, fxGlow, fxSmoke, fxThink, fxStink } from "../dibujos";
import { tree, room } from "../kit";
import { SHOTS, camAt, F, KITCHEN, prog } from "./story";

const MOODS2: Record<string, Mood> = { ...MOODS, clear: { ...MOODS.warm, clouds: "none" } };
const MRS: Outfit = { jacket: "#e8dcc8", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#7a8a5a", skin: SKINS[1] };
const N1: Outfit = { jacket: "#6a4a3a", pants: "#4a4a5a", boots: "#2a2018", hat: "slouch", cap: "#6a5a40", skin: SKINS[0], beard: "#5a3a20" };
const N2: Outfit = { jacket: "#3a4a6a", pants: "#6a5a48", boots: "#2a2018", hat: "tophat", skin: SKINS[2], moustache: "#3a2a1a" };
const SNACKER: Outfit = { jacket: "#8a4a3a", pants: "#3a3a4a", boots: "#2a2018", hat: "hair", hair: "#6a4020", skin: SKINS[0], build: "stout" };

/** trozo de carne cruda (variantes 0..3) en 128 x 128 */
const meat = (p: Pen, v: number) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = 44 + 14 * Math.sin(i * 2.7 + v * 1.9); pts.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.75]); }
  p.poly(pts, ["#c8404a", "#b8343e", "#d0505a", "#a83038"][v % 4], 6);
  p.stroke([[40, 50 + v * 3], [70, 60], [92, 54]], 7, "#f4d8d0");
};
/** buitre en vuelo (k = aleteo 0..3) en 256 x 160 */
const vulture = (p: Pen, k: number) => {
  const up = [1, 0.4, -0.4, 0.4][k % 4];
  p.poly([[128, 80], [20, 80 - 60 * up], [60, 92], [128, 96]], "#2a2228", 6);
  p.poly([[128, 80], [236, 80 - 60 * up], [196, 92], [128, 96]], "#2a2228", 6);
  p.ell(128, 88, 34, 18, "#1e181c", 6);
  p.ell(166, 80, 13, 11, "#c8606a", 5); p.dot(170, 77, 3);
  p.poly([[176, 80], [190, 84], [176, 86]], "#e8d8a0", 3);
};
const sheep = (p: Pen) => { p.ell(0, 10, 90, 60, "#f4f4ec", 8); for (let i = 0; i < 6; i++) p.ell(-70 + i * 28, -40 + (i % 2) * 8, 24, 20, "#f4f4ec", 6); p.ell(96, -10, 30, 26, "#3a3a3a", 6); p.dot(104, -16, 4, "#fff"); for (const x of [-50, -20, 30, 60]) p.band([[x, 60], [x, 100]], "#3a3a3a", 12, 4); };
const deer = (p: Pen) => {
  p.ell(-10, 10, 90, 44, "#b8783a", 8); p.ell(96, -40, 30, 24, "#b8783a", 7); p.band([[70, -10], [86, -40]], "#b8783a", 30, 6);
  for (const x of [-60, -30, 30, 56]) p.band([[x, 46], [x, 100]], "#9a5a2a", 12, 4);
  p.stroke([[90, -62], [80, -100], [64, -110]], 6, "#5a3a20"); p.stroke([[80, -100], [96, -116]], 6, "#5a3a20");
  p.stroke([[106, -62], [118, -100], [134, -110]], 6, "#5a3a20"); p.dot(106, -44, 4);
};
const fieldTex = () => ctex("springField", 512, 512, (g, r) => {
  g.fillStyle = "#8a9a5a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(110,90,50,0.45)"; g.fillRect(0, y, 512, 12); }
  for (let i = 0; i < 200; i++) { g.fillStyle = "rgba(160,190,90,0.5)"; g.fillRect(r() * 512, r() * 512, 3, 8); }
});
const iceboxTex = () => ctex("icebox", 256, 384, (g) => {
  g.fillStyle = "#8a5a32"; g.fillRect(0, 0, 256, 384); g.strokeStyle = "#5a3a1a"; g.lineWidth = 10;
  g.strokeRect(14, 14, 228, 170); g.strokeRect(14, 200, 228, 170); g.fillStyle = "#d8c08a"; g.fillRect(200, 80, 20, 40); g.fillRect(200, 270, 20, 40);
});

const PIECES = Array.from({ length: 360 }, (_, i) => ({ x: (hh(i, 1) - 0.5) * 34, z: (hh(i, 2) - 0.5) * 26 + 2, t0: hh(i, 3) * 1.0, v: i % 4, r: hh(i, 4) * 6 }));

export class CarneWorld extends Base3D {
  constructor() {
    super(SHOTS, MOODS2, camAt);
    const R = this.root, b = new Batch();
    const g0 = new THREE.Mesh(new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), lam("kgrass", () => ({ map: rep(grassHD(), 160, 160), color: "#b8c888" }))); g0.receiveShadow = true; R.add(g0);
    for (const [x, z] of [[-26, -10], [26, -10], [0, 30], [-30, 26], [30, 26]]) { const fp = new THREE.Mesh(new THREE.PlaneGeometry(22, 18).rotateX(-Math.PI / 2).translate(x, 0.01, z), lam("field", () => ({ map: rep(fieldTex(), 3, 3) }))); fp.receiveShadow = true; R.add(fp); }
    // casa de madera con porche
    const wood = lam("farmWood", () => ({ map: rep(planksHD(), 2, 1), color: "#d8c8a8" }));
    b.add(box(-6, 6, 0, 5, -16, -8), wood);
    b.add(new THREE.CylinderGeometry(0.01, 8.6, 3.2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.66).translate(0, 6.6, -12), lam("farmRoof", () => ({ color: "#6a4a3a" })));
    b.add(box(-6, 6, 0, 0.4, -8, -5.8), lam("porch", () => ({ map: rep(planksHD(), 2, 1), color: "#a8885a" })));
    b.add(box(-6.2, 6.2, 2.9, 3.1, -8, -5.6), lam("farmRoof", () => ({ color: "#6a4a3a" })));
    for (const x of [-5.8, -2, 2, 5.8]) b.add(box(x - 0.08, x + 0.08, 0.4, 2.9, -5.9, -5.75), lam("porchPost", () => ({ color: "#f4efe2" })));
    for (const x of [-3.5, 3.5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4).translate(x, 2.2, -7.98), lam("farmWin", () => ({ color: "#3a4a5a" }))); R.add(w); }
    b.add(box(-0.6, 0.6, 0.4, 2.6, -8.02, -7.98), lam("farmDoor", () => ({ color: "#6a3a2a" })));
    // granero rojo
    b.add(box(14, 24, 0, 6, -22, -12), lam("barn", () => ({ map: rep(planksHD(), 2, 1), color: "#a83a32" })));
    b.add(new THREE.CylinderGeometry(0.01, 7.8, 3.6, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.9).translate(19, 7.8, -17), lam("farmRoof", () => ({ color: "#6a4a3a" })));
    // caldero del jabón sobre su fuego
    b.add(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(2, 0.7, -2), lam("pot", () => ({ color: "#2a2a2e", side: THREE.DoubleSide })));
    const soap = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16).rotateX(-Math.PI / 2).translate(2, 0.62, -2), lam("soapK", () => ({ color: "#e8dcb0" }))); R.add(soap);
    for (const a of [0, 2.1, 4.2]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5).rotateZ(0.3).rotateY(a).translate(2 + Math.cos(a) * 0.4, 0.5, -2 + Math.sin(a) * 0.4), lam("potLeg", () => ({ color: "#3a3a3a" })));
    // valla del camino (z = 6) con un poste ancho para la toma 5
    const post = lam("kpost", () => ({ color: "#8a6a4a" }));
    for (let x = -30; x <= 30; x += 2.4) b.add(box(x - 0.07, x + 0.07, 0, 1.0, 5.93, 6.07), post);
    for (const y of [0.5, 0.9]) b.add(box(-30, 30, y - 0.04, y + 0.04, 5.96, 6.04), post);
    b.add(box(5.8, 6.2, 0, 1.0, 5.8, 6.2), post);
    for (let i = 0; i < 30; i++) { const a = hh(i, 5) * Math.PI * 2, d = 40 + hh(i, 6) * 60; tree(b, Math.cos(a) * d, Math.sin(a) * d - 10, 1.4 + hh(i, 7) * 0.8, i % 3 ? "#7a9a4a" : "#5a8a3a"); }
    // la cocina
    const KX = KITCHEN.x;
    room(b, KX - 3, KX + 3, -3, 4, 3, lam("kitWall", () => ({ color: "#c8b088" })), lam("kitFloor", () => ({ map: rep(planksHD(), 2, 2), color: "#8a6a4a" })), "#5a4030");
    const ib = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 0.7).translate(KX - 1.0, 0.8, -2.5), lam("iceboxK", () => ({ map: iceboxTex() }))); ib.castShadow = true; R.add(ib);
    b.build(R);
  }

  protected pose(c: Ctx) {
    const { id, f, t, person, card } = c;
    // carne que cae y se queda en el suelo (desde F.rain)
    const out = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].includes(id);
    if (out) {
      const s0 = id === 1 ? -60 : F.rain, el = (f - s0) / 30;
      for (let i = 0; i < PIECES.length; i++) {
        const q = PIECES[i];
        if (!c.visible(q.x, 3, q.z, 8)) continue;
        const tl = q.t0 * 3; // segundo en que aterriza
        if (el >= tl) card(`meatG${q.v}`, 128, 128, (p) => meat(p, q.v), q.x, 0.02, q.z, 0.3, 0.24, { flat: true, rot: q.r });
        else if (el > tl - 1.2) card(`meat${q.v}`, 128, 128, (p) => meat(p, q.v), q.x + 0.1 * Math.sin(t * 2 + i), 9 * (tl - el) / 1.2, q.z, 0.3, 0.24, { soft: true });
      }
      if (id === 1 || id === 3 || id === 6 || id === 11) {
        // lluvia de trozos alrededor de la cámara (como la nieve del año sin verano)
        const fw = new THREE.Vector3(); c.cam.getWorldDirection(fw);
        const cx = c.cam.position.x + fw.x * 7, cz = c.cam.position.z + fw.z * 7;
        for (let i = 0; i < 90; i++) {
          const y = 10 - (((hh(i, 8) * 10 + t * (3 + 2 * hh(i, 9))) % 10));
          card(`meat${i % 4}`, 128, 128, (p) => meat(p, i % 4), cx + (hh(i, 10) - 0.5) * 14, y, cz + (hh(i, 11) - 0.5) * 10, 0.3, 0.24, { soft: true });
        }
      }
    }
    const soapFire = () => {
      for (let k = 0; k < 3; k++) { const kk = Math.floor(t * 9 + k * 2) % 6; card(`sfl${kk}`, 384, 384, (p) => fxFlame(p, kk, k, false), 2 + (k - 1) * 0.15, 0, -2, 0.45, 0.5, { soft: true }); }
      const u = (t * 0.4) % 1; card(`steamS${Math.floor(u * 6)}`, 256, 256, (p) => fxSmoke(p, u, "240,240,240"), 2, 0.8 + u * 1.4, -2, 0.6 + u, 0.6 + u, { soft: true });
    };
    if ([1, 2, 3, 7, 10, 13].includes(id)) soapFire();
    if (id === 2 || id === 3) {
      const look = id === 3 && f > SHOTS[2].a + 8;
      person({ o: MRS, x: 1.0, z: -1.6, i: 201, key: "mrs", opts: { mode: "stand", expr: look ? "shock" : "neutral", facing: 1, prop: look ? null : ["brush", Math.floor(t * 2) % 2], headTilt: look ? 18 : 0 } });
    }
    if (id === 1 || id === 7 || id === 10 || id === 13) person({ o: MRS, x: 1.0, z: -1.6, i: 201, key: "mrs", opts: { mode: "stand", expr: id === 10 ? "nervous" : "shock", facing: 1, headTilt: id === 10 ? 20 : 0 } });
    if (id === 5) {
      person({ o: MRS, x: 7.2, z: 6.8, i: 201, key: "mrsHold", opts: { mode: "stand", expr: "shock", facing: 0, wave: 0.15 } });
      card("meatBig", 128, 128, (p) => meat(p, 1), 7.56, 1.12, 6.95, 0.24, 0.19);
      card("handTag", 512, 256, (p) => { const g = p.g; g.font = "900 120px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 20; g.strokeStyle = "#241726"; g.strokeText("≈ MANO", 256, 128); g.fillStyle = "#ffffff"; g.fillText("≈ MANO", 256, 128); }, 7.6, 1.42, 6.95, 0.4, 0.2);
    }
    if (id === 6) card("sunC", 256, 256, (p) => fxGlow(p, "255,250,220"), -40, 40, -60, 18, 18, { soft: true });
    const neighbours = (expr: Expr, chew: boolean, sick = false) => {
      const sway = sick ? 0.03 * Math.sin(t * 3) : 0;
      person({ o: N1, x: -3.1 + sway, z: 6.6, i: 801, key: "n1", opts: { mode: "stand", expr, facing: 1, prop: chew ? "sip" : null } });
      person({ o: N2, x: -1.7, z: 6.8, i: 802, key: "n2", opts: { mode: "stand", expr, facing: -1, prop: chew ? "sip" : null } });
      if (chew) for (const [x, i] of [[-2.85, 0], [-1.95, 1]] as const) card(`meatHand${i}`, 128, 128, (p) => meat(p, i), x, 1.15 + 0.02 * Math.sin(t * 8 + i), 6.9, 0.14, 0.12);
    };
    if (id === 8) neighbours(f >= F.taste ? "lick" : "neutral", f >= F.taste);
    if (id === 9) {
      neighbours("lick", true);
      const u = prog(id, f);
      card(u < 0.5 ? "thinkSheep" : "thinkDeer", 512, 512, (p) => fxThink(p, (pp) => { pp.g.scale(0.8, 0.8); (u < 0.5 ? sheep : deer)(pp); }), -2.4, 2.4, 6.6, 1.0, 1.0);
    }
    if (id === 10) { person({ o: N1, x: -1.2, z: 4.6, i: 1001, key: "n1b", opts: { mode: "stand", expr: "nervous", facing: 1, headTilt: 18 } }); person({ o: N2, x: 0.6, z: 4.4, i: 1002, key: "n2b", opts: { mode: "stand", expr: "dazed", facing: -1, headTilt: 14 } }); }
    if (id === 11 || id === 12) {
      for (let j = 0; j < 14; j++) {
        const a = j * 0.45 + t * 0.25, rr = 4 + (j % 4) * 2.5, x = Math.cos(a) * rr, z = -4 + Math.sin(a) * rr * 0.6, y = 12 + (j % 3) * 2 + Math.sin(t + j);
        const kk = Math.floor(t * 6 + j) % 4;
        card(`vul${kk}`, 256, 160, (p) => vulture(p, kk), x, y, z, 2.2, 1.4, { soft: true });
      }
    }
    if (id === 12) {
      neighbours("pained", false, true);
      for (let k = 0; k < 2; k++) { const kk = Math.floor((t * 6 + k * 3) % 6); card(`stinkN${kk}`, 256, 256, (p) => fxStink(p, kk, "#9acf4a"), -3.1 + k * 1.4, 2.1, 6.7, 0.6, 0.6, { soft: true }); }
    }
    if (id === 14) {
      person({ o: SNACKER, x: KITCHEN.x - 0.2, z: -1.6, i: 1401, key: "snacker", opts: { mode: "stand", expr: "lick", facing: -1, prop: "sip" } });
      card("iceGlow", 256, 256, (p) => fxGlow(p, "200,230,255"), KITCHEN.x - 1.0, 1.0, -2.1, 1.6, 1.6, { soft: true });
      for (let k = 0; k < 3; k++) card(`meatHand${k % 2}`, 128, 128, (p) => meat(p, k % 2), KITCHEN.x - 0.3 + k * 0.12, 1.1 + 0.03 * Math.sin(t * 6 + k), -1.4, 0.12, 0.1);
      card("kLamp", 256, 256, (p) => fxGlow(p, "255,200,120"), KITCHEN.x + 1.5, 2.2, -2.8, 2.6, 2.6, { soft: true });
    }
    void NOINK;
  }
}
