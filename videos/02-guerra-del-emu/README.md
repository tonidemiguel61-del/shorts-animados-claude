# Short 02 · La guerra del emú (Australia, 1932)

Mismo estilo que el 01: personajes 2D planos en un mundo 3D de colores, voz de ElevenLabs y subtítulos palabra a palabra.
Vertical 1080x1920, 30 fps, 60 s. La voz va a velocidad normal (solo se acortan las pausas largas).

## Archivos
| Archivo | Qué es |
|---|---|
| `GUION.md` | Guion, datos con su fuente y plan visual |
| `texto.txt` | El texto exacto de la voz (forma hablada de los números entre llaves) |
| `audio/voz.mp3` | La voz original (64,5 s) |
| `palabras.json` | Tiempo de cada palabra en la voz preparada (`audio/voz.wav`, 59,4 s) |
| `herramientas/` | `acortar_pausas.py`, `alinear.py` (los mismos del 01) y `mezcla.py` (efectos de este vídeo) |
| `../../proyecto/src/videos/emu/` | La animación: `story.ts` (16 tomas y cámara), `world.ts` (campo, granja, camioneta, reparto), `dibujos.ts` (emú, ametralladora, informe, señal), `Emu.tsx` |

## Rehacerlo desde cero
```bash
cd videos/02-guerra-del-emu
ffmpeg -i audio/voz.mp3 -ar 48000 -ac 1 audio/voz_orig.wav
python herramientas/acortar_pausas.py audio/voz_orig.wav audio/voz.wav 0.28
python herramientas/alinear.py audio/voz.wav texto.txt palabras.json
cd ../.. && python videos/02-guerra-del-emu/herramientas/mezcla.py
cp videos/02-guerra-del-emu/palabras.json proyecto/src/videos/emu/
cd proyecto
COMP=Emu node scripts/fotos.mjs out/emu/foto_ 100,600,1150 0.4     # fotos de prueba
COMP=Emu MUTE=1 node scripts/render.mjs out/emu_mudo.mp4            # vídeo sin audio
ffmpeg -i out/emu_mudo.mp4 -i ../videos/02-guerra-del-emu/audio/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/emu.mp4
```
Si algún cuadro sale «en mosaico» (fallo del navegador sin GPU), `scripts/rehacer.mjs` + `scripts/empalmar.py` lo arreglan.
