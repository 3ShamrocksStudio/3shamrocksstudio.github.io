"""Per-frame plan for the v2 loop: which take frame, and the take->canvas mapping (ground anchor + zoom) that keeps
Mini-me at the live home-page scale and sole line through all generator camera moves.
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import json, numpy as np
import geom
ss = geom.ss

def lerp(a, b, t): return a + (b - a) * t

def t1():
    g = json.load(open('ground_t1.json')); ks = ['%04d.png' % n for n in range(1, 144)]
    ay = geom.smooth([g[k][0] for k in ks]); ax = geom.smooth([g[k][1] for k in ks]); sp = geom.smooth([g[k][2] for k in ks])
    return [('t1', n, ax[n - 1], ay[n - 1], sp[n - 1] / 306.0) for n in range(1, 144)]

def th():
    # hanukkiah lighting (Grok Imagine, 704x1280 stretched back to 1080x1920): starts on s3-start = t1's last frame,
    # camera locked, shoes measured constant at [1727, 540, 306] = zoom 1 for all 361 frames
    return [('th', n, 540.0, 1727.0, 1.0) for n in range(2, 362)]

def t3():
    return [('t3c', n, 539.5, 1727.0, 1.0) for n in range(2, 193)]

def t4():
    g = json.load(open('ground_t4.json'))
    ns = list(range(33, 193)); ks = ['%04d.png' % n for n in ns]
    mx = geom.smooth([g[k][1] for k in ks], 15); my = geom.smooth([g[k][0] for k in ks], 15)
    M = {n: (mx[i], my[i]) for i, n in enumerate(ns)}
    out = []
    for n in range(2, 193):
        # take 4 opens on the shrunk last frame of take 3 (zoom 0.62); the generator pushes in fast while he rides
        # (Mini-me + dreidel height 1125 -> 1417 px, frames 4-10), then again as he lands (standing height 1163 = 1.0)
        if n <= 10: z = 0.62 * (1 + 0.26 * ss((n - 3) / 7))
        elif n <= 22: z = 0.78
        # standing: 1.07 from his head and shoulder width (the shoe-span measure over-reads here: wider stance)
        else: z = 0.78 + (1.07 - 0.78) * ss((n - 22) / 40)
        if n < 33:
            t = ss((n - 1) / 32); ax = lerp(504.5, M[33][0], t); ay = lerp(1724.7, M[33][1], t)
        else:
            ax, ay = M[n]
        out.append(('t4c', n, ax, ay, z))
    return out

def t5(last=126):
    # zoom 1.07 from head width (299-303 px vs 281 at zoom 1); from frame 100 the shoes are anchored per frame (he shifts
    # his feet before the seam) and the zoom eases to 1.18, his height and shoe span against the loop's first frame, so
    # the closing dissolve lands on the same size instead of a 10% larger double image
    g = json.load(open('ground_t5.json'))
    return [('t5', n, g['%04d.png' % n][1] if n >= 100 else 682.0, 1773.0, 1.07 + 0.11 * ss((n - 100) / 26)) for n in range(2, last + 1)]

def full(D=12, H=12):
    a, h, b, c, d = t1(), th(), t3(), t4(), t5()
    seq = [('f', x) for x in a[1:]] + [('f', x) for x in h[:-H]]
    # Grok has no last frame: the hanukkiah take ends back in the bite pose, so cross-dissolve its last half second
    # with the dreidel take's first half second (both moving, same pose, alpha IoU 0.91)
    seq += [('x', h[-H + i], b[i], (i + 1) / (H + 1)) for i in range(H)]
    seq += [('f', x) for x in b[H:]] + [('f', x) for x in c] + [('f', x) for x in d[:-D]]
    # he ends standing still with the cap on, so the last half second dissolves into the loop's first frame
    # (the same pose) held still: no double image, and the loop starts moving again on the next frame
    seq += [('x', d[-D + i], a[0], (i + 1) / (D + 1)) for i in range(D)]
    return seq

if __name__ == '__main__':
    s = full(); print(len(s), len(s) / 24)
    json.dump(s, open('plan.json', 'w'))
