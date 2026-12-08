"""Tiempos de palabra provisionales (sin voz) para empezar a animar antes de tener la grabación.
Uso: python tiempos_provisionales.py texto.txt palabras.json [seg_por_silaba]
Misma forma que alinear.py; cuando llegue la voz, se sustituye por la salida de alinear.py."""
import json, re, sys
txt, dst = sys.argv[1:3]
SPS = float(sys.argv[3]) if len(sys.argv) > 3 else 0.155
raw = open(txt, encoding='utf-8').read()
tokens = re.findall(r'\S+?\{[^}]*\}\S*|\S+', raw)
def syl(s):
    s = re.sub(r'[^a-záéíóúüñ ]', '', s.lower()); n = 0
    for part in s.split():
        for g in re.findall(r'[aeiouáéíóúü]+', part):
            n += 1 + sum(1 for x, y in zip(g, g[1:]) if x in 'aeoáéóíú' and y in 'aeoáéóíú')
    return max(n, 1)
t, out = 0.1, []
for tok in tokens:
    m = re.match(r'(\S+?)\{([^}]*)\}(\S*)', tok)
    shown, spoken = (m.group(1) + m.group(3), m.group(2)) if m else (tok, tok)
    d = SPS * syl(spoken) + 0.03
    out.append({'w': shown, 'start': round(t, 3), 'end': round(t + d, 3)})
    t += d + (0.42 if re.search(r'[.!?…]$', shown) else 0.2 if re.search(r'[,:;]$', shown) else 0.02)
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'{len(out)} palabras, {t:.1f} s (provisional)')
