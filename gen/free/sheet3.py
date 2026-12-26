# sheet3.py <dir>: the three portraits side by side, then a close look at the faces
import sys
from PIL import Image
S=sys.argv[1]+'/'
c=Image.new('RGB',(2100,1400))
for i,s in enumerate(('ran','came','paid')): c.paste(Image.open(S+s+'-portrait.png').convert('RGB').resize((700,1400),Image.LANCZOS),(i*700,0))
c.save(S+'p.jpg',quality=92)
B={'ran':(200,1080,1120,2140),'came':(250,1440,1170,2500),'paid':(230,860,1150,1920)}
c=Image.new('RGB',(2100,807))
for i,(s,b) in enumerate(B.items()): c.paste(Image.open(S+s+'-portrait.png').convert('RGB').crop(b).resize((700,807),Image.LANCZOS),(i*700,0))
c.save(S+'z.jpg',quality=93)
