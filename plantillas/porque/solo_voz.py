"""Solo voz + tiempos por palabra (sin escenas 2D): para las historias 3D.  VOZ=propia python3 solo_voz.py 76 77 …"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from specs import V
import lote
for v in V:
    if v["n"] in [int(x) for x in sys.argv[1:]]:
        print("==", v["n"], flush=True); lote.voice(v)
