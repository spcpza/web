# gen/free/chibi.py — only his feet show (Fred, Dec 27: "keep the character chibi so you can only see the feet instead of the quads").
# His drawings stay as they are (cast/, cast-library/: read only). A copy is made for this book: the robe comes down over the legs, along the hem
# given here, and his own feet are tucked in close under it. python3 chibi.py [names] → chibi/<name>.png and chibi/chibi.json (how much shorter he got)
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(R, '..', '..'); OUT = os.path.join(R, 'chibi')
# where the legs are (y from, x from, x to) · the feet: (box, dx, dy[, turn, whose drawing, scale]) · the hem, if the robe must come down: points, and from what height the cloth gives
D = {
 'lifted': (600, 120, 400, [((130,620,245,700), 0, -16), ((275,620,395,700), 0, -16)]),
 'carried': (590, 170, 410, [((180,600,280,700), 0, -40), ((300,600,400,700), 0, -40)]),
 'dizzy': (560, 100, 340, [((110,570,205,677), 0, -54), ((235,570,335,677), 0, -54)]),
 'reach-up': (555, 100, 340, [((110,565,205,672), 0, -56), ((235,565,335,672), 0, -56)]),
 'welcome': (570, 110, 320, [((120,585,205,657), 0, -22), ((225,585,310,657), 0, -22)]),
 'glad': (565, 40, 240, [((45,585,130,657), 0, -26), ((150,585,235,657), 0, -26)]),
 'front': (615, 70, 280, [((75,630,160,700), 0, -18), ((182,630,275,700), 0, -18)]),
 'teary': (615, 60, 280, [((65,630,151,699), 0, -22), ((182,630,275,699), 0, -22)]),
 'afraid': (555, 45, 235, [((48,570,126,641), 0, -20), ((150,570,232,641), 0, -20)]),
 'offer': (570, 130, 330, [((135,580,232,656), 4, -28), ((238,580,322,656), -2, -28)]),
 'light-give': (380, 28, 172, [((30,394,86,444), 0, -18), ((104,394,168,444), 0, -18)]),
 'light-take': (395, 88, 240, [((90,403,162,454), 4, -19), ((178,403,238,454), 0, -19)]),
 'look-up': (365, 85, 280, [((85,376,168,433), 6, -22), ((200,360,275,433), -10, -20)]),
 'greet-wave': (370, 95, 250, [((98,380,168,437), 2, -20), ((190,380,248,437), 0, -20)]),
 'kneel-joy': (555, 100, 420, [((120,585,205,657), 40, -45, 0, 'welcome', 1.), ((225,585,310,657), 50, -45, 0, 'welcome', 1.)]),
 'skip_back': (895, 118, 412, [((120,930,250,1077), 0, -96), ((283,930,412,1077), 0, -96)]),
 'walk': (560, 0, 323, [((10,585,135,677), 44, -42), ((212,585,312,677), -34, -44)]),
 'lead-hand': (355, 70, 300, [((80,372,162,439), 18, -20), ((222,365,290,439), -20, -22)]),
 'taken-hand': (350, 0, 230, [((0,368,58,446), 24, -14), ((134,385,215,446), -20, -20)], [(6,358),(40,384),(95,396),(150,392),(186,368)], 300),
 'run-open': (318, 40, 262, [((45,320,104,395), 34, 2), ((186,362,262,427), -10, -20)], [(64,330),(105,362),(160,376),(212,372),(246,342)], 270),
 'running': (418, 0, 330, [((0,430,66,515), 66, 14), ((226,540,322,618), -44, -58)], [(58,430),(98,492),(150,516),(208,514),(256,470)], 350),
 'joy': (440, 60, 335, [((80,520,146,590), 58, -20), ((186,565,250,634), 32, -58)], [(98,470),(140,516),(212,532),(286,524),(332,490)], 380),
 'kneel-cry': (470, 0, 322, [((284,498,322,597), -20, 4)], [(14,528),(50,574),(128,592),(214,588),(270,562),(290,520)], 462),
}
PAPER = {'running': (.76,.40,.90,.54), 'taken-hand': (.565,.27,.68,.36)}
def src(n): return next(q for q in (os.path.join(R, 'kids', n+'.png'), os.path.join(R, 'poses', n+'.png'), os.path.join(ROOT, 'cast-library', 'kid-%s.webp' % n), os.path.join(ROOT, 'cast', 'kid-%s.webp' % n)) if os.path.exists(q))
def cloth(n, a):                                                  # is this the robe (and not skin)?
    r, g, b = [a[..., i].astype(float) for i in range(3)]
    return {'taken-hand': b > r+18, 'light-take': g-b > 62, 'look-up': g-b > 62, 'greet-wave': g > r+4}.get(n, b > r+34)
