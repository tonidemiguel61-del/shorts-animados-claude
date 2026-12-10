"""Efectos + música + voz (Kokoro) para «La caca cúbica del wombat».
Uso (desde la raíz): python videos/19-caca-cubica-del-wombat/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda4/Wombat.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=1901, tail=0.7)
c = m.cue

def squish(t, d=0.35, db=-18, up=False):
    """ruido de plastilina: blando, grave y con «chof»"""
    x = tt(d)
    f = (90 + 260 * x / d) if up else (300 - 200 * x / d)
    y = np.sin(phase(f)) * np.sin(np.pi * x / d) + 0.3 * lp(m.rr().standard_normal(len(x)), 700) * np.exp(-x / 0.05)
    m.custom(t, y, db)

def plop(t, db=-17):
    x = tt(0.25)
    m.custom(t, np.sin(phase(420 * np.exp(-x / 0.05) + 80)) * np.exp(-x / 0.07), db)

for s in ["Y el", "Es el", "Cada", "Pero descubrir", "Su intestino", "Ganaron", "¿Y para", "Se cree", "La naturaleza"]:
    m.whoosh(m.scene(s), -24)
plop(c("caca")); m.boing(c("cubo."))
for k in range(3):
    m.pop(m.scene("Y el") + 0.1 + k * 0.2, -22, 1.1 + 0.15 * k)
m.pop(c("Australia,"), pitch=0.8)
m.pop(c("koala."), pitch=1.3); m.sparkle(c("koala.") + 0.1, -26)
for k in range(18):
    plop(c("decenas") + k * 50 / 30 / 18, -24 - (k % 3))
for k in range(4):
    m.ding(c("esquinas") + k * 0.13, 84 + 3 * k, -26)
m.pop(c("premio"), pitch=1.0)
m.tick(c("rígidas"), -18); m.pop(c("elásticas."), pitch=1.4)
for k in range(5):
    squish(c("apretar,") + k * 0.45, 0.35, -20, up=k % 2 == 0)
m.stamp(c("esquinas", 2))
m.confetti(c("Ganaron") + 0.2); m.sparkle(c("Ig"))
for k in range(4):
    m.pop(c("reír.") + k * 0.12, -22, 1.5 + 0.1 * (k % 2))
m.boing(c("cuadrada?"), -20)
plop(c("rocas")); plop(c("troncos,"))
m.ding(c("territorio."), 79, -20)
x = tt(1.2)
m.custom(c("no") + 0.05, np.sin(phase(np.full(len(x), 70.0))) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * x)) * np.exp(-x / 0.5), -22)
m.sparkle(c("solución."), -22)
m.pop(c("Compártelo") + 0.2, pitch=1.2)
m.music(seed=1901, bpm=100, key=5, stops=[(c("Pero descubrir") - 0.1, c("Su intestino") - 0.05), (c("¿Y para") - 0.1, c("Se cree") - 0.05)])
m.render()
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda4", "wombat.wav"))
