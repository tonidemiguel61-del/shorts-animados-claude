"""Mezcla de los vídeos del estilo «glow» (86 piel de gallina): voz + música ambiental suave + efectos.
Uso: python plantillas/audio/glow.py 86
Lee videos/<n>-*/audio/voz.wav y palabras.json; escribe audio/sfx.wav, audio/mezcla.wav (-14 LUFS)
y la copia proyecto/public/glow/<nombre>.wav."""
import os, sys, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, lp, hp, bp, phase, colored
import sfx_gen as G
import historias3d as H3

NAMES = {86: "gallina", 87: "canas", 88: "huellas", 89: "feo", 90: "autolavado", 92: "metro"}


def ping(r, f0=1800.0, d=0.5):
    """destello: dos senos agudos que se apagan (rótulos y brillos)"""
    t = tt(d)
    y = sum(np.sin(2 * np.pi * f0 * m * t) * np.exp(-t * (7 + 3 * k)) * a for k, (m, a) in enumerate([(1, 1), (1.5, 0.5), (2.01, 0.3)]))
    return y * np.clip(t / 0.004, 0, 1)


def pop(r):
    t = tt(0.12)
    f = 420 * np.exp(-t * 18) + 180
    return np.sin(phase(f)) * np.exp(-t * 30) * np.clip(t / 0.002, 0, 1)


def riser(d, r):
    t = tt(d)
    n = colored(len(t), r, -1.0)
    y = bp(n, 600, 3000) * (t / d) ** 2
    return y + 0.4 * np.sin(phase(300 + 500 * (t / d) ** 2)) * (t / d) ** 2


def squeak(r):
    t = tt(0.18)
    f = 3200 + 900 * np.sin(np.pi * t / 0.18)
    return np.sin(phase(f)) * np.sin(np.pi * t / 0.18) ** 2


def hiss(r, d=0.7):
    t = tt(d)
    return hp(colored(len(t), r, 0.0), 2500) * np.clip(t / 0.05, 0, 1) * np.exp(-t * 3)


def ambient(d, r, chords=((220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7), (164.8, 207.7, 246.9)), bar=3.2):
    """colchón ambiental: acordes suaves que cambian cada `bar` s + arpegio de campanitas muy bajo"""
    t = tt(d)
    y = np.zeros(len(t))
    nb = int(np.ceil(d / bar))
    for b in range(nb):
        ch = chords[b % len(chords)]
        a0, a1 = ns(b * bar), min(len(t), ns((b + 1) * bar + 0.8))
        tl = t[a0:a1] - b * bar
        env = np.clip(tl / 0.9, 0, 1) * np.clip(((bar + 0.8) - tl) / 0.9, 0, 1)
        seg = sum(np.sin(2 * np.pi * f * tl + 0.25 * np.sin(2 * np.pi * 0.3 * tl + k)) for k, f in enumerate(ch)) * env
        y[a0:a1] += seg
        for k in range(8):  # arpegio
            s0 = ns(b * bar + k * bar / 8)
            if s0 >= len(t):
                break
            dn = min(len(t) - s0, ns(0.9))
            tn = t[:dn]
            y[s0:s0 + dn] += 0.35 * np.sin(2 * np.pi * ch[k % 3] * 2 * tn) * np.exp(-tn * 5)
    return lp(y, 2600)


class Mix(H3.Mix):
    def finish(self, fx_rel=-9.0):
        H3.NAMES[self.n] = NAMES[self.n]
        super().finish(fx_rel)
        src = os.path.join(H3.ROOT, "proyecto", "public", "historias", NAMES[self.n] + ".wav")
        dst = os.path.join(H3.ROOT, "proyecto", "public", "glow")
        os.makedirs(dst, exist_ok=True)
        shutil.move(src, os.path.join(dst, NAMES[self.n] + ".wav"))


