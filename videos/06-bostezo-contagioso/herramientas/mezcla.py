"""Efectos + música + voz para «El bostezo contagioso». Uso (desde la raíz del repo): python videos/06-bostezo-contagioso/herramientas/mezcla.py
Los tiempos salen de palabras.json con los mismos cues que proyecto/src/videos/bostezo/Bostezo.tsx."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=606)
c = m.cue


def yawn_sfx(t, db=-24, pitch=1.0, p=0.0):
    """bostezo cómico sintetizado: un «aaah» de vocal que sube y baja (sin palabras)"""
    import sfx_gen as G
    try:
        y = G.whoa(m.rr(), base=150 * pitch, dur=1.3)
    except TypeError:
        x = tt(1.3)
        f = 150 * pitch * (1 + 0.35 * np.sin(np.pi * x / 1.3))
        y = lp(np.sign(np.sin(phase(f))) * np.sin(np.pi * x / 1.3) ** 1.5, 1200)
    m.custom(t, y, db, p)


for s in ["Y no hace", "Más o menos", "Durante años", "Lo curioso", "Muchos científicos", "Y no solo", "Así que si", "Dímelo"]:
    m.whoosh(m.scene(s))
# 1 · reto: tic-tac del cronómetro
for k in range(int(3.0 / 0.5)):
    m.tick(0.2 + k * 0.5, -24, 0.4)
# 2 · oír, pensar, leer
m.pop(c("oír"), pitch=1.1); m.pop(c("pensar"), pitch=1.3); m.stamp(c("leer") + 0.13); yawn_sfx(c("leer") + 1.0, -26)
# 3 · la mitad: bostezos en cadena
for k in range(5):
    m.pop(c("mitad") - 0.4 + k * 0.23, -26, pitch=1.6 + 0.12 * k, p=-0.6 + 0.3 * k)
m.ding(c("mitad"), 84)
# 4 · mito del oxígeno
m.custom(c("experimento") + 0.2, np.random.default_rng(1).standard_normal(int(48000 * 0.8)) * np.hanning(int(48000 * 0.8)), -32)
m.stamp(c("Pues")); yawn_sfx(c("igual."), -24, 0.9)
# 5 · estudio y anillos
m.pop(c("Un estudio")); m.ding(c("el bostezo se"), 79)
for k in range(4):
    m.pop(c("familia") + 0.2 + k * 0.1, -26, pitch=1.4 + 0.1 * k, p=0.4 * (k % 2 * 2 - 1))
m.stamp(c("desconocidos."))
# 6 · empatía
m.pop(c("empatía:"), pitch=0.9); m.stamp(c("empatía:") + 0.2); yawn_sfx(c("más fácil"), -26, 1.15, -0.3); yawn_sfx(c("más fácil") + 0.33, -26, 1.3, 0.3)
# 7 · perro
m.pop(c("perros"), pitch=1.5)
x = tt(1.2); f = 520 * (1 + 0.4 * np.sin(np.pi * x / 1.2)) * (1 - 0.3 * x)
m.custom(c("persona."), lp(np.sin(phase(f)) * np.sin(np.pi * x / 1.2) ** 2, 2500), -26, 0.4)
# 8-9 · cierre
m.sparkle(c("bien.")); m.confetti(c("bien.") + 0.15, -28)
for k in range(3):
    m.pop(m.scene("Dímelo") + 0.15 + k * 0.3, -22, pitch=1.2 + 0.1 * k)
m.pop(c("compártelo,"), pitch=1.2); yawn_sfx(c("pegas.", 2) - 0.1, -22, 0.95)
m.music(seed=66, bpm=96, key=5)
m.render()
