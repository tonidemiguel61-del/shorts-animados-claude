// «¿Por qué se te pone la piel de gallina?» — vídeo 86, primera prueba del estilo «glow».
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import WORDS from "./gallina.json";
import { Word, FPS, W, H, cueOf, useFigtree, Karaoke, Backdrop, Vignette, TopShade, PAL, Glow, Sparks, Pill, Term, CamG, Cam, camLerp, Scenes, Scene, prog, smooth, clamp01, GF, back } from "./kit";
import { SkinSurface, Section, Snow, Cat, Mouse, Notes, FollowBtn } from "./piel";

const WS = WORDS as Word[];
export const GALLINA_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.9) * FPS);
const c = cueOf(WS);

/** lienzo SVG a pantalla completa con cámara que se acerca despacio de `a` a `b` a lo largo de la escena */
const Svg: React.FC<{ local: number; dur: number; a: Cam; b?: Cam; children: React.ReactNode; over?: React.ReactNode }> = ({ local, dur, a, b, children, over }) => {
  const cam = camLerp(a, b ?? { ...a, z: a.z * 1.07 }, clamp01(local / Math.max(1, dur)));
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <CamG cam={cam}>{children}</CamG>
        <Vignette />
      </svg>
      {over}
    </AbsoluteFill>
  );
};
const C0: Cam = { x: 540, y: 1056, z: 1 }; // cámara neutra (el centro de la escena cae en el 55 % de la pantalla)

const BigQ: React.FC<{ f: number; local: number }> = ({ f, local }) => (
  <div style={{ position: "absolute", left: 540, top: 1100, transform: `translate(-50%,-50%) scale(${back(clamp01(local / 12)) * (1 + 0.03 * Math.sin(f / 6))})`, fontFamily: GF, fontWeight: 800, fontSize: 460,
    color: "#fff4e0", textShadow: "0 0 40px rgba(255,190,110,0.9), 0 0 120px rgba(255,150,80,0.7)" }}>?</div>
);

