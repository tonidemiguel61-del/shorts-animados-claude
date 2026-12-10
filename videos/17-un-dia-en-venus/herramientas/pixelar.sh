#!/bin/sh
# Pixela el render mudo de Venus (sin subtítulos) y quema los subtítulos a la misma resolución baja,
# para que también parezcan de videojuego. Uso (desde la raíz): sh videos/17-un-dia-en-venus/herramientas/pixelar.sh
set -e
V=videos/17-un-dia-en-venus
python3 plantillas/audio/subs_ass.py $V/palabras.json $V/subs_pixel.ass 216 384 280 19 "año.,243,225,revés.,oeste,460,plomo.,Tierra."
cd proyecto
ffmpeg -y -loglevel error -i out/venus_mudo.mp4 -i public/tanda4/venus.wav \
  -vf "scale=216:384:flags=area,ass=../$V/subs_pixel.ass:fontsdir=public/fonts,scale=1080:1920:flags=neighbor" \
  -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart out/un_dia_en_venus.mp4
echo "listo: proyecto/out/un_dia_en_venus.mp4"