def cues_86(m):
    at, rr, end = m.at, m.rr, m.dur
    b1, b2 = m.at("pero"), m.at("sirve")
    # música: entra suave, se corta en los dos bucles y vuelve
    m.bed(0, b1 - 0.1, lambda d: ambient(d, rr()), -30)
    m.bed(m.at("con", 3), b2 - 0.6, lambda d: ambient(d, rr()), -30)
    m.bed(m.at("ratones") - 0.1, end, lambda d: ambient(d, rr(), bar=2.8), -30)
    m.add(b1 - 1.0, riser(1.0, rr()), -30)
    m.add(b2 - 1.2, riser(1.0, rr()), -30)
    # cambios de plano: whoosh
    for w, k in [("es", 1), ("cada", 1), ("frio", 1), ("mucho", 1), ("pero", 1), ("miedo", 1), ("ti", 1), ("sirve", 1), ("ratones", 1), ("ese", 1), ("sigueme", 1), ("compartelo", 1)]:
        m.add(at(w, k) - 0.25, G.whoosh(0.5, rr()), -27)
    # gancho: la piel se pone de gallina (crepitar suave)
    m.add(at("gallina") - 0.2, ping(rr(), 1500, 0.9), -30)
    m.bed(at("gallina"), at("gallina") + 1.0, lambda d: G.rattle(d, rr(), 40), -40)
    # rótulos
    for w, k in [("antepasados", 1), ("musculo", 1), ("punta", 1), ("aire", 1), ("abrigo", 1), ("grande", 1), ("harvard", 1), ("nuevo", 1)]:
        m.add(at(w, k), pop(rr()), -26)
        m.add(at(w, k) + 0.02, ping(rr(), 2200, 0.4), -34)
    # frío
    m.bed(at("frio"), at("mucho"), lambda d: G.breeze(d, rr(), 1.0), -32)
    m.bed(at("ratones"), at("sigueme"), lambda d: G.breeze(d, rr(), 0.8), -36)
    # gato que bufa
    m.add(at("eriza") - 0.1, hiss(rr(), 0.8), -27, 0.2)
    m.add(at("granitos"), ping(rr(), 1700, 0.7), -30)
    m.add(at("ratones") + 0.2, squeak(rr()), -30, 0.1)
    m.add(at("ratones") + 0.45, squeak(rr()), -32, 0.1)
    m.add(at("crezca"), ping(rr(), 1300, 1.2), -30)
    # seguir: clic + destello
    m.add(at("porques") - 0.05, G.push_thump(rr()), -26)
    m.add(at("porques"), ping(rr(), 2400, 0.8), -28)
    m.add(at("cancion"), ping(rr(), 1600, 1.0), -30)


def _common(m, b1, b2, cuts, pills):
    at, rr, end = m.at, m.rr, m.dur
    m.bed(0, b1 - 0.1, lambda d: ambient(d, rr()), -30)
    m.bed(at("pero") + 1.0, b2 - 0.6, lambda d: ambient(d, rr()), -30)
    m.bed(b2 + 1.2, end, lambda d: ambient(d, rr(), bar=2.8), -30)
    m.add(b1 - 1.0, riser(1.0, rr()), -30)
    m.add(b2 - 1.2, riser(1.0, rr()), -30)
    for w, k in cuts:
        m.add(at(w, k) - 0.25, G.whoosh(0.5, rr()), -27)
    for w, k in pills:
        m.add(at(w, k), pop(rr()), -26)
        m.add(at(w, k) + 0.02, ping(rr(), 2200, 0.4), -34)
    m.add(at("porques") - 0.05, G.push_thump(rr()), -26)
    m.add(at("porques"), ping(rr(), 2400, 0.8), -28)


def cues_87(m):
    at, rr = m.at, m.rr
    _common(m, at("pero"), at("estres", 1), [("porque", 1), ("en", 1), ("con", 1), ("pero", 1), ("una", 1), ("parece", 1), ("estres", 1), ("ratones", 1), ("personas", 1), ("sigueme", 1), ("compartelo", 1)],
            [("pintura", 1), ("melanina", 1), ("blanca", 1), ("harvard", 1), ("semanas", 1)])
    m.add(at("canas") - 0.2, ping(rr(), 1500, 0.9), -30)
    m.add(at("agotando"), ping(rr(), 900, 1.2), -32)
    m.add(at("ratones") + 0.2, squeak(rr()), -30, 0.1)
    m.add(at("ratones") + 0.45, squeak(rr()), -32, 0.1)
    m.add(at("agota"), ping(rr(), 1100, 1.0), -31)
    m.add(at("recuperaban"), ping(rr(), 1700, 1.0), -29)
    m.add(at("recuperaban") + 0.18, ping(rr(), 2300, 0.9), -31)


