"""Mini-me's on-screen height per frame (top of the paper crown to his soles), measured inside his own column so the
emperor and the dreidel don't count. (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import sys, json, glob, numpy as np
from PIL import Image
from scipy.ndimage import label, binary_closing
from multiprocessing import Pool

def meas(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    H = a.shape[0]
    fg = (g - np.maximum(r, b)) < 60
    gold = (r > 170) & (g > 120) & (g < r) & (b < 0.55 * g); gold[int(H * .62):] = False
    gold = binary_closing(gold, iterations=3)
    lab, n = label(gold)
    if n == 0: return None
    sz = np.bincount(lab.ravel()); sz[0] = 0; i = sz.argmax()
    if sz[i] < 3000: return None
    ys, xs = np.where(lab == i); cx = xs.mean(); w = np.ptp(xs)
    x0, x1 = int(max(0, cx - 1.3 * w)), int(min(a.shape[1], cx + 1.3 * w))
    col = fg[:, x0:x1]
    cnt = col.sum(1); rows = np.where(cnt >= 6)[0]
    top = int(rows.min())
    dark = ((a.max(-1) < 90) & fg)[:, x0:x1]
    dr = np.where(dark.sum(1) >= 20)[0]
    sole = int(dr.max())
    return [sole - top, float(cx), top, sole]

def one(p): return p.split('/')[-1], meas(p)

if __name__ == '__main__':
    t = sys.argv[1]
    with Pool(2) as pl: r = dict(pl.map(one, sorted(glob.glob('f/%s/*.png' % t))))
    json.dump(r, open('figh_%s.json' % t, 'w'))
    for k in sorted(r)[::12]: print(k, r[k])
