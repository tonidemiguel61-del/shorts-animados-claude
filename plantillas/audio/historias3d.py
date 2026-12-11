"""Mezcla de las historias 3D (76 whisky, 77 baile, 78 risa, 79 año sin verano): voz + efectos sintetizados,
como en la melaza y el emú. Uso: python plantillas/audio/historias3d.py 76 [77 ...]
Lee videos/<n>-*/audio/voz.wav y palabras.json; escribe audio/sfx.wav y audio/mezcla.wav (48 kHz, -14 LUFS) y la
copia proyecto/public/historias/<nombre>.wav. Los tiempos salen de las palabras (igual que story.ts)."""
import glob, json, os, sys, unicodedata, re, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, colored, smooth_noise, modal, make_ir,
                 convolve_st, integrated, true_peak, read_wav, write_wav, phase)
import sfx_gen as G

NAMES = {76: "whisky", 77: "baile", 78: "risa", 79: "verano"}


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


class Mix:
    def __init__(self, n):
        self.dir = glob.glob(os.path.join(ROOT, "videos", f"{n}-*"))[0]
        self.aud = os.path.join(self.dir, "audio")
        self.voice = st(read_wav(os.path.join(self.aud, "voz.wav"))[0])
        self.words = json.load(open(os.path.join(self.dir, "palabras.json")))
        self.dur = self.words[-1]["end"] + 0.7 + 0.3
        self.N = ns(self.dur)
        self.fx = np.zeros((2, self.N))
        self.R = rng(n * 1000 + 7)
        self.n = n

    def rr(self):
        return rng(int(self.R.integers(1 << 30)))

    def at(self, w, k=1, off=0.0):
        ks = [norm(x) for x in w.split("|")]
        c = 0
        for x in self.words:
            if norm(x["w"]) in ks:
                c += 1
                if c == k:
                    return x["start"] + off
        raise KeyError(w)

    def add(self, t, x, db, p=0.0):
        x = np.asarray(x, float)
        x = x / (np.abs(x).max() + 1e-9)
        place(self.fx, pan(x, p) if x.ndim == 1 else x, max(0.0, t), dbg(db))

    def bed(self, t0, t1, x_fn, db, p=0.0, fin=0.4, fout=0.6):
        d = max(0.1, t1 - t0)
        x = np.asarray(x_fn(d), float)
        n = x.shape[-1]
        e = np.clip(np.arange(n) / SR / fin, 0, 1) * np.clip((d - np.arange(n) / SR) / fout, 0, 1)
        self.add(t0, x * e, db, p)

    def finish(self, fx_rel=-9.0):
        fx = self.fx
        ir = make_ir(0.7, 11)
        fx = fx + 0.08 * convolve_st(fx.mean(axis=0), ir)
        fx = fx[:, :self.N]
        v = np.zeros((2, self.N))
        v[:, :min(self.N, self.voice.shape[1])] = self.voice[:, :self.N]
        vi, fi = integrated(v), integrated(fx)
        fx *= dbg((vi + fx_rel) - fi) if np.isfinite(fi) else 1.0
        mix = v + fx
        mix *= dbg(-14.0 - integrated(mix))
        from scipy.signal import resample_poly
        from scipy.ndimage import minimum_filter1d
        ceil = dbg(-1.3)
        up = np.abs(resample_poly(mix, 4, 1, axis=1)).max(axis=0)
        env = np.maximum(up[: 4 * mix.shape[1]].reshape(-1, 4).max(axis=1), 1e-9)
        k = ns(0.004)
        gr = minimum_filter1d(np.minimum(1.0, ceil / env), size=2 * k + 1)
        a = np.exp(-1 / (0.08 * SR))
        out = np.empty_like(gr)
        cur = 1.0
        for i in range(len(gr)):
            cur = gr[i] if gr[i] < cur else gr[i] + (cur - gr[i]) * a
            out[i] = cur
        mix *= out
        write_wav(os.path.join(self.aud, "sfx.wav"), fx)
        write_wav(os.path.join(self.aud, "mezcla.wav"), mix)
        dst = os.path.join(ROOT, "proyecto", "public", "historias")
        os.makedirs(dst, exist_ok=True)
        shutil.copy(os.path.join(self.aud, "mezcla.wav"), os.path.join(dst, NAMES[self.n] + ".wav"))
        print(f"{self.n}: voz {integrated(v):.1f} LUFS · efectos {integrated(fx):.1f} · mezcla {integrated(mix):.1f} LUFS, "
              f"pico {true_peak(mix):.1f} dBTP, {self.N / SR:.2f} s")


