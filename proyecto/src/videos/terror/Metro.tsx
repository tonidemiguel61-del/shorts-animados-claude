// «El último metro» — vídeo 92. Historia de miedo en 2.ª persona en 3D low-poly de noche: vagón vacío con fluorescentes,
// túnel, panel LED, andén antiguo con reloj parado y alguien de espaldas. Subtítulos karaoke arriba y cierre opción A / B.
// Voz: ElevenLabs del autor, sin tocar.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import WORDS from "./metro.json";
import { Word, FPS, cueOf, Karaoke, useFigtree, GF, clamp01, smooth, lerp, back, prog, hash } from "../glow/kit";
import { ABChoice } from "../glow/ab";

const WS = WORDS as Word[];
export const METRO_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.9 + 2.5) * FPS); // +2,5 s para leer A/B
const c = cueOf(WS);

// ---------------------------------------------------------------- momentos
const T = {
  open: c("Cuando"), win: c("Por"), map: c("Miras"), brake: c("frena") - 8, panel: c("El panel"), on: c("enciende"),
  doors: c("Las puertas"), abren: c("abren"), bancos: c("Bancos"), reloj: c("un reloj"), fondo: c("Al fondo"), mega: c("Por megafonía"),
  viajeros: c("Viajeros"), pitido: c("Empieza"), tienes: c("¡Tienes"), tres: c("tres", 2), optA: c("Opción"), optB: c("Opción", 2), leo: c("leo"),
};
const V0 = 15; // m/s del tren
const tA = T.brake / FPS, tB = T.panel / FPS;
const travel = (t: number) => {
  if (t < tA) return V0 * t;
  const u = Math.min(t, tB) - tA, a = V0 / (tB - tA);
  return V0 * tA + V0 * u - 0.5 * a * u * u;
};
const speed = (t: number) => (t < tA ? V0 : Math.max(0, V0 * (1 - (t - tA) / (tB - tA))));

// ---------------------------------------------------------------- utilidades de geometría
const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0.05, ...extra });
const emi = (color: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
const boxM = (g: THREE.Object3D, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  g.add(mesh);
  return mesh;
};
const cyl = (g: THREE.Object3D, m: THREE.Material, r: number, a: THREE.Vector3, b: THREE.Vector3, seg = 8) => {
  const d = b.clone().sub(a), L = d.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m);
  mesh.position.copy(a.clone().add(b).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.add(mesh);
  return mesh;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
/** plano con textura que mira hacia `dir` (+x o -x) */
const plate = (g: THREE.Object3D, tex: THREE.Texture, w: number, h: number, pos: THREE.Vector3, rotY: number, lit = true, k = 1) => {
  const m = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(k) });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.copy(pos); mesh.rotation.y = rotY;
  g.add(mesh);
  return mesh;
};

// ---------------------------------------------------------------- personas low-poly
const person = (coat: string, skin: string, hair: string) => {
  const g = new THREE.Group();
  const mc = std(coat), ms = std(skin), mh = std(hair), mp = std("#23252c");
  boxM(g, mc, -0.21, 0.21, 0.0, 0.58, -0.13, 0.13); // torso (origen: asiento)
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), ms); head.position.set(0, 0.74, 0); g.add(head);
  const hairM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.138, 1), mh); hairM.position.set(0, 0.77, -0.02); hairM.scale.set(1, 0.85, 1); g.add(hairM);
  boxM(g, mp, -0.19, -0.02, -0.06, 0.08, 0.0, 0.46); boxM(g, mp, 0.02, 0.19, -0.06, 0.08, 0.0, 0.46); // muslos
  boxM(g, mp, -0.18, -0.03, -0.48, -0.06, 0.36, 0.48); boxM(g, mp, 0.03, 0.18, -0.48, -0.06, 0.36, 0.48); // piernas
  boxM(g, mc, -0.3, -0.2, 0.08, 0.55, -0.06, 0.08); boxM(g, mc, 0.2, 0.3, 0.08, 0.55, -0.06, 0.08); // brazos
  return { g, head, hairM };
};

