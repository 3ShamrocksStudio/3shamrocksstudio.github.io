# Captures the live SH✡MER Command demo as it is (no rewrite of any text).
import sys
from playwright.sync_api import sync_playwright
url,out=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1600,'height':1000},device_scale_factor=2,locale='he-IL',timezone_id='Asia/Jerusalem')
    pg.goto(url,wait_until='networkidle',timeout=60000); pg.wait_for_timeout(9000)
    t=pg.evaluate("document.body.innerText")
    print('demo banner:', 'הדגמה' in t, '| len', len(t))
    open(out+'.txt','w').write(t)
    pg.screenshot(path=out); b.close()
