"""Efectos de sonido sintetizados + mezcla con la voz para «La guerra del emú».
Uso (desde la raíz del repo): python videos/02-guerra-del-emu/herramientas/mezcla.py
Lee  videos/02-guerra-del-emu/audio/voz.wav y escribe audio/sfx.wav y audio/mezcla.wav (48 kHz, -14 LUFS).
Usa el kit de sonido de plantillas/audio (todo sintetizado con numpy/scipy).
Los tiempos salen de los cuadros de proyecto/src/videos/emu/story.ts (cuadro / 30)."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, colored, smooth_noise, modal, make_ir,
                 convolve_st, integrated, true_peak, read_wav, write_wav, phase)
import sfx_gen as G

AUD = os.path.join(HERE, "..", "audio")
F = lambda f: f / 30.0
voice = st(read_wav(os.path.join(AUD, "voz.wav"))[0])
DUR = 1800 / 30 + 0.3
N = ns(DUR)
fx = np.zeros((2, N))
R = rng(1932)
rr = lambda: rng(int(R.integers(1 << 30)))


def add(t, x, db, p=0.0):
    x = np.asarray(x, float)
    x = x / (np.abs(x).max() + 1e-9)
    place(fx, pan(x, p) if x.ndim == 1 else x, t, dbg(db))


def env_seg(n, a, b, fin, fout):
    t = np.arange(n) / SR
    return np.clip((t - a) / max(fin, 1e-3), 0, 1) * np.clip((b - t) / max(fout, 1e-3), 0, 1)


def shot(r, far=0.0):
    """un disparo de la Lewis: chasquido, golpe grave y el mecanismo"""
    d = 0.28
    t = tt(d)
    crack = hp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.006) * 1.4
    boom = np.exp(-t / 0.05) * np.sin(phase(np.full(len(t), r.uniform(70, 95)) * (1 + 0.8 * np.exp(-t / 0.008)))) * 1.6
    body = bp(r.standard_normal(len(t)), 300, 2500, 1) * np.exp(-t / 0.03) * 0.8
    mech = modal(d, [(r.uniform(1800, 2300), 0.25, 0.01), (r.uniform(3400, 4200), 0.15, 0.006)], r)
    y = crack + boom + body + mech
    return lp(y, 6000 - 4000 * far) if far else y


def burst(a, b, rate=9.5, db=-14, p=0.0, far=0.0):
    k = 0
    tk = F(a)
    while tk < F(b):
        add(tk + R.uniform(-0.006, 0.006), shot(rr(), far), db - (k % 3) * 0.8 + R.uniform(-0.6, 0.6), p)
        tk += 1 / rate
        k += 1


def casings(a, b, density=8, db=-30, p=0.15):
    tk = F(a) + 0.25
    while tk < F(b) + 0.5:
        add(tk, G.clink(rr(), R.uniform(3000, 6000), 0.14), db + R.uniform(-4, 2), p + R.uniform(-0.1, 0.1))
        tk += R.exponential(1 / density)


def engine(dur, r, f0=32, rev=None):
    """motor de camión de los años 30: explosiones de cilindro + traqueteo"""
    n = ns(dur)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.04 * smooth_noise(n, r, 1.5)) if rev is None else rev
    ph = np.cumsum(f) / SR
    puls = (np.sin(2 * np.pi * ph) > 0.6).astype(float)
    y = lp(puls * colored(n, r, 0.5), 400, 2) * 1.2 + 0.6 * np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)
    y += 0.15 * bp(colored(n, r, 0.3), 800, 2500, 1) * (0.5 + 0.5 * smooth_noise(n, r, 6))
    return y


def drum(r):
    """el «bum» grave del emú (tamborileo de la garganta)"""
    d = 1.1
    t = tt(d)
    y = np.zeros(len(t))
    for k, a in enumerate((0.0, 0.32, 0.6)):
        u = np.maximum(t - a, 0)
        y += (t >= a) * np.exp(-u / 0.12) * np.sin(phase(np.full(len(t), 62 - 4 * k))) * (1 - 0.2 * k)
    return lp(y, 300)


def feet(a, b, rate, db, p=0.0, heavy=0.5):
    tk = F(a)
    while tk < F(b):
        r = rr()
        d = 0.12
        tq = tt(d)
        thud = np.exp(-tq / 0.02) * np.sin(phase(np.full(len(tq), r.uniform(80, 130)))) + heavy * bp(r.standard_normal(len(tq)), 300, 2500, 1) * np.exp(-tq / 0.01)
        add(tk, thud, db + R.uniform(-3, 1), p + R.uniform(-0.3, 0.3))
        tk += R.uniform(0.6, 1.4) / rate


def ricochet(r):
    d = 0.6
    t = tt(d)
    f = 3200 * np.exp(-t / 0.25) + 900
    return np.sin(phase(f)) * np.exp(-t / 0.18) * 0.7 + hp(r.standard_normal(len(t)), 2000) * np.exp(-t / 0.004)


def clang(r, f0=420):
    return modal(1.2, [(f0, 1, 0.6), (f0 * 2.76, 0.6, 0.35), (f0 * 5.4, 0.3, 0.2), (f0 * 8.9, 0.15, 0.1)], r)


def boing(r):
    d = 0.7
    t = tt(d)
    f = 220 * (1 + 0.25 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.3))
    return np.sin(phase(f)) * np.exp(-t / 0.25)


def peck(r):
    d = 0.08
    t = tt(d)
    return bp(r.standard_normal(len(t)), 1500, 5000, 1) * np.exp(-t / 0.006) + np.exp(-t / 0.01) * np.sin(phase(np.full(len(t), 900)))


def rustle(dur, r):
    n = ns(dur)
    return bp(colored(n, r, 0.2), 2000, 8000, 1) * (0.4 + 0.6 * smooth_noise(n, r, 8)) ** 2


# ---------------- ambiente ----------------
# campo australiano: brisa seca, pájaros y, al atardecer, grillos
t = np.arange(N) / SR
day = env_seg(N, 0, F(1620), 0.05, 0.4) + env_seg(N, F(1748), DUR, 0.1, 0.3)
golden = env_seg(N, F(1615), F(1752), 0.4, 0.3)
place(fx, G.breeze(DUR, rr(), 1.0, 0.2, 800) * (0.8 * day + golden) * dbg(-32), 0)
place(fx, pan(G.bird_chirps(DUR, rr(), 0.7), 0.3) * day * dbg(-30), 0)
place(fx, pan(G.bird_chirps(DUR, rr(), 0.4, "blackbird"), -0.3) * day * dbg(-33), 0)
place(fx, pan(G.crickets(DUR, rr(), 4), 0) * golden * dbg(-34), 0)

# ---------------- eventos ----------------
# 1 · gancho: ráfagas al campo; el emú ni se inmuta; «perdió»: el bum del emú
burst(52, 96, db=-15, p=-0.2)
burst(118, 160, db=-15, p=-0.2)
casings(52, 96); casings(118, 160)
add(F(177), drum(rr()), -18, 0.2)
add(F(178) - 0.05, G.whoosh(0.5, rr(), 0.1, 300, 1500), -32)
# 2 · la granja: el molino chirría
for k in range(3):
    add(F(205) + k * 1.9, G.creak(1.2, rr(), 60, 90), -36, 0.4)
add(F(285) - 0.4, G.whoosh(1.6, rr(), 0.9, 200, 1400, 1.0, 0.5), -30)  # la cámara sube
# 3 · la manada: estruendo de patas que se acerca
feet(360, 560, 26, -30, 0.2, 0.3)
roll = bp(colored(ns(F(205)), rr(), 1.0), 60, 400, 1) * np.clip(np.linspace(0, 1.3, ns(F(205))), 0, 1)
add(F(355), roll, -26)
add(F(500), drum(rr()), -22, 0.3)
add(F(530) - 0.5, G.whoosh(1.4, rr(), 0.8, 250, 1600), -30)
# 4 · picotean y pisotean el trigo
for k in range(14):
    add(F(556) + k * 0.2 + R.uniform(0, 0.08), peck(rr()), -26 - (k % 3) * 2, R.uniform(-0.4, 0.4))
add(F(556), rustle(3.0, rr()), -28)
add(F(587), G.wood_crack(rr()), -34, 0.2)
# 5 · la camioneta llega (se acerca entre 640 y 790 y para)
n5 = ns(F(845 - 634))
eng = engine(F(845 - 634), rr())
tq = np.arange(n5) / SR + F(634)
near = np.clip((tq - F(640)) / F(150), 0, 1) ** 2
stop = 1 - 0.6 * np.clip((tq - F(790)) / 0.6, 0, 1)
add(F(634), eng * (0.15 + 0.85 * near) * stop, -20, -0.2)
add(F(790), G.creak(0.5, rr(), 300, 200), -32)  # frenos
add(F(760) - 0.6, G.whoosh(1.2, rr(), 0.7, 250, 1500), -30)
for k in range(3):
    add(F(740) + k * 0.12, G.boot(rr()), -30, 0.3)
# 6 · «Parecía fácil»: el mayor, satisfecho (golpecito de bastón)
add(F(858), G.clink(rr(), 2400, 0.2), -32)
# 7 · se separan: aleteos y carreras; luego la carrera a 50 km/h
for k in range(4):
    add(F(935) + k * 0.3, rustle(0.6, rr()), -28, -0.4 + 0.25 * k)
feet(935, 995, 14, -28)
add(F(996) - 0.3, G.whoosh(0.9, rr(), 0.25, 400, 3000), -22)
feet(996, 1072, 9, -24, 0, 0.6)
add(F(996), G.breeze(F(76), rr(), 1.0, 0.5, 2500)[0], -26)
# 8 · emboscada: ráfaga... y se atasca
burst(1094, 1142, db=-13, p=0.2)
casings(1094, 1142)
add(F(1146), clang(rr(), 520), -16, 0.2)
add(F(1147), boing(rr()), -20, 0.2)
add(F(1148), bp(colored(ns(1.4), rr(), 0.0), 2000, 8000, 1) * np.exp(-np.arange(ns(1.4)) / SR / 0.5), -30, 0.2)  # vapor
# 9 · miles de balas: casquillos amontonándose y emús que pasan de largo
burst(1166, 1240, rate=10, db=-17, p=-0.1)
casings(1166, 1260, 18, -26)
feet(1170, 1290, 10, -32, 0.4)
add(F(1262), G.whoosh(0.6, rr(), 0.1, 300, 1200), -34)
# 10 · vuelven a intentarlo: botas en el trigo
for k in range(8):
    add(F(1292) + k * 0.36, G.stroll_step(rr()), -30, -0.2 + 0.1 * (k % 3))
add(F(1294), rustle(1.8, rr()), -32)
# 11 · el informe: papel y el sello
add(F(1339), rustle(0.5, rr()), -30)
add(F(1456), G.push_thump(rr()), -20)
# 12 · el mayor habla (sin efectos, la voz manda)
# 13 · balas que rebotan en el casco: ¡como un tanque!
for f0 in (1569, 1574, 1580, 1586, 1592, 1597):
    add(F(f0), ricochet(rr()), -22, R.uniform(-0.3, 0.3))
    add(F(f0), clang(rr(), R.uniform(900, 1300))[: ns(0.4)], -28)
add(F(1601), clang(rr(), 180), -18)
add(F(1601), G.push_thump(rr()), -22)
# 14 · la camioneta se va al atardecer
n14 = ns(F(1700 - 1615))
eng = engine(F(1700 - 1615), rr(), 38)
tq = np.arange(n14) / SR
add(F(1615), eng * np.clip(1 - tq / 2.8, 0.05, 1) ** 1.5, -20, 0.1)
# 15 · los emús lo ven marcharse: bum bum
add(F(1700), drum(rr()), -20, 0.1)
# 16 · hoy: un coche moderno que pasa a lo lejos
car = bp(colored(ns(3.0), rr(), 0.5), 200, 2000, 1) * np.sin(np.linspace(0, np.pi, ns(3.0))) ** 2
add(F(1748), car, -32, -0.5)

# ---------------- mezcla ----------------
ir = make_ir(0.6, 9)
fx = fx + 0.08 * convolve_st(fx.mean(axis=0), ir)
fx = fx[:, :N]
v = np.zeros((2, N))
v[:, :min(N, voice.shape[1])] = voice[:, :N]
vi, fi = integrated(v), integrated(fx)
fx *= dbg((vi - 9.0) - fi) if np.isfinite(fi) else 1.0
mix = v + fx
mix *= dbg(-14.0 - integrated(mix))
ceil = dbg(-1.3)
from scipy.signal import resample_poly
up = np.abs(resample_poly(mix, 4, 1, axis=1)).max(axis=0)  # pico real: envolvente sobremuestreada x4
env = np.maximum(up[: 4 * mix.shape[1]].reshape(-1, 4).max(axis=1), 1e-9)
k = ns(0.004)
gr = np.minimum(1.0, ceil / env)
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
