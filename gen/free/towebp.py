# gen/free/towebp.py <painted dir> <out dir> — the painted pages → webp: NN-shape (the first moment of the scene) and -end (the last), -sky, -bg (ground + hills), -ob (every standing thing),
# .bin (the live strokes) and .json (where each stands). The two stills come out of film.mjs, so they are exactly what the scene itself draws.
import sys, os, glob, json, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
T, O, STILLS = sys.argv[1], sys.argv[2], len(sys.argv) > 3
B = {'portrait': (.095, .028), 'land': (.055, .015)}          # how far the reader can step to the side / up: reader.js STEP uses the same numbers
def one(f):
    n = os.path.basename(f)[:-4]; im = Image.open(f); g = f'{O}/{n}.webp'
    if n.endswith('-sky'): im.convert('RGB').save(g, 'WEBP', quality=80, method=4)
    elif n.endswith('-bg') or n.endswith('-ob'): im.convert('RGBA').save(g, 'WEBP', quality=84, alpha_quality=90, method=4)
    else: im.convert('RGB').save(g, 'WEBP', quality=82, method=4)
    return n.split('-', 2)[-1] if n.count('-') > 1 else 'whole', os.path.getsize(g)
def hold(j, glow=0):                                           # stage.js hold(): 1 = part of the solid scene, 0 = the sky
    g = j['ground']; room = bool(g) and g['y'] / j['h'] < .2; s = sorted(g['net']) if g else [1]; at = lambda f: s[int(f * (len(s) - 1))]
    near = min([1] + [o['d'] for o in j['things'] if o.get('fig') and not o['fig'].get('ex') and o['d'] >= .48])
    if g and (at(.05) < .2 if room else at(.25) > .9 and g['y'] / j['h'] > .65): return lambda d: 1
    a = at(.1) if room else s[0]; far = .55 if room else .85 if glow else .7; b = near if room else min(.6, near)
    def F(d): x = max(0, min(1, (d - a) / max(.12, b - a))); return far + (1 - far) * x * x * (3 - 2 * x)
    return F
def bend(f):                                                   # the ground may lean but never fold over itself: must stay under 1 (1 = something seen twice)
    j = json.load(open(f)); g = j['ground']; sh = f.rsplit('-', 1)[1][:-5]; shutil.copy(f, O); shutil.copy(f[:-5] + '.bin', O); m = 0
    if g:
        a = list(map(hold(j), g['net'])); c = g['nx'] + 1
        for y in range(g['ny'] + 1):
            for x in range(c):
                if x: m = max(m, abs(a[y*c+x] - a[y*c+x-1])*B[sh][0]/(j['W']/j['w']/g['nx']))
                if y: m = max(m, abs(a[y*c+x] - a[(y-1)*c+x])*B[sh][1]/(g['h']/j['h']/g['ny']))
    return m, os.path.basename(f)
if __name__ == '__main__':
    with ProcessPoolExecutor(6) as e: s = list(e.map(one, [f for f in glob.glob(T + '/*.png') if STILLS or os.path.basename(f).count('-') > 1]))
    for k in sorted({q[0] for q in s}): v = [q[1] for q in s if q[0] == k]; print(len(v), k, 'average', sum(v)//len(v)//1024, 'KB')
    if STILLS: sys.exit()
    m = max(map(bend, glob.glob(T + '/*.json'))); print('ground bends at most %.2f (%s), must stay under 1' % m); sys.exit(m[0] > .95)
