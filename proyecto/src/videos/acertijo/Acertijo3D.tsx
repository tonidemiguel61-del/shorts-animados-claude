// Prueba de estilo «acertijo 3D»: 8 monedas, una pesa más, balanza de dos platos y solo dos pesadas.
// Three.js dentro de Remotion: mesa de madera, monedas de oro con número, fondo oscuro con bokeh, bloom y viñeta.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import WORDS from "./palabras.json";
import { useFont } from "../c2d/kit";

export const FPS = 30;
type Word = { w: string; start: number; end: number };
const words = WORDS as Word[];
export const TOTAL = Math.ceil((words[words.length - 1].end + 1.0) * FPS);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const T = (s: number) => s * FPS;

// ---------------- texturas hechas en canvas ----------------
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const woodTex = () => canvasTex(1024, 1024, (c) => {
  c.fillStyle = "#4a2410"; c.fillRect(0, 0, 1024, 1024);
  for (let p = 0; p < 6; p++) { c.fillStyle = p % 2 ? "#52280f" : "#45200c"; c.fillRect(0, p * 171, 1024, 171); c.fillStyle = "#3a1e0c"; c.fillRect(0, p * 171, 1024, 3); }
  for (let i = 0; i < 260; i++) {
    const y = hash(i, 1) * 1024, a = 0.05 + 0.12 * hash(i, 2);
    c.strokeStyle = hash(i, 3) > 0.5 ? `rgba(40,18,6,${a})` : `rgba(150,90,45,${a})`; c.lineWidth = 1 + 3 * hash(i, 4);
    c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, y + 6 * Math.sin(x / 90 + i) + 3 * Math.sin(x / 23 + i * 2)); c.stroke();
  }
});
const coinFace = (n: number) => canvasTex(512, 512, (c) => {
  const g = c.createRadialGradient(220, 200, 20, 256, 256, 256); g.addColorStop(0, "#ffe9a0"); g.addColorStop(0.7, "#e0a830"); g.addColorStop(1, "#a86e10");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  c.strokeStyle = "#9a6410"; c.lineWidth = 18; c.beginPath(); c.arc(256, 256, 220, 0, Math.PI * 2); c.stroke();
  for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; c.fillStyle = "#b07a18"; c.fillRect(256 + 236 * Math.cos(a) - 4, 256 + 236 * Math.sin(a) - 4, 8, 8); }
  c.font = "900 250px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = "#8a5208"; c.fillText(String(n), 262, 272); c.fillStyle = "#ffe8a0"; c.fillText(String(n), 252, 262);
});
const bokehTex = () => canvasTex(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.6, "rgba(255,255,255,0.5)"); g.addColorStop(0.85, "rgba(255,255,255,0.25)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});

// ---------------- coreografía ----------------
const R = 0.23;
const slot = (i: number) => new THREE.Vector3(-0.81 + (i % 4) * 0.54, 0.036, i < 4 ? 0.85 : 1.45);
const DROP = (i: number) => T(0.15) + i * 4; // las monedas caen una a una
const PAN_AT = T(5.0); // a partir de aquí 3 + 3 van a los platos
const panSlot = (i: number, side: number) => new THREE.Vector3(side * 1.25 + (i - 1) * 0.12, 0, (i - 1) * 0.04);
const beamAngle = (f: number) => {
  const t = (f - PAN_AT - 22) / FPS;
  return t < 0 ? 0 : 0.22 * Math.exp(-t * 1.6) * Math.sin(t * 7); // se balancea y se queda en equilibrio (sin desvelar nada)
};

const World: React.FC<{ f: number }> = ({ f }) => {
  const { scene, gl } = useThree();
  const res = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;
    const wood = woodTex(); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(2, 2);
    const gold = new THREE.MeshStandardMaterial({ color: "#e8a838", metalness: 1, roughness: 0.25, envMapIntensity: 0.9 });
    const brass = new THREE.MeshStandardMaterial({ color: "#c89a48", metalness: 1, roughness: 0.32, envMapIntensity: 1.0 });
    const faces = [...Array(8)].map((_, i) => { const t = coinFace(i + 1); t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; return new THREE.MeshStandardMaterial({ map: t, color: "#e8b858", metalness: 0.75, roughness: 0.32, envMapIntensity: 0.6 }); });
    const red = new THREE.MeshStandardMaterial({ color: "#ff3030", emissive: "#ff2020", emissiveIntensity: 2.5, metalness: 0.2, roughness: 0.4 });
    return { env, wood, gold, brass, faces, red, bokeh: bokehTex() };
  }, [gl]);
  scene.environment = res.env;
  scene.background = new THREE.Color("#07161c");

  const coinGeo = useMemo(() => new THREE.CylinderGeometry(R, R, 0.07, 64), []);
  const bokeh = useMemo(() => [...Array(40)].map((_, i) => ({
    p: new THREE.Vector3((hash(i, 1) - 0.5) * 12, -1 + hash(i, 2) * 9, -5 - hash(i, 3) * 6), s: 0.4 + 1.1 * hash(i, 4),
    c: new THREE.Color(hash(i, 5) > 0.35 ? "#ffcf7a" : "#5ad0c8"), o: 0.15 + 0.35 * hash(i, 6),
  })), []);

  const ang = beamAngle(f);
  const beamY = 2.35;
  const panPos = (side: number) => new THREE.Vector3(side * 1.25 * Math.cos(ang), beamY - side * 1.25 * Math.sin(ang) - 1.25, -1.2);

  return (
    <>
      <ambientLight intensity={0.04} />
      <spotLight position={[1.5, 7, 3]} angle={0.42} penumbra={0.8} intensity={90} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[-4, 3, -3]} intensity={25} color="#4ac8d0" />
      {/* mesa */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0.5]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial map={res.wood} roughness={0.45} metalness={0.05} envMapIntensity={0.5} />
      </mesh>
      {/* bokeh del fondo */}
      {bokeh.map((b, i) => (
        <sprite key={i} position={[b.p.x + 0.2 * Math.sin(f / 60 + i), b.p.y + 0.15 * Math.sin(f / 45 + i * 2), b.p.z]} scale={[b.s, b.s, 1]}>
          <spriteMaterial map={res.bokeh} color={b.c} transparent opacity={b.o} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
      {/* balanza de dos platos */}
      <group position={[0, 0, 0]} scale={easeOut((f - T(4.4)) / 15) || 0.0001}>
        <mesh position={[0, 0.06, -1.2]} castShadow receiveShadow material={res.brass}><cylinderGeometry args={[0.55, 0.65, 0.12, 48]} /></mesh>
        <mesh position={[0, 1.2, -1.2]} castShadow material={res.brass}><cylinderGeometry args={[0.06, 0.08, 2.3, 24]} /></mesh>
        <mesh position={[0, beamY, -1.2]} rotation-z={-ang} castShadow material={res.brass}><boxGeometry args={[2.7, 0.08, 0.08]} /></mesh>
        <mesh position={[0, beamY + 0.15, -1.2]} rotation-z={-ang} material={res.brass}><coneGeometry args={[0.05, 0.3, 16]} /></mesh>
        {[-1, 1].map((s) => {
          const p = panPos(s);
          return (
            <group key={s} position={p}>
              {[0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2; return <mesh key={k} position={[0.2 * Math.cos(a), 0.62, 0.2 * Math.sin(a)]} rotation={[0.3 * Math.sin(a), 0, -0.3 * Math.cos(a)]} material={res.brass}><cylinderGeometry args={[0.008, 0.008, 1.3, 6]} /></mesh>; })}
              <mesh castShadow receiveShadow material={res.brass}><cylinderGeometry args={[0.55, 0.42, 0.1, 48]} /></mesh>
            </group>
          );
        })}
      </group>
      {/* monedas */}
      {[...Array(8)].map((_, i) => {
        const fd = (f - DROP(i)) / 12;
        if (fd < 0) return null;
        const base = slot(i);
        let pos = base.clone().setY(base.y + 2.5 * (1 - easeOut(fd)) + 0.15 * Math.abs(Math.sin(clamp01(fd - 1) * Math.PI * 3)) * Math.exp(-clamp01(fd - 1) * 6));
        let rx = 0, rz = 0.4 * (1 - easeOut(fd)) * (hash(i, 9) - 0.5);
        if (i < 6) {
          const side = i < 3 ? -1 : 1, k = i % 3;
          const tp = smooth((f - PAN_AT - k * 4 - (side > 0 ? 6 : 0)) / 16);
          if (tp > 0) {
            const pp = panPos(side).add(panSlot(k, 0)).add(new THREE.Vector3(0, 0.09 + k * 0.075, 0));
            pos = new THREE.Vector3(lerp(base.x, pp.x, tp), lerp(base.y, pp.y, tp) + 1.6 * Math.sin(Math.PI * tp), lerp(base.z, pp.z, tp));
            rx = Math.PI * 2 * tp;
          }
        }
        const hl = i === 4 ? 0 : 0;
        void hl;
        return (
          <mesh key={i} position={pos} rotation={[rx, 0.3 * hash(i, 7), rz]} geometry={coinGeo} castShadow receiveShadow material={[res.gold, res.faces[i], res.gold]} />
        );
      })}
    </>
  );
};

