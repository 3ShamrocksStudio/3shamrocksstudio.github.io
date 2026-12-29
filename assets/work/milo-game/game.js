/* Milo: a Hebrew platform game. The world runs right to left, like the language. © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Pure canvas 2D. The simulation has no DOM access, so the same file runs in the browser and in the test harness.
   Positions: u grows to the LEFT (the way he runs), y grows down, the snow is y = 0. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.MiloGame = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const HE = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ', B = 41, MW = 26, MH = 54, INF = 1e6;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, isHe = s => /[\u0590-\u05ff]/.test(s);
const LET = { 'א': ['Alef', 'silent', 'אָלֶף'], 'ב': ['Bet', 'b or v', 'בֵּית'], 'ג': ['Gimel', 'g', 'גִּימֶל'], 'ד': ['Dalet', 'd', 'דָּלֶת'], 'ה': ['He', 'h', 'הֵא'], 'ו': ['Vav', 'v, o or u', 'וָו'], 'ז': ['Zayin', 'z', 'זַיִן'], 'ח': ['Khet', 'kh', 'חֵית'], 'ט': ['Tet', 't', 'טֵית'], 'י': ['Yod', 'y or i', 'יוֹד'], 'כ': ['Kaf', 'k or kh', 'כַּף'], 'ל': ['Lamed', 'l', 'לָמֶד'], 'מ': ['Mem', 'm', 'מֵם'], 'נ': ['Nun', 'n', 'נוּן'], 'ס': ['Samekh', 's', 'סָמֶךְ'], 'ע': ['Ayin', 'silent', 'עַיִן'], 'פ': ['Pe', 'p or f', 'פֵּא'], 'צ': ['Tsadi', 'ts', 'צָדִי'], 'ק': ['Kof', 'k', 'קוֹף'], 'ר': ['Resh', 'r', 'רֵישׁ'], 'ש': ['Shin', 'sh or s', 'שִׁין'], 'ת': ['Tav', 't', 'תָּו'], 'ם': ['Final Mem', 'm', 'מֵם סוֹפִית'], 'ן': ['Final Nun', 'n', 'נוּן סוֹפִית'] };
const V = { bridge: { word: 'גשר', say: 'גֶּשֶׁר', snd: ['g', 'sh', 'r'], tr: 'gesher', syl: 'ge-sher', en: 'bridge' }, fish: { word: 'דג', say: 'דָּג', snd: ['d', 'g'], tr: 'dag', syl: 'dag', en: 'fish', pic: 'i_fish' }, ice: { word: 'קרח', say: 'קֶרַח', snd: ['k', 'r', 'kh'], tr: 'kerakh', syl: 'ke-rakh', en: 'ice' }, shalom: { word: 'שלום', say: 'שָׁלוֹם', snd: ['sh', 'l', 'o', 'm'], tr: 'shalom', syl: 'sha-lom', en: 'hello, peace' }, milo: { word: 'מילו', say: 'מִילוֹ', snd: ['m', 'i', 'l', 'o'], tr: 'milo', syl: 'mi-lo', en: 'Milo the bear', he: 'השם של הדוב' },
  bear: { word: 'דוב', say: 'דּוֹב', snd: ['d', 'o', 'v'], tr: 'dov', syl: 'dov', en: 'bear' }, star: { word: 'כוכב', say: 'כּוֹכָב', snd: ['k', 'o', 'kh', 'v'], tr: 'kokhav', syl: 'ko-khav', en: 'star', pic: 'i_star' }, snow: { word: 'שלג', say: 'שֶׁלֶג', snd: ['sh', 'l', 'g'], tr: 'sheleg', syl: 'she-leg', en: 'snow' }, artik: { word: 'ארטיק', say: 'אַרְטִיק', snd: ['a', 'r', 't', 'i', 'k'], tr: 'artik', syl: 'ar-tik', en: 'popsicle' },
  berg: { word: 'קרחון', say: 'קַרְחוֹן', he: 'הר של קרח ששט בים' }, fishes: { word: 'דגים', say: 'דָּגִים', he: 'שוחים מתחת לקרח', pic: 'i_fishes' }, frost: { word: 'כפור', say: 'כְּפוֹר', he: 'מכסה את הדשא בבוקר קר' }, quest: { word: 'הרפתקה', say: 'הַרְפַּתְקָה', he: 'מסע מלא הפתעות' } };
for (const k in V) V[k].id = k; const wd = (id, tiles) => ({ ...V[id], tiles });
/* tiles are listed in the order he meets them, and never spell the word by themselves */
const MODES = {
  new: { name: 'New to Hebrew', ui: 'en', ghost: true, hearts: 5, foe: .85, plan: 'ice bird gate drop 2 run 3 arch', words: [wd('bridge', 'רגדשנ'), wd('fish', 'גרד'), wd('ice', 'חהקכר'), wd('shalom', 'לםסשומ'), wd('milo', 'ולסמי')] },
  some: { name: 'I read a little', ui: 'en', ghost: false, hearts: 4, foe: 1.05, plan: 'drop bird spike gate ice 2 long run 3 arch', words: [wd('bear', 'בזדרוכ'), wd('star', 'בכקוכנ'), wd('snow', 'גלסנש'), wd('artik', 'קתראיטכ'), wd('milo', 'ילמזו')] },
  fluent: { name: 'עברית שוטפת', ui: 'he', ghost: false, hearts: 3, foe: 1.3, plan: 'spike bird long gate run 2 ice bird drop 3 arch', words: [wd('berg', 'ןחקכורהנ'), wd('fishes', 'םגרמינד'), wd('frost', 'רבופקחכ'), wd('quest', 'תכקהאטרהפ'), wd('milo', 'ןוםלאימ')] }
};
const SND = { i: 'ee', o: 'oh' }; // sounds are written so that none of them can pass for a Hebrew letter
const FIN = { 'מ': 'ם', 'נ': 'ן', 'ם': 'מ', 'ן': 'נ' };
const T = {
  en: { go: 'Run left, the way Hebrew reads', pick: 'Jump into the letters, right to left', order: 'Good letter, but not its turn yet', wrong: 'Not this one', finM: 'Right sound! At the end of a word it looks like this:', midM: 'Right sound! That shape only comes at the end of a word', arch: 'The last word: his name. Watch the penguins!', first: 'Finish the word before this one', built: 'The bridge is built!', open: 'The gate is open!', shield: 'Frost shield! Run through the ice', back: 'Back to the last word', pause: 'Paused', cont: 'Press any key or tap to go on', done: 'Level 1 done!', time: 'Time', slips: 'Wrong letters', pops: 'Popsicles', again: 'Play again', hurry: 'Smash the walls or jump over them' },
  he: { go: 'רצים שמאלה, כמו שקוראים', pick: 'קופצים אל האותיות, מימין לשמאל', order: 'אות נכונה, אבל עוד לא תורה', wrong: 'זאת לא האות הנכונה', finM: 'בסוף מילה היא נראית אחרת', midM: 'הצורה הזאת רק בסוף מילה', arch: 'מילה אחרונה: השם שלו. זהירות מהפינגווינים!', first: 'קודם מסיימים את המילה', built: 'הגשר מוכן!', open: 'השער נפתח!', shield: 'מגן כפור! רצים דרך הקרח', back: 'ממשיכים מהמילה האחרונה', pause: 'הפסקה', cont: 'לחיצה אחת וממשיכים', done: 'שלב 1 הושלם!', time: 'זמן', slips: 'טעויות', pops: 'ארטיקים', again: 'שוב', hurry: 'שוברים את הקירות או קופצים מעל' }
};
const NEXT = { new: 'some', some: 'fluent' };

/* ---------- the level, laid out as he runs ---------- */
function build(M) {
  const L = { g: [], sh: [], W: [], tiles: [], pops: [], walls: [], spikes: [], ice: [], birds: [], frost: [], deco: [], signs: [] }; let u = -400;
  const ground = n => { const q = L.g[L.g.length - 1]; if (q && q[1] === u) q[1] += n; else L.g.push([u, u + n]); u += n; }, gap = n => { u += n; };
  const row = (a, y, n, d = 24) => { for (let i = 0; i < n; i++) L.pops.push([a + i * d, y]); }, arc = (a, w, y, h, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); L.pops.push([a + w * k, y - h * 4 * k * (1 - k)]); } };
  const deco = (n, a) => L.deco.push([n, a]), shelf = (a, y, ic) => { L.sh.push([a, a + 72, y]); if (ic) L.ice.push(a + 36); };
  function letters(i, a, opt = {}) { const w = M.words[i], t = [...w.tiles], d = opt.d || 68; t.forEach((ch, k) => { const s = opt.shelf && k % 2 === 1; if (s) { L.sh.push([a + k * d - 16, a + k * d + 56, -58]); } L.tiles.push({ u: a + k * d, y: s ? -182 : -134, ch, w: i }); }); return a + t.length * d; }
  function bridge(i, opt) { const w = M.words[i], a = u + 70, e = letters(i, a, opt); ground(e - u + 40); L.W.push({ i, kind: 'bridge', u: u, n: w.word.length, near: a - 60, ck: a - 40, up: opt && opt.shelf ? 34 : 0 }); gap(w.word.length * B); }
  // the camp, and the first steps
  ground(400); ground(500); deco('camp', 6); L.signs.push(232); row(290, -26, 3); deco('treeS', 372); arc(452, 130, -44, 44, 5); gap(76);
  ground(230); deco('treeB', u - 190); shelf(u - 150, -60); row(u - 134, -84, 3, 20);
  bridge(0);
  const part = {
    ice() { const r = u; ground(1060); deco('treeB', r + 60); L.frost.push([r + 150, -62]); L.walls.push(r + 360, r + 500, r + 640); row(r + 230, -26, 4); row(r + 425, -26, 2); row(r + 565, -26, 2); deco('treeS', r + 580); shelf(r + 760, -150, 1); shelf(r + 860, -150, 1); row(r + 780, -26, 5, 26); L.spikes.push(r + 985); gap(80); },
    bird() { const p = u; ground(420); deco('treeB', p + 40); L.birds.push(p + 330); arc(p + 100, 130, -40, 46, 5); L.spikes.push(p + 250); },
    spike() { const p = u; ground(520); deco('treeS', p + 30); L.spikes.push(p + 110, p + 250, p + 390); arc(p + 90, 90, -50, 40, 4); arc(p + 230, 90, -50, 40, 4); shelf(p + 300, -150, 1); L.birds.push(p + 470); },
    gate() { const w = M.words[1], n = w.tiles.length, len = Math.max(186, n * 62 + 10), a = u; gap(62); L.isle = [u, u + len]; L.gi = L.W.length; L.W.push({ i: 1, kind: 'gate', u: u + len + 62, n: w.word.length, near: a - 60, ck: a - 60, isle: L.isle, up: 28 }); [...w.tiles].forEach((ch, k) => L.tiles.push({ u: u + 14 + k * ((len - 66) / Math.max(1, n - 1)), y: -134, ch, w: 1 })); u += len; gap(62); const q = u; ground(300); deco('treeB', q + 130); row(q + 150, -26, 4); deco('treeS', q + 205); },
    drop() { const a = u; gap(330); shelf(a + 34, -22); shelf(a + 130, -58); shelf(a + 226, -30); arc(a + 50, 220, -70, 44, 7); ground(120); },
    long() { const a = u; gap(500); shelf(a + 34, -30); shelf(a + 126, -72); shelf(a + 222, -112); shelf(a + 318, -72); shelf(a + 410, -26); arc(a + 60, 380, -96, 74, 10); L.frost.push([a + 258, -160]); ground(200); },
    run() { const s = u; ground(900); deco('camp', s + 30); L.frost.push([s + 200, -62]); L.birds.push(s + 460, s + 820); L.walls.push(s + 400, s + 560, s + 700); L.spikes.push(s + 640); row(s + 260, -26, 4); row(s + 470, -26, 3); row(s + 760, -26, 5); deco('treeB', s + 470); deco('treeS', s + 620); gap(82); ground(60); },
    2() { bridge(2, { shelf: true, d: 88 }); ground(90); }, 3() { bridge(3); ground(90); },
    // home: his own name on the arch, and penguins that keep coming until it is spelled
    arch() { const e = u, w = M.words[4]; ground(1240); deco('treeB', e + 30); const a = e + 170, z = letters(4, a, { shelf: true, d: 88 }); L.goal = z + 90; L.W.push({ i: 4, kind: 'arch', u: L.goal, n: 4, near: a - 90, ck: e + 60, up: 34 }); deco('treeB', L.goal + 190); deco('treeS', L.goal + 244); deco('camp', L.goal + 300); L.len = L.goal + 440; }
  };
  for (const k of M.plan.split(' ')) part[k](); return L;
}

