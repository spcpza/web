# gen/free/poses.py — his characters in NEW poses (Dec 27, Fred: "now that you can draw my characters, can you draw them in different poses as well?").
# The head, the hands and the feet are looked up in HIS drawings (cast/, cast-library/: read only, never written); the cloth, the sleeves and the
# legs are drawn here, to his proportions, for the pose the page needs. What comes out is a study in gen/free/poses/, and cells.js then paints it.
#   python3 poses.py [names…] [--sheet out.png]
# units: a standing child is 700 tall; x right, y down, his feet on y = 0. Every pose is a list of parts, back to front.
import sys, os, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
def gaussian_filter(a, s):                                       # soft edge of a 0…1 picture
    if a.ndim == 1: x = np.arange(-4*int(s+1), 4*int(s+1)+1); k = np.exp(-x*x/(2*s*s)); return np.convolve(a, k/k.sum(), 'same')
    ys, xs = np.where(a > .004); o = np.zeros_like(a)
    if not len(ys): return o
    g = int(4*s+4); y0, y1, x0, x1 = max(0, ys.min()-g), ys.max()+g, max(0, xs.min()-g), xs.max()+g; o[y0:y1, x0:x1] = np.asarray(Image.fromarray((np.clip(a[y0:y1, x0:x1], 0, 1)*255+.5).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s)), np.float32)/255; return o
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(R, '..', '..'); OUT = os.path.join(R, 'poses'); S = 1.5; W = 1500; OX, OY = 750, 1150
def cell(n):
    for p in ('cast/kid-%s.webp', 'cast-library/kid-%s.webp'):
        q = os.path.join(ROOT, p % n)
        if os.path.exists(q): return Image.open(q).convert('RGBA')
    raise SystemExit('no drawing ' + n)
