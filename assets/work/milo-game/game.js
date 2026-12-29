/* Milo: a Hebrew platform game. © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Pure canvas 2D. The simulation has no DOM access, so the same file runs in the browser and in the test harness. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.MiloGame = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const TS = 32, LH = 13, HE = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ';
const Y = t => (LH - t) * TS, X = t => t * TS;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const isHe = s => /[\u0590-\u05ff]/.test(s);

/* ---------- the language side ---------- */
const LET = { // letter: English name, sound, Hebrew name for speech
  'א': ['Alef', 'silent', 'אָלֶף'], 'ב': ['Bet', 'b or v', 'בֵּית'], 'ג': ['Gimel', 'g', 'גִּימֶל'], 'ד': ['Dalet', 'd', 'דָּלֶת'], 'ה': ['He', 'h', 'הֵא'],
  'ו': ['Vav', 'v, o or u', 'וָו'], 'ז': ['Zayin', 'z', 'זַיִן'], 'ח': ['Khet', 'kh', 'חֵית'], 'ט': ['Tet', 't', 'טֵית'], 'י': ['Yod', 'y or i', 'יוֹד'],
  'כ': ['Kaf', 'k or kh', 'כַּף'], 'ל': ['Lamed', 'l', 'לָמֶד'], 'מ': ['Mem', 'm', 'מֵם'], 'נ': ['Nun', 'n', 'נוּן'], 'ס': ['Samekh', 's', 'סָמֶךְ'],
  'ע': ['Ayin', 'silent', 'עַיִן'], 'פ': ['Pe', 'p or f', 'פֵּא'], 'צ': ['Tsadi', 'ts', 'צָדִי'], 'ק': ['Kof', 'k', 'קוֹף'], 'ר': ['Resh', 'r', 'רֵישׁ'],
  'ש': ['Shin', 'sh or s', 'שִׁין'], 'ת': ['Tav', 't', 'תָּו'] };
/* cubes are listed in the order of the places in the level; "word" is what opens the way */
const MODES = {
  new: { name: 'New to Hebrew', ui: 'en', ghost: true, hearts: 5, ember: .8, sink: 0, stages: [
    { word: 'דוב', say: 'דֹּב', snd: ['d', 'o', 'v'], tr: 'dov', en: 'bear', cubes: 'רדזוכנב' }, { word: 'שלג', say: 'שֶׁלֶג', snd: ['sh', 'l', 'g'], tr: 'sheleg', en: 'snow', opts: ['שס', 'לכ', 'גנ'] },
    { word: 'קרח', say: 'קֶרַח', snd: ['k', 'r', 'kh'], tr: 'kerakh', en: 'ice', cubes: 'קכדרחה' }, { word: 'ארטיק', say: 'אַרְטִיק', snd: ['a', 'r', 't', 'i', 'k'], tr: 'artik', en: 'popsicle', cubes: 'טאתקירכע' }] },
  some: { name: 'I read a little', ui: 'en', ghost: false, hearts: 4, ember: 1, sink: 0, stages: [
    { word: 'דוב', say: 'דֹּב', snd: ['d', 'o', 'v'], tr: 'dov', en: 'bear', cubes: 'דרוזנכב' }, { word: 'שלג', say: 'שֶׁלֶג', snd: ['sh', 'l', 'g'], tr: 'sheleg', en: 'snow', opts: ['סש', 'לכ', 'נג'] },
    { word: 'קרח', say: 'קֶרַח', snd: ['k', 'r', 'kh'], tr: 'kerakh', en: 'ice', cubes: 'כקדרהח' }, { word: 'ארטיק', say: 'אַרְטִיק', snd: ['a', 'r', 't', 'i', 'k'], tr: 'artik', en: 'popsicle', cubes: 'טעתקארכי' }] },
  fluent: { name: 'עברית שוטפת', ui: 'he', ghost: false, hearts: 3, ember: 1.35, sink: 2.2, stages: [
    { word: 'קוטב', say: 'קוֹטֶב', he: 'קצה העולם, הכי קר שיש', cubes: 'כקתוטעב' }, { word: 'קרח', say: 'קֶרַח', he: 'מים שקפאו', opts: ['כק', 'רע', 'כח'] },
    { word: 'כפור', say: 'כְּפוֹר', he: 'מכסה את הדשא בבוקר קר', cubes: 'קכבפור' }, { word: 'ארטיק', say: 'אַרְטִיק', he: 'קר, מתוק ועל מקל', cubes: 'תאטכירקע' }] }
};
const T = { en: { opens: 'The gate is open', find: 'Break the ice letters in order', bump: 'Hebrew reads right to left. Jump up into the letters in that order', step: 'Step on the right letters', order: 'Good letter, but not its turn yet', wrong: 'Not this one', first: 'Finish the word before this one first', back: 'Back you go', done: 'Level 1 cleared', time: 'Time', pops: 'Popsicles', fish: 'Golden fish', slips: 'Wrong letters', again: 'Play again', pause: 'Paused', go: 'Press to go on', smash: 'Jump, then press down to smash the ice' },
  he: { opens: 'השער נפתח', find: 'שוברים את האותיות לפי הסדר', bump: 'קופצים ושוברים את האותיות, לפי הסדר', step: 'קופצים על האותיות הנכונות', order: 'אות נכונה, אבל לא עכשיו', wrong: 'זאת לא האות הנכונה', first: 'קודם מסיימים את המילה הקודמת', back: 'ממשיכים מהנקודה האחרונה', done: 'סיימת את שלב 1', time: 'זמן', pops: 'ארטיקים', fish: 'דגי זהב', slips: 'טעויות', again: 'עוד סיבוב', pause: 'הפסקה', go: 'לחיצה אחת וממשיכים', smash: 'קופצים ולוחצים למטה כדי לשבור' } };

const NEXT = { new: 'some', some: 'fluent' };
/* ---------- the level ---------- */
const PLACES = {
  s0: [[7.4, 5.5], [10.6, 5.5], [15.9, 7.0], [18.2, 7.0], [27, 9.0], [31.3, 5.5], [39.4, 5.9]],
  s2: [[80.6, 3], [89, 3], [94.6, 6.8], [100, 9.3], [106, 8.6], [109.4, 6.4]],
  s3: [[131.2, 5.4], [133.6, 8.6], [137, 5.4], [141, 10.5], [145, 5.4], [149, 8.6], [152.6, 5.4], [155.4, 3]]
};
const GATES = [[43.4, 4, 0], [127.4, 3, 2], [158.6, 4.2, 3]];
const BRIDGE = { at: 1, cols: [56.6, 61, 65.4], tops: [[2.5, 5.4], [5.9, 3.0], [2.7, 5.6]], end: 69.4 };
const EMBERS = [[25, 31, 3], [38.6, 41.4, 4], [48, 53, 4], [74.5, 79, 3], [98.6, 101.4, 7], [129, 138, 3], [140, 151, 3]];
const EMBERS_HARD = [[15, 19, 4.5], [131.4, 134.6, 6.2], [139.4, 142.6, 8.2]];
const ICICLES = [79.4, 82.6, 86.6, 88];
const PLANKS = [{ x: 32.9, y: 3.3, dx: 2.6, dy: 0, t: 4.2 }, { x: 112.8, y: 3.2, dx: 0, dy: 2.6, t: 4.4 }, { x: 116.4, y: 4.6, dx: 2.6, dy: 0, t: 4.4 }, { x: 121.9, y: 3.0, dx: 0, dy: 2.2, t: 3.8 }];
const CHECKS = [[41, 4], [50.4, 4], [73.6, 3], [104.6, 4], [128.8, 3]];
const FISH = [[28.9, 8.3], [90.9, 5.2], [106.9, 11.6]];
const SIGNS = [[4.2, 3]];
function popList() {
  const a = [], line = (x, y, n, d = 1) => { for (let i = 0; i < n; i++) a.push([x + i * d, y]); }, arc = (x, y, w, h, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); a.push([x + w * k, y + h * 4 * k * (1 - k)]); } };
  line(5.6, 3.9, 1); arc(13, 5.2, 2, .8, 3); arc(20.2, 6.3, 3, 1.5, 4); line(25.6, 7.5, 1); line(28.4, 7.5, 1); line(26, 3.9, 4, 1.2); arc(32.4, 5.2, 4.4, 1, 4); line(39, 5, 3, 1.1);
  line(47.4, 5, 3, 1.1); arc(53.6, 6.4, 3, 1.2, 3); arc(58, 6.6, 2.4, 1, 3); arc(62.4, 6.6, 2.4, 1, 3); arc(66.8, 5.6, 2.2, 1, 3); line(75, 3.9, 3, 1.1); line(84.6, 5.4, 3, .9); line(93.6, 10.3, 3, .95); line(98.8, 7.9, 1); line(101.2, 7.9, 1); line(110, 4.9, 1);
  arc(112.4, 7, 0, 0, 2); line(117, 6.4, 3, 1); line(121.4, 6.4, 2, 1); line(131.6, 7.1, 1); line(134.4, 7.1, 1); line(139.8, 9.1, 1); line(142.2, 9.1, 1); line(147.6, 7.1, 1); line(150.4, 7.1, 1); line(136, 3.9, 3, 1); line(144, 3.9, 3, 1);
  return a.filter((p, i) => !a.some((q, j) => j < i && Math.abs(q[0] - p[0]) < .3 && Math.abs(q[1] - p[1]) < .3));
}

