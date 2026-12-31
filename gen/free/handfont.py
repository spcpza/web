#!/usr/bin/env python3
# gen/free/handfont.py : the brush letters of letters.js as a real font, gen/free/hand.woff2 (carried inside newbook.html, so the words are there at once; Dec 30, Fred: "the hand painted letters look more hand made than the text we have now… do the hand painted
# letters but make it legible"). A font stays sharp at every size, can be read aloud and copied, and takes the same thin border. Every letter is drawn three times, never quite alike, and
# the three take turns (the feature calt), as they would under a hand. Heavy going down, light going up, a round brush.
import json, math, os, subprocess, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.ttLib.tables import ttProgram
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); OUT = sys.argv[1] if len(sys.argv) > 1 else R + '/gen/free/hand.woff2'
G = json.loads(subprocess.check_output(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8').replace('return { row: row','return { G: G, row: row');console.log(JSON.stringify(new Function(s+';return LETTERS.G')()))", R + '/gen/free/letters.js']))
U, B = 440, float(os.environ.get('B', .240))                       # a small letter is 440 high in an em of 1000; the brush is this wide (1 = a small letter)
SP = .56
ROUND_L, ROUND_R, OPEN_L, OPEN_R = set('acdegoqCGOQ069'), set('bopODQ0'), set('vwyTVWYxjA'), set('rftvwykcezxTVWYLKFPEsC?')
hsh = lambda n: (lambda q: q - math.floor(q) - .5)(math.sin(n * 127.1 + 31.7) * 43758.5453)

def outline(P, pen, seed=0):                                                # one pull of the brush → one closed line round it; every point is a soft one, so the edge has no corners
    L = sum(math.dist(P[i], P[i - 1]) for i in range(1, len(P)))
    if L < .1: r = pen * .70; x, y = P[0]; return [[(x + r * math.cos(-a * math.pi / 4) * 1.06, y + r * math.sin(-a * math.pi / 4) * 1.06) for a in range(8)]]
    S, cut = [P[0]], []                                              # even steps; where it turns sharply the brush is set down again
    parts, cur = [], [P[0]]
    for i in range(1, len(P)):
        cur.append(P[i])
        if i < len(P) - 1:
            a = math.atan2(P[i][1] - P[i-1][1], P[i][0] - P[i-1][0]); b = math.atan2(P[i+1][1] - P[i][1], P[i+1][0] - P[i][0]); d = abs((b - a + math.pi) % (2 * math.pi) - math.pi)
            if d > .75: parts.append(cur); cur = [P[i]]
    parts.append(cur); out = []; gone = 0
    for Q in parts:
        l = sum(math.dist(Q[i], Q[i - 1]) for i in range(1, len(Q))); n = max(3, round(l / .13)); T = []; k = 1; at = 0
        for i in range(n + 1):
            want = l * i / n
            while k < len(Q) - 1 and at + math.dist(Q[k], Q[k-1]) < want: at += math.dist(Q[k], Q[k-1]); k += 1
            d = math.dist(Q[k], Q[k-1]) or 1; f = min(1, (want - at) / d); T.append((Q[k-1][0] + (Q[k][0] - Q[k-1][0]) * f, Q[k-1][1] + (Q[k][1] - Q[k-1][1]) * f))
        A, Z = [], []
        for i, (x, y) in enumerate(T):
            a, b = T[max(0, i - 1)], T[min(n, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; dx /= d; dy /= d; v = (gone + l * i / n) / L
            r = pen / 2 * (.90 - .19 * dy + .17 * math.sin(math.pi * min(1, v * 1.25)) - .30 * max(0, v - .72) / .28 + .05 * math.sin(v * 9 + seed))
            if i == 0: A += [(x - dx * r * .95 - dy * r * .5, y - dy * r * .95 + dx * r * .5)]; s0 = (x - dx * r * .95 + dy * r * .5, y - dy * r * .95 - dx * r * .5)
            A.append((x - dy * r, y + dx * r)); Z.append((x + dy * r, y - dx * r))
            if i == n: A += [(x + dx * r * .95 - dy * r * .5, y + dy * r * .95 + dx * r * .5), (x + dx * r * .95 + dy * r * .5, y + dy * r * .95 - dx * r * .5)]
        out.append(A + Z[::-1] + [s0]); gone += l
    return out

def draw(c, k):
    q = G[c]; w = q['w']; o = ord(c); lb = .135 - (.045 if c in ROUND_L else .075 if c in OPEN_L else 0); rb = .135 - (.045 if c in ROUND_R else .085 if c in OPEN_R else 0)
    if c in '.,:;!?…': lb += .02
    turn = [.004, .042, -.036][k] + hsh(o + k * 7) * .026; dy = [0, .032, -.030][k] + hsh(o + 50 + k) * .02; sx = 1 + [0, .035, -.03][k]; pen = B * (1 + [0, .04, -.03][k] + hsh(o * 3 + k) * .06)
    if not c.isalpha(): turn *= .4; dy *= .3
    con = []
    for s, P in enumerate(q['s']):
        def at(p): x = (p[0] - w / 2) * sx; y = p[1]; return (lb + pen / 2 + w / 2 + x + (y - .5) * turn, y - x * turn + dy)
        con += outline([at(p) for p in P], pen, o + k * 3 + s)
    adv = lb + rb + pen + w; g = Glyph(); pts, ends = [], []
    for C in con: pts += [(round(x * U), round(y * U)) for x, y in C]; ends.append(len(pts) - 1)
    g.numberOfContours = len(con); g.coordinates = GlyphCoordinates(pts); g.endPtsOfContours = ends; g.flags = bytearray([0x40] + [0] * (len(pts) - 1)); g.program = ttProgram.Program(); g.program.fromBytecode(b'')
    return g, round(adv * U)

names, cmap, glyphs, met = ['.notdef', 'space', 'nbspace'], {32: 'space', 160: 'nbspace'}, {}, {}
for n in names: glyphs[n] = Glyph(); glyphs[n].numberOfContours = 0; met[n] = (round(SP * U), 0)
D = [[], [], []]
for c in G:
    if c in '↺⚿': continue
    for k in range(3 if c.isalpha() else 1):
        n = 'u%04X' % ord(c) + ('.%d' % k if k else ''); glyphs[n], a = draw(c, k); names.append(n); met[n] = (a, 0)
        if not k: cmap[ord(c)] = n
        if c.isalpha(): D[k].append(n)
f = FontBuilder(1000, isTTF=True); f.setupGlyphOrder(names); f.setupCharacterMap(cmap); f.setupGlyf(glyphs)
gl = f.font['glyf']; f.setupHorizontalMetrics({n: (met[n][0], getattr(gl[n], 'xMin', 0) or 0) for n in names}); f.setupHorizontalHeader(ascent=800, descent=-300)
f.setupNameTable({'familyName': 'Balthazar Hand', 'styleName': 'Regular'}); f.setupOS2(sTypoAscender=800, sTypoDescender=-300, sTypoLineGap=0, usWinAscent=850, usWinDescent=330, sxHeight=U, sCapHeight=round(1.6 * U)); f.setupPost()
addOpenTypeFeaturesFromString(f.font, '@a=[%s];@b=[%s];@c=[%s];feature calt{lookup turns{sub @a @a\' by @b;sub @b @a\' by @c;sub @a space @a\' by @b;sub @b space @a\' by @c;}turns;}calt;' % tuple(' '.join(d) for d in D))
f.font.flavor = 'woff2'; f.font.save(OUT); print(os.path.basename(OUT), os.path.getsize(OUT) // 1024, 'KB ·', len(names), 'letters')