# ---------------- sonidos ----------------
def fire(d, r, crackle=1.0):
    """fuego: rugido grave + chisporroteo de chasquidos sueltos"""
    n = ns(d)
    roar = lp(colored(n, r, 1.0), 380, 2) * (0.7 + 0.3 * smooth_noise(n, r, 1.2))
    hiss = bp(colored(n, r, 0.2), 1500, 6000, 1) * 0.12 * (0.5 + 0.5 * smooth_noise(n, r, 3))
    pops = np.zeros(n)
    tk = 0.0
    while tk < d:
        i = ns(tk)
        L = ns(0.012)
        if i + L < n:
            pops[i:i + L] += r.uniform(0.3, 1.0) * r.standard_normal(L) * np.exp(-np.arange(L) / (SR * 0.002))
        tk += r.exponential(1 / (14 * crackle))
    pops = hp(pops, 900)
    return roar * 0.8 + hiss + pops * 0.9 * crackle


def boom(r, big=1.0):
    """barril que revienta: golpe grave + astillas"""
    t = tt(1.2)
    thump = np.sin(phase(55 + 60 * np.exp(-t / 0.05))) * np.exp(-t / 0.18)
    crack = hp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.03) * 0.7
    whoomp = lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.35) * 0.8 * big
    return thump * 1.4 + crack + whoomp


def spray(d, r):
    """manguera: chorro de agua continuo"""
    n = ns(d)
    return bp(colored(n, r, 0.0), 1200, 7000, 2) * (0.8 + 0.2 * smooth_noise(n, r, 8)) + 0.3 * lp(colored(n, r, 0.6), 500)


def sizzle(d, r):
    n = ns(d)
    return hp(colored(n, r, -0.3), 3000) * np.exp(-np.arange(n) / SR / (d * 0.6))


def shovel(r):
    """palada de arena: rascado + caída"""
    t = tt(0.7)
    scrape = bp(r.standard_normal(len(t)), 800, 4000, 1) * np.clip((0.25 - t) / 0.25, 0, 1)
    fall = lp(r.standard_normal(len(t)), 900) * np.exp(-np.maximum(0, t - 0.35) / 0.12) * (t > 0.35)
    return scrape * 0.8 + fall * 1.2


def crowd(d, r, people=8, base=140, scale=1.0, active=0.7):
    out = np.zeros((2, ns(d)))
    for k in range(people):
        x = G.babble(d, rng(int(r.integers(1 << 30))), base * r.uniform(0.8, 1.6), scale, active=active)
        place(out, pan(x[: out.shape[1]], r.uniform(-0.7, 0.7)), 0, 1.0 / people)
    return out


def gulp(r):
    t = tt(0.35)
    return np.sin(phase(180 + 140 * np.exp(-t / 0.05))) * np.exp(-t / 0.06) + 0.3 * bp(r.standard_normal(len(t)), 300, 1200) * np.exp(-t / 0.04)


def wind(d, r, level=1.0):
    return G.breeze(d, r, level, 0.4, 1200)[0]


def bell(r, f0=520, d=2.5):
    return modal(d, [(f0, 1.0, 1.2), (f0 * 2.4, 0.5, 0.6), (f0 * 3.1, 0.3, 0.4)], r)


def note(f, d, r, kind="fiddle"):
    """nota de violín o flauta sencilla para la música de la calle"""
    t = tt(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t)
    env = np.clip(t / 0.04, 0, 1) * np.clip((d - t) / 0.08, 0, 1)
    if kind == "fiddle":
        ph = phase(np.full(len(t), f) * vib)
        y = sum((0.6 / k) * np.sin(k * ph) for k in range(1, 7))
        return lp(y, 3500) * env
    ph = phase(np.full(len(t), f) * vib)
    return (np.sin(ph) + 0.15 * np.sin(2 * ph) + 0.05 * bp(r.standard_normal(len(t)), 2000, 6000)) * env


