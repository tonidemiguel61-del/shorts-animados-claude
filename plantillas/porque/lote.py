"""Fabrica por lotes los vídeos de la serie «¿Por qué pasa…?» (estilo explainer) a partir de specs.py.

Uso (desde la raíz del repo):
  python plantillas/porque/lote.py prep  [34 35 …]   # voz Kokoro + tiempos whisper + JSON de escenas + mezcla + PUBLICAR.md
  python plantillas/porque/lote.py render [34 35 …]  # render mudo + unir audio → proyecto/out/porque/<n>-<slug>.mp4
  python plantillas/porque/lote.py fotos [34 …]      # hoja de contactos (un fotograma por escena) → proyecto/out/porque/hojas/
Sin números = todos. La voz se regenera solo si cambia el texto.
"""
import os, sys, re, json, hashlib, shutil, subprocess, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from specs import V

PRJ = os.path.join(ROOT, "proyecto")
AUTO = os.path.join(PRJ, "src", "videos", "tanda6", "auto")
PUB = os.path.join(PRJ, "public", "tanda6")
OUT = os.path.join(PRJ, "out", "porque")
ER = "/home/user/er"
EXPLAINROO = "/home/user/tonidemiguel61-del/explainroo/bin/explainroo.js"
CHROME = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
FPS = 30
PROPIA = os.environ.get("VOZ") == "propia"
ORDER = ["g", "r", "e", "b1", "d", "b2", "t", "follow", "share"]
FOLLOW = "Sígueme si quieres más porqués."
COL = {"white": ("#ffffff", "#1e1e2a"), "yellow": ("#ffd23f", "#1e1e2a"), "red": ("#ef3e4a", "#ffffff"), "green": ("#2fc58a", "#ffffff"), "blue": ("#2f6fe0", "#ffffff")}
BIGCOL = {"yellow": "#ffd23f", "red": "#ef3e4a", "white": "#ffffff", "green": "#2fc58a", "pink": "#f0388f"}

def run(cmd, **kw):
    r = subprocess.run(cmd, shell=isinstance(cmd, str), capture_output=True, text=True, **kw)
    if r.returncode:
        raise RuntimeError(f"falló: {cmd}\n{r.stdout[-1500:]}\n{r.stderr[-1500:]}")
    return r.stdout

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)

shown = lambda t: re.sub(r"\{([^|}]*)\|[^}]*\}", r"\1", t)
def lines(v):
    p = v["parts"]
    return [p[k] for k in ORDER[:7]] + [FOLLOW, f"Y compártelo con quien {v['who']}, y dile que"]
def folder(v):
    return os.path.join(ROOT, "videos", f"{v['n']}-{v['slug']}")

# ---------------------------------------------------------------- voz + tiempos
def pace_of(v):
    """ritmo de Kokoro: 1.2 por defecto; si el vídeo salió corto (<30,5 s), más lento para quedar en ~32 s"""
    f = os.path.join(folder(v), "audio", ".pace")
    return float(open(f).read()) if os.path.exists(f) else 1.2

def retune(v, target=33.5):
    D = folder(v)
    W = json.load(open(os.path.join(D, "palabras.json")))
    dur = W[-1]["end"] + 0.7
    if dur >= 30.5:
        return False
    p = max(1.0, round(pace_of(v) * dur / target, 3))
    with open(os.path.join(D, "audio", ".pace"), "w") as fh:
        fh.write(str(p))
    print(f"   {dur:.1f} s → ritmo {p}", flush=True)
    return True

def kokoro(v, D):
    P = os.path.join(ER, f"p{v['n']}")
    if not os.path.exists(os.path.join(P, "script.md")):
        run(["node", EXPLAINROO, "init", P, "--language", "es", "--voice", "em_alex"])
    run(["node", EXPLAINROO, "set", P, "pace", str(pace_of(v))])
    shutil.copy(os.path.join(D, "guion_kokoro.md"), os.path.join(P, "script.md"))
    run(["node", EXPLAINROO, "voice", P])
    return os.path.join(P, "build", "voice", "guion.wav")

