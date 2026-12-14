// «¿Por qué tu amigo feo liga más que tú?» — vídeo 89, estilo «glow» con personas vectoriales. Voz: ElevenLabs del autor (acortada a 43,4 s).
import React from "react";
import WORDS from "./feo.json";
import { Word, FPS, cueOf, Backdrop, PAL, Glow, Sparks, Pill, Term, Scene, prog, smooth, clamp01, lerp, back, useId, GF } from "./kit";
import { Svg, BigQ, GlowShort } from "./scene";
import { FollowBtn } from "./piel";
import { Person, Head, Hearts, Twinkle, Look } from "./people";

const WS = WORDS as Word[];
export const FEO_TOTAL = Math.ceil((WS[WS.length - 1].end + 0.9) * FPS);
const c = cueOf(WS);

const GUAPO: Look = { hair: "quiff", hairC: "#2e1c12", top: "#2f6fd6", pants: "#1f2438", handsome: true, skin: "#f0c09c" };
const FEO: Look = { hair: "messy", hairC: "#5a3a22", top: "#ff8a3d", pants: "#3a3f58", ugly: true, chubby: true, skin: "#f2c4a2" };
const CHICA: Look = { hair: "long", hairC: "#c98a3a", top: "#ff6f9f", pants: "#2a2f45", fem: true, skin: "#f5cdb0" };
const CHICA2: Look = { hair: "bob", hairC: "#1d1d24", top: "#ffd23f", pants: "#33304a", fem: true, skin: "#c98e6a" };
const AMIGO: Look = { hair: "curly", hairC: "#1e130c", top: "#38c6a0", pants: "#2a2f45", skin: "#8d5a3c" };
const CIENT: Look = { hair: "bun", hairC: "#7a4a2a", coat: true, glasses: true, top: "#3ab8a0", fem: true, skin: "#f2c4a2" };

const G = 1720; // suelo

/** suelo brillante con reflejo suave */
const Floor: React.FC<{ y?: number; color?: string }> = ({ y = G, color = "255,150,220" }) => {
  const id = useId("fl");
  return (
    <g>
      <defs><radialGradient id={id} cx="0.5" cy="0" r="0.7"><stop offset="0" stopColor={`rgba(${color},0.22)`} /><stop offset="1" stopColor={`rgba(${color},0)`} /></radialGradient></defs>
      <rect x={-1200} y={y - 20} width={3500} height={1400} fill="rgba(8,4,14,0.55)" />
      <ellipse cx={540} cy={y - 10} rx={1100} ry={300} fill={`url(#${id})`} />
    </g>
  );
};

/** guirnalda de luces de fiesta */
const Lights: React.FC<{ f: number; y?: number }> = ({ f, y = 560 }) => (
  <g>
    <path d={`M-600 ${y} Q-150 ${y + 120} 300 ${y} Q750 ${y + 120} 1200 ${y} Q1650 ${y + 120} 2000 ${y}`} stroke="rgba(255,255,255,0.25)" strokeWidth={4} fill="none" />
    {Array.from({ length: 22 }, (_, i) => {
      const x = -580 + i * 120, seg = ((x + 600) % 900) / 900, yy = y + Math.sin(seg * Math.PI) * 90 + 22;
      const col = ["255,110,150", "255,210,90", "110,210,255", "160,255,140", "200,140,255"][i % 5];
      return <Glow key={i} x={x} y={yy} r={46} color={col} k={0.6 + 0.4 * Math.sin(f / 7 + i * 1.9)} />;
    })}
  </g>
);

