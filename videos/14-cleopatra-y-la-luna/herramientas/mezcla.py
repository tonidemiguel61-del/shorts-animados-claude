"""Efectos + música + voz (Kokoro) para «Cleopatra, la Luna y los mamuts».
Uso (desde la raíz): python videos/14-cleopatra-y-la-luna/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda4/Cleopatra.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp, bp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=1401, tail=0.7)
c = m.cue

def trumpet(t, db=-20):
    """barrito de mamut: tono nasal que sube y baja"""
    x = tt(0.9)
    f = 420 + 260 * np.sin(np.pi * x / 0.9) + 20 * np.sin(2 * np.pi * 30 * x)
    y = np.sign(np.sin(phase(f))) * np.sin(np.pi * x / 0.9) ** 0.5
    m.custom(t, bp(y, 300, 3000, 1), db)

def blocks(t, n=4):
    for k in range(n):
        x = tt(0.2)
        m.custom(t + k * 0.35, lp(m.rr().standard_normal(len(x)), 900) * np.exp(-x / 0.04), -22)

def wind(t, d=3.0, db=-24):
    x = tt(d)
    m.custom(t, bp(m.rr().standard_normal(len(x)), 300, 1400, 1) * np.sin(np.pi * x / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * x)), db)

for s in ["Y no", "La Gran", "Pero lo", "Mientras", "¿Y sabes", "La Universidad", "La historia"]:
    m.whoosh(m.scene(s), -24)
m.pop(c("Luna"), pitch=1.2); m.sparkle(c("Luna") + 0.1, -26)
m.pop(c("pirámides."), pitch=0.8)
m.whoosh(c("cerca"), -26)
m.boing(c("loco."), -22)
m.ding(c("2560"), 72, -20)
m.pluck(c("2500"), 64, -20)
m.pop(c("Neil"), pitch=1.3); m.ding(c("2000."), 84, -20)
trumpet(c("mamuts"))
blocks(m.scene("Mientras"))
wind(c("todavía"))
m.sparkle(c("Ártico."), -24)
m.pop(c("Imperio"), pitch=0.9)
m.ding(c("1096."), 79, -20)
m.pop(c("Tenochtitlan,"), pitch=1.1); m.ding(c("fundó"), 76, -22)
m.pluck(c("200"), 67, -20)
for k in range(5):
    m.tick(c("apretada") + k * 0.1, -20)
m.pop(c("Compártelo") + 0.2, pitch=1.2)
m.music(seed=1401, bpm=96, key=2, stops=[(c("Pero lo") - 0.1, c("Mientras") - 0.05), (c("¿Y sabes") - 0.1, c("La Universidad") - 0.05)])
m.render()
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda4", "cleopatra.wav"))
