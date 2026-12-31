# gen/free/angels.py — his four little angels, dressed for this book (Fred, Dec 28: "can you redraw objects like the angels as well on page 16").
# His drawings (cast/, read only) sit for the picture: face, hair, robe and hands are his. A copy is made here in which only the small feet show,
# the girdle is gold (Rev 15:6 "clothed in pure and white linen, and having their breasts girded with golden girdles"), and the robe
# and hair carry the colours of the sky they fly in. The small grey wings and ring are lifted off: angels.js paints them, feather by feather.
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); Z = 4
A = {
 'wave': dict(top=[(52,58),(60,50),(70,45),(80,40),(90,33),(100,28),(112,28),(120,33),(126,39),(140,39),(156,42)],
  wings=[[(238,148),(262,130),(276,112),(288,112),(288,160),(278,192),(262,207),(245,224),(222,231),(197,220),(191,213),(206,200),(223,179),(236,160)], [(52,224),(75,222),(95,211),(80,228),(62,244),(48,238)]],
  robe=[(200,113),(240,150),(236,162),(195,215),(252,235),(255,300),(180,345),(130,332),(118,264),(82,302),(46,252),(100,206),(112,200),(150,205),(172,178),(180,150),(188,130)],
  sash=[(116,257),(150,265),(185,243),(196,220),(200,235),(182,262),(162,270),(184,278),(172,291),(160,280),(159,296),(142,290),(146,278),(121,277)],
  feet=[((236,250,272,300),-8,-9),((188,300,242,348),-8,-13)]),
 'reach': dict(top=[(92,72),(110,60),(122,55),(132,48),(140,42),(150,33),(165,33),(175,30),(185,28),(190,33),(205,36)],
  wings=[[(0,124),(14,126),(60,151),(80,161),(92,172),(105,189),(118,201),(147,214),(138,222),(127,238),(100,244),(84,247),(58,236),(42,220),(20,200),(4,170)]],
  robe=[(145,214),(165,206),(180,215),(205,215),(262,188),(282,180),(294,210),(287,247),(248,252),(242,286),(202,283),(192,320),(172,360),(130,364),(68,332),(44,290),(48,256),(120,240)],
  sash=[(124,230),(135,254),(165,277),(200,277),(201,289),(184,291),(183,307),(169,314),(167,297),(154,312),(146,300),(163,286),(138,273),(120,250)],
  feet=[((22,274,72,334),9,-6),((60,328,114,380),5,-13)]),
 'star': dict(top=[(85,57),(98,58),(105,55),(115,50),(130,42),(145,40),(165,39),(180,41),(192,44)],
  wings=[[(80,180),(100,194),(130,211),(121,240),(114,259),(85,254),(64,240),(56,226),(78,212),(75,192)], [(258,150),(268,154),(266,185),(260,212),(259,224),(251,214),(251,205),(250,195),(232,192),(238,178)]],
  robe=[(133,205),(160,199),(185,215),(210,240),(256,228),(264,255),(250,282),(207,276),(207,300),(196,367),(155,380),(92,362),(60,310),(58,280),(116,255),(120,225)],
  sash=[(117,247),(135,271),(175,281),(207,273),(209,289),(186,295),(194,309),(180,318),(175,299),(164,318),(151,307),(167,291),(135,283),(113,262)],
  feet=[((50,306,90,362),6,-12),((84,348,136,402),5,-15)]),
 'cheer': dict(top=[(91,74),(105,60),(112,52),(125,45),(140,38),(160,33),(175,36),(190,37),(201,40)], wings=[],
  robe=[(95,143),(145,184),(185,197),(230,194),(270,128),(300,165),(292,197),(233,238),(237,360),(200,374),(140,357),(83,300),(145,262),(146,238),(95,219),(68,195),(75,170),(92,165)],
  sash=[(145,245),(180,259),(233,253),(234,269),(213,273),(226,289),(212,300),(206,284),(198,300),(186,289),(199,273),(144,258)],
  feet=[((76,313,128,367),6,-14),((122,353,182,408),4,-17)]),
}
hexa = lambda h: np.array([h >> 16 & 255, h >> 8 & 255, h & 255])/255.
def ramp(t, st):
    p = [q[0] for q in st]; c = np.array([hexa(q[1]) for q in st]); return np.dstack([np.interp(t, p, c[:, e]) for e in range(3)])
