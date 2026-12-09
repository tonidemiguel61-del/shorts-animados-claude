"""Música + efectos de la prueba «acertijo 3D» (sin voz). Uso desde la raíz: python videos/pruebas/acertijo-3d/herramientas/mezcla.py"""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp, hp, bp, write_wav

V = os.path.join(HERE, "..")
AUD = os.path.join(V, "audio")
# sin voz todavía: «voz» casi muda que solo sirve de referencia de nivel
r = np.random.default_rng(0)
write_wav(os.path.join(AUD, "voz.wav"), np.tile(r.standard_normal(44100 * 11) * 2e-3, (2, 1)))
m = A.Mix(AUD, os.path.join(V, "palabras.json"), seed=8, tail=1.0)
F = lambda f: f / 30.0


def clink(t, db=-14, pitch=1.0):
    """moneda contra madera/metal: parciales inarmónicos cortos"""
    x = tt(0.5)
    y = sum(a * np.sin(phase(np.full(len(x), f0 * pitch))) * np.exp(-x / d) for f0, a, d in [(2400, 1, 0.12), (3900, 0.6, 0.08), (6100, 0.4, 0.05), (900, 0.5, 0.03)])
    m.custom(t, y, db, 0.6 * (r.random() - 0.5))


for i in range(8):  # caen las monedas (DROP = 0.15 s + i*4 cuadros, tardan 12)
    clink(0.15 + F(i * 4 + 12), -14, 0.9 + 0.05 * i)
m.stamp(F(93) + 0.05)            # «1 PESA MÁS»
m.whoosh(4.2)                     # la cámara se abre
m.pop(4.4, pitch=0.7)             # aparece la balanza
for k in range(6):                # monedas a los platos
    side = 6 if k >= 3 else 0
    clink(5.0 + F((k % 3) * 4 + side + 16), -16, 1.1)
m.tick(5.9, -18); m.tick(6.1, -20)  # balanceo
m.pop(6.2, pitch=1.1)             # «SOLO 2 PESADAS»
for k in range(14):               # tecleo del comentario
    m.tick(8.6 + k * F(1.6), -26, 0.3)
m.ding(9.6, 84, -14)
m.music(seed=31, bpm=88, key=2)
m.render(fx_rel=40, music_rel=36, duck_db=0)
