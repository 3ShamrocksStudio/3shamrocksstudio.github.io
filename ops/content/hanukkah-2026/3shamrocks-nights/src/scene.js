// 3Shamrocks Studio · Hanukkah 2026 nightly stories (from carousel v3) · candle-light scene renderer (canvas 2D, no imagery, no AI)
// One world on every slide: a crafted brass hanukkiah on a stone windowsill at night, the window glass behind it
// (with the lamp's reflection) and the street outside, where neighbours' windows burn the same night's candles.
// Each slide = a different camera (close-up flame, low angle, along the row, across the room, full lamp).
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
(function () {
  'use strict';
  let W = 1080, H = 1350, T = 0;
  const G = 4.4;            // spacing between cups (world units ~ cm)
  const ZG = 10;            // window glass plane, behind the lamp
  const ORDER = [8, 7, 6, 5, 3, 2, 1, 0]; // candle 1 = rightmost from the viewer (k=8), shamash k=4

  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const rgb = (c, f, a = 1, warm = 0) => `rgba(${Math.min(255, c[0] * f + warm * 18) | 0},${Math.min(255, c[1] * f + warm * 10) | 0},${Math.min(255, c[2] * f * (1 - warm * .1)) | 0},${a})`;

  // ---- the lamp: fixed props, same on every slide ----
  const R = rng(20261204);
  const WAX = ['#f3e6cc', '#f6ecd8', '#efe0c2', '#f4e8d2', '#f8efdd', '#f1e3c8', '#f6ead4', '#eedfc0', '#f3e7cf'];
  const CANDLES = [];
  for (let k = 0; k < 9; k++) {
    const sh = k === 4;
    const nd = sh ? 2 : Math.floor(R() * 3);
    CANDLES.push({
      k, sh, x: (k - 4) * G, cupTop: sh ? 16.2 : 12.2,
      h: (sh ? 10.2 : 9.0) + R() * 1.5,
      tilt: (R() - .5) * 0.13, tiltZ: (R() - .5) * 0.07,
      col: hex(WAX[k]),
      drips: Array.from({ length: nd }, () => ({ u: (R() - .5) * 1.5, len: .7 + R() * 2.6, w: .17 + R() * .13 })),
      lean: (R() - .5) * 0.28 - 0.05, flick: .9 + R() * .2, wid: .92 + R() * .16,
    });
  }

  // ---- camera ----
  function camera(c) {
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const C = {
      f: c.f, c,
      tr(p) {
        const x = p[0] - c.tx, y = p[1] - c.ty, z = p[2] - (c.tz || 0);
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        return [x1, y * cp + z1 * sp, -y * sp + z1 * cp + c.dist];
      },
      pj(q) { return [c.cx + c.f * q[0] / q[2], c.cy - c.f * q[1] / q[2], q[2]]; },
      pr(p) { return this.pj(this.tr(p)); },
      blur(z) { return Math.min(c.maxBlur || 12, Math.max(0, .4 * (c.dof || 0) * Math.abs(1 / z - 1 / C.fz) * c.f - .5)); }, // CSS blur = std dev
    };
    C.fz = c.focus ? C.tr(c.focus)[2] : (c.fz || c.dist);
    return C;
  }
  function mirror(C) { // reflection in the glass plane z = ZG
    return Object.assign(Object.create(C), { pr(p) { return C.pr([p[0], p[1], 2 * ZG - p[2]]); }, tr(p) { return C.tr([p[0], p[1], 2 * ZG - p[2]]); } });
  }

  // polygon in world space, clipped at the near plane
  function polyPath(ctx, C, pts) {
    const q = pts.map(p => C.tr(p)), out = [], N = 3.0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      if (a[2] >= N) out.push(a);
      if ((a[2] >= N) !== (b[2] >= N)) { const t = (N - a[2]) / (b[2] - a[2]); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), N]); }
    }
    if (out.length < 3) return false;
    ctx.beginPath(); out.map(p => C.pj(p)).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    return true;
  }

  function litSet(n) { return new Set([4, ...ORDER.slice(0, n)]); }
  function lightAt(x, lit) { let L = .34; lit.forEach(k => { L += .5 * Math.exp(-Math.abs(x - (k - 4) * G) / 6); }); return Math.min(1.08, L); }

  // ---- outside: street at night across the road ----
  function drawOutside(ctx, C, night, S) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#060507'); g.addColorStop(.5, '#0c0807'); g.addColorStop(1, '#170f09');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = rng(77);
    const Zb = 190;                        // facade across the street
    const bz = C.blur(C.tr([0, 0, Zb])[2]) * .9 + 1.5;
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const octx = ctx; ctx = off.getContext('2d');
    let x = -260;
    const hanuk = [];
    while (x < 260) {
      const bw = 40 + r() * 60, top = 40 + r() * 90, shade = 12 + r() * 8;
      ctx.fillStyle = `rgb(${shade + 4 | 0},${shade | 0},${shade - 3 | 0})`;
      if (polyPath(ctx, C, [[x, -120, Zb], [x + bw, -120, Zb], [x + bw, top, Zb], [x, top, Zb]])) ctx.fill();
      for (let wy = -110; wy < top - 12; wy += 15) for (let wx = x + 5; wx < x + bw - 8; wx += 12) {
        const p = r();
        if (p < .5) continue;
        const warm = r() < .8, a = .08 + r() * .32;
        ctx.fillStyle = warm ? `rgba(255,${170 + r() * 40 | 0},${90 + r() * 40 | 0},${a})` : `rgba(170,190,200,${a * .5})`;
        if (polyPath(ctx, C, [[wx, wy, Zb], [wx + 6, wy, Zb], [wx + 6, wy + 8, Zb], [wx, wy + 8, Zb]])) ctx.fill();
        if (warm && p > .9) hanuk.push([wx + 3, wy + 1.2]);
      }
      x += bw + 6 + r() * 14;
    }
    // neighbours' hanukkiot burning the same number of candles tonight
    hanuk.forEach(([hx, hy]) => {
      for (let i = 0; i < 9; i++) {
        const k = 8 - i, on = k === 4 || ORDER.slice(0, night).includes(k);
        if (!on) continue;
        const p = C.pr([hx + (i - 4) * .62, hy + (k === 4 ? .6 : 0), Zb - 1]);
        const rr = Math.max(1.2, .55 * C.f / p[2]);
        ctx.fillStyle = i % 2 ? 'rgba(255,214,140,.95)' : 'rgba(170,240,140,.95)';
        ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, 7); ctx.fill();
      }
    });
    ctx = octx; ctx.save(); ctx.filter = `blur(${bz.toFixed(1)}px)`; ctx.drawImage(off, 0, 0); ctx.restore();
    // a street lamp's halo low in the frame
    const sl = C.pr([-70 + S * 12, -30, 150]);
    const hg = ctx.createRadialGradient(sl[0], sl[1], 0, sl[0], sl[1], 260);
    hg.addColorStop(0, 'rgba(255,190,110,.20)'); hg.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
  }

  // ---- brass hanukkiah (flat crafted plate in z=0 + round foot) ----
  function lampShapes() {
    const L = -4 * G - 1.5, Rr = 4 * G + 1.5, sh = [];
    sh.push({ pts: [[L, 9.0], [Rr, 9.0], [Rr, 10.4], [L, 10.4]], top: true });          // bar
    // hanging scallops between cups (filigree)
    for (let k = 0; k < 8; k++) {
      const a = (k - 4) * G, b = a + G, pts = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([a + t * G, 9.0 - 1.9 * Math.sin(Math.PI * t)]); }
      for (let i = 14; i >= 0; i--) { const t = i / 14; pts.push([a + t * G, 9.0 - 1.9 * Math.sin(Math.PI * t) + .42]); }
      sh.push({ pts, thin: true });
    }
    for (let k = 0; k < 9; k++) { const x = (k - 4) * G; const pts = []; for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; pts.push([x + .42 * Math.cos(t), 7.35 + .42 * Math.sin(t)]); } if (k !== 4) sh.push({ pts, bead: true }); }
    // stem with knops
    sh.push({ pts: [[-.55, 1.0], [.55, 1.0], [.55, 9.0], [-.55, 9.0]] });
    [[5.0, 1.15], [7.4, .8], [2.2, .9]].forEach(([y, r]) => { const pts = []; for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; pts.push([r * 1.15 * Math.cos(t), y + r * .62 * Math.sin(t)]); } sh.push({ pts }); });
    // shamash arm
    sh.push({ pts: [[-.42, 10.4], [.42, 10.4], [.42, 14.9], [-.42, 14.9]] });
    return sh;
  }
  const LAMP = lampShapes();
  function cupPts(x, top) { // tulip cup outline
    const b = top - 2.0;
    return [[x - .38, b - .2], [x + .38, b - .2], [x + .55, b + .5], [x + 1.02, top - .35], [x + 1.12, top], [x + .7, top + .12], [x - .7, top + .12], [x - 1.12, top], [x - 1.02, top - .35], [x - .55, b + .5]];
  }
  function brassFill(ctx, C, pts3, L, z) {
    const sp = pts3.map(p => C.pr(p)); let y0 = 1e9, y1 = -1e9; sp.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    const g = ctx.createLinearGradient(0, y0, 0, y1 + 1);
    g.addColorStop(0, `rgba(${226 * L | 0},${178 * L | 0},${100 * L | 0},1)`);
    g.addColorStop(.3, `rgba(${150 * L | 0},${102 * L | 0},${46 * L | 0},1)`);
    g.addColorStop(1, `rgba(${52 * L | 0},${32 * L | 0},${14 * L | 0},1)`);
    return g;
  }
  function drawLamp(ctx, C, lit, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    const Lg = .35 + .6 * Math.min(1, lit.size / 9);
    // foot: stacked discs on the sill
    for (let i = 0; i <= 8; i++) {
      const y = i * .14, r = 3.6 - i * .2, pts = [];
      for (let j = 0; j < 40; j++) { const t = j / 40 * Math.PI * 2; pts.push([r * Math.cos(t), y, r * Math.sin(t)]); }
      const z = C.tr([0, y, 0])[2];
      ctx.filter = `blur(${C.blur(z).toFixed(1)}px)`;
      if (polyPath(ctx, C, pts)) { const L = Lg * (.45 + i * .07); ctx.fillStyle = `rgb(${190 * L | 0},${138 * L | 0},${66 * L | 0})`; ctx.fill(); }
    }
    LAMP.forEach(s => {
      const pts3 = s.pts.map(p => [p[0], p[1], 0]);
      const cx = s.pts.reduce((a, p) => a + p[0], 0) / s.pts.length;
      const z = C.tr([cx, 9, 0])[2];
      ctx.filter = `blur(${C.blur(z).toFixed(1)}px)`;
      if (s.top) { // bar: draw per segment so depth blur follows the row
        for (let k = 0; k < 8; k++) {
          const a = k === 0 ? -4 * G - 1.5 : (k - 4) * G, b = k === 7 ? 4 * G + 1.5 : (k - 3) * G;
          const zz = C.tr([(a + b) / 2, 9.7, 0])[2]; ctx.filter = `blur(${C.blur(zz).toFixed(1)}px)`;
          const L = lightAt((a + b) / 2, lit) * Lg * 1.25;
          const seg = [[a - .02, 9.0, 0], [b + .02, 9.0, 0], [b + .02, 10.4, 0], [a - .02, 10.4, 0]];
          if (polyPath(ctx, C, seg)) { ctx.fillStyle = brassFill(ctx, C, seg, L, zz); ctx.fill(); }
          const e1 = C.pr([a, 10.4, 0]), e2 = C.pr([b, 10.4, 0]);
          ctx.strokeStyle = `rgba(230,240,170,${.45 * L})`; ctx.lineWidth = Math.max(1, .14 * C.f / zz);
          ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke();
        }
        return;
      }
      const L = lightAt(cx, lit) * Lg * (s.thin ? 1.1 : 1.2);
      if (polyPath(ctx, C, pts3)) { ctx.fillStyle = brassFill(ctx, C, pts3, L, z); ctx.fill(); }
    });
    ctx.restore();
  }

  // ---- candle ----
  function candleGeo(C, cd) {
    const by = cd.cupTop - 1.0;
    const base = [cd.x, by, 0];
    const top = [cd.x + Math.sin(cd.tilt) * cd.h, by + Math.cos(cd.tilt) * cd.h, Math.sin(cd.tiltZ) * cd.h];
    return { base, top, b: C.pr(base), t: C.pr(top) };
  }
  function drawCandle(ctx, light, C, cd, lit, on, alpha, refl) {
    const g = candleGeo(C, cd), b = g.b, t = g.t, r = .56 * cd.wid;
    const zc = (b[2] + t[2]) / 2, bl = C.blur(zc) + (refl ? 3 : 0);
    const wb = r * C.f / b[2], wt = r * C.f / t[2], sc = C.f / t[2];
    let ax = t[0] - b[0], ay = t[1] - b[1]; const len = Math.hypot(ax, ay); ax /= len; ay /= len;
    const nx = -ay, ny = ax;
    const tz = C.pr([g.top[0], g.top[1], g.top[2] - r]);
    const capRy = Math.max(1, Math.abs(tz[1] - t[1]));
    const L = lightAt(cd.x, lit) * (on ? 1.05 : .82);
    const col = cd.col;
    ctx.save(); ctx.globalAlpha = alpha; ctx.filter = `blur(${bl.toFixed(1)}px)`;
    // body
    const body = new Path2D();
    body.moveTo(b[0] - nx * wb, b[1] - ny * wb); body.lineTo(b[0] + nx * wb, b[1] + ny * wb);
    body.lineTo(t[0] + nx * wt, t[1] + ny * wt);
    body.ellipse(t[0], t[1], wt, capRy, Math.atan2(ny, nx), 0, Math.PI, false);
    body.closePath();
    const gx = ctx.createLinearGradient(t[0] - nx * wt, t[1] - ny * wt, t[0] + nx * wt, t[1] + ny * wt);
    gx.addColorStop(0, rgb(col, .42 * L, 1, .6)); gx.addColorStop(.28, rgb(col, .92 * L, 1, .7));
    gx.addColorStop(.5, rgb(col, 1.06 * L, 1, .7)); gx.addColorStop(.78, rgb(col, .7 * L, 1, .6)); gx.addColorStop(1, rgb(col, .36 * L, 1, .5));
    ctx.fillStyle = gx; ctx.fill(body);
    ctx.save(); ctx.clip(body);
    // falloff toward the cup
    const gv = ctx.createLinearGradient(t[0], t[1], b[0], b[1]);
    gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, `rgba(8,5,2,${on ? .38 : .5})`);
    ctx.fillStyle = gv; ctx.fill(body);
    if (on) { // wax glowing under the flame (subsurface)
      ctx.globalCompositeOperation = 'screen';
      const gs = ctx.createLinearGradient(t[0], t[1], t[0] - ax * len * .42, t[1] - ay * len * .42);
      gs.addColorStop(0, 'rgba(255,240,205,.62)'); gs.addColorStop(.35, 'rgba(190,236,150,.22)'); gs.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gs; ctx.fill(body);
    }
    ctx.restore();
    // cap (melted pool)
    ctx.beginPath(); ctx.ellipse(t[0], t[1], wt, capRy, Math.atan2(ny, nx), 0, Math.PI * 2);
    const cg = ctx.createRadialGradient(t[0], t[1], 0, t[0], t[1], wt);
    cg.addColorStop(0, on ? 'rgba(255,250,226,1)' : rgb(col, .7 * L)); cg.addColorStop(1, rgb(col, (on ? 1.05 : .8) * L, 1, .5));
    ctx.fillStyle = cg; ctx.fill();
    // drips
    if (on || cd.sh) cd.drips.forEach(d => {
      const s0x = t[0] + nx * d.u * wt * .62 + ax * capRy * .4, s0y = t[1] + ny * d.u * wt * .62 + ay * capRy * .4;
      const L2 = d.len * sc, w = d.w * sc;
      const ex = s0x - ax * L2, ey = s0y - ay * L2;
      ctx.beginPath();
      ctx.moveTo(s0x - nx * w * .7, s0y - ny * w * .7);
      ctx.quadraticCurveTo(s0x - ax * L2 * .5 - nx * w * .45, s0y - ay * L2 * .5 - ny * w * .45, ex - nx * w * .5, ey - ny * w * .5);
      ctx.arc(ex, ey, w * .62, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true);
      ctx.quadraticCurveTo(s0x - ax * L2 * .5 + nx * w * .45, s0y - ay * L2 * .5 + ny * w * .45, s0x + nx * w * .7, s0y + ny * w * .7);
      ctx.closePath();
      const dg = ctx.createLinearGradient(s0x, s0y, ex, ey);
      dg.addColorStop(0, rgb(col, 1.08 * L, 1, .5)); dg.addColorStop(1, rgb(col, .78 * L, 1, .4));
      ctx.fillStyle = dg; ctx.fill();
      ctx.strokeStyle = `rgba(255,252,236,${.35 * L})`; ctx.lineWidth = Math.max(.6, w * .18);
      ctx.beginPath(); ctx.moveTo(s0x - nx * w * .25, s0y - ny * w * .25); ctx.lineTo(ex - nx * w * .25 + ax * w * .4, ey - ny * w * .25 + ay * w * .4); ctx.stroke();
    });
    // wick
    const wl = .62 * sc, bend = on ? .15 : .32;
    const wx = t[0] - ax * capRy * .1, wy = t[1] - ay * capRy * .1;
    const tip = [wx - ax * wl - nx * wl * bend, wy - ay * wl - ny * wl * bend];
    ctx.strokeStyle = on ? '#2a1d12' : '#16100b'; ctx.lineWidth = Math.max(1, .1 * sc); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx - ax * wl * .6, wy - ay * wl * .6, tip[0], tip[1]); ctx.stroke();
    if (on) { ctx.fillStyle = 'rgba(255,150,70,.95)'; ctx.beginPath(); ctx.arc(tip[0], tip[1], Math.max(.8, .07 * sc), 0, 7); ctx.fill(); }
    ctx.restore();
    // cup in front of the candle foot
    ctx.save(); ctx.globalAlpha = alpha; ctx.filter = `blur(${bl.toFixed(1)}px)`;
    { // the cup is round, so it faces the camera (billboard) instead of turning edge-on
      const cc = C.pr([cd.x, cd.cupTop, 0]), cs = C.f / cc[2];
      const cu = C.pr([cd.x, cd.cupTop + 1, 0]), cang = Math.atan2(cu[0] - cc[0], -(cu[1] - cc[1]));
      const Lc = lightAt(cd.x, lit) * 1.15;
      ctx.translate(cc[0], cc[1]); ctx.rotate(cang); ctx.scale(cs, cs);
      const pts = cupPts(0, 0);
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], -p[1]) : ctx.moveTo(p[0], -p[1])); ctx.closePath();
      const cg2 = ctx.createLinearGradient(-1.12, 0, 1.12, 0);
      cg2.addColorStop(0, `rgb(${70 * Lc | 0},${44 * Lc | 0},${18 * Lc | 0})`); cg2.addColorStop(.35, `rgb(${214 * Lc | 0},${168 * Lc | 0},${92 * Lc | 0})`);
      cg2.addColorStop(.55, `rgb(${238 * Lc | 0},${206 * Lc | 0},${130 * Lc | 0})`); cg2.addColorStop(1, `rgb(${62 * Lc | 0},${38 * Lc | 0},${16 * Lc | 0})`);
      ctx.fillStyle = cg2; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -.06, 1.1, .2, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${246 * Lc | 0},${226 * Lc | 0},${160 * Lc | 0},.9)`; ctx.fill();
    }
    ctx.restore();
    if (on) drawFlame(ctx, light, C, cd, g, tip, alpha, bl);
  }

  // ---- flame: teardrop with teal base, shamrock-green body, near-white core, soft halo ----
  function tear(ctx, FW, FH, lean, sc, dv) {
    const P = (u, v) => { u *= sc; v = v * sc + dv; const k = Math.max(0, v / FH); return [u + lean * FH * k * k, -v]; };
    const bz = (a, b, c) => ctx.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]);
    ctx.beginPath(); const p0 = P(0, FH); ctx.moveTo(p0[0], p0[1]);
    bz(P(FW * .1, FH * .8), P(FW * .58, FH * .48), P(FW * .5, FH * .2));
    bz(P(FW * .45, -FH * .05), P(FW * .2, -FH * .17), P(0, -FH * .17));
    bz(P(-FW * .2, -FH * .17), P(-FW * .45, -FH * .05), P(-FW * .5, FH * .2));
    bz(P(-FW * .58, FH * .48), P(-FW * .1, FH * .8), P(0, FH));
    ctx.closePath();
  }
  function drawFlame(ctx, light, C, cd, g, tip, alpha, bl) {
    const z = g.t[2], s = C.f / z;
    const up = C.pr([g.top[0], g.top[1] + 1, g.top[2]]); const ang = Math.atan2(up[0] - g.t[0], -(up[1] - g.t[1]));
    const FH = (cd.sh ? 3.7 : 3.45) * cd.flick * (1 + .055 * Math.sin(T * 7.1 + cd.k * 1.7) + .03 * Math.sin(T * 13.3 + cd.k * 2.9)), FW = 1.12 * cd.wid * (1 + .025 * Math.sin(T * 9.4 + cd.k));
    const ox = tip[0], oy = tip[1] + .25 * s;
    // halo on the scene
    ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'screen';
    let hg = ctx.createRadialGradient(ox, oy - .9 * s, 0, ox, oy - .9 * s, 9 * s);
    hg.addColorStop(0, 'rgba(170,236,130,.40)'); hg.addColorStop(.12, 'rgba(139,227,106,.17)'); hg.addColorStop(.45, 'rgba(24,137,91,.05)'); hg.addColorStop(1, 'rgba(24,137,91,0)');
    ctx.fillStyle = hg; ctx.fillRect(ox - 9 * s, oy - 10 * s, 18 * s, 18 * s);
    hg = ctx.createRadialGradient(ox, oy - .5 * s, 0, ox, oy - .5 * s, 18 * s);
    hg.addColorStop(0, 'rgba(255,200,120,.10)'); hg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = hg; ctx.fillRect(ox - 18 * s, oy - 19 * s, 36 * s, 36 * s);
    ctx.restore();
    const paint = (c2, solid) => {
      c2.save(); c2.globalAlpha = alpha; c2.translate(ox, oy); c2.rotate(ang); c2.scale(s, s);
      // outer veil
      c2.filter = `blur(${(bl + .05 * s).toFixed(1)}px)`;
      tear(c2, FW, FH, cd.lean, 1.28, -.05);
      let lg = c2.createLinearGradient(0, .3, 0, -FH * 1.3);
      lg.addColorStop(0, 'rgba(47,183,201,.0)'); lg.addColorStop(.2, 'rgba(47,183,201,.45)'); lg.addColorStop(.5, 'rgba(139,227,106,.45)'); lg.addColorStop(1, 'rgba(139,227,106,0)');
      c2.fillStyle = solid ? 'rgba(198,240,179,.6)' : lg; c2.fill();
      // body
      c2.filter = `blur(${(bl + .014 * s).toFixed(1)}px)`;
      tear(c2, FW, FH, cd.lean, 1, 0);
      lg = c2.createLinearGradient(0, FH * .17, 0, -FH);
      lg.addColorStop(0, 'rgba(47,183,201,.9)'); lg.addColorStop(.14, 'rgba(70,200,175,.95)'); lg.addColorStop(.3, '#8be36a');
      lg.addColorStop(.66, 'rgba(178,240,140,.96)'); lg.addColorStop(.88, 'rgba(198,240,179,.55)'); lg.addColorStop(1, 'rgba(198,240,179,0)');
      c2.fillStyle = solid ? '#d8f6c8' : lg; c2.fill();
      // core
      c2.filter = `blur(${(bl + .03 * s).toFixed(1)}px)`;
      tear(c2, FW, FH, cd.lean, .52, FH * .05);
      const rg = c2.createRadialGradient(0, -FH * .3, 0, 0, -FH * .3, FH * .55);
      rg.addColorStop(0, '#fdfff4'); rg.addColorStop(.55, 'rgba(240,253,226,.92)'); rg.addColorStop(1, 'rgba(225,250,205,0)');
      c2.fillStyle = solid ? '#ffffff' : rg; c2.fill();
      if (!solid) { // dark zone around the wick
        c2.filter = `blur(${(bl + .02 * s).toFixed(1)}px)`;
        c2.fillStyle = 'rgba(30,70,60,.45)'; c2.beginPath(); c2.ellipse(0, -FH * .02, FW * .09, FH * .14, 0, 0, 7); c2.fill();
      }
      c2.restore();
    };
    paint(ctx, false);
    if (light) paint(light, true);
  }

  // ---- sill (stone) and pools of light ----
  function drawSill(ctx, C, lit, cfg) {
    const near = cfg.sillNear ?? -16;
    const top = [[-80, 0, near], [80, 0, near], [80, 0, ZG + .5], [-80, 0, ZG + .5]];
    const zs = C.tr([0, 0, 0])[2];
    ctx.save(); ctx.filter = `blur(${Math.min(6, C.blur(zs)).toFixed(1)}px)`;
    if (polyPath(ctx, C, top)) {
      const p1 = C.pr([0, 0, ZG]), p2 = C.pr([0, 0, Math.max(near, -8)]);
      const g = ctx.createLinearGradient(0, p1[1], 0, Math.max(p1[1] + 2, p2[1]));
      g.addColorStop(0, '#1a130e'); g.addColorStop(1, '#0d0907'); ctx.fillStyle = g; ctx.fill();
    }
    // front edge face
    if (polyPath(ctx, C, [[-80, 0, near], [80, 0, near], [80, -4, near], [-80, -4, near]])) { ctx.fillStyle = '#21180f'; ctx.fill(); }
    ctx.restore();
    // pools
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    lit.forEach(k => {
      const x = (k - 4) * G, c = C.pr([x, 0, -.3]);
      const rx = Math.abs(C.pr([x + 10, 0, -.3])[0] - c[0]) || 1, ry = Math.max(2, Math.abs(C.pr([x, 0, -10.3])[1] - c[1]) * .9 + Math.abs(C.pr([x, 0, 9.7])[1] - c[1]) * .1);
      ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, Math.min(1, ry / rx));
      const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      pg.addColorStop(0, 'rgba(190,226,140,.20)'); pg.addColorStop(.4, 'rgba(176,140,70,.09)'); pg.addColorStop(1, 'rgba(176,140,70,0)');
      ctx.fillStyle = pg; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
    });
    ctx.restore();
    // contact shadow under the foot
    const f = C.pr([0, 0, 0]), fr = Math.abs(C.pr([4.4, 0, 0])[0] - f[0]) || 1, fry = Math.max(2, Math.abs(C.pr([0, 0, -4.4])[1] - f[1]));
    ctx.save(); ctx.translate(f[0], f[1]); ctx.scale(1, Math.min(1, fry / fr));
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, fr); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(-fr, -fr, fr * 2, fr * 2); ctx.restore();
  }

  // ---- window frame (painted wood) ----
  const OPEN = { x0: -46, x1: 46, y0: 0, y1: 80 };
  function drawFrame(ctx, C, lit, cfg) {
    const bars = [];
    const fw = 2.6;
    (cfg.mullions || [-27, 29]).forEach(x => bars.push([[x - fw / 2, 0, ZG], [x + fw / 2, 0, ZG], [x + fw / 2, OPEN.y1, ZG], [x - fw / 2, OPEN.y1, ZG], x]));
    (cfg.transoms || [41]).forEach(y => bars.push([[OPEN.x0, y - fw / 2, ZG], [OPEN.x1, y - fw / 2, ZG], [OPEN.x1, y + fw / 2, ZG], [OPEN.x0, y + fw / 2, ZG], 0]));
    const bz = C.blur(C.tr([0, 20, ZG])[2]);
    ctx.save(); ctx.filter = `blur(${bz.toFixed(1)}px)`;
    bars.forEach(b => {
      const pts = b.slice(0, 4);
      if (!polyPath(ctx, C, pts)) return;
      ctx.fillStyle = '#100b08'; ctx.fill();
      const L = lightAt(b[4], lit);
      ctx.strokeStyle = `rgba(214,196,128,${.16 * L})`; ctx.lineWidth = 1.4; ctx.stroke();
    });
    // the lower rail where glass meets the sill
    if (polyPath(ctx, C, [[OPEN.x0, 0, ZG], [OPEN.x1, 0, ZG], [OPEN.x1, 2.2, ZG], [OPEN.x0, 2.2, ZG]])) { ctx.fillStyle = '#120d09'; ctx.fill(); }
    ctx.restore();
  }

  function render(canvas, cfg) {
    W = canvas.width; H = canvas.height; T = cfg.t || 0;
    const ctx = canvas.getContext('2d');
    const C = camera(cfg.cam), M = mirror(C);
    const lit = litSet(cfg.night);
    const light = document.createElement('canvas'); light.width = W; light.height = H; const lctx = light.getContext('2d');
    // wall (room side) then the window opening
    ctx.fillStyle = '#0c0907'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (polyPath(ctx, C, [[OPEN.x0, 0, ZG], [OPEN.x1, 0, ZG], [OPEN.x1, OPEN.y1, ZG], [OPEN.x0, OPEN.y1, ZG]])) ctx.clip();
    drawOutside(ctx, C, cfg.night, cfg.seedShift || 0);
    // glass: faint warm sheen + the lamp's reflection
    ctx.fillStyle = 'rgba(40,28,18,.18)'; ctx.fillRect(0, 0, W, H);
    if (cfg.reflect !== 0) {
      const a = cfg.reflect ?? .3;
      drawLamp(ctx, M, lit, a * .6);
      const ordM = CANDLES.slice().sort((p, q) => M.tr([q.x, 18, 0])[2] - M.tr([p.x, 18, 0])[2]);
      ordM.forEach(cd => drawCandle(ctx, null, M, cd, lit, lit.has(cd.k), a, true));
    }
    ctx.restore();
    drawFrame(ctx, C, lit, cfg);
    drawSill(ctx, C, lit, cfg);
    drawLamp(ctx, C, lit, 1);
    const ord = CANDLES.slice().sort((p, q) => C.tr([q.x, 18, 0])[2] - C.tr([p.x, 18, 0])[2]);
    ord.forEach(cd => drawCandle(ctx, lctx, C, cd, lit, lit.has(cd.k), 1, false));
    // bloom
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    [[4, .6], [18, .42], [60, .26], [150, .12]].forEach(([b, a]) => { ctx.globalAlpha = a * (cfg.bloom || 1); ctx.filter = `blur(${b}px)`; ctx.drawImage(light, 0, 0); });
    ctx.restore();
    // warm room light: amber spill around the lamp so the night reads warm, not olive
    { const c = C.pr([0, 6, 0]), rr = Math.max(500, 26 * C.f / Math.max(10, c[2]));
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const wg = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], rr);
      wg.addColorStop(0, `rgba(255,170,84,${.10 + .012 * cfg.night})`); wg.addColorStop(.5, 'rgba(200,120,50,.04)'); wg.addColorStop(1, 'rgba(200,120,50,0)');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // vignette
    const vg = ctx.createRadialGradient(W * (cfg.vx ?? .5), H * (cfg.vy ?? .38), H * .2, W * .5, H * .5, H * .85);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  window.HK = { render };
})();