def voice(v):
    """VOZ=propia → usa audio/voz_propia_orig.wav (voz clonada, ver voz_propia.py); si no, Kokoro"""
    D = folder(v)
    os.makedirs(os.path.join(D, "audio"), exist_ok=True)
    os.makedirs(os.path.join(D, "herramientas"), exist_ok=True)
    with open(os.path.join(D, ".gitignore"), "w") as fh:
        fh.write("audio/*.wav\naudio/propia/\n")
    text = "\n".join(lines(v))
    propia = os.path.join(D, "audio", "voz_propia_orig.wav")
    if PROPIA:
        h = "propia-" + hashlib.md5(open(propia, "rb").read()).hexdigest()
    else:
        h = hashlib.md5((text + ("" if pace_of(v) == 1.2 else str(pace_of(v)))).encode()).hexdigest()
    stamp = os.path.join(D, "audio", ".texto.md5")
    with open(os.path.join(D, "guion_kokoro.md"), "w") as fh:
        fh.write(f"# {v['comp']}\n\n## guion\n{text}\n")
    with open(os.path.join(D, "texto_kokoro.txt"), "w") as fh:
        fh.write(text + "\n")
    if os.path.exists(stamp) and open(stamp).read() == h and os.path.exists(os.path.join(D, "palabras.json")):
        return
    src = propia if PROPIA else kokoro(v, D)
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "48000", "-sample_fmt", "s16", os.path.join(D, "audio", "voz_orig.wav")])
    # voz propia: pausas algo más largas, las justas para que el vídeo dure ≥ 30,5 s (≈ voz + 0,7 s)
    for cap in (["0.26"] if not PROPIA else ["0.26", "0.3", "0.34", "0.38", "0.42", "0.46", "0.5", "0.55", "0.6", "0.7", "0.8"]):
        run(["python3", os.path.join(ROOT, "videos", "07-pan-duro", "herramientas", "acortar_pausas.py"), os.path.join(D, "audio", "voz_orig.wav"), os.path.join(D, "audio", "voz.wav"), cap])
        dur = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(D, "audio", "voz.wav")]))
        if dur >= 30.3:
            break
    if PROPIA and dur < 30.3:  # aún corto: frena la voz un poco (como mucho un 7 %)
        tempo = max(0.93, dur / 30.3)
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(D, "audio", "voz.wav"), "-af", f"atempo={tempo:.3f}", os.path.join(D, "audio", "voz_t.wav")])
        os.replace(os.path.join(D, "audio", "voz_t.wav"), os.path.join(D, "audio", "voz.wav"))
        print(f"    tempo {tempo:.3f}")
    out = run(["python3", os.path.join(ROOT, "plantillas", "audio", "alinear_whisper.py"), os.path.join(D, "audio", "voz.wav"), os.path.join(D, "texto_kokoro.txt"), os.path.join(D, "palabras.json"), "small"],
              env={**os.environ, "HF_HUB_DISABLE_XET": "1"})
    print("   ", [l for l in out.splitlines() if "emparejadas" in l][0])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(D, "audio", "voz.wav"), "-b:a", "128k", os.path.join(D, "audio", "voz.mp3")])
    with open(stamp, "w") as fh:
        fh.write(h)

# ---------------------------------------------------------------- escenas
def build(v):
    D = folder(v)
    W = json.load(open(os.path.join(D, "palabras.json")))
    counts = [len(shown(t).split()) for t in lines(v)]
    assert sum(counts) == len(W), f"{v['n']}: {sum(counts)} palabras en el guion, {len(W)} en palabras.json"
    starts, i = [], 0
    for c in counts:
        starts.append(i); i += c
    fr = lambda t: int(round(t * FPS))
    def kwf(part_i, kw):
        a, b = starts[part_i], starts[part_i] + counts[part_i]
        for j in range(a, b):
            if norm(W[j]["w"]).startswith(norm(kw)):
                return fr(W[j]["start"])
        raise KeyError(f"{v['n']} {ORDER[part_i]}: palabra «{kw}» no encontrada en «{' '.join(w['w'] for w in W[a:b])}»")
    scenes = []
    for pi, part in enumerate(ORDER):
        at = fr(W[starts[pi]]["start"])
        end = fr(W[starts[pi + 1]]["start"]) if pi + 1 < len(ORDER) else fr(W[-1]["end"] + 0.7)
        if part == "b1":
            sc = dict(bg="dark", hero=dict(pose="think", x=540), els=[], qm=True)
        elif part == "follow":
            sc = dict(bg="dark", hero=dict(pose="point", x=250), els=[dict(k="card", t=at, text="Sígueme para más *¿POR QUÉ?* 🧠", x=540, y=720, w=940, size=56, bg="#ffffff", color="#1e1e2a", rot=-2)],
                      tap=kwf(pi, "porqués"))
        elif part == "share":
            sc = dict(bg=v["bg"], hero=dict(pose="point", x=260), friend=dict(pose="shock", x=680),
                      els=[dict(k="card", t=at, text=f"📤 Pásaselo a quien {v['who']}", x=540, y=640, w=960, size=46, bg="#2f6fe0", color="#ffffff", rot=-2)])
        else:
            s = v["sc"][part]
            hero = None if s["hero"] == "none" else dict(pose=s["hero"], x=s["hx"], **({"x2": s["hx2"]} if s["hx2"] else {}))
            sc = dict(bg=s["bg"] or v["bg"], hero=hero, els=[])
            if s["friend"]:
                sc["friend"] = s["friend"]
            if s["zoom"]:
                sc["zoom"] = s["zoom"]
            nk = 0
            for el in s["els"]:
                e = {k: x for k, x in el.items() if k not in ("kw", "kw2", "bgc")}
                if el.get("kw"):
                    e["t"] = kwf(pi, el["kw"])
                else:
                    e["t"] = at + 6 + 8 * nk; nk += 1
                if el["k"] == "card":
                    e["bg"], e["color"] = COL[el["bgc"]]
                    if el.get("stamp"):
                        e["color"] = COL[el["bgc"]][0]
                if el["k"] == "big":
                    e["color"] = BIGCOL.get(el["color"], el["color"])
                if "items" in el:
                    e["items"] = [dict({k: x for k, x in it.items() if k != "kw" and x is not None},
                                       t=kwf(pi, it["kw"]) if it.get("kw") else e["t"] + 10 * j) for j, it in enumerate(el["items"])]
                if el["k"] == "hud":
                    e["from"] = e.pop("frm"); e["dur"] = max(30, end - e["t"] - 10)
                if el["k"] == "compare":
                    e["t2"] = kwf(pi, el["kw2"]) if el.get("kw2") else e["t"] + 45
                sc["els"].append(e)
        sc.update(at=at, end=end, part=part)
        scenes.append(sc)
    total = fr(W[-1]["end"] + 0.7)
    data = dict(id=v["comp"], total=total, words=W, keys=[], scenes=scenes, audio=f"tanda6/auto_{v['n']}.wav")
    os.makedirs(AUTO, exist_ok=True)
    json.dump(data, open(os.path.join(AUTO, f"{v['n']}.json"), "w"), ensure_ascii=False)
    return data

