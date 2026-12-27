# gen/free/towebp.py <painted dir> <out dir> — the painted pages → webp: NN-shape (the whole picture), -bg (sky + ground), -ob (every standing thing), .json (where each stands)
import sys, os, glob, json, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
T, O = sys.argv[1], sys.argv[2]
B = {'portrait': (.060, .020), 'land': (.034, .012)}          # how far the reader can step to the side / up: reader.js STEP uses the same numbers
def one(f):
    n = os.path.basename(f)[:-4]; im = Image.open(f); g = f'{O}/{n}.webp'
    if n.endswith('-rl'): im.convert('RGB').save(g, 'WEBP', lossless=True, method=6)          # the shapes: exact numbers, not a picture
    elif n.endswith('-bg') or n.endswith('-ob'): im.convert('RGBA').save(g, 'WEBP', quality=84, alpha_quality=90, method=4)
    else: im.convert('RGB').save(g, 'WEBP', quality=82, method=4)
    return n.split('-', 2)[-1] if n.count('-') > 1 else 'whole', os.path.getsize(g)
def bend(f):                                                   # the ground may lean but never fold over itself: must stay under 1 (1 = something seen twice)
    j = json.load(open(f)); g = j['ground']; sh = f.rsplit('-', 1)[1][:-5]; shutil.copy(f, O); m = 0
    if g:
        a = g['net']; c = g['nx'] + 1
        for y in range(g['ny'] + 1):
            for x in range(c):
                if x: m = max(m, abs(a[y*c+x] - a[y*c+x-1])*B[sh][0]/(j['W']/j['w']/g['nx']))
                if y: m = max(m, abs(a[y*c+x] - a[(y-1)*c+x])*B[sh][1]/(g['h']/j['h']/g['ny']))
    return m, os.path.basename(f)
if __name__ == '__main__':
    with ProcessPoolExecutor(6) as e: s = list(e.map(one, glob.glob(T + '/*.png')))
    for k in sorted({q[0] for q in s}): v = [q[1] for q in s if q[0] == k]; print(len(v), k, 'average', sum(v)//len(v)//1024, 'KB')
    m = max(map(bend, glob.glob(T + '/*.json'))); print('ground bends at most %.2f (%s), must stay under 1' % m); sys.exit(m[0] > .95)
