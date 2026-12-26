#!/usr/bin/env python3
# gen/free/newbook.py — write newbook.html (preview.balthazar.sh/newbook): the whole book in the new hand.
# The words, verses, story card, cover title, dots and arrows are COPIED from index.html, never retyped;
# only the pictures change. Pictures: attic/free-book/ (gen/free/exportbook.sh), added by gen/preview-deploy.sh.
import re, os, json, hashlib, colorsys, html as H
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); ART = R + '/attic/free-book'
ALT = [
 "A small child in a blue hooded robe stands on a flowering hill at night, looking up at a great golden light. The whole sky wheels round it, with one scarlet thread running through.",
 "A burst of white and gold light breaks open over a dark, still sea.",
 "The first morning. The sun rises over a quiet sea, with birds, blossom trees and a shore full of new flowers.",
 "A great arm of light reaches down out of a swirling sky. On a round hill of flowers a small child in blue reaches up to it.",
 "The Light, a person made only of light, walks hand in hand with the child through a green valley with two cottages, a stream and sheep.",
 "At dusk the child walks away down the road. The Light stands with one arm still held out.",
 "The child sits hiding in front of a dark bush. Behind, the Light walks through the garden, looking.",
 "The child stands alone in a grey-violet waste under the moon, between bare trees.",
 "A whirlwind has caught up the child and some sheep. The Light stands on the ground, holding them by a golden string.",
 "A deep dark gorge. A gold path zigzags down from a bright slit of sky. At the bottom the Light kneels and holds out both hands to the child.",
 "The child stands with open arms at the edge of a wide dark gulf. The Father's house shines on the far side.",
 "A golden cross lies across the gulf as a bridge. The Light leads the child over it by the hand, toward the Father's house.",
 "The night sky spirals down onto the Light on the cross. The child in blue kneels at His feet. Far away one little house is lit.",
 "Night. A great round stone closes the tomb in the hill. The child kneels in the grass and weeps.",
 "Morning. The stone is rolled away and the Light stands in front of the open tomb with His arms wide. The child jumps for joy.",
 "The Light runs down the road from the Father's house with both hands out. The child in blue reaches back to Him.",
 "The Father's house shines at the end of a bright road lined with flowers. Two little angels wave. The child stands before it with open arms.",
 "The Light carries the child, eyes closed and smiling, home past the Father's house.",
 "Two great hands of light pour down a shower of light over the child, who jumps for joy in the water.",
 "The child stands in a field of flowers and blossom trees, eyes closed, with a light shining in the chest.",
 "The child kneels in a ploughed field and plants a seed, under a great golden sun.",
 "The child sits under a big apple tree, eating a red apple.",
 "A storm of wind and rain over the sea. The child stands praying on a great rock, shining and safe.",
 "Three friends in hooded robes, blue, green and light blue, hold hands on a flowering path under the sun.",
 "Four friends sit round a campfire at night, by a tent, under swirling stars.",
 "A small room at night. The child kneels to pray, and the Light kneels close, with His hands on the child.",
 "The Light stands with His arms open wide. There are red wounds in His hands and feet. A rainbow swirls all round Him.",
 "The Light stands beside an open door. Through it is a bright land with a river, and the river flows out toward us.",
 "The child leads a friend by the road up to the Father's house, which shines in the night.",
 "The child holds a small candle, and its light falls on a friend. A lit town stands on a hill behind them.",
 "The Light comes down through the clouds with His arms open, over a rainbow. The child and friends lift their arms to Him.",
 "The Father's house has grown into a golden city under an emerald bow. The Light stands at the gate with open arms, and the child and friends run in.",
 "The Light and the child walk hand in hand down a flowery road, toward the great golden light where the story began.",
]
TOP = {1: .10, 9: .07, 13: .16, 27: .14, 31: .07, 32: .15, 33: .15}   # tall pictures: how far down the top may be cut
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
    v = hashlib.md5(''.join(c[2] for c in C).encode() + open(__file__, 'rb').read()).hexdigest()[:8]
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
    s = s[:last] + '<script>\nvar ART_V = "' + v + '";\n' + open(R + '/gen/free/reader.js', encoding='utf8').read() + '</script>\n</body>\n</html>\n'
    s = sub(r'\n  </style>\s*</head>|\n  </style>(?=.*?</head>)', '\n' + open(R + '/gen/free/reader.css', encoding='utf8').read() + '  </style>', s)
    if '</head>' not in s: s = s.replace('<body>', '</head>\n<body>', 1)
    open(R + '/newbook.html', 'w', encoding='utf8').write(s)
    # the promise: not one word differs from the book
    tx = lambda t: [re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', m)).strip() for m in re.findall(r'<p class="(?:line|verse)".*?</p>|<div class="card-story".*?</div>|<h1>.*?</h1>|<div class="sub">.*?</div>', t, flags=re.S)]
    a, b = tx(open(R + '/index.html', encoding='utf8').read()), tx(s); assert a == b and len(a) > 60, (len(a), len(b))
    c = open(R + '/compare.html', encoding='utf8').read(); open(R + '/compare.html', 'w', encoding='utf8').write(sub(r"var V = '[0-9a-f]*';", f"var V = '{v}';", c))   # /compare shows three of the same pictures
    print('newbook.html', len(s)//1024, 'KB ·', len(a), 'pieces of text identical to the book · art', v)
if __name__ == '__main__': main()
