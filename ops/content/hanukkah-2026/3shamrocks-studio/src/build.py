# Builds the 3Shamrocks Studio Hanukkah 2026 carousel (Hebrew, 9 slides, 1080x1350) — v3 "candles in the window".
# Tokens: ops/brain/brandos/3SDS-LIVE.md (green #8be36a / act-3 #c6f0b3 / teal / grape, press bar, Adobe kit clg6guu:
#   omnes-hebrew display, forma-djr-hebrew-text body) · IG bible: ops/content/ig-identity/3shamrocks.studio/BIBLE.md
# Holiday look (Dave 4 Dec 2026: "more festive and less mechanical"): one night scene, a crafted brass hanukkiah on a
# windowsill, rendered procedurally in src/scene.js (canvas 2D; no stock, no AI imagery). Each slide is a different camera.
# © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
# Facts: https://3shamrocks.com/sprint/ (read live 29 Nov 2026)
import html, json, pathlib, threading, functools, http.server, socketserver
import numpy as np
import img2pdf
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent
NB = ' '

# (night = candles lit besides the shamash, headline lines, body, chip, footer slug, camera, text layout)
SLIDES = [
    dict(night=0, h=["השמן הספיק לשמונה ימים.", "לספרינט מותג אני צריך שבעה."],
         body="ספרינט מותג מוכן ל-AI: שבעה ימי עבודה, היקף קבוע. בכל שקופית נדלק עוד נר, ועוד דבר שאתם" + NB + "מקבלים.",
         slug="החליקו ←",
         cam=dict(tx=0, ty=16, dist=62, yaw=.18, pitch=.14, f=1500, cx=540, cy=440, dof=4), reflect=.4, bloom=1.5,
         lay='bottom hero'),
    dict(night=1, h=["איפה המותג מחזיק,", "ואיפה הוא נשבר."],
         body="אני עובר על הכל ומחזיר לכם סדר עדיפויות ברור. מה מתקנים קודם, ומה יכול" + NB + "לחכות.",
         slug="אודיט מותג",
         cam=dict(tx=17.6, ty=22.4, dist=17, yaw=.6, pitch=.1, f=1400, cx=300, cy=330, dof=3, focus=[17.6, 18, 0]), reflect=.4,
         lay='bottom col-r'),
    dict(night=2, h=["לוגו שעובד גם כשהוא", "קטן כמו להבה של נר."],
         body="פרופורציות, צירופי לוגו, גדלים קטנים. קבצים סופיים, מוכנים" + NB + "לעבודה.",
         slug="זהות מחודדת",
         cam=dict(tx=13, ty=21, dist=32, yaw=-.42, pitch=-.05, f=1400, cx=600, cy=420, dof=3, focus=[13.2, 18, 0]), reflect=.5,
         lay='bottom'),
    dict(night=3, h=["אותו ירוק בכל מקום.", "לא \"בערך ירוק\"."],
         body="הצבע והטיפוגרפיה הופכים לטוקנים, למשתני Figma ולקוד. מערכת אחת, בלי" + NB + "ניחושים.",
         slug="מערכת טוקנים",
         cam=dict(tx=6, ty=17, dist=36, yaw=1.05, pitch=.3, f=1300, cx=520, cy=860, dof=3, focus=[8.8, 18, 0]), reflect=.35,
         lay='top'),
    dict(night=4, h=["ה-AI כותב הרבה.", "אני מלמד אותו את המותג."],
         body="סקילים ל-Claude ול-Figma וערכת פרומפטים, כדי שתוכן שנוצר ב-AI יישאר" + NB + "במותג.",
         chip="25% ממנהלי השיווק מודים שהם מפרסמים לעיתים קרובות או תמיד תוכן AI שהם יודעים שאינו מלא במותג כשהדדליין לוחץ. (Optimizely/Savanta, 2026)",
         slug="ספר חוקים ל-AI",
         cam=dict(tx=5, ty=18, dist=62, yaw=-.32, pitch=.05, f=1400, cx=480, cy=330, dof=5), reflect=.5,
         lay='bottom'),
    dict(night=5, h=["רשתות, מצגת ומודעות.", "20 נכסים, מוכנים להשקה."],
         body="כולם בנויים על המערכת החדשה, כך שהמותג נראה אותו דבר מהפוסט" + NB + "הראשון.",
         slug="20 נכסי השקה",
         cam=dict(tx=6, ty=13, dist=30, yaw=.32, pitch=-.2, f=1150, cx=600, cy=930, dof=3, focus=[4.4, 16, 0], sillNear=-12), reflect=.4,
         lay='top col-r'),
    dict(night=6, h=["שבעה ימי עבודה.", "בלי חיוב לפי שעה."],
         body="היקף קבוע, תאריכים בכתב. ככה יודעים מראש מה מקבלים" + NB + "ומתי.",
         slug="היקף קבוע",
         cam=dict(tx=0, ty=16, dist=150, yaw=.2, pitch=.1, f=1500, cx=660, cy=880, dof=3), reflect=.35,
         lay='top'),
    dict(night=7, h=["20 שנה אני בונה מותגים", "ומעצב מוצרים."],
         body="כל תוצר בספרינט עובר אצלי לאישור אישי. מהאודיט ועד הנכס" + NB + "האחרון.",
         slug="מי מדליק",
         cam=dict(tx=0, ty=23, dist=26, yaw=-.95, pitch=.12, f=1300, cx=640, cy=400, dof=2.2, focus=[0, 21, 0]), reflect=.35, bloom=.7,
         lay='bottom'),
    dict(night=8, h=["שמונה נרות. שבעה ימים.", "מותג אחד, חד."],
         body="משיקים משהו אחרי החג? ספרו לי מה, ואחזור אליכם תוך יום" + NB + "עבודה.",
         cta="3shamrocks.com/sprint",
         slug="חג שמח, דייב",
         cam=dict(tx=0, ty=15.5, dist=64, yaw=.24, pitch=.17, f=1450, cx=540, cy=350, dof=4), reflect=.45, bloom=1.25,
         lay='bottom'),
]
N = len(SLIDES)

