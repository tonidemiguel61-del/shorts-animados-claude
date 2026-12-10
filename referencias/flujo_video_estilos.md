# Flujo común para vídeos en un estilo (cartoon, plastilina, anime, pixel, flat, 3D, ink doodle)

Base de código: `proyecto/src/videos/cartoon/Estilos.tsx` (estilos `plastilina`, `anime`, `pixel`, `flat`, `3d`, `ink`; composiciones `Brain<Estilo>`) y `proyecto/src/videos/cartoon/CartoonPrueba.tsx` (cartoon, composición `CartoonPrueba`, fondo en `fondo.json`).
Cada estilo = **decorado** (`ClayBg`, `AnimeBg`, `PixelBg`, `FlatBg`, `NightBg`, `InkBg`) + **paleta** `STYLES.<estilo>.pal` (colores del personaje, `ink` = color de contorno o `"none"`, `lw` = grosor, `filter`/`manFilter` = filtros SVG, estilos de rótulo `cap`/`cap2`) + **filtros** (`Filters`: `clay`, `puff`, `puff3d`; `boil`/`paper` en `InkBg`).

1. **Vídeo nuevo**: copia `BrainStyle` a un componente nuevo y cambia la coreografía (escenas, objetos, rótulos). Usa `st(p)` para trazos y los colores de la paleta; reutiliza `Man`, `Furniture`, `WindowFrame`, `Plant`, `Caption`. Con voz: ancla escenas a palabras con `makeCue` de `../c2d/kit` (como en `videos/cerveza/Cerveza.tsx`).
2. **Registra** la composición en `proyecto/src/Root.tsx` (1080×1920, 30 fps). Comprueba con `npx tsc --noEmit -p .` (desde `proyecto/`).
3. **Fotos de control** (desde `proyecto/`):
   `COMP=<Id> CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node scripts/fotos.mjs out/<carpeta>/a_ 30,120,200 0.4`
   `python3 scripts/hoja.py out/<carpeta>/hoja.jpg 3 out/<carpeta>/a_*.jpg` → mira que nada tape caras ni rótulos.
4. **Audio**
   - Sin voz (pruebas): `python videos/pruebas/estilo-cartoon/herramientas/mezcla.py <estilo>` desde la raíz (música propia por estilo + efectos).
   - Con voz (Tony, ElevenLabs — ver `referencias/voz.md`): `herramientas/acortar_pausas.py` → `herramientas/alinear.py voz.wav texto_alineado.txt palabras.json` (números con forma hablada `1966{mil novecientos sesenta y seis}`) → `herramientas/mezcla.py` con `plantillas/audio/c2d_audio.py`.
5. **Render mudo + mezcla** (desde `proyecto/`):
   `COMP=<Id> MUTE=1 CHROME_PATH=... node scripts/render.mjs out/<x>_mudo.mp4 "" 3`
   `ffmpeg -i out/<x>_mudo.mp4 -i <mezcla.wav> -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/<x>.mp4`
6. **Envía** el vídeo, escribe `PUBLICAR.md` si es para publicar, y haz commit + push en la rama de trabajo.

Estructura de los guiones: 8 piezas con final que empalma con el gancho (`referencias/estructura_8_piezas.md`).
Prompts de IA de cada estilo (para Higgsfield/ChatGPT): `referencias/prompts_estilos_animacion.md`.
El usuario prefiere animación **fluida** (30 fps, `step: 1`) en todos los estilos.
