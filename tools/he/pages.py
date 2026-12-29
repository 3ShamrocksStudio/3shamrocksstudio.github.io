# Words and numbers of the Hebrew buyer pages. Every number has its source beside it on the page.
from urllib.parse import quote
CTA='<a href="https://calendar.google.com/calendar/appointments/schedules/AcZssZ082tbTMiwsAj5xoI3Y_H-md2nrQuqJFtpCaqk_5RIBLkznaqUv_up2mvCzU0ah2wFCivR1Beo1" target="_blank" rel="noopener" class="btn btn-primary">קבעו שיחה של 30 דקות<span class="sr-only"> (נפתח בחלון חדש)</span></a>'
HCP='https://www.hcplive.com/view/stool-diary-app-aids-vibrating-capsule-compliance-efficacy-chronic-constipation'
PSI='https://pagespeed.web.dev/analysis/'
HOL=('<b>TIME 2023</b>המצאות השנה','<b>TIME 2023</b>המצאות השנה')
def vib(act): return f'''<!-- PROOF: VIBRANT -->
<section class="pf" id="proof" aria-labelledby="pf-h">
  <div class="wrap">
    <div>
      <h2 id="pf-h" class="reveal">מי שהשתמש באפליקציה חזר יותר</h2>
      <p class="lede reveal">68% מהמטופלים שהשתמשו באפליקציית <bdi>VIBRANT</bdi> הזמינו טיפול נוסף, לעומת 34% מאלה שלא השתמשו בה. עיצבתי את האפליקציה ואת המותג, לא את הקפסולה.</p>
      <p class="pf-src reveal">המחקר כלל 1,075 מטופלים והוצג בכנס <bdi>ACG 2024</bdi>. <a href="{HCP}" target="_blank" rel="noopener">לכתבה ב-<bdi>HCPLive</bdi>, באנגלית<span class="sr-only"> (נפתח בחלון חדש)</span></a>. המחקר מראה קשר בין השימוש להזמנה, ולא מוכיח שהאפליקציה היא הסיבה.</p>
      {act}
    </div>
    <div class="pf-bars reveal" role="img" aria-label="הזמינו טיפול נוסף: 68% עם האפליקציה, 34% בלי האפליקציה">
      <div class="pf-row" style="--c:#8be36a;--v:68%" aria-hidden="true"><b><bdi>68%</bdi><small>השתמשו באפליקציה<br>והזמינו טיפול נוסף</small></b><i></i></div>
      <div class="pf-row" style="--c:#2fb7c9;--v:34%" aria-hidden="true"><b><bdi>34%</bdi><small>לא השתמשו באפליקציה<br>והזמינו טיפול נוסף</small></b><i></i></div>
    </div>
  </div>
</section>'''
VB_SHOTS='''
            <img class="cur" src="/assets/work/vibrant/play/home.webp" alt="אפליקציית VIBRANT, מסך הבית עם מצב השבוע ולוח הטיפול" data-b="0" width="720" height="1456">
            <img data-src="/assets/work/vibrant/play/calendar.webp" alt="אפליקציית VIBRANT, יומן הקפסולות והדיווחים" data-b="1">
          '''
ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>'
def row(c,name,url,what,k,b,a,bl,al): return f'''      <li class="reveal" style="--c:{c}"><div><h3>{name}</h3><p>{what}</p></div>
        <div class="sc-n"><s><span class="sr-only">לפני: </span><bdi>{b}</bdi></s>{ARROW}<b><span class="sr-only">אחרי: </span><bdi>{a}</bdi></b></div>
        <div class="sc-l">{k}<br><a href="{PSI}{bl}?form_factor=mobile" target="_blank" rel="noopener">הדוח שלפני<span class="sr-only">, {name} (נפתח בחלון חדש)</span></a> ו<a href="{PSI}{al}?form_factor=mobile" target="_blank" rel="noopener">הדוח שאחרי<span class="sr-only">, {name} (נפתח בחלון חדש)</span></a><br><a href="{PSI.rstrip('/')}?url={quote('https://3shamrocks.com'+url,safe='')}" target="_blank" rel="noopener">הריצו שוב עכשיו<span class="sr-only">, {name} (נפתח בחלון חדש)</span></a></div></li>'''