def grow(m, r): return np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2*r+1))) > 0
def biggest(m):                                                   # the robe itself, not a stray crumb of its colour: grow from its middle
    s = np.zeros_like(m); y, x = np.where(m); i = np.argmin((x-np.median(x))**2+(y-np.median(y))**2); s[y[i], x[i]] = 1
    while 1:
        t = np.asarray(Image.fromarray((s*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0; t &= m
        if t.sum() == s.sum(): return t
        s = t
def over(d, s): a = s[..., 3:]; o = a+d[..., 3:]*(1-a); return np.dstack([(s[..., :3]*a+d[..., :3]*d[..., 3:]*(1-a))/np.maximum(o, 1e-4), o])
def make(n):
    y0, x0, x1, feet, *hem = D[n]; im = Image.open(src(n)).convert('RGBA'); u = im.height/700; a = np.asarray(im).copy(); H, W = a.shape[:2]; f = a.astype(np.float32)/255
    if n in PAPER: x_0, y_0, x_1, y_1 = [int(q) for q in np.array(PAPER[n])*[W, H, W, H]]; q = a[y_0:y_1, x_0:x_1]; g = grow(q[..., :3].min(2) > 165, 1); q[g] = 0; f = a.astype(np.float32)/255   # a crumb of the paper it was drawn on
    C = biggest(cloth(n, a) & (a[..., 3] > 60)); box = np.zeros((H, W), bool); box[y0:, x0:x1] = 1; ink = max(2, round(4.2*u))
    near = grow(C, ink) & (a[..., 3] > 60); leg = box & ~near; robe = f.copy(); robe[leg] = 0
    edge = box & near & ~C; deep = np.array([.05, .13, .30]) if n not in ('taken-hand', 'light-take', 'look-up', 'greet-wave') else np.median(f[C][:, :3], 0)*np.array([.30, .24, .30]); robe[edge, :3] = robe[edge, :3]*.25+deep*.75
    F = 60; robe = np.vstack([robe, np.zeros((F, W, 4), np.float32)])
    if hem:                                                       # the cloth goes on where it used to stop, in the colours it has there, as far as the new hem
        p, y1 = hem; px, py = zip(*p); xs = np.arange(int(px[0]), int(px[-1])+1); r = 12; t = np.convolve(np.pad(np.interp(xs, px, py), r, 'reflect', reflect_type='odd'), np.ones(2*r+1)/(2*r+1), 'valid')
        lite = C & ((a[..., 2] > 178) if n not in ('taken-hand',) else C); inn = ~grow(~lite, ink+1); bot = np.full(len(xs), np.nan); cc = np.full((len(xs), 3), np.nan)
        for i, x in enumerate(xs):
            q = np.where(inn[y1:, x])[0]
            if len(q):
                gap = np.where(np.diff(q) > 9)[0]; q = q[:gap[0]+1] if len(gap) and gap[0] > 12 else q; bot[i] = y1+q.max(); cc[i] = robe[max(y1, int(bot[i])-14):int(bot[i])+1, x, :3][inn[max(y1, int(bot[i])-14):int(bot[i])+1, x]].mean(0)
        k = ~np.isnan(bot); bot = np.interp(xs, xs[k], bot[k]); cc = np.dstack([np.interp(xs, xs[k], cc[k, e]) for e in range(3)])[0]; m = int(42*u); g = np.exp(-np.arange(-m, m+1)**2/(2*(m/2.2)**2)); g /= g.sum(); cc = np.dstack([np.convolve(np.pad(cc[:, e], m, 'edge'), g, 'valid') for e in range(3)])[0]
        add = np.zeros(robe.shape[:2], bool)
        for i, x in enumerate(xs):
            T = int(round(t[i])); b0 = int(bot[i])
            if T <= b0: robe[T+1:, x] = 0; add[T-3:T+1, x] = 1; continue
            yy = np.arange(b0-10, T+1); w = np.clip((yy-b0+10)/10., 0, 1)[:, None]; v = cc[i]*(1-.10*np.clip((yy-b0)/max(20, T-b0), 0, 1)[:, None]); old = robe[yy, x]; robe[yy, x, :3] = np.where(old[:, 3:] > .5, old[:, :3]*(1-w)+v*w, v); robe[yy, x, 3] = 1; robe[T+1:, x] = 0; add[b0-10:T+1, x] = 1
        ql = lambda q, rr: np.asarray(Image.fromarray((np.clip(q, 0, 1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rr)), np.float32)/255
        al = ql((robe[..., 3] > .5)*1., 1.4*max(u, .7)); al = np.clip((al-.5)*2.2+.5, 0, 1); near2 = grow(add, 3); robe[..., 3] = np.where(near2, np.where(robe[..., 3] > 0, al, al*(al > .5)), robe[..., 3]); robe[..., :3] = np.where((robe[..., :3].sum(2, keepdims=True) == 0) & near2[..., None], deep, robe[..., :3])
        st = ink*1.0; ring = np.clip(1.25-ql(al, st)*0, 0, 1); inside = ql((al > .5)*1., st*.55); L = (np.clip((.93-inside)/.40, 0, 1)*(al > .4)*grow(add, 1))[..., None]; robe[..., :3] = robe[..., :3]*(1-L)+deep*L
        seam = np.zeros(robe.shape[:2], bool)                      # the stitching above the hem, as on all his robes
        for i, x in enumerate(xs[6:-6]): yy = int(t[i+6]-13*u); seam[yy:yy+max(1, int(round(1.3*u))), x] = 1
        q = (ql(seam*1., .7)*.55*(robe[..., 3] > .5))[..., None]; robe[..., :3] = robe[..., :3]*(1-q)+robe[..., :3]*np.array([.45, .62, .78])*q
    o = np.zeros_like(robe)
    for ft in feet:
        (bx0, by0, bx1, by1), dx, dy, *m = ft; m = m or [0, n, 1.]; q = np.asarray(Image.open(src(m[1])).convert('RGBA')).astype(np.float32)/255; w = cloth(m[1], (q*255)); c2 = np.zeros(q.shape[:2], bool); c2[by0:by1, bx0:bx1] = 1; q = q.copy(); q[~c2 | grow(w & (q[..., 3] > .3), 2)] = 0
        big = np.zeros_like(robe); h, ww = min(q.shape[0], big.shape[0]), min(q.shape[1], W); big[:h, :ww] = q[:h, :ww]; g = big*np.array([1, 1, 1, 1]); g[..., :3] *= g[..., 3:]
        g = np.dstack([np.asarray(Image.fromarray(g[..., e]).transform((W, H+F), Image.AFFINE, (1, 0, -dx, 0, 1, -dy), Image.BICUBIC)) for e in range(4)]); g = np.clip(g, 0, 1); g[..., :3] /= np.maximum(g[..., 3:], 1e-4); o = over(o, np.clip(g, 0, 1))
    al = robe[..., 3]; sh = np.asarray(Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7*u)), np.float32)/255; sh = np.roll(sh, int(9*u), 0); o[..., :3] *= 1-.45*sh[..., None]   # the robe's own shadow on them
    o = over(o, robe); ys = np.where(o[..., 3].max(1) > .15)[0]; b = ys.max()+1; os.makedirs(OUT, exist_ok=True); Image.fromarray((np.clip(o[:b], 0, 1)*255+.5).astype(np.uint8), 'RGBA').save(os.path.join(OUT, n+'.png')); return n, [H, int(b)]
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    names = sys.argv[1:] or list(D); J = os.path.join(OUT, 'chibi.json'); d = json.load(open(J)) if os.path.exists(J) else {}; d.update(ProcessPoolExecutor(6).map(make, names)); json.dump(d, open(J, 'w')); print(d)
