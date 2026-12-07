"""Build the Hanukkah Mini-me loop (crown + sufganiyah bite -> lights the hanukkiah -> warm glow) from Grok take1.
Edit: bite (take 0.00-4.83 s) -> warm light sweep -> lighting + glow (take 6.92-14.96 s) -> warm light sweep -> loop.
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


def load(n):
    a = np.asarray(Image.open('k/%04d.png' % n)).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:4]    # premultiply
    return a


def sweep(old, new, i):
    t = (i + 1) / (L + 1)
    p = t * t * (3 - 2 * t)                       # ease in-out
    yb = H * (1.12 - 1.24 * p)                    # bright line rises from below the feet to above the crown
    y = np.arange(H, dtype=np.float32)[:, None, None]
    m = np.clip((y - yb) / 70 + .5, 0, 1)        # below the line: new pose
    c = old * (1 - m) + new * m
    e = np.exp(-((y - yb) / 46) ** 2)             # the light band itself
    warm = np.array([1.0, .78, .46], np.float32)
    al = c[..., 3:4]
    c[..., :3] = np.clip(c[..., :3] * (1 + .55 * e) + warm * e * .55 * al, 0, al)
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
            c = sweep(load(s[1]), load(s[2]), s[3])
        save(c, 'out/%04d.png' % j)
    print('frames', len(seq), 'seconds', len(seq) / 24)
