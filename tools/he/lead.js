/* Lead parts of the Hebrew page: the free check, before/after, and "what fits you".
   Nothing is sent to the studio until the visitor presses send in their own mail app. Subject tags [he-...] show where a mail came from; WhatsApp messages say it in words. */
(function(){
'use strict';
var D=document,$=function(i){return D.getElementById(i)},RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var MAIL='mailto:dave@3shamrocks.com';
function ev(n){if(window.s3hit)window.s3hit(n)}
function mail(sub,body){return MAIL+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body)}
var WA='https://wa.me/972524806699?text=';
/* on a phone WhatsApp is the main button and mail the second one; on a computer the other way round */
var PH=matchMedia('(max-width:700px)').matches;
function wa(a,words){a.href=WA+encodeURIComponent(words);a.target='_blank';a.rel='noopener'}
/* the WhatsApp mark goes on the main buttons, so nobody is surprised when the app opens */
var WI='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.2 18.8z"/><path d="M8.5 11h7M8.5 14h4.5" stroke-linecap="round"/></svg>';
function mark(a){a.setAttribute('aria-label',a.textContent.trim()+' בוואטסאפ, נפתח בחלון חדש');a.classList.add('wa-on');if(!a.querySelector('svg'))a.insertAdjacentHTML('afterbegin',WI)}
function send(a,box,href,words){if(PH){wa(a,words);mark(a)}else{a.href=href;a.removeAttribute('target');a.removeAttribute('aria-label')}alt(box,words,PH?href:'')}
/* no mail app? the same words go by WhatsApp, or to the clipboard */
function alt(box,words,ml){box.textContent='';
  var w=txt('a',ml?'או במייל':'או בוואטסאפ');if(ml)w.href=ml;else{wa(w,words);w.setAttribute('aria-label','או בוואטסאפ, נפתח בחלון חדש')}w.addEventListener('click',function(){ev('cta_click')});box.appendChild(w);
  if(navigator.clipboard){var c=txt('button','העתיקו את ההודעה');c.type='button';c.setAttribute('aria-live','polite');c.addEventListener('click',function(){navigator.clipboard.writeText(words).then(function(){c.textContent='ההודעה הועתקה'},function(){c.textContent='לא הצלחתי להעתיק'})});box.appendChild(c)}}
function txt(tag,s){var e=D.createElement(tag);e.textContent=s;return e}

/* the plain mail buttons follow the same rule on a phone */
if(PH){[['.contact .btn-primary','היי דייב, הגעתי מהאתר. '],['.fq-ask .btn','היי דייב, יש לי שאלה מהאתר: ']].forEach(function(p){var a=D.querySelector(p[0]);if(a&&/^mailto:/.test(a.getAttribute('href'))){wa(a,p[1]);mark(a)}});
  var ht=$('he-talk');if(ht){wa(ht,'היי דייב, הגעתי מהאתר ויש לי פרויקט: ');mark(ht)}
  var bm=$('ba-mail'),bw=bm&&bm.parentNode.querySelector('.lead-alt a');if(bw){var mh=bm.href;bm.href=bw.href;bm.target='_blank';bm.rel='noopener';mark(bm);bw.href=mh;bw.removeAttribute('target');bw.textContent='או במייל'}}

/* ---------- 1. free check ---------- */
var API='https://otkvebgrdiayjnqrytrn.supabase.co/functions/v1/a11y-scan';
var ERR={rate_limited:'הבדיקות החינמיות לשעה הזו נגמרו. הן נפתחות שוב בתחילת השעה הבאה.',blocked_host:'זה לא נראה כמו כתובת של אתר. נסו למשל example.co.il',bad_url:'הכתובת לא תקינה. נסו למשל example.co.il',dns_failed:'לא מצאתי את האתר. בדקו שהכתובת נכונה.',timeout:'האתר לא ענה תוך 10 שניות. נסו שוב בעוד רגע.',fetch_failed:'לא הצלחתי להתחבר לאתר. אולי הוא סגור לגולשים מחו״ל. כתבו לי ואבדוק אותו בעצמי.',http_error:'האתר החזיר שגיאה. בדקו שהוא עובד ונסו שוב.',moved_site:'הכתובת הזו מעבירה לאתר אחר. נסו את הכתובת החדשה.'};
var SEV={critical:'#ff5d5d',serious:'#ffb13b',moderate:'#2fb7c9',minor:'#9b59f7'};
var form=$('ck-form'),url=$('ck-url'),go=$('ck-go'),msg=$('ck-msg'),scr=$('ck-scr'),res=$('ck-res');
if(form)form.addEventListener('submit',function(e){
  e.preventDefault();
  var u=url.value.trim();if(!u){msg.textContent='הקלידו את כתובת האתר, למשל example.co.il';url.focus();return}
  go.disabled=true;$('ck-help').textContent='';res.hidden=true;scr.dataset.s='run';if(innerWidth<981)scr.closest('.ck-lap').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});msg.textContent='בודק את האתר. זה לוקח בערך חצי דקה.';ev('scan');
  fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:u,lang:'he'}),signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(90000):undefined})
    .then(function(r){return r.json()}).catch(function(){return{ok:false,error:'net'}})
    .then(function(j){
      go.disabled=false;
      if(!j||!j.ok||j.score==null){scr.dataset.s='idle';ev('scan_fail');
        msg.textContent=j&&j.ok?'את האתר הזה הבדיקה האוטומטית לא מצליחה לקרוא. כתבו לי ואבדוק אותו בעצמי.':(ERR[j&&j.error]||'הבדיקה לא הצליחה הפעם. נסו שוב בעוד דקה.');help(u);return}
      ev('scan_ok');show(j,u)});
});
function help(u){var h=$('ck-help'),w='היי דייב, אשמח שתבדוק את האתר שלי: '+u,m=txt('a','כתבו לי מייל');m.href=mail('בדיקה ידנית לאתר [he-check]',w+'\n\nשם:\n');h.textContent='';alt(h,w);h.insertBefore(m,h.firstChild)}
function name(f){return String(f.title||'').replace(/\s*\([^)]*\)\s*$/,'')}
function show(j,u){
  var host=String(j.url||u).replace(/^https?:\/\//i,'').replace(/^www\./,'').split('/')[0],n=j.score;
  var real=(j.findings||[]).filter(function(f){return f.kind!=='advisory'}),tips=(j.findings||[]).filter(function(f){return f.kind==='advisory'});
  var c=j.counts||{},total=(c.critical||0)+(c.serious||0)+(c.moderate||0)+(c.minor||0);
  scr.style.setProperty('--sc',n>=90?'#8be36a':n>=70?'#ffd12e':'#ff8a5c');
  $('ck-host').textContent=host;$('ck-of').textContent='מתוך 100 בנגישות';scr.dataset.s='done';
  var out=$('ck-num'),t0=performance.now();
  if(RM)out.textContent=n;else(function f(){var k=Math.min(1,(performance.now()-t0)/1100);out.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})();
  msg.textContent=host+' קיבל '+n+' מתוך 100.';
  var pick=(real.length?real:tips).slice(0,3),list=$('ck-list');list.textContent='';
  $('ck-rh').textContent=real.length?(pick.length===1?'הבעיה הראשונה שמצאתי':'הבעיות הראשונות שמצאתי'):(tips.length?'לא מצאתי בעיות. יש כמה המלצות':'הבדיקה האוטומטית לא מצאה בעיות');
  pick.forEach(function(f){var li=D.createElement('li');li.style.setProperty('--c',SEV[f.severity]||'#2fb7c9');li.appendChild(txt('b',name(f)+(f.count>1?' ('+f.count+' פעמים)':'')));li.appendChild(txt('p',f.why||''));list.appendChild(li)});
  var clean=!real.length;
  $('ck-np').textContent=clean?'דף הבית נראה טוב בבדיקה האוטומטית. היא לא מחליפה בדיקה ידנית עם קורא מסך ומקלדת, ולא אומרת אם האתר גם מביא פניות. על זה אפשר לדבר.':(total>pick.length?'יש '+total+' סוגי בעיות בדף הבית. ':'')+'ההודעה כבר מוכנה עם התוצאה. אענה לכם מה הייתי מתקן קודם, ומה זה דורש.';
  var a=$('ck-mail');a.textContent=clean?'דברו איתי על האתר':'שליחת הממצאים לדייב';
  var body='היי דייב,\n\nבדקתי את '+host+' באתר שלך וקיבלתי '+n+' מתוך 100.\n'+pick.map(function(f){return'- '+name(f)}).join('\n')+'\n\nמה היית מתקן קודם?\n';
  send(a,$('ck-alt'),mail('הבדיקה של '+host+': '+n+' מתוך 100 [he-check]',body+'\nשם:\nטלפון (לא חובה):\n'),body.trim());
  var al=$('ck-also');al.textContent='';var l1=txt('a','גם לבדוק אם ה-AI ממליץ על העסק');l1.href='/check/?url='+encodeURIComponent(host)+'&src=he-check';al.appendChild(l1);
  res.hidden=false;
  setTimeout(function(){var h=$('ck-rh');h.focus({preventScroll:true});if(res.getBoundingClientRect().top>innerHeight*.8)scr.closest('.ck-lap').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})},RM?0:200);
}

