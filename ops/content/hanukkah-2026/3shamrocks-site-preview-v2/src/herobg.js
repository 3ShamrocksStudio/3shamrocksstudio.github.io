// Capture the preview hero without Mini-me (background plate) and report where the loop is drawn, for the phone mp4.
// (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto((process.env.BASE || 'http://127.0.0.1:8765') + '/ops/content/hanukkah-2026/3shamrocks-site-preview-v2/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    const box = document.querySelector('#minime'); const v = box.querySelector('.minime-vid');
    const q = v.getBoundingClientRect();
    box.querySelectorAll('.minime-vid,.minime-img,.minime-eyes').forEach(e => e.style.visibility = 'hidden');
    return [q.x, q.y, q.width, q.height];
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'herobg.png' });
  console.log(JSON.stringify(r));
  await b.close();
})();
