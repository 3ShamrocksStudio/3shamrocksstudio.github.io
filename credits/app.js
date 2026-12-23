// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
(()=>{
const ASSET={logo:'/assets/studio/3shamrocks.png',logoBlack:'/assets/studio/3shamrocks_black.png',mini:'/credits/minime.webp'},REC=null;
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
const T={
he:{dir:'rtl',other:'English',how:'איך זה עובד',home:'לדף הפתיחה',
 title:'קרדיטים לתיקון האתר | 3Shamrocks',
 strip:'תצוגה פרטית לפני פתיחה.',stripPay:'התשלום עוד לא פתוח.',stripRec:'הבדיקה החיה לא מחוברת כאן, אז אפשר לעבור על דוגמה מוקלטת אמיתית.',
 h1:'30 קרדיטים מתנה לתיקון האתר שלכם',
 lede:'כתבו את כתובת האתר. אבדוק את הדף, אראה מה עובד ומה חסר, ואכין תיקונים שאפשר להעתיק לאתר. תיקון מוכן עולה 4 קרדיטים.',
 addr:'כתובת האתר',go:'לבדוק את האתר',ph:'example.co.il',free1:'הבדיקה הראשונה בחינם, בלי סיסמה ובלי כרטיס אשראי.',
 back:'לחזור לכרטיסייה שלי',mine:'האתרים בכרטיסייה',haveCode:'יש לי קוד כרטיסייה',codeLbl:'קוד הכרטיסייה',open:'לפתוח',
 recBtn:'לעבור על הדוגמה',
 card:'הכרטיסייה שלכם',cr:'קרדיטים',cr1:'קרדיט אחד',
 cardHero:'מתנה לכל אתר חדש',cardHeroS:'כל קרדיט הוא ניקוב אחד בכרטיסייה.',cardS:'נשארו בכרטיסייה',more:n=>`ועוד ${n} מעבר לכרטיסייה הזו`,used:n=>n===1?'ניקבתם קרדיט אחד':`ניקבתם ${n} קרדיטים`,
 buyH:'כל ניקוב קונה משהו שאפשר לשים באתר',buyL:'התיקון נכתב לדף שלכם, עם המילים של העסק. מעתיקים אותו לאתר או שולחים למי שבנה אותו. עוד לפני שמשנים משהו באתר, רואים את הציון החדש על עותק של הדף.',
 buyL2:'אני לא נוגע באתר שלכם ולא מבקש סיסמה אליו.',
 menu:[[0,'לבדוק שוב דף שכבר בדקתם','כמה פעמים שרוצים'],[4,'תיקון מוכן','תיאורים לתמונות, שמות לכפתורים, טלפון שמחייג, כרטיס עסק לגוגל ול-AI'],[2,'אותו תיקון בדף נוסף','או בדיקה של דף נוסף באתר'],[5,'שם, תיאור וכותרת לגוגל','שלוש שורות חדשות מתוך הטקסט של הדף'],[3,'השוואה לעסק אחר','נפתחת אחרי שני תיקונים'],[10,'טיוטה להצהרת נגישות','מלאה לפי הבדיקה, מוכנה להשלמה ולבדיקה שלכם']],
 freeW:'חינם',
 priceH:'אתר קטן משלם פחות מאתר גדול',priceL:'המחיר נקבע לפי מספר הדפים. הזיזו לגודל של האתר שלכם.',priceReal:(n,h)=>`מצאתי ${n===1?'דף אחד':n+' דפים'} ב-${h}. אפשר לשנות אם ספרתי יותר מדי.`,
 pagesL:'דפים באתר',mathF:(t,n,g)=>`ההערכה: ${n===1?'דף אחד':n+' דפים'} הם בערך ${t} קרדיטים, כולל טיוטה להצהרת נגישות. ${g} הראשונים עליי.`,mathG:(t,n,g)=>`ההערכה: ${n===1?'דף אחד':n+' דפים'} הם בערך ${t} קרדיטים, כולל טיוטה להצהרת נגישות. ${g} כבר בכרטיסייה שלכם.`,mathHow:'איך חישבתי',mathHowT:'דף ראשון: ארבעה תיקונים ושלוש שורות לגוגל, 21 קרדיטים. כל דף נוסף: בדיקה, שורות לגוגל ושני תיקונים חוזרים, 11 קרדיטים. הצהרת נגישות אחת לאתר: 10. תיקון בתבנית של האתר מתקן הרבה פעמים את כל הדפים בבת אחת, ואז תצטרכו פחות.',
 packT:(k,c)=>k===1?`כרטיסייה של ${c} קרדיטים`:`${k} כרטיסיות, ${c} קרדיטים יחד`,once:'תשלום אחד, כולל מע״מ',never:'הקרדיטים שקניתם לא פגים.',buy:(c,p)=>`לקנות ${c} קרדיטים ב-₪${p}`,
 enough:'30 הקרדיטים שלכם מספיקים לדף הזה',enoughS:'אין צורך לקנות. חזרו לכאן כשתרצו לטפל בעוד דפים.',
 monT:'חודשי, לאתר שמתעדכן',monA:'₪39 לחודש',monS:'40 קרדיטים בכל חודש: בערך שלושה דפים חדשים מטופלים. מה שלא נוצל נשמר. מבטלים מתי שרוצים והקרדיטים נשארים.',
 stT:'לסטודיו או לפרילנסר עם כמה אתרים',stA:'₪290 לחודש',stS:'400 קרדיטים בכל חודש, מספיק לכ-10 אתרים של לקוחות, עם דוח לפני ואחרי שנושא את השם שלכם. יש גם 1,000 קרדיטים ב-₪590.',
 handT:'שאני אעשה את זה בשבילכם',handA:p=>p?`₪${p} + מע״מ`:'לפי האתר',handS:'דייב מרקוביץ׳, 3Shamrocks Studio. אני מכניס את התיקונים לאתר בעצמי, בודק כל דף, ומכין הצהרת נגישות.',handL:'לכתוב לי',
 monB:'לבחור חודשי',stB:'לבחור סטודיו',closed:'התשלום עוד לא פתוח בתצוגה הזו. ברגע שייפתח, הקנייה תהיה כאן, והקרדיטים ייכנסו לכרטיסייה מיד.',
 whyH:'האתר משתנה, והכרטיסייה מתמלאת',whyL:'אין כאן ספירת ימים ואין לחץ. חוזרים כשיש סיבה.',
 days:['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'],daysF:['יום ראשון','יום שני','יום שלישי','יום רביעי','יום חמישי','יום שישי','שבת'],plus5:'5 מתנה',today:'היום',
 why:[['5 קרדיטים בכל שבוע','נכנסים מיום ראשון והלאה והם נכנסים לכרטיסייה, עד 30.'],['קרדיט חוזר על כל תיקון שעלה לאתר','בודקים שוב בחינם. אם התיקון נמצא בדף החי, קרדיט אחד חוזר.'],['עדכנתם את האתר, בדקו שוב','תמונה חדשה בלי תיאור או טופס שנשבר מופיעים מיד בבדיקה.'],['ככל שמתקנים, נפתח עוד','אחרי שני תיקונים נפתחת השוואה לעסק אחר. אחרי ארבעה, דוח לפני ואחרי.']],
 rulesH:'הכללים, פשוט וברור',rules:[['lock','קרדיטים ששילמתם עליהם לא פגים','גם אם מבטלים את החודשי. קרדיטי המתנה של השבוע נעצרים ב-30.'],['back','מתחרטים? מחזירים','14 יום על קרדיטים שלא נוצלו. את החודשי מבטלים לבד באינטרנט, בלי שיחה ובלי הסברים.'],['eye','מה נקרא ולאן זה הולך','רק דפים שכבר פתוחים לכולם. הטקסט של הדף נשלח ל-Gemini של Google כדי לכתוב את התיקון, ו-Google עשויה להשתמש בו לשיפור המוצרים שלה. אל תבדקו דף עם מידע אישי.'],['hand','מה הציון לא אומר','זו בדיקה אוטומטית. היא לא מבטיחה מקום בגוגל, והיא לא אישור נגישות או ייעוץ משפטי.']],
 foot:'דייב מרקוביץ׳, 3Shamrocks Studio',
 // workspace
 wait:['קורא את הדף','בודק נגישות, גוגל, יצירת קשר ורושם ראשון','סופר את הדפים באתר'],waitF:['כותב את התיקון לדף שלכם','בודק אותו על עותק של הדף','עוד רגע, הכתיבה לוקחת עד דקה'],
 checked:'נבדק',score:'הציון של הדף',of:'מתוך 100',withF:n=>`עם התיקונים שהכנתם הוא יגיע ל-${n}.`,scoreL:s=>s>=90?'דף חזק. נשארו דברים קטנים.':s>=75?'בסיס טוב. כמה תיקונים יעשו הבדל.':s>=55?'יש מה לשפר, ורוב הדברים קטנים.':'הרבה דברים חסרים, וזה גם המקום שבו רואים שיפור מהר.',
 met:{access:'נוח לכולם',found:'נמצאים בגוגל וב-AI',leads:'קל ליצור קשר',look:'רושם ראשון'},metH:{access:'נגישות: תמונות, כפתורים, טפסים, צבעים',found:'שם, תיאור, כותרת וכרטיס עסק',leads:'טלפון, וואטסאפ, טופס',look:'טלפון נייד, שיתוף, סמל, שנה'},
 okOf:(a,b)=>`${a} מתוך ${b} תקינים`,
 nextH:'הניקוב הבא ששווה הכי הרבה',gain:n=>`בערך ${n}+`,gainS:'לציון של הדף',gain0:'לא משנה את הציון, אבל עוזר לגולשים',fixB:'להכין את התיקון',afterB:n=>`יישארו לכם ${n}`,
 moreH:'עוד תיקונים מוכנים לדף הזה',readyH:'התיקונים שלכם',readyL:'שלחו אותם למי שבנה את האתר, או הדביקו בעצמכם. אחר כך בדקו שוב, בחינם.',
 places:n=>n===1?'מקום אחד':`${n} מקומות`,proof:'הציון על עותק של הדף',live:'נמצא באתר החי',back1:'קיבלתם קרדיט בחזרה',
 before:'לפני',after:'אחרי',empty:'חסר',deco:'קישוט, קורא מסך מדלג עליו',noName:'בלי שם',code:'הקוד להעתקה',copyMsg:'להעתיק הודעה לבונה האתר',copyAll:'להעתיק את כל התיקונים בהודעה אחת',copied:'הועתק. אפשר להדביק במייל או בוואטסאפ.',copyFail:'ההעתקה נחסמה כאן. סמנו את הטקסט והעתיקו.',recheck:'העליתם לאתר? לבדוק שוב, חינם',andMore:n=>`ועוד ${n} בתוך ההודעה`,
 headIn:'בתוך ה-head של הדף',onTag:'במקום התגית הקיימת',
 handH:'אלה צריכים יד של אדם',handL2:'אין להם תיקון אוטומטי הוגן, אז אני לא מוכר אותם בקרדיטים. הנה מה לעשות.',
 pagesH:'הדפים הבאים באתר',pagesS:'בדיקה של דף נוסף עולה 2 קרדיטים. תיקון שכבר קניתם עולה בו 2 במקום 4.',chk:'לבדוק',pageHere:'זה הדף שפתוח',allPages:'כל הדפים',
 cmpH:'איך אתם ליד עסק אחר',cmpLock:n=>n===1?'נפתח אחרי עוד תיקון אחד.':`נפתח אחרי עוד ${n} תיקונים.`,cmpL:'כתבו כתובת של עסק אחר בתחום. אבדוק את הדף הפתוח שלו באותה בדיקה.',cmpB:'להשוות',cmpYou:'אתם',cmpHas:'יש להם ואין לכם:',cmpNone:'אין להם משהו מהרשימה שחסר אצלכם.',
 repH:'דוח לפני ואחרי',repL:'דף אחד עם הציונים והתיקונים, מוכן לשלוח ללקוח או לשותף.',repB:'לפתוח את הדוח',repBy:'השם שיופיע על הדוח',repPrint:'להדפיס או לשמור כ-PDF',repCopy:'להעתיק כטקסט',repT:h=>`מה השתפר ב-${h}`,repFirst:'בבדיקה הראשונה',repNow:'היום באתר החי',repWith:'עם התיקונים המוכנים',repFix:'תיקון',repState:'מצב',repLive:'באתר החי',repReady:'מוכן להעלאה',repProg:'בדיקה אוטומטית. לא אישור נגישות ולא ייעוץ משפטי.',
 retH:'שמרו את הכרטיסייה',retL:'אין סיסמה. הקוד הזה פותח את הכרטיסייה מכל מכשיר, אז שמרו אותו במקום פרטי.',retB:'להעתיק את הקוד',
 outH:n=>`לתיקון הבא חסרים ${n===1?'קרדיט אחד':n+' קרדיטים'}`,outL:'אפשר לחכות ליום ראשון ולקבל 5, להעלות תיקון ולקבל קרדיט בחזרה, או להמשיך עכשיו.',outB:'למחיר לפי הגודל של האתר',
 allH:'כל התיקונים המוכנים לדף הזה אצלכם',allL:'העלו אותם לאתר ובדקו שוב. אחר כך עברו לדף הבא.',
 newSite:'לבדוק אתר אחר',priceNav:'מחיר',
 stmtL:'שלושה פרטים והטיוטה מוכנה. בודקים אותה ומשלימים מה שחסר לפני שמפרסמים.',who:'שם איש הקשר לנגישות',phone:'טלפון',email:'מייל',stmtB:'להכין טיוטה',stmtHe:'הטיוטה בעברית',stmtEn:'הטיוטה באנגלית',
 wait1:'רגע',weekGot:n=>`נכנסו ${n} קרדיטים של השבוע.`,backGot:n=>n===1?'תיקון אחד נמצא באתר החי. קרדיט אחד חזר לכרטיסייה.':`${n} תיקונים נמצאו באתר החי. ${n} קרדיטים חזרו לכרטיסייה.`,same:'הדף נבדק שוב. עדיין לא מצאתי בו את התיקונים, אז אין קרדיט בחזרה הפעם.',up:(a,b)=>`הציון החי עלה מ-${a} ל-${b}.`,
 tour:[['.score','זה הציון של הדף היום. ארבעה פסים מראים איפה חזק ואיפה חסר.'],['#next','כאן מחכה התיקון ששווה הכי הרבה. לוחצים, והוא נכתב לדף שלכם.'],['.dock','אלה הקרדיטים שלכם. כל תיקון מנקב כמה. בכל שבוע נכנסים עוד 5.'],['#price','כשהכרטיסייה נגמרת, כאן המחיר לפי הגודל של האתר.']],tourN:'הבא',tourE:'הבנתי',tourS:'לדלג',tourTry:'אפשר גם לנסות: כתבו כתובת ולחצו על הכפתור הירוק.',
 err:{address:'הכתובת לא נראית תקינה. נסו לכתוב אותה כך: example.co.il',dns_failed:'לא מצאתי אתר בכתובת הזו. בדקו שאין שגיאת כתיב.',timeout:'האתר לא ענה תוך 12 שניות. נסו שוב בעוד רגע.',no_answer:'האתר לא ענה. נסו שוב בעוד רגע.',blocked:'האתר חוסם בדיקות אוטומטיות. לא ירדו קרדיטים. אפשר לנסות דף אחר.',status:'הדף הזה לא קיים או החזיר שגיאה. נסו את דף הבית.',not_a_page:'זה קובץ ולא דף אינטרנט. נסו את דף הבית.',unreadable:'כמעט אין טקסט בקוד של הדף, אז אין לי מה לבדוק בהגינות. לא ירדו קרדיטים. נסו דף אחר.',too_many:'הגעתם למספר הבדיקות של היום. אפשר להמשיך מחר.',credits:'אין מספיק קרדיטים לפעולה הזו.',key:'הקוד הזה לא מוכר. בדקו שהעתקתם את כולו.',check_first:'בדקו קודם את הדף, ואז אפשר לתקן אותו.',nothing:'הבעיה הזו כבר לא נמצאת בדף, אז אין מה לתקן. לא ירדו קרדיטים.',busy:'הכותב עמוס כרגע. לא ירדו קרדיטים. נסו שוב בעוד כמה דקות.',unsure:'אין מספיק מידע בדף כדי לכתוב תיאור אמיתי, ואני לא מנחש. לא ירדו קרדיטים.',server:'משהו נתקע אצלי. לא ירדו קרדיטים. נסו שוב.',offline:'אין חיבור כרגע. לא ירדו קרדיטים. נסו שוב.'},
 fix:{lang:['שפת הדף וכיוון הקריאה','קורא מסך וגוגל יודעים באיזו שפה הדף, וקוראים אותו נכון.'],zoom:['תצוגה והגדלה בטלפון','הדף מתאים לרוחב הטלפון, ומי שצריך להגדיל יכול.'],pictures:['תיאורים לתמונות','מי שגולש עם קורא מסך שומע מה יש בתמונה, וגם גוגל מבין אותה.'],buttons:['שמות לכפתורים ולקישורים','כפתור עם סמל בלבד מקבל שם, כך שכולם יודעים מה הוא עושה.'],fields:['שמות לשדות בטופס','ברור מה לכתוב בכל שדה, אז פחות אנשים עוזבים את הטופס באמצע.'],frames:['שמות למסגרות מוטמעות','מפה או סרטון מקבלים שם ברור.'],keyboard:['סדר המעבר במקלדת','מי שגולש עם מקלדת עובר בדף לפי הסדר.'],main:['אזור תוכן ראשי וקישור דילוג','מקלדת וקורא מסך מגיעים ישר לתוכן, בלי לעבור על כל התפריט.'],newtab:['אזהרה לפני חלון חדש','הגולש יודע מראש שהקישור נפתח בחלון אחר.'],copy:['שם, תיאור וכותרת לגוגל','מה שאנשים רואים בתוצאות החיפוש, לפני שהם מחליטים אם ללחוץ.'],schema:['כרטיס עסק לגוגל ול-AI','שם, טלפון וכתובת האתר כתובים בקוד בצורה שגוגל וכלי AI יודעים לקרוא.'],call:['טלפון שמחייג בלחיצה','מי שרואה את המספר בנייד לוחץ ומתקשר, בלי להעתיק.'],share:['תמונה לשיתוף בוואטסאפ','כששולחים את הקישור, מופיעות תמונה וכותרת ולא שורה ריקה.'],statement:['טיוטה להצהרת נגישות','דף שאומר מה נגיש, מה עוד לא, ולמי פונים.']}
},
en:{dir:'ltr',other:'עברית',how:'How it works',home:'Start page',
 title:'Credits to fix your website | 3Shamrocks',
 strip:'Private preview, before opening.',stripPay:'Payment is not open yet.',stripRec:'The live check is not connected here, so you can walk through a real recorded example.',
 h1:'30 free credits to fix your website',
 lede:'Type your website address. I check the page, show what works and what is missing, and prepare fixes you can copy into your site. A ready fix costs 4 credits.',
 addr:'Website address',go:'Check my website',ph:'example.com',free1:'The first check is free, with no password and no card details.',
 back:'Back to my card',mine:'Sites on this card',haveCode:'I have a card code',codeLbl:'Card code',open:'Open',
 recBtn:'Walk through the example',
 card:'Your punch card',cr:'credits',cr1:'1 credit',
 cardHero:'free for every new website',cardHeroS:'Each credit is one punch on the card.',cardS:'left on your card',more:n=>`and ${n} more beyond this card`,used:n=>n===1?'1 credit punched':`${n} credits punched`,
 buyH:'Every punch buys something you can put on your site',buyL:'Each fix is written for your page, in your business\u2019s own words. You copy it into the site or send it to whoever built it. Before anything on the site changes, you see the new score on a copy of the page.',
 buyL2:'I never touch your site or ask for its password.',
 menu:[[0,'Check a page again','as often as you like'],[4,'A ready fix','picture descriptions, button names, a phone number that calls, a business card for Google and AI'],[2,'The same fix on another page','or a check of another page on the site'],[5,'Google name, description and headline','three new lines, from the text on your page'],[3,'Compare with another business','opens after two fixes'],[10,'Accessibility statement draft','filled in from the check, ready for you to complete and review']],
 freeW:'free',
 priceH:'A small site pays less than a big one',priceL:'The price follows the number of pages. Slide to the size of your site.',priceReal:(n,h)=>`I found ${n===1?'1 page':n+' pages'} on ${h}. Change it if I counted too many.`,
 pagesL:'Pages on the site',mathF:(t,n,g)=>`My estimate: ${n===1?'1 page needs':n+' pages need'} about ${t} credits, with an accessibility statement draft. The first ${g} are on me.`,mathG:(t,n,g)=>`My estimate: ${n===1?'1 page needs':n+' pages need'} about ${t} credits, with an accessibility statement draft. You already have ${g} on your card.`,mathHow:'How I worked it out',mathHowT:'First page: four fixes and three lines for Google, 21 credits. Each extra page: a check, lines for Google and two repeat fixes, 11 credits. One accessibility statement for the site: 10. A fix in the site\u2019s template often fixes every page at once, and then you need fewer.',
 packT:(k,c)=>k===1?`Card of ${c} credits`:`${k} cards, ${c} credits together`,once:'one payment, VAT included',never:'Credits you buy never expire.',buy:(c,p)=>`Buy ${c} credits for ₪${p}`,
 enough:'Your 30 credits cover this page',enoughS:'No need to buy. Come back here when you want to work on more pages.',
 monT:'Monthly, for a site that keeps changing',monA:'₪39 a month',monS:'40 credits every month: about three new pages taken care of. What you don\u2019t use is kept. Cancel whenever you like and keep the credits.',
 stT:'For a studio or freelancer with several sites',stA:'₪290 a month',stS:'400 credits every month, enough for about 10 client sites, with a before and after report that carries your name. There is also 1,000 credits for ₪590.',
 handT:'I do it for you',handA:p=>p?`₪${p} + VAT`:'depends on the site',handS:'Dave Markovich, 3Shamrocks Studio. I put the fixes into your site myself, check every page, and prepare the accessibility statement.',handL:'Write to me',
 monB:'Choose monthly',stB:'Choose studio',closed:'Payment is not open in this preview. Once it opens you will buy right here, and the credits land on your card at once.',
 whyH:'Your site keeps changing, and the card fills up again',whyL:'No day counting and no pressure. You come back when there is a reason.',
 days:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],daysF:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],plus5:'5 free',today:'today',
 why:[['5 credits every week','Come in from Sunday on and they land on your card, up to 30.'],['A credit back for every fix that goes live','Check again for free. If the fix is on the live page, one credit comes back.'],['Changed the site? Check it again','A new picture with no description or a broken form shows up right away.'],['The more you fix, the more opens','After two fixes you can compare with another business. After four, a before and after report.']],
 rulesH:'The rules, plain and clear',rules:[['lock','Credits you paid for never expire','Even if you cancel the monthly plan. The weekly free credits stop at 30.'],['back','Changed your mind? Money back','14 days on credits you have not used. You cancel the monthly plan yourself online, with no call and no questions.'],['eye','What is read and where it goes','Only pages that are already open to everyone. The page text is sent to Google\u2019s Gemini to write the fix, and Google may use it to improve its products. Don\u2019t check a page with personal details.'],['hand','What the score does not say','This is an automatic check. It does not promise a place on Google, and it is not an accessibility certificate or legal advice.']],
 foot:'Dave Markovich, 3Shamrocks Studio',
 wait:['Reading the page','Checking access, Google, contact and first look','Counting the pages on the site'],waitF:['Writing the fix for your page','Testing it on a copy of the page','Almost there, writing can take up to a minute'],
 checked:'Checked',score:'Your page score',of:'out of 100',withF:n=>`With the fixes you prepared it reaches ${n}.`,scoreL:s=>s>=90?'A strong page. Only small things are left.':s>=75?'A good base. A few fixes will make a difference.':s>=55?'There is room to improve, and most of it is small.':'A lot is missing, which is also where you see progress fastest.',
 met:{access:'Easy for everyone',found:'Found on Google and AI',leads:'Easy to contact',look:'First look'},metH:{access:'Access: pictures, buttons, forms, colours',found:'Name, description, headline and business card',leads:'Phone, WhatsApp, form',look:'Phone view, sharing, icon, year'},
 okOf:(a,b)=>`${a} of ${b} are fine`,
 nextH:'The next punch worth the most',gain:n=>`about +${n}`,gainS:'on the page score',gain0:'Doesn\u2019t change the score, but helps your visitors',fixB:'Prepare this fix',afterB:n=>`leaves you ${n}`,
 moreH:'More ready fixes for this page',readyH:'Your fixes',readyL:'Send them to whoever built the site, or paste them in yourself. Then check again, for free.',
 places:n=>n===1?'1 place':`${n} places`,proof:'Score on a copy of the page',live:'Found on the live site',back1:'You got a credit back',
 before:'Before',after:'After',empty:'missing',deco:'decoration, screen readers skip it',noName:'no name',code:'The code to copy',copyMsg:'Copy a message for the site builder',copyAll:'Copy all fixes in one message',copied:'Copied. Paste it into an email or a chat.',copyFail:'Copying is blocked here. Select the text and copy it.',recheck:'Put it on the site? Check again, free',andMore:n=>`and ${n} more in the message`,
 headIn:'Inside the page\u2019s head',onTag:'Instead of the current tag',
 handH:'These need a human hand',handL2:'There is no fair automatic fix for them, so I don\u2019t sell one for credits. Here is what to do.',
 pagesH:'Next pages on the site',pagesS:'Checking another page costs 2 credits. A fix you already bought costs 2 there, not 4.',chk:'Check',pageHere:'this page is open',allPages:'All pages',
 cmpH:'You next to another business',cmpLock:n=>n===1?'Opens after 1 more fix.':`Opens after ${n} more fixes.`,cmpL:'Type the address of another business in your field. I run the same check on its public page.',cmpB:'Compare',cmpYou:'You',cmpHas:'They have it and you don\u2019t:',cmpNone:'They have nothing on this list that you are missing.',
 repH:'Before and after report',repL:'One page with the scores and the fixes, ready to send to a client or partner.',repB:'Open the report',repBy:'Name to show on the report',repPrint:'Print or save as PDF',repCopy:'Copy as text',repT:h=>`What improved on ${h}`,repFirst:'At the first check',repNow:'Today, on the live site',repWith:'With the ready fixes',repFix:'Fix',repState:'State',repLive:'on the live site',repReady:'ready to put up',repProg:'An automatic check. Not an accessibility certificate and not legal advice.',
 retH:'Keep your card',retL:'There is no password. This code opens your card on any device, so keep it somewhere private.',retB:'Copy the code',
 outH:n=>`You are ${n===1?'1 credit':n+' credits'} short for the next fix`,outL:'Wait for Sunday and get 5, put a fix live and get a credit back, or carry on now.',outB:'See the price for your site size',
 allH:'You have every ready fix for this page',allL:'Put them on the site and check again. Then move on to the next page.',
 newSite:'Check another site',priceNav:'Price',
 stmtL:'Three details and the draft is ready. Review it and complete what is missing before you publish it.',who:'Accessibility contact name',phone:'Phone',email:'Email',stmtB:'Prepare the draft',stmtHe:'The draft in Hebrew',stmtEn:'The draft in English',
 wait1:'One moment',weekGot:n=>`${n} weekly credits landed on your card.`,backGot:n=>n===1?'1 fix is on the live site. One credit is back on your card.':`${n} fixes are on the live site. ${n} credits are back on your card.`,same:'I checked the page again. The fixes are not on it yet, so no credit back this time.',up:(a,b)=>`The live score went from ${a} to ${b}.`,
 tour:[['.score','This is your page score today. Four bars show where it is strong and where something is missing.'],['#next','The fix worth the most waits here. Press, and it is written for your page.'],['.dock','These are your credits. Each fix punches a few. 5 more land every week.'],['#price','When the card runs out, this is the price for the size of your site.']],tourN:'Next',tourE:'Got it',tourS:'Skip',tourTry:'You can also just try it: type an address and press the green button.',
 err:{address:'That address doesn\u2019t look right. Try it like this: example.com',dns_failed:'I found no website at that address. Check the spelling.',timeout:'The site did not answer within 12 seconds. Try again in a moment.',no_answer:'The site did not answer. Try again in a moment.',blocked:'This site blocks automatic checks. No credits were used. Try another page.',status:'That page does not exist or returned an error. Try the home page.',not_a_page:'That is a file, not a web page. Try the home page.',unreadable:'There is almost no text in this page\u2019s code, so I can\u2019t check it fairly. No credits were used. Try another page.',too_many:'You reached today\u2019s number of checks. You can go on tomorrow.',credits:'Not enough credits for this.',key:'I don\u2019t know that code. Check that you copied all of it.',check_first:'Check the page first, then you can fix it.',nothing:'That problem is no longer on the page, so there is nothing to fix. No credits were used.',busy:'The writer is busy right now. No credits were used. Try again in a few minutes.',unsure:'The page doesn\u2019t say enough for a true description, and I don\u2019t guess. No credits were used.',server:'Something got stuck on my side. No credits were used. Try again.',offline:'No connection right now. No credits were used. Try again.'},
 fix:{lang:['Page language and direction','Screen readers and Google know the page\u2019s language and read it correctly.'],zoom:['Phone view and zoom','The page fits a phone, and people who need to zoom in can.'],pictures:['Picture descriptions','People using a screen reader hear what is in the picture, and Google understands it too.'],buttons:['Names for buttons and links','A button that is only an icon gets a name, so everyone knows what it does.'],fields:['Names for form fields','It is clear what to type in each field, so fewer people leave the form halfway.'],frames:['Names for embedded frames','A map or a video gets a clear name.'],keyboard:['Keyboard order','People who use a keyboard move through the page in order.'],main:['Main area and skip link','Keyboard and screen reader users reach the content without passing the whole menu.'],newtab:['Warning before a new window','Visitors know in advance that the link opens elsewhere.'],copy:['Google name, description and headline','What people see in search results before they decide to press.'],schema:['Business card for Google and AI','Name, phone and address of the site, written in the code the way Google and AI tools read it.'],call:['A phone number that calls','People on a phone press the number and call, with no copying.'],share:['A picture for WhatsApp shares','When the link is sent, a picture and a title show instead of a bare line.'],statement:['Accessibility statement draft','A page that says what is accessible, what is not yet, and who to contact.']}
}};

