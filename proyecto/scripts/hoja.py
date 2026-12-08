"""Une fotos sueltas en una hoja: python hoja.py salida.jpg cols foto1 foto2 ..."""
import sys
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f) for f in files]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
o = Image.new('RGB', (w * cols, h * rows), 'black')
d = ImageDraw.Draw(o)
for i, (im, f) in enumerate(zip(ims, files)):
    x, y = (i % cols) * w, (i // cols) * h
    o.paste(im, (x, y)); d.text((x + 8, y + 8), f.split('_')[-1].split('.')[0], fill='yellow')
o.save(out, quality=85)
