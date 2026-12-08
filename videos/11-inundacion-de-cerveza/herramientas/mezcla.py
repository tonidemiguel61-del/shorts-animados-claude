"""Efectos + música + voz para «La inundación de cerveza». Uso (desde la raíz del repo): python videos/11-inundacion-de-cerveza/herramientas/mezcla.py
Los tiempos salen de palabras.json con los mismos cues que proyecto/src/videos/cerveza/Cerveza.tsx."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp, hp, bp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=1114, tail=0.35)
c = m.cue


def wave(t, d=1.8, db=-16):
    """ola de líquido: ruido grave que crece y rompe"""
    x = tt(d); r = m.rr()
    env = np.minimum(x / (0.4 * d), 1) * np.exp(-np.maximum(x - 0.4 * d, 0) / (0.35 * d))
    y = lp(r.standard_normal(len(x)), 900) * env + 0.4 * bp(r.standard_normal(len(x)), 1500, 5000, 1) * env ** 2
    m.custom(t, y, db)


def creak(t, d=0.9, db=-20):
    """madera/hierro que cede: tono que baja con vibrato áspero"""
    x = tt(d)
    f = 140 - 60 * x / d + 18 * np.sin(2 * np.pi * 23 * x)
    y = np.sign(np.sin(phase(f))) * 0.5 * np.sin(np.pi * x / d) ** 2
    m.custom(t, bp(y, 200, 2500, 1), db)


def burst(t, db=-10):
    x = tt(0.9); r = m.rr()
    y = np.sin(phase(np.full(len(x), 55.0))) * np.exp(-x / 0.25) + lp(r.standard_normal(len(x)), 2500) * np.exp(-x / 0.12)
    m.custom(t, y, db)


def thud(t, db=-14):
    x = tt(0.4)
    m.custom(t, np.sin(phase(np.full(len(x), 80.0))) * np.exp(-x / 0.08), db)


def bubbles(t, n=8):
    for k in range(n):
        m.pop(t + k * 0.11, -28, 1.6 + 0.4 * m.rr().random(), 0.5 * (k % 2 * 2 - 1))


for s in ["Pero lo peor", "En la fábrica", "Una hora", "Pero el problema", "Saint", "Cuentan", "En el juicio", "Y la fábrica,", "Compártelo"]:
    m.whoosh(m.scene(s))
# gancho
wave(0.0, 2.2, -14); m.stamp(c("1814,"))
# intro (bucle 1): silencio musical + mazo
m.pop(c("juez"), pitch=0.7)
thud(c("juez") + 0.2)
# fábrica
m.pop(c("siete"), pitch=1.1)
creak(c("soltó.") - 0.3); m.tick(c("soltó.") + 0.2, -18)
for k in range(5):
    m.tick(c("Una hora") + k * 0.2, -24, 0.3 * (k % 2 * 2 - 1))
burst(c("reventó…")); m.stamp(c("reventó…") + 0.1); wave(c("reventó…") + 0.2, 1.6, -18)
thud(c("tumbó") + 0.2); thud(c("tumbó") + 0.55, -16); thud(c("dominó."), -15)
# bucle 2: el muro
m.ding(c("detrás"), 64, -20)
# Saint Giles
m.pop(m.scene("Saint") + 0.2, pitch=0.9)
burst(c("tiraron"), -14); wave(c("Cientos"), 2.4, -16); bubbles(c("llenaron"))
for k in range(8):
    m.ding(c("Murieron") + 0.1 + k * 0.07, 84, -30)
# leyenda
for k in range(3):
    m.pop(c("cazos") + k * 0.18, pitch=1.3 + 0.1 * k)
m.stamp(c("leyenda…"))
# juicio
thud(c("Dios.") + 0.05, -10); m.stamp(c("Dios.") + 0.08)
m.pop(c("Nadie"), pitch=0.8)
m.confetti(c("impuestos")); m.ding(c("impuestos"), 88, -18)
# CTA
m.pop(c("Compártelo") + 0.2, pitch=1.2)
m.music(seed=114, bpm=96, key=2, stops=[(c("Pero lo peor") - 0.1, c("juez") + 0.4), (c("Murieron") - 0.1, c("Cuentan") - 0.2)])
m.render()
