# SH✡MER Command · Hanukkah 2026 LinkedIn image (Hebrew, 1200x1500).
# Tokens: shomer-app/BRAND.md (navy, gold, platinum; red only for SOS) · Hebrew font Alef (live shomer-app.co.il)
# Facts: https://3shamrocks.com/shomer-command/ (read live 29 Nov 2026)
# Screen: src/dash-live-yavne.png, taken 29 Nov 2026 18:25 IL from https://www.shomer-app.co.il/shomer-command/?demo=1&terr=yavne
# with src/capture_demo.py (no rewrite; the live demo row reads 'אדם נעדר · אישה' since shomer-app 4bbfead)
import pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent

def menorah():
    # small gold line hanukkiah, 8 candles + raised shamash, all lit (the post runs mid-holiday)
    W, H = 220, 84
    xs = [W/2 + (4-k)*23 for k in [0,1,2,3,5,6,7,8]]
    p = [f'<line x1="{xs[-1]-6}" y1="70" x2="{xs[0]+6}" y2="70" stroke="#C09020" stroke-width="2"/>',
         f'<line x1="{W/2}" y1="70" x2="{W/2}" y2="82" stroke="#C09020" stroke-width="2"/>']
    def c(x, top):
        return (f'<line x1="{x}" y1="70" x2="{x}" y2="{top}" stroke="#E0A828" stroke-width="2.2"/>'
                f'<ellipse cx="{x}" cy="{top-7}" rx="3.6" ry="6.5" fill="#F5C840"/>'
                f'<circle cx="{x}" cy="{top-7}" r="11" fill="url(#g)"/>')
    for x in xs: p.append(c(x, 40))
    p.append(c(W/2, 26))
    return (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><radialGradient id="g">'
            '<stop offset="0" stop-color="rgba(245,200,64,.45)"/><stop offset="1" stop-color="rgba(245,200,64,0)"/>'
            f'</radialGradient></defs>{"".join(p)}</svg>')

HTML = f'''<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Alef:wght@400;700&family=Inter:wght@500;600;700&display=swap');
:root{{--n0:#060F1E;--n1:#0A1628;--n2:#101E34;--n3:#162440;--n5:#243460;--g2:#C09020;--g3:#E0A828;--g4:#F5C840;
--p1:#5C6B82;--p2:#8392AB;--p3:#B6C2D6;--tx0:#F0F4FF;--tx1:#C8D4E8;--tx2:#8898B8}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:var(--n0)}}
.card{{position:relative;width:1200px;height:1500px;overflow:hidden;font-family:'Alef',sans-serif;color:var(--tx0);
background:radial-gradient(80% 50% at 50% 0%,rgba(36,52,96,.85),transparent 70%),linear-gradient(180deg,var(--n1),var(--n0))}}
.f1{{position:absolute;inset:34px;border:1.5px solid rgba(224,168,40,.75);border-radius:4px}}
.f2{{position:absolute;inset:44px;border:1px solid rgba(182,194,214,.28);border-radius:2px}}
.top{{position:absolute;top:92px;right:96px;left:96px;display:flex;justify-content:space-between;align-items:center}}
.brand{{display:flex;align-items:center;gap:22px}}
.brand img.badge{{width:104px;height:104px}}
.brand .wm{{display:flex;flex-direction:column;gap:8px}}
.brand .wm img{{height:46px;width:auto}}
.brand .wm span{{font:600 22px/1 'Inter';letter-spacing:.32em;color:var(--p3);direction:ltr;text-align:right}}
.hol{{display:flex;flex-direction:column;align-items:center;gap:6px}}
.hol span{{font:700 24px/1 'Alef';color:var(--g3);letter-spacing:.02em}}
h1{{position:absolute;top:270px;right:96px;left:96px;font:700 76px/1.14 'Alef';letter-spacing:-.01em}}
h1 b{{display:block;background:linear-gradient(135deg,#C09020 0%,#E0A828 60%,#F5C840 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.sub{{position:absolute;top:470px;right:96px;left:96px;font:400 36px/1.5 'Alef';color:var(--tx1)}}
.shot{{position:absolute;top:656px;right:140px;left:140px;border:1px solid var(--p1);border-radius:8px;overflow:hidden;
box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}}
.shot img{{display:block;width:100%}}
.chip{{position:absolute;top:592px;right:140px;z-index:2;background:var(--n2);border:1px solid var(--g2);color:var(--g4);
font:700 24px/1 'Alef';padding:13px 18px;border-radius:4px}}
.cap{{position:absolute;top:1248px;right:140px;left:140px;font:400 22px/1.4 'Alef';color:var(--tx2)}}
.bot{{position:absolute;bottom:96px;right:96px;left:96px;display:flex;justify-content:space-between;align-items:center;
border-top:1px solid rgba(182,194,214,.22);padding-top:26px}}
.cta{{font:700 30px/1 'Alef';color:var(--n0);background:linear-gradient(135deg,#C09020 0%,#E0A828 60%,#F5C840 100%);padding:18px 26px;border-radius:8px}}
.em{{font:700 28px/1 'Alef';color:var(--p3)}}
.cta i{{font-style:normal;font-family:'Inter';font-weight:700}}
.em i{{font-style:normal;font-family:'Inter';font-weight:600;color:var(--tx0);direction:ltr;unicode-bidi:isolate}}
</style></head><body>
<div class="card" id="card">
 <div class="f1"></div><div class="f2"></div>
 <div class="top">
  <div class="brand"><img class="badge" src="SHOMER_logo_big.png" alt=""><div class="wm"><img src="SHOMER.APP_WHITE.png" alt="SH✡MER"><span>COMMAND</span></div></div>
  <div class="hol">{menorah()}<span>חנוכה <i style="font-style:normal;font-family:Inter;font-weight:600">2026</i></span></div>
 </div>
 <h1>שמונה ערבים של הדלקות.<b>תמונה אחת ברורה לרבש"צ.</b></h1>
 <p class="sub">תושב לוחץ SOS, השומרים שבחר יודעים מיד עם מיקום חי, והאירוע מופיע אצלכם על המפה. בלי שמות.</p>
 <div class="chip">הדגמה · נתונים לדוגמה</div>
 <div class="shot"><img src="dash-live-yavne.png" alt=""></div>
 <p class="cap">לוח הבקרה במצב הדגמה. האירועים בו מדומים.</p>
 <div class="bot"><div class="cta">להדגמה מודרכת · <i>90</i> שניות</div><div class="em">בחירום חייגו <i>100 · 101 · 102</i></div></div>
</div></body></html>'''

def main():
    src = HERE / 'card.html'
    src.write_text(HTML, encoding='utf-8')
    (OUT / 'linkedin').mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1200, 'height': 1500})
        pg.goto(src.as_uri()); pg.wait_for_timeout(1500); pg.evaluate('document.fonts.ready')
        print(sorted(set(pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)"))))
        pg.locator('#card').screenshot(path=str(OUT / 'linkedin' / 'command-hanukkah-1200x1500.png'))
        b.close()

if __name__ == '__main__':
    main()