const makeBloom = () => new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.8, luminanceThreshold: 0.85, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.7 });

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new EffectPass(camera, makeBloom(), new VignetteEffect({ darkness: 0.6, offset: 0.25 }), new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));
    return c;
  }, [gl, scene, camera]);
  const sz = useMemo(() => ({ w: 0, h: 0 }), []);
  useFrame(() => {
    const v = gl.getDrawingBufferSize(new THREE.Vector2()), w = v.x / gl.getPixelRatio(), h = v.y / gl.getPixelRatio();
    if (w !== sz.w || h !== sz.h) { composer.setSize(w, h); sz.w = w; sz.h = h; }
    composer.render();
  }, 1);
  // cámara: plano cercano de las monedas → se abre para ver la balanza
  const k = smooth((f - T(4.2)) / T(1.4));
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(0.25 * Math.sin(f / 90), lerp(2.6, 2.7, k), lerp(6.4, 8.2, k));
  cam.lookAt(0, lerp(0.35, 1.05, k), lerp(0.9, -0.6, k));
  return <World f={f} />;
};

// ---------------- subtítulos: palabra actual resaltada ----------------
const SubsHL: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  // grupos de hasta 4 palabras
  const groups: Word[][] = [];
  for (const w of words) { const g = groups[groups.length - 1]; if (!g || g.length >= 4 || /[.,?]$/.test(g[g.length - 1].w)) groups.push([w]); else g.push(w); }
  const g = groups.find((gr) => t >= gr[0].start - 0.05 && t <= gr[gr.length - 1].end + 0.25);
  if (!g) return null;
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 60, textAlign: "center", fontFamily: "SubsInter, sans-serif", fontWeight: 800, fontSize: 64, lineHeight: 1.35 }}>
      {g.map((w, i) => {
        const on = t >= w.start && t <= w.end + 0.08;
        return <span key={i} style={{ display: "inline-block", margin: "0 8px", padding: "0 10px", borderRadius: 14, color: on ? "#fff" : "rgba(220,225,230,0.6)", background: on ? "rgba(255,190,60,0.22)" : "transparent", boxShadow: on ? "inset 0 0 0 4px #ffc23c" : "none", textShadow: "0 4px 14px rgba(0,0,0,0.7)" }}>{w.w}</span>;
      })}
    </div>
  );
};

