// «¿Por qué tienes huellas dactilares?» — vídeo 88, estilo «glow».
import React from "react";
import WORDS from "./huellas.json";
import { Word, FPS, cueOf, Backdrop, PAL, Glow, Sparks, Pill, Term, Scene, prog, smooth, clamp01, lerp } from "./kit";
import { FollowBtn } from "./piel";
import { Fingertip, RidgeSection, Koala, Loupe } from "./extra";
import { Svg, C0, BigQ, GlowShort } from "./scene";

const WS = WORDS as Word[];
export const HUELLAS_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.9) * FPS);
const c = cueOf(WS);

export const HUELLAS_SCENES: Scene[] = [
  // 1 · gancho: la huella aparece en la yema
  { at: 0, el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1000, z: 1.0 }} b={{ x: 540, y: 900, z: 1.15 }}>
      <Backdrop f={f} pal={PAL.amber} cy={700} />
      <Glow x={540} y={900} r={560} color="255,170,110" k={0.35} />
      <Fingertip f={f} x={540} y={1750} s={1.25} pattern="whorl" reveal={smooth(prog(f, c("huellas") - 8, 30))} ridgeGlow={prog(f, c("dactilares"), 10)} />
    </Svg>
  ) },
  // 2 · para sentir mejor lo que tocas
  { at: c("Para"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1000, z: 1.6 }} b={{ x: 560, y: 1000, z: 1.85 }} over={<Pill x={540} y={600} big="para sentir" k={prog(f, c("sentir"), 10)} size={62} />}>
      <Backdrop f={f} pal={PAL.amber} cy={700} seed={3} />
      <Fingertip f={f} x={540} y={1750} s={1.25} pattern="whorl" ridgeGlow={prog(f, c("tocas"), 10)} />
    </Svg>
  ) },
  // 3 · al deslizar, las rayitas vibran y amplifican lo que rozas
  { at: c("Cuando"), el: (f, l, d) => {
    const v = prog(f, c("vibran") - 3, 10);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 980, z: 1.05 }} b={{ x: 540, y: 1020, z: 1.12 }}
        over={<><Term x={800} y={1060} tx={640} ty={840} text="crestas" color="#ffcf6a" k={prog(f, c("rayitas"), 12)} /><Pill x={290} y={1760} big="vibran" k={v} size={56} color="#ffe27a" /></>}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} /><RidgeSection f={f} vib={v} slide={clamp01(l / d)} hot={v * 0.3} />
      </Svg>
    );
  } },
  // 4 · así los nervios de debajo notan hasta la textura más fina
  { at: c("Así"), el: (f, l, d) => {
    const h = prog(f, c("nervios"), 12);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 1.0 }} b={{ x: 500, y: 1380, z: 1.35 }}
        over={<Term x={790} y={1760} tx={760} ty={1500} text="sensores" color="#c8ff5a" k={prog(f, c("nervios"), 12)} />}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} seed={4} /><RidgeSection f={f} vib={1} slide={lerp(0.5, 1, clamp01(l / d))} hot={h} />
      </Svg>
    );
  } },
  // 5 · bucle
  { at: c("Pero"), el: (f, l, d) => <Svg local={l} dur={d} a={C0} over={<BigQ f={f} local={l} />}><Backdrop f={f} pal={PAL.plum} n={22} /><Sparks f={f} x={540} y={1150} spread={300} n={24} /></Svg> },
  // 6 · se forman antes de nacer
  { at: c("Se forman"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1000, z: 1.05 }} b={{ x: 540, y: 960, z: 1.15 }} over={<Pill x={540} y={600} big="antes de nacer" k={prog(f, c("nacer"), 10)} size={60} />}>
      <Backdrop f={f} pal={PAL.teal} cy={800} seed={5} />
      <Glow x={540} y={950} r={520} color="140,255,220" k={0.3} />
      <Fingertip f={f} x={540} y={1750} s={1.2} pattern="loop" seed={1} reveal={smooth(clamp01(l / Math.max(1, d - 6)))} />
    </Svg>
  ) },
  // 7 · ni los gemelos idénticos las tienen iguales
  { at: c("y ni"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.0 }} b={{ x: 540, y: 1056, z: 1.06 }}
      over={<><Pill x={290} y={640} big="gemelo 1" k={clamp01(l / 8)} size={44} /><Pill x={790} y={640} big="gemelo 2" k={clamp01((l - 4) / 8)} size={44} /><Pill x={540} y={1800} big="distintas" k={prog(f, c("iguales"), 10)} size={62} color="#ffe27a" /></>}>
      <Backdrop f={f} pal={PAL.teal} seed={6} />
      <Fingertip f={f} x={290} y={1700} s={0.82} pattern="whorl" seed={2} />
      <Fingertip f={f} x={790} y={1700} s={0.82} pattern="loop" seed={3} />
    </Svg>
  ) },
  // 8 · ¿y somos los únicos?
  { at: c("¿Y somos"), el: (f, l, d) => <Svg local={l} dur={d} a={C0} over={<BigQ f={f} local={l} />}><Backdrop f={f} pal={PAL.amber} n={22} seed={8} /><Sparks f={f} x={540} y={1150} spread={300} n={24} /></Svg> },
  // 9 · los koalas
  { at: c("No"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 1.0 }} b={{ x: 540, y: 1080, z: 1.1 }} over={<Pill x={540} y={600} big="koala" k={prog(f, c("koalas"), 10)} size={62} />}>
      <Backdrop f={f} pal={PAL.teal} cy={900} seed={9} />
      <Glow x={540} y={1150} r={560} color="160,255,200" k={0.3} />
      <Koala f={f} x={540} y={1250} s={1.15} />
    </Svg>
  ) },
  // 10 · huellas casi idénticas a las nuestras
  { at: c("tienen huellas"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.0 }} b={{ x: 540, y: 1056, z: 1.06 }}
      over={<><Pill x={290} y={640} big="humano" k={clamp01(l / 8)} size={46} /><Pill x={790} y={640} big="koala" k={clamp01((l - 4) / 8)} size={46} /><Pill x={540} y={1800} big="casi idénticas" k={prog(f, c("idénticas"), 10)} size={58} color="#ffe27a" /></>}>
      <Backdrop f={f} pal={PAL.teal} seed={10} />
      <Fingertip f={f} x={290} y={1700} s={0.82} pattern="loop" seed={4} />
      <Fingertip f={f} x={790} y={1700} s={0.82} pattern="loop" seed={4} koala />
    </Svg>
  ) },
  // 11 · podrían confundir a la policía (luces azul y roja, lupa)
  { at: c("Tanto"), el: (f, l, d) => {
    const lx = lerp(330, 760, smooth(clamp01(l / Math.max(1, d - 10))));
    const red = Math.sin(f / 4) > 0;
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.0 }} b={{ x: 540, y: 1056, z: 1.05 }} over={<Pill x={540} y={600} big="¿humano o koala?" k={prog(f, c("policía"), 10)} size={54} />}>
        <Backdrop f={f} pal={PAL.night} seed={11} />
        <Glow x={120} y={500} r={600} color="255,60,60" k={red ? 0.55 : 0.15} />
        <Glow x={960} y={500} r={600} color="70,110,255" k={red ? 0.15 : 0.55} />
        <Fingertip f={f} x={290} y={1700} s={0.82} pattern="loop" seed={4} />
        <Fingertip f={f} x={790} y={1700} s={0.82} pattern="loop" seed={4} koala />
        <Loupe x={lx} y={1150} />
      </Svg>
    );
  } },
  // 12 · sígueme
  { at: c("Sígueme"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={C0} over={<FollowBtn local={l} press={c("porqués") - c("Sígueme")} />}>
      <Backdrop f={f} pal={PAL.plum} n={24} seed={17} /><Sparks f={f} x={540} y={1100} spread={360} n={26} k={prog(f, c("porqués"), 6)} />
    </Svg>
  ) },
  // 13 · compártelo con quien lo toca todo con los dedos
  { at: c("Y compártelo"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1000, z: 1.0 }} b={{ x: 540, y: 900, z: 1.15 }}>
      <Backdrop f={f} pal={PAL.plum} cy={700} seed={19} />
      <Fingertip f={f} x={540} y={1750} s={1.25} pattern="whorl" ridgeGlow={prog(f, c("dedos"), 10)} />
      <Sparks f={f} x={540} y={1000} spread={300} k={prog(f, c("dedos"), 10)} />
    </Svg>
  ) },
];

export const Huellas: React.FC = () => <GlowShort scenes={HUELLAS_SCENES} total={HUELLAS_TOTAL} words={WS} sel={[["huellas"], ["vibran"], ["gemelos"], ["koalas"]]} audio="glow/huellas.wav" />;
