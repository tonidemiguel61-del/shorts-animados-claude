"""Mezcla para los shorts de curiosidades 2D (plantilla c2d).

Voz + efectos cortos (whoosh en cada cambio de escena, pop en sellos y cifras, etc.) + una base musical
original y ligera (marimba/caja de música, 100 bpm) que se agacha cuando habla la voz.
Todo sintetizado aquí. Salida a -14 LUFS con pico real <= -1.3 dBTP.

Uso desde el script de cada vídeo:
    import c2d_audio as A
    m = A.Mix("videos/05-.../audio", "videos/05-.../palabras.json")
    m.whoosh(m.cue("Cuando hablas,")); m.pop(m.cue("verdad.")) ...
    m.render()
"""
import json, os, re, unicodedata
import numpy as np
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d, maximum_filter1d
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, colored, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, phase
import instruments as I
import sfx_gen as G


def _norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)


class Mix:
    def __init__(self, aud_dir, words_json, seed=7, tail=1.2):
        self.aud = aud_dir
        self.words = json.load(open(words_json, encoding="utf-8"))
        self.voice = st(read_wav(os.path.join(aud_dir, "voz.wav"))[0])
        self.dur = self.words[-1]["end"] + tail
        self.N = ns(self.dur)
        self.fx = np.zeros((2, self.N))
        self.R = rng(seed)

    # ---------- tiempos ----------
    def cue(self, text, n=1):
        """segundo en que empieza la n-ésima aparición de una palabra o frase (igual que makeCue del kit)"""
        parts = [_norm(p) for p in text.split(" ")]
        seen = 0
        for i in range(len(self.words) - len(parts) + 1):
            if all(_norm(self.words[i + k]["w"]) == p for k, p in enumerate(parts)):
                seen += 1
                if seen == n:
                    return self.words[i]["start"]
        raise KeyError(f"cue no encontrado: {text} ({n})")

    def scene(self, text, n=1):
        """inicio de escena tal y como lo pinta el kit (3 cuadros antes de la palabra)"""
        return max(0.0, self.cue(text, n) - 0.1)

    def rr(self):
        return rng(int(self.R.integers(1 << 30)))

    def add(self, t, x, db, p=0.0):
        x = np.asarray(x, float)
        x = x / (np.abs(x).max() + 1e-9)
        place(self.fx, pan(x, p) if x.ndim == 1 else x, max(0.0, t), dbg(db))

    # ---------- efectos ----------
    def whoosh(self, t, db=-22, p=0.0):
        """cambio de escena: el pico del whoosh cae en el corte"""
        d = 0.42
        self.add(t - 0.27, G.whoosh(d, self.rr(), peak=0.27, f_lo=500, f_hi=3200, width=0.7, tail=0.12, air=0.25), db, p)

    def pop(self, t, db=-18, pitch=1.0, p=0.0):
        """sello o cifra que aparece: golpe blando + chasquido"""
        d = 0.22
        x = tt(d)
        f = 180 * pitch * (1 + 1.5 * np.exp(-x / 0.02))
        y = np.sin(phase(f)) * np.exp(-x / 0.06) + 0.5 * hp(self.rr().standard_normal(len(x)), 2500) * np.exp(-x / 0.004)
        self.add(t, y, db, p)

    def stamp(self, t, db=-15):
        """sello de goma: golpe seco con cuerpo"""
        d = 0.3
        x = tt(d)
        r = self.rr()
        y = np.sin(phase(np.full(len(x), 95.0) * (1 + 0.6 * np.exp(-x / 0.01)))) * np.exp(-x / 0.07) * 1.2
        y += bp(r.standard_normal(len(x)), 400, 3000, 1) * np.exp(-x / 0.015) * 0.9
        self.add(t, y, db)

    def ding(self, t, midi=84, db=-20, p=0.0):
        self.add(t, I.glock(I.m2f(midi), 0.8, self.rr(), dur=1.4), db, p)

    def sparkle(self, t, db=-22, notes=(84, 88, 91, 96)):
        for k, m in enumerate(notes):
            self.add(t + k * 0.06, I.glock(I.m2f(m), 0.6, self.rr(), dur=1.0), db - k, 0.3 * (k % 2 * 2 - 1))

    def pluck(self, t, midi=72, db=-22, p=0.0):
        self.add(t, I.musicbox(I.m2f(midi), 0.7, self.rr(), dur=0.8), db, p)

    def tick(self, t, db=-26, p=0.0):
        x = tt(0.05)
        self.add(t, hp(self.rr().standard_normal(len(x)), 3000) * np.exp(-x / 0.004), db, p)

    def boing(self, t, db=-20):
        x = tt(0.5)
        f = 220 * (1 + 0.5 * np.sin(2 * np.pi * 14 * x) * np.exp(-x / 0.18))
        self.add(t, np.sin(phase(f)) * np.exp(-x / 0.2), db)

    def crash(self, t, db=-18):
        """estruendo cómico (cristal/metal) corto"""
        r = self.rr()
        x = tt(0.7)
        y = hp(r.standard_normal(len(x)), 1500) * np.exp(-x / 0.12)
        for _ in range(8):
            self.add(t + r.uniform(0, 0.25), G.clink(self.rr(), r.uniform(2500, 6000), 0.18), db - 6, r.uniform(-0.5, 0.5))
        self.add(t, y, db)

    def confetti(self, t, db=-24):
        r = self.rr()
        self.pop(t, db + 4, 1.4)
        for k in range(10):
            self.tick(t + 0.05 + r.uniform(0, 0.6), db - 2, r.uniform(-0.6, 0.6))

    def custom(self, t, y, db, p=0.0):
        self.add(t, y, db, p)

    # ---------- música ----------
    def music(self, seed=3, bpm=100, key=0, stops=()):
        """base original: arpegio de caja de música + marimba + bajo blando, progresión I-vi-IV-V.
        stops = [(t0, t1)] tramos en silencio (para golpes de efecto)."""
        r = rng(seed)
        q = 60.0 / bpm
        b = np.zeros((2, self.N))
        prog = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
        bass = [36, 33, 29, 31]
        t, k = 0.0, 0
        while t < self.dur:
            ch = [m + key for m in prog[(k // 8) % 4]]
            beat = k % 8
            arp = [0, 1, 2, 1, 2, 0, 1, 2][beat]
            note = ch[arp] + 12
            place(b, pan(I.musicbox(I.m2f(note), 0.5 + 0.1 * (beat == 0), r, dur=0.9), -0.25 + 0.5 * (beat % 2)), t, dbg(-6))
            if beat in (0, 3, 6):
                place(b, pan(I.vibes(I.m2f(ch[0]), 0.45, r, dur=0.6, trem_depth=0.0), 0.15), t, dbg(-11))
            if beat in (0, 4):
                x = tt(q * 1.8)
                y = np.sin(2 * np.pi * I.m2f(bass[(k // 8) % 4] + key) * x) * np.exp(-x / 0.5) * np.clip(x / 0.01, 0, 1)
                place(b, pan(y, 0.0), t, dbg(-4))
            if beat in (2, 6):
                place(b, pan(hp(r.standard_normal(ns(0.04)), 6000) * np.exp(-np.arange(ns(0.04)) / (0.006 * SR)), 0.3), t, dbg(-16))
            t += q / 2
            k += 1
        for a, z in stops:
            i0, i1 = ns(a), ns(z)
            ramp = ns(0.04)
            b[:, i0:i1] = 0
            b[:, max(0, i0 - ramp):i0] *= np.linspace(1, 0, min(ramp, i0))
            if i1 < self.N:
                e = min(ramp, self.N - i1)
                b[:, i1:i1 + e] *= np.linspace(0, 1, e)
        self.bed = b

    # ---------- mezcla ----------
    def render(self, fx_rel=-9.0, music_rel=-17.0, duck_db=6.0):
        N = self.N
        v = np.zeros((2, N))
        n = min(N, self.voice.shape[1])
        v[:, :n] = self.voice[:, :n]
        fx = self.fx + 0.08 * convolve_st(self.fx.mean(axis=0), make_ir(0.6, 9))[:, :N]
        vi = integrated(v)
        fi = integrated(fx)
        if np.isfinite(fi):
            fx *= dbg((vi + fx_rel) - fi)
        mix = v + fx
        if hasattr(self, "bed"):
            m = self.bed[:, :N]
            m *= dbg((vi + music_rel) - integrated(m))
            # duck: envolvente de la voz suavizada
            e = np.abs(v.mean(axis=0))
            e = maximum_filter1d(e, ns(0.12))
            k = ns(0.15)
            e = np.convolve(e, np.ones(k) / k, mode="same")
            on = np.clip(e / (e.max() * 0.08 + 1e-9), 0, 1)
            m *= dbg(-duck_db * on)
            fade = np.clip((self.dur - np.arange(N) / SR) / 1.0, 0, 1)
            mix += m * fade
            self.bed_out = m
        mix *= dbg(-14.0 - integrated(mix))
        ceil = dbg(-1.3)
        up = np.abs(resample_poly(mix, 4, 1, axis=1)).max(axis=0)
        env = np.maximum(up[: 4 * N].reshape(-1, 4).max(axis=1), 1e-9)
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
        print(f"voz {integrated(v):.1f} LUFS · efectos {integrated(fx):.1f} · mezcla {integrated(mix):.1f} LUFS, "
              f"pico real {true_peak(mix):.1f} dBTP, {N / SR:.2f} s")
