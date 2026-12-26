# gen/free/depth.py <art dir> [names…] — the tilt's depth, one small smooth picture per painting (NN-shape-depth.webp).
# ⚠ WHY (Dec 26, Fred: "when you tilt, the objects look like it has after images"): the raw map follows the bare outline of each
# thing, but paint and glow spill past it, so the thing moved and its edge stayed. Here every near thing is widened to
# carry its own edge, then the step to what is behind it is spread out so far that no point of the picture can be shown
# twice: the shift is one-to-one. `fold` below is the proof (it must stay under 1; 1 = the first after-image).
import sys, glob, os, json
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
T = {'portrait': (.040, .014), 'land': (.026, .014)}       # the furthest lean, as a share of the picture — reader.js uses the same numbers
def one(f):
    n = os.path.basename(f)[:-9]; sh = n.split('-')[1]; im = Image.open(f); W, H = im.width*2, im.height*2     # -map is half size
    g = im.convert('RGB').split()[1].filter(ImageFilter.MedianFilter(5)); w, h = W//4, H//4; g = g.resize((w, h), Image.BOX)
    r, s = (.013, .040) if sh == 'portrait' else (.009, .036); k = int(w*(r + s*.9))//1*2 + 1       # widen by the paint's spill + most of the spread
    while k > 1: q = min(k, 9); g = g.filter(ImageFilter.MaxFilter(q)); k -= q - 1
    pad = int(w*s*3); a = np.pad(np.asarray(g, np.float32), pad, mode='edge'); sg = w*s; x = np.arange(-pad, pad+1); ker = np.exp(-x*x/(2*sg*sg)); ker /= ker.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda v: np.convolve(v, ker, 'same'), ax, a)
    a = a[pad:-pad, pad:-pad]; Image.fromarray(np.uint8(np.clip(a + .5, 0, 255))).convert('RGB').save(f[:-9] + '-depth.webp', 'WEBP', lossless=True, method=4)
    b = a/255; gy, gx = np.gradient(b); tx, ty = T[sh]; return n, float((np.abs(gx)*w*tx + np.abs(gy)*h*ty).max())
if __name__ == '__main__':
    D, only = sys.argv[1], sys.argv[2:]; fs = [f for f in sorted(glob.glob(D + '/*-map.webp')) if not only or os.path.basename(f)[:2] in only]
    with ProcessPoolExecutor(6) as e: R = list(e.map(one, fs))
    m = max(R, key=lambda q: q[1]); print(len(R), 'depths · steepest', m[0], '%.2f' % m[1], '(must stay under 1)', sum(os.path.getsize(f[:-9] + '-depth.webp') for f in fs)//1024//max(1, len(fs)), 'KB each'); sys.exit(m[1] > .8)