/** bocadillo oscuro translúcido (estilo glow) */
const GBubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; tx: number; ty: number; think?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, k, tx, ty, think, children }) => {
  if (k <= 0) return null;
  const s = back(clamp01(k));
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`} opacity={clamp01(k * 2)}>
      {think ? <><circle cx={lerp(x, tx, 0.6)} cy={lerp(y + h / 2, ty, 0.6)} r={18} fill="rgba(30,22,44,0.85)" /><circle cx={lerp(x, tx, 0.85)} cy={lerp(y + h / 2, ty, 0.85)} r={11} fill="rgba(30,22,44,0.85)" /></>
        : <path d={`M${x - 26} ${y + h / 2 - 4} L${tx} ${ty} L${x + 26} ${y + h / 2 - 4} Z`} fill="rgba(30,22,44,0.9)" />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2.4} fill="rgba(30,22,44,0.9)" stroke="rgba(255,255,255,0.14)" strokeWidth={3} />
      {children}
    </g>
  );
};
const T: React.FC<{ x: number; y: number; size?: number; color?: string; children: React.ReactNode; w?: number }> = ({ x, y, size = 56, color = "#fff", children, w = 800 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={GF} fontWeight={w} fontSize={size} fill={color} dominantBaseline="middle">{children}</text>
);

/** puerta con luz que se abre (o = 0..1) */
const Door: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => {
  const id = useId("dr");
  return (
    <g>
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d8" /><stop offset="1" stopColor="#ffc86a" /></linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7a4a9a" /><stop offset="1" stopColor="#4a2a6a" /></linearGradient>
      </defs>
      <rect x={x - 200} y={y - 760} width={400} height={760} rx={30} fill="#1a1024" />
      <rect x={x - 180} y={y - 740} width={360} height={740} rx={22} fill={`url(#${id}l)`} opacity={smooth(o)} />
      <Glow x={x} y={y - 380} r={520} color="255,210,130" k={smooth(o) * 0.9} />
      {/* hoja de la puerta: gira hacia fuera */}
      <g transform={`translate(${x - 180} 0) scale(${lerp(1, 0.12, smooth(o))} 1) translate(${-(x - 180)} 0)`}>
        <rect x={x - 180} y={y - 740} width={360} height={740} rx={22} fill={`url(#${id}d)`} />
        <rect x={x - 140} y={y - 690} width={280} height={300} rx={18} fill="rgba(255,255,255,0.07)" />
        <rect x={x - 140} y={y - 350} width={280} height={300} rx={18} fill="rgba(255,255,255,0.07)" />
        <circle cx={x + 130} cy={y - 380} r={18} fill="#ffd26a" />
      </g>
    </g>
  );
};

/** barra de «atractivo» sobre una cabeza */
const Meter: React.FC<{ x: number; y: number; v: number; k: number; color?: string }> = ({ x, y, v, k, color = "#ffd26a" }) => (
  <g opacity={clamp01(k * 2)}>
    <rect x={x - 26} y={y - 240} width={52} height={240} rx={18} fill="rgba(255,255,255,0.10)" />
    <rect x={x - 26} y={y - 240 * v * smooth(k)} width={52} height={240 * v * smooth(k)} rx={18} fill={color} />
    <Glow x={x} y={y - 240 * v * smooth(k)} r={60} color="255,210,110" k={0.6 * k} />
  </g>
);

/** balanza: inclinación a (grados, + = baja la derecha) */
const Scale: React.FC<{ x: number; y: number; a: number; f: number }> = ({ x, y, a, f }) => {
  const r = (a * Math.PI) / 180, L = 330;
  const lx = x - Math.cos(r) * L, ly = y - Math.sin(r) * L, rx = x + Math.cos(r) * L, ry = y + Math.sin(r) * L;
  const pan = (px: number, py: number, kind: "fis" | "trato") => (
    <g>
      <line x1={px} y1={py} x2={px - 120} y2={py + 220} stroke="rgba(255,255,255,0.6)" strokeWidth={4} />
      <line x1={px} y1={py} x2={px + 120} y2={py + 220} stroke="rgba(255,255,255,0.6)" strokeWidth={4} />
      <path d={`M${px - 170} ${py + 220} Q${px} ${py + 300} ${px + 170} ${py + 220} Z`} fill="#c9c2e8" />
      {kind === "fis"
        ? <g><rect x={px - 80} y={py + 110} width={160} height={110} rx={20} fill="#5aa0ff" /><T x={px} y={py + 166} size={40}>FÍSICO</T></g>
        : <g><path transform={`translate(${px} ${py + 150}) scale(${1.4 + 0.08 * Math.sin(f / 5)})`} d="M0 34 C-70 -10 -46 -70 0 -36 C46 -70 70 -10 0 34 Z" fill="#ff5a8a" /><Glow x={px} y={py + 150} r={140} color="255,90,140" k={0.7} /></g>}
    </g>
  );
  return (
    <g>
      <path d={`M${x - 40} ${y + 560} L${x + 40} ${y + 560} L${x + 14} ${y} L${x - 14} ${y} Z`} fill="#8f86b8" />
      <rect x={x - 160} y={y + 550} width={320} height={40} rx={20} fill="#6f67a0" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#d8d2f2" strokeWidth={22} strokeLinecap="round" />
      <circle cx={x} cy={y} r={26} fill="#ffd26a" />
      {pan(lx, ly, "fis")}{pan(rx, ry, "trato")}
    </g>
  );
};

