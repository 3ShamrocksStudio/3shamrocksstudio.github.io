# Builds the 3Shamrocks Studio Hanukkah 2026 carousel (Hebrew, 9 slides, 1080x1350).
# Tokens: ops/brain/brandos/3SDS-LIVE.md (1 Dec 2026: violet retired, shamrock green #8be36a) · IG bible: ops/content/ig-identity/3shamrocks.studio/BIBLE.md
# Candle light green family: #8be36a (--green), #c6f0b3 (--act-3), #18895b (deep green from assets/studio/3shamrocks.png)
# © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
# Facts: https://3shamrocks.com/sprint/ (read live 29 Nov 2026)
import html, pathlib, sys
import img2pdf
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent

SLIDES = [
    # (lit candles, eyebrow, headline lines [(text, accent?)], body, chip, kind)
    (0, "חנוכה · ספרינט מותג",
     [("השמן הספיק לשמונה ימים.", False), ("לספרינט מותג אני צריך שבעה.", True)],
     "ספרינט מותג מוכן ל-AI: שבעה ימי עבודה, היקף קבוע. בכל שקופית נדלק עוד נר, ועוד דבר שאתם מקבלים.",
     None, "hero"),
    (1, "נר 1 · אודיט מותג",
     [("איפה המותג מחזיק,", False), ("ואיפה הוא נשבר.", True)],
     "אני עובר על הכל ומחזיר לכם סדר עדיפויות ברור. מה מתקנים קודם, ומה יכול לחכות.",
     None, "std"),
    (2, "נר 2 · זהות מחודדת",
     [("לוגו שעובד גם כשהוא", False), ("קטן כמו להבה של נר.", True)],
     "פרופורציות, צירופי לוגו, גדלים קטנים. קבצים סופיים, מוכנים לעבודה.",
     None, "std"),
    (3, "נר 3 · מערכת טוקנים",
     [("אותו ירוק בכל מקום.", False), ("לא \"בערך ירוק\".", True)],
     "הצבע והטיפוגרפיה הופכים לטוקנים, למשתני Figma ולקוד. מערכת אחת, בלי ניחושים.",
     None, "std"),
    (4, "נר 4 · ספר חוקים ל-AI",
     [("ה-AI כותב הרבה.", False), ("אני מלמד אותו את המותג.", True)],
     "סקילים ל-Claude ול-Figma וערכת פרומפטים, כדי שתוכן שנוצר ב-AI יישאר במותג.",
     "25% ממנהלי השיווק מודים שהם מפרסמים לעיתים קרובות או תמיד תוכן AI שהם יודעים שאינו מלא במותג כשהדדליין לוחץ. (Optimizely/Savanta, 2026)",
     "std"),
    (5, "נר 5 · 20 נכסי השקה",
     [("רשתות, מצגת ומודעות.", False), ("20 נכסים, מוכנים להשקה.", True)],
     "כולם בנויים על המערכת החדשה, כך שהמותג נראה אותו דבר מהפוסט הראשון.",
     None, "std"),
    (6, "נר 6 · היקף קבוע",
     [("שבעה ימי עבודה.", False), ("בלי חיוב לפי שעה.", True)],
     "היקף קבוע, תאריכים בכתב. ככה יודעים מראש מה מקבלים ומתי.",
     None, "std"),
    (7, "נר 7 · מי מדליק",
     [("20 שנה אני בונה מותגים", False), ("ומעצב מוצרים.", True)],
     "כל תוצר בספרינט עובר אצלי לאישור אישי. מהאודיט ועד הנכס האחרון.",
     None, "std"),
    (8, "נר 8 · חג אורים שמח",
     [("שמונה נרות. שבעה ימים.", False), ("מותג אחד, חד.", True)],
     "משיקים משהו אחרי החג? ספרו לי מה, ואחזור אליכם תוך יום עבודה.",
     "3shamrocks.com/sprint",
     "end"),
]
N = len(SLIDES)

