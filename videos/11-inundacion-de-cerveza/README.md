# 11 · La inundación de cerveza de Londres (1814)

Short de historia en 2D (plantilla c2d), estructura de 8 piezas con el final («…y cuéntale que») empalmando con el gancho («En 1814…»).

- Voz: `audio/voz.mp3` (ElevenLabs) → `herramientas/acortar_pausas.py` → `audio/voz.wav` (54.8 s, voz «Tony»)
- Alineado: `herramientas/alinear.py` con `texto_alineado.txt` → `palabras.json` (copiado a `proyecto/src/videos/cerveza/`)
- Animación: `proyecto/src/videos/cerveza/Cerveza.tsx` (composición `Cerveza`)
- Mezcla: `python videos/11-inundacion-de-cerveza/herramientas/mezcla.py` → `audio/mezcla.wav`
- Render: render mudo + mux → `proyecto/out/inundacion_cerveza.mp4`
- Textos de publicación: `PUBLICAR.md`