function create(o) {
  const A = o.assets, LV = o.level, au = o.audio || {}, sfx = (n, a) => au.sfx && au.sfx(n, a), speak = (s, l) => au.speak && au.speak(s, l);
  const mk = o.makeCanvas, S = A.atlas.s, W0 = LV.w * TS;
  let rnd = 1234567; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647, RR = (a, b) => a + (b - a) * R();
  const G = { mode: 'new', state: 'title', t: 0, W: 480, H: 270, cam: { x: 0, y: 0 }, shake: 0, sel: 0, touch: false };
  const solids = LV.solids.map(s => ({ x: X(s[0]), y: Y(s[2]), w: X(s[1] - s[0]), h: X(s[2] - s[3]), one: s[3] > .5 && s[2] < LH, ceil: s[2] >= LH }));
  const WY = Y(LV.water);

  /* ---------- set up a run ---------- */
  function start(mode) {
    const M = MODES[mode]; G.mode = mode; G.at = 0; G.M = M; G.L = T[M.ui]; G.state = 'play'; G.hits = {}; G.time = 0; G.slips = 0; G.pops = 0; G.stage = 0; G.need = 0; G.maxH = M.hearts; G.hearts = M.hearts; G.parts = []; G.fly = []; G.card = null; G.note = null; G.freeze = 0; G.wait = 0;
    G.m = { x: X(2.2), y: Y(3) - 72, w: 30, h: 72, vx: 0, vy: 0, dir: 1, gr: true, coy: 0, buf: 0, an: 'idle', ft: 0, inv: 0, hurt: 0, slam: 0, safe: [X(2.2), Y(3)], ck: [X(2.2), Y(3)], land: 0, look: 0, ride: null, jumpHeld: false, squash: 0 };
    G.cubes = [];
    ['s0', null, 's2', 's3'].forEach((k, st) => { if (k) PLACES[k].forEach((p, i) => G.cubes.push({ x: X(p[0]) - 19, y: Y(p[1]) - 38, w: 38, h: 38, ch: M.stages[st].cubes[i], st, hit: 0, bad: 0, cd: 0, seed: i * 1.7, gone: false })); });
    G.floes = []; const B = BRIDGE, bs = M.stages[1];
    B.cols.forEach((c, i) => [0, 1].forEach(j => G.floes.push({ col: i, x: X(c) - 32, y0: Y(B.tops[i][j]), y: Y(B.tops[i][j]), w: 65, h: 39, ch: bs.opts[i][j], ok: bs.opts[i][j] === bs.word[i], crack: 0, gone: 0, sink: 0, low: B.tops[i][j] < 2.8, hang: B.tops[i][j] > 4, lit: false, seed: i + j * 2 })));
    G.floes.push({ col: 3, x: X(B.end) - 32, y0: Y(2.5), y: Y(2.5), w: 65, h: 39, ch: '', ok: true, crack: 0, gone: 0, sink: 0, low: true, safe: true, lit: false, seed: 5 });
    G.gates = GATES.map(g => ({ x: X(g[0]), y: Y(g[1]), st: g[2], open: 0 }));
    G.embers = EMBERS.concat(mode === 'fluent' ? EMBERS_HARD : []).map((e, i) => ({ x: X((e[0] + e[1]) / 2), y: Y(e[2]), a: X(e[0]), b: X(e[1]), d: i % 2 ? 1 : -1, v: (30 + (i % 3) * 8) * M.ember, dead: 0, t: i * .3 }));
    G.icicles = ICICLES.map(x => ({ x: X(x), y0: Y(8.6), y: Y(8.6), vy: 0, st: 0, t: 0 }));
    G.planks = PLANKS.map(p => ({ p, x: X(p.x), y: Y(p.y), w: 96, h: 12, px: 0, py: 0, vx: 0, vy: 0 }));
    G.checks = CHECKS.map(c => ({ x: X(c[0]), y: Y(c[1]), on: false })); G.popsicles = popList().map((p, i) => ({ x: X(p[0]), y: Y(p[1]), got: false, s: i }));
    G.fish = FISH.map((p, i) => ({ x: X(p[0]), y: Y(p[1]), got: false, s: i })); G.nf = 0; G.goal = { x: X(162.4), y: Y(4.2), got: 0 }; G.cam.x = 0; G.cam.y = LH * TS - G.H; G.total = G.popsicles.length;
    prompt(); sfx('start');
  }
  const stage = () => G.M.stages[G.stage], helping = () => G.mode === 'new' && (G.stage === 0 || G.help > 0 || G.stuck > 9);
  const snd = (w, i) => (w.snd && w.snd[i]) || LET[w.word[i]][1];
  function prompt() { const s = stage(); if (!s) return; if (G.mode === 'some') G.peek = 2.6; say(s.opts ? G.L.step : G.stage === 0 ? G.mode === 'some' ? G.L.bump.split('. ')[1] : G.L.bump : G.L.find, G.stage === 0 ? 6 : 3.2); if (G.M.ui === 'he') speak(s.he, 'he'); else speak(s.say, 'he'); }
  function say(txt, t, col) { G.note = { txt, t: t || 1.8, col: col || '#fff' }; if (o.announce) o.announce(txt); }

  /* ---------- effects ---------- */
  function burst(x, y, n, col, sp, up, g, sz) { for (let i = 0; i < n && G.parts.length < 420; i++) { const a = RR(0, 6.28), v = RR(.25, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), t: 0, l: RR(.35, .9), c: col[i % col.length], g: g === undefined ? 700 : g, s: RR(1, sz || 3) | 0 }); } }
  const ICE = ['#ffffff', '#bff3ff', '#5cc8ff', '#2c7deb'], PINK = ['#ffffff', '#ffb4ec', '#ff4fa3', '#eb2ac7'], SNOW = ['#ffffff', '#dde4ff', '#a9a6ee'];

  /* ---------- learning events ---------- */
  function good(ch, x, y) {
    const s = stage(), i = G.need; G.need++; G.note = null; G.last = null; G.stuck = 0; G.help = 0; G.fly.push({ ch, x, y, t: 0, i }); const l = LET[ch]; G.card = { ch, t: 1.7, a: l[0], b: snd(s, i) }; speak(l[2], 'he'); sfx('letter', i); if (o.announce) o.announce(l[0]);
    if (G.need >= s.word.length) { G.doneT = .9; }
  }
  function finishWord() {
    const s = stage(), g = G.gates.find(g => g.st === G.stage); G.last = { s, t: 3.2 }; speak(s.say, 'he'); sfx('word'); if (g) { g.open = .001; say(G.L.opens, 2.4, '#ffd0f0'); } G.stage++; G.need = 0; G.nextPrompt = 3.3;
  }
  function bad(c, kind) {
    if (kind === 'order') { say(G.L.order, 1.6, '#bff3ff'); sfx('soft'); return; }
    G.slips++; G.help = 5; if (G.mode === 'some') G.peek = 1.8; c.bad = .6; G.shake = 5; say(G.L.wrong + (G.M.ui === 'en' && LET[c.ch] ? ': ' + LET[c.ch][0] : ''), 1.6, '#ffb4ec'); sfx('wrong');
    if (G.mode === 'fluent') hurt(0, true); else dropPops(3);
  }
  function dropPops(n) { n = Math.min(n, G.pops); G.pops -= n; for (let i = 0; i < n; i++) G.parts.push({ x: G.m.x + 15, y: G.m.y + 10, vx: RR(-120, 120), vy: RR(-280, -160), t: 0, l: .9, c: 'pop', g: 700, s: 1 }); }
  function hitCube(c) {
    if (c.cd > 0 || c.gone) return; c.cd = .35; c.hit = .22; const s = stage();
    if (!s || c.st !== G.stage || G.need >= s.word.length) { if (s && c.st > G.stage) say(G.L.first, 2, '#bff3ff'); sfx('bonk'); return; }
    if (c.ch === s.word[G.need]) { c.gone = true; burst(c.x + 19, c.y + 19, 34, ICE, 230, 90, 700, 5); G.shake = 6; G.freeze = .06; sfx('smash'); good(c.ch, c.x + 19, c.y + 19); }
    else if (s.word.indexOf(c.ch, G.need) >= 0) bad(c, 'order'); else { bad(c); }
  }
  function hurt(dx, soft) {
    const m = G.m; if (m.inv > 0 || G.state !== 'play') return; G.hearts--; m.inv = 1.6; sfx('hurt'); G.shake = 7;
    if (!soft) { m.hurt = .42; m.vx = dx * 150; m.vy = -260; m.slam = 0; }
    if (G.hearts <= 0) { G.state = 'out'; G.wait = 1.5; say(G.L.back, 1.5); }
  }
  function respawn(full) { const m = G.m, p = full ? m.ck : m.safe; m.x = p[0]; m.y = p[1] - m.h - 2; m.vx = m.vy = 0; m.slam = 0; m.hurt = 0; m.inv = 1.6; m.ride = null; m.sunk = 0; if (full) G.hearts = G.maxH; G.floes.forEach(f => { if (f.gone) { f.gone = 0; f.crack = 0; f.sink = 0; } f.sink = 0; }); burst(m.x + 15, m.y + 40, 18, SNOW, 130, 40, 300, 3); }

  /* ---------- movement ---------- */
  function boxes() { const b = []; for (const s of solids) b.push(s); for (const c of G.cubes) if (!c.gone) b.push(c); for (const f of G.floes) if (!f.gone) { f.one = true; b.push(f); } for (const p of G.planks) { p.one = true; b.push(p); } for (const g of G.gates) if (!(g.open > .35)) { g.box = g.box || { x: g.x - 20, y: -600, w: 40, h: g.y + 600, gate: g }; b.push(g.box); } return b; }
  const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function move(dt, inp) {
    const m = G.m, pressed = inp.jump && !m.jumpHeld; m.jumpHeld = inp.jump;
    if (pressed) m.buf = .13; else m.buf -= dt; m.coy = m.gr ? .10 : m.coy - dt; m.inv -= dt; m.land -= dt; m.hurt -= dt;
    const ctl = m.hurt <= 0 && m.slam === 0 && G.state === 'play', ax = ctl ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, MAX = 186;
    if (ax) { const turn = Math.sign(m.vx) !== ax && Math.abs(m.vx) > 20; m.skid = turn && m.gr; m.vx = clamp(m.vx + ax * (m.gr ? (turn ? 1750 : 1050) : 860) * dt, -MAX, MAX); m.dir = ax; }
    else { m.skid = false; const f = (m.gr ? 1150 : 260) * dt; m.vx = Math.abs(m.vx) < f ? 0 : m.vx - Math.sign(m.vx) * f; }
    if (m.buf > 0 && m.coy > 0 && ctl) { m.vy = -548 + Math.min(0, m.ride ? (m.ride.vy || 0) * .4 : 0); m.buf = 0; m.coy = 0; m.gr = false; m.ride = null; m.jcut = true; sfx('jump'); burst(m.x + 15, m.y + m.h, 6, SNOW, 60, 10, 200, 3); }
    if (m.jcut && !inp.jump && m.vy < -190) { m.vy = -190; m.jcut = false; } if (m.vy >= 0) m.jcut = false;
    if (inp.down && !m.downHeld && !m.gr && m.slam === 0 && m.hurt <= 0 && G.state === 'play') { m.slam = .20; m.vx = 0; m.vy = -60; sfx('spin'); } m.downHeld = inp.down;
    if (m.slam > 0) { m.slam -= dt; m.vy = -40; if (m.slam <= 0) { m.slam = -1; m.vy = 640; } }
    else if (m.slam === -1) m.vy = 640;
    else m.vy = Math.min(m.vy + (m.vy < 0 ? 1380 : Math.abs(m.vy) < 60 ? 1300 : 1900) * dt, 520);
    if (m.ride) { m.x += m.ride.dx || 0; m.y += m.ride.dy || 0; }
    const B = boxes(); m.x += m.vx * dt; m.x = clamp(m.x, 4, W0 - m.w - 4);
    for (const b of B) if (!b.one && over(m, b)) { if (m.y + m.h - b.y < 9 && m.vy >= 0) { m.y = b.y - m.h; continue; } if (m.x + m.w / 2 < b.x + b.w / 2) m.x = b.x - m.w; else m.x = b.x + b.w; m.vx = 0; }
    let back = false; const py = m.y + m.h, was = m.gr; m.y += m.vy * dt; m.gr = false; m.ride = null;
    for (const b of B) {
      if (!over(m, b) && !(m.vy >= 0 && m.x < b.x + b.w && m.x + m.w > b.x && Math.abs(m.y + m.h - b.y) < .01)) continue;
      if (b.one) { if (m.vy >= 0 && py <= b.y + 6 + Math.max(0, -(b.dy || 0)) + Math.abs(b.dy || 0)) landOn(b); }
      else if (m.vy >= 0 && py <= b.y + 12) landOn(b);
      else if (m.vy < 0 && m.y > b.y) { m.y = b.y + b.h; m.vy = 40; if (b.ch) { hitCube(b); m.bump = .16; } else sfx('bonk'); }
    }
    if (m.gr && !was) { m.land = .10; if (Math.abs(m.x - m.lx) > 0) burst(m.x + 15, m.y + m.h, 5, SNOW, 70, 14, 260, 3); sfx('land'); }
    m.lx = m.x; m.bump = (m.bump || 0) - dt; if (back) { respawn(false); say(G.L.first, 2.4, '#ffd0f0'); }
    function landOn(b) {
      m.y = b.y - m.h; const sl = m.slam === -1; m.vy = 0; m.gr = true; m.ride = b.p || b.col !== undefined ? b : null;
      if (sl) { m.slam = 0; m.slamT = .22; G.shake = 6; sfx('slam'); burst(m.x + 15, m.y + m.h, 16, SNOW, 170, 60, 500, 4); if (b.st !== undefined && b.ch) hitCube(b); }
      if (b.col !== undefined && !(b.safe && G.stage !== 1)) stepFloe(b);
      if (G.stage === 1 && G.need < 3 && b.col === undefined && m.x > X(BRIDGE.end)) back = true; // over the water with the word unfinished: back to the last good letter
      if (!b.p && b.col === undefined && b.st === undefined && !b.gate && b.x + 14 < m.x && m.x + m.w < b.x + b.w - 14 && !back) m.safe = [m.x, b.y];
      if (b.col !== undefined && (b.lit || b.safe && G.stage > 1)) m.safe = [b.x + 20, b.y0];
    }
    m.slamT = (m.slamT || 0) - dt;
    if (m.y + m.h > WY + 26 && !m.sunk) { m.sunk = .6; sfx('splash'); burst(m.x + 15, WY, 30, ICE, 200, 170, 800, 4); m.vy = 60; }
    if (m.sunk) { m.sunk -= dt; m.vy = 70; m.vx = 0; if (m.sunk <= 0) { m.sunk = 0; m.inv = 0; hurt(0, true); if (G.state === 'play') respawn(false); } }
  }
  function stepFloe(f) {
    if (f.lit || f.crack > 0 || G.stage !== 1 || G.need >= stage().word.length) return;
    if (f.col !== G.need) { // a letter out of turn never carries him on: it gives way almost at once
      f.crack = .40; if (f.col > G.need) { say(f.ok ? G.L.order : G.L.wrong, 1.6, '#bff3ff'); G.help = 5; } sfx('soft'); return;
    }
    if (f.ok) { f.lit = true; f.glow = 1; burst(f.x + 32, f.y, 18, ICE, 140, 80, 400, 3); sfx('letterstep'); good(f.ch, f.x + 32, f.y + 18); } else { f.crack = .001; bad(f); }
  }

  /* ---------- one step of the world ---------- */
  function step(dt, inp) {
    G.t += dt; if (G.state === 'title' || G.state === 'pause') return;
    if (G.freeze > 0) { G.freeze -= dt; return; }
    G.shake = Math.max(0, G.shake - dt * 22); const m = G.m;
    if (G.state === 'play') G.time += dt;
    for (const p of G.planks) { const q = p.p, k = .5 - .5 * Math.cos(G.t * 6.283 / q.t), nx = X(q.x + q.dx * k) - 0, ny = Y(q.y + q.dy * k); p.dx = nx - p.x; p.dy = ny - p.y; p.vy = p.dy / dt; p.x = nx; p.y = ny; }
    for (const f of G.floes) {
      const on = m.ride === f, bob = f.low ? Math.sin(G.t * 1.7 + f.seed * 2) * 2 : Math.sin(G.t * 1.2 + f.seed) * 3; f.press = lerp(f.press || 0, on ? 5 : 0, .15);
      if (f.crack > 0) { f.crack += dt; if (f.crack > .62 && !f.gone) { f.gone = 2.4; burst(f.x + 32, f.y + 18, 36, ICE, 210, 60, 700, 5); sfx('smash'); if (m.ride === f) m.ride = null; } }
      if (f.gone) { f.gone -= dt; if (f.gone <= 0) { f.gone = 0; f.crack = 0; f.sink = 0; } }
      if (G.M.sink && f.lit && !f.safe && on) f.sink += dt * 14; else f.sink = Math.max(0, f.sink - dt * 10);
      const ny = f.y0 + bob + f.press + f.sink; f.dy = ny - f.y; f.y = ny; f.dx = 0; f.glow = Math.max(0, (f.glow || 0) - dt * .6);
    }
    if (G.state === 'win') { G.winT += dt; m.vx = 0; }
    if (G.state !== 'out') move(dt, G.state === 'win' ? {} : inp); else { G.wait -= dt; if (G.wait <= 0) { G.state = 'play'; respawn(true); } }
    for (const c of G.cubes) { c.cd -= dt; c.hit -= dt; c.bad -= dt; }
    const mb = { x: m.x + 3, y: m.y + 8, w: m.w - 6, h: m.h - 8 };
    for (const e of G.embers) {
      if (e.dead) { e.dead += dt; continue; } e.t += dt; if (Math.abs(e.x - m.x) > 700) continue; e.x += e.d * e.v * dt; if (e.x < e.a) e.d = 1; if (e.x > e.b) e.d = -1; if (R() < dt * 7) G.parts.push({ x: e.x + RR(-8, 8), y: e.y - 56, vx: 0, vy: -34, t: 0, l: .5, c: '#ffb22e', g: -40, s: 1 });
      const eb = { x: e.x - 11, y: e.y - 44, w: 22, h: 44 };
      if (over(mb, eb)) { if ((m.vy > 60 || m.slam === -1) && m.y + m.h < e.y - 8) { e.dead = .001; m.vy = m.slam === -1 ? 640 : inp.jump ? -430 : -300; if (m.slam !== -1) m.jcut = false; sfx('steam'); burst(e.x, e.y - 14, 22, ['#ffffff', '#ffe9c9', '#ffb22e', '#a9a6ee'], 120, 70, -60, 5); G.popsicles.push({ x: e.x, y: e.y - 26, got: false, s: 0, pop: 1 }); G.total++; } else hurt(m.x < e.x ? -1 : 1); }
    }
    for (const i of G.icicles) {
      if (i.st === 0 && Math.abs(m.x + 15 - i.x) < 46 && m.y > i.y0) { i.st = 1; i.t = .5; sfx('crackle'); }
      else if (i.st === 1) { i.t -= dt; if (i.t <= 0) i.st = 2; } else if (i.st === 2) { i.vy += 1000 * dt; i.y += i.vy * dt; if (over(mb, { x: i.x - 6, y: i.y, w: 12, h: 44 })) { hurt(m.x + 15 < i.x ? -1 : 1); i.st = 3; } let gy = Y(3); for (const s of solids) if (!s.ceil && i.x > s.x && i.x < s.x + s.w && s.y < gy) gy = s.y; if (i.y + 44 > gy) i.st = 3; if (i.st === 3) { burst(i.x, i.y + 40, 16, ICE, 160, 80, 700, 4); sfx('tink'); i.t = 3.5; } }
      else if (i.st === 3) { i.t -= dt; if (i.t <= 0) { i.st = 0; i.y = i.y0; i.vy = 0; } }
    }
    for (const p of G.popsicles) if (!p.got && Math.abs(p.x - m.x - 15) < 27 && Math.abs(p.y - m.y - 36) < 48) { p.got = true; G.pops++; G.popFx = .2; sfx('pop'); burst(p.x, p.y, 9, PINK, 110, 20, 120, 3); if (G.pops % 25 === 0 && G.hearts < G.maxH) { G.hearts++; sfx('heart'); } }
    for (const p of G.fish) if (!p.got && Math.abs(p.x - m.x - 15) < 28 && Math.abs(p.y - m.y - 36) < 48) { p.got = true; G.nf++; sfx('heart'); burst(p.x, p.y, 26, ['#fff', '#ffe27a', '#ff8a1e'], 170, 40, 160, 4); }
    for (const c of G.checks) if (!c.on && !(G.stage === 1 && c.x > X(BRIDGE.end)) && Math.abs(c.x - m.x - 15) < 30 && m.y + m.h > c.y - 80 && m.y < c.y) { c.on = true; m.ck = [c.x - 15, c.y]; sfx('check'); burst(c.x, c.y - 50, 26, PINK, 150, 60, 200, 4); }
    for (const g of G.gates) if (g.open) { const a = g.open; g.open += dt; if (a < .35 && g.open >= .35) { burst(g.x, g.y - 60, 80, PINK.concat(ICE), 300, 60, 520, 7); G.shake = 10; sfx('gate'); } }
    if (G.doneT > 0) { G.doneT -= dt; if (G.doneT <= 0) finishWord(); }
    if (G.nextPrompt > 0 && G.stage < 4) { G.nextPrompt -= dt; if (G.nextPrompt <= 0) prompt(); }
    G.stuck = (G.stuck || 0) + dt; if (G.help > 0) G.help -= dt; if (G.peek > 0) G.peek -= dt;
    if (!G.hinted && G.stage === 2 && m.x > X(78)) { G.hinted = 1; say(G.L.smash, 4); }
    if (G.stage === 4 && !G.goal.got && Math.abs(G.goal.x - m.x - 15) < 30) { G.goal.got = 1; G.state = 'win'; G.winT = 0; m.slam = 0; sfx('win'); burst(G.goal.x, G.goal.y - 70, 90, PINK.concat(ICE), 280, 120, 260, 6); }
    for (const p of G.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } G.parts = G.parts.filter(p => p.t < p.l);
    for (const f of G.fly) f.t += dt * 1.9; G.fly = G.fly.filter(f => f.t < 1);
    if (G.card && (G.card.t -= dt) <= 0) G.card = null; if (G.note && (G.note.t -= dt) <= 0) G.note = null; if (G.last && (G.last.t -= dt) <= 0) G.last = null; G.popFx = (G.popFx || 0) - dt;
    anim(dt); camera(dt);
  }
  function anim(dt) {
    const m = G.m; let a, sp = 0; m.ft += dt;
    if (G.state === 'win') a = 'win', sp = 7; else if (m.hurt > 0 || G.state === 'out') a = 'hurt'; else if (m.slam > 0) a = 'tuck', sp = 20; else if (m.slam === -1) a = 'slam'; else if (m.slamT > 0) a = 'slam1'; else if (m.bump > 0) a = 'bump';
    else if (!m.gr) a = m.vy < -260 ? 'rise0' : m.vy < 0 ? 'rise1' : m.vy < 330 ? 'fall0' : 'fall1'; else if (m.skid) a = 'skid'; else if (Math.abs(m.vx) > 14) { a = 'run'; sp = 5 + Math.abs(m.vx) / 13.5; } else if (m.land > 0) a = 'land'; else a = 'idle', sp = 5;
    if (a !== m.an) { m.an = a; m.fr = 0; m.ft = 0; } else m.fr = (m.fr || 0) + dt * sp;
    const n = { idle: 6, run: 8, tuck: 4, win: 4 }[a]; m.spr = 'a_' + (/\d$/.test(a) ? a : a + (n ? Math.floor(m.fr) % n : 0)); if (a === 'idle' && (G.t % 3.4) < .12) m.spr = 'a_idle6';
    if (a === 'idle' && inpUp) m.spr = 'a_look0';
    if (a === 'run' && Math.floor(m.fr) % 4 === 0 && !m.stp) { m.stp = 1; sfx('step'); G.parts.push({ x: m.x + 15 - m.dir * 8, y: m.y + m.h - 2, vx: -m.dir * 30, vy: -30, t: 0, l: .35, c: '#dde4ff', g: 120, s: 2 }); } else if (Math.floor(m.fr) % 4 !== 0) m.stp = 0;
  }
  let inpUp = false;
  function camera(dt) {
    const m = G.m, c = G.cam; if (G.state === 'win' && G.W >= 420) G.at = .76; c.la = lerp(c.la || 0, m.dir * G.W * (G.W < 330 ? .23 : .10) + m.vx * .16, 1 - Math.pow(.12, dt)); const tx = clamp(m.x + 15 - G.W * (G.at || .5) + c.la, 0, W0 - G.W), by = LH * TS - G.H, lo = Math.min(0, by) - (G.at ? (G.W < 400 ? 70 : 0) : G.nar ? 130 : 90);
    const pk = G.W < 330 && G.H < 460; let ty = m.y + 40 - G.H * (G.aty || (pk ? .74 : .64)); if (!m.gr && !G.at) { const top = m.y - (G.nar ? 150 : 106), low = m.y + 40 - G.H * (pk ? .80 : .70); ty = top < c.y ? top : low > c.y ? low : c.y; } ty = clamp(ty, lo, by); if (inpUp && m.gr) ty = clamp(ty - 50, lo, by); c.x = lerp(c.x, tx, 1 - Math.pow(.0008, dt)); c.y = lerp(c.y, ty, 1 - Math.pow(m.gr || m.vy > 300 || m.y - c.y < 98 ? .0015 : .06, dt)); if (!G.at) c.y = Math.min(c.y, m.y - (G.nar ? 132 : 86)); c.y = clamp(c.y, lo, by);
  }

  /* ---------- drawing ---------- */
  let zones = null, skyK = '', tint = {}, glows = {}, water0 = null, veil = null;
  const SKIES = [ // sunset, blue hour over the water, under the ice, sunrise
    { sky: [[0, '#14022f'], [.30, '#2a0a63'], [.56, '#5a1fa8'], [.76, '#b02fb4'], [.90, '#ff5fae'], [1, '#ffa58c']], aur: [['#5dffd8', '#35a8ff', '#7a3bff'], ['#ff7ad8', '#b04bff', '#4b3a9e']], fog: ['#ff6fc4', '#ff8fc8'], low: ['#7a3bff', '#5a2fd0'], moon: '#8a5cff' },
    { sky: [[0, '#050a35'], [.30, '#0c2476'], [.56, '#1553b4'], [.76, '#1f93cc'], [.90, '#5fdcd8'], [1, '#c9fbe4']], aur: [['#7dffc0', '#22d3c5', '#1d6fe0'], ['#8fe9ff', '#3f8bff', '#2a3fb0']], fog: ['#4fd3d8', '#8ff0e4'], low: ['#2a7be0', '#1f55c4'], moon: '#4aa8ff', col: '#0d63b8', a: .46 },
    { sky: [[0, '#080322'], [.35, '#160b52'], [.62, '#261d8c'], [.84, '#4340c8'], [1, '#7f6cf5']], aur: [['#7fd4ff', '#5a6cff', '#3b22a8'], ['#c58bff', '#6b3dff', '#2a1a80']], fog: ['#4a46d0', '#7a70ee'], low: ['#3b2fc0', '#2c22a0'], moon: '#5c5cff', col: '#241a94', a: .50 },
    { sky: [[0, '#260a52'], [.28, '#5e1784'], [.52, '#b32f8c'], [.72, '#f2607a'], [.88, '#ffa565'], [1, '#ffe2a0']], aur: [['#ffd6a0', '#ff8ac0', '#a03bc8'], ['#ff9ad8', '#d04bd0', '#6b2a9e']], fog: ['#ff9a7a', '#ffc98c'], low: ['#a02fb0', '#8a2fa8'], moon: '#ff9ad0', col: '#a82a86', a: .36 }];
  const EDGES = [46, 74, 124];
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(w, h, stops, alpha) { // dithered vertical ramp in a few flat steps, the way a 32-bit console did it
    const c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), n = 40; const cs = stops.map(s => [s[0], hx(s[1]), s[2] === undefined ? 1 : s[2]]);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { let k = y / h + (BAY[(y & 3) * 4 + (i & 3)] / 16 - .5) / n * 1.1; k = clamp(Math.round(k * n) / n, 0, 1); let j = 0; while (j < cs.length - 2 && k > cs[j + 1][0]) j++; const a = cs[j], b = cs[j + 1], q = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), p = (y * w + i) * 4; for (let e = 0; e < 3; e++) im.data[p + e] = lerp(a[1][e], b[1][e], q); im.data[p + 3] = 255 * lerp(a[2], b[2], q); }
    x.putImageData(im, 0, 0); return c;
  }
  function glow(r, col) { const k = r + col; if (glows[k]) return glows[k]; const c = mk(r * 2, r * 2), x = c.getContext('2d'), im = x.createImageData(r * 2, r * 2), q = hx(col); for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) { let d = 1 - Math.hypot(i - r + .5, j - r + .5) / r; d = clamp(d, 0, 1); d = d * d + (BAY[(j & 3) * 4 + (i & 3)] / 16 - .5) * .10 * d; d = Math.round(d * 12) / 12; const p = (j * r * 2 + i) * 4; im.data[p] = q[0]; im.data[p + 1] = q[1]; im.data[p + 2] = q[2]; im.data[p + 3] = clamp(d, 0, 1) * 255; } x.putImageData(im, 0, 0); return glows[k] = c; }
  function build() {
    const k = G.W + 'x' + G.H; if (skyK === k) return; skyK = k; veil = mk(G.W, G.H); water0 = ramp(4, 60, [[0, '#0d2f9e', .80], [1, '#08124a', .97]]);
    zones = SKIES.map((Z, zi) => { const sky = mk(G.W, G.H), x = sky.getContext('2d'); x.drawImage(ramp(G.W, G.H, Z.sky), 0, 0);
      let s = 7; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < G.W * .34; i++) { const a = q(); x.fillStyle = a > .82 ? '#bff3ff' : a > .7 ? '#ffb4ec' : '#fff'; x.globalAlpha = (.35 + q() * .65) * (zi === 3 ? .55 : 1); const px = q() * G.W | 0, py = Math.pow(q(), 1.5) * G.H * .62 | 0; x.fillRect(px, py, 1, 1); if (a > .95) { x.fillRect(px - 1, py, 3, 1); x.fillRect(px, py - 1, 1, 3); } } x.globalAlpha = 1;
      const wash = im => { if (!Z.col) return im; const c = mk(im.width, im.height), y = c.getContext('2d'); y.drawImage(im, 0, 0); y.globalCompositeOperation = 'source-atop'; y.globalAlpha = Z.a; y.fillStyle = Z.col; y.fillRect(0, 0, im.width, im.height); return c; };
      return { sky, moon: Z.moon, fogc: Z.fog[1], lowc: Z.low[1], far: (A.wash = A.wash || {})['f' + zi] || (A.wash['f' + zi] = wash(A.far)), mid: A.wash['m' + zi] || (A.wash['m' + zi] = wash(A.mid)),
        aur: Z.aur.map(c => ramp(4, 96, [[0, c[2], 0], [.35, c[1], .30], [.82, c[0], .78], [.93, c[0], .95], [1, c[0], 0]])),
        fogs: [ramp(G.W, 90, [[0, Z.fog[0], 0], [1, Z.fog[1], .85]]), ramp(G.W, 80, [[0, Z.low[0], 0], [1, Z.low[1], .42]])] }; });
  }
  const spr = (c, n, x, y, flip, al) => { const s = S[n]; if (!s) return; x = Math.round(x); y = Math.round(y); if (al !== undefined) c.globalAlpha = al; if (flip) { c.save(); c.translate(x + s[6], y); c.scale(-1, 1); c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], s[4], s[5], s[2], s[3]); c.restore(); } else c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], x + s[4], y + s[5], s[2], s[3]); if (al !== undefined) c.globalAlpha = 1; };
  function tinted(n, col) { const k = n + col; if (tint[k]) return tint[k]; const s = S[n], c = mk(s[6], s[7]), x = c.getContext('2d'); spr(x, n, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, s[6], s[7]); return tint[k] = c; }
  /* bitmap text, right to left where the words are Hebrew */
  function order(str) { if (!isHe(str)) return str; const t = str.match(/[\u0590-\u05ff׳״'"]+|[A-Za-z0-9:.%\/]+|\s+|[^\s]/g) || []; return t.reverse().map(w => isHe(w) ? w.split('').reverse().join('') : w).join(''); }
  function fontOf(f, col) { const k = 'f' + f + col; if (tint[k]) return tint[k]; const im = A.fonts[f], c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, im.width, im.height); return tint[k] = c; }
  function width(str, f) { const F = A.atlas.f[f]; let w = 0; const e = f !== 's' && isHe(str) ? 2 : 1; for (const ch of str) w += F.g[ch] ? F.g[ch][2] + e : F.sp; return w - e; }
  function text(c, str, x, y, f, col, al, out) {
    const F = A.atlas.f[f], v = order(str), w = width(v, f), gap = f !== 's' && isHe(str) ? 2 : 1; x = Math.round(al === 'c' ? x - w / 2 : al === 'r' ? x - w : x); y = Math.round(y);
    const pass = (img, dx, dy) => { let p = x + dx; for (const ch of v) { const g = F.g[ch]; if (g) { c.drawImage(img, g[0], g[1], g[2], F.h, p, y + dy, g[2], F.h); p += g[2] + gap; } else p += F.sp; } };
    if (out !== null) { const oimg = fontOf(f, out || '#1a023b'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, 2], [-1, 2], [0, 2]]) pass(oimg, a, b); } pass(fontOf(f, col || '#ffffff'), 0, 0); return w;
  }
  function panel(c, x, y, w, h, col, edge) { x |= 0; y |= 0; w |= 0; h |= 0; c.fillStyle = '#0e0820'; c.fillRect(x + 2, y, w - 4, h); c.fillRect(x, y + 2, w, h - 4); c.fillRect(x + 1, y + 1, w - 2, h - 2); c.fillStyle = edge || '#5cc8ff'; c.fillRect(x + 2, y + 1, w - 4, h - 2); c.fillRect(x + 1, y + 2, w - 2, h - 4); c.fillStyle = col || '#2a0f6e'; c.fillRect(x + 3, y + 3, w - 6, h - 6); c.fillStyle = 'rgba(255,255,255,.20)'; c.fillRect(x + 3, y + 3, w - 6, 2); c.fillStyle = 'rgba(14,8,32,.28)'; c.fillRect(x + 3, y + h - 6, w - 6, 3); }

  function draw(c, opt) {
    opt = opt || {}; if (opt.over) { titleScreen(c, G.W, G.H); return; }
    build(); c.imageSmoothingEnabled = false; const W = G.W, H = G.H, title = G.state === 'title', cx0 = title ? (G.demoX || X(8)) + Math.sin(G.t * .12) * 60 : G.cam.x, cy0 = title ? LH * TS - H : G.cam.y;
    const sh = G.shake > 0 ? G.shake : 0, cx = Math.round(clamp(cx0 + (sh ? Math.sin(G.t * 90) * sh * .5 : 0), 0, W0 - W)), cy = Math.round(cy0 + (sh ? Math.cos(G.t * 77) * sh * .5 : 0)), dy = (LH * TS - H) - cy;
    { const zx = (cx + W / 2) / TS; let a = 0, k = 0; for (let e = 0; e < 3; e++) { const q = clamp((zx - EDGES[e]) / 9 + .5, 0, 1); if (q >= 1) a = e + 1; else if (q > 0) { a = e; k = q; } }
      backdrop(c, zones[a], cx, dy, W, H); if (k > 0) { backdrop(veil.getContext('2d'), zones[a + 1], cx, dy, W, H); c.globalAlpha = k; c.drawImage(veil, 0, 0); c.globalAlpha = 1; } }
    places(c, cx, dy, W, H);
    snow(c, cx, cy, W, H, 0);
    c.save(); c.translate(-cx, -cy);
    const vis = (x, w) => x < cx + W + 20 && x + w > cx - 20;
    for (const p of (G.planks || [])) if (vis(p.x, 96)) spout(c, p.x + 45, p.y + 10, 52, p.x);
    if (!title) for (const g of G.gates) if (vis(g.x - 90, 180) && !(g.open > .35)) { spr(c, 'slab', g.x - 81, g.y - 164); const k = .5 + .5 * Math.sin(G.t * 2); lit(c, g.x, g.y - 60, 60, '#ff4fc0', .18 + .12 * k + (g.open ? .5 : 0)); }
    for (let k = 0; k < 2; k++) if (vis(k * 2656, 2656)) { const im = A.terr[k], sx = Math.max(0, cx - k * 2656), w = Math.min(W + 2, 2656 - sx); if (w > 0) c.drawImage(im, sx, Math.max(0, cy - 4), w, Math.min(H + 6, 416 - Math.max(0, cy - 4)), k * 2656 + sx, Math.max(0, cy - 4) + 4, w, Math.min(H + 6, 416 - Math.max(0, cy - 4))); }
    if (cy < 6) for (const s of solids) if (s.ceil && vis(s.x - 20, s.w + 40)) for (let k = 0; k < 2; k++) { const x0 = Math.max(s.x - 12, k * 2656), x1 = Math.min(s.x + s.w + 12, (k + 1) * 2656), n = Math.min(150, 14 - cy); if (x1 <= x0) continue; c.save(); c.translate(0, 14); c.scale(1, -1); c.drawImage(A.terr[k], x0 - k * 2656, 10, x1 - x0, n, x0, 0, x1 - x0, n); c.restore(); }
    for (const d of LV.deco) if (vis(X(d.x) - 60, 120)) lit(c, X(d.x), Y(d.y) - 16, 70, d.c ? '#22a4ff' : '#ff2fb6', .20 + .07 * Math.sin(G.t * 1.7 + d.x));
    if (!title) entities(c, vis, cy); else titleProps(c, vis);
    // particles
    for (const p of G.parts || []) { if (p.c === 'pop') { spr(c, 'p' + (Math.floor(p.t * 14) & 7), p.x - 15, p.y - 23, 0, 1 - p.t / p.l); continue; } c.globalAlpha = clamp((1 - p.t / p.l) * 1.8, 0, 1); c.fillStyle = p.c; c.fillRect(p.x | 0, p.y | 0, p.s, p.s); } c.globalAlpha = 1;
    c.restore(); water(c, cx, cy, W, H); snow(c, cx, cy, W, H, 1);
    if (opt.bare) return; if (title) titleScreen(c, W, H); else { c.save(); c.translate(0, G.top || 0); hud(c, W, H - (G.top || 0), cx, cy); c.restore(); }
  }
  function backdrop(c, Z, cx, dy, W, H) {
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(Z.sky, 0, 0);
    // moon
    const mx = Math.round(W * (G.at && W < 400 ? .13 : .80) - cx * .012), my = 46 + Math.round(dy * .05); c.globalCompositeOperation = 'lighter'; c.drawImage(glow(64, Z.moon), mx - 64, my - 64); c.globalCompositeOperation = 'source-over'; moon(c, mx, my);
    // northern lights
    c.globalCompositeOperation = 'lighter'; for (let a = 0; a < 2; a++) for (let i = 0; i < W; i += 2) { const u = (i + cx * (.03 + a * .02)) * .011, v = Math.sin(u * 1.3 + G.t * .16 + a * 2) * 20 + Math.sin(u * 2.9 - G.t * .23 + a) * 8, k = .5 + .5 * Math.sin(u * 3.1 + G.t * .5 + a * 1.7), hh = 58 + 26 * Math.sin(u * 1.7 + a) + 16 * k; c.globalAlpha = (.24 + .50 * k) * (a ? .75 : .95) * (.72 + .28 * Math.sin(u * 23 + G.t * .9)); c.drawImage(Z.aur[a], (i >> 1) & 3, 0, 1, 96, i, Math.round(58 + a * 26 + v - hh + dy * .06), 2, Math.round(hh)); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // far popsicle spires, then ice hills
    const base = H - 34; layer(c, Z.far, cx * .16, base - 206 + dy * .14, W); { const fy = base - 78 + Math.round(dy * .14); c.drawImage(Z.fogs[0], 0, fy); c.fillStyle = Z.fogc; if (fy + 90 < H) { c.globalAlpha = .85; c.fillRect(0, fy + 90, W, H - fy - 90); c.globalAlpha = 1; } } layer(c, Z.mid, cx * .40, base - 214 + dy * .36, W); c.drawImage(Z.fogs[1], 0, H - 74 + Math.round(dy * .36)); if (dy > 0) { c.fillStyle = Z.lowc; c.globalAlpha = .42; c.fillRect(0, H - 74 + 80 + Math.round(dy * .36), W, H); c.globalAlpha = 1; }
  }
  // one landmark for every stretch: the igloo camp, the frozen ship, the ice castle, the popsicle works
  const PLACE = [['camp', 19, 0, '#5a1fa8', 106], ['ship', 60, 1, '#1553b4', 46], ['castle', 98, 2, '#2b2196', 78], ['works', 146, 3, '#a02f96', 78]], hazed = {};
  function places(c, cx, dy, W, H) {
    for (const [n, wx, z, col, up] of PLACE) {
      const q = S['place_' + n]; if (!q) return; const x = Math.round(W / 2 + (X(wx) - cx - W / 2) * .5 - q[6] / 2); if (x > W || x + q[6] < 0) continue;
      if (!hazed[n]) { const k = hazed[n] = mk(q[6], q[7]), t = k.getContext('2d'); t.drawImage(A.atlasImg, q[0], q[1], q[2], q[3], q[4], q[5], q[2], q[3]); t.globalCompositeOperation = 'source-atop'; t.fillStyle = col; t.globalAlpha = z === 3 ? .52 : z ? .42 : .30; t.fillRect(0, 0, q[6], q[7]); for (let y = 0; y < 90; y++) { t.globalAlpha = Math.round(y / 90 * 8) / 8 * .5; t.fillRect(0, q[7] - 90 + y, q[6], 1); } t.globalCompositeOperation = 'destination-out'; t.fillStyle = '#000'; t.globalAlpha = 1; for (let y = 0; y < 34; y++) for (let i = 0; i < q[6]; i++) if (BAY[(y & 3) * 4 + (i & 3)] < y / 30 * 16) t.fillRect(i, q[7] - 34 + y, 1, 1); }
      c.drawImage(hazed[n], x, H - up - q[7] + 8 + Math.round(dy * .5));
    }
  }
  function moon(c, x, y) { const r = 17; c.fillStyle = '#f4efeb'; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); c.fillRect(x - w, y + j, w * 2, 1); } c.fillStyle = '#cdc6ea'; for (let j = -r + 2; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)), q = Math.floor(Math.sqrt(Math.max(0, r * r - (j - 5) * (j - 5)))) - 6; if (q < w) { const s = Math.max(-w, q); c.fillRect(x + s, y + j, w - s, 1); } } c.fillStyle = '#d9d2ee'; for (const [a, b, q] of [[-6, -5, 4], [3, 2, 3], [-3, 8, 2], [-11, 4, 2], [5, -9, 2]]) { for (let j = -q; j <= q; j++) { const w = Math.floor(Math.sqrt(q * q - j * j)); c.fillRect(x + a - w, y + b + j, w * 2, 1); } } }
  function layer(c, im, off, y, W) { off = Math.round(off) % im.width; y = Math.round(y); const w = Math.min(W, im.width - off); c.drawImage(im, off, 0, w, im.height, 0, y, w, im.height); if (w < W) c.drawImage(im, 0, 0, W - w, im.height, w, y, W - w, im.height); }
  function lit(c, x, y, r, col, a) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(a, 0, 1); c.drawImage(glow(r, col), Math.round(x - r), Math.round(y - r)); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  const li = ch => { const i = ch ? HE.indexOf(ch) : -1; return i < 0 ? '99' : (i < 10 ? '0' : '') + i; };
  function popsicle(c, p) { const y = p.y + Math.sin(G.t * 2.6 + p.s * .7) * 2.5; lit(c, p.x, y - 3, 22, '#ff39be', .26); spr(c, 'p' + (Math.floor(G.t * 8 + p.s) & 7), p.x - 15, y - 23); const k = (G.t * .9 + p.s * .37) % 2.2; if (k < .28) star(c, p.x + 5, y - 15, k / .28); }
  function star(c, x, y, k) { const r = Math.round(5 * Math.sin(k * 3.14)); c.fillStyle = '#fff'; c.fillRect((x | 0) - r, y | 0, r * 2 + 1, 1); c.fillRect(x | 0, (y | 0) - r, 1, r * 2 + 1); if (r > 2) c.fillRect((x | 0) - 1, (y | 0) - 1, 3, 3); }
  function entities(c, vis, cy) {
    const m = G.m, s = stage(), nx = s && s.word[G.need];
    for (const q of SIGNS) if (vis(X(q[0]) - 40, 80)) spr(c, 'sign', X(q[0]) - 32, Y(q[1]) - 58);
    for (const k of G.checks) if (vis(k.x - 30, 60)) { spr(c, k.on ? 'cp1' : 'cp0', k.x - 26, k.y - 64); if (k.on) lit(c, k.x, k.y - 44, 44, '#ff39be', .34); }
    for (const g of G.gates) if (vis(g.x - 90, 180)) { spr(c, 'gate', g.x - 81, g.y - 164); const w = G.M.stages[g.st].word, got = G.stage > g.st ? w.length : G.stage === g.st ? G.need - G.fly.length : 0, n = w.length, sx = g.x + (n * 27) / 2 - 27 - 2; for (let i = 0; i < n; i++) { if (i < got) spr(c, 'S' + li(w[i]), sx - i * 27 - 1, g.y - 164 + 13); else spr(c, 'sock', sx - i * 27 - 1, g.y - 164 + 13); } spr(c, 'drift', g.x - 84, g.y); spr(c, 'drift', g.x + 34, g.y, 1); if (g.open && g.open < 2.4) lit(c, g.x, g.y - 134, 90, '#ff8fe0', .5 * (1 - g.open / 2.4)); }
    for (const p of G.popsicles) if (!p.got && vis(p.x - 20, 40)) popsicle(c, p);
    for (const p of G.fish) if (!p.got && vis(p.x - 20, 40)) { const y = p.y + Math.sin(G.t * 2 + p.s) * 4; lit(c, p.x, y, 34, '#ffb22e', .4); spr(c, 'f' + (Math.floor(G.t * 9) % 6), p.x - 21, y - 16); const k = (G.t * .7 + p.s) % 1.4; if (k < .3) star(c, p.x + 9, y - 8, k / .3); }
    if (G.goal && !G.goal.got && vis(G.goal.x - 60, 120)) { const b = Math.sin(G.t * 1.6) * 4; lit(c, G.goal.x, G.goal.y - 66 + b, 90, '#ff39be', .5); lit(c, G.goal.x, G.goal.y - 66 + b, 60, '#35c6ff', .35); spr(c, 'T' + (Math.floor(G.t * 6) & 7), G.goal.x - 37, G.goal.y - 126 + b); }
    for (const f of G.floes) if (f.hang && !f.gone && vis(f.x, 70)) spout(c, f.x + 32, f.y + 24, 42, f.x); for (const f of G.floes) if (!f.gone && vis(f.x, 70)) { const j = f.crack > 0 ? Math.sin(G.t * 80) * 1.6 : 0; if (f.lit && !f.safe) lit(c, f.x + 32, f.y + 16, 54, '#5cf0ff', .42); if (f.glow > 0) lit(c, f.x + 32, f.y + 16, 80, '#bff3ff', f.glow);  spr(c, 'F' + li(f.ch), f.x - 5 + j, f.y - 8); if (f.crack > 0) cracks(c, f.x + j, f.y, 65, 39, f.crack / .62); else if (f.lit && !f.safe && s && G.M.sink) { } if (nx && G.stage === 1 && f.col === G.need && helping() && f.ok) ringHint(c, f.x + 32, f.y - 14); }
    for (const p of G.planks) if (vis(p.x, 96)) spr(c, 'plank', p.x - 3, p.y - 9);
    for (const i of G.icicles) if (i.st < 3 && vis(i.x - 12, 24)) spr(c, 'icicle', i.x - 11 + (i.st === 1 ? Math.sin(G.t * 70) * 1.5 : 0), i.y - 4);
    const menu = G.state === 'title' && G.W < 400; for (const q of G.cubes) if (!q.gone && vis(q.x, 40) && !(menu && q.y - cy > 100 && q.y - cy < 246)) { const live = q.st === G.stage, k = q.hit > 0 ? Math.sin(q.hit / .22 * 3.14) * -7 : 0, jx = q.bad > 0 ? Math.sin(q.bad * 50) * 2.4 : 0; if (live) lit(c, q.x + 19, q.y + 19, 40, '#35c6ff', .22 + .08 * Math.sin(G.t * 2 + q.seed)); spr(c, 'L' + li(q.ch), q.x - 5 + jx, q.y - 9 + k); if (q.bad > 0) { c.globalAlpha = clamp(q.bad * 1.4, 0, .75); c.drawImage(tinted('L' + li(q.ch), '#ff2f8f'), Math.round(q.x - 5 + jx), Math.round(q.y - 9 + k)); c.globalAlpha = 1; } if (live && !G.key && helping() && q.ch === nx) ringHint(c, q.x + 19, q.y - 18); const g = (G.t * .5 + q.seed) % 3; if (live && g < .3) star(c, q.x + 31, q.y + 4, g / .3); }
    for (const e of G.embers) if (!e.dead && vis(e.x - 24, 48)) { c.fillStyle = 'rgba(38,16,110,.42)'; c.fillRect(e.x - 13, e.y - 1, 27, 3); c.fillRect(e.x - 10, e.y - 2, 21, 5); lit(c, e.x, e.y - 48, 40, '#ff6a2e', .42 + .08 * Math.sin(G.t * 13 + e.x)); spr(c, 'e' + (Math.floor(e.t * 10) % 6), e.x - 23, e.y - 63, e.d < 0); }
    if (m && !(m.inv > 0 && m.hurt <= 0 && Math.floor(G.t * 16) % 2) || G.state === 'win') milo(c, m);
  }
  // a jet of sea water carries each lift: a scrolling pixel column, foam where it breaks
  let jet = null;
  function jetTile() { const w = 52, h = 96, k = mk(w, h), x = k.getContext('2d'), P = ['#2350cf', '#2c66de', '#3a80ea', '#4b9cf3', '#68baf9', '#8cd6fd', '#b6ebff', '#e6fbff'], B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let j = 0; j < h; j++) { const e = Math.round(1.6 * Math.sin(j * 6.283 / 48) + 1.1 * Math.sin(j * 6.283 / 24 + 2)); for (let i = 3 + e; i < w - 3 + e; i++) { const u = (i - e - 3) / (w - 7), sh = 5.2 * Math.exp(-Math.pow((u - .26) / .30, 2)) + .9 + 1.5 * Math.exp(-Math.pow((u - .93) / .06, 2)), str = 1.3 * Math.sin(u * 38 + Math.sin(j * 6.283 / 96 + u * 9) * 1.6) * Math.sin(j * 6.283 / 48 + u * 21), v = sh + str + (B[(j & 3) * 4 + (i & 3)] - 7.5) / 13; x.globalAlpha = .93; x.fillStyle = u < .03 || u > .97 ? '#1b1a78' : P[clamp(Math.round(v), 0, 7)]; x.fillRect(i, j, 1, 1); } } return k; }
  function puff(c, x, y, r) { x = Math.round(x); y = Math.round(y); r = Math.round(r); for (const [q, col, o] of [[r + 1, '#2a4fc4', 0], [r, '#a9dcfb', 0], [r - 1, '#d9f4ff', -1], [r - 2, '#ffffff', -1]]) { c.fillStyle = col; for (let j = -q; j <= q; j++) { const w = Math.floor(Math.sqrt(q * q - j * j + .5)); c.fillRect(x - w + o, y + j + o, w * 2 + 1, 1); } } }
  function spout(c, x, y, w, seed) { jet = jet || jetTile(); x = Math.round(x); y = Math.round(y); const h = WY - y, off = Math.floor(G.t * 110) % 96; if (h <= 0) return; lit(c, x, y + h * .5, 62, '#35c6ff', .22);
    c.save(); c.beginPath(); c.rect(x - w, y, w * 2, h); c.clip(); for (let j = -off; j < h; j += 96) c.drawImage(jet, 0, 0, 52, 96, x - w / 2, y + j, w, 96); c.restore();
    for (let i = 0; i < 7; i++) { const u = (i + .5) / 7 - .5, b = Math.sin(G.t * 9 + i * 2.1 + seed); puff(c, x + u * w * 1.25, y + 3 + Math.abs(u) * 9 + b * 1.6, 4 + (i % 3) + b * .7); }
    for (let i = 0; i < 6; i++) { const k = (G.t * 1.3 + i * .167) % 1, s = i % 2 ? 1 : -1; c.fillStyle = k < .5 ? '#eafcff' : '#8fe0ff'; c.fillRect(Math.round(x + s * (w * .5 + k * 16)), Math.round(y + 6 - Math.sin(k * 3.1) * 7 + k * k * 34), k < .6 ? 2 : 1, k < .6 ? 2 : 1); }
    for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 - .5, b = Math.sin(G.t * 7 + i * 1.7 + seed); puff(c, x + u * w * 1.5, WY - 1 + b * 1.4, 4 + (i * 5 % 3) + b * .6); } }
  function ringHint(c, x, y) { const b = Math.round(Math.sin(G.t * 5) * 2); c.fillStyle = '#1a023b'; c.fillRect(x - 6, y - 7 + b, 13, 6); c.fillRect(x - 4, y - 2 + b, 9, 3); c.fillRect(x - 2, y + b, 5, 3); c.fillStyle = '#ff4fa3'; c.fillRect(x - 5, y - 6 + b, 11, 3); c.fillStyle = '#ffb4ec'; c.fillRect(x - 5, y - 6 + b, 11, 1); c.fillStyle = '#ff4fa3'; c.fillRect(x - 3, y - 3 + b, 7, 2); c.fillRect(x - 1, y - 1 + b, 3, 2); }
  function cracks(c, x, y, w, h, k) { c.fillStyle = '#fff'; let s = 3; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) { let px = x + w / 2, py = y + h / 2, a = i * 1.25 + .4; for (let j = 0; j < 14 * k; j++) { a += (q() - .5) * 1.1; px += Math.cos(a) * 3; py += Math.sin(a) * 2; if (px > x + 3 && px < x + w - 3 && py > y + 4 && py < y + h - 3) c.fillRect(px | 0, py | 0, 2, 1); } } }
  function milo(c, m) { // soft contact shadow, then the sprite
    let gy = 9999, gb = null; if (!m.sunk) for (const b of solids) if (!b.ceil && m.x + 15 > b.x && m.x + 15 < b.x + b.w && b.y >= m.y + m.h - 3 && b.y < gy) { gy = b.y; gb = b; } if (gy < 9999) { const d = clamp(1 - (gy - m.y - m.h) / 120, 0, 1), w = Math.round(19 * (.5 + .5 * d)), x0 = Math.max(m.x + 15 - w, gb.x), x1 = Math.min(m.x + 15 + w, gb.x + gb.w); c.fillStyle = 'rgba(38,16,110,' + (.42 * d) + ')'; if (x1 > x0) { c.fillRect(x0, gy - 1, x1 - x0, 3); c.fillRect(x0 + 3, gy - 2, Math.max(0, x1 - x0 - 6), 5); } }
    spr(c, m.spr || 'a_idle0', m.x + 15 - 70, m.y + m.h - 121, m.dir < 0); }
  function water(c, cx, cy, W, H) {
    const y0 = Math.round(WY - cy); if (y0 > H) return; const src = c.canvas, solid = [];
    for (let j = 0; j < H - y0; j += 2) { const sy = y0 - 2 - j * 1.5, off = Math.round(Math.sin(j * .5 + G.t * 2.6) * (1 + j * .10)); if (sy < 0) break; c.globalAlpha = 1; c.drawImage(src, 0, sy | 0, W, 2, off, y0 + j, W, 2); if (off > 0) c.drawImage(src, 0, sy | 0, off, 2, 0, y0 + j, off, 2); else if (off < 0) c.drawImage(src, W + off, sy | 0, -off, 2, W + off, y0 + j, -off, 2); }
    c.globalAlpha = .66; c.drawImage(water0, 0, 0, 4, 60, 0, y0, W, Math.max(60, H - y0)); c.globalAlpha = 1;
    // the land that stands in the water shows through the surface
    c.save(); c.beginPath(); c.rect(0, y0, W, H); c.clip(); c.globalAlpha = .34; for (let k = 0; k < 2; k++) { const sx = Math.max(0, cx - k * 2656), w = Math.min(W, 2656 - sx); if (w > 0 && k * 2656 + sx - cx < W) c.drawImage(A.terr[k], sx, cy + y0, w, H - y0, k * 2656 + sx - cx, y0, w, H - y0); } c.restore(); c.globalAlpha = 1;
    for (let i = 0; i < W; i += 2) {
      const wx = i + cx, h = Math.round(Math.sin(wx * .06 + G.t * 2) * 1.3 + Math.sin(wx * .021 - G.t * 1.3) * 1.3), n = Math.sin(wx * .19 + G.t * 1.1) + Math.sin(wx * .073 - G.t * .8), y = y0 + h;
      c.fillStyle = '#eafcff'; c.fillRect(i, y - (n > .9 ? 1 : 0), 2, n > .9 ? 3 : 1); c.fillStyle = '#8fe0ff'; c.fillRect(i, y + (n > .9 ? 2 : 1), 2, 1); c.fillStyle = '#4aa8f5'; c.fillRect(i, y + 2 + (n > .9 ? 1 : 0), 2, 2); c.fillStyle = '#2f6fe0'; c.fillRect(i, y + 4 + (n > 1.3 ? 1 : 0), 2, 1);
      if (((wx * 7 + (G.t * 22 | 0)) % 61) < 7) { const q = (wx * 13) % 31; c.fillStyle = q % 3 ? 'rgba(143,224,255,.55)' : 'rgba(255,143,216,.45)'; c.fillRect(i, y0 + 9 + q, 4, 1); }
    }
  }
  const flakes = []; for (let i = 0; i < 90; i++) flakes.push([R(), R(), .3 + R() * .9, R() * 6]);
  function snow(c, cx, cy, W, H, near) { c.fillStyle = '#fff'; for (let i = near ? 60 : 0; i < (near ? 90 : 60); i++) { const f = flakes[i], z = near ? 1.25 + f[2] * .3 : .3 + f[2] * .4, x = ((f[0] * W * 1.3 + Math.sin(G.t * .7 + f[3]) * 14 - cx * z - G.t * 9 * z) % (W + 20) + W + 20) % (W + 20) - 10, y = ((f[1] * H + G.t * 26 * z - cy * z) % (H + 10) + H + 10) % (H + 10) - 5; c.globalAlpha = near ? .85 : .35 + f[2] * .35; const s = near ? 2 : 1; c.fillRect(x | 0, y | 0, s, s); } c.globalAlpha = 1; }

  // the last word leaves the letters he already spelled for him to remember; a slip or a long wait brings them back
  const met = i => G.mode === 'new' && G.stage === 3 && !(G.help > 0 || G.stuck > 8) && G.M.stages.slice(0, 3).some(q => q.word.includes(stage().word[i]));
  function slots(c, x, y, s, need, ghost) { // drawn right to left; x is the right edge
    const n = s.word.length; for (let i = 0; i < n; i++) { const px = x - (i + 1) * 30; if (i < need) spr(c, 'S' + li(s.word[i]), px - 1, y - 1); else { hole(c, px, y); if (ghost && !met(i)) { c.globalAlpha = i === need ? .82 + .18 * Math.sin(G.t * 5) : .42; text(c, s.word[i], px + 15, y - 2, 'l', '#8fdcff', 'c', null); c.globalAlpha = 1; } if (i === need) { const k = .5 + .5 * Math.sin(G.t * 5); c.globalAlpha = .5 + .5 * k; c.fillStyle = '#ff4fa3'; c.fillRect(px + 1, y + 29, 28, 2); c.fillRect(px + 1, y - 1, 28, 2); c.fillRect(px, y, 2, 30); c.fillRect(px + 28, y, 2, 30); c.globalAlpha = 1; } } }
  }
  function hole(c, x, y) { spr(c, 'sock', x - 1, y - 1); }
  function picture(c, st, x, y, i) { if (i === 0) spr(c, 'head', x + 6, y + 3); else if (i === 1) spr(c, 'flake', x + 3, y - 4); else if (i === 2) spr(c, 'icepic', x + 7, y); else spr(c, 'p1', x + 9, y - 3); }
  const behind = (x, y, w, h, cx, cy) => G.cubes.some(q => !q.gone && q.st === G.stage && q.x - cx + 40 > x && q.x - cx - 2 < x + w && q.y - cy < y + h + 4 && q.y - cy + 40 > y);
  function hud(c, W, H, cx, cy) {
    let narrow = W < 330; const late = [], s = stage(), he = G.M.ui === 'he';
    if (G.key) { lit(c, 78, 40, 80, '#1a023b', 0); spr(c, 'logos', 4, 0); }
    if (G.state === 'win' && G.winT > 1.1) return result(c, W, H); c.save(); if (G.key) c.translate(3, 73); const hu = !G.key && (behind(0, 0, 102, 58, cx, cy) || G.m.x - cx < 88 && G.m.y - cy < 50); G.hudB = lerp(G.hudB === undefined ? 1 : G.hudB, hu ? .4 : 1, .2); const ha = G.hudB > .98 ? 1 : G.hudB; c.globalAlpha = ha; spr(c, 'hudp', 1, -4); c.translate(1, 6); const hxo = 13; for (let i = 0; i < G.maxH; i++) { if (i < G.hearts) spr(c, 'heart', hxo + i * 16 - 1, 8); else { c.globalAlpha = .55; c.drawImage(tinted('heart', '#6a62c8'), hxo + i * 16 - 1, 8); c.globalAlpha = 1; } }
    const pxo = 10; c.save(); c.translate(pxo + 1, 28); const ic = S['p1']; c.drawImage(A.atlasImg, ic[0], ic[1], ic[2], ic[3], 3, 0 - (G.popFx > 0 ? 2 : 0), Math.round(ic[2] * .42), Math.round(ic[3] * .42)); c.restore(); text(c, String(G.pops), pxo + 18, 25 - (G.popFx > 0 ? 2 : 0), 'm', '#ffffff', 'l'); for (let i = 0; i < 3; i++) { if (i < (G.nf || 0)) { const q = S['f0']; c.drawImage(A.atlasImg, q[0], q[1], q[2], q[3], pxo + 43 + i * 14, 31, 13, 9); } else { const q = tinted('f0', '#6a62c8'); c.drawImage(q, 0, 0, q.width, q.height, pxo + 42 + i * 14, 28, 15, 15 * q.height / q.width); } } c.globalAlpha = 1; c.restore();
    const ps = G.last ? G.last.s : s, need = G.last ? 99 : G.need - (G.fly.length ? 1 : 0), idx = G.last ? G.stage - 1 : G.stage;
    if (ps && !(G.state === 'win')) {
      const hint = !G.key && G.M.ghost && !G.last && LET[ps.word[need]] ? met(need) ? 'You know this one, it says ' + snd(ps, need) : LET[ps.word[need]][0] + ', here it says ' + snd(ps, need) : '', ph = hint || he ? 74 : 60, n = ps.word.length, sub = he ? ps.he : G.last || G.M.ghost ? ps.tr + ' = ' + ps.en : ps.en + ', ' + ps.tr, pw = Math.max(n * 30 + (he ? 26 : 74), width(sub, he ? 'm' : 's') + 26, hint ? width(hint, 's') + 24 : 0) > 164 ? 220 : 164, fw = pw > 164 ? 220 : 164; narrow = !G.key && W / 2 - fw / 2 < 100; G.nar = narrow; const px = narrow ? W - Math.max(pw, 164) - 3 : Math.round(W / 2 - pw / 2), py = narrow ? 56 : G.key ? 2 : 5;
      const mx = G.m.x - cx, my = G.m.y - cy, under = mx + 40 > px && mx - 14 < px + pw && my < py + ph || behind(px, py, pw, ph, cx, cy); G.hudA = lerp(G.hudA === undefined ? 1 : G.hudA, under ? .4 : 1, .2); if (G.hudA < .98) c.globalAlpha = G.hudA; spr(c, 'w' + fw + '_' + ph, px + Math.round((pw - fw) / 2) - 2, py - 5); c.globalAlpha = 1; if (hint) late.push([hint, px + pw / 2, py + 54, 's', '#ffb4ec']); G.panelR = px + pw; G.panelB = py + ph; const row = n * 30 + (he ? 0 : 50), rx = px + Math.round((pw - row) / 2); if (!he) picture(c, ps, rx, py + 8, idx); slots(c, rx + row, py + 12, ps, need, (G.M.ghost || G.peek > 0) && !G.last); if (G.mode === 'new' && G.stage === 0 && !G.last) { const x1 = rx + row - 4, x0 = x1 - n * 30 + 8, u = (G.t * .7) % 1, hx = Math.round(lerp(x1, x0, Math.min(1, u * 1.3))); for (const [e, col] of [[1, '#1a0a4e'], [0, '#ff4fa3']]) { c.fillStyle = col; c.fillRect(hx - e, py + 4 - e, x1 - hx + 2 * e, 3 + 2 * e); for (let i = 0; i < 5; i++) c.fillRect(hx - 5 + i - e, py + 5 - i - e, 1 + 2 * e, i * 2 + 1 + 2 * e); } } late.push([sub, px + pw / 2, py + (hint ? 42 : he ? 44 : 40), he ? 'm' : 's', G.last ? '#ffd0f0' : '#cdefff']); G.slotX = rx + row; G.slotY = py + 12;
    }
    // the letter lifts off its block and streaks to its slot as sparks, so it never covers the word being taught
    for (const f of G.fly) { const x0 = f.x - cx, y0 = f.y - cy, x1 = G.slotX - f.i * 30 - 15, y1 = G.slotY + 15; if (f.t < .5) { c.globalAlpha = clamp((.5 - f.t) * 5, 0, 1); lit(c, x0, y0 - f.t * 26, 30, '#5cf0ff', .6 * c.globalAlpha); c.globalAlpha = clamp((.5 - f.t) * 5, 0, 1); spr(c, 'S' + li(f.ch), x0 - 16, y0 - 16 - f.t * 26); c.globalAlpha = 1; } for (let n = 0; n < 9; n++) { const u = clamp((f.t - .22 - n * .025) / .55, 0, 1); if (u <= 0 || u >= 1) continue; const k = u * u * (3 - 2 * u), z = n < 2 ? 4 : n < 5 ? 3 : 2; c.fillStyle = n % 3 ? '#8fe9ff' : '#ffffff'; c.fillRect(Math.round(lerp(x0, x1, k) + Math.sin(n * 2.1) * 2 - z / 2), Math.round(lerp(y0 - 13, y1, k) - Math.sin(k * 3.14) * 24 - z / 2), z, z); } if (f.t > .8) lit(c, x1, y1, 26, '#bff3ff', (1 - f.t) * 4); }
    for (const q of late) text(c, q[0], q[1], q[2], q[3], q[4], 'c', null);
    const pb = G.panelB || 60;
    if (G.card && !G.last && !he) { const t = G.card.a + ': ' + G.card.b, w = width(t, 'm') + 18, bx = narrow || G.panelR + w + 12 > W - 4 ? W / 2 - w / 2 : G.panelR + 8, by = bx > G.panelR ? 10 : pb + 5, k = clamp((1.7 - G.card.t) * 9, 0, 1); panel(c, bx, by - (1 - k) * 8, w, 24, '#c2186f', '#ffb4ec'); text(c, t, bx + w / 2, by + 1 - (1 - k) * 8, 'm', '#ffffff', 'c'); }
    if (G.note) { const nt = G.note.txt, cut = width(nt, 's') + 20 > W - 6 ? nt.indexOf('. ') > 0 ? nt.indexOf('. ') + 1 : nt.lastIndexOf(' ', nt.length / 2 + 4) : 0, ln = cut ? [nt.slice(0, cut), nt.slice(cut + 1)] : [nt], hh = ln.length * 13 + 7, w = Math.max(...ln.map(q => width(q, 's'))) + 20, y = W < 400 && H > 460 ? pb + 8 + (G.card ? 26 : 0) : H - 7 - hh; c.globalAlpha = behind(W / 2 - w / 2, y, w, hh + 4, cx, cy) ? .35 : 1; panel(c, W / 2 - w / 2, y, w, hh, '#1d0a56', '#5cc8ff'); ln.forEach((q, i) => text(c, q, W / 2, y + 2 + i * 13, 's', G.note.col, 'c', null)); c.globalAlpha = 1; }
    if (G.state === 'pause') { c.fillStyle = 'rgba(26,2,59,.66)'; c.fillRect(0, 0, W, H); text(c, G.L.pause, W / 2, H / 2 - 30, 'l', '#ffffff', 'c'); text(c, G.L.go, W / 2, H / 2 + 8, 's', '#cdefff', 'c'); }
    if (G.state === 'win' && G.winT > 1.1) result(c, W, H);
  }
  function result(c, W, H) {
    const k = clamp((G.winT - 1.1) * 3, 0, 1), he0 = G.M.ui === 'he', w = Math.min(W - 16, 250), tall = !!NEXT[G.mode], h = (he0 ? 156 : 196) + (tall ? 29 : 0), cx = W >= 420 ? 24 + w / 2 : W / 2, x = cx - w / 2, y = lerp(-h, Math.max(8, H * (W >= 420 ? (he0 ? .16 : .11) : .10)), k * (2 - k)), L = G.L, mm = Math.floor(G.time / 60), ss = String(Math.floor(G.time % 60)).padStart(2, '0'), he = G.M.ui === 'he';
    panel(c, x, y, w, h, '#2a0f6e', '#ff4fa3'); text(c, L.done, cx, y + 6, 'm', '#ffffff', 'c'); const rows = [[L.pops, G.pops + '/' + G.total], [L.fish, G.nf + '/3'], [L.time, mm + ':' + ss], [L.slips, String(G.slips)]]; rows.forEach((r, i) => { const yy = y + 30 + i * 16; text(c, r[0], he ? x + w - 18 : x + 18, he ? yy - 3 : yy, he ? 'm' : 's', '#cdefff', he ? 'r' : 'l', null); text(c, r[1], he ? x + 18 : x + w - 18, yy - 3, 'm', '#ffffff', he ? 'l' : 'r', null); });
    if (he) { const words = G.M.stages.map(s => s.word); let tw = words.reduce((a, b) => a + width(b, 'm') + 12, -12), px = cx + tw / 2; for (const q of words) { text(c, q, px, y + 93, 'm', '#ffb4ec', 'r', null); px -= width(q, 'm') + 12; } }
    else { c.fillStyle = '#1a0a4e'; c.fillRect(x + 10, y + 96, w - 20, 62); G.M.stages.forEach((q, i) => { const xx = x + (i % 2 ? w / 2 + 4 : 16), yy = y + 98 + (i >> 1) * 30, ww = width(q.word, 'm'); text(c, q.word, xx, yy, 'm', '#ffb4ec', 'l', null); text(c, q.tr, xx + ww + 7, yy - 1, 's', '#ffffff', 'l', null); text(c, q.en, xx + ww + 7, yy + 11, 's', '#9fe4ff', 'l', null); }); }
    G.hits = {}; const nx = NEXT[G.mode], yb = y + h - 33 - (tall ? 29 : 0);
    if (!nx) button(c, 'again', cx - 62, yb, 124, 25, L.again, true);
    else if (tall) { button(c, nx, cx - 95, yb, 190, 25, nx === 'some' ? 'Next: I read a little' : 'Next: fluent Hebrew', true); button(c, 'again', cx - 95, yb + 29, 190, 25, L.again, false); }
  }
  function button(c, id, x, y, w, h, label, on) { x |= 0; y |= 0; panel(c, x, y, w, h, on ? '#d81f7c' : '#2456c8', on ? '#ffd0f0' : '#9fe4ff'); text(c, label, x + w / 2, y + h / 2 - 11, 'm', '#ffffff', 'c'); (G.hits = G.hits || {})[id] = [x, y, w, h]; }
  function titleProps(c, vis) { }
  function titleScreen(c, W, H) {
    G.hits = {}; const n = W < 400, mid = n ? W / 2 : Math.max(136, Math.round(W * .29)), ly = n ? 18 : 2, b = Math.round(Math.sin(G.t * 1.3) * 2);
    if (!n) { const s = c.createLinearGradient(0, 0, mid + 150, 0); s.addColorStop(0, 'rgba(20,4,58,.90)'); s.addColorStop(.70, 'rgba(26,2,59,.80)'); s.addColorStop(1, 'rgba(26,2,59,0)'); c.fillStyle = s; c.fillRect(0, 0, mid + 150, H); }
    lit(c, mid, ly + 62, 110, '#8a3bff', .55); spr(c, 'logo', mid - 124, ly + b);
    text(c, 'Learn Hebrew. Break the ice.', mid, ly + 116, 's', '#ffffff', 'c');
    const ids = ['new', 'some', 'fluent'], bw = 150, y0 = ly + 138; ids.forEach((k, i) => button(c, k, mid - bw / 2, y0 + i * 30, bw, 26, MODES[k].name, G.sel === i));
    if (!n) text(c, G.touch ? 'Pick your level' : 'Arrows and Enter, or tap', mid, Math.min(H - 18, y0 + 92), 's', '#cdefff', 'c');
  }

  /* ---------- what the page calls ---------- */
  let acc = 0;
  return {
    G, start, draw, MODES, LET, step(dt, inp) { inpUp = !!inp.up; acc += Math.min(dt, .1); const h = 1 / 120; while (acc >= h) { step(h, inp); acc -= h; } },
    resize(w, h) { G.W = w; G.H = h; if (G.m) { G.cam.y = clamp(G.cam.y, 0, LH * TS - h); } }, hit(x, y) { for (const k in G.hits || {}) { const r = G.hits[k]; if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return k; } return null; },
    pause(on) { if (on && G.state === 'play') G.state = 'pause'; else if (!on && G.state === 'pause') G.state = 'play'; }, title() { G.state = 'title'; }, up: () => NEXT[G.mode] || 'again', snap() { return structuredClone(G); }, restore(q) { for (const k in G) delete G[k]; Object.assign(G, structuredClone(q)); }, raw: step, consts: { TS, LH, X, Y, WY, PLACES, BRIDGE }
  };
}
return { create, MODES };
});