/** móvil con la hoja de compartir: sel = contacto elegido (0..1), send = pulsación de «Enviar» */
const SharePhone: React.FC<{ f: number; sel: number; send: number; fx: number; fy: number }> = ({ f, sel, send, fx, fy }) => {
  const people: [string, Look][] = [["Lucía", CHICA], ["El guapo", GUAPO], ["Marta", CHICA2], ["Dani", AMIGO], ["Sara", { ...CHICA, hairC: "#3a2418", top: "#8a5cff" }], ["Pablo", { ...FEO, ugly: false, chubby: false, hair: "short" }]];
  const X = 540, Y = 1060;
  return (
    <g>
      <rect x={X - 300} y={Y - 600} width={600} height={1200} rx={80} fill="#0c0a12" stroke="#3a3448" strokeWidth={10} />
      <rect x={X - 280} y={Y - 580} width={560} height={1160} rx={66} fill="#17141f" />
      <rect x={X - 70} y={Y - 562} width={140} height={34} rx={17} fill="#0c0a12" />
      <rect x={X - 250} y={Y - 470} width={500} height={70} rx={35} fill="#26222f" />
      <T x={X - 120} y={Y - 435} size={30} color="#8d939b" w={600}>Buscar</T>
      {people.map(([n, lk], i) => {
        const cx = X - 170 + (i % 3) * 170, cy = Y - 260 + Math.floor(i / 3) * 250;
        const on = i === 1 && sel > 0;
        return (
          <g key={n}>
            <circle cx={cx} cy={cy} r={68} fill="#2a2536" />
            <g transform={`translate(${cx} ${cy + 22}) scale(0.5)`}><Head look={lk} f={f} expr={i === 1 ? "smug" : "smile"} /></g>
            {on && <circle cx={cx} cy={cy} r={76} fill="none" stroke="#4a8cff" strokeWidth={8 * smooth(sel)} />}
            {on && <g transform={`translate(${cx + 52} ${cy + 52}) scale(${back(sel)})`}><circle r={24} fill="#4a8cff" /><path d="M-10 0 L-2 8 L12 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>}
            <T x={cx} y={cy + 100} size={28} color="#e8e6f0" w={700}>{n}</T>
          </g>
        );
      })}
      <g transform={`translate(${X} ${Y + 420}) scale(${1 - 0.06 * Math.sin(clamp01(send) * Math.PI)})`} opacity={0.4 + 0.6 * smooth(sel)}>
        <rect x={-230} y={-48} width={460} height={96} rx={48} fill="#2f7bff" />
        <T x={0} y={2} size={40}>Enviar</T>
      </g>
      {/* dedo */}
      <g transform={`translate(${fx} ${fy}) rotate(-24)`}>
        <rect x={-46} y={0} width={92} height={700} rx={46} fill="#e9b394" />
        <ellipse cx={0} cy={26} rx={30} ry={20} fill="#f6d2bf" />
      </g>
    </g>
  );
};

/** libreta con lápiz (para «tomando nota») */
const Notebook: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g transform="translate(0 -500)">
    <rect x={-120} y={-80} width={240} height={170} rx={14} fill="#fdf6e4" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-96} y1={-40 + i * 34} x2={lerp(-96, 96, clamp01(k * 4 - i))} y2={-40 + i * 34} stroke="#4a6cff" strokeWidth={5} strokeLinecap="round" />)}
    <rect x={60 + Math.sin(f / 2) * 10} y={-150} width={22} height={150} rx={8} fill="#ffd23f" transform={`rotate(30 70 -70)`} />
  </g>
);

