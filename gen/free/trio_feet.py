# gen/free/trio_feet.py — page 24 (his 23): the friend in the dark blue hoodie has white feet, and the scissors took them for paper (Dec 29, Fred: "the character in the blue hoodie does not have legs").
# His own drawing stays as it is. This copy gives the friend the feet Fred drew for the green one, mirrored, in the white of the friend's own hands. python3 trio_feet.py → chibi/trio.png
import os, numpy as np
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); a = Image.open(os.path.join(R, '../../cast/kid-trio.webp')).convert('RGBA'); A = np.asarray(a).astype(float); H, W = A.shape[:2]
r, g, b, al = [A[..., i] for i in range(4)]
skin = (al > 40) & (r > 90) & (r > g * 1.08) & (g > b * 1.02) & (np.arange(H)[:, None] > 900) & (np.arange(W)[None] > 670)   # the green friend's feet with their ink
def foot(x0, x1):
    m = np.zeros((H, W)); m[:, x0:x1] = skin[:, x0:x1]; m = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3)); m = np.minimum(np.asarray(m).astype(float), al) ; m[(g > r * 1.02)] = 0
    ys, xs = np.nonzero(m > 60); box = (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3); L = (r * .3 + g * .59 + b * .11); t = np.percentile(L[m > 200], 80); v = np.clip(L / t, 0, 1.06) ** 1.05
    c = np.stack([np.clip(v * q, 0, 255) for q in (236, 230, 228)] + [m], -1).astype('uint8'); return Image.fromarray(c).crop(box).transpose(Image.FLIP_LEFT_RIGHT)
back = foot(835, 960); front = back.resize((int(back.width * .92), int(back.height * .96)), Image.LANCZOS).rotate(7, Image.BICUBIC, expand=True)   # the other of the green friend's feet is half hidden
body = A.copy(); x, y = np.meshgrid(np.arange(W), np.arange(H)); pale = (np.abs(r - b) < 45) & (r > 110) & (al > 0) | (al < 250) & (y > 950); body[(x < 352) & (y > 900) & pale & ~((b > r * 1.35) & (al > 120))] = 0   # the slivers go
out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
def put(f, cx, foot_y, top_y):   # the foot, and the leg above it going on up behind the hem
    q = Image.new('RGBA', (W, H), (0, 0, 0, 0)); q.paste(f, (int(cx - f.width / 2), foot_y - f.height)); row = f.crop((0, 14, f.width, 16)).resize((f.width, max(1, foot_y - f.height + 14 - top_y))); q.paste(row, (int(cx - f.width / 2), top_y)); out.alpha_composite(q)
put(back, 128, 1016, 940); put(front, 306, 996, 915); out.alpha_composite(Image.fromarray(body.astype('uint8'))); os.makedirs(os.path.join(R, 'chibi'), exist_ok=True); out.save(os.path.join(R, 'chibi/trio.png'))
