"""The generator painted numbers and stray glyphs on the giant dreidel's faces. Paint every glyph that sits inside a
blue face back to the face's own blue (the gold rims stay), so the dreidel reads as a clean blue-and-gold top.
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import sys, os, glob, numpy as np, cv2
from scipy.ndimage import binary_fill_holes, binary_dilation, binary_opening, label
from multiprocessing import Pool

def clean(a):
    a = a.copy(); r, g, b = [a[..., i].astype(int) for i in range(3)]
    blue = (b > r + 50) & (b > g + 25) & (b > 90)
    blue = binary_opening(blue, iterations=1)
    lab, n = label(blue)
    if n == 0: return a, 0
    sz = np.bincount(lab.ravel()); sz[0] = 0
    faces = np.isin(lab, np.where(sz > 4000)[0])          # dreidel faces only (crown candles are small)
    filled = binary_fill_holes(faces)
    glyph = filled & ~faces
    glyph = binary_dilation(glyph, iterations=6) & filled
    if glyph.sum() == 0: return a, 0
    bgr = cv2.cvtColor(a, cv2.COLOR_RGB2BGR)
    out = cv2.inpaint(bgr, glyph.astype(np.uint8) * 255, 7, cv2.INPAINT_TELEA)
    return cv2.cvtColor(out, cv2.COLOR_BGR2RGB), int(glyph.sum())

def one(args):
    src, dst = args
    a = cv2.cvtColor(cv2.imread(src), cv2.COLOR_BGR2RGB)
    o, k = clean(a)
    cv2.imwrite(dst, cv2.cvtColor(o, cv2.COLOR_RGB2BGR))
    return k

if __name__ == '__main__':
    take = sys.argv[1]; os.makedirs('f/%sc' % take, exist_ok=True)
    fr = sorted(glob.glob('f/%s/*.png' % take))
    jobs = [(p, p.replace('f/%s/' % take, 'f/%sc/' % take)) for p in fr]
    if len(sys.argv) > 2: jobs = [j for j in jobs if j[0].endswith(tuple(sys.argv[2:]))]
    with Pool(2) as pl:
        ks = pl.map(one, jobs)
    print('cleaned', sum(1 for k in ks if k), 'of', len(ks))
