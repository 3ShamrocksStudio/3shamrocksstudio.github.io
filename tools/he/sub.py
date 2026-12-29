# Buyer pages in the Hebrew site's own shell: same nav, hero, motion, contact and footer as /he/.
# Run after build.py:  python3 tools/he/sub.py "index, follow"
import re,json,sys,os
sys.dont_write_bytecode=True
H=os.path.dirname(os.path.abspath(__file__))+'/';R=H+'../../';sys.path.insert(0,H)
from data import faq as FAQ
from pages import PAGES
SRC=R+(sys.argv[2] if len(sys.argv)>2 else 'he/index.html')
base=open(SRC,encoding='utf8').read()
COL=['#9b59f7','#2fb7c9','#8be36a','#ffffff']
strip=lambda t:re.sub(r'<[^>]+>','',t)
for slug,p in PAGES.items():
    s=base;u='https://3shamrocks.com/he/%s/'%slug
    m0,m1=s.index('<main id="main">'),s.index('</main>')
    M=s[m0:m1]
    B=re.split(r'(?=<!-- (?:FREE CHECK|WORK: one|BEFORE AND AFTER|IDENTITY|IN-HOUSE|WHAT FITS|ABOUT -->|QUESTIONS|CONTACT))',M)
    K={re.match(r'<!-- (\w+)',x)[1]:x for x in B[1:]};hero=B[0];chk=K['FREE'];exp=re.sub(r'  <p class="hw-he.*?</p>\n','',K['IN'],flags=re.S);contact=K['CONTACT']
    for x,y in p['hero']:
        assert x in hero,(slug,x[:60]);hero=hero.replace(x,y)
    hero=re.sub(r'<h1>.*?</h1>','<h1>'+' '.join(f'<span class="ln"><span style="--d:{.1+.12*n:.2f}s">{t}</span></span>' for n,t in enumerate(p['h1']))+'</h1>',hero,flags=re.S)
    hero=re.sub(r'(<p class="hero-sub[^>]*>).*?</p>',lambda m:m[1]+p['sub']+'</p>',hero,flags=re.S)
    hero=re.sub(r'(<p class="hero-offer[^>]*>).*?</p>',lambda m:m[1]+p['offer']+'</p>',hero,flags=re.S)
    hero=re.sub(r'(<div class="hero-actions[^>]*>).*?</div>',lambda m:m[1]+p['act']+'</div>',hero,flags=re.S)
    hero=re.sub(r'(<p class="stats[^>]*>).*?</p>',lambda m:m[1]+p['stats']+'</p>',hero,flags=re.S)
    if p.get('shots'): hero=re.sub(r'(<div class="hero-media" id="hero-media">).*?</div>',lambda m:m[1]+p['shots']+'</div>',hero,flags=re.S)
    for x,y in p.get('check',[]): assert x in chk,x; chk=chk.replace(x,y)
    if slug=='proof': chk=re.sub(r'\s*<p class="ck-own">.*?</p>','',chk,flags=re.S)
    for x,y in p.get('exp',[]): assert x in exp,x; exp=exp.replace(x,y)
    for x,y in p.get('contact',[]): assert x in contact,x; contact=contact.replace(x,y)
    q=p['faq'];fq='\n'.join(f'      <details style="--c:{COL[i%4]}"{" open" if i==0 else ""}><summary><h3>{t}</h3></summary><p>{x}</p></details>' for i,(t,x) in enumerate(q))
    faq=f'''<!-- QUESTIONS -->
<section id="faq" aria-labelledby="fq-h">
  <div class="wrap">
    <div><h2 id="fq-h" class="reveal">{p["faqh"]}</h2>
      <p class="lede reveal">יש לכם שאלה אחרת? אני קורא ועונה בעצמי.</p>
      <p class="fq-ask reveal"><a class="btn btn-ghost" href="mailto:dave@3shamrocks.com?subject={p["ask"]}">שאלו אותי</a></p></div>
    <div>
{fq}
    </div>
  </div>
</section>

'''
    parts={'proof':p.get('proof',''),'exp':exp,'check':chk,'faq':faq,**p.get('own',{})}
    body=hero+'\n\n'.join(parts[n] for n in p['order'])+'\n'+contact
    s=s[:m0]+body+s[m1:]
    # head
    s=re.sub(r'<title>.*?</title>',f'<title>{p["title"]}</title>',s,1)
    s=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m[1]+p['desc'],s,1)
    s=s.replace('<link rel="canonical" href="https://3shamrocks.com/he/">',f'<link rel="canonical" href="{u}">')
    s=re.sub(r'<link rel="alternate" hreflang[^>]*>\n','',s)
    s=re.sub(r'(<meta name="robots" content=")[^"]*',lambda m:m[1]+sys.argv[1],s,1)
    s=re.sub(r'(<meta property="og:title" content=")[^"]*',lambda m:m[1]+p['title'],s,1)
    s=re.sub(r'(<meta property="og:description" content=")[^"]*',lambda m:m[1]+p['desc'],s,1)
    s=s.replace('<meta property="og:url" content="https://3shamrocks.com/he/">',f'<meta property="og:url" content="{u}">')
    org={"@type":"ProfessionalService","@id":"https://3shamrocks.com/#studio","name":"3Shamrocks Studio","url":"https://3shamrocks.com/","telephone":"+972-52-480-6699","email":"dave@3shamrocks.com","address":{"@type":"PostalAddress","addressLocality":"מודיעין","addressCountry":"IL"},"founder":{"@type":"Person","name":"דייב מרקוביץ׳","sameAs":"https://www.linkedin.com/in/davemarkovich/"}}
    ld={"@context":"https://schema.org","@graph":[org,{"@type":"WebPage","@id":u,"url":u,"name":p['title'],"description":p['desc'],"inLanguage":"he","about":{"@id":"https://3shamrocks.com/#studio"},"dateModified":p['date'],"author":{"@type":"Person","name":"דייב מרקוביץ׳"}},
      {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"3Shamrocks Studio","item":"https://3shamrocks.com/he/"},{"@type":"ListItem","position":2,"name":p['crumb'],"item":u}]},
      {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":t,"acceptedAnswer":{"@type":"Answer","text":strip(x)}} for t,x in q]}]+p.get('ld',[])}
    s=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda m:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',s,1,flags=re.S)
    # links that live on /he/
    ids=set(re.findall(r'\bid="([\w-]+)"',s[s.index('<main'):]))
    s=re.sub(r'href="#([\w-]+)"',lambda m:m[0] if (m[1] in ids or m[1][:2] in('i-','s-','ct')) else f'href="/he/#{m[1]}"',s)
    s=s.replace('hreflang="en">English</a>','hreflang="en">English</a>')
    s=s.replace('%5Bhe%5D',f'%5Bhe-{p["tag"]}%5D').replace('%5Bhe-end%5D',f'%5Bhe-{p["tag"]}-end%5D').replace('[he-check]',f'[he-{p["tag"]}-check]').replace('src=he-',f'src=he-{p["tag"]}-')
    s=s.replace('<!-- Generated from /index.html (English) by /tools/he/build.py: change the English page or tools/he/, then build again. -->','<!-- Generated by /tools/he/sub.py in the shell of /he/: change tools/he/pages.py, then build again. -->')
    os.makedirs(R+'he/'+slug,exist_ok=True)
    open(R+f'he/{slug}/index.html','w',encoding='utf8').write(s);print(slug,len(s),'left links to /he/#:',sorted(set(re.findall(r'href="/he/#([\w-]+)"',s))))