# ── heads: the drawing, where the hood ends, the point that sits on the neck, how much to scale it to the standing child
HEAD = {
 'front': ('front', [(-5,-5),(349,-5),(349,225),(327,250),(306,284),(275,303),(225,320),(172,341),(120,320),(72,303),(40,284),(18,250),(-5,225)], (172,310), 1.),
 'smile': ('welcome', [(70,-5),(357,-5),(357,215),(348,235),(325,262),(300,275),(255,290),(214,303),(172,290),(128,275),(100,260),(80,235),(70,215)], (214,277), 1.10),
 'laugh': ('kneel-joy', [(108,-5),(398,-5),(398,176),(389,196),(372,214),(345,240),(312,263),(257,297),(205,266),(165,238),(138,214),(120,196),(108,176)], (257,272), 1.10),
 'oh': ('surprised', [(-5,-5),(314,-5),(314,235),(292,280),(255,302),(215,306),(185,318),(155,338),(125,318),(98,306),(55,302),(20,280),(-5,235)], (155,310), 1.),
 'glad': ('glad', [(-5,-5),(285,-5),(285,215),(262,243),(225,268),(180,272),(172,262),(110,262),(102,272),(60,268),(22,243),(-5,215)], (142,277), 1.10, ('welcome', (-72, 0), 255)),
 'calm': ('kneel-calm', [(10,-5),(290,-5),(290,150),(283,205),(262,235),(247,262),(215,277),(170,290),(132,304),(98,284),(60,268),(28,245),(10,215)], (140,278), 1.12),
 'worry': ('afraid-crouch', [(-5,-5),(285,-5),(285,190),(272,228),(245,248),(215,262),(180,280),(150,278),(108,277),(60,274),(30,262),(-5,245)], (140,275), 1.10),
 'gentle': ('offer', [(104,-5),(387,-5),(387,110),(372,215),(345,248),(300,266),(255,283),(215,301),(170,276),(128,252),(106,225)], (228,275), 1.10),
 'up': ('look-up-wide', [(98,-5),(286,-5),(286,95),(281,112),(255,142),(225,163),(193,185),(160,163),(130,142),(103,112),(98,95)], (192,168), 1.66),
 'happy': ('run-open', [(80,-5),(285,-5),(292,55),(290,150),(275,168),(245,183),(211,200),(170,186),(135,172),(105,155),(90,130),(80,90)], (205,182), 1.52),
 'run': ('running', [(85,-5),(388,-5),(388,180),(372,215),(332,246),(290,268),(238,290),(195,262),(150,238),(112,222),(88,190)], (235,262), 1.10),
 'dizzy': ('dizzy', [(100,-5),(342,-5),(343,120),(337,160),(326,205),(308,237),(270,262),(222,294),(175,262),(138,238),(116,205),(105,160),(99,120)], (222,268), 1.12),
 'wow': ('trio', [(355,498),(645,498),(645,690),(632,705),(590,728),(533,773),(480,745),(425,727),(372,700),(355,650)], (525,745), 1.10),
 'side': ('walk-joy', [(50,-5),(335,-5),(335,120),(316,150),(316,200),(290,240),(278,272),(235,262),(195,272),(160,285),(130,300),(116,285),(100,258),(60,220),(50,100)], (200,268), 1.10),
 'still': ('walk', [(50,-5),(335,-5),(335,120),(316,150),(316,200),(290,240),(278,272),(235,262),(195,272),(160,285),(130,300),(116,285),(100,258),(60,220),(50,100)], (200,268), 1.10),
 'turned': ('lead-hand', [(100,-5),(300,-5),(300,90),(284,110),(282,150),(252,180),(205,176),(160,174),(146,180),(134,168),(105,130)], (200,172), 1.62),
 'back': ('walk-away', [(30,-5),(312,-5),(312,200),(300,232),(262,262),(215,277),(170,284),(125,277),(82,262),(42,232),(30,200)], (170,262), 1.10),
 'down': ('sowing', [(-5,-5),(380,-5),(380,110),(410,215),(398,262),(398,285),(350,320),(300,360),(240,412),(200,388),(160,374),(140,380),(116,402),(55,372),(-5,260)], (262,372), .86),
 'blond': ('look-up', [(85,-5),(285,-5),(285,100),(275,130),(262,148),(220,165),(180,185),(147,202),(118,185),(106,168),(100,150),(85,130)], (160,180), 1.52),
 'braid': ('taken-hand', [(-5,-5),(200,-5),(205,110),(198,135),(180,152),(160,180),(140,198),(110,185),(72,182),(48,192),(10,185),(-5,110)], (125,182), 1.52),
 'pink': ('light-take', [(55,-5),(268,-5),(268,110),(245,150),(250,200),(238,222),(212,196),(180,202),(143,220),(115,200),(98,190),(98,170),(60,110)], (160,196), 1.44),
 'silver': ('sit-laugh', [(30,-5),(341,-5),(341,150),(315,180),(312,220),(280,255),(262,270),(215,278),(170,285),(128,303),(100,285),(80,262),(60,215),(30,120)], (165,278), 1.10),
 'curl': ('sit-take', [(55,-5),(360,-5),(360,130),(345,180),(330,230),(305,265),(262,272),(238,290),(215,318),(195,300),(175,300),(140,278),(120,302),(90,285),(55,240)], (200,278), 1.10),
 'navy': ('trio', [(-5,338),(318,338),(318,560),(298,590),(262,615),(205,640),(150,622),(110,632),(70,628),(-5,540)], (180,622), 1.10),
 'rose': ('trio', [(725,338),(1048,338),(1048,520),(1005,590),(975,632),(940,625),(890,620),(840,640),(800,618),(770,600),(735,560),(725,500)], (860,622), 1.10),
}
# who: cloth, skin
WHO = {'kid': ((78,162,252), (101,94,92)), 'blond': ((250,200,96), (250,196,156)), 'braid': ((90,98,194), (122,78,56)), 'pink': ((250,200,96), (250,206,176)), 'silver': ((48,146,112), (252,200,160)), 'curl': ((254,204,66), (250,190,150)), 'navy': ((30,88,176), (240,226,220)), 'rose': ((92,160,116), (246,194,160))}
# ── hands and feet: the drawing, a box round it, the wrist, which way the fingers go (degrees, 0 = right, 90 = down), scale
HAND = {'open': ('reach-up', (0,36,86,140), (62,126), 248, 1.08), 'reach': ('lead-hand', (0,184,54,254), (52,222), 182, 1.62), 'rest': ('walk-joy', (0,402,68,474), (50,416), 125, 1.10),
 'palm': ('offer', (0,280,88,358), (80,330), 195, 1.10), 'fist': ('running', (328,248,388,318), (352,314), 285, 1.10), 'wave': ('kneel-joy', (0,130,78,220), (66,206), 215, 1.10), 'hang': ('front', (8,532,52,576), (34,536), 100, 1.0)}