# 3SDS press bar, RTL (crosshair on the right)
PRESS = ('<svg class="press" width="114" height="18" viewBox="0 0 114 18" aria-hidden="true">'
         '<rect x="0" y="6" width="22" height="6" fill="#f6f4ff"/><rect x="23" y="6" width="22" height="6" fill="#9b59f7"/>'
         '<rect x="46" y="6" width="22" height="6" fill="#2fb7c9"/><rect x="69" y="6" width="22" height="6" fill="#8be36a"/>'
         '<circle cx="104" cy="9" r="6" fill="none" stroke="#f6f4ff" stroke-width="1.6"/>'
         '<path d="M104 1v16M96 9h16" stroke="#f6f4ff" stroke-width="1.6"/></svg>')

def slide(i, s):
    h = ''.join(f'<span>{html.escape(t)}</span>' for t in s['h'])
    extra = ''
    if s.get('chip'):
        main, _, src = s['chip'].partition(' (')
        extra = f'<blockquote>{html.escape(main)}<cite><bdi dir="ltr">({html.escape(src)}</bdi></cite></blockquote>'
    if s.get('cta'):
        extra = f'<div class="cta">{html.escape(s["cta"])}</div>'
    cfg = dict(night=s['night'], cam=s['cam'], reflect=s.get('reflect', .3), bloom=s.get('bloom', 1),
               sillNear=s['cam'].get('sillNear', -16))
    return f'''
<section class="slide {s['lay']}" id="s{i+1}">
  <canvas width="1080" height="1350" data-cfg='{html.escape(json.dumps(cfg))}'></canvas>
  <div class="scrim"></div>
  <div class="copy"><h1>{h}</h1><p>{html.escape(s['body'])}</p>{extra}</div>
  <footer><div class="mark"><img src="3shamrocks.png" alt="3Shamrocks Studio"><small>© 2026 3Shamrocks Studio (Dave Markovich)</small></div>
  <div class="slug">{PRESS}<span>{html.escape(s['slug'])}</span></div></footer>
</section>'''

