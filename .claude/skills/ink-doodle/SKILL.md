---
name: ink-doodle
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo «ink doodle» — dibujo a tinta negra sobre papel de libreta, líneas que tiemblan como animación a mano y toques de color pastel — con la plantilla Remotion de este repo. Úsala cuando el usuario pida el estilo ink doodle / dibujo a tinta / garabato / libreta para una curiosidad, historia o prueba.
---

# Estilo «ink doodle»

Ejemplo de referencia: `proyecto/src/videos/cartoon/Estilos.tsx` → estilo `ink` (composición `BrainInk`,
vídeo `proyecto/out/cerebro_ink_doodle.mp4`, curiosidad del cerebro 2 % / 20 %).

## Aspecto (lo que lo define)
- **Papel**: fondo `#f7f2e6` con grano (filtro `paper`: feTurbulence 0.9 → alfa 0.09), renglones azules `#a8c4e0` al 45 % cada 80 px y margen rojo `#e8a0a0` en x≈110.
- **Tinta**: todo contorneado con `#1c1a18`, trazo fino (`lw: 0.6` → ~5 px), extremos redondeados. Suelo = una sola línea ondulada + rayitas de sombreado.
- **Líneas que «hierven»**: filtro `boil` sobre toda la escena — feTurbulence (baseFrequency 0.018, 2 octavas) con `seed = floor(frame/4) % 7` → feDisplacementMap escala 7. Cambia cada 4 cuadros: parece dibujado a mano fotograma a fotograma, pero la animación va a 30 fps.
- **Color**: casi todo papel/blanco; tonos pastel lavados (azul `#c8d4ec`, verde `#c8ecc0`, rosa `#f7c8c8`, amarillo `#ffe27a`). Solo destacan los acentos: corbata roja `#e0343a`, cerebro rosa, sol y destellos amarillos.
- **Decorado garabateado**: sol con rayitos, montañas en una línea, pájaros en «m», rayitas de sombreado.
- **Rótulos**: caja papel `#fffdf6`, borde de tinta 5 px, radio 18, sombra dura `6px 7px 0` en tinta; palabra clave en rojo. Cierre «¿Lo sabías?» en caja amarilla.

## Cómo hacer un vídeo nuevo en este estilo
1. **Reutiliza** `Estilos.tsx`: `STYLES.ink.pal` (paleta y rótulos) e `InkBg` (papel + filtros). Para otra curiosidad, copia `BrainStyle` a un componente nuevo y cambia la coreografía (escenas, objetos, rótulos); mantén `p.filter = "url(#boil)"` en el grupo de la escena y `st(p)` para los trazos.
2. **Objetos nuevos**: dibújalos con relleno papel o pastel y `{...st(p)}` para la tinta; nada de degradados ni sombras suaves (rompen el estilo).
3. **Registra** la composición en `proyecto/src/Root.tsx` (1080×1920, 30 fps).
4. **Fotos de control** antes de renderizar:
   `cd proyecto && COMP=<Id> CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node scripts/fotos.mjs out/<carpeta>/a_ 30,120,200 0.4`
   y `python3 scripts/hoja.py out/<carpeta>/hoja.jpg 3 out/<carpeta>/a_*.jpg`. Revisa que nada tape la cara ni los rótulos.
5. **Audio**:
   - Sin voz (pruebas): `python videos/pruebas/estilo-cartoon/herramientas/mezcla.py ink` (desde la raíz) — música + efectos.
   - Con voz (Tony, ElevenLabs): el flujo normal del repo — `acortar_pausas.py` → `alinear.py` (palabras.json) → `herramientas/mezcla.py` con `plantillas/audio/c2d_audio.py`, y escenas ancladas a palabras con `makeCue`.
6. **Render mudo + mezcla**:
   `COMP=<Id> MUTE=1 CHROME_PATH=... node scripts/render.mjs out/<x>_mudo.mp4 "" 3`
   `ffmpeg -i out/<x>_mudo.mp4 -i <mezcla.wav> -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/<x>.mp4`
7. Envía el vídeo al usuario, y haz commit + push en la rama de trabajo.

Flujo común a todos los estilos: `referencias/flujo_video_estilos.md`.

## Notas
- El filtro `boil` sobre 1080×1920 cuesta poco (~0,6 min por 10 s de vídeo).
- No uses `step` > 1: el temblor ya da el aire de «hecho a mano»; el usuario prefirió animación fluida.
- Otros estilos hermanos en el mismo archivo: plastilina, anime, pixel, flat, 3d (y cartoon en `CartoonPrueba.tsx`). Prompts de IA de estilos en `referencias/prompts_estilos_animacion.md`.