function create(o) {
  const A = o.assets, au = o.audio || {}, sfx = (n, a) => au.sfx && au.sfx(n, a), speak = s => au.speak && au.speak(s, 'he'), mk = o.makeCanvas, S = A.atlas.s;
  let rnd = 1234567; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647, RR = (a, b) => a + (b - a) * R();
  const G = { mode: 'new', state: 'title', t: 0, W: 480, H: 270, cam: 0, cy: 0, shake: 0, sel: 0, touch: false };
  const LV = {}; for (const k in MODES) LV[k] = build(MODES[k]); let L = LV.new;

  function start(mode) {
    const M = MODES[mode]; L = LV[mode]; Object.assign(G, { mode, M, L: T[M.ui], state: 'play', time: 0, slips: 0, pops: 0, wi: 0, need: 0, hearts: M.hearts, maxH: M.hearts, parts: [], fly: [], note: null, card: null, last: null, shield: 0, stuck: 0, help: 0, shake: 0, freeze: 0, hits: {}, wait: 0, done: 0, winT: 0, peek: 3, isle: 0, told: {} });
    G.m = { u: 64, y: 0, vu: 0, vy: 0, dir: 1, gr: true, coy: 0, buf: 0, inv: 0, hurt: 0, jh: false, an: 'idle', fr: 0, ck: 64, safe: 64, land: 0 };
    G.p = { u: 6, y: 0, st: 'run', an: 'stand', fr: 0, dir: 1, t: 0, vy: 0 }; G.trail = [[6, 0, 1], [30, 0, 1], [64, 0, 1]];
    G.tiles = L.tiles.map((t, i) => ({ ...t, s: i, st: 0, t: 0, bad: 0, cd: 0 })); G.pop = L.pops.map((p, i) => ({ u: p[0], y: p[1], got: 0, s: i })); G.total = G.pop.length;
    G.walls = L.walls.map(u => ({ u, gone: 0 })); G.spk = L.spikes.map((u, i) => ({ u, k: 0, t: 0, st: 0 })); G.ice = L.ice.map(u => ({ u, y: -134, vy: 0, st: 0, t: 0 }));
    G.birds = L.birds.map(u => ({ u0: u, u, y: 0, vy: 0, st: 0, t: 0 })); G.frost = L.frost.map(f => ({ u: f[0], y: f[1], got: 0 })); G.bridge = L.W.map(() => 0); G.gate = 0;
    G.cam = 0; G.cy = 0; say(G.L.go, 4); sfx('start'); if (M.words[0].he) speak(M.words[0].he);
  }
  const W = () => L.W[G.wi], met = i => G.wi > 1 && G.M.words.slice(0, G.wi).some(q => q.word.includes(word().word[i])), ghost = i => G.mode === 'new' ? !met(i) || i === G.need && (G.help > 0 || G.stuck > 8)   : G.mode === 'some' && G.peek > 0, word = () => G.M && G.M.words[G.wi], helping = () => G.mode === 'new' && (G.wi === 0 || G.help > 0 || G.stuck > 9) || G.help > 0 && G.mode === 'some';
  function say(txt, t, col) { G.note = { txt, t: t || 1.8, col: col || '#ffffff' }; if (o.announce) o.announce(txt); }
  const ICE = ['#ffffff', '#bff3ff', '#7cc8f8', '#3a86e8'], PINK = ['#ffffff', '#ffb4ec', '#ff5fc4', '#c832d0'], SNOW = ['#ffffff', '#dde4ff', '#a9b4ff'], PARTY = ['#ffffff', '#a6e6ff', '#ff5fc4', '#ffd65c'];
  function burst(u, y, n, col, sp, up, g, sz) { for (let i = 0; i < n && G.parts.length < 380; i++) { const a = RR(0, 6.28), v = RR(.25, 1) * sp; G.parts.push({ u, y, vu: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), t: 0, l: RR(.35, .9), c: col[i % col.length], g: g === undefined ? 500 : g, s: Math.ceil(R() * (sz || 3)) }); } }

  /* ---------- the words ---------- */
  function pick(t) {
    if (t.st || t.cd > 0) return; const w = word(); t.cd = .7;
    if (!w || t.w !== G.wi) { if (w && t.w > G.wi) say(G.L.first, 1.8, '#bff3ff'); return; }
    if (t.ch === w.word[G.need]) {
      const i = G.need++; t.st = 1; t.t = 0; t.i = i; G.stuck = 0; G.help = 0; G.note = null; const l = LET[t.ch] || [t.ch, '', t.ch]; G.card = { ch: t.ch, t: 1.8, a: l[0], b: w.snd ? w.snd[i] : l[1] }; speak(l[2]); sfx('letter', i); burst(t.u + 19, t.y + 19, 22, PARTY, 170, 60, 420, 3); G.freeze = .05; if (o.announce) o.announce(l[0]);
    } else if (w.word.indexOf(t.ch, G.need) >= 0) { say(G.L.order, 1.6, '#bff3ff'); sfx('soft'); t.nudge = .4; }
    else if (FIN[t.ch] && FIN[t.ch] === w.word[G.need]) { say(HE.indexOf(t.ch) > 21 ? G.L.midM : G.L.finM + (G.M.ui === 'en' ? ' ' + FIN[t.ch] : ''), 3.4, '#bff3ff'); G.help = 4; sfx('soft'); t.nudge = .4; t.cd = 1.4; }
    else {
      G.slips++; G.help = 5; t.bad = .9; G.shake = 6; sfx('wrong'); const l = LET[t.ch]; say(G.L.wrong + (G.M.ui === 'en' && l ? ': ' + l[0] : ''), 1.8, '#ffb4ec'); if (G.mode === 'some') G.peek = 2;
      if (W().kind === 'gate') { G.isle = .001; sfx('crackle'); } if (G.p.st === 'run' && W().kind === 'gate') { G.p.st = 'fall'; G.p.vy = -190; G.p.t = 0; }
      if (G.mode === 'fluent') hit(0, true); else { const n = Math.min(3, G.pops); G.pops -= n; for (let i = 0; i < n; i++) G.parts.push({ u: G.m.u + 13, y: G.m.y - 40, vu: RR(-110, 110), vy: RR(-280, -160), t: 0, l: .9, c: 'pop', g: 700, s: 1 }); }
    }
  }
  function landed(t) { // a letter reaches its place
    const w = word(), q = W(); t.st = 2; sfx('letterstep'); G.shake = 3;
    if (q.kind === 'bridge') { G.bridge[G.wi] = t.i + 1; burst(q.u + t.i * B + 20, 0, 16, ICE, 130, 60, 400, 3); }
    if (t.i === w.word.length - 1) { G.last = { w, t: 3.4 }; G.p.joy = 1.6; speak(w.say); sfx('word'); if (q.kind === 'gate') { G.gate = .001; } G.shake = 8; G.card = null; const c = q.kind === 'bridge' ? q.u + q.n * B / 2 : q.u + 60; burst(c, -40, 50, PARTY, 260, 120, 380, 4); G.wi++; G.need = 0; G.stuck = 0; G.help = 0; }
  }
  function hit(du, soft) {
    const m = G.m; if (m.inv > 0 || G.state !== 'play') return; if (G.shield > 0) return; G.hearts--; m.inv = 1.7; sfx('hurt'); G.shake = 7;
    if (!soft) { m.hurt = .4; m.vu = du * 150; m.vy = -230; m.gr = false; } if (G.hearts <= 0) { G.state = 'out'; G.wait = 1.3; say(G.L.back, 1.5); }
  }
  function respawn(full) { const m = G.m; m.u = full ? m.ck : m.safe; m.y = 0; if (full) { G.hearts = G.maxH; } m.vu = m.vy = 0; m.hurt = 0; m.inv = 1.8; m.gr = true; m.fell = 0; G.shield = 0; G.p.u = m.u - 58; G.p.y = 0; G.p.st = 'run'; G.trail = [[G.p.u, 0, 1], [m.u, 0, 1]]; G.birds = G.birds.filter(b => b.u0 < L.goal); G.birds.forEach(b => { if (b.st !== 3) { b.u = b.u0; b.st = 0; b.y = 0; b.vy = 0; } }); }

  /* ---------- the ground under him ---------- */
  function floorAt(a, b, y) { // highest surface at or below y for a body between a and b
    let f = INF; for (const g of L.g) if (b > g[0] && a < g[1] && y <= 10) f = Math.min(f, 0);
    for (const s of L.sh) if (b > s[0] + 2 && a < s[1] - 2 && y <= s[2] + 6) f = Math.min(f, s[2]);
    if (b > L.isle[0] + 4 && a < L.isle[1] - 4 && y <= 10) f = Math.min(f, 0);
    L.W.forEach((w, i) => { if (w.kind === 'bridge' && G.bridge[i] && b > w.u - 2 && a < w.u + G.bridge[i] * B && y <= 10) f = Math.min(f, 0); });
    for (const w of G.walls) if (!w.gone && b > w.u + 2 && a < w.u + 46 && y <= -48) f = Math.min(f, -56);
    return f;
  }
  function sides(m) { // solid faces: pit walls, ice walls, the gate, and the end of an unfinished bridge
    if (m.y > 12) for (const g of L.g) if (m.u + MW > g[0] && m.u < g[1]) { if (m.u + MW / 2 < (g[0] + g[1]) / 2) m.u = g[0] - MW; else m.u = g[1]; m.vu = 0; }
    for (const w of G.walls) if (!w.gone && m.u + MW > w.u && m.u < w.u + 48 && m.y > -50) { if (G.shield > 0) { w.gone = 1; burst(w.u + 24, -30, 46, ICE, 290, 60, 700, 6); G.shake = 8; sfx('smash'); G.pop.push({ u: w.u + 24, y: -30, got: 0, s: 0 }); G.total++; } else { if (m.u + MW / 2 < w.u + 24) m.u = w.u - MW; else m.u = w.u + 48; m.vu = 0; if (!G.told.w) { G.told.w = 1; say(G.L.hurry, 2.6); } } }
    const g = L.W[1]; if (G.wi < 5 && m.u + MW > L.goal + 40 && m.u < L.goal + 90) { m.u = L.goal + 40 - MW; m.vu = Math.min(0, m.vu); } if (G.wi < 2 && m.u + MW > g.u + 22) { m.u = g.u + 22 - MW; m.vu = Math.min(m.vu, 0); if (G.wi === 1 && !G.told.g) { G.told.g = 1; say(G.L.first, 2); } }
    const q = W(); if (q && q.kind === 'bridge' && G.bridge[G.wi] < q.n) { const e = q.u + G.bridge[G.wi] * B + 14; if (m.u + MW > e && m.u < q.u + q.n * B + 400) { m.u = e - MW; m.vu = -70; if (!(G.gust > 0)) { G.gust = .7; sfx('steam'); say(G.L.first, 1.8, '#bff3ff'); } } }
  }
  function move(dt, inp) {
    const m = G.m, press = inp.jump && !m.jh; m.jh = inp.jump; m.buf = press ? .13 : m.buf - dt; m.coy = m.gr ? .10 : m.coy - dt; m.inv -= dt; m.hurt -= dt; m.land -= dt;
    const ctl = m.hurt <= 0 && G.state === 'play', ax = ctl ? (inp.left ? 1 : 0) - (inp.right ? 1 : 0) : 0, MAX = G.shield > 0 ? 222 : 152;
    if (ax) { m.vu = clamp(m.vu + ax * (m.gr ? 1000 : 760) * dt, -MAX, MAX); m.dir = ax; } else { const f = (m.gr ? 1100 : 240) * dt; m.vu = Math.abs(m.vu) < f ? 0 : m.vu - Math.sign(m.vu) * f; }
    if (m.buf > 0 && m.coy > 0 && ctl) { m.vy = -452; m.buf = 0; m.coy = 0; m.gr = false; m.cut = true; sfx('jump'); burst(m.u + 13, m.y, 6, SNOW, 60, 10, 200, 3); }
    if (m.cut && !inp.jump && m.vy < -170) { m.vy = -170; m.cut = false; } if (m.vy >= 0) m.cut = false;
    m.vy = Math.min(m.vy + (m.vy < 0 ? 1330 : 1500) * dt, 560); const oy = m.y, was = m.gr;
    m.u = clamp(m.u + m.vu * dt, 8, L.len - 60); sides(m); m.y += m.vy * dt; m.gr = false;
    if (m.vy >= 0) { const f = floorAt(m.u + 3, m.u + MW - 3, oy); if (m.y >= f) { m.y = f; m.vy = 0; m.gr = true; if (!was) { m.land = .12; sfx('land'); burst(m.u + 13, m.y, 5, SNOW, 70, 14, 260, 3); }
      if (f === 0) for (const g of L.g) if (m.u > g[0] + 24 && m.u + MW < g[1] - 24) m.safe = m.u; const q = W(); if (q && m.u > q.ck) m.ck = Math.max(m.ck, q.ck); } }
    if (m.y > 120 && !m.fell) { m.fell = 1; sfx('splash'); } if (m.y > 210) { m.inv = 0; const s = G.shield; G.shield = 0; hit(0, true); if (G.state === 'play') respawn(false); }
    const tr = G.trail, e = tr[tr.length - 1]; if (Math.abs(e[0] - m.u) + Math.abs(e[1] - m.y) > 3) { tr.push([m.u, Math.min(m.y, 150), m.gr ? 1 : 0]); if (tr.length > 400) tr.shift(); }
  }
  function friend(dt) { // Minime runs in his footsteps, points at the letters, and falls when a word goes wrong
    const p = G.p, m = G.m; p.t += dt; p.joy = (p.joy || 0) - dt;
    if (p.st === 'fall') { p.vy += 900 * dt; p.y += p.vy * dt; p.an = 'fall'; if (p.y > 260) { p.st = 'air'; p.t = 0; p.u = m.u - 66; p.y = -250; } return; }
    if (p.st === 'air') { p.an = 'hang'; const ok = floorAt(m.u - 60, m.u - 40, 0) === 0, tu = ok ? m.u - 58 : m.safe - 40; p.u = lerp(p.u, tu, 1 - Math.pow(.05, dt)); p.y += 105 * dt; if (p.y >= 0) { p.y = 0; p.st = 'run'; G.trail = [[p.u, 0, 1], [m.u, m.gr ? m.y : 0, 1]]; sfx('land'); burst(p.u + 13, 0, 10, SNOW, 90, 30, 260, 3); } return; }
    let n = Math.ceil(dt * 120 * (G.shield > 0 ? 1.4 : 1)), moved = 0; const tr = G.trail; const far = () => Math.abs(m.u - p.u) > 66 || tr.length && (!p.g || floorAt(p.u + 7, p.u + 19, p.y) - p.y > 4);
    while (n-- > 0 && tr.length > 1 && far()) { const a = tr[0], d = Math.abs(a[0] - p.u) + Math.abs(a[1] - p.y); if (d > 14) { p.u += clamp(a[0] - p.u, -3, 3); p.y += clamp(a[1] - p.y, -3, 3); p.g = 1; } else { if (Math.abs(a[0] - p.u) > .5) p.dir = Math.sign(a[0] - p.u); p.u = a[0]; p.y = a[1]; p.g = a[2]; tr.shift(); } moved = 1; }
    if (!moved && p.g && G.state === 'play' && Math.abs(m.u - p.u) < 46 && Math.abs(m.y - p.y) < 34) { const go = s => { const q = p.u + s * 130 * dt; if (Math.abs(floorAt(q + 7, q + 19, p.y) - p.y) > 2) return false; p.u = q; p.dir = s; moved = 1; return true; }, s = p.u < m.u ? -1 : 1; go(s); } // he steps aside, never hides behind the bear
    { const dx = p.u - m.u, s = Math.abs(dx) > 8 ? Math.sign(dx) : -m.dir, w = Math.abs(dx) < 46 && Math.abs(m.y - p.y) < 74 ? s * (46 - Math.abs(dx)) : 0, ok = !p.g || Math.abs(floorAt(p.u + w + 7, p.u + w + 19, p.y) - p.y) < 3; p.off = lerp(p.off || 0, ok ? w : 0, 1 - Math.pow(.0004, dt)); }
    const t = G.tiles.find(t => t.w === G.wi && !t.st && word() && t.ch === word().word[G.need]);
    if (!p.g) p.an = 'jump'; else if (moved) { p.an = 'run'; p.fr += dt * (G.shield > 0 ? 15 : 11); } else if (t && helping() && Math.abs(t.u - p.u) < 330) { p.an = 'point'; p.dir = t.u > p.u ? 1 : -1; } else { p.idle = (p.idle || 0) + dt; const z = p.idle % 5.2; p.an = p.joy > 0 ? 'cheer' : z > 3.4 && z < 4.6 ? ((z * 4 | 0) % 2 ? 'wave' : 'stand') : z % .9 < .45 ? 'stand' : 'idle1'; p.dir = m.u > p.u ? 1 : -1; }
  }

  /* ---------- one step of the world ---------- */
  function step(dt, inp) {
    G.t += dt; if (G.state === 'title' || G.state === 'pause') return; if (G.freeze > 0) { G.freeze -= dt; return; }
    const m = G.m; G.shake = Math.max(0, G.shake - dt * 22); if (G.state === 'play') G.time += dt; if (G.gust > 0) G.gust -= dt;
    if (G.state === 'out') { G.wait -= dt; if (G.wait <= 0) { G.state = 'play'; respawn(true); } } else move(dt, G.state === 'win' ? {} : inp); friend(dt);
    if (G.shield > 0) { G.shield -= dt; if (G.shield <= 0) { G.shield = 0; m.inv = .6; sfx('soft'); } if (R() < dt * 30) G.parts.push({ u: m.u - RR(0, 60), y: m.y - RR(0, 60), vu: -120, vy: 0, t: 0, l: .4, c: '#bff3ff', g: 0, s: 2 }); }
    const c0 = m.u + 2, c1 = m.u + MW - 2, top = m.y - MH, box = (u, y, w, h, g = 0) => c1 + g > u && c0 - g < u + w && m.y > y - g && top < y + h + g;
    for (const t of G.tiles) { t.cd -= dt; t.bad -= dt; if (t.nudge > 0) t.nudge -= dt; if (t.st === 1) { t.t += dt * 1.7; if (t.t >= 1) landed(t); } else if (!t.st && t.bad <= 0 && box(t.u + 3, t.y + 3, 32, 34) && G.state === 'play') pick(t); }
    for (const p of G.pop) if (!p.got && box(p.u - 7, p.y - 12, 14, 22, 5)) { p.got = 1; G.pops++; G.popFx = .2; sfx('pop'); burst(p.u, p.y, 8, PINK, 100, 20, 120, 3); if (G.pops % 25 === 0 && G.hearts < G.maxH) { G.hearts++; sfx('heart'); } }
    for (const f of G.frost) if (!f.got && box(f.u - 12, f.y - 22, 24, 44, 4)) { f.got = 1; G.shield = 5.2; G.shake = 5; sfx('check'); say(G.L.shield, 2.4, '#bff3ff'); burst(f.u, f.y, 40, PARTY, 240, 40, 160, 4); }
    for (const s of G.spk) { const d = s.u - m.u; s.t -= dt; if (s.st === 0 && d < 190 && d > -60) { s.st = 1; s.t = .5; sfx('crackle'); } else if (s.st === 1 && s.t <= 0) { s.st = 2; s.t = 1.5; sfx('tink'); burst(s.u + 20, 0, 12, ICE, 130, 90, 500, 3); } else if (s.st === 2 && s.t <= 0) { s.st = 3; s.t = 1.1; } else if (s.st === 3 && s.t <= 0) s.st = Math.abs(d) < 260 ? 1 : 0, s.t = .5; s.k = lerp(s.k, s.st === 2 ? 1 : 0, 1 - Math.pow(.0001, dt)); if (s.k > .6 && box(s.u + 6, -24, 30, 24)) { if (G.shield > 0) { s.st = 3; s.t = 9; s.k = 0; burst(s.u + 20, -14, 24, ICE, 220, 60, 600, 4); sfx('smash'); } else hit(m.u + 13 < s.u + 20 ? -1 : 1); } }
    for (const i of G.ice) { if (i.st === 0 && i.u - m.u < 62 && i.u - m.u > -40) { i.st = 1; i.t = .42; sfx('crackle'); } else if (i.st === 1) { i.t -= dt; if (i.t <= 0) i.st = 2; } else if (i.st === 2) { i.vy += 900 * dt; i.y += i.vy * dt; if (box(i.u - 6, i.y, 12, 40)) { hit(m.u + 13 < i.u ? -1 : 1); i.y = -40; } if (i.y >= -40) { i.st = 3; i.t = 3; burst(i.u, -8, 18, ICE, 170, 80, 700, 4); sfx('tink'); } } else if (i.st === 3) { i.t -= dt; if (i.t <= 0) { i.st = 0; i.y = -134; i.vy = 0; } } }
    { const q = W(); if (q && q.kind === 'arch' && m.u > q.near) { G.rush = (G.rush || 2.4) - dt; if (G.rush <= 0) { G.rush = 5.2 / G.M.foe; G.birds = G.birds.filter(b => b.y < 500 && !(b.st === 2 && b.u < m.u - 500)); G.birds.push({ u0: L.goal + 60, u: L.goal + 60, y: 0, vy: 0, st: 1, t: 0 }); sfx('soft'); } } }
    for (const b of G.birds) {
      const d = b.u - m.u; b.t += dt; if (b.st === 0) { if (d < 240 && d > 0) { b.st = 1; b.t = 0; sfx('soft'); } } else if (b.st === 1) { if (b.t > .6) b.st = 2; }
      else if (b.st === 2) { b.u -= 118 * G.M.foe * dt; const f = floorAt(b.u + 12, b.u + 30, b.y); b.vy += 1200 * dt; b.y += b.vy * dt; if (b.y >= f) { b.y = f; b.vy = 0; } if (b.y > 240 || d < -620) { b.st = 3; b.y = 999; } const wl = G.walls.find(w => !w.gone && b.u < w.u + 46 && b.u > w.u); if (wl && b.y === 0) b.vy = -400; }
      else if (b.y < 500) { b.vy += 1000 * dt; b.y += b.vy * dt; b.u += (b.k || 0) * dt; }
      if (b.st === 2 && box(b.u + 8, b.y - 38, 34, 38)) { if (G.shield > 0 || m.vy > 40 && m.y < b.y - 16) { b.st = 3; b.vy = -260; b.k = m.dir * 160; if (!G.shield) { m.vy = inp.jump ? -430 : -300; m.cut = false; } sfx('bonk'); burst(b.u + 24, b.y - 24, 18, SNOW, 160, 60, 300, 4); G.pop.push({ u: b.u + 24, y: b.y - 30, got: 0, s: 0 }); G.total++; } else hit(m.u < b.u ? -1 : 1); }
    }
    if (G.isle > 0) { G.isle += dt; if (G.isle > 2.2) G.isle = 0; } if (G.gate > 0) { const a = G.gate; G.gate += dt; if (a < .3 && G.gate >= .3) { burst(L.W[1].u + 60, -60, 80, PINK.concat(ICE), 300, 60, 520, 7); G.shake = 10; sfx('gate'); } }
    if (G.wi >= 5 && G.state === 'play' && m.u > L.goal + 40 && m.gr) { G.state = 'win'; G.winT = 0; sfx('win'); burst(L.goal + 60, -90, 90, PARTY, 300, 120, 260, 6); G.shield = 0; }
    if (G.state === 'win') { G.winT += dt; m.vu = 0; if (R() < dt * 9) burst(L.goal + RR(-60, 220), -RR(90, 190), 7, PARTY, 90, 20, 160, 3); }
    G.stuck += dt; if (G.help > 0) G.help -= dt; if (G.peek > 0) G.peek -= dt; { const q = W(); if (q && !G.told['p' + G.wi] && m.u > q.near) { G.told['p' + G.wi] = 1; G.stuck = 0; if (G.mode === 'some') G.peek = 3; const w = word(); say(q.kind === 'arch' ? G.L.arch : G.L.pick, 3.4); if (w.he) speak(w.he); } }
    for (const p of G.parts) { p.t += dt; p.vy += p.g * dt; p.u += p.vu * dt; p.y += p.vy * dt; } G.parts = G.parts.filter(p => p.t < p.l);
    if (G.card && (G.card.t -= dt) <= 0) G.card = null; if (G.note && (G.note.t -= dt) <= 0) G.note = null; if (G.last && (G.last.t -= dt) <= 0) G.last = null; G.popFx = (G.popFx || 0) - dt;
    // the bear's own frames
    let a; if (G.state === 'win') a = m.gr && (G.winT % 1.1) < .5 ? 'idle' : 'jump'; else if (m.hurt > 0 || G.state === 'out') a = 'fall'; else if (!m.gr) a = m.vy < 60 ? 'jump' : 'fall'; else if (Math.abs(m.vu) > 16) a = 'run'; else a = 'idle';
    if (G.state === 'win' && m.gr && (G.winT % 1.1) > .5) { m.vy = -260; m.gr = false; m.y -= 1; } if (a !== m.an) { m.an = a; m.fr = 0; } const of = Math.floor(m.fr); m.fr += dt * (a === 'run' ? 4 + Math.abs(m.vu) / 17 : 2); if (a === 'run' && Math.floor(m.fr) !== of && Math.floor(m.fr) % 3 === 0) { sfx('step'); G.parts.push({ u: m.u + 8, y: -2 + m.y, vu: -m.dir * 30, vy: -34, t: 0, l: .35, c: '#dde4ff', g: 120, s: 2 }); }
    camera(dt);
  }
  const base = () => G.H > G.W ? Math.round(G.H * (G.demo ? .80 : .76)) : G.H - 68;
  function camera(dt) { const m = G.m, W_ = G.W, at = G.state === 'win' && W_ >= 420 ? .22 : G.at || (W_ < G.H ? .34 : .40), hi = L.len - W_; G.la = lerp(G.la || 0, m.dir < 0 ? W_ * (W_ < G.H ? .3 : .16) : 0, 1 - Math.pow(.25, dt)); const t = clamp(m.u + 13 - W_ * at - G.la, 0, hi); G.cam = clamp(lerp(G.cam, t, 1 - Math.pow(.0006, dt)), 0, Math.max(0, Math.min(hi, m.u + 13 - 58))); const q = W(), wd = G.W > G.H; const ty = Math.max(clamp(-(m.y) - (base() - 128), 0, 150), q && wd && m.u > q.near - 60 ? q.up : 0); G.cy = lerp(G.cy, m.gr || ty > G.cy ? ty : G.cy, 1 - Math.pow(.05, dt)); }

  /* ================= drawing ================= */
  const X = u => Math.round(G.W - (u - G.cam)); // left on screen is forward
  const tints = {}; function tinted(n, col) { const k = n + col; if (tints[k]) return tints[k]; const q = S[n], c = mk(q[2], q[3]), x = c.getContext('2d'); x.drawImage(A.atlasImg, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, q[2], q[3]); return tints[k] = c; }
  function spr(c, n, x, y, flip) { const q = S[n]; if (!q) return; x = Math.round(x); y = Math.round(y); if (flip) { c.save(); c.translate(x + q[6], y); c.scale(-1, 1); c.drawImage(A.atlasImg, q[0], q[1], q[2], q[3], q[4], q[5], q[2], q[3]); c.restore(); } else c.drawImage(A.atlasImg, q[0], q[1], q[2], q[3], x + q[4], y + q[5], q[2], q[3]); }
  const F = A.atlas.f, fcol = {}; function fimg(k, col) { const id = k + col; if (fcol[id]) return fcol[id]; const im = A.fonts[k], c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, im.width, im.height); return fcol[id] = c; }
  const width = (s, k) => { let w = 0; for (const ch of s) w += ch === ' ' ? F[k].sp : F[k].g[ch] ? F[k].g[ch][2] + (k === 'm' && ch >= 'א' && ch <= 'ת' ? 2 : 1) : 0; return w - 1; };
  function text(c, s, x, y, k, col, al, sh = '#160a3e') { s = String(s); const w = width(s, k), f = F[k]; if (al === 'c') x -= w / 2; else if (al === 'r') x -= w; x = Math.round(x); y = Math.round(y); const rtl = isHe(s); // Hebrew runs from the right, numbers inside it keep their order
    const chars = rtl ? [...s].reverse() : [...s]; for (const [dx, dy, cc] of sh ? [[1, 1, sh], [0, 0, col]] : [[0, 0, col]]) { const im = fimg(k, cc); let X_ = x; for (const ch of chars) { if (ch === ' ') { X_ += f.sp; continue; } const g = f.g[ch]; if (!g) continue; c.drawImage(im, g[0], g[1], g[2], f.h, X_ + dx, y + dy, g[2], f.h); X_ += g[2] + (k === 'm' && ch >= 'א' && ch <= 'ת' ? 2 : 1); } } }
  const glows = {}; function lit(c, x, y, r, col, a) { const k = r + col; let g = glows[k]; if (!g) { g = glows[k] = mk(r * 2, r * 2); const q = g.getContext('2d'), im = q.createRadialGradient(r, r, 0, r, r, r); im.addColorStop(0, col); im.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = im; q.fillRect(0, 0, r * 2, r * 2); } c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(a, 0, 1); c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  const li = ch => { const i = HE.indexOf(ch); return (i < 10 ? '0' : '') + i; };
  function panel(c, x, y, w, h, bg, ed) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); c.fillStyle = 'rgba(12,4,40,.45)'; c.fillRect(x + 2, y + 2, w, h); c.fillStyle = ed; c.fillRect(x + 2, y, w - 4, h); c.fillRect(x, y + 2, w, h - 4); c.fillRect(x + 1, y + 1, w - 2, h - 2); c.fillStyle = bg; c.fillRect(x + 2, y + 2, w - 4, h - 4); c.fillRect(x + 3, y + 1, w - 6, h - 2); c.fillRect(x + 1, y + 3, w - 2, h - 6); }

  /* the sky, the mountains and the castle come from the studio video; hills are laid over them */
  const hills = []; function hillStrip(i) { if (hills[i]) return hills[i]; const w = 1024, h = 190, k = mk(w, h), x = k.getContext('2d'), P = [['#3c2c8a', '#7e64d6', '#4a38a0'], ['#2d206e', '#5c48ba', '#382a80']][i], s = Math.sin, t = 6.2832 / w, f = i ? q => 44 - 15 * s(q * t * 3 + 1.2) - 7 * s(q * t * 7 + 4) - 2 * s(q * t * 19) : q => 44 - 24 * s(q * t * 2 + .6) - 11 * s(q * t * 5 + 2) - 4 * s(q * t * 11 + 1);
    for (const [px, n, z] of i ? [[120, 'treeS', .8], [160, 'treeS', .6], [560, 'treeS', .8], [820, 'treeS', .7]] : [[210, 'treeS', .5], [236, 'treeS', .62], [610, 'treeS', .5], [905, 'treeS', .6], [935, 'treeS', .45]]) { const q = S[n], im = tinted(n, P[0]), ww = Math.round(q[2] * z), hh = Math.round(q[3] * z); x.globalAlpha = 1; x.drawImage(A.atlasImg, q[0], q[1], q[2], q[3], px, Math.round(f(px + ww / 2)) - hh + 5, ww, hh); x.globalAlpha = i ? .45 : .62; x.drawImage(im, px, Math.round(f(px + ww / 2)) - hh + 5, ww, hh); x.globalAlpha = 1; }
    for (let q = 0; q < w; q += 1) { const y = Math.round(f(q - (q % 2))); x.fillStyle = P[0]; x.fillRect(q, y, 1, h); x.fillStyle = P[1]; x.fillRect(q, y, 1, 3); x.fillStyle = P[2]; for (let j = 5; j < 40; j++) if (((q >> 1) + j) % 2 === 0 && j % 2 && j < 8 + 8 * s(q * t * 9 + i)) x.fillRect(q, y + j, 1, 1); if ((q * 7 + i * 3) % 53 < 5) x.fillRect(q, y + 22 + (q * 13) % 60, 1, 1); } return hills[i] = k; }
  let skyFade = null, aur = null, aur2; const starsUp = []; for (let i = 0; i < 90; i++) starsUp.push([R(), R(), R()]);
  function sky(c, W_, H_) {
    const b = base() + Math.round(G.cy * .25), fw = A.far.width, room = fw - W_, k = clamp(G.cam / Math.max(1, L.len - W_), 0, 1), y = b - 200; let x = -Math.round(room * (1 - k)); c.fillStyle = '#04052c'; c.fillRect(0, 0, W_, H_);
    if (y > 0) { const g = c.createLinearGradient(0, 0, 0, y + 60); g.addColorStop(0, '#0a0636'); g.addColorStop(.5, '#0b0a4a'); g.addColorStop(1, '#070638'); c.fillStyle = g; c.fillRect(0, 0, W_, y + 60); for (const s of starsUp) { const a = .5 + .5 * Math.sin(G.t * (1 + s[2] * 2) + s[0] * 40); c.globalAlpha = .35 + .6 * a * s[2]; c.fillStyle = s[2] > .8 ? '#ffd0f6' : '#dfe8ff'; c.fillRect(s[0] * W_ | 0, s[1] * (y + 40) | 0, 1, 1); } c.globalAlpha = 1; }
    if (y > 4) { if (!skyFade) { skyFade = mk(fw, 198); const q = skyFade.getContext('2d'); q.drawImage(A.far, 0, 0); q.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 64; j++) { q.globalAlpha = 1 - Math.pow(j / 64, .8); q.fillRect(0, j, fw, 1); } } c.drawImage(skyFade, x, y); } else c.drawImage(A.far, x, y); if (x > 0) c.drawImage(A.far, x - fw, y);
    // living light: the aurora breathes
    c.globalCompositeOperation = 'lighter'; if (!aur) { aur = mk(fw, 112); const q = aur.getContext('2d'); q.drawImage(A.far, 0, 0); q.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 112; j++) { q.globalAlpha = clamp(Math.max((j - 62) / 48, y > 4 ? 1 - j / 50 : 0), 0, 1); q.fillRect(0, j, fw, 1); } } const im = aur; for (let i = 0; i < W_; i += 4) { const u = (i - x) * .021, a = Math.sin(u * 1.7 + G.t * .8) * Math.sin(u * .6 - G.t * .33); if (a > .08) { c.globalAlpha = a * .5; c.drawImage(im, i - x, 0, 4, 112, i, y, 4, 112); } } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (y > 60) { // tall screens: the light goes on up the sky
      if (!aur2) { aur2 = mk(fw, 118); const q = aur2.getContext('2d'); q.drawImage(A.far, 0, 0); q.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 118; j++) { q.globalAlpha = clamp(1 - Math.min(j / 46, (94 - j) / 40), 0, 1); q.fillRect(0, j, fw, 1); } }
      c.globalCompositeOperation = 'lighter'; [[84, 300, .8], [168, 610, .62], [252, 120, .45], [336, 430, .3]].forEach(([up, off, a], i) => { const yy = y - up; if (yy < -118) return; let q = Math.round(x * (1 - i * .18)) - off; while (q > 0) q -= fw; c.globalAlpha = a * (.85 + .15 * Math.sin(G.t * .7 + i * 2)); for (; q < W_; q += fw) c.drawImage(aur2, q, yy); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    const bx = W_ * .62 + G.cam * .1 - Math.floor(G.cam * .1 / (W_ + 120)) * (W_ + 120); spr(c, 'balloon', ((bx + 60) % (W_ + 120)) - 60, b - 178 + Math.sin(G.t * .8) * 5);
    [[.28, 40], [.5, 20]].forEach(([z, up], i) => { const h = hillStrip(i), o_ = Math.round(G.cam * z) % 1024, yy = b - up - 44 + Math.round(G.cy * z * .6); for (let q = o_ - 1024; q < W_; q += 1024) c.drawImage(h, q, yy); if (yy + 190 < H_) { c.fillStyle = i ? '#2d206e' : '#3c2c8a'; c.fillRect(0, yy + 189, W_, H_); } });
    const g = c.createLinearGradient(0, b + 10, 0, Math.max(b + 90, H_)); g.addColorStop(0, 'rgba(20,10,60,0)'); g.addColorStop(1, 'rgba(16,8,52,.95)'); c.fillStyle = g; c.fillRect(0, b + 10, W_, H_);
  }
  function land(c, W_, H_, b) {
    const gw = A.ground.width, gh = A.ground.height; for (const g of L.g) { const x1 = X(g[0]), x0 = X(g[1]); if (x1 < 0 || x0 > W_) continue;
      for (let y = b - 0, j = 0; y < H_; y += j ? gh - 24 : gh, j++) for (let u = Math.floor(g[0] / gw) * gw; u < g[1]; u += gw) { const a = Math.max(u, g[0]), z = Math.min(u + gw, g[1]), dx = X(z), w = z - a; if (dx > W_ || dx + w < 0) continue; const sx = gw - (z - u); if (!j) c.drawImage(A.ground, sx, 0, w, gh, dx, y, w, gh); else c.drawImage(A.ground, sx, 24, w, gh - 24, dx, y, w, gh - 24); }
      if (H_ > b + gh) { const q = c.createLinearGradient(0, b + 20, 0, H_); q.addColorStop(0, 'rgba(24,12,70,0)'); q.addColorStop(1, 'rgba(18,8,56,.86)'); c.fillStyle = q; c.fillRect(x0, b + 20, x1 - x0, H_); }
      c.fillStyle = 'rgba(16,8,50,.55)'; c.fillRect(x0, b + 5, 2, H_); c.fillRect(x1 - 2, b + 5, 2, H_); c.fillStyle = 'rgba(16,8,50,.28)'; c.fillRect(x0 + 2, b + 5, 3, H_); c.fillRect(x1 - 5, b + 5, 3, H_); }
  }
  function star(c, x, y, k) { const r = Math.round(4 * Math.sin(k * 3.14)); c.fillStyle = '#fff'; c.fillRect((x | 0) - r, y | 0, r * 2 + 1, 1); c.fillRect(x | 0, (y | 0) - r, 1, r * 2 + 1); }
  function arrow(c, x, y) { const q = Math.round(Math.sin(G.t * 6) * 2); x |= 0; y = (y | 0) + q; for (const [d, col] of [[1, '#1a0a4a'], [0, '#ff5fc4']]) { c.fillStyle = col; c.fillRect(x - 3 - d, y - 8 - d, 6 + d * 2, 7 + d); for (let i = 0; i < 6; i++) c.fillRect(x - 6 + i - d, y - 2 + i, 12 - i * 2 + d * 2, 1 + d); } }
  function bubble(c, x, y, rx, ry) { c.fillStyle = 'rgba(120,220,255,.16)'; for (let j = -ry; j <= ry; j += 1) { const w = Math.floor(rx * Math.sqrt(1 - j * j / (ry * ry))); c.fillRect(x - w, y + j, w * 2, 1); } c.fillStyle = '#a6f0ff'; for (let a = 0; a < 6.283; a += .035) { c.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), 2, 2); } for (let i = 0; i < 5; i++) { const a = G.t * 2.2 + i * 1.257; star(c, x + Math.cos(a) * rx, y + Math.sin(a) * ry, .5); } }
  function shadow(c, u, y, b, w) { const f = floorAt(u + 4, u + MW - 4, y); if (f > 100) return; const d = clamp(1 - (f - y) / 130, .2, 1), q = Math.round(w * d); c.fillStyle = 'rgba(60,50,150,' + (.34 * d) + ')'; c.fillRect(X(u + 13) - q, b + f, q * 2, 2); c.fillRect(X(u + 13) - q + 3, b + f + 2, q * 2 - 6, 1); }
  function world(c, W_, H_) {
    const b = base() + Math.round(G.cy), vis = (u, w) => X(u) > -10 && X(u + w) < W_ + 10, w = word(), nx = w && w.word[G.need], q = W();
    for (const [n, u] of L.deco) { const s = S[n]; if (vis(u, s[6])) spr(c, n, X(u + s[6]), b + 4 - s[5] - s[3]); } for (const u of L.signs) if (vis(u, 50)) spr(c, 'sign', X(u + 48), b - 57);
    { const u = L.goal, x = X(u + 161), ws = G.M.words[4].word; if (vis(u, 170)) { lit(c, x + 80, b - 90, 110, '#ff39be', .4); if (G.wi < 5) { const s = S.slab; c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], x + 36, b - 122, 88, 126); } spr(c, 'gate', x, b - 168); [...ws].forEach((ch, i) => { const inn = G.wi > 4 || G.wi === 4 && i < G.need && !G.tiles.some(t => t.st === 1 && t.w === 4 && t.i === i), xx = x + 121 - i * 27, s = S[inn ? 'L' + li(ch) : 'slot']; c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], xx, inn ? b - 161 : b - 158, inn ? 27 : 24, inn ? 27 : 24); if (!inn && G.wi === 4 && i === G.need) lit(c, xx + 12, b - 146, 24, '#ff4fc4', .4 + .2 * Math.sin(G.t * 5)); }); } }
    if (H_ > b + 20) { const sp = tinted('spikes', '#3b2d92'), s2 = tinted('spikes', '#4c3cb0'); for (const [im, z, y, d] of [[sp, .72, H_ - 34, 34], [s2, .86, H_ - 20, 40]]) for (let q = Math.floor(G.cam * z / d) - 1; q * d < G.cam * z + W_ + d; q++) { const h = 26 + (q * 7919 % 13); c.globalAlpha = .75; c.drawImage(im, 0, 0, im.width, im.height, Math.round(W_ - (q * d - G.cam * z)), H_ - h + (y > H_ - 25 ? 10 : 2), 44, h); } c.globalAlpha = 1; const f = c.createLinearGradient(0, H_ - 46, 0, H_); f.addColorStop(0, 'rgba(120,90,240,0)'); f.addColorStop(1, 'rgba(120,90,240,.30)'); c.fillStyle = f; c.fillRect(0, H_ - 46, W_, 46); }
    // the island, its picture, and the gate it opens
    { const [a, z] = L.isle, s = S.island, j = G.isle > 0 && G.isle < .9 ? Math.round(Math.sin(G.t * 70) * 2) : 0; if (vis(a, z - a)) { const ww = z - a + 14, x = X(z + 7) + j, bob = 0; c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], x, b - 9 + bob, ww, s[3]); if (G.isle > 0) { c.fillStyle = '#1c1048'; let cx = x + ww * .55, cy = b - 4; for (let i = 0; i < 26; i++) { c.fillRect(Math.round(cx), Math.round(cy), 3, 3); cy += 2.6; cx += Math.sin(i * 1.9) * 4; } } } }
    { const g = L.W[1], x = X(g.u + 102); if (!(G.gate > .3) && vis(g.u, 110)) { const k = G.gate > 0 ? Math.sin(G.t * 80) * 2 : 0; lit(c, x + 46, b - 60, 90, '#ff39be', .35); spr(c, 'slab', x + k, b - 128); c.fillStyle = '#2a0f6e'; c.fillRect(x + 36, b - 66, 20, 16); c.fillRect(x + 39, b - 76, 14, 12); c.fillStyle = '#ff8fd8'; c.fillRect(x + 42, b - 73, 8, 8); c.fillStyle = '#ffe9a8'; c.fillRect(x + 38, b - 64, 16, 12); c.fillStyle = '#2a0f6e'; c.fillRect(x + 45, b - 61, 3, 6); } }
    // bridges: empty places, then real cubes. Drawn before the land so their sides tuck behind it
    L.W.forEach((g, i) => { if (g.kind !== 'bridge' || !vis(g.u, g.n * B)) return; for (let k = g.n - 1; k >= 0; k--) { const x = X(g.u + (k + 1) * B) + 1; if (k < G.bridge[i]) spr(c, 'L' + li(G.M.words[i].word[k]), x, b - 5); else { spr(c, 'slot', x + 1, b + 3); if (i === G.wi) { if (ghost(k) && k >= G.need) { c.globalAlpha = k === G.need ? .85 + .15 * Math.sin(G.t * 5) : .62; text(c, G.M.words[i].word[k], x + 20, b + 4, 'l', '#8fdcff', 'c', null); c.globalAlpha = 1; } if (k === G.need) lit(c, x + 20, b + 22, 34, '#ff4fc4', .3 + .2 * Math.sin(G.t * 5)); } } } });
    land(c, W_, H_, b);
    for (const s of L.sh) if (vis(s[0], 72)) spr(c, 'shelf', X(s[1]) - 2, b + s[2]);
    for (const i of G.ice) if (i.st < 3 && vis(i.u - 10, 20)) spr(c, 'ic', X(i.u) - 8 + (i.st === 1 ? Math.round(Math.sin(G.t * 70) * 1.5) : 0), b + i.y);
    for (const p of G.spk) if (vis(p.u, 46)) { const h = Math.round(S.spikes[7] * p.k), s = S.spikes, sh = p.st === 1 ? Math.round(Math.sin(G.t * 60)) : 0; if (h > 1) c.drawImage(A.atlasImg, s[0], s[1], s[2], Math.min(h, s[3]), X(p.u + 43), b + 4 - h, s[2], Math.min(h, s[3])); if (p.st === 1 || h < 6) { c.fillStyle = '#7cc8f8'; for (let i = 0; i < 6; i++) c.fillRect(X(p.u + 40 - i * 6) + sh, b - 2 + (i % 2), 3, 3); } }
    for (const w_ of G.walls) if (!w_.gone && vis(w_.u, 50)) spr(c, 'wall', X(w_.u + 52), b - 58);
    for (const p of G.pop) if (!p.got && vis(p.u - 10, 20)) { const y = b + p.y + Math.sin(G.t * 2.6 + p.s * .7) * 2, n = 'p' + (Math.floor(G.t * 8 + p.s) & 7), s = S[n]; lit(c, X(p.u), y, 16, '#ff39be', .3); spr(c, n, X(p.u) - s[2] / 2, y - 14); const k = (G.t * .9 + p.s * .37) % 2.2; if (k < .28) star(c, X(p.u) + 4, y - 10, k / .28); }
    for (const f of G.frost) if (!f.got && vis(f.u - 30, 60)) { const x = X(f.u), y = b + f.y + Math.round(Math.sin(G.t * 2) * 4); lit(c, x, y, 50, '#5cc8ff', .55); spr(c, 'frost', x - 11, y - 22); c.fillStyle = '#ffd65c'; for (let i = 0; i < 28; i++) { const a = i * .2244 + G.t; if (i % 7 === 0) { c.fillRect(Math.round(x + Math.cos(a) * 30) - 3, Math.round(y + Math.sin(a) * 30) - 1, 7, 3); c.fillRect(Math.round(x + Math.cos(a) * 30) - 1, Math.round(y + Math.sin(a) * 30) - 3, 3, 7); } else if (i % 2) c.fillRect(Math.round(x + Math.cos(a) * 30), Math.round(y + Math.sin(a) * 30), 1, 1); } }
    // letters in flight
    for (const t of G.tiles) if (t.st === 1) { const g = L.W[t.w], k = t.t, x0 = X(t.u + 38), y0 = b + t.y - 9; let x1, y1; if (g.kind === 'arch') { x1 = X(L.goal + 161) + 121 - t.i * 27 - 10; y1 = b - 171; } else if (g.kind === 'bridge') { x1 = X(g.u + (t.i + 1) * B) + 1; y1 = b - 5; } else { x1 = (g.sx || 0) + ((g.sn || 1) - 1 - t.i) * 34; y1 = g.sy || 0; } const e = k * k * (3 - 2 * k), x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(k * 3.14) * 46; for (let i = 1; i < 12; i++) { const z = Math.max(0, k - i * .035), ez = z * z * (3 - 2 * z); c.fillStyle = PARTY[i % 4]; c.fillRect(Math.round(lerp(x0, x1, ez) + 20 + Math.sin(i * 7) * 9), Math.round(lerp(y0, y1, ez) - Math.sin(z * 3.14) * 46 + 22 + Math.cos(i * 5) * 9), i < 5 ? 3 : 2, i < 5 ? 3 : 2); } lit(c, x + 20, y + 24, 44, '#ff5fc4', .5); spr(c, 'L' + li(t.ch), x, y); }
    // floating letters
    for (const t of G.tiles) { if (t.st || !vis(t.u, 48)) continue; const live = t.w === G.wi, x = X(t.u + 38) + (t.bad > 0 ? Math.round(Math.sin(t.bad * 60) * 2) : 0) + (t.nudge > 0 ? Math.round(Math.sin(t.nudge * 40) * 2) : 0), y = b + t.y - 9 + Math.round(Math.sin(G.t * 2 + t.s * 1.3) * 3), right = live && helping() && t.ch === nx; if (live) lit(c, x + 20, y + 26, 38, right ? '#ff5fc4' : '#35c6ff', right ? .5 : .26); if (!live) c.globalAlpha = t.w < G.wi ? .35 : .8; spr(c, (t.bad > 0 ? 'X' : 'L') + li(t.ch), x, y); c.globalAlpha = 1; if (t.bad > 0) { const s = S.cross; c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], x + 30, y + 24, 22, 22); } if (right) arrow(c, x + 20, y - 4); }
    for (const p of G.birds) if (p.y < 400 && vis(p.u, 70)) { const x = X(p.u + 58), y = b + p.y - 50 + (p.st === 2 ? Math.round(Math.abs(Math.sin(p.t * 14)) * -3) : 0); shadow(c, p.u + 10, p.y, b, 16); spr(c, 'penguin', x, y, false); if (p.st === 1) { c.fillStyle = '#1a0a4a'; c.fillRect(x + 28, y - 17, 7, 17); c.fillStyle = '#ff4a5e'; c.fillRect(x + 30, y - 15, 3, 8); c.fillRect(x + 30, y - 5, 3, 3); } }
    if (G.shield > 0) { c.fillStyle = 'rgba(160,236,255,.8)'; for (let i = 0; i < 14; i++) { const l = 30 + (i * 37) % 60, x = ((i * 173 + G.t * 700) % (W_ + 160)) - 100, y = b - 190 + (i * 53) % 230; c.fillRect(x | 0, y | 0, l, 1); } }
    // Minime, always the studio's own picture
    const p = G.p, m = G.m; if (p.st === 'air') { spr(c, 'balloon', X(p.u + 13 + (p.off || 0)) - 25, b + p.y - 156); } const pn = { run: 'mm_run' + (Math.floor(p.fr) % 6), hang: 'mm_fall' }[p.an] || 'mm_' + p.an; if (p.st === 'run') shadow(c, p.u, p.y, b, 13); spr(c, G.state === 'win' && G.p.g ? 'mm_cheer' : pn, X(p.u + 13 + (p.off || 0)) - 35, b + p.y - 96 - (G.state === 'win' ? Math.round(Math.abs(Math.sin(G.winT * 5.7)) * 10) : 0), p.dir < 0); if (G.shield > 0 && p.st === 'run') bubble(c, X(p.u + 13 + (p.off || 0)), b + p.y - 39, 33, 47);
    if (!(m.inv > 0 && m.hurt <= 0 && G.state === 'play' && Math.floor(G.t * 16) % 2)) { shadow(c, m.u, m.y, b, 18); const n = 'm_' + (m.an === 'run' ? 'run' + Math.floor(m.fr) % 6 : m.an === 'idle' ? 'idle' + (Math.floor(m.fr) % 4 === 3 ? 1 : 0) : m.an), tilt = G.state === 'out' || m.hurt > 0; if (tilt) { c.save(); c.translate(X(m.u + 13), b + m.y - 30); c.rotate(.35 * (m.dir)); spr(c, n, -58, -54, m.dir < 0); c.restore(); } else spr(c, n, X(m.u + 13) - (m.dir > 0 ? 62 : 42), b + m.y - 83 + (m.land > 0 ? 1 : 0), m.dir < 0); }
    if (G.shield > 0) bubble(c, X(m.u + 13) - 4 * m.dir, b + m.y - 32, 42, 42);
    if (G.gust > 0 && q) { c.fillStyle = 'rgba(230,248,255,.8)'; for (let i = 0; i < 12; i++) { const x = X(q.u + G.bridge[G.wi] * B) - 30 + ((i * 41 + G.t * 420) % 90); c.fillRect(x | 0, b - 90 + i * 8, 18, 1); } }
    // the picture card and its letters over the island
    { const g = L.W[1], ws = G.M.words[1], n = ws.word.length, a = (L.isle[0] + L.isle[1]) / 2, full = 66 + n * 34, x0 = Math.round(clamp(X(a) - full / 2, 6, W_ - full - 6)), y0 = Math.max(G.H > G.W ? 40 : 38, b - 200 - (G.H > G.W ? 6 : 0)); if ((vis(a - 90, 180) || G.wi === 1 && G.m.u > g.near - 40) && (G.wi === 1 || G.last && G.last.t > 3.05 || !G.last && G.gate > 0 && G.gate < 2.6)) { panel(c, x0 + n * 34 + 4, y0, 62, 48, '#1b1148', '#ff5fc4'); { const p = S[ws.pic]; spr(c, ws.pic, x0 + n * 34 + 35 - p[6] / 2, y0 + 24 - p[7] / 2); } if (G.M.ui === 'en') { text(c, ws.tr + ', ' + ws.en, x0 + n * 17 - 1, y0 - 6, 's', '#ffffff', 'c'); } else text(c, ws.he, x0 + n * 17 - 1, y0 - 9, 'm', '#ffffff', 'c'); for (let i = 0; i < n; i++) { const x = x0 + (n - 1 - i) * 34, inn = G.wi > 1 || i < G.need && !G.tiles.some(t => t.st === 1 && t.w === 1 && t.i === i); if (inn) { const s = S['L' + li(ws.word[i])]; c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], x, y0 + 11, 37, 37); } else { const s = S.slot; c.drawImage(A.atlasImg, s[0], s[1], s[2], s[3], x + 1, y0 + 17, 30, 30); if (G.wi > 1 || ghost(i)) { c.globalAlpha = i === G.need ? .85 + .15 * Math.sin(G.t * 5) : .62; text(c, ws.word[i], x + 16, y0 + 14, 'l', '#8fdcff', 'c', null); c.globalAlpha = 1; } } } g.sx = x0; g.sy = y0; g.sn = n; } }
    for (const r of G.parts) { const x = X(r.u), y = Math.round(b + r.y); if (r.c === 'pop') spr(c, 'p1', x - 6, y - 12); else { c.globalAlpha = r.t > r.l * .7 ? .6 : 1; c.fillStyle = r.c; c.fillRect(x, y, r.s, r.s); c.globalAlpha = 1; } }
  }
  const fl = []; for (let i = 0; i < 80; i++) fl.push([R(), R(), .3 + R() * .9, R() * 6]);
  function snow(c, W_, H_) { c.fillStyle = '#fff'; fl.forEach((f, i) => { const z = i > 60 ? 1.2 : .3 + f[2] * .5, x = ((f[0] * W_ * 1.3 + Math.sin(G.t * .7 + f[3]) * 14 + G.cam * z + G.t * 9 * z) % (W_ + 20) + W_ + 20) % (W_ + 20) - 10, y = (f[1] * H_ + G.t * 26 * z) % (H_ + 10) - 5; c.globalAlpha = i > 60 ? .9 : .5 + f[2] * .3; const s = i > 60 ? 2 : 1; c.fillRect(x | 0, y | 0, s, s); }); c.globalAlpha = 1; }

  /* ---------- the words on screen ---------- */
  function hud(c, W_, H_) {
    const he = G.M.ui === 'he', nar = G.H > G.W; if (G.state === 'win' && G.winT > 1.6) return result(c, W_, H_);
    for (let i = 0; i < G.maxH; i++) { if (i < G.hearts) spr(c, 'heart', 8 + i * 19, 8); else { c.globalAlpha = .5; c.drawImage(tinted('heart', '#4a3cb0'), 8 + i * 19 + S.heart[4], 8 + S.heart[5]); c.globalAlpha = 1; } }
    const px = 12 + G.maxH * 19, bump = G.popFx > 0 ? 2 : 0; spr(c, 'p0', px, 5 - bump); text(c, G.pops, px + 16, 5 - bump, 'm', '#ffffff');
    if (G.shield > 0) { const w = 74, x = 9, y = 32; c.fillStyle = '#ffffff'; c.fillRect(x, y, w, 9); c.fillStyle = '#0a0a3c'; c.fillRect(x + 1, y + 1, w - 2, 7); c.fillStyle = '#5cd6ff'; c.fillRect(x + 2, y + 2, Math.round((w - 4) * G.shield / 5.2), 5); }
    const w = word(), onCard = G.wi === 1 && G.m.u > L.W[1].near - 40; if (G.last) reveal(c, W_, H_, he); else if (w && G.state !== 'win' && !onCard) {
      const need = G.need, n = w.word.length, cws = [...w.word].map((ch, i) => Math.max(width(ch, 'l'), G.mode === 'new' && w.snd && i >= need && !ghost(i) ? width(SND[w.snd[i]] || w.snd[i].toUpperCase(), 's') + 3 : 0)), lw = cws.reduce((a, q) => a + q + 4, 0), a = he ? w.he : w.en, a2 = he ? '' : w.tr, cl = he && width(a, 'm') > 120 ? [a.slice(0, a.indexOf(' ', a.length / 2 - 3)), a.slice(a.indexOf(' ', a.length / 2 - 3) + 1)] : null, tx = Math.max(cl ? Math.max(...cl.map(q => width(q, 'm'))) : width(a, 'm'), a2 ? width(a2, 's') : 0), pw = tx + lw + 34, x = nar ? W_ / 2 - pw / 2 : W_ - pw - 8 - 96 * (G.W > 420 ? 1 : 0), y = nar ? (G.shield > 0 ? 46 : 34) : 6;
      panel(c, x, y, pw, 40, '#1b1148', '#ff5fc4'); if (cl) cl.forEach((q, i) => text(c, q, x + 11 + tx, y + i * 17, 'm', '#ffffff', 'r')); else if (he) text(c, a, x + 11, y + 9, 'm', '#ffffff'); else { text(c, a, x + 11, y + 3, 'm', '#ffffff'); text(c, a2, x + 11, y + 21, 's', '#aae6ff'); }
      let q = x + pw - 11; [...w.word].forEach((ch, i) => { const cw = cws[i]; q -= cw; if (i < need) text(c, ch, q, y + 2, 'l', '#ffffff'); else if (ghost(i)) { c.globalAlpha = i === need ? .88 + .12 * Math.sin(G.t * 5) : 1; text(c, ch, q, y + 2, 'l', i === need ? '#ff9be0' : '#9d92f0', 'l', null); c.globalAlpha = 1; } c.fillStyle = i < need ? '#5cd6ff' : i === need ? '#ff5fc4' : '#4a3cb0'; c.fillRect(Math.round(q), y + 33, cw, 2); if (i >= need && !ghost(i) && w.snd && G.mode === 'new') text(c, SND[w.snd[i]] || w.snd[i].toUpperCase(), q + cw / 2, y + 13, 's', i === need ? '#8fe3ff' : '#6f8fe0', 'c', null); q -= 4; }); G.cardB = y + 40; G.cardX = x + pw / 2;
    }
    // one strip for every message, on the side he has already passed, clear of the bridge
    const tall = H_ > W_, q0 = W(), near = q0 && G.m.u > q0.near && w, sx = (cw) => tall ? W_ / 2 - cw / 2 : W_ - cw - 8, sy = h => tall ? Math.min(base() + 74, H_ - h - 5) : H_ - h - 6;
    if (G.state === 'win' || G.last) return;
    if (G.card && !he) { const t = G.card.a + ' says ' + G.card.b, cw = width(t, 'm') + 20, k = clamp((1.8 - G.card.t) * 9, 0, 1), x = sx(cw), y = sy(23) + (1 - k) * 8; panel(c, x, y, cw, 23, '#b3176c', '#ffc6ee'); text(c, t, x + cw / 2, y + 1, 'm', '#ffffff', 'c'); }
    else if (G.note) { const s = G.note.txt, nf = isHe(s) && !/[a-z]/.test(s) ? 'm' : 's', nl = nf === 'm' ? 19 : 13, long = width(s, nf) + 24 > Math.min(W_ - 8, 250), cut = long ? s.lastIndexOf(' ', s.length / 2 + 6) : 0, tail = G.L.finM && s.startsWith(G.L.finM) && s.length > G.L.finM.length, body = tail ? G.L.finM : s, ln = cut ? [body.slice(0, body.lastIndexOf(' ', body.length / 2 + 4)), body.slice(body.lastIndexOf(' ', body.length / 2 + 4) + 1)] : [body], tw = tail ? 26 : 0, nw = Math.max(...ln.map(q => width(q, nf))) + 22 + tw, h = ln.length * nl + 8, x = sx(nw), y = sy(h); panel(c, x, y, nw, h, '#1b1148', '#5cd6ff'); ln.forEach((q, i) => text(c, q, x + (nw - tw) / 2, y + (nf === 'm' ? 1 : 3) + i * nl, nf, G.note.col, 'c', null)); if (tail) text(c, s.slice(-1), x + nw - 24, y + 1, 'l', '#ff8fd8', 'l', null); }
    else if (near && G.mode === 'new' && w.word[G.need]) { const ch = w.word[G.need], easy = G.wi < 2 || !met(G.need), t = easy ? 'Find ' + LET[ch][0] + ', it says ' + w.snd[G.need] : 'Which letter says ' + w.snd[G.need] + '?', cw = width(t, 's') + 22, x = sx(cw), y = sy(21); panel(c, x, y, cw, 21, '#1b1148', easy ? '#5cd6ff' : '#ffd65c'); text(c, t, x + cw / 2, y + 3, 's', easy ? '#ffffff' : '#ffe9a8', 'c', null); }
    if (G.state === 'pause') { c.fillStyle = 'rgba(20,8,60,.68)'; c.fillRect(0, 0, W_, H_); text(c, G.L.pause, W_ / 2, H_ / 2 - 34, 'l', '#ffffff', 'c'); text(c, G.L.cont, W_ / 2, H_ / 2 + 6, G.M.ui === 'he' ? 'm' : 's', '#cdefff', 'c'); }
  }
  function reveal(c, W_, H_, he) { // the finished word, large, with its vowel marks, its picture and what it means
    const w = G.last.w, n = S['n_' + w.id], p = S['i_' + w.id] || (w.pic && S[w.pic]), k = clamp((3.4 - G.last.t) * 5, 0, 1), o_ = clamp(G.last.t * 4, 0, 1), s1 = w.syl || '', s2 = he ? '' : w.en, tw = Math.max(n[6], width(s1, 'm') + (s2 ? width(s2, 's') + 12 : 0)), iw = p ? p[6] : 0, pw = tw + (p ? iw + 14 : 0) + 30, ph = he ? 62 : 82, x = Math.round(W_ / 2 - pw / 2), y = Math.round((H_ > W_ ? 40 : 34) - (1 - k) * 14); c.globalAlpha = Math.min(k, o_);
    panel(c, x, y, pw, ph, '#2a1470', '#ff5fc4'); if (p) spr(c, 'i_' + w.id in S ? 'i_' + w.id : w.pic, x + 14, y + ph / 2 - p[7] / 2); const cx = x + (p ? iw + 28 : 14) + tw / 2; spr(c, 'n_' + w.id, cx - n[6] / 2, y + 30 - n[7] / 2 + (he ? 2 : 0)); if (!he) { const a = width(s1, 'm'), b = width(s2, 's'), xx = cx - (a + 10 + b) / 2; text(c, s1, xx, y + ph - 26, 'm', '#aae6ff'); text(c, s2, xx + a + 10, y + ph - 23, 's', '#ffffff'); } c.globalAlpha = 1; }
  function button(c, id, x, y, w, h, label, on) { x |= 0; y |= 0; panel(c, x, y, w, h, on ? '#d42385' : '#3a35b8', on ? '#ffd0f0' : '#a9b4ff'); text(c, label, x + w / 2, y + h / 2 - 11, 'm', '#ffffff', 'c'); (G.hits = G.hits || {})[id] = [x, y, w, h]; }
  function result(c, W_, H_) {
    const k = clamp((G.winT - 1.6) * 3, 0, 1), he = G.M.ui === 'he', nx = NEXT[G.mode], wd = W_ >= 420, w = Math.min(W_ - 16, 250), h = (he ? 166 : 206) + (nx ? 29 : 0), cx = wd ? 16 + w / 2 : W_ / 2, x = cx - w / 2, y = lerp(-h, Math.max(6, (H_ - h) * (H_ > W_ ? .1 : .4)), k * (2 - k)), L_ = G.L, ss = String(Math.floor(G.time % 60)).padStart(2, '0');
    panel(c, x, y, w, h, '#1f1356', '#ff5fc4'); text(c, L_.done, cx, y + 6, 'm', '#ffffff', 'c'); [[L_.pops, G.pops + '/' + G.total], [L_.time, Math.floor(G.time / 60) + ':' + ss], [L_.slips, String(G.slips)]].forEach((r, i) => { const yy = y + 30 + i * 16; text(c, r[0], he ? x + w - 18 : x + 18, he ? yy - 3 : yy, he ? 'm' : 's', '#cdefff', he ? 'r' : 'l', null); text(c, r[1], he ? x + 18 : x + w - 18, yy - 3, 'm', '#ffffff', he ? 'l' : 'r', null); });
    if (he) { let q = x + w - 16, yy = y + 84; for (const s of G.M.words) { const ww = width(s.word, 'm'); if (q - ww < x + 14) { q = x + w - 16; yy += 22; } text(c, s.word, q, yy, 'm', '#ffb4ec', 'r', null); q -= ww + 12; } }
    else G.M.words.forEach((q, i) => { const xx = x + (i % 2 ? w / 2 - 4 : 16), yy = y + 82 + (i >> 1) * 29, ww = width(q.word, 'm'); text(c, q.word, xx, yy + 2, 'm', '#ffb4ec', 'l', null); text(c, q.tr, xx + ww + 7, yy, 's', '#ffffff', 'l', null); text(c, q.en, xx + ww + 7, yy + 12, 's', '#9fe4ff', 'l', null); });
    G.hits = {}; const yb = y + h - 33 - (nx ? 29 : 0); if (!nx) button(c, 'again', cx - 62, yb, 124, 25, L_.again, true); else { button(c, nx, cx - 95, yb, 190, 25, nx === 'some' ? 'Next: I read a little' : 'Next: fluent Hebrew', true); button(c, 'again', cx - 95, yb + 29, 190, 25, L_.again, false); }
  }
  function titleScreen(c, W_, H_) {
    G.hits = {}; const n = W_ < 400, mid = n ? W_ / 2 : Math.max(136, Math.round(W_ * .29)), ly = n ? 20 : 2, b = Math.round(Math.sin(G.t * 1.3) * 2);
    if (!n) { const s = c.createLinearGradient(0, 0, mid + 140, 0); s.addColorStop(0, 'rgba(16,8,58,.88)'); s.addColorStop(.66, 'rgba(18,8,62,.70)'); s.addColorStop(1, 'rgba(18,8,62,0)'); c.fillStyle = s; c.fillRect(0, 0, mid + 140, H_); }
    lit(c, mid, ly + 62, 110, '#8a3bff', .45); spr(c, 'logo', mid - S.logo[6] / 2, ly + b); text(c, 'Learn Hebrew. Build the bridge.', mid, ly + 116, 's', '#ffffff', 'c');
    ['new', 'some', 'fluent'].forEach((k, i) => button(c, k, mid - 75, ly + 138 + i * 30, 150, 26, MODES[k].name, G.sel === i)); if (!n) text(c, G.touch ? 'Pick your level' : 'Arrows and Enter, or tap', mid, Math.min(H_ - 18, ly + 230), 's', '#cdefff', 'c');
  }
  function draw(c, op = {}) {
    const W_ = G.W, H_ = G.H; c.imageSmoothingEnabled = false; if (op.over) { titleScreen(c, W_, H_); return; }
    if (!G.m) { start('new'); G.state = 'title'; } c.save(); if (G.shake > 0) c.translate(Math.round(Math.sin(G.t * 91) * G.shake * .5), Math.round(Math.cos(G.t * 77) * G.shake * .4)); sky(c, W_, H_); world(c, W_, H_); c.restore(); snow(c, W_, H_);
    if (G.state === 'title') { if (!op.bare) titleScreen(c, W_, H_); return; } if (!op.bare && !G.bare) hud(c, W_, H_); if (op.bare && G.note) G.note = null;
  }
  let acc = 0;
  return { G, start, draw, MODES, LET, step(dt, inp) { acc += Math.min(dt, .1); const h = 1 / 120; while (acc >= h) { step(h, inp); acc -= h; } }, raw: step, resize(w, h) { G.W = w; G.H = h; }, level: () => L,
    hit(x, y) { for (const k in G.hits || {}) { const r = G.hits[k]; if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return k; } return null; }, pause(on) { if (on && G.state === 'play') G.state = 'pause'; else if (!on && G.state === 'pause') G.state = 'play'; }, title() { G.state = 'title'; }, up: () => NEXT[G.mode] || 'again', snap: () => structuredClone(G), restore(q) { for (const k in G) delete G[k]; Object.assign(G, structuredClone(q)); L = LV[G.mode]; }, consts: { B, MW, MH } };
}
return { create, MODES };
});