def cues_88(m):
    at, rr = m.at, m.rr
    _common(m, at("pero"), at("somos"), [("para", 1), ("cuando", 1), ("asi", 1), ("pero", 1), ("se", 1), ("ni", 1), ("somos", 1), ("no", 1), ("tienen", 2), ("tanto", 1), ("sigueme", 1), ("compartelo", 1)],
            [("sentir", 1), ("vibran", 1), ("nacer", 1), ("gemelos", 1), ("koalas", 1), ("policia", 1)])
    m.add(at("huellas") - 0.2, ping(rr(), 1500, 0.9), -30)
    m.bed(at("deslizas"), at("asi"), lambda d: G.rattle(d, rr(), 60), -40)
    m.add(at("nervios"), ping(rr(), 1300, 0.8), -31)
    m.add(at("fina"), ping(rr(), 2600, 0.7), -32)
    m.add(at("confundir"), ping(rr(), 880, 0.5), -32)
    m.add(at("confundir") + 0.3, ping(rr(), 660, 0.5), -32)


def cues_89(m):
    at, rr = m.at, m.rr
    _common(m, at("pero", 2), at("verdad"), [("tu", 2), ("porque", 1), ("pero", 1), ("guapo", 1), ("mucha", 1), ("al", 1), ("curra", 1), ("pero", 2), ("un", 1), ("cuanto", 1), ("menos", 1), ("con", 1), ("verdad", 1), ("si", 1), ("hacer", 1), ("sigueme", 1), ("compartelo", 1), ("vaya", 1)],
            [("impone", 1), ("universidad", 1), ("trato", 1), ("gusto", 1), ("nota", 1)])
    m.add(at("feo") - 0.05, ping(rr(), 1500, 0.9), -30)
    m.add(at("feo") + 0.2, pop(rr()), -30); m.add(at("feo") + 0.4, pop(rr()), -31)
    m.add(at("abre"), G.whoosh(0.6, rr()), -28); m.add(at("abre") + 0.2, ping(rr(), 1800, 1.0), -30)
    m.add(at("rechace"), ping(rr(), 700, 0.6), -30)
    m.add(at("hablan"), pop(rr()), -28)
    for w in ("reir", "escucha", "pregunta"):
        m.add(at(w), pop(rr()), -27); m.add(at(w) + 0.02, ping(rr(), 2000, 0.4), -34)
    m.add(at("parecian"), riser(0.6, rr()), -32)
    m.add(at("si"), ping(rr(), 2400, 0.7), -28)
    m.add(at("humor", 2), ping(rr(), 1900, 0.8), -30)
    m.add(at("guapo", 2) - 0.1, pop(rr()), -26)
    m.add(at("para") + 0.05, G.push_thump(rr()), -27)


def coin(r):
    """moneda que entra en la ranura: dos tintineos y un golpe metálico"""
    y = np.zeros(ns(0.35))
    for t0, f0 in ((0.0, 3400), (0.06, 4100)):
        x = G.clink(r, f0, 0.15); y[ns(t0):ns(t0) + len(x)] += x[:len(y) - ns(t0)]
    x = G.clink(r, 1500, 0.2, 0.6); y[ns(0.16):ns(0.16) + len(x)] += 0.8 * x[:len(y) - ns(0.16)]
    return y


def spray(d, r):
    """chorro de agua a presión: ruido brillante con algo de vaivén"""
    t = tt(d)
    n = bp(colored(len(t), r, -0.3), 1500, 9000)
    return n * (0.8 + 0.2 * np.sin(2 * np.pi * 3.1 * t)) * np.clip(t / 0.08, 0, 1) * np.clip((d - t) / 0.15, 0, 1)


def beep(r, f0=1850.0, n=3, gap=0.16):
    y = np.zeros(ns(n * gap + 0.12))
    for k in range(n):
        t = tt(0.09); x = np.sign(np.sin(2 * np.pi * f0 * t)) * 0.5 * np.clip((0.09 - t) / 0.01, 0, 1) * np.clip(t / 0.004, 0, 1)
        y[ns(k * gap):ns(k * gap) + len(x)] += lp(x, 5000)
    return y


