---
name: glow
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo «glow» — ilustración vectorial semirrealista con degradados suaves, brillos y halos, fondos oscuros con bokeh y viñeta, cortes «por dentro» (piel, pelo, cuerpo), píldoras oscuras con cifras y subtítulos arriba tipo karaoke (palabra actual blanca en negrita, las dichas en gris, alguna palabra «seleccionada» en caja azul). Úsala cuando pidan este estilo, el de micro.dudas, o explicaciones de cuerpo humano, animales o ciencia cotidiana con este aspecto.
---

# Estilo «glow»

Ficha completa del estilo: `referencias/estilos/glow/ESTILO.md` (sacada de reels de la cuenta de referencia micro.dudas; se copia la técnica, no sus dibujos, personajes ni guiones).
Vídeo modelo: `videos/86-por-que-se-pone-la-piel-de-gallina` → composición `Gallina` (`proyecto/src/videos/glow/Gallina.tsx`).

## Kit: `proyecto/src/videos/glow/`
- `kit.tsx`
  - `Karaoke`: subtítulos arriba, frases de ≤6 palabras / 34 letras con la maqueta fija. La palabra actual va en blanco 700 y las dichas en gris `#8d939b` 500. `sel=[["palabra", n]]` añade la caja azul de selección.
  - `Backdrop`: degradado radial con bokeh que flota. Paletas en `PAL` (flesh, plum, amber, night, teal).
  - `Vignette`, `TopShade`.
  - `Glow`: halo de luz con mezcla en modo «screen».
  - `Sparks`: chispas que suben.
  - `Pill`: cifra grande con unidad pequeña sobre fondo oscuro translúcido.
  - `Term`: etiqueta unida al objeto con una línea de puntos.
  - `Scenes`: escenas por cue con un fundido de 7 cuadros.
  - `CamG` y `camLerp`: cámara con zoom lento.
  - `cueOf`: cuadro en que se dice una palabra. Para desambiguar se le pasan varias palabras o la aparición n-ésima.
- `piel.tsx`
  - `SkinSurface`: piel vista a ras, con pelitos y piel de gallina `g`. Con `fur` tiene pelo largo y denso; con `glowBumps`, granitos con anillo de luz.
  - `Section`: corte de la piel con epidermis, dermis, grasa, folículo, glándula y músculo erector, que se contrae con `c`. Opciones `nerve`, `stem`, `newHair`, `cold` y `hot`.
  - `Snow`, `Cat` (erizado con `puff`), `Mouse`, `Notes` y `FollowBtn`.
- Tipografía Figtree (`public/fonts/figtree-latin-*.woff2`, OFL).

## Reglas
- Cada forma lleva un degradado, un brillo y luz de borde, sin contornos negros. Los fondos son oscuros con bokeh y siempre hay algo que se mueve (bokeh, chispas o pelo).
- Cambia de plano cada 2–3 s, con zoom lento hacia dentro. Las cosas importantes se encienden con `Glow`.
- Rótulos de una o dos palabras con `Pill` o `Term`. Sin emojis, porque en Chromium salen como cuadros vacíos.
- Los subtítulos van arriba (top 330). El contenido de la escena va de y 500 a 1900.
- Guion con las 8 piezas, como los «porqués»: gancho «¿Por qué…?», respuesta, explicación, «Pero hay algo más curioso.», dato, pregunta, remate, «Sígueme si quieres más porqués.» y «Y compártelo con quien… y dile que».

## Serie «historias de negocio» (¿Cuánto gana…?)
- Modelo: vídeo 90, `Autolavado.tsx`: kit glow + subtítulos grandes de 1–3 palabras (`BigSubs`) + escenario propio de noche con neón.
- **Siempre se cierra con opción A / opción B** (`ABChoice` de `ab.tsx`), con 2,5 s extra al final (`HOLD` en `glow.py`), para que la gente comente.

## Pasos
1. Guion en `plantillas/porque/specs.py` con `add(n, …, {})`.
2. Voz: `HF_HUB_DISABLE_XET=1 /home/user/venvs/omni/bin/python plantillas/porque/voz_propia.py /home/user/voz_ref/ref.wav N`.
3. Alineado: `VOZ=propia python3 plantillas/porque/solo_voz.py N`. Después se copia `palabras.json` a `proyecto/src/videos/glow/<nombre>.json`.
4. Escenas: se copia `Gallina.tsx` como plantilla y se registra en `Root.tsx`. Para revisar: `COMP=X node scripts/fotos.mjs prefijo cuadros 0.25`.
5. Mezcla: `python3 plantillas/audio/glow.py N`, con `cues_N` y `NAMES`. Sale en `proyecto/public/glow/<nombre>.wav`.
6. Render: `COMP=X MUTE=1 node scripts/render.mjs out/…_mudo.mp4 '' 2`, después `scripts/mosaico.py` y `reparar.mjs`, y se une con `mezcla.wav`.
7. Revisión, `PUBLICAR.md`, envío y commit.
