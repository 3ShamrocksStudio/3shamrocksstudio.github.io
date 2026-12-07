"""Measure Grok's slow camera push-in per take frame: crown top, sole line and shoe centre (green-screen mask).
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import numpy as np, json
from PIL import Image
out = {}
for n in list(range(1, 117)) + list(range(167, 360)):
    a = np.asarray(Image.open('f/%04d.png' % n).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = (g - np.maximum(r, b) < 40)
    cnt = fg.sum(1)
    top = int(np.where(cnt >= 3)[0].min())
    bot = int(np.where(cnt >= 25)[0].max())
    sh = fg[bot - 40:bot - 5]; xs = np.where(sh.any(0))[0]
    out[n] = [top, bot, float((xs.min() + xs.max()) / 2)]
json.dump(out, open('measure.json', 'w'))
for n in [1, 60, 116, 167, 200, 260, 300, 359]: print(n, out[n])
