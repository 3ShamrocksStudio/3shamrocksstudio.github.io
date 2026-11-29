import sys
from playwright.sync_api import sync_playwright
url,out=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1600,'height':1000},device_scale_factor=2,locale='he-IL',timezone_id='Asia/Jerusalem')
    pg.goto(url,wait_until='networkidle',timeout=60000); pg.wait_for_timeout(9000)
    print('name on page:', pg.evaluate("document.body.innerText.includes('דנה')"))
    print('new row on page:', pg.evaluate("document.body.innerText.includes('אדם נעדר · אישה')"))
    pg.screenshot(path=out); b.close()
