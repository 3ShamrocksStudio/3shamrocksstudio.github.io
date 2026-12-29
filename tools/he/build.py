# Builds /he/ from the English home page. Run: python3 tools/he/build.py he/index.html "index, follow"
import re,json,sys,os
sys.dont_write_bytecode=True
H=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,H)
from tr import T
R=H+'../../'
s=open(R+'index.html',encoding='utf8').read()
miss=[a for a,b in T if a not in s]
if miss: print('MISSING',len(miss)); [print('  ',m[:140]) for m in miss]; sys.exit(1)
for a,b in T: s=s.replace(a,b)
X=[('100 - Israel Police','100, משטרה'),('101 - Magen David Adom','101, מד״א'),('102 - Fire &amp; Rescue','102, כבאות והצלה'),('1202 - Shin Bet','1202'),
('Navy #','כחול #'),('Orange #','כתום #'),('Purple #','סגול #'),('Logo green #','ירוק הלוגו #'),('Logo mint #','מנטה #'),('Gold #','זהב #'),('King Grime, the villain','King Grime, הנבל')]
for a,b in X: s=s.replace('"'+a+'"','"'+b+'"').replace('>'+a,'>'+b)
for e,h in {'Air':'אוויר','Earth':'אדמה','Fire':'אש','Water':'מים','Space':'חלל'}.items():
    s=s.replace(f'"{e} egg"',f'"ביצת {h}"').replace(f'"{e} king"',f'"מלך {h}"').replace(f', {e.lower()} Elemonster"',f', Elemonster של {h}"')
# a booked call leads the hero, a direct word comes second; the free check sits low on the page
CTA='<a href="https://calendar.google.com/calendar/appointments/schedules/AcZssZ082tbTMiwsAj5xoI3Y_H-md2nrQuqJFtpCaqk_5RIBLkznaqUv_up2mvCzU0ah2wFCivR1Beo1" target="_blank" rel="noopener" class="btn btn-primary">קבעו שיחה של 30 דקות<span class="sr-only"> (נפתח בחלון חדש)</span></a>'
a='<a href="#work" class="btn btn-primary" >לעבודות שלי</a>'; b='<a href="#check" class="btn btn-ghost">בדיקת נגישות חינם לאתר</a>'
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,CTA).replace(b,'<a href="#contact" class="btn btn-ghost" id="he-talk">ספרו לי על הפרויקט</a>')
# head
from data import ld,faq
for n in ld['@graph'][-1]['mainEntity']: n['acceptedAnswer']['text']=re.sub(r'<[^>]+>','',n['acceptedAnswer']['text'])
for n in ld['@graph'][0]['hasOfferCatalog']['itemListElement']: n['itemOffered']['url']=n['itemOffered']['url'].replace('#services','#about')
h0=s.index('<title>'); h1=s.index('<link rel="preconnect" href="https://fonts.googleapis.com">')
title='סטודיו למיתוג ועיצוב במודיעין | 3Shamrocks Studio, דייב מרקוביץ׳'
desc='3Shamrocks Studio, סטודיו למיתוג ועיצוב במודיעין. אני דייב מרקוביץ׳, מעצב מותגים, אתרים ואפליקציות לעסקים כבר יותר מ-20 שנה. קובעים שיחה של 30 דקות ישר מהעמוד.'
ROB=sys.argv[2]
head=f'''<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://3shamrocks.com/he/">
<link rel="alternate" hreflang="en" href="https://3shamrocks.com/">
<link rel="alternate" hreflang="he" href="https://3shamrocks.com/he/">
<link rel="alternate" hreflang="x-default" href="https://3shamrocks.com/">
<meta name="robots" content="{ROB}">
<meta property="og:type" content="website">
<meta property="og:locale" content="he_IL">
<meta property="og:title" content="סטודיו למיתוג ועיצוב במודיעין | 3Shamrocks Studio">
<meta property="og:description" content="אני דייב מרקוביץ׳. מרעיון ראשוני למותג, לאתר ולאפליקציה שאנשים אוהבים. קובעים שיחה של 30 דקות ישר מהעמוד.">
<meta property="og:url" content="https://3shamrocks.com/he/">
<meta property="og:image" content="https://3shamrocks.com/assets/og/og-home.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="favicon.png">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
<link rel="preload" as="font" type="font/woff2" href="/3sds/signs-of-life/3S-Meruba-Black.woff2?v=25" crossorigin>
'''
s=s[:h0]+head+s[h1:]
s=re.sub(r'<html[^>]*>','<html lang="he" dir="rtl">\n<!-- Generated from /index.html (English) by /tools/he/build.py: change the English page or tools/he/, then build again. -->',s,count=1)
fr=open(H+'frames.css',encoding='utf8').read()
fr=''.join(l for l in fr.splitlines(True) if re.match(r'\s*--fr-(scene|opt|opth):',l))
css=open(H+'extra.css',encoding='utf8').read()
s=s.replace('<script src="js/brand-transition.js','<style>\n:root{\n'+fr+'}\n'+css+'</style>\n<script src="js/brand-transition.js',1)
sec=open(H+'sections.html',encoding='utf8').read()
COL=['#9b59f7','#2fb7c9','#8be36a','#ffffff','#9b59f7']
q='\n'.join(f'      <details style="--c:{COL[i]}"{" open" if i==0 else ""}><summary><h3>{a}</h3></summary><p>{b}</p></details>' for i,(a,b) in enumerate(faq))
sec=sec.replace('{{FAQ}}',q)
P=dict(re.findall(r'<!--@(\w+)-->\n(.*?)<!--/@-->',sec,re.S))
def before(mark,html):
    global s
    assert s.count(mark)==1,(mark,s.count(mark)); s=s.replace(mark,html+'\n'+mark)
