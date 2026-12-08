"""Saca el tiempo de cada palabra a partir del texto exacto del guion y de las pausas de la voz.
No necesita internet ni modelos: reparte el texto entre los tramos de voz (programación dinámica por sílabas)
y dentro de cada tramo reparte por sílabas.

Uso: python alinear.py voz.wav texto.txt palabras.json
En texto.txt, una palabra puede llevar su forma hablada así: 1919{mil novecientos diecinueve}
"""
import json, re, subprocess, sys, wave
import numpy as np

wav, txt, dst = sys.argv[1:4]

# ---------- texto ----------
raw = open(txt, encoding='utf-8').read()
tokens = re.findall(r'\S+?\{[^}]*\}\S*|\S+', raw)
words = []
for t in tokens:
    m = re.match(r'(\S+?)\{([^}]*)\}(\S*)', t)
    if m:
        shown, spoken = m.group(1) + m.group(3), m.group(2)
    else:
        shown, spoken = t, t
    words.append({'w': shown, 'spoken': spoken})

VOW = 'aeiouáéíóúü'
def syl(s):
    s = re.sub(r'[^a-záéíóúüñ ]', '', s.lower())
    n = 0
    for part in s.split():
        # grupos de vocales; un hiato con vocal fuerte+fuerte cuenta 2
        groups = re.findall(r'[aeiouáéíóúü]+', part)
        for g in groups:
            c = 1
            for x, y in zip(g, g[1:]):
                strong = 'aeoáéóíú'
                if x in strong and y in strong: c += 1
            n += c
    return max(n, 1)

for w in words:
    w['syl'] = syl(w['spoken'])
    w['punct'] = bool(re.search(r'[.,:;!?…]$', w['w']))
    w['stop'] = bool(re.search(r'[.!?:…]$', w['w']))

# ---------- audio ----------
out = subprocess.run(['ffmpeg', '-i', wav, '-af', 'silencedetect=noise=-35dB:d=0.06', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
ev = re.findall(r'silence_(start|end): ([\d.]+)', out)
w_ = wave.open(wav); dur = w_.getnframes() / w_.getframerate()
sil, cur = [], None
for k, v in ev:
    if k == 'start': cur = float(v)
    elif cur is not None: sil.append((cur, float(v))); cur = None
if cur is not None: sil.append((cur, dur))
segs, t = [], 0.0
for s, e in sil:
    if s - t > 0.02: segs.append((t, s))
    t = e
if dur - t > 0.05: segs.append((t, dur))
pauses = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]

total_syl = sum(w['syl'] for w in words)
speech = sum(e - s for s, e in segs)
rate = speech / total_syl  # segundos por sílaba

# ---------- DP ----------
N, M = len(words), len(segs)
cum = np.concatenate([[0], np.cumsum([w['syl'] for w in words])])
INF = 1e18
best = np.full((N + 1, M + 1), INF); prev = {}
best[0][0] = 0
MAXMERGE = 6
for i in range(N + 1):
    for j in range(M + 1):
        if best[i][j] >= INF or (i == N) != (j == M) and i == N: continue
        for j2 in range(j + 1, min(M, j + MAXMERGE) + 1):
            d = segs[j2 - 1][1] - segs[j][0]
            # pausas internas que se ignoran: castigo si eran largas
            merge_pen = sum(max(0, pauses[k] - 0.12) * 4 for k in range(j, j2 - 1))
            for i2 in range(i + 1, N + 1):
                est = (cum[i2] - cum[i]) * rate + 0.03 * (j2 - j - 1)
                if est > d * 2.2 + 1: break
                c = (d - est) ** 2 / (est + 0.25)
                last = words[i2 - 1]
                c += 0 if (last['punct'] or i2 == N) else 0.25
                c += merge_pen
                if best[i][j] + c < best[i2][j2]:
                    best[i2][j2] = best[i][j] + c; prev[(i2, j2)] = (i, j)
assert best[N][M] < INF, 'no se pudo alinear'
path, cur = [], (N, M)
while cur != (0, 0):
    p = prev[cur]; path.append((p, cur)); cur = p
path.reverse()

res = []
for (i, j), (i2, j2) in path:
    sub = [segs[k] for k in range(j, j2)]
    sd = sum(e - s for s, e in sub)
    ws = words[i:i2]; tot = sum(w['syl'] for w in ws)
    # recorre el tiempo hablado (saltando pausas internas)
    def at(x):
        acc = 0
        for s, e in sub:
            if acc + (e - s) >= x - 1e-9: return s + (x - acc)
            acc += e - s
        return sub[-1][1]
    acc = 0
    for w in ws:
        a = at(acc / tot * sd); acc += w['syl']; b = at(acc / tot * sd)
        res.append({'w': w['w'], 'start': round(a, 3), 'end': round(b, 3)})

json.dump(res, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(res)} palabras, {len(segs)} tramos, {rate*1000:.0f} ms/sílaba, costo {best[N][M]:.2f}')
for (i, j), (i2, j2) in path:
    print(f'{segs[j][0]:6.2f}-{segs[j2-1][1]:6.2f}  ' + ' '.join(w['w'] for w in words[i:i2]))