def cues_90(m):
    at, rr, end = m.at, m.rr, m.dur
    m.bed(0, at("caro") - 0.2, lambda d: ambient(d, rr(), bar=2.6), -30)
    m.add(at("hay") - 1.0, riser(1.0, rr()), -30)
    m.bed(at("hay") + 0.3, end, lambda d: ambient(d, rr(), chords=((196.0, 246.9, 293.7), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)), bar=2.6), -30)
    for w, k in [("abre", 1), ("gana", 1), ("truco", 1), ("pagas", 1), ("cliente", 1), ("cuanto", 1), ("un", 1), ("mayor", 1), ("caro", 1), ("hay", 1),
                 ("tiempo", 1), ("asi", 1), ("luego", 1), ("ambientadores", 1), ("ademas", 1), ("pagas", 3), ("poca", 1), ("montarias", 1)]:
        m.add(at(w, k) - 0.25, G.whoosh(0.5, rr()), -27)
    for w, k in [("empleados", 1), ("24", 1), ("tu", 1), ("gratis", 1), ("poco", 1), ("beneficio", 1), ("caro", 1), ("trucos", 1), ("aparte", 1),
                 ("saldo", 1), ("poca", 1), ("costes", 1), ("clientes", 1), ("te", 1)]:
        m.add(at(w, k), pop(rr()), -26)
        m.add(at(w, k) + 0.02, ping(rr(), 2200, 0.4), -34)
    # monedas
    for i in range(5):
        m.add(at("dinero") + 0.5 + i * 0.36, coin(rr()), -30)
    m.add(at("euros") - 0.05, coin(rr()), -25)
    m.add(at("moneda") - 0.15, coin(rr()), -24)
    m.add(at("paga") + 0.25, coin(rr()), -27)
    m.add(at("muy") + 0.1, coin(rr()), -29)
    # agua
    m.bed(at("truco") - 0.1, at("pagas") - 0.3, lambda d: spray(d, rr()), -34)
    m.bed(at("cliente") - 0.2, at("cuanto") - 0.3, lambda d: G.bubbles(d, rr(), 14), -36)
    m.bed(at("tiempo") - 0.1, at("aclarando") + 0.15, lambda d: spray(d, rr()), -34)
    m.add(at("aclarando") + 0.15, beep(rr()), -28)
    m.add(at("moneda") + 0.1, beep(rr(), 2400, 1), -30)
    m.add(at("tarjetas"), ping(rr(), 2600, 0.7), -30)
    m.add(at("pagas", 3) + 0.4, G.push_thump(rr()), -28)
    m.add(at("pagas", 3) + 0.45, beep(rr(), 2400, 1), -31)
    m.add(at("montarias"), ping(rr(), 1600, 1.0), -30)
    m.add(at("uno") + 0.07, pop(rr()), -25); m.add(at("uno") + 0.09, ping(rr(), 2000, 0.5), -32)
    m.add(at("uno") + 0.47, pop(rr()), -25); m.add(at("uno") + 0.49, ping(rr(), 1500, 0.5), -32)
    m.add(at("te") + 0.02, ping(rr(), 2400, 0.9), -29)


def drone(d, r, f0=55.0):
    """colchón oscuro de terror: graves que laten despacio y aire filtrado"""
    t = tt(d)
    y = sum(np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.07 * t + k)) * a for k, (f, a) in enumerate([(f0, 1), (f0 * 1.5, 0.45), (f0 * 2.02, 0.3), (f0 * 3.01, 0.12)]))
    y *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)
    air = bp(colored(len(t), r, -1.0), 300, 1500) * 0.35
    return lp(y, 900) + air


def rumble(d, r, sp=None):
    """traqueteo del metro: ruido grave + golpes de rueda en pares (sp: velocidad 0..1 en función del tiempo)"""
    t = tt(d)
    v = np.ones(len(t)) if sp is None else sp(t)
    y = lp(colored(len(t), r, -1.5), 260) * (0.4 + 0.6 * v)
    y += 0.25 * bp(colored(len(t), r, -0.5), 600, 2400) * v
    ph = np.cumsum(v) / SR * 1.6  # pares de golpes por segundo a toda velocidad
    k = np.floor(ph)
    for n in np.unique(k):
        i0 = int(np.searchsorted(ph, n))
        for off in (0.0, 0.11):
            a = i0 + ns(off)
            if a >= len(t) - 10:
                continue
            seg = tt(0.09)
            hit = np.sin(2 * np.pi * 90 * seg) * np.exp(-seg * 50) + 0.4 * lp(colored(len(seg), r, 0.0), 1200) * np.exp(-seg * 40)
            e = min(len(seg), len(t) - a)
            y[a:a + e] += 1.6 * hit[:e] * v[a]
    return y


def squeal(d, r):
    t = tt(d)
    f = 2600 + 300 * np.sin(2 * np.pi * 0.7 * t) + 120 * np.sin(2 * np.pi * 7 * t)
    env = np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
    return (np.sin(phase(f)) + 0.4 * np.sin(phase(f * 1.51))) * env + 0.3 * hp(colored(len(t), r, 0.0), 4000) * env