before('<!-- IDENTITY: marks, icons, characters -->',P['before'])
before('<!-- ABOUT -->',P['fit'])
before('<!-- CONTACT -->',P['check'])
before('<!-- CONTACT -->',P['faq'])
js=open(H+'lead.js',encoding='utf8').read()
s=s.replace('</body>','<script>\n'+js+'</script>\n</body>',1)
# WhatsApp next to the phone, in the contact part
i=s.index('<div class="contact-links'); t='<a href="tel:+972524806699">'; j=s.index('</a>',s.index(t,i))+4
s=s[:j]+'''
          <a href="https://wa.me/972524806699" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.2 18.8z"/><path d="M8.5 11h7M8.5 14h4.5" stroke-linecap="round"/></svg>וואטסאפ<span class="sr-only"> (נפתח בחלון חדש)</span></a>'''+s[j:]
# the buyer pages, from the footer and the health work
f='<a href="/check/?src=he-foot">'; assert f in s
s=s.replace(f,'<a href="/he/health/">מיתוג למרפאות ולחברות רפואיות</a>\n        <a href="/he/proof/">לפני ואחרי, עם מספרים</a>\n        '+f)
# root paths
dirs='assets|js|work|shop|a11y|curb|check|about|th-site|season|credits|listd'
s=re.sub(r'((?:href|src|srcset|poster|data-src|data-m|data-ios|data-anim|data-shots|data-gallery|data-href)=")((?:%s)/)'%dirs,r'\1/\2',s)
s=s.replace('href="favicon.png"','href="/favicon.png"').replace('href="work-with-me.html','href="/work-with-me.html')
s=re.sub(r'(data-shots|data-gallery|srcset)="([^"]*)"',lambda m:m[1]+'="'+re.sub(r'(,\s*)(assets/)',r'\1/\2',m[2])+'"',s)
s=re.sub(r"(url\(['\"]?)(assets/)",r'\1/\2',s)
s=re.sub(r"(['\"`])(assets/)",r'\1/\2',s)
s=s.replace('href="/work/','hreflang="en" href="/work/')
# the header button goes to the contact part, where WhatsApp, phone, mail and calendar wait together
s,k=re.subn(r'<a href="mailto:[^"]*" class="nav-cta">','<a href="#contact" class="nav-cta">',s);assert k==1
# health leads have a Hebrew page of their own
k='</div>\n</section>';i=s.index('<!-- IN-HOUSE');j=s.index(k,i);s=s[:j]+'  <p class="hw-he reveal"><a class="btn btn-ghost" href="/he/health/">מיתוג למרפאות ולחברות רפואיות</a><span>הדפים המלאים על <bdi>VIBRANT</bdi> ועל <bdi>AposHealth</bdi> באנגלית.</span></p>\n'+s[j:]
# the last button books a call too; mail stays in the row under it
s,k=re.subn(r'<a href="mailto:[^"]*" class="btn btn-primary reveal">[^<]*</a>',CTA.replace('btn-primary"','btn-primary reveal"'),s);assert k==1
s,k=re.subn(r'\n\s*<a href="https://calendar[^"]*" target="_blank" rel="noopener"><svg.*?</a>','',s);assert k==1
s=re.sub(r'mailto:dave@3shamrocks\.com"','mailto:dave@3shamrocks.com?subject=%D7%A4%D7%A0%D7%99%D7%99%D7%94%20%D7%9E%D7%94%D7%90%D7%AA%D7%A8%20%5Bhe%5D"',s)
open(sys.argv[1],'w',encoding='utf8').write(s)
# report leftovers
body=s[s.index('<body'):s.index('<script>\n(function(){\nconst RM')]
body=re.sub(r'<(script|style|svg)\b.*?</\1>','',body,flags=re.S)
txt=set(t.strip() for t in re.findall(r'>([^<>]+)<',body) if re.search('[A-Za-z]{3}',t) and not re.search('[א-ת]',t))
al=set(t for t in re.findall(r'(?:alt|aria-label|title)="([^"]+)"',body) if re.search('[A-Za-z]{3}',t) and not re.search('[א-ת]',t))
print('EN text:',sorted(txt)); print('EN attrs:',sorted(al))
print('relative:',set(re.findall(r'(?:href|src)="(?!/|https?:|#|mailto:|tel:|data:)([^"]+)"',s)))
print(len(s))
