// NOTE v2: headless Chromium showed only the poster for the 900x1388 webm, so shots/desktop-* are grabbed from the hero mp4 (hero.sh) instead.
// Screenshot the Hanukkah preview hero at 3 moments, desktop (Chromium, alpha webm) and iPhone 13 size (Chromium, phone webm).
// (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const PAGE = BASE + '/ops/content/hanukkah-2026/3shamrocks-site-preview-v2/index.html';
const LIVE = BASE + '/index.html';
const OUT = process.argv[2] || '../shots';
const MOMENTS = [['1-crown-bite', 3.0], ['2-dreidel-ride', 11.0], ['3-emperor-bonk', 17.6], ['4-cap-back', 25.2]];

async function grab(page, name) {
  // which player path did the page take?
  const info = await page.evaluate(() => {
    const box = document.querySelector('#minime');
    const el = box.querySelector('video.minime-vid,canvas.minime-vid,img.minime-vid');
    const v = document.querySelector('#minime-vid');
    const r = el ? el.getBoundingClientRect() : null;
    const ri = box.querySelector('.minime-img').getBoundingClientRect();
    return { playing: box.classList.contains('vid'), el: el && el.tagName, src: v && (v.currentSrc || v.src),
      vid: r && [r.x, r.y, r.width, r.height].map(Math.round), still: [ri.x, ri.y, ri.width, ri.height].map(Math.round) };
  });
  console.log(name, JSON.stringify(info));
  for (const [m, t] of MOMENTS) {
    await page.evaluate(async (t) => {
      const v = document.querySelector('#minime-vid') || document.querySelector('video');
      if (!v) return;
      v.pause(); v.currentTime = t;
      await new Promise(r => v.addEventListener('seeked', r, { once: true }));
      // the iPhone canvas path only draws while playing: play one frame, then hold
      await v.play().catch(() => {}); await new Promise(r => setTimeout(r, 60)); v.pause();
      await new Promise(r => setTimeout(r, 250));
    }, t);
    await page.screenshot({ path: `${OUT}/${name}-${m}.png` });
  }
}

(async () => {
  const b1 = await chromium.launch();
  const d = await b1.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await d.goto(PAGE, { waitUntil: 'load' }); await d.waitForTimeout(2500);
  await grab(d, 'desktop-1440');
  // live page, for position and scale comparison
  const l = await b1.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await l.goto(LIVE, { waitUntil: 'load' }); await l.waitForTimeout(2500);
  const li = await l.evaluate(() => { const r = document.querySelector('#minime .minime-img').getBoundingClientRect(); const v = document.querySelector('#minime .minime-vid'); const q = v && v.getBoundingClientRect(); return { still: [r.x, r.y, r.width, r.height].map(Math.round), vid: q && [q.x, q.y, q.width, q.height].map(Math.round) }; });
  console.log('live-1440', JSON.stringify(li));
  await l.screenshot({ path: `${OUT}/live-desktop-1440.png` });
  await b1.close();

  // WebKit is not installed here, so the phone runs in Chromium at iPhone 13 size. Chromium has no H.264, so it gets
  // the phone alpha webm (data-m): same loop, same framing as the iPhone mp4.
  const b2 = await chromium.launch();
  const ip = devices['iPhone 13'];
  const ctx = await b2.newContext({ ...ip, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' });
  const p = await ctx.newPage();
  await p.goto(PAGE, { waitUntil: 'load' }); await p.waitForTimeout(3000);
  await grab(p, 'iphone');
  const lp = await ctx.newPage();
  await lp.goto(LIVE, { waitUntil: 'load' }); await lp.waitForTimeout(3000);
  await lp.screenshot({ path: `${OUT}/live-iphone.png` });
  await b2.close();
})();
