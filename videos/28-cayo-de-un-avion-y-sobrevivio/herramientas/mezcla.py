"""Efectos + música + voz (Kokoro) para «Cayó de un avión y sobrevivió» (cartoon).
Uso (desde la raíz): python videos/28-cayo-de-un-avion-y-sobrevivio/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda4/Juliane.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, lp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=2871, tail=0.7)
c = m.cue

def noise(d, cut):
    return lp(m.rr().standard_normal(len(tt(d))), cut)

def thunder(t, db=-16):
    x = tt(2.2)
    crack = noise(2.2, 6000) * np.exp(-x / 0.08)
    rumble = noise(2.2, 250) * np.exp(-x / 0.9) * 3
    m.custom(t, crack + rumble, db)

def wind(t, d, db=-26):
    x = tt(d)
    m.custom(t, noise(d, 900) * np.sin(np.pi * x / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * x)), db)

def bird(t, db=-28):
    x = tt(0.18)
    f = 2800 + 1200 * np.sin(2 * np.pi * 14 * x)
    m.custom(t, np.sin(2 * np.pi * np.cumsum(f) / 48000) * np.sin(np.pi * x / 0.18), db)

def water(t, d, db=-30):
    x = tt(d)
    m.custom(t, noise(d, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 3 * x)) * np.minimum(1, np.minimum(x, d - x) / 0.3), db)

wind(c("cayó") - 0.1, 2.8, -22)
m.whoosh(c("tres"), -22)
m.sparkle(c("sobrevivió."), -20)
m.whoosh(m.scene("Y lo"), -24); m.boing(c("peor"), -24)
m.pop(c("Perú,"), -20); m.stamp(c("1971."), -18)
m.pop(c("Juliane"), -22)
thunder(c("rayo") - 0.05, -14)
m.crash(c("partió"), -20)
wind(c("cayó", 2) - 0.1, 2.6, -20)
m.whoosh(c("selva."), -22)
for k, s in enumerate(["Pero", "Despertó", "herida", "zapato.", "¿Cómo", "agua.", "Siguió", "encontraron."]):
    bird(c(s) + 0.3 + 0.07 * k, -30)
m.pop(c("sola,"), -22); m.ding(c("zapato."), 79, -22)
m.boing(c("¿Cómo"), -24)
m.pop(c("su", 3), -22); m.ding(c("agua."), 84, -22)
water(c("Siguió") - 0.2, c("encontraron.") + 0.8 - c("Siguió"), -30)
for k in range(4):
    m.pluck(c("días,") + k * 0.18, 67 + 2 * k, -26) if hasattr(m, "pluck") else None
m.sparkle(c("encontraron."), -20)
m.stamp(c("única"), -18); m.confetti(c("superviviente."), -22)
m.pop(c("Compártelo"), -20)
m.music(seed=2871, bpm=104, key=-3, stops=[(c("rayo") - 0.1, c("cayó", 2) - 0.05), (c("Pero") - 0.1, c("Despertó") - 0.05)])
m.render()
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda4", "juliane.wav"))
