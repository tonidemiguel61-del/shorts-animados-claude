// Recursos extra de la serie «¿Por qué?», inspirados en formatos virales:
//  · Split   → «adónde va el dinero»: barra que se reparte en tramos (o proporciones).
//  · Section → corte por dentro: capas apiladas con etiqueta, una a una.
//  · Body    → anatomía plana (cabeza, mano, pierna, tripa) con zonas que se iluminan y nervios/flujos animados.
//  · Hud     → interfaz de videojuego pixel (cronómetro y barra de vida).
// Todo en vectorial plano, sin contornos, con la paleta y tipografía del kit explainer.
import React from "react";
import { C, RF, back, clamp01, lerp } from "./explainer";

// texto blanco solo sobre colores oscuros/saturados
const dark = (c?: string) => !!c && !["#fff", "#ffffff", C.yellow, "#ffd23f", "#8fd3ff", "#5ad1ff", "#c5cad6", "#ffe27a", "#7fc8f8"].includes(c.toLowerCase());
export type Item = { t: number; label?: string; v?: number; color?: string; e?: string; part?: string };

const Tag: React.FC<{ x: number; y: number; text: string; t: number; color?: string; fg?: string; size?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, t, color = "#fff", fg = C.text, size = 44, anchor = "middle" }) => {
  if (t <= 0) return null;
  const w = [...text].length * size * 0.64 + 50, h = size + 30;
  const x0 = Math.max(24, Math.min(1056 - w, anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2));
  return (
    <g transform={`translate(${x} ${y}) scale(${back(t / 0.3)}) translate(${-x} ${-y})`}>
      <rect x={x0} y={y - h / 2 + 8} width={w} height={h} rx={h / 2} fill="rgba(0,0,0,0.2)" />
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 2} fill={color} />
      <text x={x0 + w / 2} y={y + size * 0.36} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={size} fill={fg}>{text}</text>
    </g>
  );
};

