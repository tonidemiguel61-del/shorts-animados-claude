"""Efectos de sonido sintetizados + mezcla con la voz para «La ola de melaza».
Uso (desde la raíz del repo): python videos/01-ola-de-melaza/herramientas/mezcla.py
Lee  videos/01-ola-de-melaza/audio/voz.wav y escribe audio/sfx.wav y audio/mezcla.wav (48 kHz, -14 LUFS).
Usa el kit de sonido de plantillas/audio (todo sintetizado con numpy/scipy, sin bibliotecas con licencia).
Los tiempos salen de los cuadros de story.ts (cuadro / 30)."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, colored, smooth_noise, modal, make_ir,
                 convolve_st, integrated, true_peak, read_wav, write_wav, phase)
import sfx_gen as G

AUD = os.path.join(HERE, "..", "audio")
F = lambda f: f / 30.0
voice = st(read_wav(os.path.join(AUD, "voz.wav"))[0])
DUR = 1836 / 30 + 0.3
N = ns(DUR)
fx = np.zeros((2, N))
R = rng(1919)
rr = lambda: rng(int(R.integers(1 << 30)))


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def add(t, x, db, p=0.0):
    x = norm(np.asarray(x, float)) if np.ndim(x) == 1 else x / (np.abs(x).max() + 1e-9)
    place(fx, pan(x, p) if np.ndim(x) == 1 else x, t, dbg(db))


def env_seg(n, a, b, fin, fout):
    t = np.arange(n) / SR
    return np.clip((t - a) / max(fin, 1e-3), 0, 1) * np.clip((b - t) / max(fout, 1e-3), 0, 1)


def roar(dur, r, rise=0.4, fall=1.0, bright=500):
    """rugido grave y espeso de la ola: ruido marrón con borboteo"""
    n = ns(dur)
    t = np.arange(n) / SR
    y = lp(colored(n, r, 1.6), bright, 2) * (0.7 + 0.3 * smooth_noise(n, r, 3))
    y += G.bubbles(dur, r, 60, 120, 700, (0.01, 0.05)) * 0.6
    e = np.clip(t / rise, 0, 1) * np.clip((dur - t) / fall, 0, 1)
    return y * e


def rivet(r):
    """remache que salta: chasquido seco + silbido metálico"""
    d = 0.35
    t = tt(d)
    crack = hp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.004) * 1.5
    ping = modal(d, [(r.uniform(2400, 3200), 0.5, 0.06), (r.uniform(5000, 6500), 0.25, 0.03)], r)
    thud = np.exp(-t / 0.03) * np.sin(phase(np.full(len(t), r.uniform(90, 120)))) * 0.8
    return crack + ping + thud


def groan(dur, r, f0=55):
    """chapa de acero que cruje (gemido metálico grave)"""
    n = ns(dur)
    t = np.arange(n) / SR
    wob = 1 + 0.06 * smooth_noise(n, r, 2)
    y = sum(np.sin(phase(f0 * k * wob)) * (0.8 / k) for k in (1, 2.03, 3.1, 4.4))
    y *= (0.5 + 0.5 * smooth_noise(n, r, 6)) * np.clip(t / 0.3, 0, 1) * np.clip((dur - t) / 0.3, 0, 1)
    return bp(y, 40, 1400, 1)


def burst(r):
    """el tanque revienta: estallido, desgarro de chapa y golpe grave"""
    d = 2.4
    t = tt(d)
    boom = np.exp(-t / 0.5) * np.sin(phase(42 * (1 + 0.6 * np.exp(-t / 0.04)))) * 3
    tear = G.timber_tear(r, 1.2)
    tear = np.pad(tear, (0, len(t) - len(tear)))
    crack = hp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.06) * 1.2
    clang = modal(d, [(180, 0.6, 0.9), (410, 0.5, 0.7), (690, 0.4, 0.5), (1150, 0.3, 0.35)], r)
    return boom + 0.6 * tear + crack + 0.5 * clang


def sniff(r):
    d = 0.42
    t = tt(d)
    y = np.zeros(len(t))
    for a in (0.0, 0.2):
        e = np.clip((t - a) / 0.03, 0, 1) * np.exp(-np.maximum(t - a, 0) / 0.07) * (t >= a)
        y += bp(r.standard_normal(len(t)), 1500, 6000, 1) * e
    return y


def squelch(r):
    d = 0.6
    t = tt(d)
    return G.bubbles(d, r, 40, 90, 350, (0.02, 0.06), np.exp(-t / 0.3)) + lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.12) * 0.3


# ---------------- ambiente ----------------
# invierno: viento frío + ciudad lejana + puerto; se apaga con el desastre y vuelve distinto en cada toma
wind = st(G.breeze(DUR, rr(), 1.0, 0.25, 700))
city = sum(G.babble(DUR, rr(), b, s) for b, s in [(120, 1.0), (210, 1.2), (160, 1.1)])
harbor = G.water_bed(DUR, rr(), 0.4, 0.5)
n = N
t = np.arange(n) / SR
winter = env_seg(n, 0, F(912), 0.3, 0.4) + env_seg(n, F(1096), F(1233), 0.05, 0.1) * 0.6
quiet = env_seg(n, F(1233), F(1420), 0.05, 0.1)
evening = env_seg(n, F(1414), F(1670), 0.2, 0.4)
summer = env_seg(n, F(1664), DUR, 0.2, 0.3)
place(fx, wind * (winter + 0.5 * evening) * dbg(-30), 0)
place(fx, pan(city, 0) * ((winter * 0.8 + quiet * 0.5 + summer)) * dbg(-38), 0)
place(fx, harbor * (winter * 0.5 + env_seg(n, F(1541), F(1670), 0.3, 0.4)) * dbg(-36), 0)
birds = G.bird_chirps(DUR, rr(), 1.2)
place(fx, pan(birds * (summer + quiet * 0.6), 0.2) * dbg(-30), 0)

# ---------------- eventos ----------------
# 1 · gancho: rugido de la ola acercándose, gritos, subida de cámara
add(0.0, roar(6.4, rr(), 0.3, 0.5), -16)
add(0.3, G.whoa(rr(), 150, 0.6), -26, -0.3)
add(1.1, G.whoa(rr(), 230, 0.5), -27, 0.3)
add(F(140) - 0.25, G.whoosh(0.9, rr(), 0.3), -24)
add(F(180) - 0.2, G.whoosh(0.8, rr(), 0.35, 250, 1500), -26)
# 3 · gotas cayendo en la jarra
for k in range(8):
    tk = F(365) + k * 0.55 + 0.5
    add(tk, modal(0.25, [(rr().uniform(420, 560), 1, 0.05), (1300, 0.3, 0.02)], rr()), -30, -0.1)
# 4 · brochazos
for k in range(5):
    tk = F(485) + k * 0.9
    sw = bp(rr().standard_normal(ns(0.35)), 900, 5000, 1) * np.sin(np.linspace(0, np.pi, ns(0.35)))
    add(tk, sw, -32, 0.2)
add(F(566) - 0.3, G.whoosh(1.0, rr(), 0.35), -25)
# 5 · frío, y luego sube la temperatura de golpe
add(F(711) - 0.2, G.whoosh(0.9, rr(), 0.25, 400, 3000), -27)
# 6 · crujidos del tanque y la ráfaga de remaches
add(F(741), groan(2.6, rr(), 48), -27)
add(F(790), groan(1.4, rr(), 62), -25)
for k in range(14):
    add(F(828) + k * 0.267, rivet(rr()), -18 - (k % 3), -0.4 + 0.06 * k)
add(F(826) - 0.3, G.whoosh(0.8, rr(), 0.3), -27)
# 7 · revienta: estallido, rugido largo, la cámara huye delante de la ola
add(F(912) - 0.02, burst(rr()), -10)
add(F(914), roar(6.0, rr(), 0.4, 1.0, 700), -13)
add(F(960) - 0.35, G.whoosh(1.2, rr(), 0.4, 250, 1600), -22)
# 8 · el vagón sale de las vías: chirrido de acero y golpe
add(F(1048), groan(1.0, rr(), 95), -22, 0.2)
add(F(1056), G.rattle(0.8, rr(), 60, None, True), -22, 0.3)
add(F(1056), burst(rr())[: ns(1.2)], -18, 0.2)
add(F(1031), roar(2.2, rr(), 0.1, 0.6), -18)
# 9 · paseo tranquilo... y la ola por detrás
for k in range(6):
    add(F(1100) + k * 0.6, G.stroll_step(rr()), -30, -0.1)
add(F(1159), roar(2.6, rr(), 1.4, 0.3, 800), -14)
add(F(1219), G.splash_big(rr()), -16)
# 10 · la comparación: tintineo cálido / brillo helado
add(F(1300), modal(0.6, [(1320, 0.6, 0.25), (1980, 0.3, 0.18)], rr()), -30)
add(F(1342), G.bubbles(0.8, rr(), 80, 3000, 8000, (0.004, 0.012)), -32, 0.3)
add(F(1298) - 0.3, G.whoosh(0.7, rr(), 0.3), -30)
add(F(1344) - 0.3, G.whoosh(0.7, rr(), 0.3), -30)
# 11 · melaza fría y pegajosa: chapoteos lentos
for k in range(6):
    add(F(1420) + 0.3 + k * 0.7, squelch(rr()), -26, -0.5 + 0.2 * k)
add(F(1500) - 0.3, G.whoosh(0.8, rr(), 0.3), -28)
# 13 · verano: risas lejanas y el olfateo
add(F(1740), sniff(rr()), -24, 0.1)
add(F(1760), sniff(rr()), -26, 0.1)

# ---------------- mezcla ----------------
ir = make_ir(0.9, 7)
fx = fx + 0.12 * convolve_st(fx.mean(axis=0), ir)
fx = fx[:, :N]
v = np.zeros((2, N))
v[:, :min(N, voice.shape[1])] = voice[:, :N]
# efectos debajo de la voz: unos 10 dB por debajo en integrado
vi, fi = integrated(v), integrated(fx)
fx *= dbg((vi - 10.0) - fi) if np.isfinite(fi) else 1.0
mix = v + fx
# a -14 LUFS con un limitador sencillo (pico real ≤ -1 dB)
mix *= dbg(-14.0 - integrated(mix))
ceil = dbg(-1.2)
env = np.maximum(np.abs(mix).max(axis=0), 1e-9)
k = ns(0.004)
gr = np.minimum(1.0, ceil / env)
# suavizado: mínimo en ventana + liberación
from scipy.ndimage import minimum_filter1d
gr = minimum_filter1d(gr, size=2 * k + 1)
a = np.exp(-1 / (0.08 * SR))
out = np.empty_like(gr)
cur = 1.0
for i in range(len(gr)):
    cur = gr[i] if gr[i] < cur else gr[i] + (cur - gr[i]) * a
    out[i] = cur
mix *= out
write_wav(os.path.join(AUD, "sfx.wav"), fx)
write_wav(os.path.join(AUD, "mezcla.wav"), mix)
print(f"voz {integrated(v):.1f} LUFS · efectos {integrated(fx):.1f} · mezcla {integrated(mix):.1f} LUFS, pico real {true_peak(mix):.1f} dBTP, {N / SR:.2f} s")
