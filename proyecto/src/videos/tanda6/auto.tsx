// Motor «por especificación» de la serie «¿Por qué pasa…?» (estilo explainer).
// Cada vídeo es un JSON (tanda6/auto/<id>.json) que genera plantillas/porque/lote.py a partir de specs.py:
// escenas ya en cuadros, elementos (emoji, tarjetas, bocadillos, comparaciones…) con su cuadro de aparición.
import React from "react";
import { ExplainerShort, Scene, Hero, HeroP, Card, Bubble, Sparkle, Shadow, C, RF, back, clamp01, lerp, hash, Word } from "./explainer";
import { Dark, Follow, Store, Shop } from "./Precios";
import { House, DoorPost, FLOOR as HFLOOR } from "./Puerta";
import { Split, Section, Body, Hud, Item } from "./extras";

type Pose = "idle" | "point" | "think" | "shock" | "happy" | "walk" | "sad" | "lie" | "none";
type El =
  | { k: "prop"; t: number; e: string; x: number; y: number; s: number; anim?: string }
  | { k: "card"; t: number; text: string; x: number; y: number; w: number; size: number; bg: string; color: string; rot: number; stamp?: boolean }
  | { k: "bubble"; t: number; text: string; x: number; y: number; tx: number; ty: number; think: boolean; size: number }
  | { k: "big"; t: number; text: string; x: number; y: number; size: number; color: string; rot: number }
  | { k: "compare"; t: number; t2: number; l: { e: string; label: string }; r: { e: string; label: string }; win: "l" | "r"; y: number }
  | { k: "arrow"; t: number; x1: number; y1: number; x2: number; y2: number; color: string }
  | { k: "split"; t: number; y: number; title?: string; items: Item[] }
  | { k: "section"; t: number; y: number; title?: string; shell?: string; items: Item[] }
  | { k: "body"; t: number; view: string; x: number; y: number; s: number; items: Item[] }
  | { k: "hud"; t: number; y: number; title: string; from: number; to: number; dur: number; bar: string; items: Item[] };
type AScene = { at: number; end: number; part: string; bg: string; zoom?: number; hero?: { pose: Pose; x: number; x2?: number; shirt?: string; s?: number }; friend?: { pose: Pose; x: number }; els: El[]; qm?: boolean; tap?: number };
export type AData = { id: string; total: number; words: Word[]; keys: string[]; scenes: AScene[]; audio: string; series?: string };

