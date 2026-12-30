/* Privacy-first visit counter: no cookies, IP, UA or IDs. Sends path, referrer host, device class, lang, event. */
(function(){
var L=location,P=L.pathname;
if(navigator.doNotTrack=='1'||navigator.globalPrivacyControl===true||/^(localhost|127\.|\[::1\])/.test(L.hostname)||/^\/(review|ops)\//.test(P)||/-preview\//.test(P)||/^\/3ShamrocksStudio\//i.test(P))return;
try{var A=document.createElement('script');A.src=((document.currentScript||{}).src||'/js/hits.js').replace(/hits\.js.*$/,'ab.js');A.defer=true;document.head.appendChild(A)}catch(e){}
var U='https://otkvebgrdiayjnqrytrn.supabase.co/rest/v1/rpc/site_hit',K='sb_publishable_ZSMgkwuVwKwqrMgEIlG4Nw_-CmQ_Yct';
function src(){try{var v=(new URLSearchParams(L.search).get('src')||'').toLowerCase();return /^[a-z0-9.-]{2,40}$/.test(v)?v:''}catch(e){return ''}}
function own(){try{var o=new URLSearchParams(L.search).get('own');if(o==='1')localStorage.setItem('s3own','1');if(o==='0')localStorage.removeItem('s3own');return localStorage.getItem('s3own')==='1'}catch(e){return false}}
var OWN=own()?'own':(navigator.webdriver?'bot-test':'');
function ref(){if(OWN)return OWN;var q=src();try{var h=new URL(document.referrer).hostname.replace(/^www\./,'');return h&&h!=L.hostname.replace(/^www\./,'')?h:(q||'direct')}catch(e){return q||'direct'}}
function hit(e,x){x=(x==null?'':String(x)).toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,30);try{fetch(U,{method:'POST',keepalive:true,headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({p_path:(x?P.replace(/\/?$/,'/')+'_e/'+x:P).slice(0,120),p_ref:ref(),p_dev:innerWidth<768?'mobile':'desktop',p_lang:/^he/i.test(document.documentElement.lang)?'he':'en',p_evt:e})}).catch(function(){})}catch(x){}}
window.s3hit=hit;
hit('view');
document.addEventListener('click',function(e){
var t=e.target,k=t.closest&&t.closest('a[href]'),h=k?k.getAttribute('href'):'';
// contact links count once, with the channel in the path: /_e/to_call, to_whatsapp, to_phone, to_email
var c=/^mailto:/i.test(h)?'to_email':/^tel:/i.test(h)?'to_phone':/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(h)?'to_whatsapp':/^https:\/\/(calendar\.google\.com\/calendar\/appointments|calendar\.app\.google)\//i.test(h)?'to_call':'';
if(c)return hit('cta_click',c);
// store pages only: the tool pages already count their own buy buttons
var g=/^\/(shop|audit|about)\//.test(P)&&/^https:\/\/[a-z0-9-]+\.gumroad\.com(?:\/l\/([a-z0-9-]+))?/i.exec(h);
if(g)return hit('buy_click',g[1]||'store');
var a=t.closest&&t.closest('.nav-cta,.btn,a[href*="work-with-me.html"]');
if(!a)return;
hit(/work-with-me\.html/.test(a.getAttribute('href')||'')?'quiz_open':'cta_click')
},true)
})();