FOOT = {'front': ('reach-up', (112,566,198,674), (156,574), 90, 1.02), 'side': ('walk-joy', (20,584,154,680), (128,590), 100, 1.08), 'heel': ('walk-joy', (240,590,332,680), (296,594), 75, 1.08), 'sole': ('running', (225,520,322,620), (252,528), 80, 1.10), 'tuck': ('kneel-calm', (256,516,304,592), (262,556), 10, 1.12), 'back': ('walk-away', (80,596,154,680), (118,600), 90, 1.10)}
ANK = {}
for _n, _h in list(FOOT.items()):                                # the ankle in his drawing: its true middle and its width
    _al = np.asarray(cell(_h[0]))[..., 3] > 120; _t = math.radians(_h[3]); _u = np.array([math.cos(_t), math.sin(_t)]); _v = np.array([-_u[1], _u[0]]); _r = []
    for _d in (8, 12, 16):
        _in = lambda q: (lambda x, y: _h[1][0] <= x < _h[1][2] and _h[1][1] <= y < _h[1][3] and _al[int(y), int(x)])(*(np.array(_h[2])+_u*_d+_v*q)); _s = next((q for q in sorted(range(-30, 31), key=abs) if _in(q)), 0); _a = _b = _s
        while _in(_a-1): _a -= 1
        while _in(_b+1): _b += 1
        _r.append((_a, _b+1))
    _a, _b = np.median([q[0] for q in _r]), np.median([q[1] for q in _r]); ANK[_n] = (_b-_a)*_h[4]; FOOT[_n] = (_h[0], _h[1], tuple(np.array(_h[2])+_v*(_a+_b)/2), _h[3], _h[4])
def mask(poly):
    m = Image.new('L', (W, W), 0); ImageDraw.Draw(m).polygon([(OX+x*1., OY+y*1.) for x, y in poly], fill=255); return m
M = int(W*S)
def P(x, y): return ((OX+x)*S, (OY+y)*S)
def spline(p, closed=True, n=14):
    p = [np.array(q[:2], float) for q in p]; o = []; N = len(p)
    for i in range(N if closed else N-1):
        g = lambda k: p[k % N] if closed else p[max(0, min(N-1, k))]
        a, b, c, d = g(i-1), g(i), g(i+1), g(i+2)
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: o.append(p[-1])
    return o
def fill(poly):
    m = Image.new('L', (M, M), 0); ImageDraw.Draw(m).polygon([P(*q) for q in poly], fill=255); return np.asarray(m, np.float32)/255