const pv=(p,w)=>`₪${Math.round(p*1.18).toLocaleString('en-US')} ${w}. `;
Object.assign(T.he,{
 buyH:'מה מקבלים על הקרדיטים',nextH:'התיקון שהכי כדאי להתחיל בו',handT:'אני עושה את זה בשבילכם',monB:'לבחור במנוי חודשי',stB:'לבחור במנוי לסטודיו',
 handH:'את אלה מתקנים ידנית',handL2:'אין להם תיקון אוטומטי טוב, אז הם לא עולים קרדיטים. ליד כל אחד כתוב מה לעשות או מה לבקש מבונה האתר.',cardHero:'מתנה בכרטיסייה חדשה',
 monT:'מנוי חודשי, לאתר שמתעדכן',monS:'כולל מע״מ. 40 קרדיטים בכל חודש, מספיק לטפל בערך בשלושה דפים. מה שלא נוצל נשמר. מבטלים מתי שרוצים והקרדיטים נשארים.',
 stS:'כולל מע״מ. 400 קרדיטים בכל חודש, בערך 10 דפי בית של לקוחות, ודוח ללקוח עם השם שלכם. יש גם 1,000 קרדיטים ב-₪590 לחודש.',
 handA:p=>p?`₪${p.toLocaleString('en-US')} + מע״מ`:'לפי האתר',handV:p=>pv(p,'כולל מע״מ'),
 mathF:(n,a,b)=>`ההערכה: ${n===1?`דף אחד הוא בערך ${a} קרדיטים`:`${n} דפים הם ${a} עד ${b} קרדיטים`}.`,mathFree:g=>`${g} הראשונים מתנה.`,mathBal:(b,s)=>`${s?`על ${s} כבר טיפלתם, ו-`:''}${b===1?'קרדיט אחד כבר':b+' כבר'} בכרטיסייה.`,
 mathHowT:(f,l,h)=>`הדף הראשון: כל התיקונים שמעלים את הציון, ${f} קרדיטים. כל דף נוסף: ${l} עד ${h}, כולל הבדיקה שלו. תיקון בתבנית של האתר, כמו שפה, תפריט או כרטיס עסק, מתקן בדרך כלל את כל הדפים יחד, ואז משלמים את הצד הנמוך. המחיר כאן מחושב לפי הצד הנמוך. טיוטה להצהרת נגישות היא עוד 10 קרדיטים לאתר.`,
 waitT:n=>`חסרים לכם בערך ${n} קרדיטים`,waitS:'בכל שבוע נכנסים 5 במתנה, אז אפשר פשוט לחכות. מי שממהר יכול לקנות.',
 enough:'הקרדיטים שבכרטיסייה מספיקים',enoughS:'אין צורך לקנות עכשיו.',priv:'כשמכינים תיקון, הטקסט והתמונות של הדף נשלחים ל-Google כדי לכתוב אותו.',
 repH:'דוח ללקוח או לשותף',repL:'הציון הראשון, הציון היום, ומה כבר מוכן. עם השם שלכם למעלה.',repT:(h,u)=>u?`מה השתפר ב-${h}`:`מצב האתר ${h}`,repDraft:'טיוטה, דורשת השלמה',
 cmpLock:n=>n===1?'נפתח אחרי עוד תיקון אחד, באיזה אתר שתבחרו.':`נפתח אחרי עוד ${n} תיקונים, באיזה אתר שתבחרו.`,
 onPhone:'במקום המספר שכתוב בטקסט',lbl:['שם הדף בגוגל','תיאור מתחת לשם','הכותרת הראשית בדף','כותרת נוספת, הופכת למשנית'],pasteH:'איפה שמים את זה?',
 paste:{copy:['WordPress: השם והתיאור נכנסים בתוסף SEO, כמו Yoast, בתחתית עריכת הדף. את הכותרת מחליפים בעורך.','Wix: בעורך, Pages, שלוש הנקודות ליד הדף, SEO Basics. את הכותרת מחליפים בדף עצמו.'],pictures:['WordPress: בספריית המדיה לוחצים על התמונה וכותבים את התיאור בשדה Alternative Text.','Wix: לוחצים על התמונה, Settings, וכותבים את התיאור בשדה ה-alt text.'],head:['WordPress: מדביקים בתוסף שמוסיף קוד ל-Header, כמו WPCode.','Wix: בהגדרות האתר, Custom Code, מיקום Head. צריך חבילת פרימיום ודומיין מחובר.'],tag:['זה חלק מהתבנית של האתר. הדרך הקצרה היא לשלוח את ההודעה למי שבנה אותו.','ב-WordPress זה נמצא בקובצי התבנית או בהגדרות של עורך הדפים.'],call:['מסמנים את המספר בעורך, מוסיפים קישור, ובוחרים טלפון או כותבים את הכתובת שמתחילה ב-tel.'],statement:['פותחים דף חדש באתר, מדביקים את הטקסט, ומקשרים אליו מתחתית כל הדפים.']},
 copyText:'להעתיק את הטקסט',copyHtml:'קוד HTML של ההצהרה',editS:'לעדכן פרטים, חינם',noDesc:'בלי תיאור',copyMsg:'להעתיק הודעה מוכנה לבונה האתר',
 askP:(u,n)=>`${u} הוא דף נוסף באתר שכבר בדקתם. הבדיקה שלו עולה ${n} קרדיטים.`,askB:n=>`לבדוק ב-${n} קרדיטים`,forgetB:'למחוק את הכרטיסייה ואת כל מה שנשמר',forgetY:n=>n?`כן, למחוק לתמיד, יחד עם הקרדיטים שנשארו (${n})`:'כן, למחוק לתמיד',forgot:'הכרטיסייה נמחקה, וגם כל מה שנשמר בה.',
 fewer:n=>`האתר הזה כבר קיבל לאחרונה כרטיסיות מתנה, אז הפעם נכנסו ${n} קרדיטים.`,ofPages:(a,b)=>`${a} מתוך ${b}`,ledeRec:'כאן עוברים על דוגמה אמיתית שהוקלטה: בודקים דף, מכינים תיקונים מוכנים להעתקה, ורואים איך הציון עולה. תיקון מוכן עולה 4 קרדיטים.',
 forBuilder:'לבונה האתר:',skip:'לדלג לתוכן',stmtLink:'הצהרת נגישות',tourStart:[['form.go, [data-do=rec]','מתחילים כאן: כותבים את כתובת האתר ולוחצים על הכפתור הירוק.'],['.menu','כל עלה הוא קרדיט אחד. כאן רואים מה כל דבר עולה.'],['#price','מזיזים את הפס למספר הדפים שלכם, והמחיר משתנה איתו.']]});
