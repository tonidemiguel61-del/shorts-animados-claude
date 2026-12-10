# Flujo «sin ElevenLabs»: voz Kokoro (explainroo) + tiempos faster-whisper + estilos Remotion

Usado en la tanda 4 (vídeos 14 Cleopatra, 17 Venus, 19 Wombat, 21 Torre Eiffel). Todo corre en local, gratis y sin clave.

## Herramientas (repos del usuario, clonados en /home/user/tonidemiguel61-del/)
- **explainroo** → genera la voz con **Kokoro** (TTS local, voces españolas `em_alex` (hombre, la usada), `em_santa`, `ef_dora`).
  Instalación: `cd explainroo && npm install`, y modelos con
  `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node bin/explainroo.js doctor --fetch --language es`
  (necesita espeak-ng y acceso a huggingface.co; el entorno «shorts-animados-claude» ya lo permite).
- **faster-whisper** → `pip install faster-whisper`; transcribe la voz con tiempos por palabra (modelo `small`, CPU).
  Si da `HF_HUB_DISABLE_XET`/descarga bloqueada: exporta `HF_HUB_DISABLE_XET=1`.
- **FFmpeg** → mezcla, pixelado y subtítulos ASS quemados (libass).

## Pasos
1. **Guion** en un proyecto explainroo (una escena `## guion` con todo el texto). Números con `{mostrado|hablado}`:
   `{1925|mil novecientos veinticinco}` → el subtítulo enseña «1925» y la voz dice las palabras.
   ```
   node explainroo/bin/explainroo.js init <dir> --language es --voice em_alex
   node explainroo/bin/explainroo.js set <dir> pace 1.12      # 1.12–1.2 para Shorts de 40–45 s
   node explainroo/bin/explainroo.js voice <dir>               # → <dir>/build/voice/guion.wav
   ```
2. **Audio**: `ffmpeg -i guion.wav -ac 1 -ar 48000 -sample_fmt s16 audio/voz_kokoro_orig.wav` y
   `python herramientas/acortar_pausas.py audio/voz_kokoro_orig.wav audio/voz.wav 0.26`.
3. **Tiempos**: `python plantillas/audio/alinear_whisper.py audio/voz.wav texto_kokoro.txt palabras.json small`
   (empareja lo que oye Whisper con el guion → los subtítulos llevan siempre el texto del guion; si Whisper alucina, reintenta solo sin pista).
4. **Escenas**: `proyecto/src/videos/tanda4/` — `base.tsx` (StyleShort, Figure, Label, filtros de todos los estilos, subtítulos con colores del estilo)
   + un archivo por vídeo con escenas ancladas a palabras (`cueOf`). Copia `palabras.json` a `tanda4/<id>.json`.
5. **Mezcla**: `python videos/<carpeta>/herramientas/mezcla.py` (efectos + música propia, −14 LUFS) → copia a `proyecto/public/tanda4/<id>.wav`.
6. **Render**: `COMP=<Id> MUTE=1 CHROME_PATH=... node scripts/render.mjs out/<x>_mudo.mp4 "" 3` y unir con ffmpeg.
   Pixel art: render con `NOSUBS=1`, luego `sh videos/17-un-dia-en-venus/herramientas/pixelar.sh`
   (pixela a 216×384, quema los subtítulos ASS de `plantillas/audio/subs_ass.py` a esa resolución y escala ×5 sin suavizar).

## Notas
- Kokoro suena correcto pero menos expresivo que Tony (ElevenLabs). Para vídeos «buenos», sigue siendo mejor la voz de Tony
  (referencias/voz.md); este flujo sirve para producir sin gastar créditos o para borradores.
- faster-whisper también vale para alinear las grabaciones de Tony: probado con la cerveza, diferencia mediana 0,10 s con el alineador de sílabas.
