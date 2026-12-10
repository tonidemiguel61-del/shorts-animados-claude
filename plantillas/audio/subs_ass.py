"""Subtítulos ASS «karaoke» desde palabras.json, con la misma lógica que StyleSubs (tanda4/base.tsx):
frases de hasta 4 palabras / 20 letras cortando en la puntuación, palabra clave en color, palabras aún no dichas atenuadas.
Pensado para quemarlos con ffmpeg (libass) a baja resolución en el estilo pixel art y luego escalar sin suavizar.

Uso: python subs_ass.py palabras.json salida.ass [ancho alto y_top tamaño] [claves separadas por comas]
     (por defecto 216 384 284 17, o sea el vídeo 1080×1920 dividido entre 5)
"""
import sys, json, re, unicodedata


def norm(s):
    return re.sub(r"[^a-z0-9ñ]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())


STOP = set("el la los las de del en y que se un una por con al lo es sus su a mas solo tan le ni".split())


def chunks(ws, mx=4, chars=20):
    out, cur = [], []
    for w in ws:
        ln = sum(len(x["w"]) + 1 for x in cur) + len(w["w"])
        if cur and (len(cur) >= mx or ln > chars):
            out.append(cur); cur = []
        cur.append(w)
        if re.search(r"[.,:;!?…]$", w["w"]):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


def key_index(c, keys):
    best, bl = -1, 4
    for i, w in enumerate(c):
        n = norm(w["w"])
        if n in keys:
            best, bl = i, 99
        elif re.search(r"\d", w["w"]) and bl < 50:
            best, bl = i, 50
        elif n not in STOP and len(n) > bl and bl < 50:
            best, bl = i, len(n)
    return best


def ts(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def main():
    words = json.load(open(sys.argv[1], encoding="utf-8"))
    out = sys.argv[2]
    W, H, Y, SZ = (int(x) for x in (sys.argv[3:7] if len(sys.argv) >= 7 else (216, 384, 284, 17)))
    keys = set(norm(k) for k in (sys.argv[7].split(",") if len(sys.argv) > 7 else []))
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,Inter Black,{SZ},&H00FFFFFF,&H00FFFFFF,&H00200A0A,&H00000000,-1,0,0,0,100,100,0.5,0,1,{max(2, SZ // 6)},0,8,8,8,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    cs = chunks(words)
    for ci, c in enumerate(cs):
        end = min(c[-1]["end"] + 0.5, cs[ci + 1][0]["start"] if ci + 1 < len(cs) else 1e9)
        k = key_index(c, keys)
        # un evento por estado: tras empezar cada palabra
        bounds = [max(c[0]["start"] - 0.03, 0)] + [w["start"] - 0.02 for w in c[1:]] + [end]
        for si in range(len(c)):
            t0, t1 = bounds[si], bounds[si + 1]
            if t1 <= t0:
                continue
            parts = []
            for i, w in enumerate(c):
                col = "&H004AE0FF&" if i == k else "&H00FFFFFF&"   # BGR: amarillo #ffe04a
                alpha = "&H00&" if i <= si else "&H80&"
                parts.append(f"{{\\1c{col}\\1a{alpha}}}{w['w']}")
            ev.append(f"Dialogue: 0,{ts(t0)},{ts(t1)},S,,0,0,0,,{{\\pos({W // 2},{Y})}}" + " ".join(parts))
    open(out, "w", encoding="utf-8").write(head + "\n".join(ev) + "\n")
    print(f"{len(ev)} eventos → {out}")


if __name__ == "__main__":
    main()
