#!/usr/bin/env python3
# gen/free/newbook.py — write newbook.html (preview.balthazar.sh/newbook): the whole book in the new hand.
# The words, verses, story card, cover title, dots and arrows are COPIED from index.html, never retyped;
# only the pictures change. Pictures: attic/free-book/ (gen/free/exportbook.sh), added by gen/preview-deploy.sh.
import re, os, json, hashlib, colorsys, html as H
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); ART = R + '/attic/free-book'
ALT = [
 "The child in blue stands on a flowering hill at night, seen from behind, one hand lifted. In it he holds the end of a scarlet thread that winds up and round into a great golden light.",
 "A burst of white and gold light breaks open over a dark, still sea.",
 "The first morning. The Light, a person made only of light, stands on a shore of new flowers with both arms lifted, and the colours of dawn pour into the night sky.",
 "Two great hands of light, cupped together among the stars. In them sits the child, just made, arms open, looking up.",
 "In a green valley with a stream and sheep the Light lifts the child high over His head. The child spreads his arms and laughs.",
 "At dusk the child walks away down the road. Behind, the Light still holds out His arm.",
 "The child hides behind a dark bush, hands at his chin, eyes wide. Behind him the Light walks through the garden, looking.",
 "The child stands alone in a grey-violet waste under the moon, hugging himself against the cold, among bare trees.",
 "A whirlwind has caught up the child and some sheep. The Light stands on the ground, holding him by a golden string.",
 "A deep dark gorge. A gold path zigzags down from a bright slit of sky. At the bottom the child sits on the ground and lifts both arms, and the Light kneels and takes his hands.",
 "The child stands with his arms out at the very edge of a wide dark gulf. The Father's house shines on the far side.",
 "A golden cross lies across the gulf as a bridge. The Light leads the child over it by the hand, toward the Father's house.",
 "The night sky spirals down onto the Light on the cross. The child in blue kneels at His feet, one hand on the wood. Far away one little house is lit.",
 "Night. A great round stone closes the tomb in the hill. The child leans against it with both hands.",
 "Morning. The stone is rolled away and the Light stands before the open tomb with His arms lifted high. The child leaps for joy.",
 "The child has fallen to his knees at the side of the road and stretches out one hand. The Light runs down to him from the Father's house with both arms out.",
 "The child stands before the Father's house, eyes closed, both hands open, with a light resting in each. Two little angels wave.",
 "Night outside, gold inside. Through a great arched door the Light walks in, with the child riding on His shoulders, laughing, arms in the air.",
 "Two great hands of light pour down a shower of light over the child, who dances and laughs in the water. The last of the red washes away.",
 "The child floats above a field of flowers and blossom trees, arms open, eyes closed, with a light shining in his chest.",
 "The child strides along a ploughed field and throws out seed in a wide curve, under a great golden sun.",
 "The child sits cross-legged under an apple tree with a big loaf of bread in his arms. Sheep graze close by.",
 "Rain and a whirling sky. The child stands with his feet apart and his arms out on a great rock in the sea, lit all round.",
 "On a steep hill the child slips. One friend above holds his hand and pulls; another pushes from behind.",
 "Night. Four children sit round a fire. The child in blue holds out a loaf of bread to a friend.",
 "The child kneels at night in a dark blue room with his hands together. The Light kneels beside him and puts His arms round him.",
 "The Light stands with open arms, filling a sky of turning colours. In His hands and feet are the marks of the nails.",
 "The Light holds open a great door onto a sunrise. A river runs out through it. On the other side of the door the child waves to you to come.",
 "The child walks up the road by night, looking back at a friend whose hand he holds, and points on toward the shining house.",
 "Night. The child holds out a small burning candle, and a friend lights another from it.",
 "The Light comes in the sky with a rainbow and two little angels. On the hill the children lift up their arms to Him.",
 "Before the Father's house the Light and the children dance in a ring, hand in hand. The child in blue is laughing.",
 "The child skips along a bright road, holding the hand of the Light. The scarlet thread runs down out of a great golden light to where their hands meet.",
]
TOP = {1: .10, 13: .16, 31: .195, 32: .185, 33: .19}   # tall pictures: how far down the top may be cut
def one(f):
    im = Image.open(f).convert('RGB').resize((48, 96 if 'portrait' in f else 30)); px = list(im.getdata()); n = len(px)
    avg = tuple(sum(p[i] for p in px)//n for i in range(3))
    w = [(max(p)-min(p)+20)*(max(p)+30) for p in px]; s = sum(w); c = [sum(p[i]*k for p, k in zip(px, w))/s/255 for i in range(3)]   # colour of its strongest paint
    h, l, sa = colorsys.rgb_to_hls(*c); r = colorsys.hls_to_rgb(h, .40+.45*l, min(1, sa*1.25))
    return avg, '#%02x%02x%02x' % tuple(int(v*255) for v in r), hashlib.md5(open(f, 'rb').read()).hexdigest()
def main():
    s = open(R + '/index.html', encoding='utf8').read()
    fs = [f'{ART}/{i+1:02d}-{k}.webp' for k in ('portrait', 'land') for i in range(33)]
    with ProcessPoolExecutor(6) as e: C = list(e.map(one, fs))
    v = hashlib.md5(''.join(c[2] for c in C).encode() + open(__file__, 'rb').read() + b''.join(open(f[:-5] + k, 'rb').read() for f in fs if os.path.exists(f[:-5] + '.json') for k in ('-bg.webp', '-ob.webp', '.json'))).hexdigest()[:8]
    def sub(p, r, t, n=1, fl=re.S):
        t, k = re.subn(p, lambda m: r, t, flags=fl); assert (k == n) if n else k, (p, k); return t
    s = sub(r'<script type="application/ld\+json">.*?</script>\s*', '', s)
    s = sub(r'\s*<link rel="canonical"[^>]*>', '', s); s = sub(r'\s*<meta (?:property="og:|name="twitter:)[^>]*>', '', s, 0); s = sub(r'\s*<meta name="description"[^>]*>', '', s)
    s = sub(r'<title>.*?</title>', '<title>Alpha and Omega — the new hand (preview)</title>\n  <meta name="robots" content="noindex, nofollow">', s)
    s = sub(r'<html lang="en" data-scene data-ep="1"', '<html lang="en"', s)
    s = sub(r'<a href="/" class="on">', '<a href="/newbook" class="on">', s)
    s = re.sub(r'<!--.*?-->\s*', '', s[:s.index('<body>')], flags=re.S) + re.sub(r'<!--.*?-->\s*', '', s[s.index('<body>'):], flags=re.S)
    k = [-1]
    def sec(m):
        k[0] += 1; i = k[0]; t = m.group(0); a = C[i][0]; top = ' data-top="%s"' % TOP[i+1] if i+1 in TOP else ''
        t = re.sub(r'<section class="(page[^"]*)"[^>]*>', lambda q: f'<section class="{q.group(1)}" data-n="{i+1:02d}"{top} style="background:rgb{a}">'.replace(', ', ','), t, count=1)
        t, c1 = re.subn(r'<picture>.*?</picture>', lambda q: f'<img class="art" alt="{H.escape(ALT[i])}">', t, flags=re.S); assert c1 == 1, i
        return re.sub(r'\s*<canvas[^>]*></canvas>', '', t)
    s = re.sub(r'<section class="page.*?</section>', sec, s, flags=re.S); assert k[0] == 32
    s = sub(r"var PAGE_LIGHT = \[.*?\];", 'var PAGE_LIGHT = ' + json.dumps([c[1] for c in C[:33]]) + ';', s)
    i = s.index('<script src="/engine/character.min.js')                       # everything after the book's own script belonged to the old plates
    j = s.rindex('</script>', 0, i); last = s.rindex('<script>', 0, j)         # the live-word canvas
    s = s[:last] + '<script>\nvar ART_V = "' + v + '";\n' + open(R + '/gen/free/reader.js', encoding='utf8').read() + '</script>\n<script src="/compare-bar.js"></script>\n</body>\n</html>\n'
    s = sub(r'\n  </style>\s*</head>|\n  </style>(?=.*?</head>)', '\n' + open(R + '/gen/free/reader.css', encoding='utf8').read() + '  </style>', s)
    if '</head>' not in s: s = s.replace('<body>', '</head>\n<body>', 1)
    open(R + '/newbook.html', 'w', encoding='utf8').write(s)
    # the promise: not one word differs from the book
    tx = lambda t: [re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', m)).strip() for m in re.findall(r'<p class="(?:line|verse)".*?</p>|<div class="card-story".*?</div>|<h1>.*?</h1>|<div class="sub">.*?</div>', t, flags=re.S)]
    a, b = tx(open(R + '/index.html', encoding='utf8').read()), tx(s); assert a == b and len(a) > 60, (len(a), len(b))
    print('newbook.html', len(s)//1024, 'KB ·', len(a), 'pieces of text identical to the book · art', v)
if __name__ == '__main__': main()
