"""Alinea una voz con su guion usando faster-whisper (tiempos por palabra).

Uso: python alinear_whisper.py voz.wav guion.txt palabras.json [modelo=small]

- guion.txt: el texto tal cual se dice. Admite {mostrado|hablado}, p. ej. {1925|mil novecientos veinticinco}:
  el subtítulo enseña «1925» y la voz dice las palabras. Las líneas que empiezan por «#» se ignoran.
- Whisper transcribe la voz; luego se empareja con el guion (difflib), así los subtítulos llevan SIEMPRE
  el texto del guion aunque Whisper oiga mal un nombre. Las palabras sin pareja se reparten entre
  las vecinas emparejadas.
- Salida: [{"w": palabra_mostrada, "start": s, "end": s}] (formato de proyecto/src/videos/c2d/kit.tsx).
Necesita: pip install faster-whisper (el modelo se baja de huggingface.co la primera vez).
"""
import sys, re, json, subprocess, unicodedata, difflib
import numpy as np


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9ñ]", "", s)


def units_from_script(text):
    """unidades = (clave para emparejar, [palabras mostradas])"""
    text = "\n".join(l for l in text.splitlines() if not l.lstrip().startswith("#"))
    units = []
    for m in re.finditer(r"\{([^|}]*)\|([^}]*)\}([^\s]*)|(\S+)", text):
        if m.group(4):
            w = m.group(4)
            if norm(w):
                units.append((norm(w), [w]))
            elif units:  # puntuación suelta («—», «…»): se pega a la anterior
                units[-1][1][-1] += w
            continue
        shown, spoken, tail = m.group(1), m.group(2), m.group(3)
        sw = shown.split()
        sw[-1] += tail
        if re.search(r"\d", shown):
            units.append((re.sub(r"\D", "", shown), sw))
        elif len(sw) == len(spoken.split()):
            for a, b in zip(sw, spoken.split()):
                units.append((norm(b), [a]))
        else:
            units.append((norm(spoken), sw))
    return units


def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def main():
    wav, script, out = sys.argv[1:4]
    model = sys.argv[4] if len(sys.argv) > 4 else "small"
    from faster_whisper import WhisperModel
    units = units_from_script(open(script, encoding="utf-8").read())
    spoken_prompt = re.sub(r"\{[^|}]*\|([^}]*)\}", r"\1", open(script, encoding="utf-8").read())
    m = WhisperModel(model, device="cpu", compute_type="int8")
    audio = load(wav)
    uk = [u[0] for u in units]
    best = None
    # 1º con el guion como pista; si Whisper se salta trozos (alucina), sin pista y sin arrastrar contexto
    for prompt, prev in ((spoken_prompt[:800], True), (None, False), (spoken_prompt[:200], False)):
        segs, _ = m.transcribe(audio, language="es", word_timestamps=True, initial_prompt=prompt,
                               condition_on_previous_text=prev, vad_filter=not prev)
        cand = [w for s in segs for w in s.words]
        ck = [re.sub(r"\D", "", w.word) if re.search(r"\d", w.word) else norm(w.word) for w in cand]
        r = difflib.SequenceMatcher(None, uk, ck, autojunk=False).ratio()
        if best is None or r > best[0]:
            best = (r, cand, ck)
        if r > 0.9:
            break
    _, hw, hk = best
    times = [None] * len(units)
    sm = difflib.SequenceMatcher(None, uk, hk, autojunk=False)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal" or (op == "replace" and a1 - a0 == b1 - b0):  # mismo número de palabras: 1 a 1
            for i in range(a1 - a0):
                times[a0 + i] = (hw[b0 + i].start, hw[b0 + i].end)
        elif op == "replace" and b1 > b0:  # trozo distinto: reparte el tiempo oído entre las unidades del guion
            t0, t1 = hw[b0].start, hw[b1 - 1].end
            n = a1 - a0
            for i in range(n):
                times[a0 + i] = (t0 + (t1 - t0) * i / n, t0 + (t1 - t0) * (i + 1) / n)
    matched = sum(t is not None for t in times)
    # rellena huecos interpolando entre vecinas
    i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None:
                j += 1
            t0 = times[i - 1][1] if i > 0 else 0.0
            t1 = times[j][0] if j < len(times) else t0 + 0.35 * (j - i)
            n = j - i
            for k in range(n):
                times[i + k] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
            i = j
        else:
            i += 1
    words = []
    for (key, shown), (s, e) in zip(units, times):
        n = len(shown)
        for k, w in enumerate(shown):
            words.append({"w": w, "start": round(s + (e - s) * k / n, 3), "end": round(s + (e - s) * (k + 1) / n, 3)})
    for a, b in zip(words, words[1:]):  # sin solapes
        if b["start"] < a["start"]:
            b["start"] = a["start"]
        a["end"] = min(a["end"], max(b["start"], a["start"] + 0.05))
    json.dump(words, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    prob = sum(w.probability for w in hw) / max(1, len(hw))
    print(f"{len(words)} palabras, {matched}/{len(units)} emparejadas con Whisper ({100*matched/len(units):.0f} %), "
          f"confianza media {prob:.2f}, fin {words[-1]['end']:.2f} s")
    print("Whisper oyó:", " ".join(w.word.strip() for w in hw)[:4000])


if __name__ == "__main__":
    main()
