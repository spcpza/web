#!/usr/bin/env python3
# gen/free/newbook.py — write newbook.html (preview.balthazar.sh/newbook): the whole book in the new hand.
# The words, verses, story card, cover title, dots and arrows are COPIED from index.html, never retyped;
# only the pictures change. Pictures: attic/free-book/ (gen/free/exportbook.sh), added by gen/preview-deploy.sh.
import re, os, json, hashlib, colorsys, html as H
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); ART = R + '/attic/free-book'
ALT = [
 "The child in blue stands on a flowering hill at night, seen from behind, one hand lifted. In it he holds the end of a thread of light that comes winding out of the heart of a great golden light.",
 "A burst of white and gold light breaks open over a dark, heaving sea.",
 "The first morning. The Light, a person made only of light, stands on a shore of new flowers with both arms lifted, and the colours of dawn pour into the night sky.",
 "Two great hands of light, held out together among the stars. On them the child, just made, laughs with his arms wide open.",
 "In a green valley with a stream and sheep the Light lifts the child high over His head. The child spreads his arms and laughs.",
 "At dusk the child walks away down the road. Behind, the Light still holds out His arm.",
 "The child hides behind a dark bush, hands at his chin, eyes wide. Behind him the Light walks through the garden, looking.",
 "The child walks alone through a grey-violet waste under the moon, among bare trees, then stops and wipes away a tear.",
 "A whirlwind has caught up the child and some sheep. The Light stands on the ground, holding him by a golden string.",
 "A deep dark gorge. A gold path zigzags down from a bright slit of sky. The Light walks all the way down it, kneels in front of the child and takes him by the hands.",
 "The child stands with his arms out at the very edge of a wide gulf, so deep that the river at the foot of its cliffs is a thread. The Father's house shines on the far side.",
 "Plank by plank a golden cross lays itself across the gulf as a bridge. The Light leads the child over it by the hand, toward the Father's house.",
 "The night sky spirals down onto the Light on the cross. The child in blue kneels at His feet, seen from behind. Far away one little house is lit.",
 "Night. A great round stone closes the tomb in the hill. The child kneels in front of it and cries into his hands.",
 "Morning. The stone rolls away and the Light steps out of the open tomb, His arms lifted high. Flowers spread over the ground. The child comes running.",
 "The Light comes running down the road from the Father's house, all the way to the child, with both arms out. The child laughs and jumps, arms open.",
 "The child stands before the Father's house, smiling, both hands open. In the sky little angels with golden sashes and wide white wings wave.",
 "Night outside, gold inside. Through a great arched door the Light walks in, with the child riding on His shoulders, laughing, arms in the air.",
 "Before snow-white hills two great hands of light pour down a shower of light over the child, who lifts both hands up into it. The last of the red washes away.",
 "The child stands in a field of flowers and blossom trees, eyes closed, with a light shining in his chest.",
 "The child kneels in a ploughed field and puts seed into the ground, under a great golden sun.",
 "The child sits under an apple tree, breaks a loaf of bread and holds out half. Sheep graze close by.",
 "Rain and a whirling sky. The child stands on a great rock in the sea, among high waves, lit all round.",
 "On a hill path the child slips. Two friends, one on each side, hold him by the hands.",
 "Night. Four children sit round a fire. They hold out their hands to the warmth and to each other.",
 "The child kneels at night in a dark blue room, eyes closed. The Light kneels beside him and reaches out His arms to him.",
 "The Light stands with open arms, filling a sky of turning colours. In His hands and feet are the marks of the nails.",
 "The Light opens a great door onto a sunrise. A river runs out through it. In front of the door the child looks at you and shows you the way in.",
 "The child walks up the road by night, looking back at a friend whose hand he holds, and points on toward the shining house.",
 "Night. The child holds a small light in his hands, and a friend holds out both hands to take it.",
 "The Light comes in the sky with a rainbow and four little angels with wide white wings. On the hill the children lift up their arms to Him.",
 "Before the Father's house the Light stands among the children with His arms round them. The child in blue is laughing.",
 "The child walks along a bright road, holding the hand of the Light. The same thread of light runs down out of a great golden light to where their hands meet.",
]
TOP = {1: .10, 5: .085, 13: .16, 31: .195, 32: .185, 33: .19}   # tall pictures: how far down the top may be cut
# a phone held sideways shows only two thirds of the height of a wide picture: how far down it begins on each page, so that faces and what they do are in it
LOW = dict(zip(range(1, 34), (.20, .18, .16, .12, .08, .11, .24, .24, .08, .25, .22, .15, .13, .20, .16, .20, .18, .14, .20, .19, .25, .24, .15, .20, .25, .26, .07, .24, .25, .25, .10, .25, .22)))
def one(f):
    im = Image.open(f).convert('RGB').resize((48, 96 if 'portrait' in f else 30)); px = list(im.getdata()); n = len(px)
    avg = tuple(sum(p[i] for p in px)//n for i in range(3))
    w = [(max(p)-min(p)+20)*(max(p)+30) for p in px]; s = sum(w); c = [sum(p[i]*k for p, k in zip(px, w))/s/255 for i in range(3)]   # colour of its strongest paint
    h, l, sa = colorsys.rgb_to_hls(*c); r = colorsys.hls_to_rgb(h, .40+.45*l, min(1, sa*1.25))
    return avg, '#%02x%02x%02x' % tuple(int(v*255) for v in r), hashlib.md5(open(f, 'rb').read()).hexdigest()
# how light the painting is where the words stand, at its lightest: some scenes begin at night and end in the morning, and the words must stand in both
def lit(f):
    b = (.04, .72, .96, .96) if 'portrait' in f else (.06, .52, .50, .95); v = []
    for e in ('.webp', '-end.webp'):
        im = Image.open(f[:-5] + e).convert('L'); w, h = im.size; px = list(im.crop((int(b[0]*w), int(b[1]*h), int(b[2]*w), int(b[3]*h))).resize((24, 24), Image.BOX).getdata()); v.append(sum(px) / len(px) / 255)
    return '%.2f' % max(v) + ('n' if v[0] < .72 * max(v) else '')                                     # n = it begins in the dark
# the corner where the plain words stand (?plain): its own colour, deepened, and how much of it white letters need to be read. A dark sky is hardly touched, a white one goes to evening
SOFT = {(6, True): .34, (7, False): .30, (19, False): .14}      # He stands close to the words here: the dark stays off Him, the letters' own shadow is enough
def sky(f):
    b = (.05, .06, .86, .24) if 'portrait' in f else (.03, .17, .37, .56); P = []
    for e in ('.webp', '-end.webp'):
        im = Image.open(f[:-5] + e).convert('RGB'); w, h = im.size; P.append(list(im.crop((int(b[0]*w), int(b[1]*h), int(b[2]*w), int(b[3]*h))).resize((40, 24), Image.BOX).getdata()))
    lu = lambda q: (.2126*q[0] + .7152*q[1] + .0722*q[2]) / 255; top = max(sorted(map(lu, q))[int(len(q)*.93)] for q in P)
    c = [sum(p[k]*(max(p)-min(p)+12) for q in P for p in q) / sum(max(p)-min(p)+12 for q in P for p in q) / 255 for k in range(3)]; h, l, sa = colorsys.rgb_to_hls(*c)
    n = int(os.path.basename(f)[:2]); up = 'portrait' in f; h *= 360
    if n == 19 and up: h = 222                                                                      # white water and white beams: evening blue
    elif 28 < h < (75 if up else 58): h = 20                                                        # yellow only goes to mud when it darkens; a golden sky goes to amber, as at sunset
    elif h <= 28 or h > 345: h = 14 if sa > .45 else 285
    d = colorsys.hls_to_rgb(h / 360, .17 if 15 < h < 200 else .20, .74 if h < 60 else .52 if h < 180 else .66); k = lu([v*255 for v in d]); a = max(.16, min(.74, (top - .41) / max(.05, top - k)))
    if (n, up) in SOFT: a = SOFT[n, up]
    return 'rgba(%d,%d,%d,%.2f)' % (*[round(v*255) for v in d], a)
def main():
    JS = '\n'.join(open(R + '/gen/free/' + k, encoding='utf8').read() for k in ('light.js', 'flora.js', 'scenes.js', 'stage.js', 'letters.js', 'reader.js')).replace('const POSE=', 'const POSE=window.POSE=')
    s = open(R + '/index.html', encoding='utf8').read()
    fs = [f'{ART}/{i+1:02d}-{k}.webp' for k in ('portrait', 'land') for i in range(33)]
    with ProcessPoolExecutor(6) as e: C = list(e.map(one, fs)); INK = list(e.map(lit, fs)); SKY = list(e.map(sky, fs)); E = list(e.map(one, [f[:-5] + '-end.webp' for f in fs[:33]]))      # the colour of a page is the colour it ends in
    v = hashlib.md5(''.join(c[2] for c in C).encode() + open(__file__, 'rb').read() + b''.join(open(f[:-5] + k, 'rb').read() for f in fs if os.path.exists(f[:-5] + '.json') for k in ('-sky.webp', '-bg.webp', '-ob.webp', '.bin', '.json')) + JS.encode()).hexdigest()[:8]
    def sub(p, r, t, n=1, fl=re.S):
        t, k = re.subn(p, lambda m: r, t, flags=fl); assert (k == n) if n else k, (p, k); return t
    s = sub(r'<script type="application/ld\+json">.*?</script>\s*', '', s)
    s = sub(r'\s*<link rel="canonical"[^>]*>', '', s); s = sub(r'\s*<meta (?:property="og:|name="twitter:)[^>]*>', '', s, 0); s = sub(r'\s*<meta name="description"[^>]*>', '', s)
    s = sub(r'<title>.*?</title>', '<title>Alpha and Omega — the new hand (preview)</title>\n  <meta name="robots" content="noindex, nofollow">', s)
    s = sub(r'<html lang="en" data-scene data-ep="1"', '<html lang="en"', s)
    # Dec 30: a tap on the story card turns the story, as always; a tap on the picture wakes the picture (scenes.js, 'the picture answers')
    a, b = "var p = pages[pageIndex()]; if (p && story.indexOf(p) >= 0) advance(p);", "var p = pages[pageIndex()], c = p && p.querySelector(p.classList.contains('card-open') ? '.text' : '.card-tab'), r = c && c.getBoundingClientRect(), m = p && p.classList.contains('card-open') ? 6 : 26; var on = r && r.width && e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; if (!on && window.TOUCH && TOUCH(e.clientX, e.clientY)) return; if (p && story.indexOf(p) >= 0) advance(p);"
    assert s.count(a) == 1; s = s.replace(a, b)
    s = sub(r'<a href="/" class="on">', '<a href="/newbook" class="on">', s)
    s = re.sub(r'<!--.*?-->\s*', '', s[:s.index('<body>')], flags=re.S) + re.sub(r'<!--.*?-->\s*', '', s[s.index('<body>'):], flags=re.S)
    k = [-1]
    def sec(m):
        k[0] += 1; i = k[0]; t = m.group(0); a = C[i][0]; top = ' data-top="%s"' % TOP[i+1] if i+1 in TOP else ''
        t = re.sub(r'<section class="(page[^"]*)"[^>]*>', lambda q: f'<section class="{q.group(1)}" data-n="{i+1:02d}"{top} data-low="{LOW[i+1]}" data-lit="{INK[i]} {INK[i+33]}" style="background:rgb{a};--su:{SKY[i]};--sl:{SKY[i+33]}">'.replace(', ', ','), t, count=1)
        t, c1 = re.subn(r'<picture>.*?</picture>', lambda q: f'<img class="art" alt="{H.escape(ALT[i])}">', t, flags=re.S); assert c1 == 1, i
        return re.sub(r'\s*<canvas[^>]*></canvas>', '', t)
    s = re.sub(r'<section class="page.*?</section>', sec, s, flags=re.S); assert k[0] == 32
    s = sub(r"var PAGE_LIGHT = \[.*?\];", 'var PAGE_LIGHT = ' + json.dumps([c[1] for c in E]) + ';', s)
    i = s.index('<script src="/engine/character.min.js')                       # everything after the book's own script belonged to the old plates
    j = s.rindex('</script>', 0, i); last = s.rindex('<script>', 0, j)         # the live-word canvas
    s = s[:last] + '<script>\nvar ART_V = "' + v + '";\n' + JS + '</script>\n<script src="/compare-bar.js"></script>\n</body>\n</html>\n'
    s = sub(r'\n  </style>\s*</head>|\n  </style>(?=.*?</head>)', '\n' + open(R + '/gen/free/reader.css', encoding='utf8').read() + '  </style>', s)
    if '</head>' not in s: s = s.replace('<body>', '</head>\n<body>', 1)
    open(R + '/newbook.html', 'w', encoding='utf8').write(s)
    # the promise: not one word differs from the book
    tx = lambda t: [re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', m)).strip() for m in re.findall(r'<p class="(?:line|verse)".*?</p>|<div class="card-story".*?</div>|<h1>.*?</h1>|<div class="sub">.*?</div>', t, flags=re.S)]
    a, b = tx(open(R + '/index.html', encoding='utf8').read()), tx(s); assert a == b and len(a) > 60, (len(a), len(b))
    print('newbook.html', len(s)//1024, 'KB ·', len(a), 'pieces of text identical to the book · art', v)
if __name__ == '__main__': main()
