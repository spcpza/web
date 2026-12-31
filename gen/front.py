#!/usr/bin/env python3
# gen/front.py <snapshot dir> — used by live-deploy.sh and preview-deploy.sh, on the SNAPSHOT only:
#   /       the book in the new hand (newbook.html)      (Dec 31, Fred: "get it ready for the main site")
#   /first  the first book, just as it was (index.html), for whoever wants it; search engines are told of / only
# The words of both stay in ONE place, index.html: newbook.py copies them from there and checks that not one differs.
import sys, os, re, shutil
S = sys.argv[1]; p = lambda f: os.path.join(S, f)
s = open(p('index.html'), encoding='utf8').read(); n = open(p('newbook.html'), encoding='utf8').read()
assert "data-scene" in s[:300] and 'canvas.free' in n, 'these are not the two books'
s, k = re.subn(r'<!-- AGENT-LD:start -->.*?<!-- AGENT-LD:end -->\s*', '', s, flags=re.S); assert k == 1
s, k = re.subn(r'<link rel="canonical"[^>]*>', '<meta name="robots" content="noindex, follow">', s); assert k == 1
s, k = re.subn(r'<a href="/" class="on">', '<a href="/first" class="on">', s); assert k == 1
open(p('first.html'), 'w', encoding='utf8').write(s)
shutil.copyfile(p('newbook.html'), p('index.html'))
if '--keep' not in sys.argv: os.remove(p('newbook.html'))          # the preview keeps its old address too
print('front page: the new hand ·', len(n) // 1024, 'KB · the first book is at /first')