def hanukkiah(lit, big):
    # 8 candles + raised central shamash. Candle 1 is the rightmost (placed right to left).
    W, H = (840, 380) if big else (600, 210)
    s = W / 840.0
    base_y = 330 * s if big else 190
    sw = 3 if big else 2.4
    parts = []
    cand_w = 22 * s
    gap = 84 * s
    cx0 = W / 2
    xs = []
    for i in range(8):
        # i=0 rightmost .. i=7 leftmost, shamash gap in the middle
        k = i if i < 4 else i + 1
        x = cx0 + (4 - k) * gap
        xs.append(x)
    cand_h = (150 if big else 92) * s if big else 64
    sh_h = cand_h + (70 * s if big else 34)
    stroke = '#f6f4ff'
    line = 'rgba(255,255,255,.34)'
    # stand
    parts.append(f'<line x1="{xs[7]-cand_w}" y1="{base_y}" x2="{xs[0]+cand_w}" y2="{base_y}" stroke="{line}" stroke-width="{sw}" stroke-linecap="square"/>')
    parts.append(f'<line x1="{cx0}" y1="{base_y}" x2="{cx0}" y2="{base_y + (40*s if big else 14)}" stroke="{line}" stroke-width="{sw}" stroke-linecap="square"/>')
    parts.append(f'<line x1="{cx0-60*s}" y1="{base_y + (40*s if big else 14)}" x2="{cx0+60*s}" y2="{base_y + (40*s if big else 14)}" stroke="{line}" stroke-width="{sw}" stroke-linecap="square"/>')

    def candle(x, h, on):
        top = base_y - h
        c = []
        c.append(f'<rect x="{x-cand_w/2}" y="{top}" width="{cand_w}" height="{h}" fill="none" stroke="{stroke if on else line}" stroke-width="{sw}"/>')
        wick_top = top - 10 * s
        c.append(f'<line x1="{x}" y1="{top}" x2="{x}" y2="{wick_top}" stroke="{stroke if on else line}" stroke-width="{sw*0.8}" stroke-linecap="square"/>')
        if on:
            fh = (56 if big else 40) * s if big else 30
            fw = fh * 0.42
            fy = wick_top + 2
            path = (f'M {x} {fy-fh} C {x+fw*0.95} {fy-fh*0.45}, {x+fw*0.8} {fy-fh*0.02}, {x} {fy} '
                    f'C {x-fw*0.8} {fy-fh*0.02}, {x-fw*0.95} {fy-fh*0.45}, {x} {fy-fh} Z')
            c.append(f'<circle cx="{x}" cy="{fy-fh*0.4}" r="{fh*1.25}" fill="url(#glow)"/>')
            c.append(f'<path d="{path}" fill="#8be36a"/>')
            core = (f'M {x} {fy-fh*0.55} C {x+fw*0.42} {fy-fh*0.3}, {x+fw*0.35} {fy-fh*0.02}, {x} {fy-1} '
                    f'C {x-fw*0.35} {fy-fh*0.02}, {x-fw*0.42} {fy-fh*0.3}, {x} {fy-fh*0.55} Z')
            c.append(f'<path d="{core}" fill="#f4fbef"/>')
        return ''.join(c)

    for i, x in enumerate(xs):
        parts.append(candle(x, cand_h, i < lit))
    parts.append(candle(cx0, sh_h, True))
    defs = ('<defs><radialGradient id="glow"><stop offset="0" stop-color="rgba(139,227,106,.42)"/>'
            '<stop offset=".45" stop-color="rgba(24,137,91,.20)"/><stop offset="1" stop-color="rgba(24,137,91,0)"/></radialGradient></defs>')
    return f'<svg class="hk" width="{W}" height="{H}" viewBox="0 0 {W} {H}" aria-hidden="true">{defs}{"".join(parts)}</svg>'

def glow(lit, kind):
    # the light follows the newest candle (candle 1 = rightmost); shamash / end slide = centre
    if kind == 'end':
        return 'radial-gradient(60% 45% at 50% 22%,rgba(24,137,91,.40),transparent 72%)'
    if lit == 0:
        x = 540
    else:
        i = lit - 1
        k = i if i < 4 else i + 1
        x = 540 + (4 - k) * 84
    pct = x / 1080 * 100
    return f'radial-gradient(42% 34% at {pct:.1f}% 22%,rgba(24,137,91,.44),transparent 72%)'

def slide(idx, s):
    lit, eyebrow, lines, body, chip, kind = s
    big = True
    h = ''.join(f'<span class="{"acc" if a else ""}">{html.escape(t)}</span>' for t, a in lines)
    chip_html = ''
    if chip and kind == 'end':
        chip_html = f'<div class="cta">{html.escape(chip)}</div>'
    elif chip:
        main, _, src = chip.partition(' (')
        src_html = f'<span class="src"><bdi dir="ltr">({html.escape(src)}</bdi></span>' if src else ''
        chip_html = f'<div class="chip">{html.escape(main)}{src_html}</div>'
    swipe = '<span>החליקו ←</span>' if idx < N - 1 else '<span>חג שמח, דייב</span>'
    return f'''
<section class="slide {kind}" id="s{idx+1}">
  <div class="grid"></div><div class="glow" style="background:{glow(lit, kind)}"></div>
  <header class="labels"><div class="eb"><i class="d g"></i><i class="d t"></i><i class="d p"></i>{html.escape(eyebrow)}</div><div class="ct">{idx+1:02d} / {N:02d}</div></header>
  <div class="art">{hanukkiah(lit if kind!='end' else 8, big)}</div>
  <div class="copy"><h1>{h}</h1><p>{html.escape(body)}</p>{chip_html}</div>
  <footer><img src="3shamrocks.png" alt="3Shamrocks Studio"><small>© 2026 3Shamrocks Studio</small>{swipe}</footer>
</section>'''

