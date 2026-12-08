// «La guerra del emú»: personajes planos en un mundo 3D de colores, con la cadena de post de la plantilla
// (tinta -> desenfoque -> bloom -> tono NEUTRAL -> color, MSAA 4). Los cambios de lugar se funden apilando un
// segundo lienzo. Encima: cifras discretas arriba y subtítulos palabra a palabra sincronizados con palabras.json.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "../melaza/ink";
import { LensBlur } from "../melaza/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../melaza/grade";
import { layersAt, dofAt, MARKS, SHOTS, smooth, FPS } from "./story";
import WORDS from "./palabras.json";

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  gl.localClippingEnabled = true;
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // el <EffectComposer> de R3F salía en blanco bajo Remotion: el composer de postprocessing se maneja a mano
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.lens.pre));
    c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  // el tamaño se fija antes de cada render: el primer cuadro de una pestaña nueva salía en mosaico
  const sz = useMemo(() => ({ w: 0, h: 0 }), []);
  useFrame(() => {
    const v = gl.getDrawingBufferSize(new THREE.Vector2()), w = v.x / gl.getPixelRatio(), h = v.y / gl.getPixelRatio();
    if (w !== sz.w || h !== sz.h) { composer.setSize(w, h); sz.w = w; sz.h = h; }
    composer.render();
  }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(id, f, cam, scene);
  noInkFallback(world.root);
  const d = dofAt(id, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light === "golden" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const dprOverride = () => (getInputProps() as { dpr?: number }).dpr;
const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---- fuente de los subtítulos (Inter Black, licencia OFL) ----
const FONT = "SubsInter";
const useFont = () => {
  const [h] = React.useState(() => delayRender("font"));
  useEffect(() => {
    const ff = new FontFace(FONT, `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" });
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

/** cifras discretas arriba del cuadro (no tapan a nadie) */
const Marks: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      {MARKS.filter((m) => f >= m.a && f <= m.b).map((m) => {
        const pop = smooth((f - m.a) / 6), out = 1 - smooth((f - (m.b - 6)) / 6);
        return (
          <g key={m.label} opacity={out * pop} transform={`translate(540,300) scale(${0.85 + 0.15 * pop})`}>
            <text textAnchor="middle" y={0} fontFamily={FONT} fontWeight={900} fontSize={110} fill="#ffd23f" stroke="#1a1010" strokeWidth={12} paintOrder="stroke">{m.label}</text>
            {m.sub && <text textAnchor="middle" y={66} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#fff" stroke="#1a1010" strokeWidth={9} paintOrder="stroke">{m.sub}</text>}
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

type Word = { w: string; start: number; end: number };
/** subtítulos palabra a palabra: grande, blanco con borde negro, centrado algo por debajo de la mitad */
const Subs: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, ws = WORDS as Word[];
  let i = -1;
  for (let k = 0; k < ws.length; k++) if (ws[k].start <= t + 0.02) i = k;
  if (i < 0) return null;
  const w = ws[i], next = ws[i + 1];
  // se queda hasta la siguiente palabra o hasta 0,4 s después de terminar
  if (t > w.end + 0.4 && (!next || t < next.start)) return null;
  const pop = smooth((t - w.start) / 0.08);
  const big = /\d/.test(w.w) || w.w.length > 11;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900,
        fontSize: big ? 92 : 104, color: "#ffffff", WebkitTextStroke: "14px #111", paintOrder: "stroke fill",
        transform: `scale(${0.88 + 0.12 * pop})`, letterSpacing: 1, textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
        {w.w}
      </div>
    </AbsoluteFill>
  );
};

export const Emu: React.FC = () => {
  const f = useCurrentFrame();
  useFont();
  const p = getInputProps() as { mute?: boolean; subs?: boolean; audio?: string };
  return (
    <AbsoluteFill style={{ background: "#c9d6e6" }}>
      {layersAt(f).map((l) => <ShotView key={`shot${l.id}`} id={l.id} alpha={l.alpha} />)}
      <Marks f={f} />
      {p.subs !== false && <Subs f={f} />}
      {!p.mute && <Audio src={staticFile(p.audio ?? "emu/mezcla.wav")} />}
    </AbsoluteFill>
  );
};
