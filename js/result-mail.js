/* "Send me this result": one optional box for the free checks. (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   The free result always shows first. No mailing list, no consent box: the address is used only to send the result and to answer.
   s3mail(box, {lang, title, text, place, btn, get}) fills the box; get() returns what the service needs. */
(function(){
var API='https://otkvebgrdiayjnqrytrn.supabase.co/functions/v1/result-mail',N=0;
var T={he:{lbl:'המייל שלכם',go:'שלחו לי את התוצאה',wait:'שולח…',note:'המייל ישמש רק לשליחת התוצאה, ולתשובה אם תכתבו לי. בלי רשימת תפוצה. נשמר עד שנה, ואפשר לבקש למחוק: ',
 ok:'קיבלתי! אשלח לכם את התוצאה בעצמי, תוך יום עבודה אחד. מה שמגיע אחרי שישי בצהריים יוצא ביום ראשון בבוקר.',bad_email:'המייל לא נראה תקין. נסו שוב.',no_scan:'לא מצאתי את הבדיקה הזו. בדקו את האתר שוב, ואז נסו עוד פעם.',rate_limited:'היו יותר מדי בקשות היום. נסו שוב מחר.',x:'משהו נשבר אצלי. נסו שוב בעוד דקה.'},
en:{lbl:'Your email',go:'Email me the result',wait:'Sending…',note:'Used only to send you this result, and to answer if you write back. No mailing list. Kept for up to a year. To have it deleted, write to ',
 ok:"Got it! I'll send you the result myself, within one working day. I'm in Israel, so anything after Friday afternoon goes out on Sunday morning.",bad_email:"That email doesn't look right. Try again.",no_scan:"I couldn't find this scan. Scan the site again, then try once more.",rate_limited:'Too many requests today. Try again tomorrow.',x:'Something broke on my side. Try again in a minute.'}};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
function call(b){return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json();});}
window.s3mailCall=call;
window.s3mail=function(box,o){
  if(!box)return;var L=T[o.lang]||T.en,i='rm'+(++N);
  box.innerHTML='<h3 id="'+i+'h">'+esc(o.title)+'</h3><p class="rm-t">'+esc(o.text)+'</p><form class="rm-f" novalidate aria-labelledby="'+i+'h"><label for="'+i+'e">'+esc(L.lbl)+'</label><div class="rm-r"><input id="'+i+'e" type="email" dir="ltr" autocomplete="email" inputmode="email" maxlength="254" required placeholder="'+esc(o.place)+'" aria-describedby="'+i+'m '+i+'n"><button type="submit" class="'+esc(o.btn)+'">'+esc(L.go)+'</button></div><p class="rm-n" id="'+i+'n">'+esc(L.note)+'<bdi dir="ltr">dave@3shamrocks.com</bdi></p></form><p class="rm-m" id="'+i+'m" role="status" tabindex="-1"></p>';
  var f=box.querySelector('form'),e=f.querySelector('input'),b=f.querySelector('button'),m=box.querySelector('.rm-m');
  function say(t,bad){m.className='rm-m '+(bad?'bad':'ok');m.textContent=t;}
  f.addEventListener('submit',function(v){v.preventDefault();var em=e.value.trim();e.removeAttribute('aria-invalid');m.textContent='';
    if(!/^[^\s@<>"',;]+@[^\s@]+\.[A-Za-z]{2,}$/.test(em)){say(L.bad_email,true);e.setAttribute('aria-invalid','true');e.focus();return;}
    var q=o.get();q.email=em;b.disabled=true;b.textContent=L.wait;
    call(q).then(function(j){if(j.ok){f.hidden=true;say(L.ok);m.focus();return;}say(L[j.error]||L.x,true);if(j.error==='bad_email'){e.setAttribute('aria-invalid','true');e.focus();}},function(){say(L.x,true);}).then(function(){b.disabled=false;b.textContent=L.go;});
  });
};
})();