const scenes: Scene[] = [
  // 1 · gancho: la piel del brazo se pone de gallina
  { at: 0, el: (f, l, d) => {
    const g = smooth(prog(f, c("gallina") - 14, 26));
    return <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 1.0 }} b={{ x: 540, y: 1250, z: 1.18 }}><Backdrop f={f} pal={PAL.amber} cy={600} /><SkinSurface f={f} g={g} /><Sparks f={f} x={540} y={1300} spread={300} k={g * 0.7} /></Svg>;
  } },
  // 2 · antepasados cubiertos de pelo
  { at: c("Es"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 1.05 }} b={{ x: 560, y: 1180, z: 1.14 }}
      over={<Pill x={540} y={640} big="hace millones de años" k={prog(f, c("antepasados"), 12)} size={56} />}>
      <Backdrop f={f} pal={PAL.amber} cy={500} seed={3} /><SkinSurface f={f} g={0.1} fur={1} hz={820} hairC="#3a2418" tone={["#d89a80", "#9a5a48"]} />
    </Svg>
  ) },
  // 3 · cada pelo tiene un músculo diminuto en la raíz (corte)
  { at: c("Cada"), el: (f, l, d) => {
    const m = prog(f, c("músculo"), 14);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1050, z: 0.92 }} b={{ x: 470, y: 1120, z: 1.25 }}
        over={<Term x={760} y={640} tx={560} ty={1020} text="músculo erector" k={m} />}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} /><Section f={f} c={0} hot={m} />
      </Svg>
    );
  } },
  // 4 · con el frío se encoge, pone el pelo de punta y la piel sube
  { at: c("Con el frío"), el: (f, l, d) => {
    const k = smooth(prog(f, c("encoge") - 4, 22)), cold = prog(f, c("frío"), 10), up = prog(f, c("sube") - 6, 14);
    return (
      <Svg local={l} dur={d} a={{ x: 520, y: 1000, z: 1.0 }} b={{ x: 560, y: 900, z: 1.12 }}
        over={<Pill x={760} y={620} big="¡de punta!" k={prog(f, c("punta"), 10)} size={56} color="#ffe27a" />}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} seed={5} /><Section f={f} c={k} hot={k * 0.8} cold={cold} />
        <Snow f={f} k={cold} y0={0} y1={740} n={30} />
        <Glow x={640} y={700} r={170} color="255,230,160" k={up * 0.8} />
      </Svg>
    );
  } },
  // 5 · con mucho pelo eso atrapa aire caliente, como un abrigo
  { at: c("Con mucho"), el: (f, l, d) => {
    const air = prog(f, c("aire"), 16);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 1.0 }} b={{ x: 540, y: 1200, z: 1.1 }}
        over={<><Term x={760} y={700} tx={600} ty={1240} text="aire caliente" color="#ffcf6a" k={air} /><Pill x={540} y={1560} big="como un abrigo" k={prog(f, c("abrigo"), 10)} size={58} /></>}>
        <Backdrop f={f} pal={PAL.night} cy={500} seed={7} /><Snow f={f} n={50} y0={0} y1={900} />
        <SkinSurface f={f} g={1} fur={1} hz={900} hairC="#3a2418" tone={["#d89a80", "#9a5a48"]} />
        {[260, 540, 820].map((x, i) => <Glow key={i} x={x} y={1240 + (i % 2) * 120} r={300} color="255,160,70" k={air * (0.55 + 0.15 * Math.sin(f / 9 + i))} />)}
      </Svg>
    );
  } },
  // 6 · bucle: pero hay algo más curioso
  { at: c("Pero"), el: (f, l, d) => <Svg local={l} dur={d} a={C0} over={<BigQ f={f} local={l} />}><Backdrop f={f} pal={PAL.plum} n={22} /><Sparks f={f} x={540} y={1150} spread={300} n={24} /></Svg> },
  // 7 · un gato asustado se eriza para parecer más grande
  { at: c("Con el miedo"), el: (f, l, d) => {
    const p = smooth(prog(f, c("eriza") - 3, 18));
    return (
      <Svg local={l} dur={d} a={{ x: 470, y: 1180, z: 0.95 }} b={{ x: 470, y: 1150, z: 1.05 }}
        over={<Pill x={540} y={600} big="+ grande" k={prog(f, c("grande"), 10)} size={62} color="#ffe27a" />}>
        <Backdrop f={f} pal={PAL.night} cy={1000} seed={9} />
        <Glow x={540} y={1100} r={600} color="120,140,255" k={0.35} />
        <Cat f={f} x={600} y={1500} s={1.05} puff={0.15 + 0.85 * p} />
      </Svg>
    );
  } },
  // 8 · a ti solo te quedan los granitos
  { at: c("A ti"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1250, z: 1.1 }} b={{ x: 540, y: 1330, z: 1.3 }}>
      <Backdrop f={f} pal={PAL.amber} cy={600} seed={11} /><SkinSurface f={f} g={1} glowBumps={prog(f, c("granitos"), 10)} />
    </Svg>
  ) },
  // 9 · ¿y te sirve para algo hoy?
  { at: c("¿Y te"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1300, z: 1.3 }} b={{ x: 540, y: 1380, z: 1.6 }} over={<BigQ f={f} local={l} />}>
      <Backdrop f={f} pal={PAL.amber} cy={600} seed={11} /><SkinSurface f={f} g={1} /><rect width={W} height={H} fill="rgba(10,6,16,0.45)" />
    </Svg>
  ) },
  // 10 · en ratones sí: un estudio de Harvard
  { at: c("En ratones"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 1.0 }} b={{ x: 540, y: 1120, z: 1.1 }}
      over={<Pill x={540} y={620} big="Harvard" small="2020" k={prog(f, c("Harvard"), 10)} size={66} />}>
      <Backdrop f={f} pal={PAL.night} cy={900} seed={13} /><Snow f={f} n={45} />
      <Glow x={540} y={1200} r={520} color="150,170,255" k={0.35} />
      <Mouse f={f} x={540} y={1560} s={1.25} shiver={1} />
    </Svg>
  ) },
  // 11 · ese mismo músculo ayuda a que crezca pelo nuevo cuando hace frío
  { at: c("ese mismo"), el: (f, l, d) => {
    const nerve = prog(f, c("músculo", 2), 22), stem = prog(f, c("ayuda"), 14), grow = prog(f, c("crezca"), 40);
    return (
      <Svg local={l} dur={d} a={{ x: 520, y: 1100, z: 1.05 }} b={{ x: 480, y: 1180, z: 1.22 }}
        over={<><Pill x={540} y={560} big="en ratones" k={clamp01(l / 10)} size={46} color="#c8ff5a" /><Term x={790} y={1640} tx={500} ty={1290} text="pelo nuevo" color="#ffe27a" k={prog(f, c("pelo nuevo"), 12)} /></>}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} seed={15} /><Section f={f} c={0.85} hot={0.5} nerve={nerve} stem={stem} newHair={grow} cold={1} />
        <Snow f={f} y0={0} y1={740} n={30} />
      </Svg>
    );
  } },
  // 12 · sígueme si quieres más porqués
  { at: c("Sígueme"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={C0} over={<FollowBtn local={l} press={c("porqués") - c("Sígueme")} />}>
      <Backdrop f={f} pal={PAL.plum} n={24} seed={17} /><Sparks f={f} x={540} y={1100} spread={360} n={26} k={prog(f, c("porqués"), 6)} />
    </Svg>
  ) },
  // 13 · compártelo con quien se emociona con cualquier canción
  { at: c("Y compártelo"), el: (f, l, d) => {
    const g = smooth(prog(f, c("canción") - 6, 24));
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 1.0 }} b={{ x: 540, y: 1220, z: 1.12 }}>
        <Backdrop f={f} pal={PAL.plum} cy={600} seed={19} /><SkinSurface f={f} g={g} /><Notes f={f} k={prog(f, c("canción") - 10, 14)} x={540} y={560} />
      </Svg>
    );
  } },
];

export const Gallina: React.FC = () => {
  useFigtree();
  const f = useCurrentFrame();
  const p = getInputProps() as { mute?: boolean; nosubs?: boolean };
  return (
    <AbsoluteFill style={{ background: "#0e0812" }}>
      <Scenes f={f} scenes={scenes} total={GALLINA_TOTAL} />
      <TopShade />
      {!p.nosubs && <Karaoke f={f} words={WS} sel={[["gallina"], ["músculo"], ["abrigo"], ["eriza"], ["Harvard"]]} />}
      {!p.mute && <Audio src={staticFile("glow/gallina.wav")} />}
    </AbsoluteFill>
  );
};
