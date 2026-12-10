"""Música + efectos de la prueba cartoon (sin voz). Uso desde la raíz: python videos/pruebas/estilo-cartoon/herramientas/mezcla.py [estilo]"""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import write_wav

V = os.path.join(HERE, "..")
AUD = os.path.join(V, "audio")
r = np.random.default_rng(0)
write_wav(os.path.join(AUD, "voz.wav"), np.tile(r.standard_normal(44100 * 10) * 2e-3, (2, 1)))  # referencia de nivel casi muda
ESTILO = sys.argv[1] if len(sys.argv) > 1 else "cartoon"
MUS = {"cartoon": (12, 112, 5), "plastilina": (21, 100, 0), "anime": (33, 104, 7), "pixel": (44, 120, 9), "flat": (55, 96, 2), "3d": (66, 92, 3), "ink": (77, 108, 4)}[ESTILO]
m = A.Mix(AUD, os.path.join(V, "palabras.json"), seed=5, tail=0.85)
F = lambda f: f / 30.0
for k in range(11):  # pasos (cada medio ciclo de 0.32 rad/cuadro ≈ 9.8 cuadros)
    m.tick(F(5 + k * 9.8), -20, 0.3 * (k % 2 * 2 - 1))
m.pop(F(12), pitch=1.2)          # aparece el rótulo
m.pop(F(100), pitch=0.9); m.sparkle(F(102), -24)   # cerebro
m.boing(F(140), -20)              # pila
for k in range(6):
    m.pluck(F(150) + k * 0.15, 72 + 2 * k, -24)
m.ding(F(180), 84, -16)           # 20 %
m.crash(F(196), -20) if hasattr(m, "crash") else None
m.whoosh(F(198))                  # vuelan los papeles
m.stamp(F(236)); m.confetti(F(238)) if hasattr(m, "confetti") else None
m.music(seed=MUS[0], bpm=MUS[1], key=MUS[2])
m.render(fx_rel=40, music_rel=37, duck_db=0)
if ESTILO != "cartoon":
    import shutil
    shutil.copy(os.path.join(AUD, "mezcla.wav"), os.path.join(AUD, f"mezcla_{ESTILO}.wav"))
