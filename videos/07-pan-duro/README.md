# Short 07 · El pan duro (curiosidades 2D)

Plantilla c2d: `proyecto/src/videos/c2d/kit.tsx` + escenas en `proyecto/src/videos/pan/Pan.tsx`. Vertical 1080x1920, 30 fps, 51,9 s.

## Rehacerlo
```bash
cd videos/07-pan-duro
ffmpeg -i audio/voz.mp3 -ar 48000 -ac 1 audio/voz_orig.wav
python herramientas/acortar_pausas.py audio/voz_orig.wav audio/voz.wav 0.28
python herramientas/alinear.py audio/voz.wav texto.txt palabras.json
cp palabras.json ../../proyecto/src/videos/pan/
cd ../.. && python videos/07-pan-duro/herramientas/mezcla.py      # efectos + música + voz
cd proyecto
COMP=Pan MUTE=1 node scripts/render.mjs out/pan_mudo.mp4 "" 3            # ~2,5 min
ffmpeg -i out/pan_mudo.mp4 -i ../videos/07-pan-duro/audio/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/pan_duro.mp4
```