/* ---------- 2. before and after ---------- */
var ba=$('ba');if(ba)(function(){
var rng=ba.querySelector('input');
function mv(){ba.style.setProperty('--p',rng.value+'%');rng.setAttribute('aria-valuetext','לפני '+rng.value+'%, אחרי '+(100-rng.value)+'%');ba.querySelector('.a').style.opacity=rng.value<20?0:1;ba.querySelector('.b').style.opacity=rng.value>80?0:1}
rng.addEventListener('input',mv);mv();
if(!RM&&'IntersectionObserver' in window){var seen=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;seen.disconnect();var t0=performance.now(),live=1;rng.addEventListener('pointerdown',function(){live=0},{once:true});rng.addEventListener('keydown',function(){live=0},{once:true});
  (function f(){if(!live)return;var k=Math.min(1,(performance.now()-t0)/2400);rng.value=50+Math.sin(k*Math.PI*2)*34;mv();if(k<1)requestAnimationFrame(f)})()},{threshold:.55});seen.observe(ba)}
})();

/* ---------- 3. what fits you: same scene, same scoring as /work-with-me.html ---------- */
if($('fit'))(function(){
function O(id,he,sub,s,k){return{id:id,he:he,sub:sub,s:s||{},k:k}}
var P={
  lead:{c:'#8be36a',he:'מעצב בכיר לצד העסק, כל חודש',dur:'חודשי, אפשר לעצור בכל חודש',why:'אתם צריכים מעצב בכיר שמלווה אתכם כל שבוע ודואג שהכול ייראה נכון.',li:['עיצוב המוצר, האתר וחומרי המותג','עזרה בהחלטה מה עושים הלאה','דרך עבודה פשוטה, כדי שהעיצוב לא יעכב אתכם']},
  sprint:{c:'#2fb7c9',he:'עיצוב מחדש של תהליך אחד',dur:'שבועיים',why:'יש נקודה אחת שבה אנשים נתקעים. הכי נכון לתקן אותה קודם, עד הסוף.',li:['תוכנית בעמוד אחד','כל המסכים של התהליך, מעוצבים עד הסוף','גרסה שאפשר ללחוץ עליה, וקבצים למי שבונה']},
  launch:{c:'#9b59f7',he:'חבילת השקה',dur:'שישה שבועות',why:'אתם יוצאים עם משהו חדש, והוא צריך להיראות מוכן מהיום הראשון.',li:['לוגו, צבעים, גופנים ומדריך מותג קצר','מסכי האתר או המוצר','עיצובים לפוסטים ולהודעת ההשקה']},
  site:{c:'#2fb7c9',he:'אתר חדש או שדרוג אתר',dur:'תלוי במספר העמודים, ונסגר מראש',why:'מי שנכנס לאתר צריך להבין מהר מה אתם עושים, ואיך פונים אליכם.',li:['עמודים ברורים, בעיצוב של המותג שלכם','דרך אחת קלה לפנות: וואטסאפ, טלפון או טופס','אתר נגיש ומהיר, גם בטלפון']},
  app:{c:'#8be36a',he:'עיצוב ובניית אפליקציה',dur:'תלוי בגודל האפליקציה, ונסגר מראש',why:'אתם צריכים מוצר שאנשים משתמשים בו כל יום.',li:['המסכים, האייקונים והמותג של האפליקציה','אפליקציה עובדת, עם נתונים אמיתיים','ליווי עד שהאפליקציה באוויר']},
  system:{c:'#9b59f7',he:'מערכת עיצוב',dur:'4 עד 6 שבועות',why:'המוצר גדל מהר יותר מכללי העיצוב שלו. סט אחד של רכיבים, וכל מסך חדש ירגיש שהוא שייך.',li:['סקירה של הקיים, עם מה לתקן קודם','כללים לצבע ולטיפוגרפיה ורכיבים מוכנים','הדרכה קצרה לצוות']},
  a11y:{c:'#2fb7c9',he:'הנגשת האתר לפי ת״י 5568',dur:'בדרך כלל שבוע מרגע שיש לי גישה לאתר',why:'התיקונים נעשים בקוד של האתר עצמו, בלי תוסף, כדי שכולם באמת יוכלו להשתמש בו.',li:['בדיקה אוטומטית וידנית, גם עם קורא מסך','תיקונים בקוד של האתר','הצהרת נגישות מעודכנת']}
};
var RE={c:'#9b59f7',he:'מיתוג מחדש לעסק',dur:'שישה שבועות',why:'העסק כבר מוכר ועובד. עכשיו הוא צריך להיראות כמו העבודה שאתם עושים היום.',li:['לוגו, צבעים, גופנים ומדריך מותג קצר','מסכי האתר או המוצר','עיצובים לפוסטים ולהצגת המראה החדש']};
var ROLE=[O('biz','יש לי עסק','מרפאה, חנות, משרד או נותני שירות'),O('founder','יש לי סטארטאפ','אחרי גיוס, או בדרך אליו'),O('pl','אנחנו מובילים מוצר בחברה','עם מוצר שכבר עובד'),O('idea','יש לי רעיון','עוד לא בנוי')];
var STAGE={biz:[O('new','רק מתחילים','',{launch:3}),O('dated','ותיקים, אבל נראים מיושנים','',{launch:2,system:1}),O('bgrow','גדלים, והעיצוב לא עומד בקצב','',{lead:2,system:1})],
 founder:[O('raised','בדיוק סגרנו סבב גיוס','',{lead:2,launch:1}),O('v1','בונים את הגרסה הראשונה','',{launch:2,sprint:1}),O('users','באוויר, עם משתמשים אמיתיים','',{sprint:1,system:1,lead:1}),O('grow','גדלים מהר יותר מהעיצוב','',{system:2,lead:1})],
 pl:[O('nolead','חסר לנו מעצב בכיר','',{lead:3}),O('messy','כל מסך נראה קצת אחרת','',{system:3}),O('leak','אנשים נוטשים באמצע','הרשמה, תשלום או הזמנה',{sprint:3})],
 idea:[O('head','בינתיים רק בראש','',{launch:2}),O('sketch','סקיצות או מצגת','',{launch:2,sprint:1}),O('proto','אב-טיפוס ראשוני','',{sprint:1,launch:2})]};
var ALL={site:O('all','אתר חדש או שדרוג אתר','עמודים ברורים שקל לפנות דרכם',{site:9},'site'),brand:O('brand','מותג שזוכרים','לוגו, צבעים, גופנים ומדריך קצר',{launch:3},'launch'),flow:O('flow','לתקן את המקום שבו אנשים נתקעים','הרשמה, תשלום, הזמנה',{sprint:3},'sprint'),all:O('all','כל מה שצריך להשקה','מותג, מסכים ומערכת עיצוב',{launch:3},'launch'),sys:O('sys','מראה אחד בכל מקום','רכיבים משותפים לכל המסכים',{system:3},'system'),lead:O('lead','מעצב בכיר, כל שבוע','חלק מהצוות, לאורך זמן',{lead:3},'lead'),app:O('app','אפליקציה עובדת','מעוצבת ובנויה מקצה לקצה',{app:9},'app'),acc:O('sys','אתר שכולם יכולים להשתמש בו','הנגשה לפי ת״י 5568',{a11y:9},'a11y')};
var NEED={biz:['brand','site','flow','acc','lead'],founder:['all','app','flow','lead'],pl:['flow','sys','lead','all'],idea:['brand','app','all']};
var KEYS=['role','stage','need'],Q=['מי אתם?','איפה זה עומד היום?','מה הכי יעזור לכם עכשיו?'];
var st=$('fx-stage'),bars=[].slice.call(D.querySelectorAll('.fx-bar i')),ans=[],SC=null,touched=false;
function opts(i){return i===0?ROLE:i===1?STAGE[ans[0].id]:NEED[ans[0].id].map(function(k){return ALL[k]})}
function scene(ch,fin){if(!SC)return;var s={role:null,stage:null,need:null,when:null,budget:null,result:fin||null};ans.forEach(function(a,i){s[KEYS[i]]=a.id});SC.set(s,ch)}
function head(s){var h=txt('h3',s);h.className='fx-q';h.tabIndex=-1;return h}
function draw(back){
  var i=ans.length;st.textContent='';bars.forEach(function(b,k){b.classList.toggle('on',k<i)});
  if(i===3){result();return}
  var h=head((i+1)+'. '+Q[i]);st.appendChild(h);
  var g=D.createElement('div');g.className='opts';g.setAttribute('role','group');g.setAttribute('aria-label',Q[i]);
  opts(i).forEach(function(o){var b=D.createElement('button');b.type='button';b.className='opt';
    var px=D.createElement('span');px.className='opt-px';px.setAttribute('aria-hidden','true');b.appendChild(px);
    if(SC)try{px.appendChild(SC.thumb(i?'prop':'role',o.id,ans[0]?ans[0].id:'founder'))}catch(x){}
    var w=D.createElement('span');w.appendChild(txt('b',o.he));if(o.sub)w.appendChild(txt('small',o.sub));b.appendChild(w);
    b.addEventListener('click',function(){if(!touched){touched=true;ev('quiz_open')}ans.push(o);scene(KEYS[i]);draw()});g.appendChild(b)});
  st.appendChild(g);if(i)st.appendChild(bk('חזרה',function(){ans.pop();scene('back');draw(1)}));
  if(i||back)h.focus({preventScroll:true});
}
function bk(s,f){var b=txt('button',s);b.type='button';b.className='fx-back';b.addEventListener('click',f);return b}
function result(){
  var sc={},best=ans[2].k;ans.forEach(function(a){for(var k in a.s)sc[k]=(sc[k]||0)+a.s[k]});
  Object.keys(sc).forEach(function(k){if(sc[k]>(sc[best]||0))best=k});
  var p=P[best];if(best==='launch'&&(ans[1].id==='dated'||ans[1].id==='bgrow'))p=RE;scene(null,best==='a11y'?'sprint':best==='app'||best==='site'?'launch':best);
  var h=head('הכי מתאים לכם: '),hs=txt('span',p.he);hs.style.display='block';h.appendChild(hs);st.appendChild(h);
  var w=txt('p',p.why);w.className='fx-why';st.appendChild(w);
  var ul=D.createElement('ul');ul.className='fx-get';ul.style.setProperty('--c',p.c);p.li.forEach(function(x){ul.appendChild(txt('li',x))});st.appendChild(ul);
  var pr=txt('p','משך: '+p.dur+'. המחיר קבוע ונסגר בכתב לפני שמתחילים.');pr.className='fx-price';st.appendChild(pr);
  var act=D.createElement('div');act.className='fx-act';
  var a=txt('a','שליחת התשובות לדייב');a.className='btn btn-primary';var body='היי דייב,\n\nעניתי על השאלות באתר:\n'+Q.map(function(q,i){return q+' '+ans[i].he}).join('\n')+'\nמה שהתאים לי: '+p.he+'\n';
  var la=D.createElement('div');la.className='lead-alt';send(a,la,mail(p.he+' [he-fit]',body+'\nהעסק:\nקישור לאתר, אם יש:\nשם:\n'),body.trim());act.appendChild(a);
  var t=txt('a','או להתקשר: ');t.className='fx-tel';t.href='tel:+972524806699';var n=txt('bdi','052-480-6699');t.appendChild(n);act.appendChild(t);
  st.appendChild(act);st.appendChild(la);st.appendChild(bk('התחילו מחדש',function(){ans=[];scene('back');draw(1)}));h.focus({preventScroll:true});
}
draw();
function load(){var s=D.createElement('script');s.src='/js/wwm-scene.js?v=2';s.onload=function(){SC=window.WWMScene;if(!SC)return;try{SC.mount($('fx-cv'),null);scene()}catch(e){}
  if(ans.length<3&&!st.contains(D.activeElement))draw()};D.body.appendChild(s)}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();load()}},{rootMargin:'500px 0px'});io.observe($('fit'))}else load();
})();
})();