def index():
    rows = [f'import d{v["n"]} from "./{v["n"]}.json";' for v in V if os.path.exists(os.path.join(AUTO, f'{v["n"]}.json'))]
    lst = [f'  {{ comp: "Porque{v["n"]}{v["comp"]}", d: d{v["n"]} as unknown as AData }},' for v in V if os.path.exists(os.path.join(AUTO, f'{v["n"]}.json'))]
    with open(os.path.join(AUTO, "index.ts"), "w") as fh:
        fh.write("// generado por plantillas/porque/lote.py — no editar a mano\nimport type { AData } from \"../auto\";\n" + "\n".join(rows) + "\n\nexport const AUTOS: { comp: string; d: AData }[] = [\n" + "\n".join(lst) + "\n];\n")

# ---------------------------------------------------------------- mezcla
def mix(v, data):
    sys.path.insert(0, os.path.join(ROOT, "plantillas", "audio"))
    import c2d_audio as A
    D = folder(v)
    m = A.Mix(os.path.join(D, "audio"), os.path.join(D, "palabras.json"), seed=1000 + v["n"], tail=0.7)
    sc = {s["part"]: s for s in data["scenes"]}
    for s in data["scenes"][1:]:
        m.whoosh(max(0.0, s["at"] / FPS - 0.07), -26)
    for s in data["scenes"]:
        for i, e in enumerate(s["els"]):
            t = e["t"] / FPS
            if e["k"] == "prop":
                m.pop(t, -23, pitch=0.85 + 0.12 * (i % 4))
            elif e["k"] == "card":
                (m.stamp(t, -19) if s["part"] in ("r", "t") else m.pop(t, -20))
            elif e["k"] == "bubble":
                m.pop(t, -21, pitch=1.2)
            elif e["k"] == "big":
                m.stamp(t, -18)
            elif e["k"] == "compare":
                m.pop(t, -21); m.pop(t + 0.15, -21, pitch=1.15); m.ding(e["t2"] / FPS, 84, -21)
            elif e["k"] == "arrow":
                m.whoosh(t + 0.2, -28)
    m.ding(sc["b1"]["at"] / FPS + 0.3, 76, -22)
    m.boing(sc["b2"]["at"] / FPS, -23)
    m.sparkle(sc["t"]["at"] / FPS + 0.8, -23)
    tap = sc["follow"]["tap"] / FPS
    m.tick(tap + 1.0, -18); m.ding(tap + 1.35, 84, -20); m.sparkle(tap + 1.4, -24)
    m.sparkle(sc["share"]["at"] / FPS + 0.2, -24)
    m.music(seed=1000 + v["n"], bpm=[104, 112, 118, 108][v["n"] % 4], key=[-3, -1, 0, 2][v["n"] % 4],
            stops=[(sc["b1"]["at"] / FPS - 0.1, sc["d"]["at"] / FPS - 0.05), (sc["b2"]["at"] / FPS - 0.1, sc["t"]["at"] / FPS - 0.05)])
    m.render()
    os.makedirs(PUB, exist_ok=True)
    shutil.copy(os.path.join(D, "audio", "mezcla.wav"), os.path.join(PUB, f"auto_{v['n']}.wav"))
    with open(os.path.join(D, "herramientas", "mezcla.txt"), "w") as fh:
        fh.write("Mezcla generada por plantillas/porque/lote.py (función mix) a partir de specs.py.\n"
                 f"Rehacer: python plantillas/porque/lote.py prep {v['n']}\n")

