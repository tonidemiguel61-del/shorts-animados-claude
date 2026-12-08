// «¿Por qué se contagian los bostezos?» · curiosidades 2D (plantilla c2d). Escenas ancladas a palabras de la voz.
import React from "react";
import WORDS from "./palabras.json";
import { FPS, W, H, Word, makeCue, Bg, Scene, Person, PersonDef, CAST, blinkAt, Card, Stamp, BigNumber, smooth, easeOut, lerp, wob, clamp01, SceneDef, talker, C2DShort } from "../c2d/kit";

const words = WORDS as Word[];
const cue = makeCue(words);
const talk = talker(words);
export const TOTAL = Math.ceil((words[words.length - 1].end + 1.2) * FPS);
const KEYS = ["bostezas", "oír", "pensar", "leer", "mitad", "oxígeno.", "no:", "igual.", "pegas.", "familia", "amigos", "desconocidos.", "empatía:", "perros", "bien.", "comentarios."];
const S = (text: string, n: number, render: SceneDef["render"]): SceneDef => ({ at: cue(text, n), render });
const LU = CAST.lu;

/** bostezo: 0..1..0 en ~1,6 s a partir de t (s) */
const yawnAmt = (t: number) => (t <= 0 || t > 1.8 ? 0 : Math.sin(Math.PI * clamp01(t / 1.8)) ** 0.7);
/** busto que bosteza cuando y > 0.3 */
const Yawner: React.FC<{ d: PersonDef; y: number; f: number; seed: number; style: React.CSSProperties; look?: number; over?: React.ReactNode }> = ({ d, y, f, seed, style, look = 0, over }) => (
  <Person d={d} expr={y > 0.3 ? "yawn" : "smile"} blink={blinkAt(f, seed)} tilt={-8 * y} lookY={-0.4 * y} look={look} style={style} over={over} />
);

// ---------------- dibujos ----------------
const Dog: React.FC<{ x: number; y: number; s?: number; yawn: number; f: number }> = ({ x, y, s = 1, yawn, f }) => (
  <svg viewBox="-260 -260 520 560" style={{ position: "absolute", left: x - 260 * s, top: y - 260 * s, width: 520 * s, height: 560 * s, overflow: "visible" }}>
    <g transform={`rotate(${-8 * yawn})`}>
      <path d="M-150 300 Q-160 150 0 140 Q160 150 150 300 Z" fill="#c98a4a" />
      <ellipse cx={0} cy={0} rx={170} ry={155} fill="#d99a58" />
      <path d={`M-150 -90 Q-260 ${-20 + wob(f, 0.5, 8)} -210 140 Q-150 120 -120 -20 Z`} fill="#8a5a30" />
      <path d={`M150 -90 Q260 ${-20 + wob(f, 0.5, 8, 1)} 210 140 Q150 120 120 -20 Z`} fill="#8a5a30" />
      <ellipse cx={0} cy={70} rx={100} ry={80} fill="#f2d2a8" />
      {yawn > 0.3 ? <g><path d="M-62 -30 Q-40 -44 -18 -30" stroke="#2a1a10" strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M18 -30 Q40 -44 62 -30" stroke="#2a1a10" strokeWidth={9} fill="none" strokeLinecap="round" /></g>
        : <g><circle cx={-45} cy={-30} r={20} fill="#2a1a10" /><circle cx={45} cy={-30} r={20} fill="#2a1a10" /><circle cx={-39} cy={-36} r={6} fill="#fff" /><circle cx={51} cy={-36} r={6} fill="#fff" /></g>}
      <ellipse cx={0} cy={30} rx={32} ry={22} fill="#2a1a10" />
      <ellipse cx={0} cy={110 + 30 * yawn} rx={30 + 25 * yawn} ry={8 + 60 * yawn} fill="#7a2335" />
      {yawn > 0.3 && <ellipse cx={0} cy={150 + 40 * yawn} rx={24} ry={20} fill="#ff8a9a" />}
    </g>
  </svg>
);
const Ear: React.FC<{ s: number }> = ({ s }) => (
  <svg viewBox="-100 -130 200 260" style={{ width: 200 * s, height: 260 * s }}>
    <path d="M40 110 Q-80 120 -70 -20 Q-60 -120 20 -120 Q90 -118 80 -30 Q74 20 30 40 Q0 60 40 110 Z" fill="#f4cdb0" />
    <path d="M30 -70 Q-20 -60 -10 0 Q0 30 30 10" stroke="#d59f80" strokeWidth={14} fill="none" strokeLinecap="round" />
  </svg>
);
const Cloud: React.FC<{ s: number; f: number }> = ({ s, f }) => (
  <svg viewBox="-160 -110 320 220" style={{ width: 320 * s, height: 220 * s }}>
    <g fill="#fff">{[[-80, 0, 70], [0, -30, 85], [80, 0, 70], [-30, 40, 60], [40, 40, 60]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
    <ellipse cx={0} cy={5} rx={40} ry={20 + 18 * Math.abs(Math.sin(f * 0.08))} fill="#7a2335" />
  </svg>
);
const Stopwatch: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <svg viewBox="-110 -140 220 250" style={{ position: "absolute", left: x - 110, top: y - 140, width: 220, height: 250 }}>
    <rect x={-22} y={-138} width={44} height={30} rx={8} fill="#2a2340" />
    <circle cx={0} cy={0} r={100} fill="#fff" stroke="#2a2340" strokeWidth={14} />
    <path d={`M0 0 L${70 * Math.sin(t * 2)} ${-70 * Math.cos(t * 2)}`} stroke="#e8414b" strokeWidth={10} strokeLinecap="round" />
    <circle cx={0} cy={0} r={10} fill="#2a2340" />
  </svg>
);
const O2: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg viewBox="-110 -330 220 660" style={{ position: "absolute", left: x - 110, top: y - 330, width: 220, height: 660 }}>
    <rect x={-90} y={-250} width={180} height={560} rx={90} fill="#3fa9f5" />
    <rect x={-40} y={-320} width={80} height={80} rx={14} fill="#8a96a8" />
    <rect x={-70} y={-40} width={140} height={120} rx={20} fill="#fff" />
    <text x={0} y={45} textAnchor="middle" fontSize={78} fontWeight={900} fill="#1f6fb5" fontFamily="sans-serif">O₂</text>
  </svg>
);
const MIX: PersonDef[] = [CAST.dani, CAST.ana, CAST.sara, LU, CAST.dani, CAST.ana, CAST.sara, LU, CAST.ana, CAST.dani];

