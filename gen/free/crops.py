import sys
from PIL import Image
S,scene=sys.argv[1:3]
im=Image.open(f'{S}/{scene}-portrait.png').convert('RGB'); im.resize((660,1320),3).save(S+'/p.jpg',quality=92)
Image.open(f'{S}/{scene}-land.png').convert('RGB').resize((1440,900),3).save(S+'/l.jpg',quality=92)
for i,b in enumerate(sys.argv[3:]):
    x,y,w,h,k=map(float,b.split(',')); im.crop((int(x),int(y),int(x+w),int(y+h))).resize((int(w*k),int(h*k)),3).save(f'{S}/c{i}.jpg',quality=92)
