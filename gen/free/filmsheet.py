# gen/free/filmsheet.py <dir> <moments per page> — the moments of each page side by side, a few pages to a sheet
import sys,glob,os
from PIL import Image,ImageDraw
d,n=sys.argv[1],int(sys.argv[2]); F={}
for f in sorted(glob.glob(d+'/*-*-*.jpg')): F.setdefault(os.path.basename(f).rsplit('-',1)[0],[]).append(f)
for s in ('portrait','land'):
    K=[k for k in F if k.endswith(s)]; per=2 if s=='portrait' else 3
    for i in range(0,len(K),per):
        rows=[[Image.open(f) for f in F[k][:n]] for k in K[i:i+per]]; w,h=rows[0][0].size; S=Image.new('RGB',(n*(w+4),len(rows)*(h+4)))
        for y,r in enumerate(rows):
            for x,m in enumerate(r): S.paste(m,(x*(w+4),y*(h+4)))
            ImageDraw.Draw(S).text((6,y*(h+4)+4),K[i+y],fill=(255,255,255))
        S.save(f'{d}/_{K[i]}.jpg',quality=86); print(f'{d}/_{K[i]}.jpg',S.size)