// ---------- fondos ----------
const floorOf = (bg: string) => ({ store: 1720, house: HFLOOR + 40, shop: 1760, dark: 1640, blue: 1640 } as Record<string, number>)[bg] ?? 1660;
const Win: React.FC<{ x: number; y: number; w: number; h: number; night?: boolean }> = ({ x, y, w, h, night }) => (
  <g><rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={14} fill="#fff" /><rect x={x} y={y} width={w} height={h} rx={8} fill={night ? "#1b2150" : "#8fd3ff"} />
    {night ? <g><circle cx={x + w * 0.7} cy={y + h * 0.3} r={34} fill="#fff6c8" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={x + w * (0.15 + 0.2 * i)} cy={y + h * (0.55 + 0.1 * (i % 2))} r={4} fill="#fff" />)}</g>
      : <path d={`M${x} ${y + h} L${x + w * 0.35} ${y + h * 0.55} L${x + w * 0.6} ${y + h * 0.8} L${x + w * 0.8} ${y + h * 0.6} L${x + w} ${y + h} Z`} fill={C.green} />}
    <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke="#fff" strokeWidth={10} /></g>
);
const Floor: React.FC<{ y?: number; col: string; line?: string }> = ({ y = 1500, col, line }) => (
  <g><rect x={0} y={y} width={1080} height={1920 - y} fill={col} />{line && [...Array(7)].map((_, i) => <path key={i} d={`M0 ${y + 40 + i * 70} H1080`} stroke={line} strokeWidth={4} />)}</g>
);
const Bg: React.FC<{ bg: string; f: number }> = ({ bg, f }) => {
  switch (bg) {
    case "store": return <Store />;
    case "shop": return <Shop />;
    case "house": return <House f={f} />;
    case "dark": return <Dark f={f} />;
    case "darkred": return <Dark f={f} spot={C.red} />;
    case "darkgreen": return <Dark f={f} spot={C.green} />;
    case "cinema": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#3a1626" />
        <rect x={110} y={470} width={860} height={500} rx={10} fill="#fff" opacity={0.12} transform="scale(1.04) translate(-20 -18)" />
        <rect x={120} y={480} width={840} height={480} rx={10} fill="#dfeaff" />
        <rect x={120} y={480} width={840} height={480} rx={10} fill="#8fb4ff" opacity={0.35 + 0.1 * Math.sin(f * 0.2)} />
        <path d="M0 380 Q120 700 60 1300 L0 1300 Z" fill={C.red} /><path d="M1080 380 Q960 700 1020 1300 L1080 1300 Z" fill={C.red} />
        <rect x={0} y={1050} width={1080} height={870} fill="#2a0f1a" />
        {[0, 1].map((r) => [...Array(7)].map((_, i) => <rect key={`${r}-${i}`} x={30 + i * 150 + r * 40} y={1080 + r * 170} width={120} height={150} rx={36} fill={r ? "#b42a3a" : "#8a1f2c"} />))}
      </g>);
    case "casino": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#2a1a4a" />
        {[...Array(18)].map((_, i) => <circle key={i} cx={30 + i * 60} cy={470} r={10} fill={(i + Math.floor(f / 6)) % 2 ? C.yellow : "#ff6ad5"} />)}
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 340} 1000)`}>
          <rect x={-130} y={-360} width={260} height={480} rx={30} fill={[C.red, "#8a5cf0", C.blue][i]} />
          <rect x={-100} y={-300} width={200} height={110} rx={14} fill="#fff" />
          {[0, 1, 2].map((j) => <text key={j} x={-66 + j * 66} y={-225} textAnchor="middle" fontSize={56}>{["🍒", "🔔", "7️⃣", "💎"][(j + i + Math.floor(f / 4)) % 4]}</text>)}
          <circle cx={150} cy={-200} r={20} fill={C.yellow} /><rect x={140} y={-200} width={14} height={120} fill="#c8ccd6" />
        </g>)}
        <rect x={0} y={1150} width={1080} height={770} fill="#6a1a3a" />
        {[...Array(30)].map((_, i) => <path key={i} transform={`translate(${(i % 6) * 200 + (Math.floor(i / 6) % 2) * 100} ${1200 + Math.floor(i / 6) * 150})`} d="M0 -30 L30 0 L0 30 L-30 0 Z" fill="#8a2a4e" />)}
      </g>);
    case "plane": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#eef0f4" />
        <path d="M0 380 Q540 300 1080 380 V620 H0 Z" fill="#d7dbe4" />
        <rect x={0} y={560} width={1080} height={90} fill="#c5cad6" />
        {[0, 1, 2, 3].map((i) => <g key={i}><ellipse cx={150 + i * 260} cy={800} rx={62} ry={84} fill="#c5cad6" /><ellipse cx={150 + i * 260} cy={800} rx={48} ry={68} fill="#8fd3ff" /><ellipse cx={135 + i * 260} cy={780} rx={14} ry={30} fill="#fff" opacity={0.6} /></g>)}
        <Floor y={1300} col="#6b7385" />
        {[...Array(4)].map((_, i) => <g key={i}><rect x={40 + i * 270} y={1010} width={190} height={330} rx={40} fill="#2f6fe0" /><rect x={60 + i * 270} y={1020} width={150} height={60} rx={20} fill="#fff" opacity={0.8} /></g>)}
      </g>);
    case "bathroom": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#d7f0fa" />
        {[...Array(12)].map((_, i) => <path key={i} d={`M0 ${400 + i * 100} H1080`} stroke="#bfe3f2" strokeWidth={6} />)}
        {[...Array(9)].map((_, i) => <path key={`v${i}`} d={`M${i * 120} 400 V1500`} stroke="#bfe3f2" strokeWidth={6} />)}
        <rect x={160} y={560} width={260} height={320} rx={130} fill="#fff" /><rect x={180} y={580} width={220} height={280} rx={110} fill="#b9e4f5" />
        <rect x={600} y={480} width={14} height={900} fill="#9aa6b8" /><path d="M607 470 L607 430 Q700 400 760 440" stroke="#9aa6b8" strokeWidth={14} fill="none" /><circle cx={770} cy={455} r={30} fill="#9aa6b8" />
        {[...Array(6)].map((_, i) => <path key={`d${i}`} d={`M${740 + (i % 3) * 20} ${500 + ((f * 12 + i * 70) % 500)} v30`} stroke="#5ab8f0" strokeWidth={6} strokeLinecap="round" />)}
        <rect x={620} y={1250} width={460} height={260} rx={60} fill="#fff" />
        <Floor y={1500} col="#9fc6d6" />
      </g>);
    case "bedroom": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#3a3f7a" />
        <Win x={140} y={560} w={300} h={360} night />
        <rect x={560} y={1080} width={480} height={330} rx={30} fill="#f0388f" /><rect x={560} y={980} width={170} height={140} rx={40} fill="#fff" />
        <rect x={540} y={900} width={30} height={520} rx={12} fill="#8a5a30" />
        <circle cx={430} cy={1060} r={150} fill="#ffd23f" opacity={0.12} />
        <rect x={380} y={1200} width={110} height={220} rx={10} fill="#8a5a30" /><path d="M400 1200 L415 1110 H455 L470 1200 Z" fill={C.yellow} />
        <Floor y={1420} col="#5a4a6a" line="#4e3f5e" />
      </g>);
    case "street": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#8fd3ff" />
        <circle cx={860} cy={560} r={90} fill="#ffe27a" />
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={i * 280 - 20} y={700 + (i % 2) * 120} width={250} height={800} fill={["#f2b880", "#e88a7a", "#9ad0c2", "#c9a8e8"][i]} />
          {[...Array(6)].map((_, j) => <rect key={j} x={i * 280 + 20 + (j % 2) * 110} y={760 + (i % 2) * 120 + Math.floor(j / 2) * 150} width={70} height={90} rx={8} fill="#fff" opacity={0.8} />)}</g>)}
        <Floor y={1500} col="#c9ccd4" /><rect x={0} y={1760} width={1080} height={160} fill="#4a4f5c" />
      </g>);
    case "office": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#e8edf3" />
        <Win x={120} y={560} w={340} h={380} />
        <rect x={560} y={1180} width={470} height={30} rx={10} fill="#a8703f" /><rect x={590} y={1210} width={24} height={300} fill="#8a5a30" /><rect x={980} y={1210} width={24} height={300} fill="#8a5a30" />
        <rect x={680} y={930} width={260} height={180} rx={14} fill="#27324d" /><rect x={696} y={946} width={228} height={148} rx={8} fill="#7fc8f8" /><rect x={790} y={1110} width={40} height={70} fill="#27324d" />
        <rect x={580} y={1080} width={60} height={100} rx={10} fill={C.orange} /><ellipse cx={610} cy={1060} rx={60} ry={40} fill={C.green} />
        <Floor y={1500} col="#b8bfcc" />
      </g>);
    case "restaurant": return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#f3d9c6" />
        {[0, 1, 2].map((i) => <g key={i}><path d={`M${220 + i * 320} 380 V520`} stroke="#3a4256" strokeWidth={6} /><path d={`M${170 + i * 320} 580 Q${220 + i * 320} 500 ${270 + i * 320} 580 Z`} fill={C.yellow} /><circle cx={220 + i * 320} cy={600} r={60} fill="#fff3b0" opacity={0.25} /></g>)}
        <rect x={0} y={1000} width={1080} height={20} fill="#c99c82" />
        <rect x={560} y={1150} width={480} height={300} rx={20} fill="#fff" /><rect x={560} y={1150} width={480} height={40} rx={12} fill="#f4f1ea" />
        <ellipse cx={700} cy={1160} rx={70} ry={18} fill="#e0e4ec" /><ellipse cx={900} cy={1160} rx={70} ry={18} fill="#e0e4ec" />
        <rect x={792} y={1080} width={16} height={60} fill="#fff" /><ellipse cx={800} cy={1072} rx={8} ry={14} fill={C.orange} />
        <Floor y={1460} col="#a0684a" line="#93603f" />
      </g>);
    default: return (
      <g><rect x={0} y={0} width={1080} height={1920} fill="#2b3470" />
        {[...Array(16)].map((_, i) => <circle key={i} cx={hash(i, 1) * 1080} cy={480 + hash(i, 2) * 1400} r={4 + 6 * hash(i, 3)} fill="#3a4580" />)}</g>);
  }
};

// ---------- personajes ----------
const pose = (p: Pose, f: number): Partial<HeroP> => {
  switch (p) {
    case "point": return { armR: 100, look: 10, mouth: "smile", brows: "up" };
    case "think": return { armR: 160, mouth: "flat", brows: "up", tilt: 6 * Math.sin(f * 0.1), look: 8 };
    case "shock": return { armL: 150, armR: 150, mouth: "o", brows: "up" };
    case "happy": return { armL: 155, armR: 155, mouth: "grin" };
    case "walk": return { walk: 1, look: 10 };
    case "sad": return { mouth: "sad", armL: 4, armR: 4, brows: "down" };
    default: return { mouth: "smile" };
  }
};
const Person: React.FC<{ p: Pose; x: number; y: number; f: number; s?: number; shirt?: string; long?: boolean }> = ({ p, x, y, f, s = 1, shirt, long }) => {
  if (p === "none") return null;
  if (p === "lie") return <g transform={`rotate(-90 ${x} ${y - 120})`}><Hero x={x} y={y} s={s} f={f} blink mouth="smile" shirt={shirt} long={long} /></g>;
  return <Hero x={x} y={y} s={s} f={f} shirt={shirt} long={long} {...pose(p, f)} />;
};

// ---------- elementos ----------
const rich = (s: string) => s.split(/(\*[^*]+\*|_[^_]+_)/).map((x, i) =>
  x.startsWith("*") ? <span key={i} style={{ background: C.yellow, color: C.text, borderRadius: 12, padding: "0 10px", whiteSpace: "nowrap" }}>{x.slice(1, -1)}</span>
    : x.startsWith("_") ? <span key={i} style={{ color: C.red }}>{x.slice(1, -1)}</span> : <React.Fragment key={i}>{x}</React.Fragment>);
const Emoji: React.FC<{ e: string; x: number; y: number; s: number; f: number; t: number; anim?: string }> = ({ e, x, y, s, f, t, anim }) => {
  if (t <= 0) return null;
  let dx = 0, dy = 0, rot = 0, sc = back(t / 0.3);
  if (anim === "float") dy = 14 * Math.sin(f * 0.1 + x);
  if (anim === "shake") dx = 7 * Math.sin(f * 1.9);
  if (anim === "spin") rot = f * 6;
  if (anim === "pulse") sc *= 1 + 0.08 * Math.sin(f * 0.3);
  if (anim === "fall") dy = -500 * (1 - clamp01(t / 0.5)) ** 2;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${rot}) scale(${sc * s})`}>
      <ellipse cx={0} cy={92} rx={76} ry={12} fill={C.shadow} opacity={anim === "float" ? 0.6 : 1} />
      <text x={0} y={58} textAnchor="middle" fontSize={165} style={{ filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.22)) drop-shadow(0 0 3px rgba(0,0,0,0.25))" }}>{e}</text>
    </g>
  );
};
const Compare: React.FC<{ el: Extract<El, { k: "compare" }>; F: number; f: number }> = ({ el, F }) => {
  const t = (F - el.t) / 30, t2 = F >= el.t2;
  if (t <= 0) return null;
  const panel = (side: "l" | "r", x: number, d: { e: string; label: string }, i: number) => {
    const win = t2 && el.win === side, lose = t2 && el.win !== side;
    return (
      <g transform={`translate(${x} ${el.y}) scale(${back((t - i * 0.15) / 0.3)})`}>
        <rect x={-210} y={-260} width={420} height={520} rx={40} fill="rgba(0,0,0,0.18)" transform="translate(0 14)" />
        <rect x={-210} y={-260} width={420} height={520} rx={40} fill={lose ? "#d9dde6" : "#fff"} stroke={win ? C.green : "none"} strokeWidth={14} />
        <text x={0} y={30} textAnchor="middle" fontSize={190} opacity={lose ? 0.5 : 1}>{d.e}</text>
        <text x={0} y={200} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={d.label.length > 10 ? 44 : 56} fill={C.text}>{d.label}</text>
        {t2 && <g transform={`translate(170 -230) scale(${back(clamp01((F - el.t2) / 9))})`}><circle r={52} fill={win ? C.green : C.red} /><text y={22} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={64} fill="#fff">{win ? "✓" : "✗"}</text></g>}
      </g>
    );
  };
  return <g>{panel("l", 290, el.l, 0)}{panel("r", 790, el.r, 1)}<text x={540} y={el.y + 20} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={64} fill={C.yellow} opacity={clamp01(t / 0.3)}>VS</text></g>;
};
const Elem: React.FC<{ el: El; F: number; f: number }> = ({ el, F, f }) => {
  const t = (F - el.t) / 30;
  switch (el.k) {
    case "prop": return <Emoji e={el.e} x={el.x} y={el.y} s={el.s} f={f} t={t} anim={el.anim} />;
    case "card": return <Card x={el.x} y={el.y} w={el.w} t={t} rot={el.rot} size={el.size} bg={el.bg} color={el.color}
      style={el.stamp ? { border: `8px solid ${el.color}`, background: "#fff" } : undefined}>{rich(el.text)}</Card>;
    case "bubble": return <Bubble x={el.x} y={el.y} t={t} tx={el.tx} ty={el.ty} think={el.think} size={el.size}>{rich(el.text)}</Bubble>;
    case "big": return t <= 0 ? null : <text x={el.x} y={el.y} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={el.size * back(t / 0.3)} fill={el.color} transform={`rotate(${el.rot} ${el.x} ${el.y})`} style={{ filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.25))" }}>{el.text}</text>;
    case "compare": return <Compare el={el} F={F} f={f} />;
    case "split": return <Split F={F} t0={el.t} y={el.y} title={el.title} items={el.items} />;
    case "section": return <Section F={F} t0={el.t} y={el.y} title={el.title} shell={el.shell} items={el.items} />;
    case "body": return <Body F={F} f={f} t0={el.t} view={el.view} x={el.x} y={el.y} s={el.s} items={el.items} />;
    case "hud": return <Hud F={F} t0={el.t} y={el.y} title={el.title} from={el.from} to={el.to} dur={el.dur} bar={el.bar} items={el.items} />;
    case "arrow": {
      if (t <= 0) return null;
      const u = clamp01(t / 0.4), x = lerp(el.x1, el.x2, u), y = lerp(el.y1, el.y2, u), a = Math.atan2(el.y2 - el.y1, el.x2 - el.x1);
      return <g><path d={`M${el.x1} ${el.y1} L${x} ${y}`} stroke={el.color} strokeWidth={16} strokeDasharray="34 22" strokeLinecap="round" />
        <path transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`} d="M-40 -32 L12 0 L-40 32" stroke={el.color} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
    }
  }
  return null;
};

const render = (s: AScene) => (f: number, dur: number, F: number) => {
  const fy = floorOf(s.bg);
  const h = s.hero;
  const hx = h ? (h.x2 !== undefined ? lerp(h.x, h.x2, clamp01(f / Math.max(dur - 10, 1))) : h.x) : 0;
  return (
    <g>
      <Bg bg={s.bg} f={f} />
      {s.part === "follow" && ["¿", "?", "¿", "?"].map((q, i) => <text key={i} x={[150, 950, 880, 120][i]} y={[1000, 950, 1350, 1300][i] + 20 * Math.sin(f * 0.1 + i)} fontFamily={RF} fontWeight={900} fontSize={110} fill={[C.yellow, C.pink, C.green, C.blue][i]} opacity={0.8}>{q}</text>)}
      {s.friend && <Person p={s.friend.pose} x={s.friend.x} y={fy} f={f + 20} s={h?.s ?? 1} shirt={C.pink} long />}
      {h && <Person p={h.pose} x={hx} y={fy} f={f} s={h.s ?? 1} shirt={h.shirt} />}
      {s.bg === "house" && <DoorPost />}
      {s.qm && <g>
        <text x={290} y={900} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={200 * back(f / 10)} fill={C.yellow} transform="rotate(-10 290 900)">?</text>
        <text x={810} y={850} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={170 * back((f - 5) / 10)} fill={C.pink} transform="rotate(10 810 850)">!</text>
      </g>}
      {s.els.map((el, i) => <Elem key={i} el={el} F={F} f={f} />)}
      {s.part === "follow" && <Follow x={720} y={1200} s={1} t={(F - s.at - 20) / 30} tap={(F - (s.tap ?? s.at + 40)) / 12} />}
      {s.part === "share" && <Follow x={540} y={1850} s={0.5} t={1} tap={2} />}
      {s.part === "t" && (F - s.at) > 25 && <g><Sparkle x={900} y={900} s={1.2} c={C.yellow} /><Sparkle x={160} y={1000} s={0.8} c={C.yellow} /></g>}
    </g>
  );
};

export const AutoShort: React.FC<{ d: AData }> = ({ d }) => {
  const scenes: Scene[] = d.scenes.map((s) => ({ at: s.at, zoom: s.zoom, render: render(s) }));
  return <ExplainerShort scenes={scenes} words={d.words} keys={d.keys} total={d.total} audio={d.audio} series={d.series} />;
};
export { Shadow };
