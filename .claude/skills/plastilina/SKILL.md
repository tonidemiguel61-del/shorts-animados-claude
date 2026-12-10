---
name: plastilina
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo plastilina / stop-motion de barro con la plantilla Remotion del repo (versión dibujada por código que imita la plastilina). Úsala cuando pidan estilo plastilina, claymation o stop-motion.
---

# Estilo «plastilina»

Ejemplo: estilo `plastilina` en `proyecto/src/videos/cartoon/Estilos.tsx` (composición `BrainPlastilina`, vídeo `out/cerebro_plastilina_fluido.mp4`).

## Aspecto
- Sin contornos (`ink: "none"`); el volumen sale de filtros: `puff` (alfa desenfocada → feDiffuseLighting → objetos «abultados» con sombra proyectada) en personaje y muebles, y `clay` (ruido fractal 0.045 → iluminación difusa) sobre toda la escena = grano y huellas de dedo.
- Paleta cálida y terrosa: pared arenisca `#d9a865`, suelo terracota `#c98a5a` con huellas de pulgar (elipses `#b07548`), ventana a ciudad de barro bajo cielo ámbar `#f2b45a`, pizarra con barras naranja/turquesa/azul.
- Rótulos: caja crema `#fbf2e0`, texto marrón `#4a2a18`, sombra «de barro» `0 10px 0 #b07548`.
- Cadencia: el usuario prefiere **fluido** (`step: 1`); `step: 2` da el efecto stop-motion «a doses» si se pide.
- Límite honesto: recuerda a plastilina, pero no es una foto de maqueta real; para eso, generar con IA usando el prompt de plastilina de `referencias/prompts_estilos_animacion.md`.

## Cómo hacer un vídeo nuevo en este estilo
Sigue `referencias/flujo_video_estilos.md` (coreografía, registro en Root.tsx, fotos de control, audio con o sin voz de Tony, render mudo + mezcla, envío y commit).
