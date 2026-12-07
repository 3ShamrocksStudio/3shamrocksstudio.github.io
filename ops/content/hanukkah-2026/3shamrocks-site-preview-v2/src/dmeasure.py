"""Giant dreidel geometry per frame (blue faces): top and bottom of the faces, centre x, and the tip (lowest pixel of
the dreidel body). Face height does not change as it spins, so it measures the generator's zoom while Mini-me rides.
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import sys, json, glob, numpy as np
from PIL import Image
from scipy.ndimage import label, binary_opening
from multiprocessing import Pool

def meas(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    blue = binary_opening((b > r + 50) & (b > g + 25) & (b > 90), iterations=2)
    lab, n = label(blue)
    if n == 0: return None
    sz = np.bincount(lab.ravel()); sz[0] = 0
    from scipy.ndimage import center_of_mass
    ids = [i for i in np.where(sz > 4000)[0] if center_of_mass(lab == i)[0] > 1100]
    faces = np.isin(lab, ids)
    if faces.sum() < 8000: return None
    ys, xs = np.where(faces)
    # tip: the body (faces + wood/gold rim) lowest point near the faces' centre column
    fg = (g - np.maximum(r, b)) < 60
    xc = int(np.median(xs)); col = fg[:, xc - 25:xc + 25].any(1); yb = ys.max()
    tip = yb
    while tip + 1 < a.shape[0] and col[tip + 1]: tip += 1
    return [int(ys.min()), int(ys.max()), float(np.median(xs)), int(tip)]

def one(p): return p.split('/')[-1], meas(p)

if __name__ == '__main__':
    t = sys.argv[1]
    with Pool(2) as pl: r = dict(pl.map(one, sorted(glob.glob('f/%s/*.png' % t))))
    json.dump(r, open('dreidel_%s.json' % t, 'w'))
    for k in sorted(r)[::8]: print(k, r[k])
