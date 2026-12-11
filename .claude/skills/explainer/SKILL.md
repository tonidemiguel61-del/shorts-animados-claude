---
name: explainer
description: Hace vídeos verticales (Shorts/Reels 9:16) en estilo «explainer» plano — ilustración vectorial sin contornos, personaje protagonista de bloques (cabeza grande, ojos de punto, mejillas), escenarios completos, tarjetas/etiquetas/bocadillos con tipografía redondeada Nunito y subtítulos ARRIBA con la palabra clave en recuadro amarillo — para la serie «¿Por qué pasa…?». Úsala cuando pidan este estilo, la serie «por qué», el estilo de los precios 9,99 o vídeos tipo explicación de psicología/consumo.
---

# Estilo «explainer» (serie «¿Por qué pasa…?») — APROBADO POR EL USUARIO

Vídeo modelo: `videos/32-por-que-los-precios-acaban-en-99` → composición `PreciosExplainer`
(`proyecto/src/videos/tanda6/Precios.tsx`, render `proyecto/out/por_que_precios_99.mp4`).
Imágenes de referencia: `referencias/estilos/explainer/` (`hoja.jpg` = hoja de contactos, `01…10.jpg` = fotogramas).
Inspirado en el formato de cuentas tipo «¿por qué…?» de psicología cotidiana; NO copiar marca, logo ni personajes de nadie.

## Kit reutilizable: `proyecto/src/videos/tanda6/explainer.tsx`
- `ExplainerShort` (escenas por cues + zoom lento + degradado oscuro arriba + marca de serie «🧠 ¿POR QUÉ PASA?» + subtítulos arriba + audio).
- `TopSubs`: frases de ≤4 palabras/22 letras arriba (top 210), las palabras aparecen una a una, blanco con sombra, palabra clave en caja amarilla `#ffd23f` con texto oscuro.
- `Hero`: protagonista sin contorno (jersey azul `#2f6fe0`, pantalón navy, pelo casquete). `long` + `shirt={C.pink}` = amiga. Brazos en grados, `mouth` smile/o/flat/sad/grin, `brows` up/down, `holdR/holdL`, `look`, `tilt`.
- `Card` (tarjeta blanca redondeada con sombra, contenido HTML), `Bubble` (diálogo o `think`), `Tag` (etiqueta de precio con cordel, `strike`), `Sparkle`, `Heartish`, `Shadow`.
- Paleta `C`: amarillo `#ffd23f`, rojo `#ef3e4a`, verde `#2fc58a`, rosa `#f0388f`, naranja `#ff9636`, azul `#2f6fe0`, texto `#1e1e2a`.
- Fuente Nunito 800/900 (`public/fonts/nunito-latin-*.woff2`, licencia OFL).
- En `Precios.tsx` hay escenarios y objetos listos para copiar: `Store` (pasillo de súper en perspectiva), `Shop` (tienda de ropa), `Dark` (fondo oscuro con foco, para los bucles), `Cart`, `Brain`, `Trap`, `Dress`, `Bag`, `Megaphone`, `Follow` (botón «+ Seguir» que se pulsa → «Siguiendo ✓»; `Dark`, `Follow` y `Brain` se exportan). En `Puerta.tsx` (vídeo 33): `House` (salón | puerta | cocina), `Sofa`, `Lamp`, `Fridge` (se abre), `Counter`, `Glass`, `Poof`, carriles de comparación.

## Reglas del estilo
- Nada de contornos ni texturas; sombras solo como óvalo bajo los pies o sombra suave de tarjetas.
- Cada escena = un escenario completo y reconocible + 1 elemento de texto dentro (tarjeta, etiqueta, cartel o bocadillo). Cambio de plano cada 2–4 s.
- Los bucles («Pero hay algo más raro», «¿Más caro… y se vendió más?») van en fondo oscuro con foco y ?/! de colores.
- Zona de subtítulos: los 420 px de arriba; el contenido de escena, de 500 a 1800.
- Cues: `cueOf` normaliza tildes y puntuación → cuidado con palabras repetidas («en», «así», «sí»/«si», «más»): usa `c("palabra", n)` o varias palabras `c("En un estudio,")`.

## Estructura del guion (≈30–36 s, Kokoro em_alex pace 1.2)
1. Gancho: pregunta cotidiana «¿Por qué…?» (también es la portada, con la palabra clave en amarillo).
2. Respuesta corta («Porque tu cerebro…»). 3. Explicación visual. 4. Bucle («Pero hay algo más raro»).
5. Dato/estudio real (citar fuente en PUBLICAR.md). 6. Bucle-pregunta. 7. Remate/consejo.
8. **Gancho de seguir** (siempre): «Sígueme si quieres más porqués.» + escena `Follow` con el botón pulsado.
9. «Y compártelo con quien… y dile que» → enlaza con la pregunta inicial.
Temas pendientes: `ideas/tanda6_por_que_pasa.md`.

## Pasos
Voz/tiempos según `referencias/flujo_kokoro_whisper.md` (o la voz de Tony si la graba). Copia `Precios.tsx` como plantilla en `tanda6/`,
`palabras.json` → `tanda6/<id>.json`, registra en `Root.tsx`, fotos de control (`scripts/fotos.mjs` + `hoja.py`),
mezcla (`videos/32-…/herramientas/mezcla.py` como plantilla: caja registradora, pops, whoosh por escena, música con cortes en los bucles) → `public/tanda6/<id>.wav`,
render mudo + unir audio, comprobar −14 LUFS, enviar, `PUBLICAR.md`, commit.

## Recursos extra (`tanda6/extras.tsx`, helpers en `plantillas/porque/specs.py`)
- `Sp` **adónde va el dinero**: barra repartida en tramos (`I(label, v, color, k, e)`), también sirve para proporciones (1/5 vs 1/50).
- `Sec` **corte por dentro**: capas apiladas con etiqueta y emoji, una por palabra clave.
- `Bd` **anatomía plana** (`head` / `hand` / `leg` / `gut`): partes que se iluminan (`brain, eye, nose, ear, optic, trigem, air, bone, tear, gas, mouth` · `nerve, vessels, wrinkle` · `press, tingle` · `stomach, contract, sound`).
- `Hd` **videojuego pixel**: cronómetro que baja + barra de vida + rótulos.
Se ponen con `over(n, parte, S(...))` al final de specs.py.
