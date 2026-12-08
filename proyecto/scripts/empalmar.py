"""Sustituye cuadros fallidos de un render por PNG rehechos y vuelve a codificar (el audio se copia tal cual).
python scripts/empalmar.py <entrada.mp4> <carpeta_png> <salida.mp4>
Cada PNG se llama NNNN.png (número de cuadro). Un PNG que también sale en mosaico se ignora y se avisa."""
import sys, os, subprocess, numpy as np
from PIL import Image
src, d, out = sys.argv[1:4]
W, H = 1080, 1920
def tiled(a):  # mosaico: la franja de arriba se repite cada quinto de la altura
    g = a.mean(axis=2)[::10, ::10]; h = g.shape[0] // 5
    return np.abs(g[:h] - g[h:2 * h]).mean() < 4
rep = {}
for fn in os.listdir(d):
    a = np.asarray(Image.open(os.path.join(d, fn)).convert("RGB"))
    if tiled(a): print("sigue en mosaico:", fn); continue
    rep[int(fn[:4])] = a.tobytes()
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                        "-i", src, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                        "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
n = bad = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    if n in rep: buf = rep[n]
    elif tiled(np.frombuffer(buf, np.uint8).reshape(H, W, 3)): bad += 1
    enc.stdin.write(buf); n += 1
enc.stdin.close(); enc.wait()
print(f"{n} cuadros, {len(rep)} sustituidos, {bad} en mosaico sin sustituto")
