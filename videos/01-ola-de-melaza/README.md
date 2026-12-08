# Short 01 · La ola de melaza (Boston, 1919)

Personajes 2D planos en un mundo 3D de colores, con voz de ElevenLabs y subtítulos palabra a palabra.
Vertical 1080x1920, 30 fps, 61,2 s.

## Archivos
| Archivo | Qué es |
|---|---|
| `GUION.md` | Guion, datos con su fuente y plan visual |
| `texto.txt` | El texto exacto de la voz (con la forma hablada de los números entre llaves) |
| `audio/voz.mp3` | La voz original (74 s) |
| `palabras.json` | Tiempo de cada palabra en la voz ya preparada (`audio/voz.wav`) |
| `herramientas/acortar_pausas.py` | Acorta las pausas largas de la voz |
| `herramientas/alinear.py` | Saca los tiempos por palabra a partir del texto y de las pausas (sin internet) |
| `herramientas/mezcla.py` | Efectos de sonido sintetizados + mezcla con la voz a -14 LUFS |
| `../../proyecto/src/videos/melaza/` | La animación (Remotion + three.js): `story.ts` (tomas y cámara), `world.ts` (mundo, ola, personajes), `Melaza.tsx` (post, cifras y subtítulos) |

## Rehacerlo desde cero
```bash
cd videos/01-ola-de-melaza
ffmpeg -i audio/voz.mp3 -ar 48000 -ac 1 audio/voz_orig.wav
python herramientas/acortar_pausas.py audio/voz_orig.wav audio/voz_corta.wav 0.28
ffmpeg -i audio/voz_corta.wav -af atempo=1.12 -ar 48000 audio/voz.wav      # 12 % más rápida: 60,8 s
python herramientas/alinear.py audio/voz.wav texto.txt palabras.json
cd ../.. && python videos/01-ola-de-melaza/herramientas/mezcla.py          # necesita numpy y scipy
cp videos/01-ola-de-melaza/palabras.json proyecto/src/videos/melaza/
cp videos/01-ola-de-melaza/audio/mezcla.wav proyecto/public/melaza/
cd proyecto && npm install
node scripts/fotos.mjs out/foto_ 30,400,990 0.5        # fotos sueltas de prueba
node scripts/render.mjs out/melaza.mp4                  # video completo
```
Si se cambia la voz, hay que volver a sacar `palabras.json` y revisar los cuadros de `story.ts` (están anotados arriba
del archivo, palabra por palabra).