const scenes: Scene[] = [
  // 1 · gancho: fiesta, el guapo solo y el feo rodeado
  { at: 0, el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 560, y: 1260, z: 0.86 }} b={{ x: 700, y: 1270, z: 0.98 }}>
      <Backdrop f={f} pal={PAL.plum} cy={700} /><Lights f={f} /><Floor />
      <Person x={260} y={G} s={0.78} f={f} look={GUAPO} expr="smug" pose="crossed" />
      <Twinkle x={295} y={1200} r={26 + 10 * Math.sin(f / 3)} rot={f * 4} />
      <Person x={660} y={G} s={0.74} f={f} look={CHICA} expr="laugh" bob={0.7} blush={1} />
      <Person x={1060} y={G + 10} s={0.72} f={f} look={AMIGO} expr="laugh" bob={0.5} />
      <Person x={860} y={G + 20} s={0.8} f={f} look={FEO} expr="laugh" pose="up" bob={1} />
      <Person x={1000} y={G + 40} s={0.74} f={f} look={CHICA2} expr="flirt" bob={0.4} blush={1} flip />
      <Hearts f={f} t0={c("feo")} x={860} y={1000} n={6} />
    </Svg>
  ) },
  // 2 · … ¿que tú? — el guapo, solo
  { at: c("tú", 2) - 2, el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 300, y: 1180, z: 1.45 }} b={{ x: 300, y: 1170, z: 1.55 }}>
      <Backdrop f={f} pal={PAL.night} cy={700} seed={4} /><Floor color="120,160,255" />
      <Person x={300} y={G} s={0.78} f={f} look={GUAPO} expr="sad" pose="down" eyes={1} />
    </Svg>
  ) },
  // 3 · el físico abre la puerta
  { at: c("Porque"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1200, z: 0.9 }} b={{ x: 560, y: 1180, z: 1.0 }}
      over={<Term x={260} y={620} tx={300} ty={900} text="el físico" color="#ffd26a" k={prog(f, c("físico"), 10)} />}>
      <Backdrop f={f} pal={PAL.plum} cy={700} seed={2} /><Floor />
      <Door x={680} y={G} o={prog(f, c("abre"), 14)} />
      <Person x={300} y={G} s={0.8} f={f} look={GUAPO} expr="smug" pose={f >= c("abre") ? "point" : "hips"} />
      <Twinkle x={340} y={1170} r={24 + 8 * Math.sin(f / 3)} rot={f * 4} />
    </Svg>
  ) },
  // 4 · …pero no es lo que hace que alguien se quede
  { at: c("pero"), el: (f, l, d) => {
    const leave = smooth(prog(f, c("se quede"), 26));
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1200, z: 0.95 }} b={{ x: 560, y: 1200, z: 1.02 }}>
        <Backdrop f={f} pal={PAL.plum} cy={700} seed={2} /><Floor />
        <Door x={680} y={G} o={1} />
        <Person x={300} y={G} s={0.8} f={f} look={GUAPO} expr={leave > 0.3 ? "shock" : "smug"} pose="hips" />
        <Person x={lerp(700, 1300, leave)} y={G} s={0.76} f={f} look={CHICA} expr={f >= c("alguien") ? "bored" : "smile"} bob={leave > 0 ? 1 : 0} flip={leave > 0} />
      </Svg>
    );
  } },
  // 5 · el guapo impone
  { at: c("El guapo"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 0.95 }} b={{ x: 540, y: 1120, z: 1.08 }}
      over={<Pill x={540} y={620} big="impone" k={prog(f, c("impone"), 10)} size={84} color="#ffd26a" />}>
      <Backdrop f={f} pal={PAL.night} cy={600} seed={6} />
      <Glow x={540} y={900} r={700} color="150,180,255" k={0.5} />
      <path d="M380 300 L700 300 L900 1720 L180 1720 Z" fill="rgba(200,220,255,0.10)" />
      <Floor color="150,180,255" />
      <rect x={340} y={1600} width={400} height={140} rx={24} fill="#3a3460" />
      <rect x={320} y={1580} width={440} height={40} rx={20} fill="#5a5290" />
      <Person x={540} y={1590} s={0.84} f={f} look={GUAPO} expr="smug" pose="crossed" />
      <Twinkle x={585} y={1015} r={30 + 10 * Math.sin(f / 3)} rot={f * 4} />
      <Sparks f={f} x={540} y={1300} spread={360} n={16} color="200,220,255" />
    </Svg>
  ) },
  // 6 · mucha gente ni se le acerca, por miedo a que la rechace
  { at: c("Mucha"), el: (f, l, d) => {
    const walk = smooth(prog(f, c("Mucha"), 30)), turn = f >= c("rechace") - 4;
    const away = smooth(prog(f, c("rechace") - 4, 24));
    return (
      <Svg local={l} dur={d} a={{ x: 600, y: 1200, z: 0.92 }} b={{ x: 640, y: 1200, z: 1.0 }}
        over={<Term x={820} y={1880 - 160} tx={820} ty={1500} text="miedo al rechazo" color="#ff8aa8" k={prog(f, c("miedo"), 12)} />}>
        <Backdrop f={f} pal={PAL.plum} cy={700} seed={8} /><Floor />
        <Person x={260} y={G} s={0.8} f={f} look={GUAPO} expr="smug" pose="crossed" />
        <Person x={lerp(1200, 820, walk) + away * 400} y={G} s={0.76} f={f} look={CHICA} expr={turn ? "sad" : "smile"} bob={walk < 1 || away > 0 ? 1 : 0} flip={!turn} />
        <GBubble x={860} y={680} w={300} h={200} k={prog(f, c("miedo"), 10) * (1 - away)} tx={840} ty={860} think>
          <g transform="translate(800 700) scale(0.42)"><Head look={GUAPO} f={f} expr="smug" /></g>
          <path d="M880 650 L950 720 M950 650 L880 720" stroke="#ff4a6a" strokeWidth={16} strokeLinecap="round" />
        </GBubble>
      </Svg>
    );
  } },
  // 7 · al otro le hablan sin miedo
  { at: c("Al otro"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 560, y: 1200, z: 1.0 }} b={{ x: 560, y: 1190, z: 1.06 }}>
      <Backdrop f={f} pal={PAL.amber} cy={700} seed={3} /><Lights f={f} y={520} /><Floor color="255,200,120" />
      <Person x={360} y={G} s={0.8} f={f} look={FEO} expr="grin" pose="down" />
      <Person x={760} y={G} s={0.76} f={f} look={CHICA} expr="talk" pose="wave" flip blush={0.8} />
      <GBubble x={820} y={720} w={300} h={130} k={prog(f, c("hablan"), 10)} tx={790} ty={880}><T x={820} y={722} size={60}>¡Hola!</T></GBubble>
    </Svg>
  ) },
  // 8 · y él se lo curra: hace reír, escucha y pregunta
  { at: c("y él"), el: (f, l, d) => {
    const r = f >= c("reír"), e = f >= c("escucha"), p = f >= c("pregunta");
    return (
      <Svg local={l} dur={d} a={{ x: 560, y: 1220, z: 0.98 }} b={{ x: 560, y: 1200, z: 1.1 }}
        over={<>
          <Pill x={250} y={640} big="hace reír" k={prog(f, c("reír"), 10)} size={46} color="#ffd26a" />
          <Pill x={560} y={640} big="escucha" k={prog(f, c("escucha"), 10)} size={46} color="#8fd8ff" />
          <Pill x={850} y={640} big="pregunta" k={prog(f, c("pregunta"), 10)} size={46} color="#c8ff5a" />
        </>}>
        <Backdrop f={f} pal={PAL.amber} cy={700} seed={5} /><Lights f={f} y={520} /><Floor color="255,200,120" />
        <Person x={360} y={G} s={0.8} f={f} look={FEO} expr={p ? "talk" : e ? "smile" : "talk"} pose={p ? "talk" : e ? "ear" : "talk"} />
        <Person x={760} y={G} s={0.76} f={f} look={CHICA} expr={r && !e ? "laugh" : p ? "think" : e ? "talk" : "smile"} flip blush={1} bob={r && !e ? 0.8 : 0} />
        {p && <GBubble x={420} y={780} w={150} h={150} k={prog(f, c("pregunta"), 8)} tx={400} ty={920}><T x={420} y={786} size={100} color="#c8ff5a">?</T></GBubble>}
        <Hearts f={f} t0={c("reír")} x={760} y={900} n={5} />
      </Svg>
    );
  } },
  // 9 · pero hay algo más curioso
  { at: c("Pero hay"), el: (f, l, d) => (
    <>
      <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1 }}><Backdrop f={f} pal={PAL.plum} seed={9} /><Sparks f={f} x={540} y={1150} spread={260} n={18} /></Svg>
      <BigQ f={f} local={l} />
    </>
  ) },
  // 10 · un estudio de la Universidad de Texas
  { at: c("Un estudio"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 0.95 }} b={{ x: 540, y: 1056, z: 1.04 }}
      over={<>
        <Pill x={540} y={1500} big="Universidad de Texas" k={prog(f, c("Universidad"), 10)} size={54} color="#8fd8ff" />
        <Pill x={540} y={1620} big="Hunt, Eastwick y Finkel" small="2015" k={prog(f, c("Texas") + 6, 10)} size={38} />
      </>}>
      <Backdrop f={f} pal={PAL.night} seed={10} />
      <Glow x={540} y={1000} r={430} color="120,170,255" k={0.7} />
      <circle cx={540} cy={1000} r={300} fill="#1c2244" stroke="#6a8cff" strokeWidth={10} />
      <defs><clipPath id="fe-circ"><circle cx={540} cy={1000} r={290} /></clipPath></defs>
      <g clipPath="url(#fe-circ)"><Person x={540} y={1850} s={1.1} f={f} look={CIENT} expr="smile" pose="down" /></g>
    </Svg>
  ) },
  // 11 · cuanto más tiempo se conocía una pareja antes de empezar a salir
  { at: c("cuanto"), el: (f, l, d) => {
    const t = smooth(prog(f, c("tiempo"), 60));
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1160, z: 0.92 }} b={{ x: 540, y: 1160, z: 1.0 }}
        over={<>
          <Pill x={200} y={1720} big="amigos" k={prog(f, c("conocía"), 10)} size={40} color="#8fd8ff" />
          <Pill x={880} y={1720} big="pareja" k={prog(f, c("salir"), 10)} size={40} color="#ff8aa8" />
        </>}>
        <Backdrop f={f} pal={PAL.teal} cy={700} seed={11} /><Floor color="120,255,210" y={1560} />
        <Person x={lerp(360, 440, t)} y={1560} s={0.72} f={f} look={FEO} expr={f >= c("salir") ? "grin" : "talk"} />
        <Person x={lerp(760, 650, t)} y={1560} s={0.68} f={f} look={CHICA} expr={f >= c("salir") ? "flirt" : "laugh"} flip blush={lerp(0.5, 1.2, t)} />
        {/* línea del tiempo */}
        <rect x={140} y={1640} width={800} height={14} rx={7} fill="rgba(255,255,255,0.12)" />
        <rect x={140} y={1640} width={800 * t} height={14} rx={7} fill="#8fd8ff" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={140 + i * 100} cy={1647} r={10} fill={i / 8 <= t ? "#ffffff" : "rgba(255,255,255,0.2)"} />)}
        {f >= c("salir") && <Hearts f={f} t0={c("salir")} x={545} y={900} n={4} spread={90} />}
      </Svg>
    );
  } },
  // 12 · menos se parecían en lo guapos que eran
  { at: c("menos"), el: (f, l, d) => {
    const k = prog(f, c("parecían"), 20);
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1150, z: 0.86 }} b={{ x: 540, y: 1140, z: 0.92 }}
        over={<>
          <Pill x={270} y={1700} big="recién conocidos" k={prog(f, c("menos"), 10)} size={34} />
          <Pill x={810} y={1700} big="amigos de antes" k={prog(f, c("menos") + 6, 10)} size={34} color="#8fd8ff" />
          <Term x={540} y={560} tx={540} ty={760} text="atractivo" color="#ffd26a" k={prog(f, c("guapos"), 10)} />
        </>}>
        <Backdrop f={f} pal={PAL.plum} cy={700} seed={12} /><Floor y={1600} />
        <line x1={540} y1={700} x2={540} y2={1600} stroke="rgba(255,255,255,0.15)" strokeWidth={4} strokeDasharray="10 14" />
        <Person x={170} y={1600} s={0.6} f={f} look={GUAPO} expr="smug" />
        <Person x={370} y={1600} s={0.58} f={f} look={CHICA2} expr="smile" flip />
        <Meter x={170} y={980} v={0.85} k={k} /><Meter x={370} y={990} v={0.82} k={k} />
        <Person x={710} y={1600} s={0.6} f={f} look={FEO} expr="grin" />
        <Person x={910} y={1600} s={0.58} f={f} look={CHICA} expr="laugh" flip blush={1} />
        <Meter x={710} y={980} v={0.35} k={k} /><Meter x={910} y={990} v={0.88} k={k} />
      </Svg>
    );
  } },
  // 13 · con el trato, el físico pesa cada vez menos
  { at: c("Con el trato"), el: (f, l, d) => {
    const a = lerp(-18, 20, smooth(prog(f, c("trato") + 6, 50)));
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 0.92 }} b={{ x: 540, y: 1080, z: 1.0 }}
        over={<Pill x={810} y={520} big="trato" k={prog(f, c("trato"), 10)} size={56} color="#ff8aa8" />}>
        <Backdrop f={f} pal={PAL.plum} cy={700} seed={13} />
        <Scale x={540} y={980} a={a} f={f} />
      </Svg>
    );
  } },
  // 14 · ¿y de verdad cuenta tanto el humor?
  { at: c("¿Y de verdad"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1200, z: 1.1 }} b={{ x: 540, y: 1180, z: 1.2 }}>
      <Backdrop f={f} pal={PAL.night} cy={700} seed={14} /><Floor color="120,160,255" />
      <Person x={540} y={G} s={0.82} f={f} look={GUAPO} expr="think" pose="chin" />
      <GBubble x={760} y={700} w={260} h={120} k={prog(f, c("humor"), 10)} tx={640} ty={860} think><T x={760} y={704} size={50} color="#ffd26a">¿humor?</T></GBubble>
    </Svg>
  ) },
  // 15 · sí: lo que se busca en pareja
  { at: c("Sí"), el: (f, l, d) => {
    const rows = ["Amabilidad", "Sentido del humor", "Inteligencia"];
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1060, z: 0.96 }} b={{ x: 540, y: 1060, z: 1.04 }}
        over={<Pill x={540} y={600} big="sí" k={prog(f, c("Sí"), 8) * (1 - prog(f, c("Cuando"), 6))} size={120} color="#c8ff5a" />}>
        <Backdrop f={f} pal={PAL.night} seed={15} />
        {f >= c("Cuando") - 4 && <g opacity={smooth(prog(f, c("Cuando") - 4, 10))}>
          <rect x={150} y={640} width={780} height={760} rx={50} fill="rgba(24,20,36,0.85)" stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
          <T x={540} y={730} size={40} color="#8d939b" w={700}>Lo que se busca en pareja</T>
          {rows.map((r, i) => {
            const k = prog(f, c("Cuando") + 4 + i * 8, 10), hi = i === 1 && f >= c("humor", 2);
            return (
              <g key={r} opacity={clamp01(k * 2)}>
                {hi && <><rect x={190} y={840 + i * 170} width={700} height={130} rx={30} fill="rgba(74,140,255,0.28)" stroke="#4a8cff" strokeWidth={5} /><Glow x={540} y={905 + i * 170} r={300} color="90,150,255" k={0.4} /></>}
                <circle cx={270} cy={905 + i * 170} r={36} fill={hi ? "#4a8cff" : "#2e7a4a"} />
                <path d={`M252 ${905 + i * 170} L266 ${920 + i * 170} L290 ${890 + i * 170}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <text x={340} y={905 + i * 170} fontFamily={GF} fontWeight={800} fontSize={52} fill={hi ? "#ffffff" : "#c9c6d6"} dominantBaseline="middle">{r}</text>
              </g>
            );
          })}
        </g>}
      </Svg>
    );
  } },
  // 16 · hacer reír a alguien… a gusto contigo
  { at: c("Hacer"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 560, y: 1200, z: 0.98 }} b={{ x: 560, y: 1180, z: 1.1 }}
      over={<Pill x={540} y={620} big="a gusto" k={prog(f, c("gusto"), 10)} size={70} color="#ff8aa8" />}>
      <Backdrop f={f} pal={PAL.amber} cy={700} seed={16} /><Lights f={f} y={520} /><Floor color="255,200,120" />
      <Person x={380} y={G} s={0.8} f={f} look={FEO} expr="laugh" pose="up" bob={0.8} />
      <Person x={740} y={G} s={0.76} f={f} look={CHICA} expr="laugh" flip blush={1.2} bob={0.8} />
      <Hearts f={f} t0={c("Hacer")} x={560} y={900} n={7} spread={200} />
      <Sparks f={f} x={560} y={1200} spread={360} n={14} color="255,200,160" />
    </Svg>
  ) },
  // 17 · sígueme
  { at: c("Sígueme"), el: (f, l, d) => (
    <>
      <Svg local={l} dur={d} a={{ x: 540, y: 1056, z: 1 }}><Backdrop f={f} pal={PAL.plum} seed={17} /><Sparks f={f} x={540} y={1150} spread={300} n={16} /></Svg>
      <FollowBtn local={l} press={c("porqués") - c("Sígueme")} />
    </>
  ) },
  // 18 · compártelo con tu amigo el guapo
  { at: c("Y compártelo"), el: (f, l, d) => {
    const fs = c("guapo", 2), fe = c("para") + 2;
    const tapSel = prog(f, fs - 2, 6), tapSend = prog(f, fe, 6);
    const fx = f < fs ? lerp(900, 560, smooth(prog(f, c("Y compártelo"), 14))) : f < fe - 6 ? lerp(560, 600, smooth(prog(f, fs + 4, 10))) : 600;
    const fy = f < fs ? lerp(1900, 860, smooth(prog(f, c("Y compártelo"), 14))) : f < fe - 6 ? lerp(860, 1480, smooth(prog(f, fs + 4, 10))) : 1480;
    return (
      <Svg local={l} dur={d} a={{ x: 540, y: 1100, z: 0.9 }} b={{ x: 540, y: 1100, z: 0.95 }}>
        <Backdrop f={f} pal={PAL.night} seed={18} />
        <SharePhone f={f} sel={tapSel} send={tapSend} fx={fx} fy={fy} />
      </Svg>
    );
  } },
  // 19 · para que vaya tomando nota
  { at: c("vaya"), el: (f, l, d) => (
    <Svg local={l} dur={d} a={{ x: 540, y: 1180, z: 1.15 }} b={{ x: 540, y: 1160, z: 1.25 }}
      over={<Pill x={540} y={600} big="tomando nota" k={prog(f, c("nota"), 8)} size={60} color="#ffd26a" />}>
      <Backdrop f={f} pal={PAL.night} cy={700} seed={19} /><Floor color="120,160,255" />
      <Person x={540} y={G} s={0.84} f={f} look={GUAPO} expr="think" pose="write" eyes={0}>
        <Notebook f={f} k={prog(f, c("vaya"), 40)} />
      </Person>
    </Svg>
  ) },
];

export const Feo: React.FC = () => <GlowShort scenes={scenes} total={FEO_TOTAL} words={WS} sel={[["feo"], ["impone"], ["Texas"], ["humor", 2]]} audio="glow/feo.wav" />;