// ---------------- escenas ----------------
const SCENES: SceneDef[] = [
  // 1 · el reto
  S("Apuesto", 1, (f, d, F) => (
    <Bg top="#c9b8f0" bottom="#7c64cf">
      <Scene f={f} dur={d} zoom={[1.0, 1.1]} origin="50% 55%">
        <Person d={LU} expr="chill" talk={talk(F)} look={0} blink={blinkAt(f, 1)} arm="point" style={{ position: "absolute", left: 90, top: 700, width: 900 }} />
        <Stopwatch x={860} y={620} t={f / FPS} />
      </Scene>
    </Bg>
  )),
  // 2 · ni siquiera hace falta verlo: oírlo, pensarlo, leerlo
  S("Y no hace", 1, (f, d, F) => {
    const a = cue("oír"), b = cue("pensar"), c = cue("leer");
    const pop = (t: number) => (t <= 0 ? 0 : easeOut(t / 8));
    return (
      <Bg top="#ffe7c2" bottom="#f7b27a">
        <Scene f={f} dur={d}>
          <div style={{ position: "absolute", left: 150, top: 520, transform: `scale(${pop(F - a)})`, transformOrigin: "160px 210px" }}><Ear s={1.6} /></div>
          <div style={{ position: "absolute", left: 480, top: 560, transform: `scale(${pop(F - b)})`, transformOrigin: "260px 180px" }}><Cloud s={1.6} f={F} /></div>
          <BigNumber x={W / 2} y={1150} text="BOSTEZO" size={170} color="#fff" t={(F - c - 4) / FPS} />
          <Yawner d={LU} y={yawnAmt((F - c - 30) / FPS)} f={f} seed={2} style={{ position: "absolute", left: 190, top: 1260, width: 700 }} />
        </Scene>
      </Bg>
    );
  }),
  // 3 · más o menos la mitad
  S("Más o menos", 1, (f, d, F) => {
    const m = cue("mitad");
    return (
      <Bg top="#bfe9dc" bottom="#58b9a0">
        <Scene f={f} dur={d}>
          {MIX.map((p, i) => {
            const row = Math.floor(i / 5), col = i % 5, yawns = [0, 2, 3, 6, 8].includes(i);
            const tt = (F - (m - 12) - [0, 2, 3, 6, 8].indexOf(i) * 7) / FPS;
            return <Yawner key={i} d={p} y={yawns ? Math.max(yawnAmt(tt), tt > 0.9 ? 0.6 : 0) : 0} f={f} seed={20 + i} style={{ position: "absolute", left: -10 + col * 216, top: 760 + row * 420, width: 230 }} />;
          })}
          <BigNumber x={W / 2} y={1700} text="≈ 50 %" sub="de los adultos" size={150} t={(F - m) / FPS} />
        </Scene>
      </Bg>
    );
  }),
  // 4 · el mito del oxígeno
  S("Durante años", 1, (f, d, F) => {
    const no = cue("Pues"), exp = cue("experimento,"), ig = cue("igual.");
    const mask = F >= exp;
    return (
      <Bg top="#dff1ff" bottom="#9ccbea">
        <Scene f={f} dur={d}>
          <O2 x={200} y={1150} />
          {mask && <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><path d="M250 880 Q330 700 520 1180" stroke="#8a96a8" strokeWidth={18} fill="none" /></svg>}
          <Yawner d={CAST.dani} y={F >= ig ? Math.max(yawnAmt((F - ig) / FPS + 0.3), 0) : 0} f={f} seed={3} style={{ position: "absolute", left: 380, top: 820, width: 640 }}
            over={mask ? <g opacity={0.85}><ellipse cx={200} cy={318} rx={60} ry={50} fill="#dff1ff" stroke="#8a96a8" strokeWidth={8} /><path d="M140 300 L80 250 M260 300 L320 250" stroke="#2a2340" strokeWidth={6} /></g> : null} />
          {F < no && <Card x={W / 2} y={600} w={760} h={130} rot={-2}><div style={{ fontSize: 60, textAlign: "center", lineHeight: "130px" }}>¿FALTA DE OXÍGENO?</div></Card>}
          <Stamp x={W / 2} y={600} text="MITO" t={(F - no) / FPS} color="#e8414b" rot={-8} size={120} />
        </Scene>
      </Bg>
    );
  }),
  // 5 · a quién se lo pegas: familia y amigos > desconocidos
  S("Lo curioso", 1, (f, d, F) => {
    const est = cue("Un estudio"), con = cue("el bostezo se"), fam = cue("familia"), des = cue("desconocidos.");
    const ringsOn = F >= con;
    const ring = [CAST.dani, CAST.ana, CAST.sara, CAST.dani, CAST.ana, CAST.sara, CAST.dani, CAST.ana];
    return (
      <Bg top="#ffd9a0" bottom="#f59a6b">
        <Scene f={f} dur={d} zoom={[1.0, 1.04]}>
          {!ringsOn ? (
            <>
              <Person d={LU} expr="smile" talk={talk(F)} blink={blinkAt(f, 4)} look={0.3} style={{ position: "absolute", left: 140, top: 820, width: 800 }} />
              {F >= est && <Card x={W / 2} y={620} w={760} h={240} rot={-2}><div style={{ textAlign: "center", paddingTop: 28 }}><div style={{ fontSize: 96 }}>109 personas</div><div style={{ fontSize: 60, color: "#7a6a90" }}>observadas 1 año</div></div></Card>}
            </>
          ) : (
            <>
              <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
                {[470, 330, 190].map((r, i) => <circle key={i} cx={540} cy={1130} r={r * smooth((F - con) / 12 - i * 0.15)} fill={["#f5c79a", "#f9d9b6", "#ffe9d2"][i]} />)}
              </svg>
              <Yawner d={LU} y={F >= fam ? Math.max(yawnAmt((F - fam) / FPS), 0.0) : 0} f={f} seed={5} style={{ position: "absolute", left: 410, top: 990, width: 260 }} />
              {ring.map((p, i) => {
                const a = (i / ring.length) * Math.PI * 2 - Math.PI / 2, inner = i % 2 === 0, r = inner ? 260 : 420;
                const y = inner ? yawnAmt((F - fam - 6 - i * 3) / FPS) : 0;
                return <Yawner key={i} d={p} y={y} f={f} seed={30 + i} style={{ position: "absolute", left: 540 + r * Math.cos(a) - 92, top: 1130 + r * Math.sin(a) - 130, width: 185 }} />;
              })}
              {F >= fam && <Card x={W / 2} y={560} w={600} h={110} rot={-2} color="#fff3c4"><div style={{ fontSize: 54, textAlign: "center", lineHeight: "110px" }}>FAMILIA Y AMIGOS</div></Card>}
              <Stamp x={W / 2} y={1720} text="DESCONOCIDOS: NO" t={(F - des) / FPS} color="#5a4a7a" rot={3} size={66} />
            </>
          )}
        </Scene>
      </Bg>
    );
  }),
  // 6 · empatía
  S("Muchos científicos", 1, (f, d, F) => {
    const em = cue("empatía:"), mas = cue("más fácil");
    return (
      <Bg top="#ffc9d6" bottom="#f27a98">
        <Scene f={f} dur={d}>
          <Yawner d={LU} y={yawnAmt((F - mas) / FPS)} f={f} seed={6} look={0.5} style={{ position: "absolute", left: -60, top: 980, width: 620 }} />
          <Yawner d={CAST.ana} y={yawnAmt((F - mas - 10) / FPS)} f={f} seed={7} look={-0.5} style={{ position: "absolute", left: 520, top: 980, width: 620 }} />
          <BigNumber x={W / 2} y={900} text="♥" size={260} color="#e8414b" t={(F - em) / FPS} />
          <Stamp x={W / 2} y={620} text="EMPATÍA" t={(F - em) / FPS - 0.2} color="#b0204a" rot={-6} size={110} />
        </Scene>
      </Bg>
    );
  }),
  // 7 · hasta los perros
  S("Y no solo", 1, (f, d, F) => {
    const pe = cue("persona."), al = cue("al ver");
    return (
      <Bg top="#d8f0c0" bottom="#8cc46a">
        <Scene f={f} dur={d}>
          <Yawner d={CAST.dani} y={yawnAmt((F - al) / FPS + 0.2)} f={f} seed={8} look={0.5} style={{ position: "absolute", left: -40, top: 860, width: 600 }} />
          <Dog x={780} y={1320} s={1.05} yawn={yawnAmt((F - pe) / FPS)} f={F} />
          {F < al && <BigNumber x={780} y={760} text="?" size={160} color="#fff" t={(F - cue("perros")) / FPS} />}
        </Scene>
      </Bg>
    );
  }),
  // 8 · si has bostezado, este vídeo te cae bien
  S("Así que si", 1, (f, d, F) => {
    const b = cue("bien.");
    return (
      <Bg top="#ffd9a0" bottom="#f59a6b">
        <Scene f={f} dur={d}>
          <Person d={LU} expr={F >= b ? "wink" : "grin"} talk={F >= b ? 0 : talk(F)} blink={blinkAt(f, 9)} arm="point" style={{ position: "absolute", left: 90, top: 720, width: 900 }} />
          {F >= b && [0, 1, 2].map((i) => <BigNumber key={i} x={220 + i * 320} y={640 - (i % 2) * 70} text="♥" size={120} color="#e8414b" t={(F - b) / FPS - i * 0.1} />)}
        </Scene>
      </Bg>
    );
  }),
  // 9 · comentarios + compártelo (y el presentador acaba bostezando)
  S("Dímelo", 1, (f, d, F) => {
    const lines = ["¡He bostezado 3 veces!", "Yo aguanté 😎", "Bostecé en el segundo 2"];
    const pg = cue("pegas.", 2);
    return (
      <Bg top="#c9b8f0" bottom="#8a74d8">
        <Scene f={f} dur={d}>
          {lines.map((l, i) => { const t = (f - 4 - i * 9) / 8; return t <= 0 ? null : <Card key={i} x={i % 2 ? 600 : 500} y={560 + i * 150} w={760} h={110} rot={i % 2 ? 1.5 : -1.5} s={easeOut(t)} color="#fff"><div style={{ fontSize: 54, lineHeight: "110px", paddingLeft: 40 }}>{l}</div></Card>; })}
          <Yawner d={LU} y={yawnAmt((F - pg) / FPS + 0.1)} f={f} seed={10} style={{ position: "absolute", left: 120, top: 1080, width: 700 }} />
          <BigNumber x={900} y={1180} text="➤" size={170} color="#fff" t={(F - cue("compártelo,")) / FPS} />
        </Scene>
      </Bg>
    );
  }),
];

export const Bostezo: React.FC = () => <C2DShort scenes={SCENES} words={words} keys={KEYS} total={TOTAL} audio="bostezo/mezcla.wav" />;
void H; void lerp;