T.he.met.look='רושם ראשון';T.he.menu[5]=[10,'טיוטה להצהרת נגישות','מלאה לפי הבדיקה, עם הפרטים שלכם, מוכנה לבדיקה ולהשלמה'];
T.he.why[0]=['5 קרדיטים בכל שבוע','פותחים את הכרטיסייה מיום ראשון ומקבלים 5 קרדיטים, עד 30 בסך הכול.'];T.he.why[3]=['ככל שמתקנים, נפתח עוד','אחרי שני תיקונים נפתחת השוואה לעסק אחר. אחרי ארבעה, דוח עם השם שלכם.'];
T.he.rules[1][1]='התחרטתם? הכסף חוזר';T.he.rules[2][2]='רק דפים שכבר פתוחים לכולם. הטקסט והתמונות של הדף נשלחים ל-Gemini של Google כדי לכתוב את התיקון, ו-Google עשויה להשתמש בהם לשיפור המוצרים שלה. אל תבדקו דף עם מידע אישי.';
T.he.rules.splice(3,0,['lock','מה נשמר ולכמה זמן','כתובת האתר, הציונים, התיקונים ופרטי הקשר שכתבתם בהצהרה. כרטיסייה חינמית שלא נפתחה 12 חודשים נמחקת. אפשר גם למחוק הכול לבד, בתחתית הכרטיסייה.']);
Object.assign(T.he.err,{ask:'',details:'צריך שם של איש קשר, וגם טלפון או מייל.',busy:'הכתיבה עמוסה כרגע. לא ירדו קרדיטים. נסו שוב בעוד כמה דקות.'});
Object.assign(T.en,{
 buyH:'What your credits get you',nextH:'The best fix to do next',handH:'Fix these by hand',handL2:'There is no good automatic fix for them, so they cost no credits. Next to each one is what to do, or what to ask the site builder.',cardHero:'free on every new card',
 monS:'VAT included. 40 credits every month, enough to take care of about three pages. What you don\u2019t use is kept. Cancel whenever you like and keep the credits.',
 stS:'VAT included. 400 credits every month, about 10 client home pages, and a client report that carries your name. There is also 1,000 credits for ₪590 a month.',
 handA:p=>p?`₪${p.toLocaleString('en-US')} + VAT`:'depends on the site',handV:p=>pv(p,'with VAT'),
 mathF:(n,a,b)=>`My estimate: ${n===1?`1 page is about ${a} credits`:`${n} pages are ${a} to ${b} credits`}.`,mathFree:g=>`The first ${g} are free.`,mathBal:(b,s)=>`${s?`${s} are already done, and `:''}${b===1?'1 credit is':b+' credits are'} already on your card.`,
 mathHowT:(f,l,h)=>`First page: every fix that raises the score, ${f} credits. Each extra page: ${l} to ${h}, with its check. A fix in the site\u2019s template, like language, menu or business card, usually fixes every page at once, and then you pay the low side. The price here uses the low side. An accessibility statement draft is 10 more credits for the site.`,
 waitT:n=>`You are about ${n} credits short`,waitS:'5 free ones land every week, so you can simply wait. If you are in a hurry, buy a card.',
 enough:'The credits on your card are enough',enoughS:'No need to buy now.',priv:'When a fix is prepared, the page\u2019s text and pictures are sent to Google to write it.',
 repH:'A report for a client or partner',repL:'The first score, today\u2019s score, and what is ready. With your name on top.',repT:(h,u)=>u?`What improved on ${h}`:`Where ${h} stands`,repDraft:'draft, needs completing',
 cmpLock:n=>n===1?'Opens after 1 more fix, on any site.':`Opens after ${n} more fixes, on any site.`,
 onPhone:'Instead of the number in the text',lbl:['Page name on Google','Description under the name','Main headline on the page','Extra headline, becomes secondary'],pasteH:'Where do I put this?',
 paste:{copy:['WordPress: the name and description go into an SEO plugin such as Yoast, at the bottom of the page editor. Change the headline in the editor.','Wix: in the editor, Pages, the three dots next to the page, SEO Basics. Change the headline on the page itself.'],pictures:['WordPress: in the Media Library press the picture and write the description under Alternative Text.','Wix: press the picture, Settings, and write the description in the alt text field.'],head:['WordPress: paste it in a plugin that adds code to the header, such as WPCode.','Wix: in the site settings, Custom Code, placed in Head. It needs a premium plan and a connected domain.'],tag:['This is part of the site template. The short way is to send the message to whoever built the site.','In WordPress it sits in the theme files or in the page builder settings.'],call:['Select the number in the editor, add a link, and choose phone or type the address that starts with tel.'],statement:['Open a new page on your site, paste the text, and link to it from the bottom of every page.']},
 copyText:'Copy the text',copyHtml:'The statement as HTML code',editS:'Change the details, free',noDesc:'no description',copyMsg:'Copy a ready message for the site builder',
 askP:(u,n)=>`${u} is another page on a site you already checked. Checking it costs ${n} credits.`,askB:n=>`Check it for ${n} credits`,forgetB:'Delete the card and everything kept on it',forgetY:n=>n?`Yes, delete for good, with the credits left (${n})`:'Yes, delete for good',forgot:'The card and everything kept on it are deleted.',
 fewer:n=>`This site already received free cards recently, so this time ${n} credits landed.`,ofPages:(a,b)=>`${a} of ${b}`,ledeRec:'Here you walk through a real recorded example: check a page, prepare fixes that are ready to copy, and watch the score rise. A ready fix costs 4 credits.',
 forBuilder:'For the site builder:',skip:'Skip to content',stmtLink:'Accessibility statement',tourStart:[['form.go, [data-do=rec]','Start here: type your website address and press the green button.'],['.menu','Each leaf is one credit. This shows what everything costs.'],['#price','Slide to your number of pages and the price follows.']]});
T.en.met.look='First impression';T.en.wait[1]='Checking access, Google, contact and first impression';T.en.menu[5]=[10,'Accessibility statement draft','filled in from the check, with your details, ready for you to review and complete'];
T.en.why[0]=['5 credits every week','Open your card from Sunday on and get 5 credits, up to 30 in all.'];T.en.why[3]=['The more you fix, the more opens','After two fixes you can compare with another business. After four, a report with your name on it.'];
T.en.rules[2][2]='Only pages that are already open to everyone. The page\u2019s text and pictures are sent to Google\u2019s Gemini to write the fix, and Google may use them to improve its products. Don\u2019t check a page with personal details.';
T.en.rules.splice(3,0,['lock','What is kept and for how long','The site address, scores, fixes, and the contact details you typed for a statement. A free card nobody opened for 12 months is deleted. You can also delete everything yourself, at the bottom of your card.']);
Object.assign(T.en.err,{ask:'',details:'I need a contact name, and a phone or an email.',busy:'Writing is busy right now. No credits were used. Try again in a few minutes.'});

Object.assign(T.he,{onTag:'מוסיפים לתגית הקיימת, או מחליפים את הערך אם הוא כבר שם. לא מוחקים ממנה שום דבר אחר.',addThis:'להוסיף:',toTag:'לתגית הזו, שממשיכה כמו שהיא:',find:'',copy1:'להעתיק',codeB:'הקוד לבונה האתר',opening:'פותח את הכרטיסייה שלכם',repPage:'דף',big:'לאתר בגודל הזה מתחילים בכרטיסייה הגדולה, ואפשר להוסיף אחר כך.',
 mathBal:(b,s)=>s?`כבר השתמשתם ב-${s}, ו${b===1?'קרדיט אחד נשאר':'-'+b+' נשארו'} בכרטיסייה.`:`${b===1?'קרדיט אחד כבר':b+' כבר'} בכרטיסייה.`,pagesS:'בדיקה של דף נוסף עולה 2 קרדיטים. תיקון שכבר קניתם עולה בו 2 במקום 4. השם, התיאור והכותרת לגוגל נכתבים מחדש לכל דף, 5 קרדיטים.'});
Object.assign(T.en,{onTag:'Add it to the current tag, or replace the value if it is already there. Delete nothing else from it.',addThis:'Add:',toTag:'To this tag, which stays as it is:',find:'',copy1:'Copy',codeB:'The code for the site builder',opening:'Opening your card',repPage:'Page',big:'A site this size starts with the largest card, and you can add more later.',
 mathBal:(b,s)=>s?`You have used ${s}, and ${b===1?'1 is':b+' are'} left on your card.`:`${b===1?'1 credit is':b+' credits are'} already on your card.`,pagesS:'Checking another page costs 2 credits. A fix you already bought costs 2 there, not 4. The Google name, description and headline are written fresh for each page, 5 credits.'});
T.he.why[0][1]+=' במנוי חודשי נכנסים קרדיטים של המנוי במקומם.';T.en.why[0][1]+=' On a monthly plan, the plan\u2019s credits come instead.';
T.he.why[2][1]='תמונה חדשה בלי תיאור או שדה בלי שם יופיעו בבדיקה הבאה.';T.en.why[2][1]='A new picture with no description, or a field with no name, shows up in the next check.';
T.he.rules[3][2]+=' אחרי מחיקה נשאר ל-90 יום רק סימון מוצפן שהאתר כבר קיבל מתנה.';T.en.rules[3][2]+=' After that, only a scrambled mark that the site already had a gift stays for 90 days.';

Object.assign(T.he,{headNew:'שורה חדשה, בתוך ה-head של הדף:',swapT:'בתוך ה-head, במקום תגית ה-title הקיימת:',swapD:'בתוך ה-head, במקום תגית ה-description הקיימת:',h1Words:'המילים החדשות של הכותרת:',h1Pic:'בכותרת יש תמונה. משאירים אותה, וכותבים לידה:',h1In:'בתוך התגית הזו. מחליפים רק את המילים, והתגית נשארת כמו שהיא:',h1New:'כותרת חדשה, בראש התוכן של הדף:',toH2:'רק שם התגית משתנה, מ-h1 ל-h2, בפתיחה ובסגירה. כל מה שבתוכה נשאר:',begins:'זו הכותרת שמתחילה כך:',skipIn:'שורות חדשות, מיד אחרי תגית הפתיחה של body:',onPhone:'במקום המספר שכתוב בטקסט. אם הוא כבר בתוך קישור, מוסיפים שורה חדשה לידו:',moreN:n=>`בדף הזה יש עוד ${n} מקומות כאלה.`,moreB:'להכין גם אותם, חינם'});
Object.assign(T.en,{headNew:'New line, inside the page\u2019s head:',swapT:'Inside the head, instead of the current title tag:',swapD:'Inside the head, instead of the current description tag:',h1Words:'The new words of the headline:',h1Pic:'This headline holds a picture. Keep it, and write next to it:',h1In:'Inside this tag. Replace only the words, and leave the tag as it is:',h1New:'A new headline, at the top of the page content:',toH2:'Only the tag name changes, from h1 to h2, where it opens and where it closes. Everything inside stays:',begins:'It is the headline that starts with:',skipIn:'New lines, right after the opening body tag:',onPhone:'Instead of the number in the text. If it is already inside a link, add this as a new line next to it:',moreN:n=>`This page has ${n} more places like these.`,moreB:'Prepare them too, free'});
T.he.h1Link='הכותרת היא קישור. משאירים אותו, ומחליפים רק את המילים שבתוכו:';T.en.h1Link='This headline is a link. Keep the link, and replace only the words inside it:';
T.he.nth=(a,b)=>`לתגית הזו, מספר ${a} מתוך ${b} כאלה לפי הסדר בדף. היא ממשיכה כמו שהיא:`;T.en.nth=(a,b)=>`To this tag, number ${a} of ${b} like it in page order. It stays as it is:`;
Object.assign(T.he,{h1InPic:'בתוך התגית הזו, שנשארת כמו שהיא:',nameIs:n=>`שורה חדשה, בתוך ה-head של הדף. שם העסק שכתוב כאן: ${n}. אם הוא לא מדויק, מתקנים אותו לפני שמדביקים:`});
Object.assign(T.en,{h1InPic:'Inside this tag, which stays as it is:',nameIs:n=>`New line, inside the page\u2019s head. The business name written here is ${n}. If it is not exact, correct it before you paste:`});

Object.assign(T.he,{once:'תשלום אחד, וזה הסכום הסופי',
 monS:'40 קרדיטים בכל חודש, מספיק לדף ראשון שלם, או לשניים עד שלושה דפים נוספים. מה שלא נוצל נשמר. מבטלים מתי שרוצים והקרדיטים נשארים.',
 stS:'400 קרדיטים בכל חודש, בערך 10 דפי בית של לקוחות, ודוח ללקוח עם השם שלכם. יש גם 1,000 קרדיטים ב-₪590 לחודש, בוחרים בעמוד הקנייה.',
 newWin:'נפתח בחלון חדש',payN:'קונים ב-Gumroad, בכרטיס אשראי, והקבלה מגיעה למייל. אם החיוב נעשה בדולרים, הסכום בשקלים יכול לזוז מעט לפי השער של אותו יום.',
 keyH:'קניתם? מכניסים את הקרדיטים כאן',keyL:'בקבלה מ-Gumroad מחכה מפתח ארוך. מעתיקים אותו לכאן.',keyLbl:'המפתח מהקבלה',keyB:'להכניס לכרטיסייה',keyGo:'העמוד של Gumroad נפתח בחלון חדש. אחרי התשלום חוזרים לכאן עם המפתח מהקבלה.',
 keyIn:(n,b)=>n?`נכנסו ${n.toLocaleString('en-US')} קרדיטים. יש לכם עכשיו ${b.toLocaleString('en-US')}.`:`המפתח הזה כבר בכרטיסייה שלכם. יש לכם ${b.toLocaleString('en-US')} קרדיטים.`,
 keyWait:'שמרתי את המפתח. עכשיו כותבים כאן את כתובת האתר, והקרדיטים ייכנסו לכרטיסייה החדשה.',monthGot:n=>`נכנסו ${n.toLocaleString('en-US')} קרדיטים מהמנוי.`,
 cal:'להוסיף ליומן תזכורת לימי ראשון',calS:'קובץ קטן ליומן בטלפון או במחשב. לא צריך לתת מייל, ומוחקים אותו מהיומן מתי שרוצים.',
 terms:'תנאים והחזר כספי',privacy:'פרטיות',studio:'לאתר הסטודיו'});
Object.assign(T.en,{once:'one payment, and that is the final amount',
 monS:'40 credits every month, enough for one full first page, or two to three more pages. What you don\u2019t use is kept. Cancel whenever you like and keep the credits.',
 stS:'400 credits every month, about 10 client home pages, and a client report that carries your name. There is also 1,000 credits for ₪590 a month, which you pick on the buying page.',
 newWin:'opens in a new window',payN:'You buy on Gumroad with a credit card, and the receipt comes by email. If the charge is made in dollars, the shekel amount can move a little with that day\u2019s rate. Outside Israel, Gumroad may add your local sales tax.',
 keyH:'Bought a card? Add the credits here',keyL:'Your Gumroad receipt holds a long key. Copy it here.',keyLbl:'The key from the receipt',keyB:'Add to my card',keyGo:'The Gumroad page opened in a new window. After you pay, come back here with the key from the receipt.',
 keyIn:(n,b)=>n?`${n.toLocaleString('en-US')} credits are in. You now have ${b.toLocaleString('en-US')}.`:`This key is already on your card. You have ${b.toLocaleString('en-US')} credits.`,
 keyWait:'I kept the key. Now type your website address here, and the credits land on your new card.',monthGot:n=>`${n.toLocaleString('en-US')} credits from your plan are in.`,
 cal:'Add a Sunday reminder to my calendar',calS:'A small file for the calendar on your phone or computer. No email needed, and you can delete it from your calendar at any time.',
 terms:'Terms and refunds',privacy:'Privacy',studio:'The studio\u2019s website'});
T.he.rules[1][2]='14 יום על קרדיטים שלא נוצלו, בלי דמי ביטול. את המנוי מבטלים לבד, מהקבלה של Gumroad, בלי שיחה ובלי הסברים.';
T.en.rules[1][2]='14 days on credits you have not used, with no fee. You cancel a plan yourself, from the Gumroad receipt, with no call and no questions.';
Object.assign(T.he.err,{key_wrong:'המפתח הזה לא מוכר. העתיקו אותו שוב מהקבלה, כולו.',key_used:'המפתח הזה כבר נמצא בכרטיסייה אחרת. אם זו הכרטיסייה שלכם, פתחו אותה עם קוד הכרטיסייה.',key_ended:'התשלום על המפתח הזה הוחזר, אז הוא כבר לא פעיל.',shop_busy:'Gumroad לא ענה כרגע. המפתח שלכם תקין, נסו שוב בעוד כמה דקות.',shop_closed:'הקנייה סגורה כרגע.',
 cards:'נפתחו היום כמה כרטיסיות חדשות מהחיבור הזה. אם יש לכם כבר כרטיסייה, פתחו אותה עם הקוד שלה. אפשר לפתוח חדשה מחר.',site_free:'קרדיטי המתנה של האתר הזה כבר נוצלו בכרטיסיות אחרות. קרדיטים שקונים עובדים כאן כרגיל.',busy_day:'הכתיבה האוטומטית הגיעה למכסה של היום. לא ירדו קרדיטים. תיקונים שלא דורשים כתיבה ממשיכים לעבוד, והכתיבה חוזרת מחר.',not_found:'הכלי סגור כרגע לעדכון. הכרטיסייה שלכם שמורה, נסו שוב מאוחר יותר.'});
Object.assign(T.en.err,{key_wrong:'I don\u2019t know this key. Copy it again from the receipt, all of it.',key_used:'This key is already on another card. If that card is yours, open it with its card code.',key_ended:'The payment for this key was refunded, so it no longer works.',shop_busy:'Gumroad did not answer just now. Try again in a few minutes.',shop_closed:'Buying is closed right now.',
 cards:'A few new cards were opened from this connection today. If you already have a card, open it with its code. You can open a new one tomorrow.',site_free:'The free credits for this site were already used on other cards. Credits you buy work here as usual.',busy_day:'Automatic writing reached today\u2019s limit. No credits were used. Fixes that need no writing still work, and writing is back tomorrow.',not_found:'The tool is closed for an update. Your card is safe, please try again later.'});
T.he.err.shop_busy='Gumroad לא ענה כרגע. נסו שוב בעוד כמה דקות.';
T.he.rules[3][2]+=' ואם קניתם, גם סימון מוצפן של המפתח שנוצל, כדי שלא ישמש פעמיים.';T.en.rules[3][2]+=' If you bought credits, a scrambled mark of the used key stays too, so it cannot be used twice.';
Object.assign(T.he,{more:n=>'רואים כאן 30 מהם.',used:n=>n===0?'עוד לא השתמשתם באף אחד':n===1?'ניקבתם קרדיט אחד':`ניקבתם ${n} קרדיטים`,
 doneH:'הדף הזה מטופל',doneS:'אין צורך לקנות בשבילו. להמשך האתר, מזיזים את הפס למספר הדפים.',onlyS:x=>`כל התיקונים שמעלים את הציון אצלכם. נשאר רק מה שלא משנה אותו: ${x}.`,
 keyNext:'אחרי התשלום מקבלים מפתח במייל, ומדביקים אותו כאן למטה.',lowSide:'הכרטיסייה שמוצעת כאן מתאימה לצד הנמוך. אם יחסרו קרדיטים, מוסיפים אז.',
 subOn:n=>`המנוי שלכם פעיל: ${n.toLocaleString('en-US')} קרדיטים בכל חודש. משנים או מבטלים אותו מהקבלה של Gumroad.`,toFix:'לתיקון הראשון',goOn:'להמשיך לתיקון הבא',
 agree:(a,z)=>`בלחיצה על הבדיקה מסכימים ל${a}תנאים${z}.`,closed:'הקנייה עוד לא נפתחה. בינתיים אפשר להשתמש ב-30 הקרדיטים שבמתנה.'});
Object.assign(T.en,{more:n=>'30 of them are shown here.',used:n=>n===0?'none used yet':n===1?'1 credit punched':`${n} credits punched`,
 doneH:'This page is done',doneS:'No need to buy for it. To go on with the site, slide to its number of pages.',onlyS:x=>`You have every fix that raises the score. What is left doesn\u2019t change it: ${x}.`,
 keyNext:'After you pay, a key comes by email. Paste it just below.',lowSide:'The card offered here fits the low side. If you run short, add more then.',
 subOn:n=>`Your plan is active: ${n.toLocaleString('en-US')} credits every month. Change or cancel it from the Gumroad receipt.`,toFix:'To the first fix',goOn:'Go on to the next fix',
 agree:(a,z)=>`Checking a site means you accept the ${a}terms${z}.`,closed:'Buying is not open yet. Meanwhile, use the 30 free credits.'});
