# gen/free/towebp.py <painted dir> <out dir> — full pictures → webp, maps → half size webp
import sys,os,glob
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
T,O=sys.argv[1],sys.argv[2]
def one(f):
    n=os.path.basename(f)[:-4]
    if n.endswith('-aux'):
        a=Image.open(f).convert('RGB');a.resize((a.width//2,a.height//2),Image.NEAREST).save(f'{O}/{n[:-4]}-map.webp','WEBP',quality=80,method=4);return 0
    Image.open(f).convert('RGB').save(f'{O}/{n}.webp','WEBP',quality=82,method=4);return os.path.getsize(f'{O}/{n}.webp')
if __name__=='__main__':
    fs=glob.glob(T+'/*.png')
    with ProcessPoolExecutor(6) as e:s=[v for v in e.map(one,fs) if v]
    print(len(s),'pictures, average',sum(s)//max(1,len(s))//1024,'KB')
