---
name: pixel-art
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo pixel art 16 bits de videojuego retro (oficina synthwave de noche) con la plantilla Remotion del repo. Úsala cuando pidan pixel art, 8/16 bits o estilo videojuego retro.
---

# Estilo «pixel-art»

Ejemplo: estilo `pixel` en `proyecto/src/videos/cartoon/Estilos.tsx` (composición `BrainPixel`, vídeo `out/cerebro_pixel_fluido.mp4`).

## Aspecto
- Se dibuja en vectorial (`shapeRendering="crispEdges"`, contorno `#0a0620` grueso `lw: 1.3`) y se **pixela en el montaje**: añade al ffmpeg final `-vf scale=180:320:flags=area,scale=1080:1920:flags=neighbor` y recodifica (`-c:v libx264 -crf 18 -pix_fmt yuv420p`, no `copy`).
- Paleta synthwave: pared índigo `#2a1a5e` con franjas, suelo de ladrillos azules `#1a2a70` con brillos cian `#3fe0ff` y magenta `#ff4fc8`.
- Ventana: rascacielos con ventanas cian que se encienden, tejados rosa neón, luna rosa, palmera en silueta.
- Monitor con halo cian, silla rosa neón, maceta rosa.
- Rótulos: caja cuadrada (radio 0) `#1a0e3a`, borde cian 8 px, sombra dura rosa; palabra clave amarilla `#ffe04a`.
- Cadencia: el usuario prefiere **fluido** (`step: 1`); `step: 3` (10 fps) da el aire de sprite si se pide.

## Cómo hacer un vídeo nuevo en este estilo
Sigue `referencias/flujo_video_estilos.md` (coreografía, registro en Root.tsx, fotos de control, audio con o sin voz de Tony, render mudo + mezcla, envío y commit).