// ---------------------------------------------------------------- texturas
const mapTex = () => canvasTex(1024, 300, (g) => {
  g.fillStyle = "#efe9da"; g.fillRect(0, 0, 1024, 300);
  g.fillStyle = "#1c2a4a"; g.fillRect(0, 0, 1024, 56);
  g.fillStyle = "#fff"; g.font = "bold 34px sans-serif"; g.fillText("LÍNEA 9", 28, 40);
  g.fillStyle = "#f2b200"; g.fillRect(70, 160, 780, 16);
  const names = ["Plaza Mayor", "Las Cuevas", "San Telmo", "Fundición", "Prado Viejo", "Cocheras"];
  names.forEach((n, i) => {
    const x = 90 + i * 150;
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x, 168, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#1c2a4a"; g.lineWidth = 6; g.stroke();
    g.save(); g.translate(x - 6, 128); g.rotate(-0.5); g.fillStyle = "#1c2a4a"; g.font = "bold 22px sans-serif"; g.fillText(n, 0, 0); g.restore();
  });
  g.fillStyle = "#1c2a4a"; g.font = "bold 20px sans-serif"; g.fillText("FIN DE LÍNEA", 770, 220);
  g.strokeStyle = "#c0392b"; g.setLineDash([10, 10]); g.lineWidth = 6; g.beginPath(); g.moveTo(860, 168); g.lineTo(960, 168); g.stroke();
  g.fillStyle = "rgba(60,40,20,0.08)"; for (let i = 0; i < 300; i++) g.fillRect(hash(i, 1) * 1024, hash(i, 2) * 300, 3, 3);
});
const ledTex = () => canvasTex(512, 128, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#ff8a1a"; g.font = "bold 40px monospace"; g.fillText("PRÓXIMA ESTACIÓN:", 22, 56);
});
const tileTex = () => {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = "#3a3528"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) {
      const v = 190 + hash(x + y * 8, 3) * 30;
      g.fillStyle = `rgb(${v},${v - 8},${v - 30})`; g.fillRect(x * 64 + 3, y * 32 + 3, 58, 26);
    }
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(40,30,10,0.0)"); gr.addColorStop(1, "rgba(40,30,10,0.45)");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 1.2);
  return t;
};
const posterTex = (i: number) => canvasTex(256, 360, (g) => {
  const bg = ["#c9a56a", "#9a5a48", "#6a7f8a"][i];
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  g.fillStyle = "rgba(255,240,210,0.8)"; g.font = "bold 40px serif"; g.textAlign = "center";
  g.fillText(["CINE", "1974", "BAILE"][i], 128, 70);
  g.fillStyle = "rgba(40,20,10,0.55)";
  if (i === 0) { g.beginPath(); g.arc(128, 190, 70, 0, Math.PI * 2); g.fill(); }
  if (i === 1) { g.fillRect(60, 120, 136, 150); }
  if (i === 2) { g.beginPath(); g.moveTo(128, 110); g.lineTo(200, 280); g.lineTo(56, 280); g.fill(); }
  g.font = "bold 22px serif"; g.fillStyle = "rgba(255,240,210,0.7)"; g.fillText(["ESTRENO", "LOTERÍA", "SÁBADO"][i], 128, 320);
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(30,20,10,${0.05 + hash(k, i) * 0.12})`; g.fillRect(hash(k, i + 5) * 256, hash(k, i + 9) * 360, 4, 4); }
  g.fillStyle = "rgba(30,20,10,0.35)"; g.fillRect(0, 300 + i * 10, 256, 80);
});
const clockTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = "#f3ecd8"; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 18; g.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; const r0 = i % 5 ? 220 : 196; g.lineWidth = i % 5 ? 4 : 10; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); g.stroke(); }
  const hand = (a: number, L: number, w: number) => { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(a) * L, 256 - Math.cos(a) * L); g.stroke(); };
  hand((3.25 / 12) * Math.PI * 2, 120, 18); hand((15 / 60) * Math.PI * 2, 190, 10);
  g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(256, 256, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(80,60,20,0.18)"; g.beginPath(); g.arc(256, 256, 240, 0, Math.PI * 2); g.fill();
});
const signTex = () => canvasTex(512, 128, (g) => {
  g.fillStyle = "#eef0f2"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#20304a"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 114);
  g.fillStyle = "rgba(40,30,20,0.25)"; for (let k = 0; k < 120; k++) g.fillRect(hash(k, 3) * 512, hash(k, 4) * 128, 5, 3);
});

// ---------------------------------------------------------------- mundo
const DOOR_Z = 4, DOOR2_Z = -6;
class World {
  root = new THREE.Group();
  tubes: THREE.MeshBasicMaterial[] = [];
  carLights: THREE.PointLight[] = [];
  tunnelLights: THREE.Mesh[] = [];
  leaves: { m: THREE.Mesh; z0: number; dir: number }[] = [];
  station = new THREE.Group();
  tunnelR = new THREE.Group();
  ledText!: THREE.Mesh; cursor!: THREE.Mesh; red!: THREE.Mesh; mapDot!: THREE.Mesh; redLight!: THREE.PointLight;
  me!: ReturnType<typeof person>;
  stLights: THREE.PointLight[] = [];
  globes: THREE.MeshBasicMaterial[] = [];
  constructor() {
    const R = this.root;
    R.add(new THREE.AmbientLight("#6070a0", 0.35));
    // --------- vagón (eje z, de -12 a 12; suelo y = 0)
    const car = new THREE.Group(); R.add(car);
    const wallLo = std("#aeb4bf"), wallHi = std("#c8ccd4"), floorM = std("#3d424c"), ceilM = std("#d6d9de"), seatM = std("#2a4a9a"), poleM = std("#e8c21a", { metalness: 0.5, roughness: 0.4 }), doorM = std("#9aa3b0"), frameM = std("#5a616c");
    boxM(car, floorM, -1.5, 1.5, -0.1, 0, -12, 12);
    boxM(car, ceilM, -1.5, 1.5, 2.3, 2.4, -12, 12);
    boxM(car, wallHi, -1.5, 1.5, 0, 2.3, -12.1, -12); boxM(car, wallHi, -1.5, 1.5, 0, 2.3, 12, 12.1);
    const doorsOf = (s: number) => (s > 0 ? [DOOR_Z, DOOR2_Z] : [DOOR_Z, DOOR2_Z]);
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? 1.45 : -1.5, x1 = s > 0 ? 1.5 : -1.45;
      const doors = doorsOf(s);
      // tramos de pared entre puertas, con ventanas
      let zc = -12;
      const cuts = [...doors.map((d) => [d - 0.75, d + 0.75]), [12, 12]].sort((a, b) => a[0] - b[0]);
      for (const [d0, d1] of cuts) {
        const a = zc, b = d0;
        if (b - a > 0.1) {
          boxM(car, wallLo, x0, x1, 0, 0.95, a, b);
          boxM(car, wallHi, x0, x1, 1.85, 2.3, a, b);
          const n = Math.max(1, Math.round((b - a) / 2));
          for (let i = 0; i <= n; i++) { const z = lerp(a, b, i / n); boxM(car, wallHi, x0, x1, 0.95, 1.85, z - 0.14, z + 0.14); }
          // banco
          boxM(car, seatM, s > 0 ? 0.98 : -1.45, s > 0 ? 1.45 : -0.98, 0.42, 0.52, a + 0.3, b - 0.3);
          boxM(car, seatM, s > 0 ? 1.32 : -1.45, s > 0 ? 1.45 : -1.32, 0.52, 1.0, a + 0.3, b - 0.3);
          boxM(car, frameM, s > 0 ? 1.0 : -1.43, s > 0 ? 1.43 : -1.0, 0, 0.42, a + 0.4, b - 0.4);
        }
        // marco de la puerta
        if (d0 < 12) {
          boxM(car, frameM, x0 - 0.02 * s, x1 + 0.02 * s, 2.0, 2.3, d0, d1);
          boxM(car, frameM, x0, x1, 0, 2.0, d0 - 0.05, d0 + 0.05); boxM(car, frameM, x0, x1, 0, 2.0, d1 - 0.05, d1 + 0.05);
          for (const dir of [-1, 1]) {
            const zz = (d0 + d1) / 2 + dir * 0.36;
            const leaf = boxM(car, doorM, s > 0 ? 1.4 : -1.48, s > 0 ? 1.48 : -1.4, 0, 2.0, zz - 0.36, zz + 0.36);
            boxM(leaf, std("#1a1d24"), -0.05, 0.05, 0.25, 0.75, -0.2, 0.2).position.set(0, 0.45, 0); // ventanilla oscura
            if (s > 0) this.leaves.push({ m: leaf, z0: zz, dir });
          }
          // barras junto a la puerta
          cyl(car, poleM, 0.025, V(s * 0.95, 0, d0 - 0.15), V(s * 0.95, 2.3, d0 - 0.15));
          cyl(car, poleM, 0.025, V(s * 0.95, 0, d1 + 0.15), V(s * 0.95, 2.3, d1 + 0.15));
        }
        zc = d1;
      }
      // barra horizontal
      cyl(car, poleM, 0.02, V(s * 0.85, 2.05, -11.8), V(s * 0.85, 2.05, 11.8));
    }
    // fluorescentes
    for (const x of [-0.55, 0.55]) for (let z = -11; z <= 11; z += 2.2) {
      const m = emi("#e8f0ff", 1.7); this.tubes.push(m);
      boxM(car, m, x - 0.05, x + 0.05, 2.25, 2.3, z - 0.95, z + 0.95);
    }
    for (const z of [-8, -2.5, 3, 8.5]) { const l = new THREE.PointLight("#dfe8ff", 6, 9, 1.6); l.position.set(0, 2.05, z); car.add(l); this.carLights.push(l); }
    // mapa de línea (pared izquierda, z = -2)
    plate(car, mapTex(), 1.6, 0.47, V(-1.32, 1.68, -2), Math.PI / 2);
    this.mapDot = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), emi("#ff2a2a", 3)); this.mapDot.position.set(-1.315, 1.652, -2 - (930 - 512) / 1024 * 1.6); this.mapDot.rotation.y = Math.PI / 2; car.add(this.mapDot);
    // panel LED sobre la puerta derecha
    boxM(car, std("#14161a"), 1.3, 1.44, 2.02, 2.2, DOOR_Z - 0.55, DOOR_Z + 0.55);
    this.ledText = plate(car, ledTex(), 1.0, 0.25, V(1.295, 2.11, DOOR_Z), -Math.PI / 2, false, 2.0);
    this.cursor = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.03), emi("#ff8a1a", 3)); this.cursor.position.set(1.294, 2.055, DOOR_Z + 0.38); this.cursor.rotation.y = -Math.PI / 2; car.add(this.cursor);
    // piloto rojo de cierre
    this.red = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), emi("#ff2020", 4)); this.red.position.set(1.36, 2.25, DOOR_Z); car.add(this.red);
    this.redLight = new THREE.PointLight("#ff2a2a", 0, 4, 1.8); this.redLight.position.set(1.2, 2.1, DOOR_Z); car.add(this.redLight);
    // tú, dormido en el banco izquierdo
    this.me = person("#3a5a3a", "#e2b08a", "#2a1a12");
    this.me.g.position.set(-1.12, 0.52, 1.0); this.me.g.rotation.y = Math.PI / 2; car.add(this.me.g);
    // --------- túnel
    const tun = std("#2a2e36");
    boxM(R, tun, -3.2, -2.8, -1, 4, -80, 80);
    boxM(this.tunnelR, tun, 2.8, 3.2, -1, 4, -80, 80); R.add(this.tunnelR);
    boxM(R, std("#0d0e11"), -3.2, 3.2, 3.9, 4.2, -80, 80); boxM(R, std("#101114"), -3.2, 3.2, -1.2, -0.9, -80, 80);
    for (let i = 0; i < 32; i++) for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.5), emi(i % 4 === 0 ? "#ffb060" : "#cfe0ff", 3));
      m.position.set(s * 2.75, 1.5 + (i % 3) * 0.35, 0); m.userData = { base: i * 5 + (s > 0 ? 2.5 : 0) };
      (s > 0 ? this.tunnelR : R).add(m); this.tunnelLights.push(m);
      for (const off of [0, 1.7, 3.4]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4, 0.22), std("#4a505c")); rib.position.set(s * 2.72, 1.5, 0); rib.userData = { base: i * 5 + off + (s > 0 ? 0.8 : 0), rib: true };
        (s > 0 ? this.tunnelR : R).add(rib); this.tunnelLights.push(rib);
      }
    }
    for (const sd of [-1, 1]) {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 160), std("#3a3f48"));
      cab.position.set(sd * 2.74, 2.3, 0); (sd > 0 ? this.tunnelR : R).add(cab);
      const cab2 = cab.clone(); cab2.position.y = 2.1; (sd > 0 ? this.tunnelR : R).add(cab2);
      const tl = new THREE.PointLight("#9fb8ff", 7, 6, 1.6); tl.position.set(sd * 2.2, 1.6, -1.5); (sd > 0 ? this.tunnelR : R).add(tl);
    }
    // --------- andén (derecha, x de 1.55 a 7)
    const S = this.station; R.add(S);
    boxM(S, std("#4a4640"), 1.55, 7.2, -0.3, 0, -26, 20);
    boxM(S, std("#d8c060"), 1.55, 1.8, -0.01, 0.005, -26, 20); // franja amarilla
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(46, 4.4), new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.8 }));
    wall.position.set(7.0, 2.2, -3); wall.rotation.y = -Math.PI / 2; S.add(wall);
    const vault = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 46, 10, 1, true, 0, Math.PI), std("#2a2620", { side: THREE.DoubleSide }));
    vault.rotation.x = Math.PI / 2; vault.rotation.y = Math.PI / 2; vault.position.set(4.3, 4.2, -3); S.add(vault);
    // bancos de madera contra la pared
    const wood = std("#7a4a24");
    for (const z of [-12, -4, 6, 13]) { boxM(S, wood, 6.35, 6.85, 0.42, 0.5, z - 1, z + 1); boxM(S, wood, 6.8, 6.9, 0.5, 0.95, z - 1, z + 1); boxM(S, std("#2a2420"), 6.4, 6.8, 0, 0.42, z - 0.9, z - 0.8); boxM(S, std("#2a2420"), 6.4, 6.8, 0, 0.42, z + 0.8, z + 0.9); }
    // carteles
    [[-1.5, 0], [8.5, 1], [-8, 2], [2.5, 2], [-16, 0]].forEach(([z, i]) => plate(S, posterTex(i), 0.9, 1.26, V(6.98, 1.9, z), -Math.PI / 2));
    // cartel de la estación... en blanco
    plate(S, signTex(), 2.6, 0.65, V(6.97, 3.15, -6.5), -Math.PI / 2);
    plate(S, signTex(), 2.6, 0.65, V(6.97, 3.15, 10.5), -Math.PI / 2);
    // reloj parado a las 3:15
    const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 28), std("#2a2a2a")); clk.rotation.z = Math.PI / 2; clk.position.set(6.92, 3.0, 4); S.add(clk);
    plate(S, clockTex(), 0.8, 0.8, V(6.87, 3.0, 4), -Math.PI / 2, true);
    // altavoz
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 10, 1, true), std("#8a8f96", { side: THREE.DoubleSide, metalness: 0.4 }));
    horn.position.set(6.55, 3.7, 0.8); horn.rotation.z = Math.PI / 2 + 0.35; S.add(horn);
    boxM(S, std("#3a3a3a"), 6.75, 7.0, 3.62, 3.78, 0.72, 0.88);
    // lámparas
    for (const z of [-20, -12, -4, 4, 12]) {
      const gm = emi("#ffd89a", 2.4); this.globes.push(gm);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), gm); gl.position.set(4.6, 3.9, z); S.add(gl);
      cyl(S, std("#222"), 0.015, V(4.6, 4.05, z), V(4.6, 4.6, z));
    }
    for (const z of [-17, -6, 4, 13]) { const l = new THREE.PointLight("#ffcf8a", 7, 12, 1.5); l.position.set(4.6, 3.6, z); S.add(l); this.stLights.push(l); }
    // alguien sentado de espaldas, al fondo (banco perpendicular mirando hacia -z)
    boxM(S, wood, 4.2, 5.8, 0.42, 0.5, -21.4, -20.9); boxM(S, std("#2a2420"), 4.3, 5.7, 0, 0.42, -21.3, -21.0);
    { const l = new THREE.PointLight("#ffcf8a", 10, 8, 1.4); l.position.set(5.0, 3.0, -18.6); S.add(l); }
    const who = person("#3a3d48", "#b8a898", "#141414"); who.g.position.set(5.0, 0.5, -21.15); who.g.rotation.y = Math.PI; S.add(who.g);
  }

  update(f: number) {
    const t = f / FPS;
    // fluorescentes que parpadean
    const flick = (i: number) => {
      const n = Math.sin(f * 0.9 + i * 3.1) + Math.sin(f * 2.3 + i * 1.7);
      const bad = i % 7 === 3 ? (n > 1.2 ? 0.15 : 1) : 1;
      const pulse = (f > T.on - 4 && f < T.on + 4) ? 0.3 : 1;
      return bad * pulse;
    };
    this.tubes.forEach((m, i) => m.color.setRGB(1.6, 1.7, 1.85).multiplyScalar(flick(i)));
    this.carLights.forEach((l, i) => { l.intensity = 6 * (0.75 + 0.25 * flick(i * 3 + 3)); });
    // luces del túnel que pasan
    const s = travel(t);
    this.tunnelLights.forEach((m) => { const L = 160; m.position.z = ((((m.userData.base as number) * 1.0 + s) % L) + L) % L - 80; if (!m.userData.rib) m.scale.z = 1 + speed(t) * 0.25; });
    // estación: aparece cuando el tren ya se ha parado
    const st = f >= T.panel;
    this.station.visible = st; this.tunnelR.visible = !st;
    this.stLights.forEach((l, i) => { l.intensity = 7 * (i === 0 ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.37)) : 1); });
    this.globes.forEach((g, i) => g.color.setRGB(2.4, 2.1, 1.5).multiplyScalar(i === 0 ? 0.5 + 0.5 * Math.abs(Math.sin(f * 0.37)) : 1));
    // puertas: se abren con «abren»; con el pitido empiezan a cerrarse un poco y se quedan así
    const open = smooth(prog(f, T.abren - 4, 26)) * (1 - 0.22 * smooth(prog(f, T.tienes, 30)));
    this.leaves.forEach(({ m, z0, dir }) => {
      const isMain = Math.abs(z0 - DOOR_Z) < 1;
      m.position.z = z0 + dir * (isMain ? open * 0.68 : 0);
    });
    // panel LED
    const on = f >= T.on;
    this.ledText.visible = on && !(f < T.on + 6 && f % 3 === 0);
    this.cursor.visible = on && Math.floor(f / 10) % 2 === 0;
    // punto rojo del mapa: más allá del final, parpadea
    this.mapDot.visible = Math.floor(f / 8) % 2 === 0;
    // piloto rojo
    const alarm = f >= T.pitido && Math.floor((f - T.pitido) / 6) % 2 === 0;
    this.red.visible = alarm; this.redLight.intensity = alarm ? 5 : 0;
    // tú: cabeceando mientras duermes
    this.me.head.position.set(0.05 * Math.sin(f / 40), 0.7, 0.06); this.me.head.rotation.x = 0.4;
    this.me.g.visible = f < T.open;
  }
}

// ---------------------------------------------------------------- cámara por tomas
type Cam = { p: [number, number, number]; l: [number, number, number]; fov: number };
type Shot = { a: number; b: Cam; e: Cam; shake?: number };
const k = (p: [number, number, number], l: [number, number, number], fov = 45): Cam => ({ p, l, fov });
const SHOTS: Shot[] = [
  { a: 0, b: k([1.0, 1.65, -2.4], [-1.0, 0.9, 1.0], 56), e: k([0.8, 1.55, -1.7], [-1.05, 0.9, 1.0], 50), shake: 0.6 },
  { a: T.open, b: k([-0.95, 1.2, 1.0], [0.25, 1.15, -10], 50), e: k([-0.9, 1.22, 0.6], [0.15, 1.15, -10], 50), shake: 1 },
  { a: T.win, b: k([0.1, 1.4, -0.3], [1.45, 1.38, -1.7], 58), e: k([0.35, 1.4, -0.5], [1.45, 1.38, -1.8], 52), shake: 1 },
  { a: T.map, b: k([-0.4, 1.68, -1.55], [-1.33, 1.68, -1.55], 50), e: k([-0.45, 1.67, -2.5], [-1.33, 1.66, -2.6], 46), shake: 0.5 },
  { a: T.brake, b: k([0.1, 1.6, 11], [0, 1.2, -10], 48), e: k([0.1, 1.55, 10.6], [0, 1.2, -10], 46), shake: 2.5 },
  { a: T.panel, b: k([-0.4, 1.55, 5.6], [1.3, 2.05, 4.0], 46), e: k([-0.1, 1.7, 5.1], [1.3, 2.1, 4.0], 40) },
  { a: T.doors, b: k([-0.9, 1.4, 6.6], [1.6, 1.25, 4.0], 52), e: k([-0.5, 1.4, 5.9], [2.2, 1.25, 3.6], 50) },
  { a: T.bancos, b: k([2.3, 1.5, 9], [6.6, 1.1, 2.0], 48), e: k([2.4, 1.5, 6.5], [6.6, 1.2, -1.0], 48) },
  { a: T.reloj, b: k([4.6, 2.6, 4.3], [6.9, 3.0, 4.0], 44), e: k([5.6, 2.85, 4.1], [6.9, 3.0, 4.0], 40) },
  { a: T.fondo, b: k([2.2, 1.45, 3.5], [5.0, 0.9, -21], 26), e: k([2.5, 1.4, -3.0], [5.0, 1.0, -21], 18) },
  { a: T.mega, b: k([4.2, 2.9, 3.2], [6.6, 3.7, 0.8], 44), e: k([4.9, 3.1, 2.4], [6.6, 3.7, 0.8], 40) },
  { a: T.viajeros, b: k([0.3, 1.45, 4.0], [6.5, 1.2, -6], 46), e: k([0.6, 1.45, 3.9], [6.5, 1.1, -8], 44) },
  { a: T.pitido, b: k([0.2, 1.75, 5.4], [1.4, 2.1, 4.0], 44), e: k([0.1, 1.6, 5.6], [1.5, 1.6, 4.0], 48) },
  { a: T.tienes, b: k([-0.4, 1.35, 4.0], [3.0, 1.2, 3.8], 56), e: k([0.6, 1.35, 4.0], [3.0, 1.15, 3.6], 50), shake: 1.5 },
  { a: T.optA, b: k([-0.8, 1.4, 4.0], [3.0, 1.2, 2.0], 52), e: k([-0.7, 1.4, 4.0], [3.0, 1.2, 1.5], 50) },
];
const shotAt = (f: number) => { let i = 0; SHOTS.forEach((s, k2) => { if (s.a <= f) i = k2; }); return i; };
const camAt = (f: number) => {
  const i = shotAt(f), s = SHOTS[i], end = SHOTS[i + 1]?.a ?? METRO_TOTAL;
  const u = smooth((f - s.a) / Math.max(1, end - s.a));
  const P = s.b.p.map((v, j) => lerp(v, s.e.p[j], u)) as [number, number, number];
  const L = s.b.l.map((v, j) => lerp(v, s.e.l[j], u)) as [number, number, number];
  const sh = (s.shake ?? 0) * (speed(f / FPS) / V0 * 0.8 + 0.2) * 0.006;
  P[0] += Math.sin(f * 1.7) * sh + Math.sin(f * 0.43) * sh * 2; P[1] += Math.sin(f * 2.3 + 1) * sh;
  return { P, L, fov: lerp(s.b.fov, s.e.fov, u), roll: Math.sin(f * 0.21) * sh * 2 };
};

// ---------------------------------------------------------------- render three
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(), []);
  useMemo(() => { scene.background = new THREE.Color("#030406"); scene.fog = new THREE.Fog("#05060a", 10, 60); scene.add(world.root); }, [scene, world]);
  const composer = useMemo(() => {
    const cmp = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    cmp.addPass(new RenderPass(scene, camera));
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.9, luminanceThreshold: 0.9, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.7 });
    const noise = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false }); noise.blendMode.opacity.value = 0.12;
    cmp.addPass(new EffectPass(camera, bloom, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), new VignetteEffect({ darkness: 0.62, offset: 0.28 }), noise));
    return cmp;
  }, [gl, scene, camera]);
  const sz = useMemo(() => ({ w: 0, h: 0 }), []);
  useFrame(() => {
    const v = gl.getDrawingBufferSize(new THREE.Vector2()), w = v.x / gl.getPixelRatio(), h = v.y / gl.getPixelRatio();
    if (w !== sz.w || h !== sz.h) { composer.setSize(w, h); sz.w = w; sz.h = h; }
    composer.render();
  }, 1);
  world.update(f);
  const cam = camera as THREE.PerspectiveCamera, C = camAt(f);
  cam.position.set(...C.P); cam.up.set(Math.sin(C.roll), 1, 0).normalize(); cam.lookAt(...C.L); cam.fov = C.fov; cam.updateProjectionMatrix();
  return null;
};

/** fundido a negro corto en cada corte */
const Cuts: React.FC<{ f: number }> = ({ f }) => {
  let a = 0;
  for (const s of SHOTS) if (s.a > 0) a = Math.max(a, 1 - Math.abs(f - s.a) / 4);
  return a > 0 ? <AbsoluteFill style={{ background: "#000", opacity: clamp01(a) * 0.9 }} /> : null;
};

const Countdown: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.tres || f >= T.optA) return null;
  const k2 = prog(f, T.tres, 8);
  return (
    <div style={{ position: "absolute", left: 540, top: 1050, transform: `translate(-50%,-50%) scale(${back(k2)})`, fontFamily: GF, fontWeight: 800, fontSize: 420, color: "#ff3a3a",
      textShadow: "0 0 60px rgba(255,40,40,0.9), 0 0 160px rgba(255,0,0,0.6)" }}>3</div>
  );
};

export const Metro: React.FC = () => {
  useFigtree();
  const f = useCurrentFrame();
  const p = getInputProps() as { mute?: boolean; nosubs?: boolean };
  const dim = smooth(prog(f, T.optA - 2, 12));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.05, far: 200 }}>
        <Inner />
      </ThreeCanvas>
      <Cuts f={f} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.5)", opacity: dim }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%)" }} />
      <Countdown f={f} />
      {!p.nosubs && <Karaoke f={f} words={WS} sel={[["metro"], ["nada"], ["espaldas"]]} />}
      <ABChoice f={f} tA={T.optA + 4} tB={T.optB + 4} tCall={T.leo} a="Me bajo" b="Me quedo en el tren" colorA="#ffb03a" colorB="#ff4a5a" />
      {!p.mute && <Audio src={staticFile("glow/metro.wav")} />}
    </AbsoluteFill>
  );
};