const Overlay: React.FC<{ f: number }> = ({ f }) => {
  const q = (f - T(3.1)) / 10; // «UNA PESA MÁS»
  const two = (f - T(6.2)) / 10; // «2 PESADAS»
  const cm = (f - T(8.4)) / 12; // burbuja de comentario
  const pill = (txt: string, t: number, top: number, col: string) => t > 0 && (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * easeOut(t)})`, opacity: clamp01(t * 2) }}>
      <div style={{ fontFamily: "SubsInter, sans-serif", fontWeight: 900, fontSize: 56, color: "#fff", background: col, padding: "14px 34px", borderRadius: 22, boxShadow: "0 10px 40px rgba(0,0,0,0.5)", letterSpacing: 1 }}>{txt}</div>
    </div>
  );
  return (
    <>
      {f < T(5.0) && pill("1 PESA MÁS", q, 380, "rgba(200,40,40,0.9)")}
      {f < T(8.4) && pill("SOLO 2 PESADAS", two, 380, "rgba(20,60,70,0.92)")}
      {cm > 0 && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 1240, display: "flex", alignItems: "center", gap: 22, background: "rgba(255,255,255,0.96)", borderRadius: 60, padding: "22px 30px", transform: `translateY(${60 * (1 - easeOut(cm))}px)`, opacity: clamp01(cm * 2), boxShadow: "0 18px 50px rgba(0,0,0,0.55)" }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: "radial-gradient(circle at 35% 35%, #ffe9a0, #d09020)", flexShrink: 0 }} />
          <div style={{ fontFamily: "SubsInter, sans-serif", fontWeight: 700, fontSize: 44, color: "#222", flex: 1 }}>
            {"¿Cómo lo harías?".slice(0, Math.max(0, Math.floor((f - T(8.6)) / 1.6)))}<span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: "#3a7bd5" }}>|</span>
          </div>
          <div style={{ fontFamily: "SubsInter, sans-serif", fontWeight: 800, fontSize: 38, color: "#3a7bd5" }}>Publicar</div>
        </div>
      )}
    </>
  );
};


export const Acertijo3D: React.FC = () => {
  const f = useCurrentFrame();
  useFont();
  const mute = (getInputProps() as { mute?: boolean }).mute;
  return (
    <AbsoluteFill style={{ background: "#07161c" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 38, near: 0.1, far: 100 }}>
        <Inner />
      </ThreeCanvas>
      <Overlay f={f} />
      <SubsHL f={f} />
      {!mute && <Audio src={staticFile("acertijo/mezcla.wav")} />}
    </AbsoluteFill>
  );
};