def chime(r):
    y = np.zeros(ns(1.4))
    for k, f0 in enumerate((784.0, 659.3)):
        t = tt(1.0); x = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 3.5) + 0.3 * np.sin(2 * np.pi * f0 * 2 * t) * np.exp(-t * 6)
        y[ns(k * 0.38):ns(k * 0.38) + len(x)] += x[:len(y) - ns(k * 0.38)]
    return y


def air(r, d=0.9):
    t = tt(d)
    return bp(colored(len(t), r, 0.0), 1200, 7000) * np.exp(-t * 3.0) * np.clip(t / 0.02, 0, 1)


def crackle(d, r):
    t = tt(d)
    n = bp(colored(len(t), r, 0.0), 800, 3500) * 0.25
    pops = (r.random(len(t)) > 0.9993) * r.uniform(-1, 1, len(t))
    return n + lp(pops, 3000) * 3 + 0.15 * np.sin(2 * np.pi * 50 * t)


def heart(r):
    y = np.zeros(ns(0.7))
    for off, a in ((0.0, 1.0), (0.22, 0.7)):
        t = tt(0.25); x = np.sin(2 * np.pi * (60 + 30 * np.exp(-t * 20)) * t) * np.exp(-t * 14) * a
        y[ns(off):ns(off) + len(x)] += x
    return y


def hit(r, d=2.5):
    t = tt(d)
    return lp(colored(len(t), r, -1.0), 400) * np.exp(-t * 1.6) * 1.4 + np.sin(2 * np.pi * 42 * t) * np.exp(-t * 1.2)


def cues_92(m):
    at, rr, end = m.at, m.rr, m.dur
    ta, tb = at("frena") - 0.27, at("panel")
    sp = lambda t: np.clip(np.where(t < ta, 1.0, 1 - (t - ta) / (tb - ta)), 0, 1)
    m.bed(0, end, lambda d: drone(d, rr()), -32)
    m.bed(0, tb + 0.3, lambda d: rumble(d, rr(), sp), -27)
    m.add(at("frena") - 0.35, squeal(1.9, rr()), -33)
    m.add(at("enciende"), chime(rr()), -29)
    m.add(at("abren") - 0.1, air(rr()), -26)
    m.add(at("abren") + 0.05, G.push_thump(rr()), -31)
    m.bed(at("abren"), end, lambda d: drone(d, rr(), 82.4), -38)  # aire del andén
    m.add(at("reloj") + 0.3, G.clink(rr(), 1200, 0.3, 0.5), -36)
    m.add(at("fondo") + 0.2, riser(2.0, rr()), -34)
    m.bed(at("viajeros") - 0.45, at("aqui") + 0.9, lambda d: crackle(d, rr()), -36)
    m.add(at("viajeros") - 0.4, ping(rr(), 1200, 0.3), -36)
    for i in range(14):
        tt0 = at("pitido") + i * 0.5
        if tt0 > at("opcion") - 0.1:
            break
        m.add(tt0, beep(rr(), 1450, 1), -33)
    for i in range(3):
        m.add(at("tienes") + i * 0.42, heart(rr()), -25)
    m.add(at("tres", 2), hit(rr()), -25)
    m.add(at("opcion") + 0.1, pop(rr()), -26); m.add(at("opcion") + 0.12, ping(rr(), 1500, 0.5), -33)
    m.add(at("opcion", 2) + 0.1, pop(rr()), -26); m.add(at("opcion", 2) + 0.12, ping(rr(), 1100, 0.5), -33)
    m.add(at("leo"), ping(rr(), 2000, 0.9), -30)

FXREL = {89: -12.0, 90: -12.0, 92: -11.0}
HOLD = {90: 2.5, 92: 2.5}  # segundos extra al final (pantalla de opciones A/B)  # efectos más bajos bajo la voz de ElevenLabs

CUES = {86: cues_86, 87: cues_87, 88: cues_88, 89: cues_89, 90: cues_90, 92: cues_92}

if __name__ == "__main__":
    for a in sys.argv[1:]:
        n = int(a)
        mm = Mix(n)
        if n in HOLD:
            mm.dur += HOLD[n]; mm.N = ns(mm.dur); mm.fx = np.zeros((2, mm.N))
        CUES[n](mm)
        mm.finish(FXREL.get(n, -9.0))
