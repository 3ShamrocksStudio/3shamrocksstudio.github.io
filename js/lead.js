/* Lead-page counter for 3shamrocks.com/m/ and /c/ pages. Privacy-first, invisible.
   No cookies, no IDs, no IP, no user agent, no names. Sends only: page path, event, a short value,
   device class (mobile/desktop) and referrer host. Time is kept to the minute on the server.
   Events: view (val 'reload' if the same tab reopens it), scroll (25/50/75/100, once each),
   click (which link or button), leave (time on page, bucketed).
   Own visits: open any 3S page once with ?own=1 (stored as s3own in this browser, same as hits.js);
   they are still sent but tagged ref='own' so reports drop them. ?t=1 tags one visit as 'test'.
   Do Not Track / Global Privacy Control: nothing is sent. © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. */
(function(){
var L=location,N=navigator,P=L.pathname;
if(N.doNotTrack=='1'||N.globalPrivacyControl===true||!/^\/(m|c)\/[a-z0-9-]{3,60}\//.test(P))return;
var U='https://otkvebgrdiayjnqrytrn.supabase.co/rest/v1/rpc/lead_hit',K='sb_publishable_ZSMgkwuVwKwqrMgEIlG4Nw_-CmQ_Yct';
var Q;try{Q=new URLSearchParams(L.search)}catch(e){Q={get:function(){return null}}}
function own(){try{var o=Q.get('own');if(o==='1')localStorage.setItem('s3own','1');if(o==='0')localStorage.removeItem('s3own');return localStorage.getItem('s3own')==='1'}catch(e){return false}}
var bot=N.webdriver||/headless|bot|crawl|spider|preview|scan/i.test(N.userAgent||'');
var TAG=own()?'own':(Q.get('t')==='1'?'test':(bot?'bot-test':''));
function ref(){if(TAG)return TAG;try{var h=new URL(document.referrer).hostname.replace(/^www\./,'');return h&&h!=L.hostname.replace(/^www\./,'')?h.slice(0,60):'direct'}catch(e){return 'direct'}}
var R=ref(),D=innerWidth<768?'mobile':'desktop',PG=P.slice(0,110);
function send(e,v){v=(v==null?'':String(v)).toLowerCase().replace(/[^a-z0-9_.-]/g,'').slice(0,40);try{fetch(U,{method:'POST',keepalive:true,headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({p_page:PG,p_evt:e,p_val:v,p_dev:D,p_ref:R})}).catch(function(){})}catch(x){}}
var seen=false;try{seen=sessionStorage.getItem('s3l:'+PG)==='1';sessionStorage.setItem('s3l:'+PG,'1')}catch(e){}
send('view',seen?'reload':'');
var T0=Date.now(),hid=0,hs=0,marks={};
function depth(){var h=document.documentElement,b=document.body,full=Math.max(h.scrollHeight,b?b.scrollHeight:0)-innerHeight;if(full<=0)return 100;return Math.min(100,Math.round((scrollY||h.scrollTop)/full*100))}
function onScroll(){var d=depth();[25,50,75,100].forEach(function(m){if(d>=m-1&&!marks[m]){marks[m]=1;send('scroll',m)}})}
addEventListener('scroll',onScroll,{passive:true});
function label(a){var h=a.getAttribute('href')||'';
if(/wa\.me|whatsapp/i.test(h))return 'whatsapp';if(/^tel:/i.test(h))return 'phone';if(/^mailto:/i.test(h))return 'email';
if(a.id)return a.id;if(/^#./.test(h))return 'to-'+h.slice(1);
if(h&&!/^javascript/i.test(h)){try{var u=new URL(h,L.href);return u.host!=L.host?'out-'+u.host.replace(/^www\./,''):'go-'+(u.pathname.split('/').filter(Boolean).pop()||'home')}catch(e){}}
var d=a.getAttribute('data-p')||a.getAttribute('data-k')||a.getAttribute('aria-controls')||'';if(d)return 'btn-'+d;
return (a.tagName+'-'+((a.className||'')+'').split(/\s+/)[0]).toLowerCase()}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a,button,[role=button],summary,label');if(a)send('click',label(a))},true);
function bucket(s){return s<10?'s0-10':s<30?'s10-30':s<60?'s30-60':s<180?'s60-180':s<600?'s180-600':'s600plus'}
var left=false;function leave(){if(left)return;left=true;send('leave',bucket(Math.round((Date.now()-T0-hs)/1000)))}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){hid=Date.now();leave()}else if(hid){hs+=Date.now()-hid;hid=0;left=false;T0=Date.now();hs=0}});
addEventListener('pagehide',leave);
})();