Object.assign(T.he,{once:'תשלום אחד, בלי חידוש',buyH:'מה מקבלים תמורת הקרדיטים',
 sure:n=>`למחוק את הכרטיסייה? ${n>0?(n===1?'קרדיט אחד יימחק':`${n.toLocaleString('en-US')} קרדיטים יימחקו`)+', יחד עם ':'יימחקו '}כל התיקונים והציונים. אי אפשר לשחזר.`,sureSub:'המנוי עצמו לא נעצר כאן. קודם מבטלים אותו מהקבלה של Gumroad.',keep:'להשאיר את הכרטיסייה',
 twin:'זה בדיוק אותו קוד שכבר הכנתם לדף אחר באתר, אז הוא לא עלה קרדיטים.',tpl:'כבר הכנתם את התיקון הזה לדף אחר. בדרך כלל הוא יושב בתבנית ומתקן את כל הדפים, אז כדאי להעלות אותו לאתר ולבדוק שוב לפני שמכינים כאן. אם הקוד זהה, הוא לא יעלה כלום.',tplS:'כנראה ייפתר כשהתיקון מהדף הקודם יעלה לאתר.',
 needs:'את התיקון הזה מכניסים בקוד של האתר. אם אין לכם גישה, שולחים אותו לבונה האתר.',biz:'שם העסק',codeCopied:'הקוד הועתק. שמרו אותו במקום פרטי.',
 exH:'ככה זה נראה בדף אמיתי',exS:'הציון עלה מ-44 ל-68',exL:'דף אחד, 7 תיקונים מוכנים, 29 קרדיטים. פחות מהמתנה שמקבלים בהתחלה.',exNo:'בלי תיאור',exP:'למעלה: אחד מהתיקונים, איך הדף מופיע בגוגל. הדוגמה היא דף תרגול של ארגון W3C, שנבנה עם טעויות בכוונה. נבדק ב-22 בדצמבר 2026, והציון החדש חושב על עותק של הדף.',
 stS:'400 קרדיטים בכל חודש, בערך 10 דפי בית של לקוחות. הדוח ללקוח עם השם שלכם פתוח מהיום הראשון, ואפשר להכין עד 30 תיקונים עם כתיבה ביום. יש גם 1,000 קרדיטים ב-₪590 לחודש, בוחרים בעמוד הקנייה.'});
Object.assign(T.en,{once:'one payment, no renewal',
 sure:n=>`Delete this card? ${n>0?(n===1?'1 credit goes':`${n.toLocaleString('en-US')} credits go`)+', with ':'This removes '}all your fixes and scores. It cannot be undone.`,sureSub:'Your plan does not stop here. Cancel it first from the Gumroad receipt.',keep:'Keep my card',
 twin:'This is exactly the code you already prepared for another page, so it cost no credits.',tpl:'You already prepared this fix for another page. It usually sits in the template and fixes every page, so put it on your site and check again before preparing it here. If the code is the same, it costs nothing.',tplS:'Probably solved once the fix from the other page is live.',
 needs:'This fix goes into the site\u2019s code. If you have no access to it, send it to whoever built the site.',biz:'Business name',codeCopied:'Code copied. Keep it somewhere private.',
 exH:'What it looks like on a real page',exS:'The score went from 44 to 68',exL:'One page, 7 ready fixes, 29 credits. Less than the gift you start with.',exNo:'no description',exP:'Above: one of the fixes, how the page shows up on Google. The example is a practice page by the W3C, built with mistakes on purpose. Checked on 22 December 2026, with the new score worked out on a copy of the page.',
 stS:'400 credits every month, about 10 client home pages. The client report with your name is open from day one, and you can prepare up to 30 written fixes a day. There is also 1,000 credits for ₪590 a month, which you pick on the buying page.'});
T.he.menu[0]=[0,'לבדוק שוב דף שכבר בדקתם','עד 60 בדיקות ביום'];T.en.menu[0]=[0,'Check a page again','up to 60 checks a day'];
T.he.paste.pictures=['WordPress: לוחצים על התמונה בתוך הדף, בעורך, וכותבים את התיאור בשדה Alternative Text. שינוי בספריית המדיה לבדה לא מעדכן תמונות שכבר נמצאות בדפים.',T.he.paste.pictures[1]];
T.en.paste.pictures=['WordPress: press the picture inside the page, in the editor, and write the description under Alternative Text. Changing it only in the Media Library does not update pictures already placed on pages.',T.en.paste.pictures[1]];
T.he.paste.tag=[...T.he.paste.tag,'Wix: בעורך, Settings ואז Accessibility Wizard. משם מגדירים את שפת האתר וקישור הדילוג, ורואים מה עוד אפשר לתקן בלי קוד.'];
T.en.paste.tag=[...T.en.paste.tag,'Wix: in the editor, Settings, then Accessibility Wizard. It sets the site language and the skip link, and shows what else can be fixed with no code.'];
Object.assign(T.he.err,{own:'זה האתר שלכם. להשוואה צריך כתובת של עסק אחר. לא ירדו קרדיטים.',contact:'המייל או הטלפון לא נראים תקינים. בדקו אותם, כי הם נכנסים להצהרה. לא ירדו קרדיטים.'});
Object.assign(T.en.err,{own:'That is your own site. To compare, type another business\u2019s address. No credits were used.',contact:'The email or phone does not look right. Check them, because they go into the statement. No credits were used.'});
Object.assign(T.he,{exA:'מה שומע גולש עיוור',exG:'מה כתוב מתחת לשם בגוגל',exB:['קישור, בלי שם','קישור, בלי שם','קישור, בלי שם','רשימה, בלי שם'],exNo:'כלום. גוגל בוחר משפט לבד.',
 exP:'הדוגמה: דף תרגול באנגלית של ארגון W3C, שנבנה עם טעויות בכוונה. באתר בעברית התיקונים נכתבים בעברית. נבדק ב-22 בדצמבר 2026, והציון החדש חושב על עותק של הדף.',
 lowSide:(hi,lo)=>hi>lo?`הכרטיסייה כאן מתאימה לצד הנמוך. גם בצד הגבוה, הכול יחד עולה בערך ₪${hi.toLocaleString('en-US')}.`:'הכרטיסייה כאן מספיקה גם לצד הגבוה.',
 waitSub:n=>`במנוי שלכם נכנסים עוד ${n.toLocaleString('en-US')} בכל חודש, אז אפשר לחכות לחידוש. מי שממהר יכול להוסיף כרטיסייה.`,
 pickH:'התיקון שבחרתם',stmtL:'ארבעה פרטים והטיוטה מוכנה. אפשר למלא טלפון, מייל או את שניהם.',
 stFirst:'כדאי קודם להעלות לאתר את תיקוני הנגישות, כי ההצהרה מספרת גם מה עוד לא תוקן. אם מכינים עכשיו, מעדכנים אותה אחר כך בחינם.',
 stDoH:'לפני שמפרסמים',stDo:['כתבו תוך כמה ימים אתם עונים לפניות.','אם מקבלים קהל בעסק, הוסיפו מה נגיש במקום: כניסה, חניה, שירותים.','כדאי שאדם יעבור על האתר עם מקלדת ועם קורא מסך. זו בדיקה אוטומטית, והיא לא ייעוץ משפטי.'],
 editS:'לעדכן את ההצהרה, בחינם',editL:'תיקנתם משהו או שהשתנו פרטים? ההצהרה נכתבת מחדש לפי הדף כמו שהוא עכשיו, ולפי הבדיקה האחרונה של שאר הדפים.',
 redoS:'כבר תיקנתם את זה פעם, והדף השתנה מאז.',redoR:'הדף השתנה מאז התיקון הקודם.',redoP:'הוספתם לדף דברים חדשים מאז?',redoB:'להכין את התיקון מחדש, 2 קרדיטים',redoNo:'שום דבר לא השתנה, אז לא ירדו קרדיטים.',
 cmpFine:'אצלם זה בסדר, ואצלכם עוד לא:',repArea:'ארבעת התחומים',repDone:'מה הוכן',repNext:'מה אפשר לשפר בהמשך',repFrom:(a,z)=>`מ-${a} ל-${z}`,
 keyIn:(n,b,p)=>n?`נכנסו ${n.toLocaleString('en-US')} קרדיטים. יש לכם עכשיו ${b.toLocaleString('en-US')}.`:p&&p!=='pack'?`המנוי מחובר לכרטיסייה הזאת. הקרדיטים של החודש כבר נכנסו קודם, והבאים ייכנסו בחידוש. יש לכם ${b.toLocaleString('en-US')}.`:`המפתח הזה כבר בכרטיסייה שלכם. יש לכם ${b.toLocaleString('en-US')} קרדיטים.`});
Object.assign(T.en,{exA:'What a blind visitor hears',exG:'What shows under the name on Google',exB:['Link, no name','Link, no name','Link, no name','List, no name'],exNo:'Nothing. Google picks a sentence by itself.',
 exP:'The example is a practice page by the W3C, built with mistakes on purpose. Checked on 22 December 2026, with the new score worked out on a copy of the page.',
 lowSide:(hi,lo)=>hi>lo?`The card here fits the low side. Even on the high side, all of it costs about ₪${hi.toLocaleString('en-US')}.`:'The card here is enough for the high side too.',
 waitSub:n=>`Your plan adds ${n.toLocaleString('en-US')} more every month, so you can wait for the renewal. If you are in a hurry, add a card.`,
 pickH:'The fix you picked',stmtL:'Four details and the draft is ready. Fill in a phone, an email or both.',
 stFirst:'It is better to put the accessibility fixes on your site first, because the statement also says what is not fixed yet. If you prepare it now, you can update it later for free.',
 stDoH:'Before you publish it',stDo:['Say how many days it takes you to answer.','If people visit your business, add what is accessible there: entrance, parking, toilets.','Have a person go over the site with a keyboard and a screen reader. This is an automated check, and it is not legal advice.'],
 editS:'Update the statement, free',editL:'Fixed something, or changed your details? The statement is written again from the page as it is now, and from the last check of your other pages.',
 redoS:'You already fixed this once, and the page has changed since.',redoR:'The page changed since the last fix.',redoP:'Added new things to the page since?',redoB:'Prepare this fix again, 2 credits',redoNo:'Nothing has changed, so no credits were used.',
 cmpFine:'Fine on their page, not yet on yours:',repArea:'The four areas',repDone:'What was prepared',repNext:'What can be improved next',repFrom:(a,z)=>`from ${a} to ${z}`,
 keyIn:(n,b,p)=>n?`${n.toLocaleString('en-US')} credits are in. You now have ${b.toLocaleString('en-US')}.`:p&&p!=='pack'?`Your plan is connected to this card. This month\u2019s credits already landed before, and the next ones land when it renews. You have ${b.toLocaleString('en-US')}.`:`This key is already on your card. You have ${b.toLocaleString('en-US')} credits.`});
T.he.err.key_used='המפתח הזה כבר נמצא בכרטיסייה אחרת, או בכרטיסייה שנמחקה. אם הכרטיסייה שלכם, פתחו אותה עם קוד הכרטיסייה. לא הולך? כתבו לי ואסדר.';
T.en.err.key_used='This key is already on another card, or on a card that was deleted. If that card is yours, open it with its card code. If that does not work, write to me and I will sort it out.';
Object.assign(T.he,{lowSide:up=>up?`הכרטיסייה כאן מתאימה לצד הנמוך. אם יחסר, מוסיפים עוד כרטיסייה, ויחד זה ₪${up.toLocaleString('en-US')}.`:'הכרטיסייה כאן מספיקה גם לצד הגבוה.',orBig:(c,p)=>`או מראש לצד הגבוה: ${c} קרדיטים ב-₪${p}`,
 chkAgain:n=>`לבדוק שוב בחינם, ציון ${n}`,cmpKeep:d=>`נבדק ב-${d}. השוואה חוזרת לאותו דף באותו יום לא עולה קרדיטים.`});
Object.assign(T.en,{lowSide:up=>up?`The card here fits the low side. If you run short you add another card, and together that is ₪${up.toLocaleString('en-US')}.`:'The card here is enough for the high side too.',orBig:(c,p)=>`Or cover the high side now: ${c} credits for ₪${p}`,
 chkAgain:n=>`Check again free, score ${n}`,cmpKeep:d=>`Checked on ${d}. Comparing with the same page again on the same day costs nothing.`,repReady:'ready to publish'});
Object.assign(T.he,{outBuy:'להוסיף קרדיטים',orMore:'רוצים עוד? 60 קרדיטים ב-₪69',doneH:'התיקונים לדף הזה מוכנים',withF:n=>`עם התיקונים שהכנתם הציון יגיע ל-${n}.`,cardHero:'מתנה לכל כרטיסייה חדשה',
 copyFirst:'מתחילים ממנו, כי תיקונים אחרים משתמשים בשם ובתיאור שנכתבים כאן.',h1Again:'בודקים עוד אתר?',ledeAgain:n=>`הבדיקה הראשונה של כל אתר בחינם, והתיקונים יורדים מהכרטיסייה שכבר יש לכם.${n===null?'':n===1?' יש בה קרדיט אחד.':` יש בה ${n.toLocaleString('en-US')} קרדיטים.`}`,
 homeP:'דף הבית',allPages:'שאר הדפים',stUpd:'ההצהרה נכתבה מחדש לפי האתר כמו שהוא עכשיו.'});
Object.assign(T.en,{outBuy:'Add credits',orMore:'Want more? 60 credits for ₪69',doneH:'The fixes for this page are ready',withF:n=>`With the fixes you prepared the score reaches ${n}.`,
 copyFirst:'Start here, because other fixes use the name and description written in this one.',h1Again:'Checking another site?',ledeAgain:n=>`The first check of every site is free, and fixes come off the card you already have.${n===null?'':n===1?' It has 1 credit.':` It has ${n.toLocaleString('en-US')} credits.`}`,
 homeP:'Home page',allPages:'The other pages',stUpd:'The statement was written again from the site as it is now.'});
T.he.outH=n=>`לתיקון הזה חסרים ${n===1?'קרדיט אחד':n+' קרדיטים'}`;T.en.outH=n=>`You are ${n===1?'1 credit':n+' credits'} short for this fix`;
Object.assign(T.he,{keepS:'כדאי לשמור עכשיו את קוד הכרטיסייה, למשל בהודעה לעצמכם. בלי סיסמה, הוא הדרך לפתוח אותה ממכשיר אחר או אם הדפדפן נוקה.',allRows:n=>`עוד ${n} תיקונים מוכנים`,nextH2:'התיקון הבא שהכי כדאי',cmpFine:'מה לתקן אצלכם, ואצלם כבר בסדר:'});
Object.assign(T.en,{keepS:'Save your card code now, for example in a message to yourself. There is no password, so the code is how you open the card on another device, or if the browser was cleared.',allRows:n=>`${n} more ready fixes`,nextH2:'The best fix to do next',nextH:'The best fix to start with',cmpFine:'To fix on yours, already fine on theirs:'});
Object.assign(T.he.err,{gone:'הכרטיסייה שהייתה כאן נמחקה, אולי ממכשיר אחר. אפשר לבדוק אתר ולפתוח חדשה, או להיכנס עם קוד של כרטיסייה אחרת.',key_empty:'הדביקו כאן את המפתח מהקבלה.'});
Object.assign(T.en.err,{gone:'The card that was here has been deleted, maybe from another device. Check a site to open a new one, or enter the code of another card.',key_empty:'Paste the key from your receipt here.'});

const freeWords=()=>{
 const h=T.he,e=T.en;
 Object.assign(h,{priceNav:'עזרה ממני',outL:'בכל שבוע, מיום ראשון, נכנסים עד 5 קרדיטים חדשים. וכשתיקון מופיע באתר החי, קרדיט אחד חוזר.',outB:'שאני אעשה את זה בשבילכם',
  handT:'רוצים שאני אכניס את התיקונים?',handS:'אני דייב מרקוביץ׳, 3Shamrocks Studio. שלחו לי את כתובת האתר ואחזור אליכם עם מה שהייתי מתקן קודם.',handL:'לכתוב לי',handM:'נפתח מייל אל dave@3shamrocks.com.',
  handW:[['מכניס את התיקונים לאתר','בלי שתצטרכו לגעת בקוד.'],['בודק כל דף אחרי השינוי','רואים את הציון לפני ואחרי.'],['משפר גם את המראה','כותרות, תמונות ודף בית שמסביר מהר מה אתם עושים.']],
  agree:(a,z)=>`${a}מה נשמר ואיך מוחקים${z}.`,privacy:'פרטיות',closed:'',
  pagesS:h.pagesS.replace('תיקון שכבר קניתם','תיקון שכבר הכנתם')});
 Object.assign(e,{priceNav:'Get my help',outL:'Up to 5 new credits land every week, from Sunday on. And when a fix shows up on your live page, one credit comes back.',outB:'Have me do it for you',
  handT:'Want me to put the fixes in?',handS:'I am Dave Markovich, 3Shamrocks Studio. Send me your website address and I will come back with what I would fix first.',handL:'Write to me',handM:'Opens an email to dave@3shamrocks.com.',
  handW:[['I put the fixes into your site','You don\u2019t have to touch any code.'],['I check every page after the change','You see the score before and after.'],['I improve how it looks too','Headlines, pictures, and a home page that quickly says what you do.']],
  agree:(a,z)=>`${a}What is kept and how to delete it${z}.`,privacy:'Privacy',closed:'',
  pagesS:e.pagesS.replace('A fix you already bought','A fix you already prepared')});
 h.why[0]=['עד 5 קרדיטים בכל שבוע','פותחים את הכרטיסייה מיום ראשון, והיא מתמלאת שוב עד 30 קרדיטים.'];e.why[0]=['Up to 5 credits every week','Open your card from Sunday on, and it fills up again, to 30 credits at most.'];
 h.rules.splice(0,2,['lock','הכלי חינם','אין כאן מה לקנות, ואני לא מבקש כרטיס אשראי. משתמשים בקרדיטים של המתנה ובאלה שנכנסים בכל שבוע.']);e.rules.splice(0,2,['lock','The tool is free','There is nothing to buy here, and I don\u2019t ask for a credit card. You use the free credits and the ones that land every week.']);
 h.rules[2][2]=h.rules[2][2].replace(/ ואם קניתם[\s\S]*$/,'');e.rules[2][2]=e.rules[2][2].replace(/ If you bought credits[\s\S]*$/,'');
 h.tour[3][1]='רוצים שאני אכניס את התיקונים? מכאן כותבים לי.';e.tour[3][1]='Want me to put the fixes in? Write to me from here.';
 h.tourStart[2][1]='רוצים שאני אכניס את התיקונים? מכאן כותבים לי.';e.tourStart[2][1]='Want me to put the fixes in? Write to me from here.';
 h.err.site_free='קרדיטי המתנה של האתר הזה כבר נוצלו בכרטיסיות אחרות.';e.err.site_free='The free credits for this site were already used on other cards.';
};

// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
const dec=u=>{try{return decodeURI(u)}catch{return u}},$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const PRICE={page:2,fix:4,again:2,copy:5,compare:3,statement:10};
const SITE=window.CR_SITE||null,SHOP=window.CR_SHOP||{},shop=k=>/^https:\/\/([a-z0-9-]+\.)?gumroad\.com\/[^\s"'<>]+$/.test(SHOP[k]||'')?SHOP[k]:'',selling=!!shop('60'),FREE=!!SITE&&!selling,note=e=>{try{window.s3hit?.(e)}catch{}};
const S={lang:SITE?SITE.lang:store.get('cr_lang')||(/^he/i.test(navigator.language||'')?'he':'en'),view:'start',mode:'wait',pages:3,data:null,bal:0,fixes:[],busy:null,err:null,open:null,msg:'',cmp:null,rep:false,punched:0,sites:{},tour:-1};
if(FREE)freeWords();
let t=T[S.lang];
const LEAF='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="lf" d="M12 19.5C5.6 14.6 2.4 11.4 2.4 7.6 2.4 4.7 4.6 2.6 7.2 2.6c2 0 3.8 1.2 4.8 3 1-1.8 2.8-3 4.8-3 2.6 0 4.8 2.1 4.8 5 0 3.8-3.2 7-9.6 11.9z"/><path class="st" d="M12 9.5v12"/></svg>';
const I={ // one stroke style, one solid shape in each
 access:'<circle cx="12" cy="4.6" r="2.4" fill="currentColor" stroke="none"/><path d="M4 9h16M12 9v6M12 15l-4 7M12 15l4 7"/>',
 found:'<circle cx="10" cy="10" r="6.8"/><path d="M15 15l6.4 6.4"/><rect x="8" y="8" width="4" height="4" fill="currentColor" stroke="none"/>',
 leads:'<path d="M3 4h18v13H11l-5 4.4V17H3z"/><path d="M7.5 9h9v3h-9z" fill="currentColor" stroke="none"/>',
 look:'<path d="M3 4h18v16H3z"/><path d="M4 19l6-7 4 4 3-3 3.6 4v2z" fill="currentColor" stroke="none"/>',
 lock:'<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" fill="currentColor" stroke="none"/>',
 back:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M21.5 2v7h-7z" fill="currentColor" stroke="none"/>',
 eye:'<path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',
 hand:'<path d="M12 3l10 18H2z"/><path d="M10.8 9h2.4v6h-2.4zM10.8 16.6h2.4V19h-2.4z" fill="currentColor" stroke="none"/>',
 cal:'<path d="M3 5h18v16H3zM8 2v5M16 2v5"/><rect x="7" y="11" width="5" height="5" fill="currentColor" stroke="none"/>',
 many:'<path d="M7 7V3h14v13h-4"/><rect x="3" y="8" width="13" height="13" fill="currentColor" stroke="none"/>',
 pen:'<path d="M3 21l1.6-6L16 3.6 20.4 8 9 19.4z"/><path d="M3 21l1.6-6L9 19.4z" fill="currentColor" stroke="none"/>',
 open:'<path d="M4 20V4h7M20 12v8H4"/><path d="M14 3h7v7z" fill="currentColor" stroke="none"/>'};
const ico=(k,c='currentColor',z=28)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" stroke-linejoin="miter" style="color:var(--${c})" aria-hidden="true">${I[k]}</svg>`;
const HUE={access:'violet-ink',found:'ocean-ink',leads:'leaf-ink',look:'gold-ink'},HUED={access:'violet-light',found:'cyan',leads:'leaf',look:'gold'};
const leaves=n=>`<span class="lvs" aria-hidden="true">${LEAF.repeat(n)}</span>`;
const crs=n=>n===1?t.cr1:`${n} ${t.cr}`;
const price=n=>`<span class="price">${LEAF}<span>${crs(n)}</span></span>`;
const arrow='<svg class="flip" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M3 12h16M13 5l7 7-7 7"/></svg>';

const PROJECT='otkvebgrdiayjnqrytrn';let mcp=null,ready;
async function connect(){
  if(window.CR_FN){S.mode='live';return}
  if(!window.claude?.use){S.mode='rec';return}
  mcp=await Promise.race([window.claude.use('mcp').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),9000))]);
  S.mode=mcp?'live':'rec';
}
async function sql(q){
  const r=await mcp.callTool('Supabase','execute_sql',{project_id:PROJECT,query:q});
  const parts=[r.result?.payload,r.payload,...(r.result?.content||[]).map(c=>c.text)].filter(Boolean);
  for(const p of parts){let s=typeof p==='string'?p:JSON.stringify(p);try{const o=typeof p==='string'?JSON.parse(p):p;if(o&&typeof o.result==='string')s=o.result;else if(Array.isArray(o))return o}catch{}
    const m=s.match(/<untrusted-data-[^>]*>\s*(\[[\s\S]*\])\s*<\/untrusted-data/);if(m)return JSON.parse(m[1])}
  throw new Error('shape');
}
async function call(body){
  try{
    if(S.mode==='rec')return await recorded(body);
    if(window.CR_FN){const ask=async()=>(await fetch(window.CR_FN,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})).json();let r=await ask();if(r.why==='busy'&&body.do==='fix'){await new Promise(z=>setTimeout(z,2500));r=await ask()}return r} // a busy writer costs no credits, so ask once more before telling the visitor
    const b64=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(body))));
    const [{id}]=await sql(`select public.cr_preview_call('${b64}') as id`);
    for(let i=0;i<70;i++){await new Promise(r=>setTimeout(r,i<6?900:1700));const [row]=await sql(`select status_code, content, error_msg from net._http_response where id=${Number(id)}`);if(row){if(row.error_msg||!row.content)return{ok:false,why:'server'};return JSON.parse(row.content)}}
    return{ok:false,why:'server'};
  }catch(e){
    const denied=/denied|consent|not_connected|unauthor|forbidden|not_granted/i.test((e?.code||'')+(e?.message||''));
    if(mcp&&denied){S.mode='rec';return{ok:false,why:'rec'}}
    return{ok:false,why:'offline'};
  }
}
let recI=0;
async function recorded(b){
  await new Promise(r=>setTimeout(r,900));
  if(!REC)return{ok:false,why:'offline'};
  if(b.do==='check'){if(b.key&&S.data)return{...structuredClone(REC.check),key:'',given:0,cost:0,back:[],balance:S.bal,fixes:S.fixes,again:true};recI=0;return structuredClone(REC.check)}
  if(b.do==='fix'){const f=REC.fixes[recI];if(!f||f.fixed.fix!==b.fix)return S.bal<4?{ok:false,why:'credits',balance:S.bal,need:4}:{ok:false,why:'busy'};recI++;return structuredClone(f)}
  return{ok:false,why:'offline'};
}

const SEV={critical:10,serious:6,moderate:3,minor:1},ITEMW={found:100/6/4,leads:5,look:100/6/4};
const itemGain=l=>l.kind==='advisory'||l.kind==='legal'?0:l.meter==='access'?(SEV[l.sev]||1)*(l.count>=10?1.5:1)/4:ITEMW[l.meter]||0;
const HAND=[[1,1190],[5,1290],[10,1490],[20,1890],[35,2490],[60,3400]];
const here=f=>f.url===S.data.url||f.fix==='statement'; // one statement for a whole site
const PACKS=[[60,69],[130,129],[280,229],[450,319],[700,449]];
const TEMPLATE=new Set(['lang','zoom','main','keyboard','schema','call','share','buttons']);
function estimate(n){ // credits for every fix that raises the score. Low: template fixes count once. High: every page is built on its own.
  let first=35,low=11,high=21,spent=0;
  if(S.data){const g={};for(const l of S.data.list)if(l.fix&&l.fix!=='statement')g[l.fix]=(g[l.fix]||0)+itemGain(l);
    const mine=S.fixes.filter(f=>f.fix!=='statement'),keys=new Set([...Object.keys(g).filter(k=>g[k]>0),...mine.filter(f=>f.url===S.data.url).map(f=>f.fix)]),per=[...keys].filter(k=>k!=='copy');
    first=[...keys].reduce((a,k)=>a+(k==='copy'?PRICE.copy:PRICE.fix),0);const c=PRICE.page+(keys.has('copy')?PRICE.copy:0);low=c+2*per.filter(k=>!TEMPLATE.has(k)).length;high=c+2*per.length;
    spent=mine.reduce((a,f)=>a+f.cost,0)+PRICE.page*(new Set((S.data.history||[]).map(h=>h.url)).size-1)}
  return{first,low,high,a:first+low*(n-1),b:first+high*(n-1),spent:Math.max(0,spent)};
}
const packSum=c=>{const k=Math.floor(c/700),rest=c-k*700,p=rest?PACKS.find(q=>q[0]>=rest):null;return k*449+(p?p[1]:0)}; // the price of c credits in cards
function offer(n,free=30){const e=estimate(n),miss=e.a-e.spent-free;if(S.want>free&&miss<S.want-free)return{c:60,p:69,miss:S.want-free,wait:true};if(miss<=0){const low=S.data?Math.min(...groups().open.filter(x=>x.gain>0&&x.key!=='statement').map(x=>x.cost)):0;return Number.isFinite(low)&&low>free?{c:60,p:69,miss:low-free,wait:true}:null}const p=PACKS.find(q=>q[0]>=miss)||PACKS.at(-1);return{c:p[0],p:p[1],miss,wait:miss<=10,big:miss>700}}
const costOf=k=>k==='statement'?PRICE.statement:k==='copy'?PRICE.copy:S.fixes.some(f=>f.fix===k&&f.url!==S.data?.url)?PRICE.again:PRICE.fix;
function groups(){ // findings of this page, grouped by the ready fix that solves them
  const d=S.data,mine=new Set(S.fixes.filter(f=>here(f)&&(!f.verified||f.fix==='statement')).map(f=>f.fix)),was=new Set(S.fixes.filter(f=>f.url===d.url&&f.verified).map(f=>f.fix)),g={},hand=[];
  for(const l of d.list){if(l.fix){(g[l.fix]??={key:l.fix,items:[],gain:0,meter:l.meter}).items.push(l);g[l.fix].gain+=itemGain(l)}else hand.push(l)}
  const open=Object.values(g).filter(x=>!mine.has(x.key)).map(x=>({...x,tpl:TEMPLATE.has(x.key)&&S.fixes.some(f=>f.fix===x.key&&f.url!==d.url&&!f.verified),redo:was.has(x.key),cost:was.has(x.key)&&x.key!=='copy'?PRICE.again:costOf(x.key),n:x.items.reduce((a,i)=>a+i.count,0)})).sort((a,b)=>b.gain/b.cost-a.gain/a.cost||a.cost-b.cost);
  if(S.mode==='rec'&&REC.fixes[recI]){const i=open.findIndex(x=>x.key===REC.fixes[recI].fixed.fix);if(i>0)open.unshift(...open.splice(i,1))}
  if(open.some(x=>x.key==='copy'&&x.gain>0)&&S.mode!=='rec')open.sort((a,b)=>(b.key==='copy')-(a.key==='copy'));open.sort((a,b)=>a.tpl-b.tpl);
  return{open,hand:hand.sort((a,b)=>itemGain(b)-itemGain(a))};
}

function card(bal,o={}){
  const on=Math.max(0,Math.min(30,bal)),out=30-on;let c='';
  for(let i=0;i<30;i++){const gone=i<out,isNew=gone&&i>=out-(o.fresh||0);c+=`<span class="cell${gone?' out':''}${isNew?' new':''}" ${isNew?`style="--n:${i-(out-o.fresh)}"`:''}>${gone?'':LEAF}</span>`}
  return `<div class="card${o.cls||''}" style="--behind:var(--${o.behind||'deep'})"><div class="top"><b>${t.card}</b><img src="${ASSET.logoBlack}" alt="3Shamrocks Studio" width="130" height="22"></div><div class="cells" aria-hidden="true">${c}</div><div class="sum"><span class="num">${bal}</span><p><b>${o.hero?t.cr+' '+t.cardHero:bal===1?t.cr1+(S.lang==='he'?' נשאר בכרטיסייה':' left on your card'):t.cr+' '+t.cardS}</b>${o.hero?t.cardHeroS:bal>30?t.more(bal-30):t.used(S.mode==='rec'?out:S.used||0)}</p></div></div>`;
}
const busy=arr=>`<div class="busy" role="status"><span class="p">${LEAF.repeat(3)}</span><span id="busyT">${arr[0]}</span></div>`;
const errBox=w=>w?`<p class="err" role="alert">${esc(t.err[w]||t.err.server)}</p>`:'';
const bar=(v,g)=>`<span class="lv"><i style="width:${v}%"></i>${g>v?`<u style="inset-inline-start:${v}%;width:${g-v}%"></u>`:''}</span>`;

