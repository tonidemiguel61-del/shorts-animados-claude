"""Efectos + música + voz (Kokoro) para «¿Por qué los precios acaban en 99?» (serie «¿Por qué pasa…?», explainer plano).
Uso (desde la raíz): python videos/32-por-que-los-precios-acaban-en-99/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda6/Precios.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, lp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=9901, tail=0.7)
c = m.cue

def kaching(t, db=-18):
    """caja registradora: clic + campanita"""
    x = tt(0.05)
    m.custom(t, lp(m.rr().standard_normal(len(x)), 4000) * np.exp(-x / 0.01), db + 2)
    m.ding(t + 0.06, 88, db); m.ding(t + 0.12, 93, db - 3)

def snap(t, db=-14):
    x = tt(0.25)
    m.custom(t, lp(m.rr().standard_normal(len(x)), 7000) * np.exp(-x / 0.02) + np.sin(2 * np.pi * 180 * x) * np.exp(-x / 0.06), db)

for s in ["Porque", "Leemos", "Así", "Pero", "En un estudio,", "¿Más caro…", "Sí.", "Compártelo"]:
    m.whoosh(m.scene(s), -26)
m.whoosh(c("Así", 2) - 0.15, -26)
kaching(c("9,99…"))
m.pop(c("diez"), -20)
m.stamp(c("trampa."), -18)
snap(c("notas."))
for k in range(6):
    m.tick(c("izquierda") + k * 0.17, -28) if hasattr(m, "tick") else None
m.boing(c("primera"), -22)
m.stamp(c("pesa."), -17)
m.pop(c("queda"), -20)
m.ding(c("raro."), 76, -22)
m.pop(c("estudio,"), -22)
m.pop(c("39"), -20); m.pop(c("34."), -20, pitch=0.8)
for k in range(5):
    m.pop(c("vendió") + 0.2 + k * 0.25, -24, pitch=1 + 0.1 * k)
m.boing(c("caro…"), -22)
m.crash(c("grita"), -24)
m.stamp(c("aunque"), -19)
m.sparkle(c("arriba."), -20)
m.whoosh(m.scene("Sígueme"), -26)
m.pop(c("quieres"), -20)
m.tick(c("porqués."), -18); m.ding(c("porqués.") + 0.35, 84, -20); m.sparkle(c("porqués.") + 0.4, -24)
kaching(c("Compártelo"), -20)
m.music(seed=9901, bpm=118, key=2, stops=[(c("Pero") - 0.1, c("En un estudio,") - 0.05), (c("¿Más caro…") - 0.1, c("Sí.") - 0.05)])
m.render()
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda6", "precios.wav"))
