# Notas de este repo sobre la skill

- Copia de la skill gratuita «videos-explicativos-claude» de Viegas Estudio, **sin la carpeta `ejemplos/`**
  (su licencia dice que los vídeos de ejemplo son solo de referencia y no se resuben; este repo es público).
- Ejemplo terminado propio en su lugar: `videos/93-por-que-se-empanan-los-cristales/` (guion, fuentes, voz, escena, PUBLICAR).
- **En la nube (Linux):** `preparar.py` dice que falta Chrome/Playwright porque solo busca rutas de Windows/Mac, pero ya están instalados.
  Antes de renderizar, enlaza el Playwright del sistema donde `render.mjs` lo busca:
  `mkdir -p "$HOME/Documentos/Videos explicativos/node_modules" && ln -sfn /opt/node-tools/node_modules/playwright "$HOME/Documentos/Videos explicativos/node_modules/playwright" && ln -sfn /opt/node-tools/node_modules/playwright-core "$HOME/Documentos/Videos explicativos/node_modules/playwright-core"`
  y ejecuta `render.mjs` desde esa carpeta.
- Preferencias del canal para esta skill: voz «Tony - Expressive» (ElevenLabs, eleven_v4), subtítulos estilo karaoke
  (opción 1: frase de hasta 4 palabras, palabra actual en blanco, dichas en gris, clave en caja azul), sin titular arriba,
  cierre con opción A / opción B y «Comenta A o B».
