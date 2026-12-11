"""Genera la voz de los «porqués» con la voz clonada del autor (OmniVoice, venv /home/user/venvs/omni).

Uso:  HF_HUB_DISABLE_XET=1 /home/user/venvs/omni/bin/python plantillas/porque/voz_propia.py REF.wav [34 35 …]
Cada frase se guarda en videos/<n>-…/audio/propia/<i>.wav (se reanuda si se corta).
Al terminar un vídeo deja videos/<n>-…/audio/voz_propia_orig.wav (frases unidas con pausas cortas).
"""
import os, sys, re, time, hashlib
import numpy as np, soundfile as sf, torch
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from specs import V
from lote import lines, folder

REF_TEXT = "¿Por qué se te arrugan los dedos en el agua? No es que se empapen, lo hace tu cuerpo a propósito. Sígueme si quieres más porqués."
spoken = lambda t: re.sub(r"\{[^|}]*\|([^}]*)\}", r"\1", t)
GAP = 0.45  # s entre frases; si el vídeo queda corto (<30,3 s) se alargan, como mucho a 0,9 s. Sin recortes ni cambios de velocidad: suena natural

def main():
    ref, nums = sys.argv[1], [int(x) for x in sys.argv[2:]]
    torch.set_num_threads(os.cpu_count())
    m = prompt = None
    sr = 24000
    def model():
        nonlocal m, prompt, sr
        if m is None:
            from omnivoice import OmniVoice
            m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32, allow_tokenizer_fallback=True)
            prompt = m.create_voice_clone_prompt(ref, REF_TEXT)
            sr = m.sampling_rate
        return m
    for v in V:
        if nums and v["n"] not in nums:
            continue
        D = os.path.join(folder(v), "audio", "propia")
        os.makedirs(D, exist_ok=True)
        L = [spoken(t) for t in lines(v)]
        parts = []
        t0 = time.time()
        for i, t in enumerate(L):
            f = os.path.join(D, f"{i}_{hashlib.md5(t.encode()).hexdigest()[:8]}.wav")
            if not os.path.exists(f):
                a = model().generate(text=t, language="es", voice_clone_prompt=prompt, num_step=32)[0]
                x = a.squeeze().detach().cpu().numpy() if hasattr(a, "cpu") else np.asarray(a).squeeze()
                sf.write(f + ".tmp.wav", x, sr)
                os.replace(f + ".tmp.wav", f)
            x, sr = sf.read(f)
            parts.append(x)
        voice = sum(len(x) for x in parts) / sr
        gap = min(0.9, max(GAP, (30.3 - voice) / (len(parts) - 1)))
        y = np.concatenate([z for x in parts for z in (x, np.zeros(int(gap * sr)))][:-1])
        sf.write(os.path.join(folder(v), "audio", "voz_propia_orig.wav"), y, sr)
        print(f"== {v['n']} listo: {len(y) / sr:.1f} s de voz en {time.time() - t0:.0f} s", flush=True)

if __name__ == "__main__":
    main()
