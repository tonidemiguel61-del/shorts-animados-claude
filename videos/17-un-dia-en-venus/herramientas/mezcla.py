"""Efectos + música + voz (Kokoro) para «Un día en Venus» (pixel art: efectos tipo videojuego de 8 bits).
Uso (desde la raíz): python videos/17-un-dia-en-venus/herramientas/mezcla.py
Tiempos: palabras.json (faster-whisper), mismos cues que proyecto/src/videos/tanda4/Venus.tsx."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=1701, tail=0.7)
c = m.cue

def sq(f, d):
    x = tt(d)
    return np.sign(np.sin(phase(f if np.ndim(f) else np.full(len(x), float(f))))) * 0.5

def coin(t, db=-20):
    """moneda de videojuego: dos notas cuadradas"""
    a, b = sq(988, 0.07), sq(1319, 0.25)
    b = b * np.exp(-tt(0.25) / 0.12)
    m.custom(t, np.concatenate([a, b]), db)

def blip(t, f0=660, db=-22, d=0.09):
    m.custom(t, sq(f0, d) * np.exp(-tt(d) / (d / 2)), db)

def sweep(t, f0, f1, d=0.5, db=-22):
    x = tt(d)
    m.custom(t, sq(np.linspace(f0, f1, len(x)), d) * (1 - x / d), db)

def jump(t, db=-20):
    sweep(t, 300, 900, 0.25, db)

for s in ["Y eso", "Venus tarda", "Pero espera,", "Casi", "Allí", "¿Y si", "Es el", "Y lo"]:
    m.whoosh(m.scene(s), -26)
coin(c("año."))
for k in range(3):
    blip(m.scene("Y eso") + 0.1 + k * 0.17, 523 + 200 * k)
for k in range(12):
    blip(c("243") + k * 1.3 / 12, 400 + 40 * k, -26, 0.05)
coin(c("243") + 1.35)
for k in range(12):
    blip(c("225") + k * 2.0 / 12, 300 + 30 * k, -26, 0.05)
coin(c("225") + 2.05)
sweep(c("revés."), 900, 200, 0.6, -18)
for k in range(8):
    blip(c("Casi") + 0.1 + k * 0.08, 440 + 60 * k, -26, 0.05)
sweep(c("no", 2), 700, 150, 0.4, -18)
sweep(c("sale"), 200, 800, 0.9, -24)
sweep(c("pone"), 800, 200, 0.9, -24)
jump(c("pisarlo?"))
sweep(c("460"), 150, 1200, 1.0, -22)
x = tt(1.5)
m.custom(c("plomo."), lp(m.rr().standard_normal(len(x)), 1500) * np.exp(-x / 0.6) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * x)), -24)
coin(c("caliente"))
blip(c("Mercurio"), 880)
for k in range(3):
    blip(c("hermano") + k * 0.15, 659 + 100 * k, -22, 0.12)
coin(c("Compártelo") + 0.2)
m.music(seed=1701, bpm=112, key=-2, stops=[(c("Pero espera,") - 0.1, c("Casi") - 0.05), (c("¿Y si") - 0.1, c("no", 3) - 0.05)])
m.render()
shutil.copy(os.path.join(V, "audio", "mezcla.wav"), os.path.join(ROOT, "proyecto", "public", "tanda4", "venus.wav"))
