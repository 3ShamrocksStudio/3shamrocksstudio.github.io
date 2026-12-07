"""Audit the rendered loop: every 0.5 s frame on contact sheets, plus numeric checks for jumps (alpha overlap and
centroid shift between consecutive frames, incl. the loop seam) and for anything touching the canvas edge at full
opacity (= cropped). (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import glob, sys, numpy as np
from PIL import Image, ImageDraw
fr = sorted(glob.glob('out/*.png')); N = len(fr)
def A(i): return np.asarray(Image.open(fr[i % N]).reduce(4))[..., 3].astype(np.float32) / 255
worst = []
prev = A(N - 1)
for i in range(N):
    a = A(i)
    inter = np.minimum(a, prev).sum(); uni = np.maximum(a, prev).sum() + 1e-6
    ys, xs = np.nonzero(a > .5); pys, pxs = np.nonzero(prev > .5)
    d = np.hypot(xs.mean() - pxs.mean(), ys.mean() - pys.mean()) * 4 if len(xs) and len(pxs) else 0
    worst.append((inter / uni, d, i))
    prev = a
worst.sort()
print('frames', N, 'seconds', N / 24)
print('lowest frame-to-frame overlap (iou, centroid shift px, frame):', [(round(w, 3), round(d, 1), i) for w, d, i in worst[:8]])
print('largest centroid shifts:', sorted([(round(d, 1), i) for w, d, i in worst], reverse=True)[:8])
# edge check at full res
bad = []
for i in range(0, N, 3):
    al = np.asarray(Image.open(fr[i]))[..., 3]
    e = max(al[0].max(), al[-1].max(), al[:, 0].max(), al[:, -1].max())
    if e > 40: bad.append((i, int(e)))
print('frames with opaque pixels on the canvas border:', bad[:20])
# sheets: every 0.5 s
step = 12; idx = list(range(0, N, step))
for s0 in range(0, len(idx), 14):
    part = idx[s0:s0 + 14]
    W = Image.new('RGB', (180 * 7, 268 * 2), (28, 28, 36))
    for j, i in enumerate(part):
        im = Image.open(fr[i]); bg = Image.new('RGBA', im.size, (28, 28, 36, 255)); bg.alpha_composite(im)
        t = bg.convert('RGB').resize((180, 268)); ImageDraw.Draw(t).text((4, 4), '%.1fs' % (i / 24), fill=(255, 255, 0))
        W.paste(t, (180 * (j % 7), 268 * (j // 7)))
    W.save('sheet_%02d.png' % (s0 // 14))
print('sheets', (len(idx) + 13) // 14)
