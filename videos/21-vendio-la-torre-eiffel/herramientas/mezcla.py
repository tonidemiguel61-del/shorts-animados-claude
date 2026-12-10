"""Efectos + música + voz (Kokoro) para «El hombre que vendió la Torre Eiffel».
Uso (desde la raíz): python videos/21-vendio-la-torre-eiffel/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda4/Eiffel.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp, bp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=2101, tail=0.7)
c = m.cue

def whistle(t, db=-20):
    """silbato de policía: trino a dos tonos"""
    x = tt(0.7)
    f = 2300 + 250 * np.sign(np.sin(2 * np.pi * 28 * x))
    m.custom(t, np.sin(phase(f)) * np.minimum(x / 0.02, 1) * np.exp(-np.maximum(x - 0.5, 0) / 0.05), db)

def clang(t, db=-16):
    """puerta de hierro de la celda"""
    x = tt(1.4)
    y = sum(np.sin(2 * np.pi * fr * x) * np.exp(-x / d) for fr, d in ((180, 0.5), (433, 0.35), (811, 0.25), (1290, 0.15)))
    m.custom(t, y + 0.5 * lp(m.rr().standard_normal(len(x)), 3000) * np.exp(-x / 0.03), db)

def steps(t, n=6, gap=0.16):
    for k in range(n):
        m.tick(t + k * gap, -20, 0.4 * (k % 2 * 2 - 1))

for s in ["Y luego", "En 1925,", "Se hizo", "Pero el", "Era el", "Lustig huyó", "¿Y qué", "Volvió", "Años", "sigue"]:
    m.whoosh(m.scene(s))
m.stamp(c("vendió") + 0.05)
m.boing(c("otra") + 0.1)
m.ding(c("1925,"), 76, -18)
for k in range(7):
    m.pop(c("carísimas.") + k * 0.07, -24, 1.2 + 0.08 * k, 0.6 * ((k % 3) - 1))
m.pop(c("funcionario"), pitch=0.9)
m.pop(c("secreto"), -22, 0.7)
m.pop(c("París"), pitch=1.1)
for k in range(4):
    m.tick(c("desmontarla") + 0.1 + k * 0.12, -18)
m.sparkle(c("hierro."))
m.pluck(c("mentira."), 52, -16)
m.stamp(c("soborno.") + 0.05)
m.pop(c("pagó") + 0.1, pitch=0.8); m.sparkle(c("pagó") + 0.25, -24)
m.pop(c("además") + 0.1, pitch=1.0); m.sparkle(c("además") + 0.25, -24)
steps(c("Lustig huyó"), 8, 0.14)
m.boing(c("avergonzado,"), -22)
for k in range(3):
    m.pop(m.scene("¿Y qué") + 0.05 + k * 0.13, -20, 1.0 + 0.15 * k)
whistle(c("delataron,"))
steps(c("escapó."), 6, 0.13)
clang(c("Alcatraz,"))
m.stamp(c("dinero.", 2) + 0.05)
m.sparkle(c("sigue"), -22)
m.pop(c("Compártelo") + 0.2, pitch=1.2)
m.music(seed=2101, bpm=104, key=-3, stops=[(c("Pero el") - 0.1, c("Era el") - 0.05), (c("¿Y qué") - 0.1, c("Volvió") - 0.05)])
m.render()
os.makedirs(os.path.join(ROOT, "proyecto", "public", "tanda4"), exist_ok=True)
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda4", "eiffel.wav"))
