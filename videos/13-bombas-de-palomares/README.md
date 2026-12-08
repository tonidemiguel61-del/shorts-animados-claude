# 13 · Las bombas de Palomares (1966)

Short de historia en 2D (plantilla c2d), estructura de 8 piezas; «…mucha gente no sabe que» empalma con «En 1966…».

**Estado:** animación y mezcla hechas con una voz PROVISIONAL (espeak-ng, solo para tiempos). Falta la voz de Tony.

Al llegar `audio/voz.mp3` (ElevenLabs, Tony):
1. `ffmpeg -i audio/voz.mp3 -ac 1 -ar 44100 audio/voz_orig.wav`
2. `python herramientas/acortar_pausas.py audio/voz_orig.wav audio/voz.wav`
3. `python herramientas/alinear.py audio/voz.wav texto_alineado.txt palabras.json` y copiar a `proyecto/src/videos/palomares/`
4. `python videos/13-bombas-de-palomares/herramientas/mezcla.py` (desde la raíz)
5. Render mudo `COMP=Palomares` + mux → `proyecto/out/bombas_palomares.mp4`
