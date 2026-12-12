// «¿Por qué te salen canas?» — vídeo 87, estilo «glow».
import React from "react";
import WORDS from "./canas.json";
import { Word, FPS, W, H, cueOf, Backdrop, PAL, Glow, Sparks, Pill, Term, Scene, prog, smooth, clamp01, lerp, useId } from "./kit";
import { Section, Mouse, FollowBtn } from "./piel";
import { HairStrands } from "./extra";
import { Svg, C0, BigQ, GlowShort } from "./scene";

const WS = WORDS as Word[];
export const CANAS_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.9) * FPS);
const c = cueOf(WS);

/** un pelo enorme que va de marrón a blanco y vuelve a marrón (la cana que recupera el color) */
const OneHair: React.FC<{ f: number; back: number }> = ({ f, back }) => {
  const id = useId("oh");
  const d = `M380 ${H + 200} C${520 + Math.sin(f / 30) * 20} 1300 420 700 640 -200`;
  const b = smooth(back);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1={H + 200} x2="0" y2={-200} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={b > 0 ? "#6a3e20" : "#ece8e2"} />
          <stop offset={lerp(0.02, 0.3, b)} stopColor={b > 0 ? "#7a4a28" : "#ece8e2"} />
          <stop offset={lerp(0.03, 0.36, b)} stopColor="#ece8e2" />
          <stop offset="0.62" stopColor="#ece8e2" />
          <stop offset="0.7" stopColor="#7a4a28" />
          <stop offset="1" stopColor="#5a3420" />
        </linearGradient>
      </defs>
      <path d={d} stroke="rgba(0,0,0,0.4)" strokeWidth={96} fill="none" transform="translate(16 10)" />
      <path d={d} stroke={`url(#${id})`} strokeWidth={86} fill="none" />
      <path d={d} stroke="rgba(255,255,255,0.45)" strokeWidth={14} fill="none" transform="translate(-20 0)" />
    </g>
  );
};

const BROWN: [string, string, string] = ["#2a1a14", "#6a4632", "#24140e"];

