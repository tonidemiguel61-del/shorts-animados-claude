"""Efectos + música + voz para «Tu voz grabada». Uso (desde la raíz del repo): python videos/05-tu-voz-grabada/herramientas/mezcla.py
Los tiempos salen de palabras.json con los mismos cues que proyecto/src/videos/voz/Voz.tsx."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=505)
c = m.cue
# cambios de escena
for s in ["Cuando hablas,", "Y los huesos", "Así que tú", "Pero la grabadora", "Por eso te", "Y aquí viene", "O sea,", "Compártelo"]:
    m.whoosh(m.scene(s))
# 1 · nota de voz
m.tick(0.15); m.pluck(0.2, 79)
m.stamp(c("verdad.") + 0.05)
# 2 · los dos caminos
m.pop(c("Uno,"), pitch=1.3); m.pop(c("otro,"), pitch=0.9); m.ding(c("huesos"), 72, -24)
# 3 · graves sí, agudos no
m.pop(c("graves."), pitch=0.8); m.ding(c("graves.") + 0.2, 84, -22); m.boing(c("graves.") + 0.35, -24)
# 4 · épica
m.sparkle(c("épica.")); m.stamp(c("épica."))
# 5 · grabadora
m.tick(m.scene("Pero la grabadora") + 0.3, -22); m.stamp(c("Sin")); m.pop(c("Justo"), pitch=1.2)
# 6 · no es peor
m.stamp(c("peor.")); m.boing(c("Es que nunca"), -24)
# 7-8 · experimento
m.pop(c("experimento,")); m.ding(c("sin", 2), 79); m.sparkle(c("suya."), -24)
for k in range(4):
    m.pop(c("Casi") + k * 0.08, -24, pitch=1.5 + 0.1 * k)
for k, dt in enumerate([0.0, 0.5, 0.62, 0.74]):
    m.pop(c("nota") + dt, -20, pitch=1.0 + 0.15 * k)
m.ding(c("nota") + 0.9, 88)
# 9 · sorpresa
m.confetti(c("sorpresa.")); m.stamp(c("sorpresa."))
# 10 · CTA
for k in range(4):
    m.pluck(m.scene("Compártelo") + 0.2 + k * 0.27, 76 + 2 * k, -24)
m.pop(c("Compártelo") + 0.4, pitch=1.2)
m.music(seed=55, bpm=100, key=2)
m.render()
