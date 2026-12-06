# Curb · Human Rights Day (10 Dec 2026) · LinkedIn single image, English, 1200x1500, Dave's LinkedIn.
# Brand: curb/brand/ (asphalt, petrol, kerb yellow, Overpass). Logo: assets/brand-v3/curb/logo-dark.png (PNG, not redrawn).
# Fact (as sourced on 3shamrocks.com/curb/free-accessibility-check/ and 3shamrocks.com/a11y):
#   UK Government Digital Service, 2017: a page with 143 deliberate failures, 10 automated tools;
#   all ten together found 71 percent, the best single tool 41 percent, 42 barriers missed by every tool.
#   https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/
# The object: the tactile warning pad at a kerb cut, 13 x 11 = 143 domes. 101 found (yellow), 42 missed (bare concrete).
# © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
import pathlib, random
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent

COLS, ROWS, MISSED = 13, 11, 42
rnd = random.Random(1210)
missed = set(rnd.sample(range(COLS*ROWS), MISSED))
S = 46  # pitch
domes = []
for i in range(COLS*ROWS):
    r, c = divmod(i, COLS)
    x, y = 32 + c*S, 32 + r*S
    if i in missed:
        domes.append(f'<circle cx="{x}" cy="{y}" r="13.5" fill="none" stroke="#9AA5A9" stroke-width="2.4" stroke-dasharray="4 4"/>')
    else:
        domes.append(f'<circle cx="{x}" cy="{y+3}" r="15" fill="#E0AE00"/><circle cx="{x}" cy="{y}" r="15" fill="#FFD60A"/>')
W, H = 32*2 + (COLS-1)*S, 32*2 + (ROWS-1)*S
PAD = (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="143 domes, 101 yellow, 42 empty">'
       f'<rect width="{W}" height="{H}" rx="6" fill="#E6E4DE"/>{"".join(domes)}</svg>')
assert COLS*ROWS - MISSED == 101

HTML = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">
<style>
@import url('https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;700;800;900&family=Overpass+Mono:wght@500;600&display=swap');
*{{margin:0;padding:0;box-sizing:border-box}}
.card{{position:relative;width:1200px;height:1500px;overflow:hidden;background:#F6F5F1;color:#1B2124;font-family:'Overpass',Arial,sans-serif}}
.top{{background:#007A82;color:#fff;padding:76px 80px 52px}}
h1{{font-weight:900;font-size:84px;line-height:1.0;letter-spacing:-.035em;max-width:17ch;text-wrap:balance}}
.kerb{{height:30px;background:#E6E4DE;position:relative}}
.kerb::after{{content:"";position:absolute;left:0;right:0;top:9px;height:12px;background-image:radial-gradient(circle,#FFD60A 4.4px,transparent 4.9px);background-size:17px 12px}}
.body{{padding:48px 80px 0}}
.lead{{font-size:32px;line-height:1.36;color:#3C4549;max-width:31em}}
.lead b{{color:#1B2124;font-weight:800}}
.mid{{display:grid;grid-template-columns:{W}px 1fr;gap:40px;margin-top:36px;align-items:center}}
.key{{display:flex;flex-direction:column;gap:22px;font:600 23px/1.25 'Overpass Mono',monospace;color:#3C4549}}
.key span{{display:flex;align-items:center;gap:14px}}
.key i{{width:28px;height:28px;border-radius:50%;flex:0 0 28px}}
.key span span{{display:block}}
.key b{{font:900 44px/1 'Overpass';color:#1B2124;display:block;margin-bottom:6px}}
.do{{margin-top:40px;font-size:32px;line-height:1.35;font-weight:700;border-left:8px solid #FFD60A;padding-left:24px}}
.src{{margin-top:22px;font:500 17px/1.45 'Overpass Mono',monospace;color:#5A6569}}
.ft{{position:absolute;left:0;right:0;bottom:0;background:#1B2124;color:#B9C2C4;padding:28px 80px 30px;display:flex;justify-content:space-between;align-items:center}}
.ft img{{height:56px}}
.ft .url{{color:#fff;font-weight:800;font-size:28px}}
.cr{{font:500 15px/1.3 'Overpass Mono',monospace;color:#B9C2C4;text-align:right}}
</style></head><body>
<div class="card" id="card">
 <div class="top"><h1>Can everyone actually use your store?</h1></div>
 <div class="kerb"></div>
 <div class="body">
  <p class="lead">The UK government built a test page with <b>143 accessibility barriers</b> and ran 10 automated tools on it. The best single tool found 41%. All ten together found 71%.</p>
  <div class="mid">
   {PAD}
   <div class="key">
    <span><i style="background:#FFD60A;box-shadow:0 3px 0 #E0AE00"></i><span><b>101</b>found by at least one&nbsp;tool</span></span>
    <span><i style="border:2.4px dashed #9AA5A9"></i><span><b>42</b>missed by every&nbsp;tool</span></span>
   </div>
  </div>
  <p class="do">Run a free scan first. Then put the mouse away and try your checkout with a keyboard and a screen reader.</p>
  <p class="src">Source: UK Government Digital Service accessibility team, 2017 (accessibility.blog.gov.uk). The dome layout is illustrative; the counts are the study's.</p>
 </div>
 <div class="ft"><img src="logo-dark.png" alt="Curb"><span class="url">3shamrocks.com/curb</span><span class="cr">© 2026 3Shamrocks Studio<br>(Dave Markovich). All rights reserved.</span></div>
</div></body></html>'''

def main():
    src = HERE / 'card.html'
    src.write_text(HTML, encoding='utf-8')
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1200, 'height': 1500})
        pg.goto(src.as_uri()); pg.wait_for_timeout(1500); pg.evaluate('document.fonts.ready')
        print(sorted(set(pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)"))))
        pg.locator('#card').screenshot(path=str(OUT / 'linkedin' / 'curb-human-rights-day-1200x1500.png'))
        b.close()

if __name__ == '__main__':
    main()
