"""Hanukkah Mini-me loop v2: key the green-screen takes (Firefly / Veo 3.1, v1 key reused) into RGBA frames at the home page's framing.
(c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
Framing: the live loop is 368x776 with Mini-me's eyes at y~140 and shoe soles at y~768. This canvas keeps that exact
scale and foot position and adds room for the paper crown (above) and the hanukkiah (sides): 480x920, where live
(0,0) sits at (56,144). Grok frame -> canvas: scale 0.843 (eyes-to-sole 745 px in the take vs 628 px live)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_fill_holes, label, binary_dilation, distance_transform_edt

BG = np.array([0.0, 177.0, 64.0]); U = BG / np.linalg.norm(BG)
S = 0.843
# canvas (480x920) in take coordinates: x = 352 + (X - 56 - 161)/S ; y = 1170 + (Y - 144 - 768)/S
X0 = 352 + (0 - 56 - 161) / S; Y0 = 1170 + (0 - 144 - 768) / S
X1 = 352 + (480 - 56 - 161) / S; Y1 = 1170 + (920 - 144 - 768) / S
BOX = (X0, Y0, X1, Y1)
W, H = 480, 920


def box_for(z=1.0, sole=1170.0):
    """Canvas window in take pixels. z > 1 undoes Grok's slow camera push-in (figure grown by z) and keeps the
    soles on the live sole line (canvas y 912) and the shoes on the live centre line."""
    s = S / z; xc = 217 + (361 - 352) * S
    return (361 - xc / s, sole - 912 / s, 361 + (W - xc) / s, sole + (H - 912) / s)


def key(path, box=BOX, torso=False, size=None):
    global W, H
    if size: W, H = size
    im = Image.open(path).convert('RGB')
    im = im.transform((W * 2, H * 2), Image.EXTENT, box, Image.BICUBIC)   # key at 2x, downsample later
    a = np.asarray(im).astype(np.float32)
    t = a @ U
    res = np.linalg.norm(a - t[..., None] * U, axis=-1)          # distance from the screen-green line (shadows stay "screen")
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    warm = np.clip((r - b) - 0.35 * np.maximum(g - r, 0), 0, None)  # candle-glow spill on the screen: red rises, green stays
    # dark pixels are never screen, unless their colour sits on the screen line (floor shadow under the shoes)
    off = np.clip((res / np.maximum(t, 1) - 0.12) / 0.25, 0, 1)
    al = np.maximum(np.clip((res - 22) / (60 - 22), 0, 1), np.clip((140 - t) / (140 - 95), 0, 1) * off)
    # screen lit by candle glow: high green, red rising but still well below green -> keep as soft light, not a solid blob
    glow = (g > 1.25 * r) & (g > 110) & (b < 0.6 * g)
    al = np.where(glow, np.minimum(al, np.clip((r / np.maximum(g, 1) - 0.25) / 0.6, 0, 1) * 0.55), al)
    # holes enclosed by the body: fill unless they are screen green as a whole (e.g. gap between arm and torso)
    solid = binary_fill_holes(al > 0.5)
    holes = solid & (al < 0.98)
    lab, n = label(binary_dilation(holes, iterations=2) & solid)
    keep = np.zeros_like(holes)
    for j in range(1, n + 1):
        m = lab == j
        mh = m & holes
        if not mh.any():
            continue
        kk = g[mh] - np.maximum(r[mh], b[mh])
        if mh.sum() < 2500 and np.median(kk) < 30:    # small print greens / iris detail, not lit screen
            keep |= m
    if torso:   # bite frames: the shirt's green shamrock print must stay solid (holes enclosed by the torso)
        tz = np.zeros_like(holes); tz[int(H * 2 * .45):int(H * 2 * .66), int(W * 2 * .33):int(W * 2 * .67)] = True
        tl, tn = label(holes & tz)
        for j in range(1, tn + 1):
            mj = tl == j
            if mj.sum() < 6000 and not (np.median(r[mj]) < 12 and np.median(g[mj]) > 140):   # not plain screen
                keep |= binary_dilation(mj, iterations=1)
    al = np.where(keep, 1.0, al)
    # near the outer edge, anything still green is screen light (candle-glow halo, sugar cloud): fade it and keep it warm
    d = distance_transform_edt(binary_fill_holes(al > 0.5))
    ge = g - np.maximum(r, b)
    halo = (d < 44) & (ge > 8) & ~keep
    al = np.where(halo, al * np.clip(1 - (ge - 8) / 40, 0, 1), al)
    # candle-glow on the screen above the hanukkiah's arms reads as olive brass: turn it into soft warm light
    brassish = (b < 0.5 * g) & (g > 0.72 * r) & (g < 1.6 * r) & (r > 80) & (r < 228)
    H2 = al.shape[0]; rows = (brassish & (al > 0.5)).sum(1); lo_, hi_ = int(H2 * .45), int(H2 * .75)
    glow2 = np.zeros_like(halo)
    ys = [y for y in range(hi_, lo_, -1) if rows[y] > 60]          # lowest brass cluster = the hanukkiah's arms and cups
    if ys:
        top = ys[0]
        while top > lo_ and rows[top - 1] > 20:
            top -= 1
        zone = np.zeros_like(halo); zone[max(0, top - 320):max(0, top - 16)] = True
        glow2 = brassish & zone & (d < 80)
    al = np.where(glow2, np.clip((r - 70) / 220, 0, 1) * 0.55, al)
    # olive (green >= red) screen glow and green screen light near the outline, peeled from the outside in
    olive = (g >= 0.95 * r) & (b < 0.55 * g) & (r > 60) & ~keep
    for _ in range(4):
        d = distance_transform_edt(binary_fill_holes(al > 0.5))
        o = olive & (d < 60) & ~glow2
        glow2 = glow2 | o
        al = np.where(o, np.clip((r - 70) / 220, 0, 1) * 0.55, al)
        hh = (d < 44) & (ge > 8) & ~keep & ~halo
        halo = halo | hh
        al = np.where(hh, al * np.clip(1 - (ge - 8) / 40, 0, 1), al)
    al = gaussian_filter(al, 0.7)
    # despill: on edges and soft areas push green down toward max(r, b)
    sp = np.maximum(r, b)
    g2 = np.where(g > sp, sp + (g - sp) * 0.18, g)
    g2 = np.where((keep | (al > 0.995) & (res > 70)) & ~halo, g, g2)
    pale = (r > 110) & (b > 105) & (g > sp)                       # sugar cloud / whites seen over the screen
    g2 = np.where(pale, sp + (g - sp) * 0.15, g2)
    g2 = np.where(glow2, 0.74 * r, g2); b2 = np.where(glow2, 0.36 * r, b)
    rgb = np.stack([r, g2, b2], -1)
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(al * 255, 0, 255)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA').resize((W, H), Image.LANCZOS)


if __name__ == '__main__':
    import sys
    for p in sys.argv[1:]:
        key(p).save(p.replace('.png', '_k.png'))
