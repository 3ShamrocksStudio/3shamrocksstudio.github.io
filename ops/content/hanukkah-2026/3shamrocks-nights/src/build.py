# 3Shamrocks Studio · Hanukkah 2026 · "the window, night by night" (IG @3shamrocks.studio, nights 2–8)
# One fixed camera on the same brass hanukkiah from the carousel (src/scene.js, procedural canvas, no stock, no AI imagery);
# each night one more green flame. Feed post 1080x1350 + Story 1080x1920 per night.
# Tokens: ops/brain/brandos/3SDS-LIVE.md (green #8be36a, Adobe kit clg6guu: omnes-hebrew / forma-djr-hebrew-text)
# Facts: https://3shamrocks.com/sprint/ (same fact map as ../3shamrocks-studio/COPY.md). Dates: hebcal.com/holidays/hanukkah-2026
# © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
import html, json, pathlib, threading, functools, http.server, socketserver, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent
NB = ' '

NIGHTS = {
    2: dict(date='2026-12-05', h=["שני נרות בחלון,", "ו-2027 כבר מעבר לפינה."],
            p="חנוכה הוא זמן טוב לחשוב מה תרצו להדליק בשנה הבאה. אם בא לכם לחשוב על זה ביחד, אני" + NB + "כאן."),
    3: dict(date='2026-12-06', h=["בנר השלישי אני שואל", "איפה המותג שלכם נשבר."],
            p="ככה מתחיל אצלי אודיט מותג. קודם מוצאים את הסדק, ואז מחליטים מה מתקנים" + NB + "ראשון."),
    4: dict(date='2026-12-07', h=["ארבעה נרות, וכולם", "באותו גוון של ירוק."],
            p="ככה עובדת מערכת טוקנים טובה. אותו צבע באתר, באפליקציה ובמצגת, בלי" + NB + "ניחושים."),
    5: dict(date='2026-12-08', h=["בנר החמישי ה-AI כבר", "יודע איך המותג מדבר."],
            p="אני כותב לו ספר חוקים, כדי שכל מה שהוא מייצר יישאר" + NB + "במותג."),
    6: dict(date='2026-12-09', h=["בנר השישי כל נכסי ההשקה", "כבר מדברים באותה שפה."],
            p="בספרינט אני מכין 20 נכסים לרשתות, למצגת ולמודעות, וכולם יוצאים מאותה" + NB + "מערכת."),
    7: dict(date='2026-12-10', h=["שבעה נרות דולקים, וספרינט", "מותג לוקח שבעה ימי עבודה."],
            p="היקף קבוע ותאריכים בכתב, כדי שתדעו מראש מה מקבלים" + NB + "ומתי."),
    8: dict(date='2026-12-11', h=["כל שמונת הנרות דולקים,", "והגיע הזמן להשיק."],
            p="משיקים משהו אחרי החג? שלחו לי הודעה, ואחזור אליכם תוך יום" + NB + "עבודה.", cta="3shamrocks.com/sprint"),
}
# same camera every night: the grid reads as one window filling with light
CAM_FEED = dict(tx=0, ty=15.5, dist=64, yaw=.24, pitch=.17, f=1450, cx=540, cy=380, dof=4)
CAM_STORY = dict(tx=0, ty=15.5, dist=64, yaw=.24, pitch=.17, f=1550, cx=540, cy=720, dof=4)

PRESS = ('<svg class="press" width="114" height="18" viewBox="0 0 114 18" aria-hidden="true">'
         '<rect x="0" y="6" width="22" height="6" fill="#f6f4ff"/><rect x="23" y="6" width="22" height="6" fill="#9b59f7"/>'
         '<rect x="46" y="6" width="22" height="6" fill="#2fb7c9"/><rect x="69" y="6" width="22" height="6" fill="#8be36a"/>'
         '<circle cx="104" cy="9" r="6" fill="none" stroke="#f6f4ff" stroke-width="1.6"/>'
         '<path d="M104 1v16M96 9h16" stroke="#f6f4ff" stroke-width="1.6"/></svg>')

def frame(n, s, fmt):
    w, hgt = (1080, 1350) if fmt == 'feed' else (1080, 1920)
    cam = CAM_FEED if fmt == 'feed' else CAM_STORY
    cfg = dict(night=n, cam=cam, reflect=.45, bloom=1.25, sillNear=-16)
    h = ''.join(f'<span>{html.escape(t)}</span>' for t in s['h'])
    cta = f'<div class="cta">{html.escape(s["cta"])}</div>' if s.get('cta') else ''
    return f'''
<section class="slide {fmt}" id="{fmt}{n}" style="width:{w}px;height:{hgt}px">
  <canvas width="{w}" height="{hgt}" data-cfg='{html.escape(json.dumps(cfg))}'></canvas>
  <div class="scrim"></div>
  <div class="copy"><h1>{h}</h1><p>{html.escape(s['p'])}</p>{cta}</div>
  <footer><div class="mark"><img src="3shamrocks.png" alt="3Shamrocks Studio"><small>© 2026 3Shamrocks Studio (Dave Markovich)</small></div>
  <div class="slug">{PRESS}<span>חג אורים שמח</span></div></footer>
</section>'''

