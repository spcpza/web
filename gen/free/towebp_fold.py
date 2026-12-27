# gen/free/towebp_fold.py [dir] [gain] — how close each round piece comes to folding over itself at full tilt (must stay under 1)
import json,glob,sys,os
import numpy as np
from PIL import Image
STEP={'portrait':(.060,.020),'land':(.034,.012)}
def fold(j,gain):
    J=json.load(open(j)); a=np.asarray(Image.open(j[:-5]+'-rl.webp').convert('RGB')).astype(float)[...,2]; r=0; s=STEP['portrait' if 'portrait' in j else 'land']; g=36 # the net is about 36 px fine
    z=(a-85)/255*.75*gain
    for t in J['things']:
        q=z[t['v']//8:(t['v']+t['h'])//8:4,t['u']//8:(t['u']+t['w'])//8:4]*t['d']
        if min(q.shape)<2: continue
        r=max(r,np.abs(np.diff(q,axis=1)).max()*s[0]*J['w']/32,np.abs(np.diff(q,axis=0)).max()*s[1]*J['h']/32)
    return r
if __name__=='__main__':
    d=sys.argv[1] if len(sys.argv)>1 else '../../attic/free-book'; g=float(sys.argv[2]) if len(sys.argv)>2 else 1
    L=sorted(((round(fold(j,g),2),os.path.basename(j)) for j in glob.glob(d+'/*.json')),reverse=True); print('gain',g,L[:5])