CSS = '''
@import url('https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800&family=Instrument+Sans:wght@500;600&display=swap');
:root{--bg:#000;--surface:#0d0a17;--ink:#f6f4ff;--ink-2:rgba(236,232,255,.76);--ink-3:rgba(236,232,255,.56);
--green:#8be36a;--green-deep:#18895b;--grape:#9b59f7;--teal:#2fb7c9;--line:rgba(255,255,255,.12)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#000}
body{font-family:'Heebo',sans-serif;color:var(--ink)}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;background:var(--bg);direction:rtl;margin-bottom:20px}
.grid{position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:108px 108px;opacity:.28}
.glow{position:absolute;inset:0}
.labels{position:absolute;top:100px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;padding-bottom:22px;border-bottom:1px solid var(--line)}
.eb{display:flex;align-items:center;gap:0;font:600 26px/1 'Heebo';letter-spacing:.02em;color:var(--ink-2)}
.eb .d{width:12px;height:12px;border-radius:50%;display:inline-block;margin-left:7px}
.eb .d.p{margin-left:18px}
.d.g{background:var(--green)}.d.t{background:var(--teal)}.d.p{background:var(--grape)}
.ct{font:600 24px/1 'Instrument Sans';letter-spacing:.18em;color:var(--ink-3);direction:ltr}
.art{position:absolute;left:0;right:0;display:flex;justify-content:center}
.art{top:196px}
.copy{position:absolute;left:72px;right:72px}
.copy{top:640px}
h1{font:800 76px/1.1 'Heebo';letter-spacing:-.015em;text-wrap:balance}

h1 span{display:block}
h1 .acc{color:var(--green)}
p{margin-top:40px;font:400 36px/1.5 'Heebo';color:var(--ink-2);max-width:880px;text-wrap:pretty}
.chip{margin-top:32px;padding:18px 26px;border:1px solid var(--line);border-radius:3px;background:rgba(255,255,255,.03);font:500 27px/1.42 'Heebo';color:var(--ink-2);border-right:3px solid var(--green)}
.std .copy:has(.chip) p{margin-top:28px}
.chip .src{display:block;margin-top:6px;font:500 22px/1.4 'Instrument Sans';letter-spacing:.02em;color:var(--ink-3)}
.cta{margin-top:48px;display:inline-block;background:#fff;color:#14102a;font:700 38px/1 'Instrument Sans';padding:26px 36px;border-radius:3px;direction:ltr;box-shadow:0 10px 30px -12px rgba(139,227,106,.45)}
footer{position:absolute;left:72px;right:72px;bottom:110px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:26px;direction:ltr}
footer img{height:40px;width:auto}
footer span{font:500 26px/1 'Heebo';color:var(--ink-3);direction:rtl}
footer small{position:absolute;left:50%;transform:translateX(-50%);margin-top:13px;font:500 18px/1 'Instrument Sans';letter-spacing:.04em;color:var(--ink-3);direction:ltr}
'''

def main():
    doc = f'<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."><style>{CSS}</style></head><body>' + ''.join(slide(i, s) for i, s in enumerate(SLIDES)) + '</body></html>'
    src = HERE / 'carousel.html'
    src.write_text(doc, encoding='utf-8')
    (OUT / 'ig').mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1080, 'height': 1350}, device_scale_factor=1)
        pg.goto(src.as_uri())
        pg.wait_for_timeout(1500)
        pg.evaluate('document.fonts.ready')
        fams = pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)")
        print('fonts loaded:', sorted(set(fams)))
        for i in range(N):
            pg.locator(f'#s{i+1}').screenshot(path=str(OUT / 'ig' / f'slide-{i+1:02d}.png'))
        b.close()
    pngs = [str(OUT / 'ig' / f'slide-{i+1:02d}.png') for i in range(N)]
    (OUT / 'linkedin').mkdir(exist_ok=True)
    pdf = img2pdf.convert(pngs, layout_fun=img2pdf.get_fixed_dpi_layout_fun((144, 144)),
                          title='חנוכה · ספרינט מותג', author='Dave Markovich, 3Shamrocks Studio',
                          subject='© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.')
    (OUT / 'linkedin' / 'hanukkah-brand-sprint-he.pdf').write_bytes(pdf)
    print('rendered', N, '+ pdf')

if __name__ == '__main__':
    main()