CSS = '''
:root{--ink:#f6f4ff;--ink-2:rgba(236,232,255,.78);--ink-3:rgba(236,232,255,.56);--green:#8be36a;
--font-d:"omnes-hebrew",system-ui,sans-serif;--font-b:"forma-djr-hebrew-text",system-ui,sans-serif}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#000}
body{font-family:var(--font-b);color:var(--ink)}
.slide{position:relative;overflow:hidden;background:#0c0907;direction:rtl;margin-bottom:20px}
canvas{position:absolute;inset:0;width:100%;height:100%}
.scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(7,5,3,.94) 0,rgba(7,5,3,.84) 22%,rgba(7,5,3,.45) 40%,rgba(7,5,3,0) 55%)}
.story .scrim{background:linear-gradient(to top,rgba(7,5,3,.95) 0,rgba(7,5,3,.86) 26%,rgba(7,5,3,.45) 40%,rgba(7,5,3,0) 52%),linear-gradient(to bottom,rgba(7,5,3,.5) 0,rgba(7,5,3,0) 14%)}
.copy{position:absolute;left:76px;right:76px;bottom:218px}
.story .copy{bottom:560px}
h1{font:700 74px/1.06 var(--font-d);color:var(--ink);text-shadow:0 2px 30px rgba(0,0,0,.55)}
h1 span{display:block;white-space:nowrap}
p{margin-top:30px;font:400 34px/1.5 var(--font-b);color:var(--ink-2);max-width:900px;text-wrap:pretty;text-shadow:0 1px 18px rgba(0,0,0,.6)}
.cta{margin-top:36px;display:inline-block;background:var(--green);color:#000;font:700 36px/1 var(--font-b);padding:22px 32px;border-radius:3px;direction:ltr}
footer{position:absolute;left:76px;right:76px;bottom:118px;display:flex;justify-content:space-between;align-items:flex-end;direction:ltr}
.story footer{bottom:400px}
.mark{display:flex;flex-direction:column;gap:12px;align-items:flex-start}
.mark img{height:34px;width:auto;display:block}
.mark small{font:400 17px/1 var(--font-b);letter-spacing:.02em;color:var(--ink-3)}
.slug{display:flex;align-items:center;gap:14px;direction:ltr;padding-bottom:2px}
.slug span{font:500 24px/1 var(--font-b);color:var(--ink-2);direction:rtl}
'''

def serve(root):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    handler.log_message = lambda *a: None
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def grain(img, seed):
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    n = np.random.default_rng(seed).normal(0, 4.2, a.shape[:2])[..., None]
    lum = a.mean(axis=2, keepdims=True) / 255.0
    a = a + n * (0.55 + 0.45 * (1 - lum))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def main(only=None):
    nights = [n for n in NIGHTS if not only or n in only]
    body = ''.join(frame(n, NIGHTS[n], f) for n in nights for f in ('feed', 'story'))
    doc = ('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">'
           '<meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">'
           '<link rel="stylesheet" href="https://use.typekit.net/clg6guu.css">'
           f'<style>{CSS}</style></head><body>{body}'
           '<script src="scene.js"></script><script>window.fitH=()=>document.querySelectorAll("h1").forEach(h=>{let fs=parseFloat(getComputedStyle(h).fontSize);const over=()=>[...h.children].some(s=>s.scrollWidth>h.clientWidth+1);while(over()&&fs>44){fs-=2;h.style.fontSize=fs+"px";}});'
           'window.renderOne=id=>{const c=document.querySelector("#"+id+" canvas");HK.render(c,JSON.parse(c.dataset.cfg));return 1;};'
           'document.fonts.ready.then(()=>{fitH();window.__done=1;});</script></body></html>')
    (HERE / 'nights.html').write_text(doc, encoding='utf-8')
    for d in ('feed', 'story'):
        (OUT / d).mkdir(exist_ok=True)
    httpd = serve(HERE)
    port = httpd.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=2)
        pg.on('pageerror', lambda e: print('pageerror:', e))
        pg.goto(f'http://localhost:{port}/nights.html')
        pg.wait_for_function('window.__done', timeout=120000)
        pg.wait_for_timeout(800)
        fams = pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)")
        assert any('omnes-hebrew' in f for f in fams) and any('forma-djr' in f for f in fams), 'brand fonts missing'
        for n in nights:
            for fmt, size in (('feed', (1080, 1350)), ('story', (1080, 1920))):
                pg.evaluate(f'renderOne("{fmt}{n}")')
                path = OUT / fmt / f'night-{n}.png'
                pg.locator(f'#{fmt}{n}').screenshot(path=str(path))
                im = Image.open(path).resize(size, Image.LANCZOS)
                grain(im, 1205 + n).save(path, optimize=True)
                print('rendered', path.relative_to(OUT), flush=True)
        b.close()
    httpd.shutdown()

if __name__ == '__main__':
    main([int(a) for a in sys.argv[1:]] or None)
