"""Per-frame ground anchor of a take: Mini-me's sole line and the centre of his shoes (dark pixels only, so powdered
sugar and candle light don't move it). (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import sys, json, glob, numpy as np
from PIL import Image
from multiprocessing import Pool

def anchor(p, xlim=(0, 10**6)):
    a = np.asarray(Image.open(p).convert('RGB')).astype(int)
    fg = (a[..., 1] - np.maximum(a[..., 0], a[..., 2])) < 60
    dark = (a.max(-1) < 90) & fg
    dark[:, :xlim[0]] = False; dark[:, xlim[1]:] = False
    cnt = dark.sum(1); ys = np.where(cnt >= 25)[0]
    so = int(ys.max())
    xs = np.where(dark[so - 50:so - 8].sum(0) > 3)[0]
    return [so, float((xs.min() + xs.max()) / 2), int(xs.max() - xs.min())]

def one(p):
    return p.split('/')[-1], anchor(p)

if __name__ == '__main__':
    take = sys.argv[1]
    fr = sorted(glob.glob('f/%s/*.png' % take))
    with Pool(2) as pl:
        r = dict(pl.map(one, fr))
    json.dump(r, open('ground_%s.json' % take, 'w'))
    for k in sorted(r)[::16]: print(k, r[k])
