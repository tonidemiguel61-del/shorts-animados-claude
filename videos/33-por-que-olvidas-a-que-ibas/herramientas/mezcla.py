"""Efectos + música + voz (Kokoro) para «¿Por qué olvidas a qué ibas?» (serie «¿Por qué pasa…?», explainer).
Uso (desde la raíz): python videos/33-por-que-olvidas-a-que-ibas/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda6/Puerta.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, lp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=3307, tail=0.7)
c = m.cue

def steps(t, n, gap=0.32, db=-30):
    for k in range(n):
        x = tt(0.06)
        m.custom(t + k * gap, lp(m.rr().standard_normal(len(x)), 900) * np.exp(-x / 0.015), db)

def creak(t, db=-26):
    x = tt(0.5)
    f = 300 + 120 * np.sin(2 * np.pi * 3 * x)
    m.custom(t, np.sign(np.sin(2 * np.pi * np.cumsum(f) / 48000)) * 0.3 * np.sin(np.pi * x / 0.5) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * x)), db)

def poof(t, db=-22):
    x = tt(0.3)
    m.custom(t, lp(m.rr().standard_normal(len(x)), 2500) * np.exp(-x / 0.07), db)

for s in ["No", "Tu", "Al", "Pero", "En un estudio,", "¿Y cómo", "Repite", "Sígueme", "compártelo"]:
    m.whoosh(m.scene(s), -26)
steps(0.27, 6)
m.pop(0.1, -22)
poof(0.27 + 50 * (540 - 170) / 630 / 30)
m.boing(c("olvidas"), -21)
m.stamp(c("memoria."), -19)
creak(c("culpa"))
m.stamp(c("puerta."), -18)
for k in range(3):
    m.pop(c("guarda") + k * 0.45, -22, pitch=1 + 0.15 * k)
steps(c("cruzar"), 4)
m.stamp(c("cierra"), -21)
m.sparkle(c("abre"), -22)
m.ding(c("atrás."), 72, -22)
m.ding(c("curioso."), 76, -22)
m.pop(c("estudio,"), -22)
steps(c("olvidaba"), 7, 0.33, -32)
poof(c("olvidaba") + 70 * (540 - 150) / 750 / 30)
m.pop(c("ella."), -20); m.boing(c("ella.") + 0.15, -24)
m.ding(c("evitas?"), 84, -20)
steps(c("Repite") + 0.13, 5)
m.sparkle(c("vas."), -20)
m.pop(c("quieres"), -20)
m.tick(c("porqués."), -18); m.ding(c("porqués.") + 0.35, 84, -20); m.sparkle(c("porqués.") + 0.4, -24)
m.pop(c("compártelo"), -20)
m.music(seed=3307, bpm=112, key=-1, stops=[(c("Pero") - 0.1, c("En un estudio,") - 0.05), (c("¿Y cómo") - 0.1, c("Repite") - 0.05)])
m.render()
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda6", "puerta.wav"))
