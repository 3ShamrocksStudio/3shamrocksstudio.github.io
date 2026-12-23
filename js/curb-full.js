/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Curb full report: fixes written on the page's own code, the other pages of the site, and one file for whoever fixes it.
   Shared by /curb/ (English) and /a11y/ (Hebrew and English). Everything runs in the browser; the keys never leave it except to the check itself. */
(function(){
  var W={
    en:{now:'Your code now',fixed:'Fixed',copy:'Copy',copied:'Copied',check:'Read the words before you use them. Text in [brackets] is for you to fill in.',part:'The … stands for code of yours that stays as it is, so make this change by hand.',tag:'Only the opening tag is shown here. What is inside it stays as it is.',more:function(n){return 'Show '+n+(n>1?' more places':' more place');},
      left:function(n){return n+(n>1?' more places':' more place')+' not listed here. Fix these and check again.';},
      place:'Where',taste:'This one is free. The full report writes most fixes this way, for up to 40 places of each issue.',
      title:'The rest of your site',intro:function(n){return 'Your key covers the whole site, not one page. I found '+n+(n>1?' more pages':' more page')+' linked from here. Tick up to 5.';},
      none:'I found no links to other pages of this site in the page code. To check another page, type its address in the box above. Your key still works for it.',
      go:function(n){return n?'Check '+n+(n>1?' pages':' page'):'Tick a page first';},busy:function(i,n,p){return 'Checking page '+i+' of '+n+': '+p;},done:function(n){return n+(n>1?' pages':' page')+' checked. The summary is below.';},
      page:'Page',score:'Score',issues:'Issue types',wT:'Pages on your weekly watch',wI:function(n){return 'Every page you check with your key joins the watch, up to '+n+' pages. Each one is checked again every week.';},wS:'Since the check before',w1:'First check',w0:'No change',wF:'Fixed',wN:'New',wUp:'In more places',wDn:'In fewer places',wWas:function(a){return 'was '+a;},wCt:function(a,b){return a+' before, '+b+' now';},wMv:'This address now opens another page. Remove it, and check the new address with your key to watch it.',wOff:'Remove',wMain:'Always on',wBad:"I couldn't read it this week. I'll try again within a day.",wEng:'The checker was updated between these two checks, so part of the change can come from that.',wErr:"That didn't work. Try again in a minute.",wGone:function(p){return p+' is off the watch.';},day:function(d){return 'checked '+d;},key:'Your key was not sent with this check. Paste it again above and check once more.',open:'Open',opened:'Showing',fail:'Could not be read',home:'Homepage',max:'Up to 5 pages at a time.',
      all:'On every page you checked',allSub:'These usually sit in the header, the footer or the shared template. Fix them once and every page gets better.',some:'Only on some pages',on:function(a,b){return 'on '+a+' of '+b+' pages';},clean:'No failed checks on these pages.',
      file:'Download the fix list',fileHint:'A text file for whoever fixes your site: up to 40 places of each issue, the code as it is now and, for most of them, the code to put instead.',
      fTitle:'Curb fix list for ',fPage:'PAGE: ',fScore:'score ',fWhy:'Why it matters: ',fFix:'How to fix: ',fPlace:'Place ',fNow:'NOW:',fNew:'FIXED:',fEx:'Example:',fWords:'Some fixes suggest words (a picture description, a button name). Read them first, and fill in anything in [brackets].',fSev:{critical:'critical',serious:'serious',moderate:'moderate',minor:'minor'},fAdv:'advice',fLegal:'legal requirement',
      fNote:'An automated check finds part of the problems, not all of them. Test with a keyboard and a screen reader too. This is not legal advice.',fMade:'Made by Curb, 3shamrocks.com/curb, on ',fQ:'Questions: dave@3shamrocks.com',other:function(n){return '('+n+' more of the same on this page)';}},
    he:{now:'הקוד שלכם עכשיו',fixed:'אחרי התיקון',copy:'העתקה',copied:'הועתק',check:'קראו את המילים לפני שמשתמשים בהן. מה שכתוב ב[סוגריים] הוא למילוי שלכם.',part:'… מסמן קוד שלכם שנשאר כמו שהוא, לכן את השינוי הזה עושים ידנית.',tag:'כאן מופיעה רק תגית הפתיחה. מה שבתוכה נשאר כמו שהוא.',more:function(n){return n>1?'עוד '+n+' מקומות':'עוד מקום אחד';},
      left:function(n){return (n>1?'עוד '+n+' מקומות לא מופיעים כאן.':'עוד מקום אחד לא מופיע כאן.')+' תקנו את אלה ובדקו שוב.';},
      place:'איפה',taste:'את התיקון הזה קיבלתם בחינם. בדוח המלא רוב התיקונים כתובים ככה, עד 40 מקומות לכל בעיה.',
      title:'שאר העמודים באתר',intro:function(n){return 'המפתח שלכם מכסה את כל האתר, לא רק עמוד אחד. '+(n>1?'מצאתי עוד '+n+' עמודים שמקושרים מכאן.':'מצאתי עוד עמוד אחד שמקושר מכאן.')+' סמנו עד 5.';},
      none:'לא מצאתי בקוד העמוד קישורים לעמודים אחרים באתר. כדי לבדוק עמוד נוסף, כתבו את הכתובת שלו בתיבה למעלה. המפתח עובד גם עליו.',
      go:function(n){return n?(n>1?'בדיקת '+n+' עמודים':'בדיקת עמוד אחד'):'סמנו קודם עמוד';},busy:function(i,n,p){return 'בודק עמוד '+i+' מתוך '+n+': '+p;},done:function(n){return (n>1?n+' עמודים נבדקו.':'עמוד אחד נבדק.')+' הסיכום למטה.';},
      page:'עמוד',score:'ציון',issues:'סוגי בעיות',wT:'העמודים במעקב השבועי',wI:function(n){return 'כל עמוד שבודקים עם המפתח נכנס למעקב, עד '+n+' עמודים. כל אחד נבדק שוב פעם בשבוע.';},wS:'מאז הבדיקה הקודמת',w1:'בדיקה ראשונה',w0:'בלי שינוי',wF:'תוקנו',wN:'חדשות',wUp:'ביותר מקומות',wDn:'בפחות מקומות',wWas:function(a){return 'היה '+a;},wCt:function(a,b){return 'קודם '+a+', עכשיו '+b;},wMv:'הכתובת הזאת פותחת עכשיו עמוד אחר. הסירו אותה, ובדקו עם המפתח את הכתובת החדשה כדי לעקוב אחריה.',wOff:'הסרה',wMain:'תמיד במעקב',wBad:'השבוע לא הצלחתי לקרוא את העמוד. אנסה שוב בתוך יום.',wEng:'הבודק עודכן בין שתי הבדיקות, אז חלק מהשינוי יכול לנבוע מזה.',wErr:'זה לא הצליח. נסו שוב בעוד דקה.',wGone:function(p){return p+' כבר לא במעקב.';},day:function(d){return 'נבדק ב-'+d;},key:'המפתח לא נשלח עם הבדיקה הזאת. הדביקו אותו שוב למעלה ובדקו שוב.',open:'פתיחה',opened:'מוצג',fail:'לא הצלחתי לקרוא',home:'דף הבית',max:'עד 5 עמודים בכל פעם.',
      all:'בכל העמודים שבדקתם',allSub:'בדרך כלל הן נמצאות בתפריט, בתחתית העמוד או בתבנית המשותפת. מתקנים פעם אחת, וכל העמודים משתפרים.',some:'רק בחלק מהעמודים',on:function(a,b){return 'ב-'+a+' מתוך '+b+' עמודים';},clean:'אין בדיקות שנכשלו בעמודים האלה.',
      file:'הורדת רשימת התיקונים',fileHint:'קובץ טקסט למי שמתקן לכם את האתר: עד 40 מקומות לכל בעיה, הקוד כמו שהוא היום, ולרובם גם הקוד שצריך לשים במקומו.',
      fTitle:'רשימת התיקונים עבור ',fPage:'עמוד: ',fScore:'ציון ',fWhy:'למה זה חשוב: ',fFix:'איך מתקנים: ',fPlace:'מקום ',fNow:'עכשיו:',fNew:'אחרי התיקון:',fEx:'דוגמה:',fWords:'חלק מהתיקונים מציעים מילים (תיאור תמונה, שם של כפתור). קראו אותן קודם, ומלאו את מה שב[סוגריים].',fSev:{critical:'קריטי',serious:'חמור',moderate:'בינוני',minor:'קל'},fAdv:'המלצה',fLegal:'דרישה חוקית',
      fNote:'בדיקה אוטומטית מוצאת חלק מהבעיות, לא את כולן. בדקו גם עם מקלדת ועם קורא מסך. זה לא ייעוץ משפטי.',fMade:'הוכן בבדיקת הנגישות של 3Shamrocks Studio, 3shamrocks.com/a11y, בתאריך ',fQ:'שאלות: dave@3shamrocks.com',other:function(n){return '(עוד '+n+' כאלה בעמוד הזה)';}}
  };
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function path(u,L){try{var x=new URL(u);return x.pathname==='/'&&!x.search?L.home:decodeURI(x.pathname+x.search).slice(0,90);}catch(e){return u;}}
  function q(x){return x.search.replace(/^\?/,'').split('&').filter(function(k){return k&&!/^(utm_|gclid|gbraid|wbraid|fbclid|msclkid|mc_|_ga|_gl|ref=)/i.test(k);}).sort().join('&');}
  function same(a,b){try{var x=new URL(a),y=new URL(b);return x.hostname.replace(/^www\./,'')===y.hostname.replace(/^www\./,'')&&x.pathname.replace(/\/+$/,'')===y.pathname.replace(/\/+$/,'')&&q(x)===q(y);}catch(e){return a===b;}}
  /* a long address breaks at its own signs, not in the middle of a word */
  function brk(t){return esc(t).replace(/(.)([\/_.-])(?=.)/g,'$1$2<wbr>');}
  function real(f){return f.kind!=='advisory';}

  var VOID=/^<(img|input|meta|br|hr|link|area|source|track)\b/i;
  /* what the reader has to know before using this fix */
  function hints(x,L){
    var a=[];if(x.note)a.push(x.note);
    var last=String(x.before||'').split('\n').pop();if(x.part)a.push(L.part);else if(last.indexOf('</')<0&&last.charAt(1)!=='!'&&!VOID.test(last))a.push(L.tag);
    if(x.check)a.push(L.check);return a;
  }
  function one(x,L){
    var h='<li class="cf-one"><p class="cf-at">'+esc(L.place)+': <code dir="ltr">'+esc(x.selector||'')+'</code></p>';
    if(!x.after) return h+'<pre class="cf-now" dir="ltr"><code>'+esc(x.snippet||'')+'</code></pre></li>';
    return h+'<p class="cf-l">'+esc(L.now)+'</p><pre class="cf-now" dir="ltr"><code>'+esc(x.before)+'</code></pre><p class="cf-l cf-ok">'+esc(L.fixed)+'</p><pre class="cf-new" dir="ltr"><code>'+esc(x.after)+'</code></pre>'+
      (x.part?'':'<div class="cf-act no-print"><button type="button" class="cf-copy">'+esc(L.copy)+'</button><span class="cf-msg" role="status"></span></div>')+hints(x,L).map(function(t){return '<p class="cf-chk">'+esc(t)+'</p>';}).join('')+'</li>';
  }
  /* every place of one issue: three open, the rest one press away */
  function places(f,lang){
    var L=W[lang]||W.en,xs=f.examples||[];if(!xs.length) return '';
    var h='<ol class="cf">'+xs.slice(0,3).map(function(x){return one(x,L);}).join('')+'</ol>',rest=xs.slice(3),left=(f.count|0)-xs.length;
    if(rest.length) h+='<details class="cf-more"><summary>'+esc(L.more(rest.length))+'</summary><ol class="cf" start="4">'+rest.map(function(x){return one(x,L);}).join('')+'</ol></details>';
    if(left>0) h+='<p class="cf-chk">'+esc(L.left(left))+'</p>';
    return h;
  }
  function owned(f){return (f.examples||[]).some(function(x){return x.after;});}
  /* the one fix a free check shows whole */
  function taste(f,lang){var L=W[lang]||W.en,x=(f.examples||[]).filter(function(e){return e.after;})[0];return x?'<ol class="cf">'+one(x,L)+'</ol><p class="cf-chk">'+esc(L.taste)+'</p>':'';}

  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.cf-copy');if(!b)return;
    var li=b.closest('.cf-one'),m=li.querySelector('.cf-msg'),t=li.querySelector('.cf-new code').textContent,L=W[document.documentElement.lang==='he'?'he':'en'];
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){m.textContent=L.copied;setTimeout(function(){m.textContent='';},2500);},function(){});});
  var shut=[];
  window.addEventListener('beforeprint',function(){shut=[].filter.call(document.querySelectorAll('details.cf-more:not([open])'),function(d){d.open=true;return true;});});
  window.addEventListener('afterprint',function(){shut.forEach(function(d){d.open=false;});shut=[];});

  /* ---- the rest of the site ---- */
  var st=null; // {host, pages:[report...], links:[...], bad:[url...]}
  function hostOf(j){return String(j.host||'').replace(/^www\./,'');}
  function keep(j){st.bad=st.bad.filter(function(u){return !same(u,j.url)&&!(j.asked&&same(u,j.asked));});for(var i=0;i<st.pages.length;i++)if(same(st.pages[i].url,j.url)){st.pages[i]=j;return;}st.pages.push(j);}
  function groups(){
    var by={},n=st.pages.length;
    st.pages.forEach(function(p){(p.findings||[]).filter(real).forEach(function(f){(by[f.id]=by[f.id]||{title:f.title,n:0}).n++;});});
    var ks=Object.keys(by).map(function(k){return by[k];}).sort(function(a,b){return b.n-a.n;});
    return {all:n>1?ks.filter(function(x){return x.n===n;}):[],some:n>1?ks.filter(function(x){return x.n<n;}):[]};
  }
  /* a page checked on another day says so */
  function when(p,L,lang,all){var d=new Date(p.scanned_at||0);if(!p.scanned_at||!all&&d.toDateString()===new Date().toDateString())return '';
    var x='';try{x=d.toLocaleDateString(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short'});}catch(e){}return x?' <small class="cf-day">'+esc(L.day(x))+'</small>':'';}
  /* the pages stay in this browser for a week, so a reload doesn't lose the work */
  function boxKey(){return 'curb-pages:'+st.lang+':'+st.host;}
  function put(){try{localStorage.setItem(boxKey(),JSON.stringify({at:Date.now(),links:st.links,pages:st.pages.map(function(p){var c={};for(var k in p)if(k!=='monitor'&&k!=='site_pages')c[k]=p[k];return c;})}));}catch(e){try{localStorage.removeItem(boxKey());}catch(x){}}}
  function young(p){return Date.now()-(Date.parse(p.scanned_at)||0)<7*864e5;}
  try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('curb-pages:')===0){var v=null;try{v=JSON.parse(localStorage.getItem(k));}catch(e){}if(!v||!Array.isArray(v.pages)||!v.pages.some(young))localStorage.removeItem(k);}});}catch(e){}
  function get(){try{var v=JSON.parse(localStorage.getItem(boxKey())||'null');if(!v||Date.now()-v.at>7*864e5||!Array.isArray(v.pages))return;
    st.pages=v.pages.filter(function(p){return p&&p.ok&&p.paid&&young(p)&&hostOf(p)===st.host;});st.links=(v.links||[]).filter(function(l){return l&&/^https?:/.test(l.url);}).slice(0,12);}catch(e){}}
  /* only the newest answer about the watch counts: an older report can be drawn again later */
  function seen(j){var t=Date.parse(j.scanned_at)||0;if(j.monitor&&j.monitor.pages&&t>=(st.monAt||0)){st.mon=j.monitor;st.monAt=t;}}
  /* the same issue in more or fewer places: "Images without alt: 1 before, 39 now" */
  function clause(L){return function(t,a,nm){return a.length?'<p><b>'+esc(t)+'</b></p><ul class="cf-u">'+a.map(function(x){return '<li>'+esc(nm(x.id))+': '+esc(L.wCt(x.was,x.now))+'</li>';}).join('')+'</ul>':'';};}
  /* ---- the weekly watch: every page, its score and what changed ---- */
  function watch(m,o){
    var box=o.watch;if(!box||!m||!m.pages)return;
    var L=W[o.lang]||W.en,h0=(m.history||[])[0],rows=[{url:m.watched_url,main:true,score:h0?h0.score:null,was:h0?h0.was:null,moved:h0?h0.moved:[],at:h0?h0.at:null,compared:!!(h0&&h0.compared),fixed:h0?h0.fixed:[],new:h0?h0.new:[],engine_changed:!!(h0&&h0.engine_changed),status:m.last_auto_status}].concat(m.pages);
    var cl=clause(L);var nm=function(id){var x=m.titles&&m.titles[id];return x?x.title:id;},li=function(t,a){return a.length?'<p><b>'+esc(t)+'</b></p><ul class="cf-u">'+a.map(function(i){return '<li>'+esc(nm(i))+'</li>';}).join('')+'</ul>':'';};
    box.innerHTML='<h4>'+esc(L.wT)+'</h4><p class="cf-p">'+esc(L.wI(m.pages_max||6))+'</p><p class="cf-say" role="status" tabindex="-1"></p><table class="cf-t"><thead><tr><th scope="col">'+esc(L.page)+'</th><th scope="col">'+esc(L.score)+'</th><th scope="col">'+esc(L.wS)+'</th><td></td></tr></thead><tbody>'+
      rows.map(function(p,i){var mv=p.moved||[],up=mv.filter(function(x){return x.now>x.was;}),dn=mv.filter(function(x){return x.now<x.was;}),n=p.fixed.length+p['new'].length+mv.length,ch=!p.compared?esc(L.w1):!n?esc(L.w0):'<details><summary>'+[[L.wF,p.fixed],[L.wN,p['new']],[L.wUp,up],[L.wDn,dn]].filter(function(x){return x[1].length;}).map(function(x){return x[1]===up||x[1]===dn?x[1].length+' '+esc(x[0].charAt(0).toLowerCase()+x[0].slice(1)):esc(x[0])+' '+x[1].length;}).join('<br>')+'</summary>'+li(L.wF,p.fixed)+li(L.wN,p['new'])+cl(L.wUp,up,nm)+cl(L.wDn,dn,nm)+(p.engine_changed?'<p class="cf-p">'+esc(L.wEng)+'</p>':'')+'</details>';
        return '<tr><th scope="row"><bdi dir="ltr">'+brk(path(p.url,L))+'</bdi>'+when({scanned_at:p.at},L,o.lang,true)+'</th><td>'+(p.score==null?'-':p.score)+(p.compared&&p.was!=null&&p.was!==p.score?' <small class="cf-day">'+esc(L.wWas(p.was))+'</small>':'')+'</td><td>'+ch+(p.status&&p.status!=='ok'&&!p.main?'<p class="cf-p">'+esc(p.status==='moved'?L.wMv:L.wBad)+'</p>':'')+'</td><td>'+(p.main?'<span class="cf-on">'+esc(L.wMain)+'</span>':'<button type="button" class="cf-open cf-off no-print" data-i="'+i+'">'+esc(L.wOff)+'<span class="cf-sr"> '+esc(path(p.url,L))+'</span></button>')+'</td></tr>';}).join('')+'</tbody></table>';
    [].forEach.call(box.querySelectorAll('.cf-off'),function(b){b.addEventListener('click',function(){
      var u=rows[+b.dataset.i].url;b.disabled=true;
      o.unwatch(u).then(function(j){if(j&&j.ok&&j.monitor){if(st){st.mon=j.monitor;}watch(j.monitor,o);}else b.disabled=false;
        var e=box.querySelector('.cf-say');e.textContent=j&&j.ok?L.wGone(path(u,L)):L.wErr;e.focus();});});});
  }
  function view(o,cur){
    var L=W[o.lang]||W.en,left=st.links.filter(function(l){return !st.pages.some(function(p){return same(p.url,l.url);})&&!st.pages.some(function(p){return p.asked&&same(p.asked,l.url);});}),busy=!!st.run,fresh=0;st.o=o;st.cur=cur;
    var h='<h3 id="cf-h">'+esc(L.title)+'</h3><p class="cf-say" role="status" aria-live="polite" tabindex="-1"></p>';
    if(st.pages.length>1||st.bad.length){
      h+='<table class="cf-t"><thead><tr><th scope="col">'+esc(L.page)+'</th><th scope="col">'+esc(L.score)+'</th><th scope="col">'+esc(L.issues)+'</th><td></td></tr></thead><tbody>'+
        st.pages.map(function(p,i){var on=same(p.url,cur.url);return '<tr><th scope="row"'+(path(p.url,L)===L.home?' class="cf-home"':'')+'><bdi dir="ltr">'+brk(path(p.url,L))+'</bdi>'+when(p,L,o.lang)+'</th><td>'+(p.score==null?'-':p.score)+'</td><td>'+(p.findings||[]).filter(real).length+'</td><td>'+(on?'<span class="cf-on">'+esc(L.opened)+'</span>':'<button type="button" class="cf-open" data-i="'+i+'">'+esc(L.open)+'<span class="cf-sr"> '+esc(path(p.url,L))+'</span></button>')+'</td></tr>';}).join('')+
        st.bad.map(function(u){return '<tr><th scope="row"><bdi dir="ltr">'+brk(path(u,L))+'</bdi></th><td colspan="3">'+esc(L.fail)+'</td></tr>';}).join('')+'</tbody></table>';
      var g=groups();
      if(g.all.length) h+='<h4>'+esc(L.all)+'</h4><p class="cf-p">'+esc(L.allSub)+'</p><ul class="cf-u">'+g.all.map(function(x){return '<li>'+esc(x.title)+'</li>';}).join('')+'</ul>';
      if(g.some.length) h+='<h4>'+esc(L.some)+'</h4><ul class="cf-u">'+g.some.map(function(x){return '<li>'+esc(x.title)+' <span class="cf-p">('+esc(L.on(x.n,st.pages.length))+')</span></li>';}).join('')+'</ul>';
      if(!g.all.length&&!g.some.length&&st.pages.length>1) h+='<p class="cf-p">'+esc(L.clean)+'</p>';
    }
    if(left.length){
      h+='<form class="cf-form no-print" novalidate><fieldset><legend class="cf-p">'+esc(L.intro(left.length))+'</legend>'+left.map(function(l){var p=path(l.url,L),miss=st.bad.indexOf(l.url)>=0,on=st.run?st.run.urls.indexOf(l.url)>=0:!miss&&fresh<5;if(on)fresh++;return '<label class="cf-c"><input type="checkbox" value="'+esc(l.url)+'"'+(on?' checked':'')+'><span><bdi>'+esc(l.text&&l.text.length>2?l.text:p)+'</bdi><small dir="ltr">'+esc(p)+'</small></span></label>';}).join('')+'</fieldset><button type="submit" class="'+esc(o.btn||'btn')+'"></button></form>';
    } else if(st.pages.length<2&&!st.bad.length) h+='<p class="cf-p">'+esc(L.none)+'</p>';
    h+='<div class="cf-dl no-print"><button type="button" class="'+esc(o.btn2||o.btn||'btn')+'" id="cf-file">'+esc(L.file)+'</button><p class="cf-p">'+esc(L.fileHint)+'</p></div>';
    o.box.innerHTML=h;
    var f=o.box.querySelector('form');
    if(f){
      var bs=[].slice.call(f.querySelectorAll('input')),go=f.querySelector('button'),n=function(){return bs.filter(function(b){return b.checked;}).length;};
      var sync=function(){var k=n();go.textContent=L.go(k);go.disabled=!k;bs.forEach(function(b){b.disabled=!b.checked&&k>=5;});if(busy){go.disabled=true;bs.forEach(function(b){b.disabled=true;});}};
      f.addEventListener('change',sync);sync();
      f.addEventListener('submit',function(e){e.preventDefault();run(bs.filter(function(b){return b.checked;}).map(function(b){return b.value;}),o,cur);});
    }
    [].forEach.call(o.box.querySelectorAll('.cf-open'),function(b){b.disabled=busy;b.addEventListener('click',function(){var p=st.pages[+b.dataset.i];if(!p.monitor&&st.mon)p.monitor=st.mon;o.open(p);});});
    o.box.querySelector('#cf-file').addEventListener('click',function(){save(o.lang);});
  }
  /* one run at a time. The box can be drawn again meanwhile (another page opened, the same site checked again), so the words always go to the box on screen */
  function say(t,focus){var e=st&&st.o&&st.o.box.querySelector('.cf-say');if(!e)return;e.textContent=t;if(focus&&(document.activeElement===document.body||st.o.box.contains(document.activeElement)||!document.activeElement))e.focus();}
  function run(urls,o,cur){
    if(st.run) return;
    var L=W[o.lang]||W.en,mine=st,me=st.run={urls:urls},i=0,stop='';
    view(o,cur);
    (function next(){
      if(mine!==st||st.run!==me) return; // another site was opened meanwhile
      if(i>=urls.length||stop){st.run=null;view(st.o,st.cur);say(stop||L.done(st.pages.length),true);return;}
      me.text=L.busy(i+1,urls.length,path(urls[i],L));say(me.text,!i);
      o.check(urls[i]).then(function(j){
        if(mine!==st||st.run!==me) return;
        var miss=function(){if(st.bad.indexOf(urls[i])<0)st.bad.push(urls[i]);};
        if(j.ok&&j.paid){if(hostOf(j)===st.host){j.asked=urls[i];keep(j);put();seen(j);watch(st.mon,st.o);}else miss();}
        else if(j.error==='license_other_domain'||j.error==='moved_site') miss();
        else if(j.ok||/^(license_|payment_failed|rate_limited|credits_|network)/.test(j.error||'')) stop=j.ok?L.key:o.err(j);
        else miss();
        i++;next();
      });
    })();
  }
  function mount(j,o){
    var h=hostOf(j);
    if(!st||st.host!==h||st.lang!==o.lang) {st={host:h,lang:o.lang,pages:[],links:[],bad:[]};get();}
    seen(j);
    keep(j);
    (j.site_pages||[]).forEach(function(l){if(st.links.length<12&&!st.links.some(function(x){return same(x.url,l.url);}))st.links.push(l);});
    put();o.box.hidden=false;view(o,j);watch(st.mon||j.monitor,o);if(st.run&&st.run.text)say(st.run.text);
  }

  /* ---- one plain text file for the developer ---- */
  function list(lang){
    var L=W[lang]||W.en,nl='\r\n',o=[L.fTitle+st.host,L.fMade+new Date().toISOString().slice(0,10)+'. '+L.fQ,L.fNote,L.fWords,''];
    st.pages.forEach(function(p){
      o.push('============================================================',L.fPage+p.url+(p.score==null?'':'   ('+L.fScore+p.score+'/100)')+(p.scanned_at?'   '+L.day(String(p.scanned_at).slice(0,10)):''),'============================================================','');
      (p.findings||[]).forEach(function(f,i){
        o.push((i+1)+'. '+f.title+'  ['+(f.kind==='advisory'?L.fAdv:f.kind==='legal'?L.fLegal:L.fSev[f.severity]||f.severity)+(f.kind==='legal'?'':', WCAG '+f.wcag)+']',L.fWhy+f.why);
        if(f.fix) o.push(L.fFix+f.fix);
        (f.examples||[]).forEach(function(x,k){o.push('',L.fPlace+(k+1)+': '+x.selector);
          if(x.after) o.push.apply(o,[L.fNow,x.before,L.fNew,x.after].concat(hints(x,L).filter(function(t){return t!==L.check;}))); else o.push(x.snippet);});
        var left=(f.count|0)-(f.examples||[]).length;if(left>0) o.push('',L.other(left));
        if(f.code&&!owned(f)) o.push('',L.fEx,f.code);
        o.push('','------------------------------------------------------------','');
      });
    });
    o.push('© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.');
    return o.join('\n').replace(/\r?\n/g,nl);
  }
  function save(lang){
    var b=new Blob(['\ufeff'+list(lang)],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download='curb-fixes-'+st.host.replace(/[^\w.-]+/g,'-')+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
  }
  window.s3curb={forget:function(){st=null;},places:places,owned:owned,taste:taste,mount:mount,text:list,hide:function(box){if(st)st.run=null;box.hidden=true;box.innerHTML='';}};

  var s=document.createElement('style');
  s.textContent='.cf{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:14px}.cf-one{border-inline-start:3px solid var(--cf-line);padding-inline-start:12px;min-width:0}'+
    '.cf-one p{margin:0}.cf-at{font-size:.84rem}.cf-one .cf-at code{display:inline;all:unset;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.8rem;overflow-wrap:anywhere}'+
    '.cf-one .cf-l{font-weight:700;font-size:.84rem;margin-top:8px}.cf-one pre{margin:4px 0 0;padding:9px 11px;border-radius:4px;border:1px solid var(--cf-line);background:var(--cf-bg);color:var(--cf-ink);white-space:pre-wrap;overflow-wrap:anywhere;font:500 .8rem/1.5 ui-monospace,Menlo,Consolas,monospace;text-align:left}'+
    '.cf-one pre code{all:unset;white-space:pre-wrap;overflow-wrap:anywhere}.cf-one pre.cf-new{border:2px solid var(--cf-ok);background:var(--cf-bg);color:var(--cf-ink)}'+
    '.cf-act{display:flex;gap:10px;align-items:center;margin-top:6px;min-height:36px}.cf-copy,.cf-open{font:700 .86rem/1 inherit;font-family:inherit;color:inherit;background:transparent;border:1.5px solid currentColor;border-radius:5px;padding:9px 13px;min-height:36px;cursor:pointer}.cf-copy:hover,.cf-open:hover{text-decoration:underline}.cf-open:disabled{opacity:.6;cursor:default}'+
    '.cf-chk{font-size:.86rem;margin-top:6px!important}.cf-more{margin-top:12px}.cf-more>summary{cursor:pointer;font-weight:700;padding:8px 0}'+
    '.cf-t{width:100%;border-collapse:collapse;margin:12px 0}.cf-t th,.cf-t td{padding:9px 8px;border-bottom:1px solid var(--cf-line);text-align:start;vertical-align:middle;font-size:.94rem}.cf-t tbody th{font-weight:700;overflow-wrap:break-word;max-width:46vw}.cf-t tbody th.cf-home{white-space:nowrap}'+
    '.cf-t details{margin:0;padding:0;border:0;background:none}.cf-t summary{font-size:.94rem;font-weight:700;cursor:pointer;padding:4px 0}'+
    '.cf-p{font-size:.94rem}.cf-u{margin:6px 0 14px;padding-inline-start:20px}.cf-u li{margin:4px 0}.cf-site h4{margin:16px 0 4px}'+
    '.cf-form fieldset{border:0;margin:12px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:4px 18px}.cf-form legend{margin-bottom:8px}.cf-c{display:flex;gap:10px;align-items:flex-start;padding:7px 0;cursor:pointer;min-width:0}.cf-c input{width:20px;height:20px;margin:2px 0 0;flex:none;accent-color:var(--cf-ok)}.cf-c span{min-width:0}.cf-c small{display:block;font-size:.8rem;overflow-wrap:anywhere}'+
    '.cf-day{display:block;font-weight:400;font-size:.8rem}.cf-t details>summary{cursor:pointer;padding:6px 0}.cf-watch{margin-top:18px}'+
    '.cf-say{font-weight:700;margin:10px 0}.cf-say:empty{margin:0}.cf-say:focus{outline:none}.cf-dl{margin-top:10px}.cf-dl .cf-p{margin-top:8px}.cf-on{font-size:.86rem;font-weight:700}'+
    '.cf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}@media print{.cf-act,.cf-form,.cf-dl,.cf-open{display:none!important}}';
  document.head.appendChild(s);
})();
