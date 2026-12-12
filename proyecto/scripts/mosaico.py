"""Detecta y arregla cuadros «en mosaico» (la captura del navegador a veces devuelve la esquina del lienzo repetida).
  python3 scripts/mosaico.py --png cuadro.png            -> ok | mal
  python3 scripts/mosaico.py --video v.mp4 > lista.txt   -> cuadros malos (base 0)
  python3 scripts/mosaico.py --splice v.mp4 carpeta out.mp4  -> sustituye los cuadros NNNNN.png de la carpeta
"""
import subprocess, sys, os, glob
import numpy as np
from PIL import Image

TW, TH = 90, 160


def bad(a):  # a: gris 160x90; la esquina del lienzo repetida (periodo variable)
    a = a.astype(float)
    d = min(np.abs(a[p:] - a[:-p]).mean() for p in range(20, 100))
    e = min(np.abs(a[:, p:] - a[:, :-p]).mean() for p in range(15, 60))
    return min(d, e) < 6


def frames(path, w, h, gray=False):
    vf = f"scale={w}:{h}" + (",format=gray" if gray else "")
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", path, "-vf", vf, "-f", "rawvideo",
                          "-pix_fmt", "gray" if gray else "rgb24", "-"], stdout=subprocess.PIPE)
    n = w * h * (1 if gray else 3)
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w) if gray else b
    p.wait()


if sys.argv[1] == "--png":
    im = Image.open(sys.argv[2]).convert("L").resize((TW, TH), Image.BILINEAR)
    print("mal" if bad(np.asarray(im)) else "ok")
elif sys.argv[1] == "--video":
    print(" ".join(str(i) for i, a in enumerate(frames(sys.argv[2], TW, TH, True)) if bad(a)))
elif sys.argv[1] == "--splice":
    src, d, out = sys.argv[2:5]
    rep = {int(os.path.basename(f)[:-4]): f for f in glob.glob(os.path.join(d, "*.png"))}
    W, H = 1080, 1920
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", "30", "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                            "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    k = 0
    for i, b in enumerate(frames(src, W, H)):
        if i in rep:
            b = Image.open(rep[i]).convert("RGB").resize((W, H)).tobytes()
            k += 1
        enc.stdin.write(b)
    enc.stdin.close()
    enc.wait()
    print("sustituidos", k, "de", len(rep))