// ---------------------------------------------------------------- Split
export const Split: React.FC<{ F: number; t0: number; y: number; title?: string; items: Item[]; h?: number }> = ({ F, t0, y, title, items, h = 150 }) => {
  if (F < t0) return null;
  const W = 920, x0 = 80, tot = items.reduce((a, b) => a + (b.v ?? 1), 0);
  let acc = 0;
  return (
    <g>
      {title && <text x={540} y={y - h / 2 - 40} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={54} fill="#fff" opacity={clamp01((F - t0) / 8)}>{title}</text>}
      <rect x={x0} y={y - h / 2 + 12} width={W} height={h} rx={34} fill="rgba(0,0,0,0.22)" />
      <rect x={x0} y={y - h / 2} width={W} height={h} rx={34} fill="#e4e8f0" />
      <clipPath id={`sp${y}`}><rect x={x0} y={y - h / 2} width={W} height={h} rx={34} /></clipPath>
      <g clipPath={`url(#sp${y})`}>
        {items.map((it, i) => {
          const w = (W * (it.v ?? 1)) / tot, x = x0 + acc; acc += w;
          const u = clamp01((F - it.t) / 14), e = 1 - (1 - u) ** 3;
          return <rect key={i} x={x} y={y - h / 2} width={w * e} height={h} fill={it.color ?? C.yellow} />;
        })}
      </g>
      {(() => { acc = 0; return null; })()}
      {items.map((it, i) => {
        const w = (W * (it.v ?? 1)) / tot, x = x0 + acc + w / 2; acc += w;
        const t = (F - it.t - 8) / 30, below = i % 2 === 1 && w < 300;
        return (
          <g key={i}>
            {it.e && t > 0 && <text x={x} y={y + 34} textAnchor="middle" fontSize={Math.min(96, w * 0.8) * back(t / 0.3)}>{it.e}</text>}
            {it.label && <Tag x={x < 260 ? Math.max(x, 80) : x > 820 ? Math.min(x, 1000) : x} y={y + h / 2 + (below ? 150 : 70)} text={it.label} t={t} size={40} color={it.color ?? "#fff"} fg={dark(it.color) ? "#fff" : C.text}
              anchor={x < 260 ? "start" : x > 820 ? "end" : "middle"} />}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- Section (corte)
export const Section: React.FC<{ F: number; t0: number; y: number; items: Item[]; shell?: string; title?: string }> = ({ F, t0, y, items, shell = C.orange, title }) => {
  if (F < t0) return null;
  const x0 = 120, w = 520, lh = 150, H = items.length * lh + 60, top = y - H / 2;
  const cut = clamp01((F - t0) / 14);
  return (
    <g>
      {title && <text x={540} y={top - 50} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={54} fill="#fff">{title}</text>}
      <rect x={x0} y={top + 14} width={w} height={H} rx={40} fill="rgba(0,0,0,0.22)" />
      <rect x={x0} y={top} width={w * cut} height={H} rx={40} fill={shell} />
      {items.map((it, i) => {
        const u = clamp01((F - it.t) / 12), e = 1 - (1 - u) ** 3, yy = top + 30 + i * lh, ins = 30 + i * 26;
        return (
          <g key={i} opacity={u > 0 ? 1 : 0}>
            <rect x={x0 + ins + (1 - e) * 500} y={yy} width={w - 2 * ins} height={lh - 18} rx={24} fill={it.color ?? "#fff"} />
            {it.e && <text x={x0 + w / 2 + (1 - e) * 500} y={yy + lh / 2 + 22} textAnchor="middle" fontSize={84}>{it.e}</text>}
            {u > 0.4 && <path d={`M${x0 + w - ins - 10} ${yy + lh / 2 - 9} H${x0 + w + 60}`} stroke="#fff" strokeWidth={6} strokeDasharray="12 10" />}
            {it.label && <Tag x={x0 + w + 60} y={yy + lh / 2 - 9} text={it.label} t={(F - it.t - 6) / 30} size={40} anchor="start" />}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- Body (anatomía plana)
const SKIN = "#f2b48a", SKIN2 = "#e39a70", BONE = "#f6ead0", BRAIN = "#f59ab8", BRAIN2 = "#e27aa0", NERVE = "#ffd23f", VEIN = "#e5484d";
const Glow: React.FC<{ on: number; f: number; children: React.ReactNode }> = ({ on, f, children }) =>
  on <= 0 ? null : <g opacity={clamp01(on * 3) * (0.55 + 0.35 * Math.sin(f * 0.35))} style={{ filter: "drop-shadow(0 0 18px #fff6a0)" }}>{children}</g>;
const Flow: React.FC<{ d: string; on: number; f: number; color: string; w?: number; dash?: string }> = ({ d, on, f, color, w = 14, dash = "26 22" }) =>
  on <= 0 ? null : <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={-f * 4} opacity={clamp01(on * 3)} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />;

const Head: React.FC<{ on: (p: string) => number; f: number }> = ({ on, f }) => {
  const yawn = clamp01(on("mouth") * 2);
  return (
    <g>
      {/* cuello y cabeza de perfil (mira a la derecha) */}
      <path d="M-120 250 Q-130 360 -150 460 H130 Q100 360 110 270 Z" fill={SKIN2} />
      <path d="M-250 -60 Q-260 -300 -20 -330 Q230 -340 270 -110 Q280 -40 300 10 Q330 60 300 80 L285 90 Q300 130 280 150 Q300 175 270 200 Q255 270 170 280 Q60 300 -60 280 Q-230 240 -250 -60 Z" fill={SKIN} />
      {/* cráneo */}
      <path d="M-215 -60 Q-225 -270 -20 -295 Q200 -305 235 -110 Q245 -30 220 20 Q150 30 60 20 Q-60 60 -120 140 Q-200 90 -215 -60 Z" fill={BONE} />
      <Glow on={on("bone")} f={f}><path d="M-215 -60 Q-225 -270 -20 -295 Q200 -305 235 -110 Q245 -30 220 20 Q150 30 60 20 Q-60 60 -120 140 Q-200 90 -215 -60 Z" fill="none" stroke="#fff" strokeWidth={16} /></Glow>
      {/* cerebro */}
      <path d="M-190 -70 Q-200 -250 -20 -270 Q180 -280 205 -120 Q215 -40 150 -10 Q40 10 -60 0 Q-180 30 -190 -70 Z" fill={BRAIN} />
      {[["M-150 -150 Q-90 -200 -30 -150 Q30 -100 90 -160"], ["M-170 -60 Q-110 -110 -40 -70 Q40 -30 120 -90 Q160 -110 190 -80"], ["M-60 -250 Q-40 -200 -80 -170"], ["M80 -250 Q60 -200 110 -160"], ["M-120 -10 Q-80 -40 -20 -20"]].map(([d], i) =>
        <path key={i} d={d} stroke={BRAIN2} strokeWidth={10} fill="none" strokeLinecap="round" />)}
      <Glow on={on("brain")} f={f}><path d="M-190 -70 Q-200 -250 -20 -270 Q180 -280 205 -120 Q215 -40 150 -10 Q40 10 -60 0 Q-180 30 -190 -70 Z" fill="#fff6a0" opacity={0.55} /></Glow>
      {/* oreja */}
      <path d="M-70 40 Q-120 20 -125 90 Q-128 160 -70 170 Q-40 150 -50 100 Z" fill={SKIN2} />
      <Glow on={on("ear")} f={f}><circle cx={-85} cy={100} r={60} fill="#fff6a0" opacity={0.6} /></Glow>
      {/* ojo */}
      <ellipse cx={205} cy={40} rx={44} ry={30} fill="#fff" />
      <circle cx={225} cy={42} r={17} fill="#3b2a20" />
      <Glow on={on("eye")} f={f}><ellipse cx={205} cy={40} rx={62} ry={46} fill="none" stroke="#fff6a0" strokeWidth={12} /></Glow>
      <path d="M160 0 Q205 -20 250 0" stroke="#7a4a30" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* nariz y boca */}
      <path d="M290 70 Q345 130 300 160 Q285 165 278 150" fill={SKIN} stroke={SKIN2} strokeWidth={8} />
      <Glow on={on("nose")} f={f}><circle cx={300} cy={125} r={52} fill="#fff6a0" opacity={0.6} /></Glow>
      <path d={`M210 ${200 - 10 * yawn} Q250 ${200 - 10 * yawn} 275 ${195 - 6 * yawn} Q255 ${215 + 70 * yawn} 215 ${210 + 50 * yawn} Z`} fill="#8a2a3a" />
      {/* nervios y flujos */}
      <Flow d="M195 30 Q120 -10 60 -60" on={on("optic")} f={f} color={NERVE} />
      <Flow d="M285 120 Q170 90 70 -20" on={on("trigem")} f={f} color="#5ad1ff" />
      <Flow d="M290 210 Q300 380 60 400 Q-160 400 -130 160" on={on("air")} f={f} color="#8fd3ff" w={12} dash="8 26" />
      {on("bone") > 0 && [0, 1, 2].map((i) => {
        const r = ((f * 3 + i * 60) % 180) + 30;
        return <circle key={i} cx={210} cy={170} r={r} fill="none" stroke="#fff" strokeWidth={8} opacity={(1 - r / 210) * clamp01(on("bone") * 3)} />;
      })}
      {on("tear") > 0 && [0, 1, 2].map((i) => <path key={i} d="M0 0 Q14 22 0 34 Q-14 22 0 0 Z" fill="#5ab8f0" transform={`translate(${200 + i * 12} ${80 + ((f * 5 + i * 50) % 200)})`} />)}
      {on("gas") > 0 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={420 - ((f * 4 + i * 40) % 200)} cy={60 + 30 * Math.sin(f * 0.2 + i)} r={14} fill="#c7f08a" opacity={0.8} />)}
    </g>
  );
};

const Hand: React.FC<{ on: (p: string) => number; f: number }> = ({ on, f }) => {
  const sq = clamp01(on("vessels") * 1.5);
  return (
    <g>
      <rect x={-170} y={120} width={340} height={360} rx={120} fill={SKIN} />
      {[-125, -45, 40].map((x, i) => <rect key={i} x={x} y={-60 + i * 10} width={80} height={240} rx={40} fill={SKIN} />)}
      <rect x={110} y={-200} width={110} height={420} rx={55} fill={SKIN} transform="rotate(8 165 220)" />
      <rect x={-260} y={200} width={110} height={230} rx={55} fill={SKIN} transform="rotate(-35 -200 300)" />
      {/* vasos que se estrechan */}
      {[150, 175].map((x, i) => <path key={i} d={`M${x} -150 Q${x + 10} 0 ${x} 220`} stroke={VEIN} strokeWidth={lerp(14, 4, sq)} fill="none" strokeLinecap="round" transform="rotate(8 165 220)" />)}
      <Flow d="M190 -140 Q200 60 190 400" on={on("nerve")} f={f} color={NERVE} w={10} />
      {/* arrugas */}
      {on("wrinkle") > 0 && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${120} ${-160 + i * 30} q25 ${-12} 50 0 q25 12 50 0`} stroke={SKIN2} strokeWidth={7} fill="none" strokeLinecap="round" opacity={clamp01(on("wrinkle") * 2)} transform="rotate(8 165 220)" />)}
      <Glow on={on("tip")} f={f}><rect x={110} y={-200} width={110} height={170} rx={55} fill="#fff6a0" opacity={0.5} transform="rotate(8 165 220)" /></Glow>
    </g>
  );
};

const Leg: React.FC<{ on: (p: string) => number; f: number }> = ({ on, f }) => {
  const press = clamp01(on("press") * 2), dead = on("press") > 0 && on("tingle") <= 0;
  return (
    <g>
      <rect x={-460} y={-110} width={300} height={260} rx={60} fill="#3a4256" />
      <rect x={-420} y={-90} width={540} height={170} rx={80} fill="#2f6fe0" />
      <path d="M-300 -60 H60 M-300 50 H60" stroke="#2559b8" strokeWidth={6} />
      <rect x={50} y={-80} width={160} height={460} rx={75} fill={SKIN} />
      <ellipse cx={130} cy={0} rx={82} ry={78} fill={SKIN2} opacity={0.5} />
      <path d="M50 320 H330 Q390 330 390 390 Q390 440 330 440 H90 Q45 440 50 380 Z" fill={SKIN} />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={392 - i * 4} cy={358 + i * 18} r={20 - i * 2} fill={SKIN} stroke={SKIN2} strokeWidth={4} />)}
      <Flow d="M-400 0 H120 Q140 0 140 60 V360 Q150 390 320 390" on={on("nerve")} f={f} color={dead ? "#8a8fa0" : NERVE} w={12} />
      {press > 0 && <g transform={`translate(-170 ${-260 + 140 * press})`}><rect x={-110} y={0} width={220} height={130} rx={24} fill="#3a4256" /><text x={0} y={92} textAnchor="middle" fontFamily={RF} fontWeight={900} fontSize={62} fill="#fff">PESO</text></g>}
      {on("tingle") > 0 && [...Array(9)].map((_, i) => <text key={i} x={100 + (i % 3) * 90 + 8 * Math.sin(f * 0.8 + i)} y={190 + Math.floor(i / 3) * 80} fontSize={54}>✨</text>)}
    </g>
  );
};

const Gut: React.FC<{ on: (p: string) => number; f: number }> = ({ on, f }) => {
  const c = on("contract") > 0 ? 1 + 0.1 * Math.sin(f * 0.5) : 1;
  return (
    <g>
      <path d="M-330 -380 Q-360 0 -300 380 H300 Q360 0 330 -380 Z" fill={SKIN} />
      <path d="M-60 -330 Q120 -360 170 -250 Q200 -150 90 -110 Q-30 -80 -90 -170 Q-120 -260 -60 -330 Z" fill="#f4a3a8" />
      <Glow on={on("stomach")} f={f}><path d="M-60 -330 Q120 -360 170 -250 Q200 -150 90 -110 Q-30 -80 -90 -170 Q-120 -260 -60 -330 Z" fill="#fff6a0" opacity={0.5} /></Glow>
      <g transform={`scale(${c} ${2 - c})`}>
        <path d="M-200 -60 H200 Q240 -60 240 -10 Q240 40 200 40 H-200 Q-240 40 -240 90 Q-240 140 -200 140 H200 Q240 140 240 190 Q240 240 200 240 H-200 Q-240 240 -240 290" stroke="#e98a8f" strokeWidth={56} fill="none" strokeLinecap="round" />
      </g>
      {on("gas") > 0 && [...Array(6)].map((_, i) => <circle key={i} cx={-200 + ((f * 6 + i * 70) % 400)} cy={[-10, 90, 190][i % 3]} r={16} fill="#fff" opacity={0.85} />)}
      {on("sound") > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${330 + i * 50} -40 q40 80 0 160`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.3 + i))} />)}
    </g>
  );
};

export const Body: React.FC<{ F: number; f: number; t0: number; view: string; x: number; y: number; s: number; items: Item[] }> = ({ F, f, t0, view, x, y, s, items }) => {
  if (F < t0) return null;
  const on = (p: string) => Math.max(0, ...items.filter((it) => it.part === p).map((it) => (F - it.t) / 30));
  const V = { head: Head, hand: Hand, leg: Leg, gut: Gut }[view] ?? Head;
  const pos: Record<string, [number, number]> = {
    brain: [0, -380], eye: [380, -60], optic: [380, -150], trigem: [380, 230], nose: [430, 140], ear: [-320, 120], air: [-230, 470], bone: [-300, -230],
    tear: [300, 330], gas: [360, -120], mouth: [380, 300], vessels: [-250, -330], nerve: [-280, -170], wrinkle: [330, -290], tip: [380, -250],
    press: [-200, -340], tingle: [300, 540], stomach: [0, -460], contract: [0, 400], sound: [330, 250],
  };
  if (view === "leg") pos.nerve = [-250, 230];
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${s * back((F - t0) / 9)})`}><V on={on} f={f} /></g>
      {items.map((it, i) => it.label && pos[it.part ?? ""] ? <Tag key={i} x={x + pos[it.part!][0] * s} y={y + pos[it.part!][1] * s} text={it.label} t={(F - it.t - 4) / 30}
        color={it.color ?? "#fff"} fg={dark(it.color) ? "#fff" : C.text} size={42} /> : null)}
    </g>
  );
};

// ---------------------------------------------------------------- Hud (videojuego pixel)
const PX = 12;
const PixBox: React.FC<{ x: number; y: number; w: number; h: number; fill: string; edge?: string }> = ({ x, y, w, h, fill, edge = "#1e1e2a" }) => (
  <g shapeRendering="crispEdges">
    <rect x={x + PX} y={y} width={w - 2 * PX} height={h} fill={edge} /><rect x={x} y={y + PX} width={w} height={h - 2 * PX} fill={edge} />
    <rect x={x + PX} y={y + PX} width={w - 2 * PX} height={h - 2 * PX} fill={fill} />
  </g>
);
export const Hud: React.FC<{ F: number; t0: number; y: number; title: string; from: number; to: number; dur: number; bar: string; items: Item[] }> = ({ F, t0, y, title, from, to, dur, bar, items }) => {
  if (F < t0) return null;
  const u = clamp01((F - t0) / dur), secs = Math.ceil(lerp(from, to, u)), hp = 1 - u, blink = Math.floor(F / 8) % 2 === 0;
  const mono = { fontFamily: "'Courier New', monospace", fontWeight: 900 as const };
  return (
    <g transform={`translate(0 ${(1 - clamp01((F - t0) / 8)) * 80})`} opacity={clamp01((F - t0) / 8)}>
      <PixBox x={90} y={y - 300} w={900} h={260} fill="#20264a" />
      <text x={540} y={y - 220} textAnchor="middle" {...mono} fontSize={52} fill={C.yellow} letterSpacing={6}>{title}</text>
      <text x={540} y={y - 90} textAnchor="middle" {...mono} fontSize={130} fill="#7dff9a" letterSpacing={8}>{`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`}</text>
      <PixBox x={90} y={y} w={900} h={130} fill="#20264a" />
      <text x={130} y={y + 82} {...mono} fontSize={44} fill="#fff">{bar}</text>
      <g shapeRendering="crispEdges">
        {[...Array(10)].map((_, i) => <rect key={i} x={470 + i * 48} y={y + 36} width={40} height={58} fill={i / 10 < hp ? (hp < 0.3 ? (blink ? C.red : "#7a1d22") : "#ef3e4a") : "#3a4060"} />)}
      </g>
      {items.map((it, i) => it.label ? <g key={i} opacity={F >= it.t ? 1 : 0}><PixBox x={190} y={y + 190 + i * 130} w={700} h={100} fill={it.color ?? "#fff"} />
        <text x={540} y={y + 256 + i * 130} textAnchor="middle" {...mono} fontSize={44} fill={C.text}>{it.label}</text></g> : null)}
    </g>
  );
};
