"""Ground anchor inside Mini-me's own column (the emperor and the dreidel share the floor in take 4).
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import sys, json, glob, numpy as np
from PIL import Image
from multiprocessing import Pool
F = json.load(open('figh_t4.json'))

def one(p):
    k = p.split('/')[-1]; m = F.get(k)
    if not m: return k, None
    a = np.asarray(Image.open(p).convert('RGB')).astype(int)
    fg = (a[..., 1] - np.maximum(a[..., 0], a[..., 2])) < 60
    dark = (a.max(-1) < 90) & fg
    h = m[0]; cx = m[1]; x0, x1 = int(cx - 0.17 * h), int(cx + 0.17 * h)
    d = np.zeros_like(dark); d[:, max(0, x0):x1] = dark[:, max(0, x0):x1]
    so = m[3]
    xs = np.where(d[so - 50:so - 8].sum(0) > 3)[0]
    if not len(xs): return k, None
    return k, [so, float((xs.min() + xs.max()) / 2), int(np.ptp(xs)), h]

if __name__ == '__main__':
    with Pool(2) as pl: r = dict(pl.map(one, sorted(glob.glob('f/t4/*.png'))))
    json.dump(r, open('ground_t4.json', 'w'))
    for k in sorted(r)[::8]: print(k, r[k])
