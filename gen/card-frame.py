# gen/card-frame.py — the frame of the story card is ONE brush stroke (Dec 30, Fred: "beautify the text box"): it is set down at the lower left, goes round the paper
# thick and thin the way a loaded brush does, and runs dry where it meets itself again. Writes the picture into both cards of index.html. Run once after changing it.
import math, random, re, urllib.parse
W, H, I, R = 360, 206, 13, 10
def path(n=520):
    L = [(I, H*.80), (I, I+R), ('c', I+R, I+R, math.pi, 1.5*math.pi), (W-I-R, I), ('c', W-I-R, I+R, 1.5*math.pi, 2*math.pi), (W-I, H-I-R), ('c', W-I-R, H-I-R, 0, .5*math.pi), (I+R, H-I), ('c', I+R, H-I-R, .5*math.pi, math.pi), (I, H*.70)]
    P = [L[0]]
    for q in L[1:]:
        if q[0] == 'c': P += [(q[1]+R*math.cos(q[3]+(q[4]-q[3])*i/14), q[2]+R*math.sin(q[3]+(q[4]-q[3])*i/14)) for i in range(1, 15)]
        else:
            a = P[-1]; k = max(2, int(math.dist(a, q)/2.2)); P += [(a[0]+(q[0]-a[0])*i/k, a[1]+(q[1]-a[1])*i/k) for i in range(1, k+1)]
    return P
def noise(seed):
    r = random.Random(seed); a = [(r.uniform(.6, 1), r.uniform(0, 6.28), f) for f in (3, 5, 8, 13)]
    return lambda t: sum(k*math.sin(p+t*f*6.283)/(1+i*.55) for i, (k, p, f) in enumerate(a))/2
def ribbon(P, off, wid, seed, t0=0, t1=1, wob=.5):
    n = len(P); A, B = [], []; nx, nw = noise(seed), noise(seed+50)
    for i in range(int(n*t0), int(n*t1)):
        t = i/(n-1); a, b = P[max(0, i-1)], P[min(n-1, i+1)]; dx, dy = b[0]-a[0], b[1]-a[1]; l = math.hypot(dx, dy) or 1; dx, dy = dx/l, dy/l
        u = max(0, min(1, (t-t0)/(t1-t0))); press = min(1, u/.03)**.6*min(1, (1-u)/.10)**.8; w = max(.12, wid*(.58+.56*nw(t))*press)/2; o = off+wob*nx(t)
        x, y = P[i][0]-dy*o, P[i][1]+dx*o; A.append((x-dy*w, y+dx*w)); B.append((x+dy*w, y-dx*w))
    Q = (A+B[::-1])[::1]; return 'M'+'L'.join('%.1f %.1f' % p for p in A[::2]+B[::-1][::2])+'Z'
P = path(); r = random.Random(5); parts = [('#a9772c', .80, ribbon(P, 0, 5.0, 1)), ('#e3b65c', .85, ribbon(P, .7, 2.5, 2, .005, .985)), ('#7a4b1c', .50, ribbon(P, -1.7, 1.0, 3, .01, .97)), ('#fbe3a2', .75, ribbon(P, .95, .6, 4, .02, .95))]
for i in range(9):                                              # single hairs that left the brush
    a = r.random()*.86; parts.append((r.choice(['#c8953f', '#8a5a22']), .45, ribbon(P, r.choice([-2.3, 2.2, 2.6]), .5, 10+i, a, a+.04+.09*r.random(), .3)))
svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {W} {H}' preserveAspectRatio='none'>" + ''.join(f"<path fill='{c}' opacity='{o}' d='{d}'/>" for c, o, d in parts) + '</svg>'
uri = 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe="/:='.,") + '") center / 100% 100% no-repeat, '
f = 'index.html'; s = open(f, encoding='utf8').read()
g = r'(\.text::before \{ content: \'\'; position: absolute; inset: 0; z-index: -1;\s*background: )(?:/\*frame\*/ url\("[^"]*"\) center / 100% 100% no-repeat, |(?:linear-gradient\([^;]*?no-repeat, )+)(url\("[^"]*"\) 0 0 / 180px, )radial-gradient\(.*?\);'
s, n = re.subn(g, lambda m: m[1]+'/*frame*/ '+uri+m[2]+'radial-gradient(ellipse 78% 74% at 46% 42%, rgba(255,250,236,.82) 0%, rgba(250,240,216,.80) 55%, rgba(236,212,164,.88) 100%);', s); assert n == 2, n
open(f, 'w', encoding='utf8').write(s); print('frame', len(uri)//1024, 'KB, in both cards')