function header(){
  const rec=S.mode==='rec';
  return `<a class="skip" href="#main" data-do="skip">${t.skip}</a>${SITE?'':`<div class="strip"><div class="wrap"><b>${t.strip}</b><span>${t.stripPay}${rec?' '+t.stripRec:''}</span></div></div>`}
  <header class="deep"><div class="wrap bar"><a href="#start" data-do="home" aria-label="${t.home}"><img src="${ASSET.logo}" alt="3Shamrocks Studio" width="178" height="30"></a><nav aria-label="3Shamrocks"><button class="lang" data-do="tour">${t.how}</button><button class="lang" data-do="lang" lang="${S.lang==='he'?'en':'he'}">${t.other}</button></nav></div></header>`;
}
function goForm(id='go'){
  if(S.busy==='open')return busy([t.opening]);
  if(S.ask)return `<div class="err ask" role="alert"><p>${t.askP(`<span dir="ltr">${esc(short(S.ask.url))}</span>`,S.ask.cost)}</p><div class="acts"><button class="btn low" data-page="${esc(S.ask.url)}">${t.askB(S.ask.cost)}</button><button class="txt" data-do="noask">${t.back}</button></div></div>`;
  if(S.busy==='check')return busy(t.wait);
  if(S.mode==='rec')return `<div class="acts"><button class="btn" data-do="rec">${t.recBtn} ${arrow}</button></div><p class="small" style="margin-top:14px">${esc(REC.note[S.lang])}</p>${errBox(S.err)}`;
  return `<form class="go" id="${id}" novalidate><label for="${id}-u">${t.addr}</label><input class="field" id="${id}-u" name="url" type="text" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" placeholder="${t.ph}" value="${esc(S.typed||'')}" ${S.err?'aria-invalid="true"':''}><button class="btn">${t.go} ${arrow}</button>${errBox(S.err)}</form>`;
}
function start(){
  const key=store.get('cr_key');
  return `<main id="main" tabindex="-1"><section class="deep flies hero"><div class="wrap"><div><h1>${key?t.h1Again:t.h1}</h1><p class="lede">${S.mode==='rec'?t.ledeRec:key?t.ledeAgain(S.data||Object.keys(S.sites).length?S.bal:null):t.lede}</p>${S.gone?`<p class="note" role="status" style="margin-top:18px">${t.forgot}</p>`:''}${S.wait?`<p class="note" role="status" style="margin-top:18px">${t.keyWait}</p>`:''}${goForm()}
  ${S.mode==='rec'?'':`<p class="small" style="margin-top:14px">${t.free1} ${t.priv}${SITE?` ${t.agree(`<a href="${SITE.base}${S.lang==='en'?'en/':''}${FREE?'privacy':'terms'}/">`,'</a>')}`:''}</p>`}
  ${S.mode==='rec'?'':`<div class="acts" style="margin-top:6px">${key&&!Object.keys(S.sites).length?`<button class="txt" data-do="resume">${t.back}</button>`:''}<details ${S.codeOpen?'open':''}><summary>${t.haveCode}</summary><form class="inline" id="code"><label class="sr" for="codeI">${t.codeLbl}</label><input class="inp" id="codeI" dir="ltr" autocomplete="off" placeholder="${t.codeLbl}" value="${esc(S.codeVal||'')}"><button class="btn line low">${t.open}</button>${errBox(S.codeErr)}</form></details></div>`}${Object.keys(S.sites).length?`<div class="mine"><b>${t.mine}</b><ul>${Object.entries(S.sites).map(([h,v])=>`<li><button class="txt" data-site="${esc(h)}"><span dir="ltr">${esc(h)}</span></button><span>${v??''}</span></li>`).join('')}</ul></div>`:''}</div>
  <div class="herocard sprout"><div class="mini"><img src="${ASSET.mini}" alt="${S.lang==='he'?'הדמות של דייב מרקוביץ׳':'Dave Markovich as a small 3D figure'}" width="104" height="236"></div>${S.data?card(S.bal):card(30,{hero:1})}</div></div></section><span class="river" aria-hidden="true"></span>
  ${S.mode==='rec'?'':exSec()}
  <section class="teal sec"><div class="wrap split"><div><h2>${t.buyH}</h2><p class="lede">${t.buyL}</p><p class="lede" style="margin-top:14px"><b>${t.buyL2}</b></p></div><ul class="menu">${t.menu.map(([n,b,s])=>`<li><b>${b}</b>${n?`<span class="lvs"><span class="sr">${crs(n)}</span>${LEAF.repeat(n)}</span>`:`<span class="free">${t.freeW}</span>`}<span class="small">${s}</span></li>`).join('')}</ul></div></section>
  ${priceSec()}
  ${whySec()}${rulesSec()}</main>${foot()}`;
}
const EX={n:['home page','news page','tickets page','Select service'],d:'CityLights is the new portal for visitors and residents to find out what is on, book tickets, and get the latest news. Explore the site today.'};
const exSec=()=>{const en=x=>`<span lang="en" dir="ltr" style="display:block;text-align:start">${x}</span>`,L=(c,h,li,d)=>`<div class="film ${c}"><h3 style="font-size:17px;margin-bottom:10px">${h}</h3><p><b>${t.exA}</b></p><ul class="exl">${li}</ul><p style="margin-top:14px"><b>${t.exG}</b></p>${d}</div>`;return `<section class="sec mist ex"><div class="wrap split"><div><h2>${t.exH}</h2><p class="exs"><span class="sr">${t.exS}</span><b aria-hidden="true">44</b><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="var(--leaf-ink)" stroke-width="3" stroke-linecap="square" aria-hidden="true" class="flip"><path d="M3 12h16M13 5l7 7-7 7"/></svg><b aria-hidden="true">68</b></p><p class="lede">${t.exL}</p></div><div><div class="lightbox" style="margin-top:0">${L('b',t.before,t.exB.map(x=>`<li>${x}</li>`).join(''),`<p>${t.exNo}</p>`)}${L('a',t.after,EX.n.map(x=>`<li>${en(x)}</li>`).join(''),`<p>${en(EX.d)}</p>`)}</div><p class="small" style="margin-top:12px">${t.exP}</p></div></div></section>`};
const mailHand=()=>`mailto:dave@3shamrocks.com?subject=${encodeURIComponent('3Shamrocks: '+(S.data?.host||t.handT))}`;
const freeSec=()=>`<section class="sec mist" id="price" tabindex="-1"><div class="wrap split"><div><h2>${t.handT}</h2><p class="lede">${t.handS}</p><div class="acts" style="margin-top:24px"><a class="btn" href="${mailHand()}">${t.handL} ${arrow}</a></div><p class="small" style="margin-top:12px">${t.handM}</p></div><ul class="menu">${t.handW.map(([b,s])=>`<li><b>${b}</b><span class="small">${s}</span></li>`).join('')}</ul></div></section>`;
function priceSec(){
  if(FREE)return freeSec();
  const n=S.pages,free=S.data?Math.max(0,S.bal):30,o=offer(n,free),h=HAND.find(x=>n<=x[0]),real=S.data?.pages;
  return `<section class="sec mist" id="price" tabindex="-1"><div class="wrap"><h2>${t.priceH}</h2><p class="lede" style="margin-top:14px">${real&&n===Math.min(60,real.n)?esc(t.priceReal(real.n,S.data.host)):t.priceL}</p>
  <div class="pages"><label for="pg"><span>${t.pagesL}</span><output id="pgo" for="pg">${n===60?'60+':n}</output></label><input type="range" id="pg" min="1" max="60" value="${n}"></div><div id="ticket">${ticket(n,free,o,h)}</div></div></section>`;
}
const pageDone=()=>!!S.data&&S.fixes.length>0&&!groups().open.some(x=>x.gain>0&&x.key!=='statement');
const buyBtn=(k,label,cls)=>shop(k)?`<a class="${cls}" href="${esc(shop(k))}" target="_blank" rel="noopener" data-do="bought">${label}<span class="sr"> (${t.newWin})</span></a>`:SITE?(cls==='txt'?'':`<p class="note">${t.closed}</p>`):`<button class="${cls}" data-do="buy">${label}</button>`;
const keyBox=()=>selling||S.lic?`<div class="keybox" id="keybox" tabindex="-1">${S.bought?`<p class="note" role="status">${t.keyGo}</p>`:''}<h3>${t.keyH}</h3><p class="small">${t.keyL}</p><form class="inline" id="lic"><label class="sr" for="licI">${t.keyLbl}</label><input class="inp" id="licI" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t.keyLbl}" value="${esc(S.licVal||'')}"><button class="btn line" ${S.busy?'disabled':''}>${S.busy==='lic'?t.wait1:t.keyB}</button>${errBox(S.licErr)}</form>${S.licOk?`<p class="note ok" role="status">${t.keyIn(...S.licOk)}</p>${S.data?`<p class="small" style="margin-top:14px">${t.keepS}</p><div class="acts"><button class="btn line low" data-do="copykey">${t.retB}</button><button class="btn low" data-do="tofix">${t.goOn}</button></div>`:''}`:''}</div>`:'';
function ticket(n,free,o,h){
  const e=estimate(n),hi=e.b-e.spent-free,pre=o&&n>1&&hi>o.c?PACKS.find(q=>q[0]>=hi):null;
  return `<p class="small math"><b>${t.mathF(n,e.a,e.b)}</b> ${S.data?t.mathBal(free,e.spent):t.mathFree(free)}${o&&n>1&&e.b>e.a?' '+t.lowSide(hi>o.c?o.p+packSum(hi-o.c):0):''}</p><details class="small"><summary>${t.mathHow}</summary><p>${t.mathHowT(e.first,e.low,e.high)}</p></details>
  ${S.sub?`<p class="note" style="margin-bottom:18px;max-width:860px">${t.subOn(S.sub)}</p>`:''}<div class="ticket"><div class="stub deep">${o?`<h3>${o.wait?t.waitT(o.miss):t.packT(1,o.c)}</h3>${o.wait?`<p>${S.sub?t.waitSub(S.sub):t.waitS}</p>`:''}${o.big?`<p>${t.big}</p>`:''}<p class="cost"><span dir="ltr">₪${o.p}</span><small>${o.wait?t.packT(1,o.c)+', ':''}${t.once}</small></p><p>${t.never}</p><div class="stack" aria-hidden="true">${`<span class="mc"><i></i>${LEAF.repeat(5)}</span>`.repeat(Math.min(8,Math.round(o.c/30)))}</div>${buyBtn(o.c,t.buy(o.c,o.p),'btn'+(o.wait?' line':''))}${pre&&selling?`<p style="margin-top:14px">${buyBtn(pre[0],t.orBig(pre[0],pre[1]),'txt')}</p>`:''}${selling?`<p class="small" style="margin-top:12px">${t.keyNext}</p>`:''}`:`<h3>${pageDone()?t.doneH:t.enough}</h3><p>${pageDone()?t.doneS:t.enoughS}</p><div class="stack" aria-hidden="true"><span class="mc"><i></i>${LEAF.repeat(5)}</span></div>${selling?`<p style="margin-top:14px">${buyBtn('60',t.orMore,'txt')}</p>`:''}`}${S.closed?`<p class="note" role="status">${t.closed}</p>`:''}</div>
  <ul class="ways"><li>${ico('cal','violet-ink')}<b>${t.monT}</b><span class="amt">${t.monA}</span><span class="small">${t.monS}</span>${S.sub?'':buyBtn('month',t.monB,'txt')}</li>
  <li>${ico('many','ocean-ink')}<b>${t.stT}</b><span class="amt">${t.stA}</span><span class="small">${t.stS}</span>${S.sub?'':buyBtn('studio',t.stB,'txt')}</li>
  <li>${ico('pen','gold-ink')}<b>${t.handT}</b><span class="amt">${t.handA(n<60&&h?h[1]:0)}</span><span class="small">${n<60&&h?t.handV(h[1]):''}${t.handS}</span><a class="txt" href="mailto:dave@3shamrocks.com?subject=${encodeURIComponent('3Shamrocks: '+(S.data?.host||t.handT))}">${t.handL}</a></li></ul></div>${selling?`<p class="small payn">${t.payN} <a href="${SITE?SITE.base:'/credits/'}${S.lang==='en'?'en/':''}terms/#refund">${t.terms}</a></p>`:''}${keyBox()}${S.view==='work'?`<button class="txt" data-do="rules">${t.rulesH}</button>`:''}`;
}
const whySec=()=>{const d=new Date().getDay();return `<section class="deep sec"><div class="wrap split"><div><h2>${t.whyH}</h2><p class="lede" style="margin:16px 0 26px">${t.whyL}</p><div class="week" role="img" aria-label="${t.why[0][0]}. ${t.why[0][1]}">${t.days.map((x,i)=>`<div class="day${i===0&&!S.sub?' sun':''}${i===d?' today':''}"><span>${x}</span>${i===0&&!S.sub?`<span>${t.plus5}</span>`:''}${i===d?`<span>${t.today}</span>`:''}</div>`).join('')}</div>${SITE?`<div class="acts" style="margin-top:22px"><a class="btn line" href="${SITE.base}sunday-${S.lang}.ics" download>${t.cal}</a></div><p class="small" style="margin-top:8px">${t.calS}</p>`:''}</div><ul class="why">${t.why.map(([b,s],i)=>`<li>${ico(['cal','back','look','open'][i],['gold','leaf','cyan','violet-light'][i])}<b>${b}</b><span class="small">${s}</span></li>`).join('')}</ul></div></section>`};
const rulesSec=()=>`<section class="sec mist" id="rules" tabindex="-1"><div class="wrap split"><h2>${t.rulesH}</h2><ul class="why">${t.rules.map(([k,b,s],i)=>`<li>${ico(k,['violet-ink','leaf-ink','ocean-ink','violet-ink','gold-ink'][i])}<b>${b}</b><span class="small">${s}</span></li>`).join('')}</ul></div></section>`;
const foot=()=>`<footer class="nite"><div class="wrap"><span>${t.foot}, <a href="mailto:dave@3shamrocks.com">dave@3shamrocks.com</a></span><a href="https://3shamrocks.com/a11y/accessibility-statement.html" target="_blank" rel="noopener">${t.stmtLink}</a>${SITE?`${FREE?`<a href="${SITE.base}${S.lang==='en'?'en/':''}privacy/">${t.privacy}</a>`:`<a href="${SITE.base}${S.lang==='en'?'en/':''}terms/">${t.terms}</a><a href="${SITE.base}${S.lang==='en'?'en/':''}terms/#privacy">${t.privacy}</a>`}<a href="/">${t.studio}</a>`:''}<span dir="ltr">© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.</span></div></footer>`;

