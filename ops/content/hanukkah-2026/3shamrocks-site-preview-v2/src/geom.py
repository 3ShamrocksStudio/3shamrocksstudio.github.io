"""Take-pixel -> canvas mapping for the v2 loop. Live framing: the home page loop is 368x776 with Mini-me's eyes at
y~140 and soles at y 768, shoe centre x 161. The v2 canvas keeps that exact scale and sole line and adds room for the
crown, the dreidel ride and Hadrian. (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import json, numpy as np

CW, CH = 900, 1388            # canvas: room left for the emperor, above for the dreidel ride, 56 px below the
                              # soles for the dreidel's tip
OX, OY = 439, 564             # where live (0,0) sits on the canvas (live shoe centre at x 600, soles at y 1332)
S0 = 628 / 863                # canvas px per take px at zoom 1 (eyes-to-sole 863 px in the start frame, 628 live)
LX, LY = OX + 161, OY + 768   # live shoe centre on the sole line

def smooth(v, k=9):
    v = np.asarray(v, float); p = k // 2
    vp = np.pad(v, p, mode='edge')
    med = np.array([np.median(vp[i:i + k]) for i in range(len(v))])
    ker = np.ones(5) / 5
    return np.convolve(np.pad(med, 2, mode='edge'), ker, 'valid')

def box(ax, ay, z):
    s = S0 / z
    x0 = ax - LX / s; y0 = ay - LY / s
    return (x0, y0, x0 + CW / s, y0 + CH / s)

def ss(t):
    t = min(max(t, 0.0), 1.0); return t * t * (3 - 2 * t)
