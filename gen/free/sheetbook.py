# gen/free/sheetbook.py <dir> <out.png> <portrait|land> [pages…] — contact sheet with the story card drawn where it will sit
import sys,os
from PIL import Image,ImageDraw
d,out,sh=sys.argv[1:4];ps=sys.argv[4:] or [f'{i:02d}' for i in range(1,34)]
ps=[p for p in ps if os.path.exists(f'{d}/{p}-{sh}.png')];P=sh=='portrait';w,h=(300,650) if P else (560,350);c=min(len(ps),6 if P else 3);o=Image.new('RGB',(c*w,-(-len(ps)//c)*h))
for i,p in enumerate(ps):
    im=Image.open(f'{d}/{p}-{sh}.png').convert('RGB');A=w/h;W,H=im.size;z=.95
    cw,ch=(W*z,W*z/A) if W/H<A else (H*z*A,H*z);im=im.crop((int((W-cw)/2),int((H-ch)/2),int((W+cw)/2),int((H+ch)/2))).resize((w,h),1);g=ImageDraw.Draw(im,'RGBA')
    if p!='01':g.rectangle((w*.04,h*.72,w*.96,h*.95) if P else (w*.034,h*.62,w*.414,h*.95),fill=(236,222,190,120),outline=(150,110,60,255))
    g.text((5,3),p,fill='white',font_size=20,stroke_width=2,stroke_fill='black');o.paste(im,(i%c*w,i//c*h))
o.save(out);print(out,o.size,len(ps))