rng = np.random.RandomState(7); yy, xx = np.mgrid[0:M, 0:M].astype(np.float32)
NOISE = gaussian_filter(rng.randn(4096), 1.2); NOISE /= NOISE.std()
class Study:
    LONG = .13                                                   # his robe ends just above the ankles
    def __init__(s, who): s.c = np.zeros((M, M, 3), np.float32); s.a = np.zeros((M, M), np.float32); s.who = who; s.cloth, s.skin = [np.array(q, np.float32)/255 for q in WHO[who]]
    def lay(s, col, m, shade=.42, drop=13):                      # put a part on top; it throws a soft shadow on what is already there
        if shade:
            q = gaussian_filter(m, 9*S); q = np.roll(q, int(drop*S), 0); k = (1-np.clip(q*1.15, 0, 1)*shade)[..., None]; s.c *= np.where(True, np.concatenate([k*k*.6+k*.4, k, 1-(1-k)*.62], 2), 1)
        s.c = s.c*(1-m[..., None])+col*m[..., None]; s.a = np.maximum(s.a, m)
    def solid(s, poly, col, axis, folds=(), ink=2.1, hem=None, apex=520, soft=1., m=None, fade=None, ends=None):   # a drawn thing: flat colour, turned edge, ribs of the knit, folds, a dark line
        m0 = m; m = fill(poly) if m is None else m; e9, e46 = [np.clip(2*(1-gaussian_filter(m, q*S)), 0, 1) for q in (9, 40)]; ax = np.array(axis, float); ax /= np.hypot(*ax); C = np.mean(np.array([q[:2] for q in poly]), 0); top = np.array(P(*(C-ax*apex)))
        ang = np.arctan2((xx-top[0])*(-ax[1])+(yy-top[1])*ax[0], (xx-top[0])*ax[0]+(yy-top[1])*ax[1]); rib = NOISE[(ang*2600).astype(int) % 4096]
        side = gaussian_filter(m, 20*S); gx = np.gradient(side, axis=1); gy = np.gradient(side, axis=0); turn = np.clip((gx*.55+gy*.85)*26*S, -1, 1)*e46**1.4   # lit from the upper left, as his are
        L = 1+.07*turn-.20*np.clip(-turn, 0, 1)*soft+(.020 if col is s.cloth else .004)*rib; L -= .10*e9**2
        for f in folds:                                          # a fold = a thin deep line with a soft shade beside it
            pts = spline(f[0], False); w = f[1] if len(f) > 1 else 2.2; im = Image.new('L', (M, M), 0); dr = ImageDraw.Draw(im); n = len(pts)
            for i in range(n-1):
                t = i/(n-1); q = w*S*(.35+.9*math.sin(math.pi*min(1, .12+t*.88))); a, b = P(*pts[i]), P(*pts[i+1]); dr.line([a, b], fill=255, width=max(1, int(q+.5)))
            e = np.asarray(im, np.float32)/255; L -= .13*gaussian_filter(e, 1.1*S)+np.clip(gaussian_filter(e, 11*S)*1.8, 0, .10)
        c = np.clip(col[None, None]*L[..., None], 0, 1); c = c*c**(np.clip(1-L, 0, 1)[..., None]*.5)
        im = Image.new('L', (M, M), 0); dr = ImageDraw.Draw(im); n = len(poly) if m0 is None else 0; ph = rng.rand()*6     # the ink line, thick and thin
        for i in range(n):
            w = ink*S*2*(1+.32*math.sin(ph+i*.11)+.12*math.sin(i*.37)); a, b = P(*poly[i]), P(*poly[(i+1) % n]); dr.line([a, b], fill=255, width=max(2, int(w+.5))); dr.ellipse([b[0]-w/2, b[1]-w/2, b[0]+w/2, b[1]+w/2], fill=255)
        line = gaussian_filter(np.asarray(im, np.float32)/255, .5)*(m > .5)
        if m0 is not None: line = np.clip(m-np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MinFilter(2*int(ink*S*1.15)+1)).filter(ImageFilter.GaussianBlur(.7)), np.float32)/255, 0, 1)
        if fade is not None: line = line*fade
        if ends is not None: line = line*ends
        deep = col*np.array([.16, .30, .42]) if col[2] > col[0] else col*np.array([.34, .26, .26])
        c = c*(1-line[..., None])+deep*line[..., None]; s.lay(c, gaussian_filter(m, .5)*(1 if fade is None else np.clip(fade*1.6, 0, 1)), .42 if fade is None else .30)
    def tube(s, pts, wid, col, **k):                             # a sleeve or a leg along a bent line
        c = spline(pts, False, 16); n = len(c); im = Image.new('L', (M, M), 0); dr = ImageDraw.Draw(im); e = c[-1]-c[-3]; e = e/np.hypot(*e); q = np.array([-e[1], e[0]]); mx = max(wid)
        for i in range(n):                                       # a round brush drawn along the line, so a bent elbow stays one shape
            t = i/(n-1)*(len(wid)-1); b = min(int(t), len(wid)-2); w = (wid[b]+(wid[b+1]-wid[b])*(3*(t-b)**2-2*(t-b)**3))/2*S; x, y = P(*c[i]); dr.ellipse([x-w, y-w, x+w, y+w], fill=255)
        z = c[-1]+e*5; dr.polygon([P(*(z+q*mx)), P(*(z-q*mx)), P(*(z-q*mx+e*mx)), P(*(z+q*mx+e*mx))], fill=0)   # the cuff is cut straight across
        s.solid(c, col, c[-1]-c[0], m=np.asarray(im.filter(ImageFilter.GaussianBlur(.8)), np.float32)/255, **k); return c
    def bit(s, src, box, at, deg, sc, to, face, flip=False, poly=None, notblue=True, under=None, shade=.42, z=1.):  # something of his, turned and laid in place
        im = cell(src); a = np.asarray(im).astype(np.float32).copy()
        if poly is not None:
            q = Image.new('L', (im.width*4, im.height*4), 0); ImageDraw.Draw(q).polygon([(x*4, y*4) for x, y in poly], fill=255); a[..., 3] *= np.asarray(q.resize(im.size, Image.LANCZOS), np.float32)/255
            if under:
                u = np.asarray(cell(under[0])).astype(np.float32); h2 = HEAD['smile'][1]; q = Image.new('L', (u.shape[1], u.shape[0]), 0); ImageDraw.Draw(q).polygon(h2, fill=255); u = u.copy(); u[..., 3] *= np.asarray(q, np.float32)/255; u[:under[2], :, 3] = 0
                v = np.zeros_like(a); dx = under[1][0]; x0 = max(0, dx); w = min(a.shape[1]-x0, u.shape[1]+min(0, dx)); hh = min(a.shape[0], u.shape[0]); v[:hh, x0:x0+w] = u[:hh, max(0, -dx):max(0, -dx)+w]; k = a[..., 3:]/255; a[..., :3] = a[..., :3]*k+v[..., :3]*(1-k); a[..., 3] = np.maximum(a[..., 3], v[..., 3])
        else:
            q = np.zeros(a.shape[:2]); q[box[1]:box[3], box[0]:box[2]] = 1; a[..., 3] *= q
            a[..., 3] *= np.clip((.72-(a[..., 0]*.3+a[..., 1]*.59+a[..., 2]*.11)/255)/.1, 0, 1)     # no paper left between the fingers
            if src in {f[0] for f in FOOT.values()} and shade == 0:   # an ankle runs on into the leg: no edge there
                yy_, xx_ = np.mgrid[0:a.shape[0], 0:a.shape[1]]; t = (xx_-at[0])*math.cos(math.radians(deg))+(yy_-at[1])*math.sin(math.radians(deg)); a[..., 3] *= np.clip((t+2)/(18/sc), 0, 1)
            if notblue: a[..., 3] *= np.clip(1-(a[..., 2]-a[..., 0]-14)/22, 0, 1)
            if s.who != 'kid':
                l = (a[..., 0]*.3+a[..., 1]*.59+a[..., 2]*.11)/255; base = .40; t = np.clip(l/base, 0, 1.04)[..., None]; a[..., :3] = np.clip(s.skin*(t**.80), 0, 1)*255
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); k = sc*z*S; th = math.radians(face-deg if not flip else face-(180-deg)); ca, sa = math.cos(th), math.sin(th); fx = -1 if flip else 1; tx, ty = P(*to)
        inv = [fx*ca/k, fx*sa/k, at[0]-fx*(ca*tx+sa*ty)/k, -sa/k, ca/k, at[1]-(-sa*tx+ca*ty)/k]
        pm = np.asarray(im).astype(np.float32)/255; pm[..., :3] *= pm[..., 3:]; ch = [np.asarray(Image.fromarray(pm[..., e]).transform((M, M), Image.AFFINE, inv, Image.BICUBIC)) for e in range(4)]; al = np.clip(ch[3], 0, 1); al2 = np.clip((al-.30)/.5, 0, 1); rgb = np.stack([np.clip(c/np.maximum(al, .02), 0, 1) for c in ch[:3]], 2); s.lay(rgb, al2, shade)
    # ── the parts a pose is written in
    def _head(s, n, to, rot=0, flip=0, z=1.): h = HEAD[n]; s.bit(h[0], None, h[2], 0, h[3], to, rot if not flip else 180+rot, bool(flip), h[1], under=h[4] if len(h) > 4 else None, shade=.40, z=z)
    def _hand(s, n, to, face, flip=0, z=1.): h = HAND[n]; s.bit(h[0], h[1], h[2], h[3], h[4], to, face, bool(flip), shade=.3, z=z)
    def _foot(s, n, to, face=None, flip=0, z=1.): h = FOOT[n]; s.bit(h[0], h[1], h[2], h[3], h[4], to, h[3] if face is None and not flip else (180-h[3] if face is None else face), bool(flip), shade=0, z=z)
    def _hisback(s): s.bit('walk-away', None, (170,262), 0, 1.05, (0,-386), 0, False, [(-5,-5),(347,-5),(347,250),(272,262),(258,300),(268,400),(286,500),(300,590),(345,600),(345,690),(-5,690)], shade=.40)
    # ── one robe ── (Fred, Dec 27: "looks like the hands are coming from the neck"). In his drawings the sleeve is not a thing laid on the chest: it
    # grows out of the side of the body, a hand's breadth below the hood, with no line at the shoulder. So arms are only noted down as they are
    # written; when the body comes, those that reach away from it are melted into one shape with it. An arm that crosses the chest stays on top,
    # and its line fades out towards the shoulder.
    def run(s, f):
        s.ops = []; s.rec = True; f(s); s.rec = False; ops = s.ops; B = [i for i, o in enumerate(ops) if o[0] == 'body']; used = set()
        for i, o in enumerate(ops):
            if o[0] == 'arm' and not B: o[3]['join'] = False
            if o[0] != 'arm' or not B: continue
            a, b, c = [np.array(q, float) for q in o[1][:3]]; sh = s.shoulder(a, ops[B[0]]); best = min(B, key=lambda j: abs(j-i)) if len(B) > 1 else B[0]
            if len(B) > 1:                                     # sitting poses have a lap as well: the sleeve belongs to the piece his shoulder is in
                best = min(B, key=lambda j: s.gap(ops[j], sh))
            o[3]['best'] = best; o[3]['sh'] = sh; m = s.bodymask(ops[best]); far = lambda q: m[int(np.clip(P(*q)[1], 0, M-1)), int(np.clip(P(*q)[0], 0, M-1))] < .5
            o[3]['join'] = bool(far(c) and (far(b) or far((b+c)/2))) and not o[3].get('over')
        J = [(i, o) for i, o in enumerate(ops) if o[0] == 'arm' and o[3].get('join')]
        for i, o in J:
            for j, q in J:
                if i < j and q[3]['join'] and o[3]['best'] == q[3]['best'] and i < o[3]['best'] and np.hypot(*(np.array(o[1][2], float)-np.array(q[1][2], float))) < 130: o[3]['join'] = False
        for i, o in enumerate(ops):
            if o[0] == 'arm':
                if o[3]['join']: continue
                if not any(q[0] == 'body' and j < i for j, q in enumerate(ops)): s.arm_(o, top=True, whole=True)      # an arm behind the body
                else: s.arm_(o, top=True)
            elif o[0] == 'body':
                A = [q for q in ops if q[0] == 'arm' and q[3]['join'] and q[3]['best'] == i]; s.robe(o, A, [q for j, q in enumerate(ops) if q[0] == 'arm' and not q[3]['join'] and q[3]['best'] == i and j > i])
            else: getattr(s, '_'+o[0])(*o[1], **o[2])
    def shoulder(s, a, body):
        n = np.array(body[3]['neck'], float); d = np.array(a, float)-n
        if abs(d[0]) < 34: return n+np.array([d[0]*1.1, d[1]+30])            # side view: from the middle of the body
        return n+np.array([d[0]+np.sign(d[0])*10, d[1]+30])
    def bodymask(s, o):
        if 'mask' not in o[3]: o[3]['mask'] = fill(o[3]['poly'])
        return o[3]['mask']
    def gap(s, o, q): p = np.array(o[3]['poly'], float); m = s.bodymask(o); x, y = P(*q); return 0 if m[int(y), int(x)] > .5 else np.hypot(*(p-q).T).min()
    def tubemask(s, pts, wid, cut=True):
        c = spline(pts, False, 16); n = len(c); im = Image.new('L', (M, M), 0); dr = ImageDraw.Draw(im); e = c[-1]-c[-3]; e = e/np.hypot(*e); q = np.array([-e[1], e[0]]); mx = max(wid)
        for i in range(n):
            t = i/(n-1)*(len(wid)-1); b = min(int(t), len(wid)-2); w = (wid[b]+(wid[b+1]-wid[b])*(3*(t-b)**2-2*(t-b)**3))/2*S; x, y = P(*c[i]); dr.ellipse([x-w, y-w, x+w, y+w], fill=255)
        if cut: z = c[-1]+e*5; dr.polygon([P(*(z+q*mx)), P(*(z-q*mx)), P(*(z-q*mx+e*mx)), P(*(z+q*mx+e*mx))], fill=0)
        return np.asarray(im.filter(ImageFilter.GaussianBlur(.8)), np.float32)/255, c
    def cuff(s, c, d, w): p = c-d*20; q = np.array([-d[1], d[0]])*w*.5; bow = d*5; return [[tuple(p-q*.98+bow), tuple(p+bow*2.2), tuple(p+q*.98+bow)], 1.5]
    def arm_(s, o, top=False, whole=False):
        (a, b, c), k = o[1][:3], o[3]; a = k['sh'] if 'sh' in k else np.array(a, float); b = np.array(b, float); c = np.array(c, float); d = c-b; d /= np.hypot(*d); deg = math.degrees(math.atan2(d[1], d[0]))
        if k['hand']: s._hand(k['hand'], tuple(c-d*15), deg if k['face'] is None else k['face'], k['flip'], k['hz'])
        if not top: return
        w = k['w']; m, line = s.tubemask([a, b, c], (w[0]+14, w[1], w[2])); L = max(1, np.hypot(*(b-a))); u = (b-a)/L; t = ((xx/S-OX)-a[0])*u[0]+((yy/S-OY)-a[1])*u[1]; near = None if whole else np.clip((np.hypot((xx/S-OX)-a[0], (yy/S-OY)-a[1])-w[0]*.5-2)/14, 0, 1) if k.get('over') else np.maximum(np.clip((t-L*.30)/(L*.45), 0, 1), np.clip(((xx/S-OX)-b[0])*d[0]+((yy/S-OY)-b[1])*d[1]-10, 0, 30)/30)
        s.solid(line, s.cloth, c-a, m=m, folds=[s.cuff(c, d, w[-1]), *k['folds']], fade=near)
    def robe(s, o, A, over=()):
        poly, axis, folds = o[3]['poly'], o[3]['axis'], list(o[3]['folds']); m = s.bodymask(o).copy()
        for q in A: s.arm_(q)                                   # the hands first, so the cuffs close over them
        n = np.array(o[3]['neck'], float)
        for q in A:
            a, b, c = q[3]['sh'], np.array(q[1][1], float), np.array(q[1][2], float); w = q[3]['w']; root = n*.35+a*.65+np.array([0, 16]); mid = a*.45+b*.55
            t, _ = s.tubemask([root, a+(b-a)*.12, b, c], (w[0]+34, w[1]+20, w[1]+2, w[2]+4)); m = np.maximum(m, t); d = c-b; d /= np.hypot(*d); folds.append(s.cuff(c, d, w[2]+4))
            sd = 1 if a[0] > n[0] else -1; dn = np.array([0, 1.]); arm = (b-a)/max(1, np.hypot(*(b-a))); und = np.array([-arm[1], arm[0]])*(1 if arm[0] > 0 else -1); pit = a+und*(w[1]*.62)+arm*6
            folds.append([[tuple(pit+np.array([-sd*2, 6])), tuple(pit*.6+a*.4+np.array([-sd*16, 14])), tuple(pit*.35+a*.65+np.array([-sd*22, 22]))], .9])     # the pull of the cloth from the armpit
        for q in over:
            a, b, c, w = q[3]['sh'], np.array(q[1][1], float), np.array(q[1][2], float), q[3]['w']; t, _ = s.tubemask([n*.35+a*.65+np.array([0, 16]), a+(b-a)*.12, b, b+(c-b)*.4], (w[0]+30, w[1]+14, w[1], w[1]-4), False); m = np.maximum(m, t)
        g = np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9*S)), np.float32)/255; m = np.maximum(m, np.clip((g-.5)*9*S*.6+.5, 0, 1)*(g > .5)) if A or over else m   # the armpit is a curve, not a corner
        s.solid(poly, s.cloth, axis, folds, m=m if A or over else None)
    def arm(s, a, b, c, hand=None, face=None, flip=0, w=(74, 86, 66), folds=(), hz=1., over=0): s.ops.append(('arm', (a, b, c), {}, dict(hand=hand, face=face, flip=flip, w=w, folds=folds, hz=hz, over=over)))
    def head(s, *a, **k): s.ops.append(('head', a, k))
    def hand(s, *a, **k): s.ops.append(('hand', a, k))
    def foot(s, *a, **k): s.ops.append(('foot', a, k))
    def leg(s, *a, **k): s.ops.append(('leg', a, k))
    def skin_(s, *a, **k): s.ops.append(('skin_', a, k))
    def thing(s, *a, **k): s.ops.append(('thing', a, k))
    def cloth_(s, pts, axis=(0, 1), folds=()): p = np.array([q[:2] for q in pts], float); top = p[p[:, 1] < p[:, 1].min()+26].mean(0); s.ops.append(('body', (), {}, dict(poly=spline(pts), axis=axis, folds=folds, neck=tuple(top))))
    def _arm_old(s, a, b, c, hand=None, face=None, flip=0, w=(74, 86, 66), folds=(), hz=1.):
        d = np.array(c, float)-np.array(b, float); d /= np.hypot(*d); deg = math.degrees(math.atan2(d[1], d[0])); wr = np.array(c)-d*15
        if hand: s.hand(hand, tuple(wr), deg if face is None else face, flip, hz)
        p = np.array(c)-d*24; q = np.array([-d[1], d[0]])*w[-1]*.5; bow = d*6; cuff = [(p-q*.98+bow, p+bow*2.2, p+q*.98+bow)]
        s.tube([a, b, c], w, s.cloth, folds=[[[tuple(k) for k in cuff[0]], 1.6], *folds])
    def _leg(s, a, b, c, foot=None, face=None, flip=0, w=(84, 74, 60), fz=1.):
        d = np.array(c, float)-np.array(b, float); d /= np.hypot(*d)
        if foot:
            aw = ANK[foot]*fz; w = (aw*1.16, aw*1.05, aw*.98)
        c = np.array(c, float); m, line = s.tubemask([a, b, tuple(c+d*16)], w); q = ((xx/S-OX)-c[0])*d[0]+((yy/S-OY)-c[1])*d[1]
        s.solid(line, s.skin*(1.06 if s.who == 'kid' else 1.), c-np.array(a, float), m=m, ink=1.9, soft=.55, ends=np.clip((4-q)/14, 0, 1) if foot else None)
        if foot: s._foot(foot, tuple(np.array(c)-d*10), face, flip, fz)
    def smock(s, neck, hem, w0=150, w1=270, tilt=0, belly=(0, 0), folds=(), drop=16, stitch=True):  # neck middle, hem middle, width at the shoulders and at the hem
        n, h = np.array(neck, float), np.array(hem, float); h = h+(h-n)*s.LONG; w0 *= 1.10; a = h-n; L = np.hypot(*a); a /= L; q = np.array([-a[1], a[0]]); t = math.radians(tilt); hq = q*math.cos(t)+a*math.sin(t)
        l0, r0 = n+q*w0*.5+a*16, n-q*w0*.5+a*16; lh, rh = h+hq*w1*.5, h-hq*w1*.5; ml = (l0+lh)/2+q*belly[0]+q*w0*.02; mr = (r0+rh)/2-q*belly[1]-q*w0*.02
        pts = [n-a*8, l0*.55+n*.45-a*2, l0, l0*.72+lh*.28+q*belly[0]*.6, ml, lh-a*20, lh+a*2-hq*8, (lh*.72+rh*.28)+a*drop*.72, h+a*drop, (lh*.28+rh*.72)+a*drop*.72, rh+a*2+hq*8, rh-a*20, mr, r0*.72+rh*.28-q*belly[1]*.6, r0, r0*.55+n*.45-a*2]
        st = [[[tuple(lh-a*20-hq*6), tuple(lh*.72+rh*.28+a*(drop*.72-22)), tuple(h+a*(drop-22)), tuple(lh*.28+rh*.72+a*(drop*.72-22)), tuple(rh-a*20+hq*6)], 1.1]] if stitch else []
        s.ops.append(('body', (), {}, dict(poly=spline(pts), axis=a, folds=[*st, *folds], neck=neck)))
    def _skin_(s, pts, axis=(0, 1), folds=()): s.solid(spline(pts), s.skin, axis, folds, ink=1.9)
    def _thing(s, pts, col, axis=(0, 1), folds=(), smooth=True, ink=2.): s.solid(spline(pts) if smooth else [np.array(p, float) for p in pts], np.array(col, np.float32)/255, axis, folds, ink=ink)
    def save(s, n):
        a = s.a; ys, xs = np.where(a > .05); x0, x1, y0, y1 = xs.min()-3, xs.max()+4, ys.min()-3, ys.max()+4
        im = Image.fromarray((np.dstack([np.clip(s.c, 0, 1), a])[y0:y1, x0:x1]*255).astype(np.uint8), 'RGBA'); im.save(os.path.join(OUT, n+'.png')); return [im.width/S, im.height/S, ((x0+x1)/2)/S-OX, y1/S-OY]   # size, and where its middle and its bottom are, in units
exec(open(os.path.join(R, 'poses-book.py')).read())
def one(n):
    w, f = POSES[n]; s = Study(w); s.run(f); return n, [round(q, 1) for q in s.save(n)]
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    a = sys.argv[1:]; sheet = a[a.index('--sheet')+1] if '--sheet' in a else None; names = [q for q in a if q in POSES] or list(POSES); os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor(6) as e: J = os.path.join(OUT, 'poses.json'); d = json.load(open(J)) if os.path.exists(J) else {}; d.update(e.map(one, names)); json.dump({k: d[k] for k in sorted(d) if k in POSES}, open(J, 'w'))
    print(len(names), 'poses drawn')
    if sheet:
        C = min(7, len(names)); w, h = 360, 400; I = Image.new('RGB', (C*w, -(-len(names)//C)*h), (228, 222, 212)); D = ImageDraw.Draw(I)
        for i, n in enumerate(names):
            m = Image.open(os.path.join(OUT, n+'.png')); m.thumbnail((w-12, h-30)); x, y = i % C*w, i//C*h; I.paste(m, (x+(w-m.width)//2, y+h-22-m.height), m); D.text((x+6, y+h-16), n, fill=(120, 0, 0))
        I.save(sheet)
