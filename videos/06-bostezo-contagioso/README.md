# Short 06 · El bostezo contagioso (curiosidades 2D)

Plantilla c2d: `proyecto/src/videos/c2d/kit.tsx` + escenas en `proyecto/src/videos/bostezo/Bostezo.tsx`. Vertical 1080x1920, 30 fps, 55,7 s.

## Rehacerlo
```bash
cd videos/06-bostezo-contagioso
ffmpeg -i audio/voz.mp3 -ar 48000 -ac 1 audio/voz_orig.wav
python herramientas/acortar_pausas.py audio/voz_orig.wav audio/voz.wav 0.28
python herramientas/alinear.py audio/voz.wav texto.txt palabras.json
cp palabras.json ../../proyecto/src/videos/bostezo/
cd ../.. && python videos/06-bostezo-contagioso/herramientas/mezcla.py      # efectos + música + voz
cd proyecto
COMP=Bostezo MUTE=1 node scripts/render.mjs out/bostezo_mudo.mp4 "" 3            # ~2,5 min
ffmpeg -i out/bostezo_mudo.mp4 -i ../videos/06-bostezo-contagioso/audio/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/bostezo_contagioso.mp4
```
