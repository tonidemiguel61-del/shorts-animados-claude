# Short 05 · Tu voz grabada (curiosidades 2D)

Plantilla c2d: `proyecto/src/videos/c2d/kit.tsx` + escenas en `proyecto/src/videos/voz/Voz.tsx`. Vertical 1080x1920, 30 fps, 53,7 s.

## Rehacerlo
```bash
cd videos/05-tu-voz-grabada
ffmpeg -i audio/voz.mp3 -ar 48000 -ac 1 audio/voz_orig.wav
python herramientas/acortar_pausas.py audio/voz_orig.wav audio/voz.wav 0.28
python herramientas/alinear.py audio/voz.wav texto.txt palabras.json
cp palabras.json ../../proyecto/src/videos/voz/
cd ../.. && python videos/05-tu-voz-grabada/herramientas/mezcla.py      # efectos + música + voz
cd proyecto
COMP=Voz MUTE=1 node scripts/render.mjs out/voz_mudo.mp4 "" 3            # ~2,5 min
ffmpeg -i out/voz_mudo.mp4 -i ../videos/05-tu-voz-grabada/audio/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/tu_voz_grabada.mp4
```
