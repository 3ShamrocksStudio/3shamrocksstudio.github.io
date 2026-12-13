# SH✡MER Command · Year-end 2027 budget LinkedIn image (Hebrew, 1200x1500).
# Tokens: shomer-app/BRAND.md (navy, gold, platinum; red only for SOS) · Frank Ruhl Libre (headline, incl. its numbers: Dave 13 Dec, one font in the title) + Heebo (text) + Inter (other numbers)
# Facts: https://3shamrocks.com/shomer-command/ (read 6 Dec 2026) · budget date: gov.il local-government finance guide
# Screen: the live demo (full capture not kept; only the blurred crop src/dash-crop.png), taken 6 Dec 2026 19:46 IL from https://www.shomer-app.co.il/shomer-command/?demo=1&terr=yavne
# with src/capture_demo.py (no rewrite), cropped to the top of the dashboard; the two demo coordinate fields are visibly blurred (dash-crop.png)
# © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
import pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent

LEAF = ('<svg width="96" height="104" viewBox="0 0 96 104" aria-hidden="true">'
 '<rect x="4" y="14" width="88" height="86" rx="6" fill="none" stroke="#C09020" stroke-width="2"/>'
 '<path d="M4 38h88" stroke="#C09020" stroke-width="2"/><path d="M26 4v20M70 4v20" stroke="#E0A828" stroke-width="3" stroke-linecap="round"/>'
 '<text x="48" y="80" text-anchor="middle" font-family="Inter" font-weight="700" font-size="28" fill="#F5C840">2027</text></svg>')

HTML = f'''<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">
<style>
@import url('https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@700;900&family=Heebo:wght@400;500;700&family=Inter:wght@500;600;700&display=swap');
:root{{--n0:#060F1E;--n1:#0A1628;--n2:#101E34;--g2:#C09020;--g3:#E0A828;--g4:#F5C840;
--p1:#5C6B82;--p3:#B6C2D6;--tx0:#F0F4FF;--tx1:#C8D4E8;--tx2:#8898B8}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:var(--n0)}}
.card{{position:relative;width:1200px;height:1500px;overflow:hidden;font-family:'Heebo',sans-serif;color:var(--tx0);
background:radial-gradient(80% 50% at 50% 0%,rgba(36,52,96,.85),transparent 70%),linear-gradient(180deg,var(--n1),var(--n0))}}
.f1{{position:absolute;inset:34px;border:1.5px solid rgba(224,168,40,.75);border-radius:4px}}
.f2{{position:absolute;inset:44px;border:1px solid rgba(182,194,214,.28);border-radius:2px}}
.top{{position:absolute;top:92px;right:96px;left:96px;display:flex;justify-content:space-between;align-items:center}}
.brand{{display:flex;align-items:center;gap:22px}}
.brand img.badge{{width:104px;height:104px}}
.brand .wm{{display:flex;flex-direction:column;gap:8px}}
.brand .wm img{{height:46px;width:auto}}
.brand .wm span{{font:600 22px/1 'Inter';letter-spacing:.32em;color:var(--p3);direction:ltr;text-align:right}}
.col{{position:absolute;top:250px;right:96px;left:96px;display:flex;flex-direction:column}}
h1{{font:900 66px/1.18 'Frank Ruhl Libre';letter-spacing:-.01em;text-wrap:balance}}
h1 i{{font-style:normal}}
.sub i{{font-style:normal;font-family:'Inter';font-weight:700}}
.sub{{margin-top:26px;font:400 33px/1.5 'Heebo';color:var(--tx1);text-wrap:pretty}}
.sub i{{font-weight:600}}
.chip{{align-self:flex-start;margin-top:44px;background:var(--n2);border:1px solid var(--g2);color:var(--g4);
font:700 24px/1 'Heebo';padding:13px 18px;border-radius:4px}}
.shot{{margin-top:14px;border:1px solid var(--p1);border-radius:8px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}}
.shot img{{display:block;width:100%}}
.cap{{margin-top:18px;font:400 22px/1.4 'Heebo';color:var(--tx2)}}
.bot{{position:absolute;bottom:96px;right:96px;left:96px;display:flex;justify-content:space-between;align-items:center;
border-top:1px solid rgba(182,194,214,.22);padding-top:26px}}
.cta{{font:700 30px/1 'Heebo';color:var(--n0);background:linear-gradient(135deg,#C09020 0%,#E0A828 60%,#F5C840 100%);padding:18px 26px;border-radius:8px}}
.cta i,.em i{{font-style:normal;font-family:'Inter';font-weight:700}}
.em{{font:700 28px/1 'Heebo';color:var(--p3)}}
.em i{{font-weight:600;color:var(--tx0);direction:ltr;unicode-bidi:isolate}}
.cr{{position:absolute;bottom:56px;left:96px;font:400 15px/1 'Inter';color:var(--p1);direction:ltr}}
</style></head><body>
<div class="card" id="card">
 <div class="f1"></div><div class="f2"></div>
 <div class="top">
  <div class="brand"><img class="badge" src="SHOMER_logo_big.png" alt=""><div class="wm"><img src="SHOMER.APP_WHITE.png" alt="SH✡MER"><span>COMMAND</span></div></div>
  {LEAF}
 </div>
 <div class="col">
  <h1>את תקציב <i>2027</i> מאשרים עד&nbsp;<i>1</i>&nbsp;בינואר. זה הזמן להכניס אליו תמונה אחת ברורה של הקהילה.</h1>
  <p class="sub">פיילוט של <i>90</i> יום מינואר: אירועי SOS על מפה בלי שמות, יומן לכל תגובה, ודוח מסודר למועצה.</p>
  <div class="chip">הדגמה · נתונים לדוגמה</div>
  <div class="shot"><img src="dash-crop.png" alt=""></div>
  <p class="cap">לוח הבקרה במצב הדגמה. האירועים בו מדומים; נתוני העבירות הם של משטרת ישראל, <i style="font-style:normal;font-family:Inter">2025</i>.</p>
 </div>
 <div class="bot"><div class="cta">להדגמה מודרכת · <i>90</i> שניות</div><div class="em">בחירום חייגו <i>100 · 101 · 102</i></div></div>
 <div class="cr">© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.</div>
</div></body></html>'''

def main():
    src = HERE / 'card.html'
    src.write_text(HTML, encoding='utf-8')
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1200, 'height': 1500})
        pg.goto(src.as_uri()); pg.wait_for_timeout(1500); pg.evaluate('document.fonts.ready')
        print(sorted(set(pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)"))))
        pg.locator('#card').screenshot(path=str(OUT / 'linkedin' / 'command-2027-budget-1200x1500.png'))
        b.close()

if __name__ == '__main__':
    main()