def tune(t0, t1, r, bpm=150, kind="fiddle", root=293.7):
    """giga sencilla en re (modo mixolidio), repetida hasta t1"""
    sc = [0, 2, 4, 5, 7, 9, 10, 12]
    motif = [0, 2, 4, 2, 0, 4, 7, 4, 5, 4, 2, 0, 1, 2, 4, 2, 7, 5, 4, 2, 4, 2, 0, -1]
    beat = 60 / bpm / 2
    out = np.zeros((2, ns(t1 - t0) + ns(1)))
    tk, i = 0.0, 0
    while tk < t1 - t0:
        deg = motif[i % len(motif)]
        semi = sc[deg % 7] + 12 * (deg // 7)
        x = note(root * 2 ** (semi / 12), beat * 0.95, r, kind)
        place(out, pan(x, -0.15), tk, 1.0)
        if i % 2 == 0:  # bordón
            place(out, pan(note(root / 2, beat * 1.9, r, kind) * 0.35, 0.15), tk, 1.0)
        tk += beat
        i += 1
    return out


# ---------------- cues de cada historia ----------------
def cues_76(m):
    at = m.at
    end = m.dur - 0.3
    rr = m.rr
    # fuego de fondo casi todo el vídeo, más fuerte cerca de las llamas
    m.bed(0, at("murieron") + 0.2, lambda d: fire(d, rr()), -16)
    m.bed(at("murieron"), at("como", 2), lambda d: fire(d, rr(), 0.4), -30)
    m.bed(at("como", 2) - 0.2, at("asi") + 0.5, lambda d: fire(d, rr()), -18)
    m.bed(at("asi"), end, lambda d: fire(d, rr(), 0.5), -28)
    m.add(0.05, G.whoosh(1.2, rr(), 0.2, 200, 1500), -26)
    for k in range(6):
        m.add(0.3 + k * 0.28, G.boot(rr()), -30, 0.3 - 0.1 * k)  # gente corriendo
    m.add(0.4, G.whoa(rr()), -30, 0.2)
    m.add(at("barriles") - 0.1, G.wood_crack(rr()), -30)
    m.add(at("incendio", 1, 0.1), boom(rr(), 0.6), -16)
    m.add(at("reventaron") - 0.1, boom(rr()), -12, -0.2)
    m.add(at("reventaron") + 0.3, boom(rr()), -15, 0.25)
    m.add(at("llamas") - 0.3, G.whoosh(1.4, rr(), 0.5, 150, 1200, 1.0, 0.5), -24)
    m.add(at("pero") - 0.1, G.whoosh(0.8, rr(), 0.3, 300, 2000), -30)
    m.bed(at("murieron") + 0.3, at("como", 2), lambda d: crowd(d, rr(), 6, 150, 1.0, 0.5), -34)
    m.add(at("gorros"), gulp(rr()), -24, -0.2)
    m.add(at("zapatos"), gulp(rr()), -24, 0.1)
    m.add(at("manos") + 0.1, gulp(rr()), -24, 0.3)
    m.add(at("bomberos") + 0.1, bell(rr(), 620, 2.0), -30, 0.4)
    m.bed(at("agua", 1) - 0.2, at("asi") + 0.2, lambda d: spray(d, rr()), -24, -0.2)
    m.add(at("podia") - 0.2, G.whoosh(1.0, rr(), 0.3, 150, 1000, 1.0, 0.4), -18)
    m.add(at("podia"), sizzle(1.2, rr()), -26)
    for k in range(7):
        m.add(at("asi") + 0.2 + k * 0.42, shovel(rr()), -24, -0.3 + 0.1 * (k % 4))
    m.add(at("sigueme") - 0.3, G.whoosh(1.4, rr(), 0.7, 200, 1200, 1.0, 0.5), -30)
    m.bed(at("sigueme"), end, lambda d: G.bird_chirps(d, rr(), 0.3), -38)
    m.add(at("charcos") - 0.3, gulp(rr()), -22)
    m.add(at("charcos") + 0.15, gulp(rr()), -24)


CUES = {76: cues_76}

if __name__ == "__main__":
    for a in sys.argv[1:]:
        n = int(a)
        m = Mix(n)
        CUES[n](m)
        m.finish()