# ---------------------------------------------------------------- textos para publicar
TAGS = [(range(34, 43), "#marketing #compras #ahorro"), (range(43, 50), "#psicologia #cerebro #mente"),
        (range(50, 58), "#cuerpohumano #ciencia #salud"), (range(58, 64), "#inventos #historia #ciencia")]
def publicar(v, data):
    p = {k: shown(x) for k, x in v["parts"].items()}
    tags = next(t for r, t in TAGS if v["n"] in r)
    dur = data["total"] / FPS
    txt = f"""# Publicar — «{p['g']}» (serie «¿Por qué pasa…?»)

Vídeo: `proyecto/out/porque/{v['n']}-{v['slug']}.mp4` ({dur:.1f} s · 1080×1920 · -14 LUFS) · composición `Porque{v['n']}{v['comp']}` · voz Kokoro em_alex.
Hecho con el motor por especificación: `plantillas/porque/specs.py` + `lote.py` (estilo explainer).

## Portada
{p['g']}

## Pie de foto
{p['g']} 🤔

{p['r']} {p['e']}

{p['d']} 😳

👉 {p['t']}

Sígueme para más **¿por qué?** 🧠
¿Te había pasado? Cuéntamelo en comentarios 👇

#porque #curiosidades #sabiasque #datoscuriosos {tags} #aprendeentiktok #reels

### Versión corta (Shorts)
{p['g']} {p['r']} Sígueme para más ¿por qué? 🧠 #porque #curiosidades #shorts

## Comentario fijado
¿A quién conoces que {v['who']}? Etiquétalo 👇
"""
    with open(os.path.join(folder(v), "PUBLICAR.md"), "w") as fh:
        fh.write(txt)

# ---------------------------------------------------------------- render / fotos
def render(v):
    os.makedirs(OUT, exist_ok=True)
    comp = f"Porque{v['n']}{v['comp']}"
    mudo = os.path.join(OUT, f"{v['n']}_mudo.mp4")
    run(f'cd {PRJ} && COMP={comp} MUTE=1 CHROME_PATH={CHROME} node scripts/render.mjs {mudo} "" 3')
    fin = os.path.join(OUT, f"{v['n']}-{v['slug']}.mp4")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", mudo, "-i", os.path.join(PUB, f"auto_{v['n']}.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", fin])
    os.remove(mudo)
    lufs = run(f'ffmpeg -i {fin} -af ebur128=peak=true -f null - 2>&1 | grep -E "I:" | tail -1')
    print(f"   {fin}  {lufs.strip()}")

def fotos(v):
    data = json.load(open(os.path.join(AUTO, f"{v['n']}.json")))
    fs = [min(s["end"] - 3, s["at"] + int(0.75 * (s["end"] - s["at"]))) for s in data["scenes"]]
    H = os.path.join(OUT, "hojas", str(v["n"]))
    os.makedirs(H, exist_ok=True)
    comp = f"Porque{v['n']}{v['comp']}"
    run(f'cd {PRJ} && COMP={comp} CHROME_PATH={CHROME} node scripts/fotos.mjs {H}/a_ {",".join(map(str, fs))} 0.3')
    run(f"cd {PRJ} && python3 scripts/hoja.py {OUT}/hojas/{v['n']}.jpg 9 {H}/a_*.jpg")

if __name__ == "__main__":
    stage, nums = sys.argv[1], [int(x) for x in sys.argv[2:]]
    sel = [v for v in V if not nums or v["n"] in nums]
    for v in sel:
        print(f"== {v['n']} {v['comp']} ({stage})", flush=True)
        try:
            if stage == "prep":
                voice(v)
                if not PROPIA and retune(v):
                    voice(v)
                data = build(v); mix(v, data); publicar(v, data)
                print(f"   {data['total'] / FPS:.1f} s", flush=True)
            elif stage == "build":
                data = build(v); publicar(v, data)
            elif stage == "render":
                render(v)
            elif stage == "fotos":
                fotos(v)
        except Exception as ex:
            print(f"   ERROR {v['n']}: {ex}", flush=True)
    if stage in ("prep", "build"):
        index()
