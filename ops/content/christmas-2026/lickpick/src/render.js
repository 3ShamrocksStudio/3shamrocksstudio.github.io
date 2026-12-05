// node render.js <outdir> [fps=30] [from=0] [to=end] [only=comma list of times]
const {chromium} = require('playwright'); const path = require('path'), fs = require('fs');
const out = process.argv[2], FPS = +(process.argv[3] || 30), only = process.argv[4];
fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1080, height: 1920}});
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'reel.html')); await p.waitForSelector('body[data-ready]'); await p.evaluate(() => document.fonts.ready);
  const times = only ? only.split(',').map(Number) : Array.from({length: Math.round(17.5 * FPS)}, (_, i) => i / FPS);
  for (let i = 0; i < times.length; i++) {
    await p.evaluate(([t, f]) => render(t, f), [times[i], i]);
    if (only) console.log(times[i], await p.evaluate(() => [...document.querySelectorAll('.sticker,.cap,.btn,.stamp')].filter(e => e.offsetParent && getComputedStyle(e).display!=='none').map(e => { const r = e.getBoundingClientRect(); return (r.left < 24 || r.right > 1056 ? 'OVER ' : '') + (e.id||e.className.baseVal||e.className) + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + ' y' + Math.round(r.top) + '-' + Math.round(r.bottom); }).join(' | ')));
    await p.screenshot({path: path.join(out, only ? `t${String(Math.round(times[i]*100)).padStart(4,'0')}.png` : String(i).padStart(4, '0') + '.png'), type: 'png'});
  }
  await b.close();
})();
