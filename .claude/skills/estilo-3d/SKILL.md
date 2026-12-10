---
name: estilo-3d
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo 3D de animación (estudio de noche con luna llena, guirnalda de luces y suelo pulido con reflejo) con la plantilla Remotion del repo. Úsala cuando pidan estilo 3D, tipo Pixar o CGI animado.
---

# Estilo «estilo-3d»

Ejemplo: estilo `3d` en `proyecto/src/videos/cartoon/Estilos.tsx` (composición `Brain3D`, vídeo `out/cerebro_3d.mp4`).
Para objetos 3D de verdad (monedas, balanzas…) hay otra vía: Three.js en Remotion, ver `proyecto/src/videos/acertijo/Acertijo3D.tsx` (bloom, viñeta, PMREM; ojo a los cuadros en mosaico: detectarlos y rehacerlos con `scripts/rehacer.mjs` + `scripts/empalmar.py`).

## Aspecto (versión SVG)
- Sin contornos; volumen con el filtro `puff3d` (alfa desenfocada → luz difusa cálida `#ffe2b0` + especular) en personaje, cerebro, pila y muebles.
- Pared azul medianoche con degradado radial (`#24305e`→`#0c1230`), suelo de madera oscura pulida con focos dorados (degradados radiales `#ffc870`).
- Reflejo del personaje en el suelo: el mismo `Man` volteado (`scale(1 -1)`) al 22 % y con desenfoque.
- Guirnalda de bombillas con halo que respira, luna llena enorme con halo en la ventana, monitor con resplandor azul, viñeta oscura.
- Rótulos: «cristal» oscuro con borde dorado y resplandor; cierre en degradado dorado.
- Límite honesto: da ambiente 3D pero no es nivel Pixar; para eso, IA con el prompt 3D de `referencias/prompts_estilos_animacion.md`.

## Cómo hacer un vídeo nuevo en este estilo
Sigue `referencias/flujo_video_estilos.md` (coreografía, registro en Root.tsx, fotos de control, audio con o sin voz de Tony, render mudo + mezcla, envío y commit).
