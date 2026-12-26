# gen/free/crop.py <out> <height> page:x0,y0,x1,y1 …  (from the full-size pages in <scratch>/f)
import sys
from PIL import Image
S='/private/tmp/claude-501/s/763192282083/scratchpad/';h=int(sys.argv[2]);A=[]
for q in sys.argv[3:]:
    n,b=q.split(':');a=Image.open(S+f'f/{n}.png').convert('RGB');b=[float(v) for v in b.split(',')];a=a.crop((int(b[0]*a.width),int(b[1]*a.height),int(b[2]*a.width),int(b[3]*a.height)));A.append(a.resize((int(a.width*h/a.height),h)))
o=Image.new('RGB',(sum(a.width for a in A),h));x=0
for a in A:o.paste(a,(x,0));x+=a.width
o.save(S+sys.argv[1]);print(o.size)
