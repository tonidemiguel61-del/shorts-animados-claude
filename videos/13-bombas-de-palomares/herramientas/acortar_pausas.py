"""Acorta las pausas largas de la voz. Uso: python acortar_pausas.py entrada.wav salida.wav [pausa_max_s]"""
import subprocess, re, sys, wave, numpy as np
src, dst = sys.argv[1], sys.argv[2]
MAXP = float(sys.argv[3]) if len(sys.argv) > 3 else 0.28
out = subprocess.run(['ffmpeg', '-i', src, '-af', 'silencedetect=noise=-35dB:d=0.12', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
ev = re.findall(r'silence_(start|end): ([\d.]+)', out)
w = wave.open(src); sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
dur = len(a) / sr
sil, cur = [], None
for k, v in ev:
    if k == 'start': cur = float(v)
    elif cur is not None: sil.append((cur, float(v))); cur = None
if cur is not None: sil.append((cur, dur))
keep, t = [], 0.0
for ss, se in sil:
    if ss > t: keep.append((t, ss))
    k = min(se - ss, MAXP if se < dur - 1e-3 else 0.3)
    keep.append((ss, ss + k / 2)); keep.append((max(ss + k / 2, se - k / 2), se) if se < dur - 1e-3 else (ss + k/2, ss + k))
    t = se
if t < dur: keep.append((t, dur))
fade = int(0.004 * sr); parts = []
for x, y in keep:
    seg = a[int(x * sr):int(y * sr)].astype(np.float32)
    if len(seg) > 2 * fade:
        seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    parts.append(seg)
o = np.concatenate(parts).astype(np.int16)
w2 = wave.open(dst, 'wb'); w2.setnchannels(1); w2.setsampwidth(2); w2.setframerate(sr); w2.writeframes(o.tobytes())
print(f'{dur:.2f}s -> {len(o)/sr:.2f}s')