const dial=(v,g)=>{const C=2*Math.PI*54;return `<svg class="dial" viewBox="0 0 128 128" role="img" aria-label="${t.score}: ${v} ${t.of}"><circle cx="64" cy="64" r="54" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="12"/>${g>v?`<circle cx="64" cy="64" r="54" fill="none" stroke="var(--gold)" stroke-width="12" stroke-dasharray="${g/100*C} ${C}" transform="rotate(-90 64 64)"/>`:''}<circle cx="64" cy="64" r="54" fill="none" stroke="var(--leaf)" stroke-width="12" stroke-dasharray="${v/100*C} ${C}" transform="rotate(-90 64 64)"/><text x="64" y="74" text-anchor="middle">${v}</text><text class="of" x="64" y="96" text-anchor="middle">100</text></svg>`};
const readyTotal=()=>{const f=S.fixes.filter(f=>f.url===S.data.url&&!f.verified&&f.after&&f.fix!=='statement').at(-1);return f?f.after.after:null};
function work(){
  const d=S.data,g=groups(),r=readyTotal(),pct=m=>m.score;
  return `<div class="dock"><div class="wrap"><span class="c" aria-live="polite">${LEAF.replace('<svg','<svg width="28" height="28"')}${S.bal===1?t.cr1:`<b>${S.bal}</b> ${t.cr}`}</span><span class="small dh" style="color:inherit" dir="ltr">${esc(d.host)}</span><button class="txt sp" data-do="price">${t.priceNav}</button><button class="txt" data-do="home">${t.newSite}</button></div></div>
  <main id="main" tabindex="-1"><section class="deep site"><div class="wrap"><div><h1 tabindex="-1" id="top">${esc(d.name||d.host)}</h1><p class="small" style="margin-top:8px">${t.checked}: <a class="url" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">${esc(short(d.url))}</a> (${when(d.at)})</p>
  <div class="score">${dial(d.m.total,r?r.total:0)}<div><p class="verdict">${t.scoreL(d.m.total)}</p>${r&&r.total>d.m.total?`<p style="margin-top:8px">${t.withF(r.total)}</p>`:''}${!S.fixes.some(f=>f.url===d.url)&&g.open.length&&S.mode!=='rec'?`<p style="margin-top:14px"><button class="btn low" data-do="tofix">${t.toFix} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M12 3v16M5 13l7 7 7-7"/></svg></button></p>`:''}${S.note?.()?`<p class="note" role="status" style="margin-top:12px">${S.note()}</p>${S.keep?`<p style="margin-top:12px"><button class="btn line low" data-do="copykey">${t.retB}</button></p><p class="small" style="margin-top:6px">${t.keepS}</p>`:''}`:''}</div></div>
  <div class="mets">${['access','found','leads','look'].map(k=>`<div class="met">${ico(k,HUED[k],24)}<span>${t.met[k]}</span><span class="n">${pct(d.m[k])}</span>${bar(pct(d.m[k]),r?r.m[k].score:0)}<span class="small" style="grid-column:1/-1;font-weight:400">${t.metH[k]}. ${t.okOf(d.m[k].ok,d.m[k].n)}</span></div>`).join('')}</div></div>
  <div style="justify-self:center;width:100%;max-width:520px">${card(S.bal,{fresh:S.punched})}</div></div></section><span class="river" aria-hidden="true"></span>
  <section class="sec mist" style="padding-top:44px"><div class="wrap">${nextBox(g)}${doneList()}${rowsOpen(g)}</div></section>
  ${pagesSec()}${handSec(g)}${moreSec()}${priceSec()}${whySec()}</main>${foot()}`;
}
const short=u=>{try{const x=new URL(u);return x.hostname.replace(/^www\./,'')+(x.pathname==='/'?'':dec(x.pathname))}catch{return u}};
const when=a=>new Date(a).toLocaleDateString(S.lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'long',year:'numeric'});
function nextBox(g){
  const x=g.open[0];
  if(!x)return `<h2 id="next">${t.allH}</h2><p class="lede" style="margin-top:12px">${t.allL}</p>`;
  if(S.busy==='fix')return `<div id="next" tabindex="-1">${busy(t.waitF)}</div>`;
  const cur=S.pick&&g.open.find(o=>o.key===S.pick)||x,[n,w]=t.fix[cur.key],lack=cur.cost-S.bal;
  if(lack>0&&pageDone()&&!S.pick)return `<h2 id="next" tabindex="-1">${t.doneH}</h2><p class="lede" style="margin:12px 0 20px">${t.onlyS(g.open.map(x=>`${t.fix[x.key][0]} (${crs(x.cost)})`).join(', '))}</p>${errBox(S.err)}`;
  if(lack>0)return `<h2 id="next" tabindex="-1">${t.outH(lack)}</h2><p style="margin-top:12px"><b>${n}</b></p><p class="lede" style="margin:12px 0 20px">${t.outL}</p><button class="btn" data-do="price">${selling?t.outBuy:t.outB} ${arrow}</button>${errBox(S.err)}`;
  const first=cur.items[0];
  return `<div id="next" tabindex="-1"><h2>${cur!==x?t.pickH:S.fixes.some(f=>f.url===S.data.url)?t.nextH2:t.nextH}</h2>${errBox(S.err)}<div class="next${cur.key==='statement'?' one':''}"><div class="l"><h3>${n}</h3><p>${w}</p><p class="small">${first.meter==='access'&&cur.n>1?`<b>${t.places(cur.n)}.</b> `:''}${esc(first.meter==='access'?first.t[S.lang]+'.':cur.items.map(i=>i.how[S.lang]).join(' '))}</p>${cur.redo?`<p class="small tip">${t.redoS}</p>`:''}${cur===x&&cur.key==='copy'&&g.open.some(o=>['schema','share'].includes(o.key))?`<p class="small tip">${t.copyFirst}</p>`:''}${needs(cur)}${cur.key==='statement'?(g.open.some(o=>o.meter==='access'&&o.key!=='statement')||S.fixes.some(f=>here(f)&&!f.verified&&f.fix!=='statement')?`<p class="small tip">${t.stFirst}</p>`:'')+stmtForm():''}</div>
  <div class="r">${Math.round(cur.gain)>0?`<p><span class="gain" dir="${S.lang==='he'?'rtl':'ltr'}">${t.gain(Math.max(1,Math.round(cur.gain)))}</span><br>${t.gainS}</p>`:`<p><b>${t.gain0}</b></p>`}${cur.key==='statement'?'':`<button class="btn" data-fix="${cur.key}">${t.fixB}, ${price(cur.cost)}</button>`}<p class="small">${t.afterB(S.bal-cur.cost)}</p></div></div></div>`;
}
const stmtForm=(f)=>{const D=S.st||S.fixes.find(q=>q.d)?.d||{};return `<form class="stmt" id="stmt" novalidate>${f?'':`<p class="small" style="margin:0">${t.stmtL}</p>`}<label>${t.biz}<input class="inp" name="biz" value="${esc(D.biz||D.name||(S.data.name!==S.data.host?S.data.name:'')||S.fixes.map(f=>f.fix==='schema'&&(/"name": "((?:[^"\\]|\\.)*)"/.exec(f.pairs?.[0]?.after||'')||[])[1]).find(Boolean)||'')}" autocomplete="organization"></label><label>${t.who}<input class="inp" name="who" ${S.stBad==='who'?'aria-invalid="true" aria-describedby="stE"':''} value="${esc(D.who||'')}" autocomplete="name"></label><label>${t.phone}<input class="inp" name="phone" ${S.stBad==='phone'?'aria-invalid="true" aria-describedby="stE"':''} value="${esc(D.phone||'')}" inputmode="tel" dir="ltr" autocomplete="tel"></label><label>${t.email}<input class="inp" name="email" ${S.stBad==='email'?'aria-invalid="true" aria-describedby="stE"':''} value="${esc(D.email||'')}" inputmode="email" dir="ltr" autocomplete="email"></label>${S.stErr?`<p class="err" role="alert" id="stE">${esc(t.err[S.stErr])}</p>`:''}<button class="btn" style="justify-self:start">${f?t.editS:`${t.stmtB}, ${price(PRICE.statement)}`}</button></form>`};
function rowsOpen(g){
  const cur=(S.pick&&g.open.find(o=>o.key===S.pick)||g.open[0])?.key,rest=g.open.filter(x=>x.key!==cur);if(!rest.length)return'';{const i=rest.findIndex(x=>x.key==='statement');if(i>3)rest.splice(3,0,...rest.splice(i,1))}
  return `<h2 style="margin-top:56px">${t.moreH}</h2><ul class="rows">${rest.map((x,i)=>`${i===4&&!S.allRows&&rest.length>5?`<li class="mr"><button class="txt" data-do="allrows">${t.allRows(rest.length-4)}</button></li>`:''}<li${i>=4&&!S.allRows&&rest.length>5?' hidden':''}>${ico(x.meter,HUE[x.meter])}<b>${t.fix[x.key][0]}</b><span class="small">${t.fix[x.key][1]} ${Math.round(x.gain)>0?`<b style="font-size:inherit">${cap(t.gain(Math.round(x.gain)))} ${t.gainS}.</b>`:t.gain0+'.'}${x.tpl?` <b class="tip" style="font-size:inherit">${t.tplS}</b>`:x.redo?` <b class="tip" style="font-size:inherit">${t.redoR}</b>`:''}</span><button class="btn line low act" ${x.key==='statement'||x.cost>S.bal?`data-pick="${x.key}"`:`data-fix="${x.key}"`} ${S.busy||(S.mode==='rec')?'disabled':''} aria-label="${t.fixB}: ${t.fix[x.key][0]}, ${crs(x.cost)}">${price(x.cost)}</button></li>`).join('')}</ul>`;
}
const attrOf=c=>{const m=/\s(alt|aria-label|title)="([^"]*)"/.exec(c);const has=/\s(alt|aria-label|title)(=|\s|>)/.test(c);return{v:m?m[2].replace(/&quot;/g,'"').replace(/&amp;/g,'&'):'',has}};
function view(f){ // before and after the way a person meets it; the code comes under it
  const p=f.pairs||[],L=(c,h,b)=>`<div class="film ${c}" ><h4>${h}</h4>${b}</div>`;
  if(f.fix==='copy'){const [ti,de,h1]=p,G=(k)=>`<div class="goog"><span class="u">${esc(short(f.url))}</span><span class="t" dir="auto">${esc(ti[k]||t.empty)}</span><span dir="auto" style="display:block">${esc((de[k]||t.empty).slice(0,170))}</span></div><p dir="auto" style="margin-top:12px;font:900 20px/1.15 var(--head)">${esc(h1[k]||t.empty)}</p>`;return L('b',t.before,G('before'))+L('a',t.after,G('after'))}
  if(['pictures','buttons','fields','frames'].includes(f.fix)){const pic=x=>f.fix==='pictures'?(/\bsrc="([^"]+)"/.exec(x.loc||x.before||'')||[])[1]?.split(/[?#]/)[0].split('/').pop()||'':'',show=[...p].map(x=>({b:attrOf(x.before),a:attrOf(x.after),s:dec(pic(x)).slice(0,40)})).sort((x,y)=>(y.a.v?1:0)-(x.a.v?1:0)).slice(0,5),li=k=>`<ul>${show.map(x=>`<li dir="auto">${esc(x[k].v||(f.fix==='pictures'?(k==='a'?t.deco:t.noDesc):t.noName))}${x.s?`<span class="small" dir="ltr" style="display:block;text-align:start"><bdi>${esc(x.s)}</bdi></span>`:''}</li>`).join('')}</ul>`;return L('b',t.before,li('b'))+L('a',t.after,li('a')+(p.length>5?`<p class="small" style="margin-top:8px">${t.andMore(p.length-5)}</p>`:''))}
  if(f.fix==='call')return L('b',t.before,`<p dir="ltr">${esc(p[0].before)}</p>`)+L('a',t.after,`<p dir="ltr"><u>${esc(p[0].before)}</u></p>`);
  if(f.fix==='share'){const g=k=>k==='title'&&p[0].title?p[0].title:k==='image'&&p[0].src?p[0].src:(new RegExp(`og:${k}" content="([^"]*)"`).exec(p[0].after)||[])[1]||'';return L('b',t.before,`<p dir="ltr">${esc(short(f.url))}</p>`)+L('a',t.after,`<div style="border:2px solid var(--night)"><div style="background:var(--ocean);color:#fff;padding:22px 12px;direction:ltr;overflow-wrap:anywhere;font-size:14px">${esc(dec(g('image').split('/').pop()||''))}</div><p style="padding:10px 12px;font-weight:700">${esc(g('title').replace(/&quot;/g,'"').replace(/&amp;/g,'&'))}</p></div>`)}
  return'';
}
const Q=v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const lines=f=>`<ul class="lines">${f.pairs.slice(0,3).map((p,i)=>`<li><span><b>${t.lbl[i]}</b><span dir="auto">${esc(p.after)}</span></span><button class="btn line low" data-line="${S.fixes.indexOf(f)}:${i}" aria-label="${t.copy1}: ${t.lbl[i]}">${t.copy1}</button></li>`).join('')}</ul>`;
const cutW=v=>v.length>70?v.slice(0,70).replace(/\s+\S*$/,'')+'…':v;
const blocks=f=>f.fix==='copy'?f.pairs.map((p,i)=>({l:t.lbl[Math.min(i,3)],s:i===0?[[p.before||p.has?t.swapT:t.headNew,`<title>${p.after}</title>`]]:i===1?[[p.before||p.has?t.swapD:t.headNew,`<meta name="description" content="${Q(p.after)}">`]]:p.kind==='h2'?[[t.toH2,p.loc,1],...(p.before?[[t.begins,cutW(p.before),1]]:[])]:p.loc?[[p.pic?t.h1Pic:p.link?t.h1Link:t.h1Words,p.after],[p.pic?t.h1InPic:t.h1In,p.loc,1]]:[[t.h1New,`<h1>${p.after}</h1>`]]}))
  :Object.values((f.pairs||[]).reduce((m,p)=>{const k=(p.loc||'')+(p.add||p.after)+(p.nth||'');(m[k]||={...p,n:0}).n++;return m},{})).map(p=>({l:p.n>1?t.places(p.n):'',s:p.add?[[t.addThis,p.add],[p.nth?t.nth(...p.nth):t.toTag,p.loc,1]]:p.kind==='skip'?[[t.skipIn,p.after]]:f.fix==='call'?[[t.onPhone,p.after]]:[[f.fix==='schema'?t.nameIs((/"name": "((?:[^"\\]|\\.)*)"/.exec(p.after)||[])[1]?.replace(/\\(.)/g,'$1')||''):t.headNew,p.after]]}));
const codeOf=f=>blocks(f).map(b=>`<div class="addto">${b.l?`<p><b>${b.l}</b></p>`:''}${b.s.map(([w,c,loc])=>`<p class="small">${w}</p><pre tabindex="0"${loc?' class="loc"':''}>${esc(c)}</pre>`).join('')}</div>`).join('');
const whereOf=f=>f.fix==='copy'||f.fix==='call'||(f.pairs||[]).every(p=>!p.add)?'':t.onTag;
const pasteOf=f=>`<details><summary>${t.pasteH}</summary><ul class="how">${t.paste[f.fix==='copy'||f.fix==='pictures'||f.fix==='call'||f.fix==='statement'?f.fix:['schema','share'].includes(f.fix)||f.fix==='zoom'&&!f.pairs.some(p=>p.loc)?'head':'tag'].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`;
const stParts=h=>[...new DOMParser().parseFromString(h,'text/html').querySelectorAll('h3,h4,p,li')].map(e=>[e.nodeName,e.textContent.trim()]);
const stView=h=>`<div class="paper" dir="auto">${stParts(h).map(([n,x])=>n==='H3'?`<h4 class="big">${esc(x)}</h4>`:n==='H4'?`<h4>${esc(x)}</h4>`:n==='LI'?`<p class="li">${esc(x)}</p>`:`<p>${esc(x)}</p>`).join('')}</div>`;
const stText=h=>stParts(h).map(([n,x])=>(n[0]==='H'?'\n':'')+(n==='LI'?'* ':'')+x).join('\n').trim();
function doneList(){
  const mine=S.fixes.filter(here);if(!mine.length)return'';const again=new Set(S.data.list.map(l=>l.fix));
  return `<h2 style="margin-top:56px" id="ready">${t.readyH}</h2><p class="lede" style="margin-top:10px">${t.readyL}</p><div class="acts">${S.mode==='rec'?'':`<button class="btn line" data-do="recheck">${S.busy==='recheck'?t.wait1:t.recheck}</button>`}${mine.length>1?`<button class="txt" data-do="copyall">${t.copyAll}</button>`:''}</div>
  ${[...mine].reverse().map((f,i)=>{
    const a=f.after,html=view(f),up=a&&f.fix!=='statement'&&a.after.total>stepBefore(f),name=t.fix[f.fix][0],
      proof=f.verified?`<p class="proof" style="color:var(--leaf-ink)">${ico('back','leaf-ink',24)} ${t.live}. ${t.back1}.</p>`:up?`<p class="proof">${t.proof}: <b>${stepBefore(f)}</b> ${arrow} <b>${a.after.total}</b></p>`:'',
      send=`<div class="acts"><button class="btn line low" data-copy="${S.fixes.indexOf(f)}">${t.copyMsg}</button></div>`,
      body=f.html?`<div class="acts"><button class="btn line low" data-sttext="${S.lang}">${t.copyText}</button></div>${stView(f.html[S.lang])}<div class="addto"><p><b>${t.stDoH}</b></p><ul class="how">${t.stDo.map(x=>`<li>${x}</li>`).join('')}</ul></div><details ${S.stErr?'open':''}><summary>${t.editS}</summary><p class="small" style="margin:0 0 10px">${t.editL}</p>${stmtForm(1)}</details><details><summary>${t.copyHtml}</summary><pre tabindex="0">${esc(f.html[S.lang])}</pre></details>${pasteOf(f)}`
        :`${html?`<div class="lightbox">${html}</div>`:''}${f.fix==='copy'?lines(f):''}${send}<details><summary>${f.fix==='copy'?t.codeB:t.code}</summary>${whereOf(f)?`<p class="small" style="margin-bottom:8px">${whereOf(f)}</p>`:''}${codeOf(f)}</details>${pasteOf(f)}${f.more&&S.mode!=='rec'?`<p style="margin-top:16px">${t.moreN(f.more)}</p><div class="acts"><button class="btn line" data-more="${S.fixes.indexOf(f)}">${S.busy==='more'?t.wait:t.moreB}</button></div>`:''}${!f.verified&&f.fix!=='copy'&&again.has(f.fix)&&S.data.at&&f.at&&new Date(S.data.at)>new Date(f.at)&&S.mode!=='rec'?`<p class="small" style="margin-top:16px">${t.redoP}</p><button class="txt" data-redo="${f.fix}">${t.redoB}</button>`:''}`;
    return i===0?`<article class="done" id="latest" tabindex="-1"><div class="hd"><h3>${name}</h3><span class="small">${f.total>1&&f.fix!=='copy'?t.places(f.total):''}</span></div>${proof}${body}</article>`
      :`<article class="done old"><details><summary><span>${name}</span>${f.verified?`<span class="small">${t.live}</span>`:up?`<b dir="ltr">+${Math.max(0,a.after.total-stepBefore(f))}</b>`:''}</summary>${proof}${body}</details></article>`}).join('')}`;
}
function stepBefore(f){const m=S.fixes.filter(x=>x.url===f.url&&x.after&&x.fix!=='statement'),i=m.indexOf(f);return i>0?Math.min(m[i-1].after.after.total,f.after.after.total):f.after.before.total}
function pagesSec(){
  const d=S.data,seen=new Map((d.history||[]).map(h=>[h.url,h.total])),list=(d.pages?.list||[]).filter(p=>p.url!==d.url),old=[...seen.keys()].filter(u=>u!==d.url);
  if(!list.length&&!old.length)return'';
  const nm=u=>{try{return new URL(u).pathname==='/'?t.homeP:''}catch{return''}},all=[...old.map(u=>({url:u,name:nm(u)||list.find(p=>p.url===u)?.name})),...list.filter(p=>!seen.has(p.url))],show=S.allPages?all:all.slice(0,6);
  return `<section class="teal sec" id="pgs" tabindex="-1"><div class="wrap split"><div><h2>${t.pagesH}</h2><p class="lede" style="margin-top:14px">${t.pagesS}</p>${errBox(S.pgErr)}</div><ul class="menu pl" style="border-color:var(--leaf)">${show.map(p=>`<li><b style="overflow-wrap:anywhere">${esc(p.name||short(p.url))}</b><button class="btn line low" data-page="${esc(p.url)}" ${S.busy||S.mode==='rec'?'disabled':''} aria-label="${seen.has(p.url)?t.chkAgain(seen.get(p.url)):`${t.chk}, ${crs(PRICE.page)}`}: ${esc(p.name||short(p.url))}">${seen.has(p.url)?t.chkAgain(seen.get(p.url)):`${t.chk}, ${crs(PRICE.page)}`}</button>${p.name&&p.name!==short(p.url)?`<span class="small" dir="ltr" style="text-align:start;overflow-wrap:anywhere">${esc(short(p.url))}</span>`:''}</li>`).join('')}${all.length>show.length?`<li><button class="txt" data-do="allpages">${t.allPages} (${all.length-show.length})</button></li>`:''}</ul></div></section>`;
}
function handSec(g){
  if(!g.hand.length)return'';
  return `<section class="sec mist"><div class="wrap split"><div><h2>${t.handH}</h2><p class="lede" style="margin-top:14px">${t.handL2}</p></div><ul class="why">${g.hand.map(l=>`<li>${ico(l.meter,HUE[l.meter])}<b>${esc(l.meter==='access'?l.t[S.lang]:l.how[S.lang])}</b><span class="small">${l.tip?`${esc(l.how[S.lang])} <span style="display:block;margin-top:4px"><b>${t.forBuilder}</b> ${l.tech?esc(l.tech[S.lang])+'. ':''}${esc(l.tip[S.lang])}</span>`:esc(TIP[l.id]?.[S.lang]||'')}</span></li>`).join('')}</ul></div></section>`;
}
const TIP={'f-index':{he:'אם הדף אמור להופיע בגוגל, מבקשים מבונה האתר להסיר את ההגדרה noindex.',en:'If the page should appear on Google, ask the site builder to remove the noindex setting.'},'f-text':{he:'כותבים שלוש או ארבע פסקאות: מה עושים, למי, איפה, ואיך מתחילים.',en:'Write three or four short paragraphs: what you do, for whom, where, and how to start.'},'l-phone':{he:'כותבים מספר טלפון בראש הדף או בתחתית שלו.',en:'Write a phone number at the top or the bottom of the page.'},'l-chat':{he:'מוסיפים קישור לוואטסאפ או למייל, במקום שרואים בלי לגלול.',en:'Add a WhatsApp or email link where people see it without scrolling.'},'l-form':{he:'מוסיפים טופס קצר: שם, טלפון, ומה צריך.',en:'Add a short form: name, phone, and what they need.'},'l-early':{he:'מעלים את הטלפון או את כפתור יצירת הקשר לחלק הראשון של הדף.',en:'Move the phone or the contact button into the first part of the page.'},'k-share':{he:'בוחרים תמונה אחת של העסק ומבקשים להגדיר אותה כתמונת שיתוף.',en:'Choose one picture of the business and ask to set it as the share picture.'},'k-icon':{he:'שומרים את הלוגו כריבוע קטן ומגדירים אותו כסמל האתר.',en:'Save the logo as a small square and set it as the site icon.'},'k-safe':{he:'מבקשים מחברת האחסון להפעיל https. ברוב החברות זה בחינם.',en:'Ask your hosting company to switch on https. Most do it for free.'},'k-year':{he:'מעדכנים את השנה בתחתית הדף.',en:'Update the year at the bottom of the page.'},'k-real':{he:'מחליפים את הטקסט של התבנית במילים שלכם.',en:'Replace the template text with your own words.'}};
function moreSec(){
  if(S.mode==='rec')return'';
  const paid=S.plan&&S.plan!=='free',n=S.made,c=paid||n>=2,r=paid||n>=4,o=S.cmp;
  return `<section class="deep sec"><div class="wrap split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))"><div${c&&o?' class="full"':''}><h2>${t.cmpH}</h2>${c?`<p class="lede" style="margin-top:12px">${t.cmpL}</p>${S.busy==='cmp'?busy(t.wait):`<form class="inline" id="cmp"><label class="sr" for="cmpI">${t.addr}</label><input class="inp" id="cmpI" dir="ltr" inputmode="url" autocapitalize="none" placeholder="${t.ph}"><button class="btn line">${t.cmpB}, ${crs(PRICE.compare)}</button></form>${errBox(S.cmpErr)}${S.cmpErr==='credits'?`<div class="acts"><button class="btn low" data-do="price">${selling?t.outBuy:t.outB}</button></div>`:''}`}${o?`<div class="vs" tabindex="-1"><h3><span style="display:block;overflow-wrap:anywhere"><bdi dir="ltr">${esc(short(S.data.url))}</bdi>: ${S.data.m.total}</span><span style="display:block;overflow-wrap:anywhere"><bdi dir="ltr">${esc(short(o.url))}</bdi>: ${o.m.total}</span></h3><p class="small">${t.cmpKeep(when(o.at||S.data.at))}</p><div class="vr">${['access','found','leads','look'].map(k=>`<div class="row"><b>${t.met[k]}</b><div class="pair"><span>${t.cmpYou}</span>${bar(S.data.m[k].score)}<span>${S.data.m[k].score}</span></div><div class="pair"><span dir="ltr" style="overflow:hidden;text-overflow:ellipsis;text-align:start">${esc(o.host)}</span>${bar(o.m[k].score)}<span>${o.m[k].score}</span></div></div>`).join('')}</div>${cmpMiss(o)}</div>`:''}`:lock(t.cmpLock(2-n))}</div>
  <div><h2>${t.repH}</h2>${r?`<p class="lede" style="margin-top:12px">${t.repL}</p><div class="acts"><button class="btn line" data-do="report" aria-expanded="${S.rep}">${t.repB}</button></div>`:lock(t.cmpLock(4-n))}</div></div>${r&&S.rep?`<div class="wrap">${report()}</div>`:''}
  <div class="wrap" style="margin-top:52px"><h2>${t.retH}</h2><p class="lede" style="margin-top:12px">${t.retL}</p><div class="acts"><button class="btn line" data-do="copykey">${t.retB}</button></div>${S.sure?`<div class="err ask" id="sure" tabindex="-1" role="alertdialog" aria-labelledby="sureT" style="margin-top:22px;max-width:620px"><p id="sureT">${t.sure(S.bal)}${S.sub?' '+t.sureSub:''}</p><div class="acts"><button class="btn" data-do="keep">${t.keep}</button><button class="txt" data-do="forget">${t.forgetY(0)}</button></div></div>`:`<button class="txt" data-do="ask" style="margin-top:10px">${t.forgetB}</button>`}</div></section>`;
}
const needs=x=>x.tpl?`<p class="small tip">${t.tpl}</p>`:['lang','zoom','main','keyboard','buttons','fields','frames','newtab'].includes(x.key)?`<p class="small">${t.needs}</p>`:'';
const cap=v=>v[0].toUpperCase()+v.slice(1);
const lock=x=>`<p class="lede" style="margin-top:14px;display:flex;gap:12px;align-items:center">${ico('lock','gold')} ${x}</p>`;
function cmpMiss(o){const mine=new Set(['found','leads','look'].flatMap(k=>S.data.m[k].miss)),x=S.data.list.filter(l=>l.kind==='item'&&mine.has(l.id)&&o.has.includes(l.id)),y=S.data.list.filter(l=>l.meter==='access'&&l.kind==='wcag'&&(o.pass||[]).includes(l.id)),ul=(h,a)=>a.length?`<p style="margin-top:18px"><b>${h}</b></p><ul class="how">${a.map(l=>`<li>${esc(l.t[S.lang])}</li>`).join('')}</ul>`:'';return x.length||y.length?ul(t.cmpHas,x)+ul(t.cmpFine,y):`<p>${t.cmpNone}</p>`}
function repData(){ // every page of this site that was checked, first score and last score
  const d=S.data,m=new Map();for(const h of d.history||[{url:d.url,total:d.m.total,at:d.at}]){const q=m.get(h.url);m.set(h.url,q?{...q,now:h.total,nowAt:h.at}:{url:h.url,first:h.total,firstAt:h.at,now:h.total,nowAt:h.at})}
  const pages=[...m.values()].map(p=>{const f=S.fixes.filter(f=>f.url===p.url&&!f.verified&&f.after&&f.fix!=='statement').at(-1);return{...p,ready:f&&f.after.after.total>p.now?f.after.after.total:null}});
  return{pages,up:pages.some(p=>p.now>p.first),fixes:S.fixes};
}
const stOf=f=>f.verified?t.repLive:f.html?t.repDraft:t.repReady;
function report(){
  const r=repData(),d=S.data,many=r.pages.length>1,cell=(v,at,g)=>`<td>${bar(v,g)}<b>${g||v}</b>${at?` <span class="small">${when(at)}</span>`:''}</td>`;
  const areas=p=>{const hs=(d.history||[]).filter(h=>h.url===p.url&&h.m),a0=hs[0]?.m||d.m,now=hs.at(-1)?.m||d.m,f=S.fixes.filter(f=>f.url===p.url&&!f.verified&&f.after&&f.fix!=='statement').at(-1),zz=f?f.after.after.m:now;return `<div class="mets rm">${['access','found','leads','look'].map(k=>{const a=a0[k].score,z=Math.max(now[k].score,zz[k].score);return `<div class="met">${ico(k,HUE[k],24)}<span>${t.met[k]}</span><span class="n">${z>a?`<span class="sr">${t.repFrom(a,z)}</span><span aria-hidden="true">${a} ${arrow} ${z}</span>`:a}</span>${bar(a,z)}</div>`}).join('')}</div>`};
  return `<div class="sheet" id="sheet" tabindex="-1"><h3 style="font-size:clamp(24px,2.6vw,34px)">${esc(t.repT(d.host,r.up))}</h3><p class="small" id="repBy">${esc(S.by||'')}</p>
  ${r.pages.map(p=>`<div class="rp"><table class="pg"><caption dir="ltr">${esc(short(p.url))}</caption><tbody><tr><th scope="row">${t.repFirst}</th>${cell(p.first,p.firstAt)}</tr><tr><th scope="row">${t.repNow}</th>${cell(p.now,p.nowAt)}</tr>${p.ready?`<tr><th scope="row">${t.repWith}</th>${cell(p.now,null,p.ready)}</tr>`:''}</tbody></table>${areas(p)}</div>`).join('')}
  ${r.fixes.length?`<h4 class="rh">${t.repDone}</h4><table><thead><tr><th scope="col">${t.repFix}</th>${many?`<th scope="col">${t.repPage}</th>`:''}<th scope="col">${t.repState}</th></tr></thead><tbody>${r.fixes.map(f=>`<tr><td><b>${t.fix[f.fix][0]}</b><br><span class="small">${t.fix[f.fix][1]}</span></td>${many?`<td dir="ltr" style="text-align:start;overflow-wrap:anywhere">${esc(short(f.url))}</td>`:''}<td>${stOf(f)}</td></tr>`).join('')}</tbody></table>`:''}${r.pages.map(p=>{const q=p.url===d.url?d:S.cache?.[p.url];if(!q?.list)return'';S.data={...q,history:d.history};const g=groups();S.data=d;const L=[...g.open.filter(x=>x.gain>0&&!x.tpl).map(x=>t.fix[x.key][0]),...g.hand.map(l=>l.meter==='access'?l.t[S.lang]:l.how[S.lang].replace(/\.$/,''))];return L.length?`<div class="rp"><h4 class="rh">${t.repNext}</h4>${many?`<p><bdi dir="ltr">${esc(short(p.url))}</bdi></p>`:''}<ul class="how">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}).join('')}<p class="small" style="margin-top:14px">${t.repProg}</p>
  <div class="acts"><label style="font-weight:700">${t.repBy}<input class="inp" id="by" value="${esc(S.by||'')}" autocomplete="organization"></label><button class="btn line low" data-do="print">${t.repPrint}</button><button class="txt" data-do="copyrep">${t.repCopy}</button></div></div>`;
}

let tick;
function draw(focus){
  t=T[S.lang];const H=document.documentElement;H.lang=S.lang;H.dir=t.dir;document.title=t.title;
  const y=window.scrollY,ae=document.activeElement,act=ae?.id?'#'+CSS.escape(ae.id):ae?.dataset&&Object.keys(ae.dataset).length?`[data-${Object.keys(ae.dataset)[0]}="${CSS.escape(Object.values(ae.dataset)[0])}"]`:null;
  $('#app').innerHTML=header()+(S.view==='work'&&S.data?work():start())+(S.tour>=0?coach():'');
  S.punched=0;clearInterval(tick);
  const b=$('#busyT');if(b){const arr=S.busy==='fix'?t.waitF:t.wait;let i=0;tick=setInterval(()=>{if(i<arr.length-1&&$('#busyT'))$('#busyT').textContent=arr[++i]},4500)}
  if(focus){const e=$(focus);if(e){e.focus({preventScroll:true});e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}}
  else{window.scrollTo(0,y);if(act)$(act)?.focus({preventScroll:true})}
  document.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'));
  if(S.tour>=0){const e=$(steps()[S.tour][0]);if(e){e.classList.add('lit');if(!e.matches('.dock'))e.scrollIntoView({block:'start',behavior:'smooth'})}}
}
const steps=()=>S.view==='work'&&S.data?t.tour:t.tourStart;
const coach=()=>{const st=steps(),last=S.tour>=st.length-1;return `<div class="coach" role="dialog" aria-label="${t.how}" aria-describedby="coachT"><div class="mini"><img src="${ASSET.mini}" alt="" width="64" height="145"></div><p id="coachT" tabindex="-1">${st[S.tour][1]}</p><div class="acts" style="grid-column:2"><button class="btn low" data-do="tourn">${last?t.tourE:t.tourN}</button>${last?'':`<button class="txt" data-do="tourx">${t.tourS}</button>`}</div></div>`};
const endTour=()=>{S.tour=-1;if(S.view==='work')draw('#top');else{draw();$('[data-do=tour]')?.focus({preventScroll:true})}};
let toastT;function toast(m){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=m;document.body.append(d);clearTimeout(toastT);toastT=setTimeout(()=>d.remove(),4200)}
async function copy(s){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}toast(ok?t.copied:t.copyFail);return ok}
const msgOf=f=>{const he=S.lang==='he',P=(f.pairs||[]);if(f.html)return `${t.fix.statement[0]}\n\n${stText(f.html[S.lang])}`;
  return `${t.fix[f.fix][0]}\n${whereOf(f)?whereOf(f)+'\n':''}\n`+blocks(f).map(b=>(b.l?b.l+'\n':'')+b.s.map(([w,c])=>`${w}\n${c}`).join('\n')).join('\n\n')};
const msg=fs=>`${S.lang==='he'?'שלום, אלה תיקונים מוכנים לדף':'Hello, these are ready fixes for the page'} ${fs[0].url}\n\n${fs.map(msgOf).join('\n\n----\n\n')}`;
const savedCmp=h=>{try{const q=JSON.parse(store.get('cr_cmp')||'null');return q?.from===h&&q.o?.m&&q.o.has?q.o:null}catch{return null}};
function take(r){ // a finished check
  if(r.key){store.set('cr_key',r.key);S.key=r.key;store.set('cr_new','')}
  S.data=r;S.bal=r.balance;S.used=r.used||0;S.fixes=r.fixes||[];S.plan=r.plan;S.made=r.made??0;S.pages=Math.max(1,Math.min(60,r.pages?.n||1));S.view='work';S.err=null;S.pick=null;S.want=S.keep=0;S.stErr='';S.cmpErr=S.licErr=null;S.cmp=savedCmp(r.host);S.closed=false;S.rep=false;S.allPages=false;
  S.cache={...S.cache,[r.url]:r};if(SITE&&history.state?.u!==r.url)try{history.pushState({v:'work',u:r.url},'')}catch{}
  for(const q of r.sites||[])if(q.host!==r.host)S.sites[q.host]=q.total;delete S.sites[r.host];S.sites={[r.host]:r.m.total,...S.sites};
}
const freshKey=()=>{let k=store.get('cr_new');if(!/^[0-9a-f]{48}$/.test(k||'')){k=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');store.set('cr_new',k)}return k};
async function check(url,how='check'){
  await ready;note('scan');S.err=null;S.pgErr=null;S.note=null;S.ask=null;S.gone=false;S.busy=how;draw(how==='check'?null:undefined);
  const old=S.data,r=await call({do:'check',url,pay:how==='page'||undefined,license:S.wait||undefined,key:S.key||store.get('cr_key')||undefined,newkey:S.key||store.get('cr_key')?undefined:freshKey()});S.busy=null;
  if(r.why==='ask'){S.ask=r;S.view='start';draw();$('.ask button')?.focus();return}
  if(!r.ok&&how==='page'&&S.view==='work'&&r.why!=='key'){S.pgErr=r.why;draw('#pgs');return}
  if(!r.ok){if(r.why==='key'){store.set('cr_key','');S.key='';r.why='gone';Object.assign(S,{data:null,fixes:[],sites:{},bal:0,view:'start'})}S.err=r.why==='rec'?null:r.why;if(r.why==='credits'&&S.view==='work'){draw(FREE?'#next':'#price');return}if(S.view==='work'){draw('#next');return}draw();$('.field')?.focus();return}
  const same=old&&old.url===r.url;take(r);note('scan_ok');if(S.wait&&r.keyed){S.wait='';S.keep=1;store.set('cr_lic','');S.bal=r.keyed.balance;S.note=()=>t.keyIn(r.keyed.added,r.keyed.balance,'');draw('#top');return}if(S.wait){const k=S.wait;S.wait='';store.set('cr_lic','');draw('#top');return void license(k,'#top')}
  if(how==='recheck'||same){const n=(r.back||[]).length;const w=S.fixes.some(f=>f.url===r.url&&!f.verified);S.note=()=>[n?t.backGot(n):w?t.same:'',r.prev&&r.prev.total<r.m.total?t.up(r.prev.total,r.m.total):'',r.week?t.weekGot(r.week):''].filter(Boolean).join(' ')}
  else if(r.week)S.note=()=>t.weekGot(r.week);else if(r.given>0&&r.given<30)S.note=()=>t.fewer(r.given)
  if(!store.get('cr_tour')){store.set('cr_tour','1');S.tour=0}
  draw(S.tour>=0?undefined:'#top');if(S.tour>=0)$('#coachT')?.focus({preventScroll:true});
}
async function fix(k,extra={}){
  S.err=null;S.note=null;S.keep=0;S.busy='fix';S.pick=k;draw('#next');
  const r=await call(k==='statement'?{do:'statement',key:S.key||store.get('cr_key'),url:S.data.url,...extra}:{do:'fix',key:S.key||store.get('cr_key'),url:S.data.url,fix:k,redo:extra.redo||groups().open.find(x=>x.key===k)?.redo||undefined});
  S.busy=null;S.pick=r.why==='details'?k:null;
  if(!r.ok){S.err=r.why==='rec'?null:r.why;if(r.balance!==undefined)S.bal=r.balance;if(r.why==='nothing')S.data.list=S.data.list.filter(l=>l.fix!==k);draw('#next');return}
  note('fix_click');S.punched=r.cost;S.used=(S.used||0)+r.cost;S.bal=r.balance;S.made+=r.again?0:1;S.note=r.fixed.twin&&!r.again?()=>t.twin:S.note;if(r.fixed.twin&&!r.again)toast(t.twin);if(extra.redo&&r.again)toast(t.redoNo);if(k==='statement'&&r.again)toast(t.stUpd);S.fixes=S.fixes.filter(f=>!(f.fix===r.fixed.fix&&(f.url===r.fixed.url||f.fix==='statement')));S.fixes.push({...r.fixed,after:r.after||r.fixed.after});draw('#latest');
}
async function license(k,focus='#keybox'){ // the key from the receipt. With no card yet it waits for the first check.
  const key=S.key||store.get('cr_key');S.licErr=S.licOk=null;S.licVal=k;S.bought=false;
  if(!/^[A-Za-z0-9-]{8,64}$/.test(k)){S.licErr=k?'key_wrong':'key_empty';draw();$('#licI')?.focus();return}
  if(!key){S.wait=k;store.set('cr_lic',k);S.view='start';S.licVal='';draw();$('.field')?.focus();$('.field')?.scrollIntoView({block:'center'});return}
  S.busy='lic';draw();const r=await call({do:'redeem',key,license:k});S.busy=null;
  if(!r.ok){S.licErr=r.why;S.lic=1;draw(focus==='#top'?'#keybox':undefined);$('#licI')?.focus();return}
  note('unlock_ok');if(r.plan!=='pack'&&[40,400,1000].includes(r.added))S.sub=r.added;S.licVal='';S.bal=r.balance;S.plan=r.plan;S.keep=1;S.want=0;S.licOk=[r.added,r.balance,r.plan];if(S.data)S.note=()=>t.keyIn(r.added,r.balance,r.plan);draw(focus);
}
async function more(f){
  S.err=null;S.busy='more';draw('#latest');
  const r=await call({do:'fix',key:S.key||store.get('cr_key'),url:f.url,fix:f.fix,more:true});S.busy=null;
  if(!r.ok){draw('#latest');toast(t.err[r.why]||t.err.server);return}
  S.fixes=S.fixes.map(x=>x===f?{...r.fixed,after:r.after||r.fixed.after}:x);draw('#latest');
}
async function resume(key,host){
  await ready;S.codeErr=null;S.busy='open';draw();const r=await call({do:'state',key,host:host||undefined});S.busy=null;
  if(!r.ok&&host===null){if(r.why==='key'){store.set('cr_key','');S.key='';S.err='gone'}draw();return}
  if(!r.ok){S.codeErr=r.why;S.codeOpen=true;draw();$('#codeI')?.focus();return}
  store.set('cr_key',key);S.key=key;if(!r.last){S.bal=r.balance;draw();return}
  S.sub=r.sub||0;take({...r.last,made:r.made,balance:r.balance,used:r.used,fixes:r.fixes,plan:r.plan,history:r.history,sites:r.sites,key});S.note=r.month?()=>t.monthGot(r.month):r.week?()=>t.weekGot(r.week):null;draw('#top');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do],[data-fix],[data-pick],[data-page],[data-copy],[data-site],[data-sttext],[data-line],[data-more],[data-redo]');if(!b)return;const d=b.dataset;if(!['forget','ask','keep'].includes(d.do))S.sure=0;
  if(d.fix)return void fix(d.fix);
  if(d.redo){if(!S.busy)fix(d.redo,{redo:true});return}
  if(d.pick){S.pick=d.pick;const w=groups().open.find(x=>x.key===d.pick);S.want=w&&w.cost>S.bal?w.cost:0;draw('#next');return}
  if(d.page)return void check(d.page,'page');
  if(d.site){if(S.data?.host===d.site||S.mode==='rec'){S.view='work';draw('#top')}else resume(S.key||store.get('cr_key'),d.site);return}
  if(d.more){if(!S.busy)more(S.fixes[+d.more]);return}
  if(d.line){const [i,n]=d.line.split(':');return void copy(S.fixes[+i].pairs[+n].after)}
  if(d.sttext)return void copy(stText(S.fixes.find(f=>f.html).html[d.sttext]));
  if(d.copy)return void copy(msg([S.fixes[+d.copy]]));
  const go={tofix(){draw('#next')},bought(){note('buy_click');S.bought=true;S.licOk=S.licErr=null;setTimeout(()=>{refreshTicket();$('#keybox')?.focus({preventScroll:true});$('#keybox')?.scrollIntoView({block:'center'})},0)},lang(){S.lang=S.lang==='he'?'en':'he';store.set('cr_lang',S.lang);if(SITE)try{history.replaceState(history.state,'',SITE.base+(S.lang==='en'?'en/':''))}catch{}draw()},home(){e.preventDefault();if(SITE&&history.state?.v==='work')try{history.replaceState(null,'')}catch{}S.view='start';S.err=null;S.ask=null;S.typed='';draw('#main')},
    tour(){S.tour=0;draw();$('#coachT')?.focus({preventScroll:true})},tourn(){if(S.tour>=steps().length-1)return endTour();S.tour++;draw();$('#coachT')?.focus({preventScroll:true})},tourx(){endTour()},
    skip(){e.preventDefault();$('#main').focus();$('#main').scrollIntoView()},noask(){S.ask=null;S.data?(S.view='work',draw('#top')):draw()},ask(){S.sure=1;draw('#sure')},keep(){S.sure=0;draw();$('[data-do=ask]')?.focus()},async forget(){if(!S.sure)return;await call({do:'forget',key:S.key||store.get('cr_key')});store.set('cr_key','');store.set('cr_cmp','');Object.assign(S,{key:'',cmp:null,sub:0,licOk:null,sure:0,data:null,fixes:[],bal:0,sites:{},view:'start',pages:3,gone:true,typed:''});draw('#main')},
    rec(){check('rec','check')},resume(){resume(store.get('cr_key'))},price(){draw('#price')},rules(){S.view='start';draw('#rules')},buy(){S.closed=true;refreshTicket();$('#ticket .note')?.scrollIntoView({block:'center'})},
    recheck(){check(S.data.url,'recheck')},copyall(){copy(msg(S.fixes.filter(here)))},copykey(){copy(S.key||store.get('cr_key')||'').then(ok=>ok&&toast(t.codeCopied))},allpages(){S.allPages=true;draw()},allrows(){S.allRows=1;draw();$('.rows li:nth-child(5) .act')?.focus()},
    report(){S.rep=!S.rep;draw(S.rep?'#sheet':undefined)},print(){try{window.print()}catch{toast(t.copyFail)}},copyrep(){const r=repData();copy(`${t.repT(S.data.host,r.up)}\n${S.by||''}\n\n${r.pages.map(p=>`${short(p.url)}\n${t.repFirst}: ${p.first}\n${t.repNow}: ${p.now}${p.ready?`\n${t.repWith}: ${p.ready}`:''}`).join('\n\n')}\n\n${r.fixes.map(f=>`${t.fix[f.fix][0]}${r.pages.length>1?` (${short(f.url)})`:''}: ${stOf(f)}`).join('\n')}\n\n${t.repProg}`)}}[d.do];
  go&&go();
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  if(f.classList.contains('go')){const u=f.url.value.trim();S.typed=u;if(!u||!/\./.test(u)||/\s/.test(u)){S.err='address';draw();f.url&&$('.field')?.focus();return}check(u)}
  if(f.id==='lic')return void license($('#licI').value.trim());
  if(f.id==='code'){const k=$('#codeI').value.trim();S.codeVal=k;if(!/^[0-9a-f]{48}$/.test(k)){S.codeErr='key';S.codeOpen=true;draw();$('#codeI')?.focus();return}resume(k)}
  if(f.id==='stmt'){S.st={biz:f.biz.value.trim(),who:f.who.value.trim(),phone:f.phone.value.trim(),email:f.email.value.trim()};const badM=S.st.email&&!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(S.st.email),badP=S.st.phone&&S.st.phone.replace(/\D/g,'').length<7;S.stBad=!S.st.who?'who':badM?'email':badP?'phone':S.st.phone||S.st.email?'':'phone';S.stErr=!S.stBad?'':badM||badP?'contact':'details';if(!S.st.who)S.stErr='details';if(S.stErr){if(!S.fixes.some(q=>q.html))S.pick='statement';draw();$(`#stmt [name=${S.stBad}]`)?.focus();return}fix('statement',{...S.st,name:S.st.biz||S.data.name})}
  if(f.id==='cmp'){const u=$('#cmpI').value.trim();if(!/\./.test(u)){S.cmpErr='address';draw();return}S.cmpErr=null;S.note=null;S.keep=0;S.licOk=null;S.busy='cmp';draw();call({do:'compare',key:S.key||store.get('cr_key'),url:u,from:S.data.host}).then(r=>{S.busy=null;if(r.ok){S.cmp={...r.other,at:new Date().toISOString()};store.set('cr_cmp',JSON.stringify({from:S.data.host,o:S.cmp}));S.used=(S.used||0)+r.cost;S.punched=r.cost;S.bal=r.balance}else{S.cmpErr=r.why;if(r.why==='credits')S.want=PRICE.compare}draw(r.ok?'.vs':'#cmpI')})}
});
function refreshTicket(){const n=S.pages,free=S.data?S.bal:30;$('#pgo').textContent=n===60?'60+':n;$('#ticket').innerHTML=ticket(n,free,offer(n,free),HAND.find(x=>n<=x[0]))}
document.addEventListener('input',e=>{if(e.target.id==='pg'){S.pages=+e.target.value;S.closed=false;refreshTicket()}if(e.target.name==='url')S.typed=e.target.value;if(e.target.id==='licI')S.licVal=e.target.value;if(e.target.id==='by'){S.by=e.target.value;store.set('cr_by',S.by);$('#repBy').textContent=S.by}});
window.addEventListener('popstate',e=>{if(!SITE||S.busy)return;S.tour=-1;S.lang=location.pathname.startsWith(SITE.base+'en')?'en':'he';if(e.state?.v==='work'&&S.data){const c=S.cache?.[e.state.u];S.view='work';S.err=S.pick=null;S.note=null;if(c&&c.host!==S.data.host)return void resume(S.key||store.get('cr_key'),c.host);if(c&&c!==S.data)S.data={...c,history:S.data.history};draw('#top')}else{S.view='start';S.err=null;draw('#main')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.tour>=0)endTour()});
S.by=store.get('cr_by')||'';S.key=store.get('cr_key')||'';S.wait=S.key?'':store.get('cr_lic')||'';
ready=connect().then(()=>{if(S.mode==='rec')draw();else if(S.key)resume(S.key,null)});
draw();

})();