"""Efectos + música + voz para «Las bombas de Palomares». Uso (desde la raíz del repo): python videos/13-bombas-de-palomares/herramientas/mezcla.py
Los tiempos salen de palabras.json con los mismos cues que proyecto/src/videos/palomares/Palomares.tsx."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp, hp, bp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=1966, tail=0.35)
c = m.cue


def drone(t, d=2.5, db=-20, f0=110.0):
    """motor de avión: zumbido grave"""
    x = tt(d); r = m.rr()
    y = (np.sin(phase(np.full(len(x), f0))) + 0.5 * np.sin(phase(np.full(len(x), f0 * 1.5)))) * 0.4 + 0.5 * lp(r.standard_normal(len(x)), 400)
    m.custom(t, y * np.sin(np.pi * x / d), db)


def boom(t, db=-9, d=1.4):
    x = tt(d); r = m.rr()
    y = np.sin(phase(45 - 20 * x / d)) * np.exp(-x / 0.35) + lp(r.standard_normal(len(x)), 1800) * np.exp(-x / 0.2)
    m.custom(t, y, db)


def splash(t, db=-16):
    x = tt(0.8); r = m.rr()
    m.custom(t, bp(r.standard_normal(len(x)), 500, 6000, 1) * np.exp(-x / 0.18), db)


def sonar(t, db=-22):
    x = tt(1.0)
    m.custom(t, np.sin(phase(np.full(len(x), 1400.0))) * np.exp(-x / 0.25), db)


def geiger(t, d=1.5, db=-24):
    r = m.rr(); n = int(d * 14)
    for k in range(n):
        tk = t + d * r.random(); x = tt(0.006)
        m.custom(tk, r.standard_normal(len(x)), db, 0.4 * (r.random() - 0.5))


def flash(t):
    x = tt(0.25); m.custom(t, hp(m.rr().standard_normal(len(x)), 4000) * np.exp(-x / 0.03), -24)


for s in ["Y una de ellas", "Un bombardero", "Al repostar", "No hubo", "En dos bombas", "Y la cuarta", "Estados Unidos", "La sacaron", "Y para demostrar", "Sesenta"]:
    m.whoosh(m.scene(s))
# gancho
m.stamp(c("1966,"))
for k in range(4):
    m.pop(c("cuatro") + k * 0.15, pitch=1.0 + 0.1 * k)
m.ding(c("ochenta"), 76, -18)
# bombardero
drone(m.scene("Un bombardero"), 6.5, -22)
m.stamp(c("Hiroshima."))
drone(m.scene("Al repostar"), 1.6, -22, 140)
boom(c("chocó")); m.pop(c("siete"), pitch=0.7)
for k in range(4):
    m.whoosh(c("cayeron", 2) + k * 0.2)
# bucle
m.stamp(c("nuclear.")); m.pop(c("Pero lo que"), pitch=0.8)
# plutonio
boom(c("estalló"), -12, 1.0); geiger(c("plutonio"), 2.0)
m.pop(c("La tercera"), pitch=1.1); m.tick(c("intacta"), -18)
# la cuarta
splash(c("Desapareció"))
# búsqueda
for k in range(3):
    sonar(c("barcos,") + k * 0.9)
m.pop(c("pescador"), pitch=1.2); m.ding(c("señaló"), 84, -18)
m.ding(m.scene("La sacaron") + 0.2, 72, -20); m.sparkle(c("profundidad."), -26)
# baño
splash(c("bañó"), -14)
for k in range(4):
    flash(c("bañó") + 0.3 + k * 0.35)
# final
geiger(c("contaminada.") - 0.2, 1.2, -26)
m.pop(c("Compártelo:") + 0.2, pitch=1.2)
m.music(seed=66, bpm=92, key=9, stops=[(c("chocó") - 0.1, c("y las bombas")), (c("No hubo") - 0.1, c("En dos bombas") - 0.2)])
m.render()
