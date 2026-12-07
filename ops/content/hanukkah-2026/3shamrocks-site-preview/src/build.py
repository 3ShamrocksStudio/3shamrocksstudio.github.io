"""Build the Hanukkah Mini-me loop (crown + sufganiyah bite -> lights the hanukkiah -> warm glow) from Grok take1.
Edit: bite (take 0.00-4.83 s) -> candle-flash cut -> lighting + glow (take 6.92-14.96 s) -> candle-flash cut -> loop.
The flash replaces the take's morph (4.9-6.9 s, hanukkiah fading in over the doughnut), which is never shown.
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


import json
M = json.load(open('measure.json')) if os.path.exists('measure.json') else {}


def geom(n):
    """Grok pushes the camera in during the lighting half (figure +6 % by the end, soles 46 px lower). Fit a line
    to the measured figure height and sole line over the take frames used and undo it, so he keeps the live scale."""
    if n in A or not M:
        return key.BOX
    xs = np.array(B, float); h = np.array([M[str(i)][1] - M[str(i)][0] for i in B], float); so = np.array([M[str(i)][1] for i in B], float)
    hp = np.polyfit(xs, h, 1); sp = np.polyfit(xs, so, 1)
    h1 = np.mean([M[str(i)][1] - M[str(i)][0] for i in (1, 2, 3, 4, 5)])
    s1 = np.mean([M[str(i)][1] for i in (1, 2, 3, 4, 5)])
    z = np.polyval(hp, n) / h1
    return key.box_for(z, np.polyval(sp, n) + (1170 - s1) * z)


def kf(n):
    p = 'k/%04d.png' % n
    if not os.path.exists(p):
        key.key('f/%04d.png' % n, geom(n), torso=n in A).save(p)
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
    """Candle-flash cut: the pose blooms into warm candlelight, cuts on the brightest frame, and the new pose
    settles out of the light. Never two poses in one frame (no wipe, no cross-fade)."""
    half = L // 2
    c = (old if i < half else new).copy()
    t = (i + 1) / half if i < half else (L - i) / half    # 0 -> 1 -> 0
    k = .8 * (t * t * (3 - 2 * t))
    warm = np.array([1.0, .8, .45], np.float32)
    al = c[..., 3:4]
    c[..., :3] = np.clip(c[..., :3] * (1 + .4 * k) + warm * al * .75 * k, 0, al)   # light added, detail kept
    halo = gaussian_filter(al[..., 0], 12)[..., None] * k * .9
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
