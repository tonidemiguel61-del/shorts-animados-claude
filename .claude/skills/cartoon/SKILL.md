---
name: cartoon
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo cartoon de TV occidental — contornos negros gruesos, formas redondeadas, colores planos muy saturados — con la plantilla Remotion del repo. Úsala cuando pidan estilo cartoon / dibujos animados.
---

# Estilo «cartoon»

Ejemplo: `proyecto/src/videos/cartoon/CartoonPrueba.tsx` (composición `CartoonPrueba`, vídeo `out/prueba_cartoon.mp4`); el decorado está en `fondo.json` (SVG de `videos/pruebas/estilo-cartoon/escena.html`).

## Aspecto
- Contorno negro `#141018` uniforme y grueso (9–10 px; extremidades con trazo de 100 px bajo relleno de 82 px).
- Colores planos saturados, sin degradados: pared violeta `#8b4fd6`, suelo mandarina `#ff8c1a`, pizarra lima `#a8e83a` con barras cian `#29c6e6`, silla roja `#f0303a`, cactus `#43c84a`.
- Ventana: mesetas moradas y cactus bajo cielo de rayos magenta `#ff2f9a` y naranja con sol amarillo `#ffe23a`.
- Sombras: óvalos planos más oscuros que el suelo.
- Rótulos: caja amarilla `#ffe23a`, borde 8 px de tinta, sombra dura `10px 12px 0`, giro −2°; palabra clave en rojo. Cierre «¿Lo sabías?» en cian `#3fe0ff`.
- Animación: andar con piernas articuladas, saltito y papeles volando en la sorpresa; ojos que parpadean.

## Cómo hacer un vídeo nuevo en este estilo
Sigue `referencias/flujo_video_estilos.md` (coreografía, registro en Root.tsx, fotos de control, audio con o sin voz de Tony, render mudo + mezcla, envío y commit).
