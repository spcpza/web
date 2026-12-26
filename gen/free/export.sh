#!/bin/bash
# gen/free/export.sh <scene…> — paint both shapes with their maps and write free-art/*.webp for /compare
cd "$(dirname "$0")"; T=$(mktemp -d /tmp/freeart-XXXX)
for s in "$@"; do ./look.sh $s $T --maps; done
python3 - "$T" "$@" <<'P'
import sys,os
from PIL import Image
T=sys.argv[1]; O='../../free-art/'
for s in sys.argv[2:]:
    for sh in ('portrait','land'):
        im=Image.open(f'{T}/{s}-{sh}.png').convert('RGB'); im.save(f'{O}{s}-{sh}.webp','WEBP',quality=86,method=6)
        a=Image.open(f'{T}/{s}-{sh}-aux.png').convert('RGB'); a=a.resize((a.width//2,a.height//2),Image.NEAREST)
        a.save(f'{O}{s}-{sh}-map.webp','WEBP',quality=82,method=6); print(s,sh,im.size,os.path.getsize(f'{O}{s}-{sh}.webp')//1024,'KB +',os.path.getsize(f'{O}{s}-{sh}-map.webp')//1024,'KB')
P
rm -rf "$T"
