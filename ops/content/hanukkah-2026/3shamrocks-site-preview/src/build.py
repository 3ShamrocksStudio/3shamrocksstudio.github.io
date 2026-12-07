"""Build the Hanukkah Mini-me loop (crown + sufganiyah bite -> lights the hanukkiah -> warm glow) from Grok take1.
Edit: bite (take 0.00-4.83 s) -> warm light sweep up -> lighting + glow (take 6.92-14.96 s) -> warm light sweep down -> loop.
The sweep replaces the take's morph (4.9-6.9 s, hanukkiah fading in over the doughnut), which is never shown.
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import os, sys, numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy.ndimage import gaussian_filter
import key

A = list(range(1, 117))          # take frames 0001..0116 (0.00-4.79 s)
B = list(range(167, 360))        # take frames 0167..0359 (6.92-14.92 s)
L = 18                           # sweep length, 0.75 s at 24 fps
W, H = key.W, key.H


def kf(n):
    p = 'k/%04d.png' % n
    if not os.path.exists(p):
        key.key('f/%04d.png' % n).save(p)
    return p


def trim_hanukkiah(a):
    """Grok drew one holder too many on the right (4 + shamash + 5). Cut the outermost right holder, its candle,
    flame and glow, so the hanukkiah reads 4 + raised shamash + 4. The cut sits one holder-spacing in from the
    bar's right end; nothing of the body is that far right."""
    r, g, b, al = a[..., 0] * 255, a[..., 1] * 255, a[..., 2] * 255, a[..., 3]
    brass = (r > 110) & (g > .6 * r) & (g < r) & (b < .55 * g) & (al > .5)
    rows = brass.sum(1); lo, hi = int(H * .45), int(H * .7)
    yb = lo + int(np.argmax(rows[lo:hi]))
    if rows[yb] < 150:
        return a
    cols = np.where(brass[yb - 4:yb + 5].any(0))[0]
    xr = int(cols.max()); cut = xr - 30
    x = np.arange(W, dtype=np.float32)[None, :]
    keep = np.clip((cut - x) / 3 + .5, 0, 1)                  # 3 px feather
    keep = np.where(np.arange(H)[:, None] < yb + 16, keep, 1.0)
    a = a.copy(); a[..., 3] *= keep
    return a


def load(n):
    a = np.asarray(Image.open('k/%04d.png' % n)).astype(np.float32) / 255
    if n in B:
        a = trim_hanukkiah(a)
    # stray screen-green specks seen through the key chain (below the shirt nothing is green)
    lower = np.arange(H)[:, None] > int(H * .6)
    spk = lower & (a[..., 1] > np.maximum(a[..., 0], a[..., 2]) + .1)
    a = a.copy(); a[..., 3] = np.where(spk, 0, a[..., 3])
    a[..., :3] *= a[..., 3:4]    # premultiply
    return a


def sweep(old, new, i, down=False):
    t = (i + 1) / (L + 1)
    p = t * t * (3 - 2 * t)                       # ease in-out
    y = np.arange(H, dtype=np.float32)[:, None, None]
    if not down:   # bright line rises from below the feet to above the crown; below it, the new pose
        yb = H * (1.12 - 1.24 * p); m = np.clip((y - yb) / 14 + .5, 0, 1)
    else:          # back to the doughnut: the line falls from the crown, so no flame is ever left floating
        yb = H * (-0.12 + 1.24 * p); m = np.clip((yb - y) / 14 + .5, 0, 1)
    c = old * (1 - m) + new * m
    e = np.exp(-((y - yb) / 22) ** 2)             # the light band itself, over the seam
    warm = np.array([1.0, .86, .62], np.float32)
    al = c[..., 3:4]
    c[..., :3] = np.clip(c[..., :3] * (1 + .5 * e) + warm * e * .6 * al, 0, al)
    # a soft halo of the same light just outside the silhouette
    halo = gaussian_filter(al[..., 0], 6)[..., None] * e * .35
    add = np.clip(halo - al, 0, 1)
    c[..., :3] += warm * add
    c[..., 3:4] = al + add
    return c


def save(c, path):
    a = c[..., 3:4]
    rgb = np.where(a > 1e-4, c[..., :3] / np.maximum(a, 1e-4), 0)
    out = np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])
    Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA').save(path)


if __name__ == '__main__':
    os.makedirs('k', exist_ok=True); os.makedirs('out', exist_ok=True)
    with Pool(2) as pl:
        pl.map(kf, A + B)
    if len(sys.argv) > 1 and sys.argv[1] == 'key':
        sys.exit()
    seq = []
    seq += [('f', n) for n in A[L:len(A) - L]]
    seq += [('s', A[len(A) - L + i], B[i], i) for i in range(L)]
    seq += [('f', n) for n in B[L:len(B) - L]]
    seq += [('s', B[len(B) - L + i], A[i], i) for i in range(L)]
    for j, s in enumerate(seq):
        if s[0] == 'f':
            c = load(s[1])
        else:
            c = sweep(load(s[1]), load(s[2]), s[3], down=s[2] in A)
        save(c, 'out/%04d.png' % j)
    print('frames', len(seq), 'seconds', len(seq) / 24)