ROWS=[
('#9b59f7','דף הפרויקטים הרפואיים','/work/healthtech.html','לשוניות שקורא מסך לא הבין. נתתי לכל אחת שם ותפקיד בקוד.','נגישות, בטלפון','87','100','https-3shamrocks-com-work-healthtech-html/7z308vrjm4woybp6f83slm','https-3shamrocks-com-work-healthtech-html/38g3qunqk393yj6kuuduq5'),
('#2fb7c9','דף הבית','/','הכותרת חיכתה לגופנים. עכשיו התוכן הראשי מופיע אחרי 1.7 שניות במקום 3.9.','מהירות, בטלפון. לפני התיקון 84 עד 93, אחריו 99 עד 100','84','100','https-3shamrocks-com/ldwshngfln1j46knxu2mzv','https-3shamrocks-com/9ju2y7m990tcp5wx03vmw2'),
('#ffd12e','דף הפרויקט של SH&#10017;MER','/work/shomer.html','הרשימות והלשוניות נבנו בקוד בצורה שקורא מסך לא הבין. בניתי אותן מחדש.','נגישות, בטלפון','82','100','https-3shamrocks-com-work-shomer-html/47yxq2ry3g46grjpqjhz3m','https-3shamrocks-com-work-shomer-html/3dpd5ihjibmkpv4zaybdt9'),
('#8be36a','המדריך של Listd','/listd/guide/guide.html','הכותרות היו בסדר לא נכון ולא היה אזור תוכן ראשי.','נגישות, בטלפון','93','100','https-3shamrocks-com-listd-guide-guide-html/ui2gr2dj3kmub56z07a301','https-3shamrocks-com-listd-guide-guide-html/4monveghrzn5kz305e9ze5'),
('#ffffff','Curb, בדיקת נגישות באנגלית','/curb/','שורת טקסט אחת הייתה חלשה מדי על הרקע.','נגישות, בטלפון','97','100','https-3shamrocks-com-curb/axu24s30ns59fp0fshf4t9','https-3shamrocks-com-curb/sm0pbcyfsvwsroqnvh3vid'),
]
ALL=[('דף הבית באנגלית','/'),('דף הבית בעברית','/he/'),('על הסטודיו','/about/'),('החנות','/shop/'),('Launch Sprint','/sprint/'),('Listd','/listd/'),('Curb','/curb/'),('בדיקת עסק','/check/'),('בדיקת נגישות','/a11y/'),('הנגשת אתר','/a11y/fix/'),('עבודות רפואיות','/work/healthtech.html'),('מיתוג למרפאות','/he/health/'),('המדריך של Listd','/listd/guide/guide.html'),('Chore Royale','/work/chore-royale.html'),('LickPick','/work/lickpick.html'),('SH&#10017;MER','/work/shomer.html')]
SITES='''<!-- SITES: before and after -->
<section id="sites" aria-labelledby="st-h">
  <div class="wrap">
    <h2 id="st-h" class="reveal">מה תיקנתי אצלי</h2>
    <p class="lede reveal">כל השורות נבדקו ב-<bdi>Google PageSpeed</bdi> ב-23 בדצמבר 2026, לפני התיקון ואחריו. אפשר לפתוח את הדוחות ולהריץ את הבדיקה שוב.</p>
    <ul class="sc">
'''+'\n'.join(row(*r) for r in ROWS)+'''
    </ul>
    <h3 class="reveal" style="margin-top:56px;font-size:clamp(24px,2.6vw,34px)">100 מתוך 100 בנגישות, בטלפון ובמחשב</h3>
    <p class="lede reveal">אלה הציונים של גוגל לכל אחד מהעמודים האלה. לחיצה מריצה את הבדיקה מחדש.</p>
    <ul class="all100 reveal">
'''+'\n'.join(f'      <li><a href="{PSI.rstrip("/")}?url={quote("https://3shamrocks.com"+u,safe="")}" target="_blank" rel="noopener"><b>100</b>{n}<span class="sr-only"> (נפתח בחלון חדש)</span></a></li>' for n,u in ALL)+'''
    </ul>
  </div>
</section>'''
HOW='''<!-- HOW: repeat the test -->
<section id="how" aria-labelledby="hw-h">
  <div class="wrap">
    <h2 id="hw-h" class="reveal">בדקו אותי, ואז את עצמכם</h2>
    <ol class="how">
      <li class="reveal" style="--c:#9b59f7"><b>פותחים</b>את <a class="lk" href="https://pagespeed.web.dev/" target="_blank" rel="noopener"><bdi>PageSpeed Insights</bdi><span class="sr-only"> (נפתח בחלון חדש)</span></a>, הבדיקה החינמית של גוגל.</li>
      <li class="reveal" style="--c:#2fb7c9"><b>מדביקים</b>כתובת של אחד העמודים שלי, או של האתר שלכם, ומחכים כחצי דקה.</li>
      <li class="reveal" style="--c:#8be36a"><b>משווים</b>ארבעה ציונים: מהירות, נגישות, שיטות עבודה ו-<bdi>SEO</bdi>. המהירות זזה בכמה נקודות מריצה לריצה.</li>
    </ol>
  </div>
</section>'''
GET='''<!-- WHAT A CLINIC GETS -->
<section id="get" aria-labelledby="gt-h">
  <div class="wrap">
    <h2 id="gt-h" class="reveal">מה אני עושה למרפאות ולחברות רפואיות</h2>
    <div class="get">
      <article class="reveal" style="--c:#9b59f7"><svg aria-hidden="true"><use href="#i-brand"/></svg><h3>מותג מקצועי ואנושי</h3><p>שם, לוגו, צבעים ושפה אחת, מהשלט והטפסים ועד האתר. המטופל מזהה אתכם בכל מקום.</p></article>
      <article class="reveal" style="--c:#2fb7c9"><svg aria-hidden="true"><use href="#i-app"/></svg><h3>אתר שעונה לפני שמתקשרים</h3><p>מי מטפל, במה, איפה ומה קורה בביקור הראשון, ודרך אחת ברורה לקבוע תור.</p></article>
      <article class="reveal" style="--c:#8be36a"><svg aria-hidden="true"><use href="#i-launch"/></svg><h3>אפליקציה שמלווה את הטיפול</h3><p>תזכורות, מעקב ודיווח שמבינים בלי הסבר, כמו באפליקציה שעיצבתי ל-<bdi>VIBRANT</bdi>.</p></article>
      <article class="reveal" style="--c:#ffffff"><svg aria-hidden="true"><use href="#i-system"/></svg><h3>נגישות בקוד, לפי ת״י 5568</h3><p>כותרות, טפסים, ניגודיות ומקלדת, מתוקנים באתר עצמו ובלי תוסף. <a class="lk" href="/a11y/fix/?src=he-health">כך עובדת הנגשה בשבוע</a></p></article>
    </div>
  </div>
</section>'''
PAGES={
'health':dict(tag='health',date='2026-12-29',crumb='מיתוג לעולם הרפואי',
 title='מיתוג ועיצוב למרפאות ולחברות רפואיות | 3Shamrocks Studio',
 desc='מיתוג, אתרים ואפליקציות למרפאות, לרופאים ולחברות מכשור רפואי. אני דייב מרקוביץ׳, עיצבתי את האפליקציה והמותג של VIBRANT והובלתי את המותג של AposHealth. קובעים שיחה של 30 דקות ישר מהעמוד.',
 h1=['מיתוג ועיצוב','למרפאות ולחברות','רפואיות'],
 sub='אני דייב מרקוביץ׳. 10 שנים עיצבתי בעולם הרפואי, מתוך החברות עצמן: האפליקציה והמותג של <bdi>VIBRANT</bdi>, והמותג ושיווק המוצר של <bdi>AposHealth</bdi>. היום אני עושה את זה גם למרפאות ולרופאים.',
 offer='<b>למי זה מתאים:</b> מרפאות פרטיות, רופאים, חברות מכשור רפואי וסטארטאפים בתחום הבריאות.',
 act='\n        '+CTA+'\n        <a href="#experience" class="btn btn-ghost">לעבודות הרפואיות</a>\n        <a href="/he/#fit" class="hero-fit">מה מתאים לכם? 3 שאלות</a>\n      ',
 stats='במסך: אפליקציית <bdi>VIBRANT</bdi>, מתוך <bdi>Google Play</bdi>. הקפסולה עצמה נבחרה לאחת מהמצאות השנה של <bdi>TIME</bdi> ל-2023.',
 shots=VB_SHOTS,hero=[HOL],
 exp=[('מותג ומוצר בעולם הרפואי','העבודה שלי בתוך שתי חברות רפואיות')],
 check=[('עד כמה האתר שלכם נגיש?','עד כמה אתר המרפאה שלכם נגיש?')],
 contact=[('יש לכם משהו ששווה לבנות?','בואו נדבר על המרפאה שלכם'),('ספרו לי על הרעיון או על העסק. אגיד לכם בכנות אם זה יכול לעבוד, כמה זמן זה ייקח ואיך הייתי בונה את זה.','ספרו לי במה אתם מטפלים ומה לא עובד היום. אגיד לכם בכנות מה הייתי משנה קודם, וכמה זמן זה ייקח.')],
 proof=vib('<p class="pf-act reveal"><a class="btn btn-ghost" href="/work/healthtech.html#vibrant" hreflang="en"><span>כל העבודה על <bdi>VIBRANT</bdi>, באנגלית</span></a></p>'),
 own={'get':GET},order=['proof','exp','get','check','faq'],
 faqh='שאלות ממרפאות ומחברות רפואיות',ask=quote('שאלה לסטודיו [he-health-faq]'),
 faq=[
 ('מה חשוב במיתוג של מרפאה?','קודם כול ביטחון. מי שמחפש טיפול רוצה לדעת מי מטפל בו, במה, איפה ומה קורה בביקור הראשון. אני מתחיל מהתשובות האלה, ואז מעצב להן שם, שפה, צבעים ודפים שקל להבין.'),
 ('עבדת עם חברות מכשור רפואי?','כן, בתוך שתיים. ב-<bdi>VIBRANT</bdi> עיצבתי את האפליקציה למטופלים ואת כל המותג. ב-<bdi>AposHealth</bdi> הובלתי את המותג ואת שיווק המוצר: ספר מותג, איורים, אתר, אריזות וביתני תערוכות.'),
 ('אפשר לשפר רק את האתר, בלי להחליף לוגו?','כן. הרבה פעמים מספיק לסדר את דף הבית, את דפי הטיפולים ואת הדרך לקבוע תור. אם הלוגו עובד, משאירים אותו.'),
 ('אתר של מרפאה חייב להיות נגיש?','אתר שמציג שירות לציבור צריך בדרך כלל לעמוד בת״י 5568 ברמה <bdi>AA</bdi>, ויש פטורים, למשל לעוסק פטור. ריכזתי את הכללים עם מקורות ב<a class="lk" href="/a11y/website-accessibility-law-israel.html">מדריך על חוק הנגישות</a>. זה מידע כללי ולא ייעוץ משפטי.'),
 ('כמה זה עולה?','המחיר קבוע ונסגר בכתב לפני שמתחילים, לפי מה שהמרפאה צריכה. הבדיקה הראשונה של האתר בחינם.')],
 ld=[{"@type":"Service","name":"מיתוג ועיצוב למרפאות ולחברות רפואיות","serviceType":"מיתוג, עיצוב אתרים ועיצוב אפליקציות לתחום הבריאות","provider":{"@id":"https://3shamrocks.com/#studio"},"areaServed":"IL","audience":{"@type":"BusinessAudience","audienceType":"מרפאות, רופאים וחברות מכשור רפואי"},"url":"https://3shamrocks.com/he/health/"}]),
'proof':dict(tag='proof',date='2026-12-29',crumb='הוכחות',
 title='לפני ואחרי: מה תיקנתי באתרים שלי | 3Shamrocks Studio',
 desc='לפני שאני מציע לכם תיקון, הוא עובד אצלי. תוצאות Google PageSpeed לפני ואחרי, עם תאריך וקישור לכל דוח, והנתון של אפליקציית VIBRANT עם המקור.',
 h1=['קודם בדקתי','את האתרים','שלי'],
 sub='אני דייב מרקוביץ׳, מ-<bdi>3Shamrocks Studio</bdi>. לפני שאני מציע לכם תיקון, הוא עובד אצלי. כאן יש תוצאות מבדיקות של אחרים, עם תאריך, מקור ודרך לבדוק אותי.',
 offer='<b>הכלל שלי:</b> רק מספרים שאפשר לבדוק לבד, וכתוב לידם מה הם לא מוכיחים.',
 act='\n        '+CTA+'\n        <a href="#sites" class="btn btn-ghost">ראו מה השתנה</a>\n        <a href="#how" class="hero-fit">איך בודקים אותי</a>\n      ',
 stats='10 שנים בעולם הרפואי, 7 מוצרים בסטודיו, ובדיקה אחת שכל אחד יכול להריץ: <bdi>Google PageSpeed</bdi>.',
 hero=[HOL],proof=vib(''),own={'sites':SITES,'how':HOW},order=['proof','sites','how','check','faq'],
 contact=[('יש לכם משהו ששווה לבנות?','רוצים ״אחרי״ משלכם?'),('ספרו לי על הרעיון או על העסק. אגיד לכם בכנות אם זה יכול לעבוד, כמה זמן זה ייקח ואיך הייתי בונה את זה.','קבעו שיחה ונעבור יחד על האתר שלכם. אגיד לכם מה הייתי מתקן קודם, ומה זה דורש.')],
 faqh='שאלות על המספרים',ask=quote('שאלה על המספרים [he-proof-faq]'),
 faq=[
 ('ציון 100 אומר שהאתר נגיש לגמרי?','לא. בדיקה אוטומטית מוצאת רק חלק מהבעיות. אחריה צריך לעבור על האתר עם מקלדת ועם קורא מסך, וזה חלק מכל הנגשה שאני עושה.'),
 ('הציון ישתנה אם אריץ את הבדיקה שוב?','כן, המהירות זזה בכמה נקודות מריצה לריצה, לפי העומס והרשת. לכן יש ליד כל שורה תאריך וקישור לדוח עצמו.'),
 ('גם האתר שלי יגיע לציונים האלה?','תלוי במה הוא בנוי. במערכות סגורות יש דברים שאי אפשר לשנות. אחרי הבדיקה אגיד לכם מה אפשר לתקן אצלכם, לפני שמחליטים.'),
 ('האפליקציה היא הסיבה ל-68%?','המחקר לא מוכיח את זה. ייתכן שמי שמוריד אפליקציה גם מתמיד יותר מלכתחילה. לכן אני כותב שיש קשר, ולא סיבה.')]),
}
