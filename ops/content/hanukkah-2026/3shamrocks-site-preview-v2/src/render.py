"""Render the v2 loop frames from plan.json: key each take frame at the live framing, fade anything leaving the
canvas edge (the emperor walking off, the dreidel spinning away) so nothing is sliced by an invisible line, drop the
stray paper-candle piece the generator left on the floor in the closing take, and dissolve the last half second into
the loop's first frames. (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import os, sys, json, numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy.ndimage import label, binary_dilation
import key, geom

E = 40   # edge fade, canvas px
ramp = lambda d: np.clip(d / E, 0, 1)
yy, xx = np.mgrid[0:geom.CH, 0:geom.CW]
EDGE = np.minimum(np.minimum(ramp(xx), ramp(geom.CW - 1 - xx)), ramp(yy)).astype(np.float32)

def keyfast(path, ax, ay, z):
    """Key only the part of the canvas that holds something (the rest is empty screen), then place it."""
    src = np.asarray(Image.open(path).convert('RGB').reduce(4)).astype(int)
    fg = (src[..., 1] - np.maximum(src[..., 0], src[..., 2])) >= 60
    fg = ~fg
    out = np.zeros((geom.CH, geom.CW, 4), np.float32)
    ys, xs = np.where(fg)
    if not len(xs): return out
    x0, y0, x1, y1 = geom.box(ax, ay, z); s = geom.CW / (x1 - x0)
    # figure bbox in canvas px (+ margin), clipped to the canvas, snapped to even ints
    cx0 = max(0, int((xs.min() * 4 - 24 - x0) * s) // 2 * 2); cx1 = min(geom.CW, int((xs.max() * 4 + 28 - x0) * s + 2) // 2 * 2)
    cy0 = max(0, int((ys.min() * 4 - 24 - y0) * s) // 2 * 2); cy1 = min(geom.CH, int((ys.max() * 4 + 28 - y0) * s + 2) // 2 * 2)
    if cx1 - cx0 < 8 or cy1 - cy0 < 8: return out
    sub = (x0 + cx0 / s, y0 + cy0 / s, x0 + cx1 / s, y0 + cy1 / s)
    im = key.key(path, sub, size=(cx1 - cx0, cy1 - cy0))
    out[cy0:cy1, cx0:cx1] = np.asarray(im).astype(np.float32) / 255
    return out

def keyed(t, n, ax, ay, z):
    c = 'k/%s_%04d.png' % (t, n)
    if os.path.exists(c):
        return np.asarray(Image.open(c)).astype(np.float32) / 255
    a = keyfast('f/%s/%04d.png' % (t, n), ax, ay, z)
    if t == 't5' and n >= 50:
        # keep Mini-me (the biggest piece) and what touches him; drop small separate pieces on the floor
        m = a[..., 3] > 0.3; lab, k = label(binary_dilation(m, iterations=6))
        if k > 1:
            sz = np.bincount(lab.ravel()); sz[0] = 0; keep = lab == sz.argmax()
            a[..., 3] *= keep
    a[..., 3] *= EDGE
    if t == 'th':   # the hanukkiah is lowered out past the canvas bottom: fade there (starts 16 px below his soles)
        a[..., 3] *= np.clip((geom.CH - 1 - yy) / E, 0, 1).astype(np.float32)
    # the take's own frame edges land inside the canvas when the generator zoomed in: fade there too, so a prop
    # rolling out of the generated picture fades instead of being cut by an invisible line
    x0, y0, x1, y1 = geom.box(ax, ay, z); s = geom.CW / (x1 - x0)
    L, R, T, B = (0 - x0) * s, (1080 - x0) * s, (0 - y0) * s, (1920 - y0) * s
    E2 = 110   # wide, so the emperor steps out of the air softly instead of from a visible wall
    fx = np.minimum(np.clip((xx - L) / E2, 0, 1), np.clip((R - xx) / E2, 0, 1))
    fy = np.clip((yy - T) / E2, 0, 1)   # no fade at the bottom: his soles can sit near the take's lower edge
    a[..., 3] *= (fx * fy).astype(np.float32)
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(c)
    return a

def pm(a):
    b = a.copy(); b[..., :3] *= b[..., 3:4]; return b

def save(c, p):
    al = c[..., 3:4]; rgb = np.where(al > 1e-4, c[..., :3] / np.maximum(al, 1e-4), 0)
    Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(p)

REF = {}
def stats(a):
    m = a[..., 3] > .9; px = a[..., :3][m]
    return px.mean(0), px.std(0) + 1e-4

def grade(a, t, n):
    """The closing take drifts warmer and redder as it heads for its target frame; pull it back to the loop's
    first frame colours (per-channel mean/spread on Mini-me's pixels), ramped in from frame 40."""
    if t != 't5' or n < 40: return a
    if not REF:
        REF['a'] = stats(keyed('t1', 1, *json.load(open('plan.json'))[-1][2][2:]))
        e = [x for x in json.load(open('plan.json')) if x[0] == 'f' and x[1][0] == 't5' and x[1][1] == 112][0][1]
        REF['b'] = stats(keyed(*e))
    (ma, sa), (mb, sb) = REF['a'], REF['b']
    w = min(1.0, (n - 40) / 60.0)
    g = (a[..., :3] - mb) * (sa / sb) + ma
    a = a.copy(); a[..., :3] = np.clip(a[..., :3] * (1 - w) + g * w, 0, 1)
    return a

def one(args):
    j, e = args
    p = 'out/%04d.png' % j
    if os.path.exists(p): return
    if e[0] == 'f':
        a = grade(keyed(*e[1]), e[1][0], e[1][1]); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(p)
    else:
        _, A, B, w = e
        c = pm(grade(keyed(*A), A[0], A[1])) * (1 - w) + pm(keyed(*B)) * w
        save(c, p)

if __name__ == '__main__':
    os.makedirs('k', exist_ok=True); os.makedirs('out', exist_ok=True)
    s = json.load(open('plan.json'))
    jobs = list(enumerate(s))
    if len(sys.argv) > 1: jobs = [jobs[int(i)] for i in sys.argv[1:]]
    with Pool(2) as pl: pl.map(one, jobs, chunksize=4)
    print('done', len(jobs))
