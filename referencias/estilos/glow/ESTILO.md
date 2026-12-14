# Estilo «glow» (ilustración con degradados, brillo y cortes por dentro)

Estudiado a partir de 46 reels de la cuenta de referencia **micro.dudas** (zip «parte3», reels del 6 al 9 de diciembre de 2026). Se copia **el estilo** (técnica, ritmo, rótulos), no sus dibujos, personajes, logos ni guiones.

## Cómo se ve
- **Ilustración vectorial semirrealista**, no plana: cada forma lleva un **degradado suave** (luz arriba a la izquierda, sombra abajo), brillos especulares blancos y un **borde de luz** (rim light). No tiene contornos negros.
- **Fondos oscuros con bokeh**: degradado radial granate, morado, marrón o azul noche, con círculos desenfocados flotando despacio y una **viñeta** oscura en los bordes.
- **Cortes por dentro** de cuerpo y objetos: capas de piel, conductos y raíces, con texturas suaves (celdas, puntitos y vetas) y **puntos de luz** (núcleos amarillos con halo) que marcan lo importante.
- **Luz y brillo**: lo que «pasa» se enciende con un halo cálido (amarillo o naranja), con partículas y destellos. Los cambios de estado se hacen apagando o encendiendo la escena (de día a noche, o con un foco).
- **Paletas** por tema:
  - cuerpo: rosas y rojos carne `#e07a7a`, `#b0404a`, `#5a1a24`;
  - grasa y núcleos: dorado `#f5c040`;
  - noche: azul `#1a2a5a`;
  - fondo neutro: morado oscuro `#1e1424`.

## Cámara y ritmo
- Planos fijos con **zoom lento hacia dentro** (de 1,00 a 1,08) o **viajes de cámara** que entran en el corte («nos metemos dentro del pelo»).
- Un plano nuevo cada **2–3 s**. Dentro del plano siempre se mueve algo: brillo que late, partículas o pelo que oscila.
- Transiciones: fundido corto (de 6 a 8 cuadros) o zoom que atraviesa la superficie.
- 60 fps en el original; aquí se hace a 30 fps.

## Subtítulos (la marca del estilo)
- **Arriba**, centrados, en la franja de y ≈ 330–430 px (de 1920). Máximo 2 líneas y unos 30 caracteres por línea.
- **Tipografía**: sans geométrica redondeada. Aquí se usa **Figtree** (licencia OFL, en `public/fonts/figtree-*`).
- Frases de 3 a 6 palabras con la **maqueta fija**: las palabras aparecen en su sitio final una a una.
  - Palabra actual: **blanca y en negrita (700)**.
  - Palabras ya dichas: **gris `#8d939b`, peso normal (500)**.
  - Palabras futuras: no se ven.
- **Palabra clave «seleccionada»**: caja con borde azul `#4a8cff`, relleno azul translúcido y dos «tiradores» redondos en las esquinas (como al seleccionar texto en el móvil). Una cada 2 o 3 frases.
- Sin sombra fuerte: una sombra suave negra muy difusa.

## Rótulos dentro de la escena
- **Píldora**: rectángulo redondeado oscuro translúcido con texto grande en negrita y unidad pequeña. Ejemplos: «2,5 cm», «−2 horas», «Día 3», «20 años antes».
- **Etiqueta de término**: píldora oscura con texto verde lima o amarillo (por ejemplo «amiloide»), unida al objeto.
- **Medidas**: regla dorada con números, líneas discontinuas con «1×» y «3×», relojes con un sector naranja.
- Pocas palabras: una o dos por rótulo.

## Sonido
- Voz cercana y rápida.
- Música de fondo suave y ambiental.
- «Whoosh» en los zooms, «pop» y destellos cuando aparece un rótulo, y una subida en los bucles.

## Kit
- Código: `proyecto/src/videos/glow/`.
- Vídeo de prueba: `videos/86-por-que-se-pone-la-piel-de-gallina`.

## Variante con personas (vídeo 89)
Sacada del lote 4 de zips (14-12-2026): virus contra el cáncer, cinta métrica, pantalla táctil y emulador. Son de la misma familia que glow.
- **Personas** (`proyecto/src/videos/glow/people.tsx`):
  - Vector plano con degradados y sin contorno.
  - Cabeza grande, ojos de punto con brillo, mejillas rosadas y luz de borde.
  - `Person`:
    - expresiones `expr`;
    - poses `pose`: down, crossed, wave, up, hips, talk, ear, write, chin, point;
    - aspectos `Look`: guapo (`handsome`), feo (`ugly`, con narizota, uniceja y diente mellado), bata (`coat`) y gafas (`glasses`).
- **Retrato de investigador:** dentro de un círculo con aro de luz, con píldoras debajo para la universidad, los autores y el año.
- **Cierre de compartir:** un móvil con la hoja de compartir, avatares de contactos y un dedo que marca al amigo y pulsa «Enviar» (`SharePhone` en `Feo.tsx`).
- **Cuidado con los anclajes:** «tú» y «tu» se cuentan como la misma palabra, así que para el «tú» del final hay que usar `c("tú", 2)`.

## Variante «¿Cuánto gana…?» (vídeo 90, autolavado)
- Mismo kit glow, pero con **subtítulos grandes** (Figtree 800, 92 px, contorno oscuro, 1–3 palabras; las palabras clave van de color con halo), al estilo de la referencia de negocios que pasó el usuario.
- Escenario base: nave de lavado de noche (`Bay`) con tiras de luz de neón, pilares y suelo mojado. Coche de perfil (`Car`) con espuma de neón (`Foam`), máquina de fichas (`Machine`) con pantalla/contador y menú encendible, moneda de euro (`Coin`), pistola de agua (`Lance`), aspirador, estantería, tarjeta de bono y lista con checks.
- Código: `proyecto/src/videos/glow/Autolavado.tsx`; mezcla `cues_90` en `plantillas/audio/glow.py` (monedas, chorro, pitidos).
- **Cierre obligatorio de la serie: opción A / opción B** (petición del usuario, para que la gente comente). Componente `ABChoice` en `proyecto/src/videos/glow/ab.tsx`: dos tarjetas grandes (A cian, B rosa) que entran una tras otra con halo que late, y la píldora «Comenta A o B». El vídeo se alarga 2,5 s tras la última palabra para que dé tiempo a leerlas (`TOTAL = fin + 0,9 + 2,5` y `HOLD = {n: 2.5}` en `glow.py`).
- Guion: la última frase plantea un dilema y nombra las dos opciones en voz, p. ej. «¿Tú qué harías? A: … o B: … Te leo en comentarios». Las opciones cortas (≤ 22 letras cada una) y de verdad enfrentadas.
