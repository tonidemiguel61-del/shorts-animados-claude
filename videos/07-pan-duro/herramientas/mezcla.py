"""Efectos + música + voz para «El pan duro». Uso (desde la raíz del repo): python videos/07-pan-duro/herramientas/mezcla.py
Los tiempos salen de palabras.json con los mismos cues que proyecto/src/videos/pan/Pan.tsx."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
import c2d_audio as A
from dsp import tt, phase, lp, hp, bp

V = os.path.join(HERE, "..")
m = A.Mix(os.path.join(V, "audio"), os.path.join(V, "palabras.json"), seed=707)
c = m.cue
F = lambda f: f / 30.0


def knock(t, db=-12):
    """pan duro contra la mesa: golpe de madera hueco"""
    x = tt(0.25); r = m.rr()
    y = np.sin(phase(np.full(len(x), 210.0))) * np.exp(-x / 0.035) + 0.6 * np.sin(phase(np.full(len(x), 470.0))) * np.exp(-x / 0.02)
    y += bp(r.standard_normal(len(x)), 800, 4000, 1) * np.exp(-x / 0.006)
    m.custom(t, y, db)


def spray(t, n=3):
    for k in range(n):
        x = tt(0.16); m.custom(t + k * 0.3, hp(m.rr().standard_normal(len(x)), 3000) * np.exp(-x / 0.05), -24, 0.4)


def oven_ding(t):
    m.ding(t, 88, -16); m.ding(t + 0.02, 95, -22)


def sizzle(t, d=1.2, db=-30):
    x = tt(d); r = m.rr()
    y = hp(r.standard_normal(len(x)), 2500) * (0.5 + 0.5 * (r.random(len(x)) > 0.97)) * np.sin(np.pi * x / d)
    m.custom(t, y, db)


def freeze(t):
    for k in range(6):
        m.add(t + k * 0.05, np.sin(phase(np.full(len(tt(0.4)), 1800.0 + 300 * k))) * np.exp(-tt(0.4) / 0.08), -28, 0.5 * (k % 2 * 2 - 1))


for s in ["Al hornearlo,", "Pero al enfriarse,", "Se llama", "Por eso hay", "Un poco", "Eso sí,", "Y ojo:", "¿Lo quieres", "Compártelo"]:
    m.whoosh(m.scene(s))
knock(F(8)); knock(F(20))
m.stamp(c("cristalizando."))
# horno: gotas absorbidas e hinchado
for k in range(5):
    m.pluck(c("absorbe") + k * 0.12, 84 - 2 * k, -26, 0.3 * (k % 2 * 2 - 1))
m.boing(c("hincha,"), -22)
# cristalización
for k in range(6):
    m.tick(c("ordenarse") + k * 0.15, -22, 0.4 * (k % 2 * 2 - 1))
m.sparkle(c("cristales."), -24); m.pop(c("expulsan"), pitch=1.4); m.stamp(c("duro."))
# retrogradación
m.pop(m.scene("Se llama") + 0.1, pitch=0.9); m.ding(c("casi no"), 79)
# truco
m.pop(m.scene("Por eso hay") + 0.1); sizzle(c("calientas,")); m.stamp(c("tierno."))
spray(c("Un poco")); sizzle(c("unos minutos"), 1.6, -28); oven_ding(c("recién")); m.stamp(c("recién") + 0.05)
# cómetelo
m.pop(c("enseguida,"), pitch=1.3)
# nevera
m.stamp(c("peor"))
for k in range(9):
    m.tick(c("Con ese frío,") + k * 0.2, -24, -0.4)
m.pop(c("rápido"), pitch=1.2); m.pop(c("encimera."), pitch=0.8)
# congelador
freeze(c("congelador.")); m.stamp(c("pausa."))
# CTA
m.stamp(c("tira")); m.pop(c("tira") + 0.4, pitch=1.3)
m.music(seed=77, bpm=104, key=7, stops=[(F(6), F(24))])
m.render()