CSS = '''
:root{--ink:#f6f4ff;--ink-2:rgba(236,232,255,.8);--ink-3:rgba(236,232,255,.6);--green:#8be36a;--act-3:#c6f0b3;--line:rgba(255,255,255,.12);
--font-d:"omnes-hebrew",system-ui,sans-serif;--font-b:"forma-djr-hebrew-text",system-ui,sans-serif}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#000}
body{font-family:var(--font-b);color:var(--ink)}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;background:#0c0907;direction:rtl;margin-bottom:20px}
canvas{position:absolute;inset:0;width:1080px;height:1350px}
.scrim{position:absolute;inset:0;pointer-events:none}
.bottom .scrim{background:linear-gradient(to top,rgba(7,5,3,.94) 0,rgba(7,5,3,.86) 24%,rgba(7,5,3,.5) 42%,rgba(7,5,3,0) 58%)}
.top .scrim{background:linear-gradient(to bottom,rgba(7,5,3,.9) 0,rgba(7,5,3,.72) 22%,rgba(7,5,3,0) 44%),linear-gradient(to top,rgba(7,5,3,.85) 0,rgba(7,5,3,.6) 12%,rgba(7,5,3,0) 24%)}
.copy{position:absolute;left:76px;right:76px}
.bottom .copy{bottom:218px}
.top .copy{top:118px}
.col-r .copy{left:380px}
.top.col-r .copy{left:300px}
h1{font:700 76px/1.1 var(--font-d);letter-spacing:-.005em;color:var(--ink);text-shadow:0 2px 30px rgba(0,0,0,.55)}
.hero h1{font-size:86px;line-height:1.06}
h1 span{display:block;white-space:nowrap}
p{margin-top:34px;font:400 35px/1.5 var(--font-b);color:var(--ink-2);max-width:880px;text-wrap:pretty;text-shadow:0 1px 18px rgba(0,0,0,.6)}
blockquote{margin-top:30px;padding:4px 26px 4px 0;border-right:3px solid var(--green);font:400 28px/1.45 var(--font-b);color:var(--ink-2);max-width:900px}
blockquote cite{display:block;margin-top:8px;font:400 22px/1.3 var(--font-b);font-style:normal;color:var(--ink-3)}
.cta{margin-top:40px;display:inline-block;background:var(--green);color:#000;font:700 38px/1 var(--font-b);padding:24px 34px;border-radius:3px;direction:ltr;box-shadow:0 0 60px -6px rgba(139,227,106,.55)}
footer{position:absolute;left:76px;right:76px;bottom:118px;display:flex;justify-content:space-between;align-items:flex-end;direction:ltr}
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
    a = a + n * (0.55 + 0.45 * (1 - lum))       # film grain, a touch stronger in the shadows
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def main():
    doc = ('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">'
           '<meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">'
           '<link rel="preconnect" href="https://use.typekit.net" crossorigin><link rel="stylesheet" href="https://use.typekit.net/clg6guu.css">'
           f'<style>{CSS}</style></head><body>' + ''.join(slide(i, s) for i, s in enumerate(SLIDES)) +
           '<script src="scene.js"></script><script>window.fitH=()=>document.querySelectorAll("h1").forEach(h=>{let fs=parseFloat(getComputedStyle(h).fontSize);const over=()=>[...h.children].some(s=>s.scrollWidth>h.clientWidth+1);while(over()&&fs>44){fs-=2;h.style.fontSize=fs+"px";}});window.renderOne=i=>{const c=document.querySelector("#s"+i+" canvas");HK.render(c,JSON.parse(c.dataset.cfg));return 1;};document.fonts.ready.then(()=>{fitH();window.__done=1;}).catch(e=>{console.log("ERR",e&&e.stack||e);window.__done=-1;});</script>'
           '</body></html>')
    src = HERE / 'carousel.html'
    src.write_text(doc, encoding='utf-8')
    (OUT / 'ig').mkdir(exist_ok=True)
    httpd = serve(HERE)
    port = httpd.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1080, 'height': 1350}, device_scale_factor=2)
        # Adobe kit clg6guu allows localhost
        pg.on('console', lambda m: print('console:', m.text, flush=True)); pg.on('pageerror', lambda e: print('pageerror:', e))
        pg.goto(f'http://localhost:{port}/carousel.html')
        pg.wait_for_function('window.__done', timeout=120000)
        pg.wait_for_timeout(800)
        fams = pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)")
        print('fonts loaded:', sorted(set(fams)))
        assert any('omnes-hebrew' in f for f in fams) and any('forma-djr' in f for f in fams), 'brand fonts missing'
        for i in range(N):
            print('slide', i + 1, flush=True)
            pg.evaluate(f'renderOne({i+1})')
            path = OUT / 'ig' / f'slide-{i+1:02d}.png'
            pg.locator(f'#s{i+1}').screenshot(path=str(path))
            im = Image.open(path).resize((1080, 1350), Image.LANCZOS)
            grain(im, 1204 + i).save(path, optimize=True)
        b.close()
    httpd.shutdown()
    # PDF pages as high-quality JPEG (grain makes PNG pages ~2 MB each; LinkedIn upload stays small)
    import tempfile, io
    tmp = pathlib.Path(tempfile.mkdtemp())
    pages = []
    for i in range(N):
        jp = tmp / f'p{i+1:02d}.jpg'
        Image.open(OUT / 'ig' / f'slide-{i+1:02d}.png').convert('RGB').save(jp, quality=92, subsampling=0, optimize=True)
        pages.append(str(jp))
    (OUT / 'linkedin').mkdir(exist_ok=True)
    pdf = img2pdf.convert(pages, layout_fun=img2pdf.get_fixed_dpi_layout_fun((144, 144)),
                          title='חנוכה · ספרינט מותג', author='Dave Markovich, 3Shamrocks Studio',
                          subject='© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.')
    (OUT / 'linkedin' / 'hanukkah-brand-sprint-he.pdf').write_bytes(pdf)
    print('rendered', N, '+ pdf')

if __name__ == '__main__':
    main()