const scenes: Scene[] = [
  // 1 · gancho
  { at: 0, el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.0 }} b={{ x: 560, y: 1000, z: 1.12 }}>
      <Backdrop f={f} pal={PAL.amber} /><HairStrands f={f} white={0.16} glowWhite={prog(f, c("canas") - 4, 10) * (0.6 + 0.4 * Math.sin(f / 5))} />
    </Svg>
  ) },
  // 2 · tu pelo se queda sin pintura
  { at: c("Porque"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.35 }} b={{ x: 520, y: 1056, z: 1.5 }} over={<Pill x={540} y={640} big="sin pintura" k={prog(f, c("pintura"), 10)} size={60} />}>
      <Backdrop f={f} pal={PAL.amber} seed={3} /><HairStrands f={f} n={22} seed={5} white={lerp(0.1, 0.75, smooth(prog(f, c("queda"), 30)))} />
    </Svg>
  ) },
  // 3 · en la raíz, células que fabrican el color: la melanina
  { at: c("En la raíz"), el: (f, l, d) => {
    const m = prog(f, c("células"), 14), pg = prog(f, c("fabrican"), 14);
    return (
      <Svg local={l} dur={d} a={{ x: 520, y: 1060, z: 0.95 }} b={{ x: 470, y: 1250, z: 1.45 }}
        over={<Term x={790} y={1640} tx={600} ty={1320} text="melanina" color="#ffcf6a" k={prog(f, c("melanina"), 12)} />}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} /><Section f={f} c={0.1} mel={m} pig={pg} hairC={BROWN} />
      </Svg>
    );
  } },
  // 4 · con los años se agotan y el pelo nuevo sale sin color
  { at: c("Con los años"), el: (f, l, d) => {
    const g = smooth(prog(f, c("agotando"), 24)), nh = prog(f, c("nuevo"), 34);
    return (
      <Svg local={l} dur={d} a={{ x: 470, y: 1220, z: 1.35 }} b={{ x: 500, y: 1080, z: 1.05 }}
        over={<><Pill x={540} y={600} big="con los años" k={prog(f, c("años"), 10)} size={52} /><Term x={800} y={1660} tx={560} ty={1180} text="sin color" color="#ffffff" k={prog(f, c("color", 2), 10)} /></>}>
        <Backdrop f={f} pal={PAL.flesh} cy={400} seed={4} /><Section f={f} c={0.1} mel={1 - g} melGray={g} pig={1 - g} newHair={nh} newHairC="#f4f0ea" hairC={BROWN} />
      </Svg>
    );
  } },
  // 5 · bucle
  { at: c("Pero"), el: (f, l, d) => <Svg local={l} dur={d} a={C0} over={<BigQ f={f} local={l} />}><Backdrop f={f} pal={PAL.plum} n={22} /><Sparks f={f} x={540} y={1150} spread={300} n={24} /></Svg> },
  // 6 · una cana no es gris: es blanca
  { at: c("Una cana"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.0 }} b={{ x: 540, y: 1056, z: 1.1 }}
      over={<><Pill x={540} y={620} big="no es gris" k={prog(f, c("gris"), 10) * (1 - prog(f, c("blanca") - 2, 6))} size={60} color="#9aa0aa" /><Pill x={540} y={620} big="es blanca" k={prog(f, c("blanca"), 10)} size={66} /></>}>
      <Backdrop f={f} pal={PAL.night} seed={6} />
      <Glow x={540} y={1100} r={520} color="220,230,255" k={prog(f, c("blanca"), 14) * 0.6} />
      <OneHair f={f} back={0} />
    </Svg>
  ) },
  // 7 · parece gris porque se mezcla con los pelos que aún tienen color
  { at: c("Parece"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.6 }} b={{ x: 540, y: 1000, z: 0.55 }}
      over={<Pill x={540} y={620} big="mezcla = gris" k={prog(f, c("mezcla"), 10)} size={56} />}>
      <Backdrop f={f} pal={PAL.amber} seed={8} />
      <g transform="translate(-1100 -1900) scale(3)"><HairStrands f={f} n={70} seed={9} white={0.5} /></g>
    </Svg>
  ) },
  // 8 · ¿y el estrés de verdad te pone canas?
  { at: c("¿Y el estrés"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={C0} over={<Pill x={540} y={1120} big="estrés" k={clamp01(l / 10)} size={110} color="#ffb0a0" />}>
      <Backdrop f={f} pal={PAL.flesh} n={22} seed={10} />
      <Glow x={540} y={1120} r={520} color="255,80,70" k={0.5 + 0.4 * Math.abs(Math.sin(f / 5))} />
      <Sparks f={f} x={540} y={1150} spread={340} n={30} color="255,140,120" />
    </Svg>
  ) },
  // 9 · en ratones: el estrés agota esas células en pocas semanas (el ratón negro se vuelve blanco)
  { at: c("En ratones"), el: (f, l, d) => {
    const w = smooth(prog(f, c("agota"), 30));
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 1.0 }} b={{ x: 540, y: 1150, z: 1.1 }}
        over={<><Pill x={540} y={600} big="Harvard" small="2020" k={prog(f, c("Harvard"), 10)} size={62} /><Pill x={540} y={1760} big="pocas semanas" k={prog(f, c("semanas"), 10)} size={52} /></>}>
        <Backdrop f={f} pal={PAL.night} cy={900} seed={13} />
        <Glow x={540} y={1200} r={520} color="150,170,255" k={0.35} />
        <Mouse f={f} x={540} y={1560} s={1.25} shiver={0.6} tone={["#5a5462", "#2a2630", "#121016"]} op={1 - w} />
        <Mouse f={f} x={540} y={1560} s={1.25} shiver={0.6} tone={["#ffffff", "#e4e0e8", "#a8a4b0"]} op={w} />
      </Svg>
    );
  } },
  // 10 · en personas: canas que recuperaban el color al bajar el estrés
  { at: c("Y en personas"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 1.0 }} b={{ x: 520, y: 1250, z: 1.12 }}
      over={<><Pill x={540} y={580} big="en personas" k={clamp01(l / 10)} size={48} color="#c8ff5a" /><Term x={800} y={1700} tx={470} ty={1500} text="vuelve el color" color="#ffcf6a" k={prog(f, c("recuperaban"), 12)} /></>}>
      <Backdrop f={f} pal={PAL.amber} seed={14} />
      <OneHair f={f} back={prog(f, c("recuperaban"), 40)} />
      <Sparks f={f} x={470} y={1550} spread={160} k={prog(f, c("recuperaban"), 12)} />
    </Svg>
  ) },
  // 11 · sígueme
  { at: c("Sígueme"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={C0} over={<FollowBtn local={l} press={c("porqués") - c("Sígueme")} />}>
      <Backdrop f={f} pal={PAL.plum} n={24} seed={17} /><Sparks f={f} x={540} y={1100} spread={360} n={26} k={prog(f, c("porqués"), 6)} />
    </Svg>
  ) },
  // 12 · compártelo con quien dice que sus canas son culpa tuya
  { at: c("Y compártelo"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1.0 }} b={{ x: 540, y: 1056, z: 1.12 }}>
      <Backdrop f={f} pal={PAL.plum} seed={19} /><HairStrands f={f} white={0.35} seed={11} glowWhite={prog(f, c("canas", 4), 10)} />
    </Svg>
  ) },
];

export const Canas: React.FC = () => <GlowShort scenes={scenes} total={CANAS_TOTAL} words={WS} sel={[["canas"], ["melanina"], ["blanca"], ["Harvard"]]} audio="glow/canas.wav" />;
void W;