LINEN = [(0,0x86649c),(.30,0xbe9cc6),(.55,0xe6cedc),(.74,0xf9e8de),(.88,0xfff5e2),(1,0xfffdf6)]   # warm white (Dec 29: robe and hair were one white, and the hair became a shawl)
HAIR = [(0,0x3c3a72),(.28,0x6e72a8),(.52,0x9da4cc),(.72,0xc6cde8),(.88,0xe6ecfa),(1,0xfafcff)]      # his silver, seen by moonlight
GOLD = [(0,0x8a3a1c),(.3,0xc8741c),(.55,0xf0a828),(.8,0xffd75c),(1,0xfff6c0)]
def make(n):
    d = A[n]; im = Image.open(os.path.join(R, '../../cast/kid-angel-%s.webp' % n)).convert('RGBA'); w, h = im.size
    f = np.asarray(im, np.float32)/255; f[..., :3] *= f[..., 3:]; up = lambda q: np.asarray(Image.fromarray(q).resize((w*Z, h*Z), Image.LANCZOS))
    f = np.clip(np.dstack([up(f[..., e]) for e in range(4)]), 0, 1); al = f[..., 3]; c = np.clip(f[..., :3]/np.maximum(al[..., None], 1e-3), 0, 1); al = np.clip((al-.62)*3.2, 0, 1)
    def poly(p, soft=1.2):
        m = Image.new('L', (w*Z, h*Z), 0); ImageDraw.Draw(m).polygon([(x*Z, y*Z) for x, y in p], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)), np.float32)/255
    lum = .3*c[..., 0]+.59*c[..., 1]+.11*c[..., 2]; sat = c.max(2)-c.min(2); warm = c[..., 0]-c[..., 2]
    grey = np.clip((.17-np.abs(warm))/.06, 0, 1)*np.clip((.24-sat)/.06, 0, 1); body = np.clip((al > .5)*1., 0, 1)
    for p in d['wings']: al = al*(1-poly(p, .8)*(warm < .22))
    x0, x1 = d['top'][0][0], d['top'][-1][0]; al = al*(1-poly([(x0, -5), *d['top'], (x1, -5)], .8))
    robe, sash = poly(d['robe'], 2), poly(d['sash'], 1)
    hf = lum-np.asarray(Image.fromarray((lum*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5*Z)), np.float32)/255
    yy, xx = np.mgrid[0:h*Z, 0:w*Z]/float(Z)
    t = np.clip((lum-.50)/.47, 0, 1)**1.7; fall = np.clip((yy-.60*h)/(.40*h), 0, 1); L = ramp(np.clip(t-.20*fall+.10+1.3*hf, 0, 1), LINEN)          # white linen: warm where light falls, sky in its folds
    t = np.clip((lum-.42)/.50, 0, 1); H = ramp(np.clip(t*1.06-.06+.9*hf, 0, 1), HAIR); G = ramp(np.clip((lum-.45)/.50+.6*hf, 0, 1), GOLD)
    k = grey[..., None]; new = L*robe[..., None]+H*(1-robe[..., None]); new = new*(1-sash[..., None])+G*sash[..., None]
    # face things that are grey in his drawing (eyes, teeth, brows) stay as they are
    keep = np.zeros_like(lum)
    for x, y, rx, ry in EYES[n]: keep = np.maximum(keep, np.clip((1.12-np.hypot((xx-x)/rx, (yy-y)/ry))/.12, 0, 1))
    k = k*(1-keep[..., None]); o = c*(1-k)+new*k
    skin = np.clip((warm-.15)/.06, 0, 1)*(1-sash)
    ft = np.zeros((h*Z, w*Z, 4), np.float32); a2 = al.copy()
    for (a, b, e, g), dx, dy in d['feet']:                       # small feet, close under the hem
        m = np.zeros_like(al); m[b*Z:min(h, g)*Z, a*Z:min(w, e)*Z] = 1; m *= skin*(al > .3); mm = np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32)/255*np.clip(1-(robe > .5)*(grey > .5), 0, 1); a2 = a2*(1-np.clip(mm*1.3, 0, 1))
        q = np.dstack([o, m*al]); q = np.roll(np.roll(q, dx*Z, 1), dy*Z, 0); s = q[..., 3:]; ft[..., :3] = ft[..., :3]*(1-s)+q[..., :3]*s; ft[..., 3] = np.maximum(ft[..., 3], q[..., 3])
    sh = np.asarray(Image.fromarray((a2*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4*Z)), np.float32)/255; ft[..., :3] *= (1-.42*sh[..., None]*np.array([.6, .9, .7]))
    s = a2[..., None]; rgb = o*s+ft[..., :3]*ft[..., 3:]*(1-s); a = a2+ft[..., 3]*(1-a2); rgb /= np.maximum(a[..., None], 1e-3)
    Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1)*255+.5).astype(np.uint8), 'RGBA').save(os.path.join(R, 'poses', 'angel-%s.png' % n)); return n
EYES = {'wave': [(89,158,20,22),(146,141,20,21),(121,178,15,13),(135,109,14,7)], 'reach': [(187,157,23,22),(241,147,16,20),(223,184,14,12),(238,116,11,6)],
 'star': [(154,152,21,21),(212,137,18,19),(192,176,14,12),(209,109,13,6),(158,120,8,5)], 'cheer': [(168,147,21,20),(224,133,18,19),(203,170,15,13),(217,104,13,6),(166,113,8,5)]}
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    print(list(ProcessPoolExecutor(4).map(make, A)))
