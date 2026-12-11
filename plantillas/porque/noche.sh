#!/bin/bash
# Noche: voz propia de los 30 porqués → prep (subtítulos, escenas, mezcla) → render → hojas. Reanudable.
cd /home/user/shorts-animados-claude
L=/tmp/claude-0/s/691103686379/scratchpad/voz_propia.log
HF_HUB_DISABLE_XET=1 /home/user/venvs/omni/bin/python plantillas/porque/voz_propia.py /home/user/voz_ref/ref.wav >> $L 2>&1
echo "== VOCES FIN" >> $L
VOZ=propia python3 plantillas/porque/lote.py prep >> $L 2>&1 && echo "== PREP FIN" >> $L
python3 plantillas/porque/lote.py render >> $L 2>&1 && echo "== RENDER FIN" >> $L
python3 plantillas/porque/lote.py fotos >> $L 2>&1
echo FIN >> $L
