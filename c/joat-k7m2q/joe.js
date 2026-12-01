/* Joe of All Trades concept · © 2026 3Shamrocks Studio. All rights reserved.
   v2 (1 Dec 2026): calm, straight to the point. Seasons change the headline, the booking button,
   the accent colour and which trade is marked "in season". One booking path: Joe's calendar. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=document.documentElement;
  var C={water:['--water','--water-l'],damp:['--damp','--damp-l'],repair:['--repair','--repair-l'],wood:['--wood','--wood-l'],out:['--out','--out-l'],amber:['--amber','--amber-l']};
  function accent(el,t){var c=C[t]||C.water;el.style.setProperty('--accent','var('+c[0]+')');el.style.setProperty('--accent-l','var('+c[1]+')');}
  function $(id){return document.getElementById(id);}

  /* cost calculator (Joe's published rates; VAT 18%) */
  var hrs=$('hrs'),shop=$('shop');
  function fmt(n){return Math.round(n).toLocaleString('en-US')+' NIS';}
  function calc(){
    var h=Number(hrs.value),lab=250*h,sf=shop.checked?50:0,vat=(lab+sf)*0.18,hh=Math.floor(h),mm=Math.round((h-hh)*60);
    $('hrs-out').textContent=(hh?hh+(hh===1?' hour':' hours'):'')+(mm?(hh?' ':'')+mm+' min':'');
    $('c-lab').textContent=fmt(lab);$('c-shop').textContent=fmt(sf);$('c-vat').textContent=fmt(vat);$('c-tot').textContent=fmt(lab+sf+vat);
  }
  if(hrs&&shop){hrs.addEventListener('input',calc);shop.addEventListener('change',calc);calc();}

  /* Joe's Dough picker (Joe's own prices) */
  var ab=[].slice.call(document.querySelectorAll('.amts2 button')),card=document.querySelector('.gcard');
  ab.forEach(function(b){b.addEventListener('click',function(){
    var a=Number(b.dataset.a);
    ab.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    $('g-gets').textContent=Math.round(a*1.1);$('g-bonus').textContent=Math.round(a*0.1);
    $('g-pay').textContent='₪'+b.dataset.p;$('g-btn').href='https://joeofalltrades.co.il/gift?pack='+a;
    if(card&&!reduce){card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');}
  })});

  /* seasons: the site's focus follows Joe's year (his words, 30 Nov 2026) */
  var S={
    winter:{t:'water',k:'leaks',h1:'Joe finds the real cause, and fixes it there',sub:'Leaks, repairs, carpentry and outdoor work',cta:'Book a leak check',
      when:'Rain season',say:'Rain season: fix it before the next storm',jobs:['Roof and ledge leaks','Damp walls and mold','Window and shower seals']},
    spring:{t:'amber',k:'fans',h1:'Ceiling fans up before the heat',sub:'Ceiling fans, screens, repairs and carpentry',cta:'Book a fan installation',
      when:'Before the heat',say:'Get the house ready before the heat',jobs:['Ceiling fans','Window screens','Pergolas and mirpeset']},
    summer:{t:'repair',k:'paint',h1:'Fresh walls, done properly',sub:'Painting, plaster, repairs and carpentry',cta:'Book a painting visit',
      when:'Summer',say:'Long summer days, a good time to fix up',jobs:['Painting and plaster','Cupboards and doors','Outdoor wood']},
    chagim:{t:'wood',k:'wood',h1:'Ready for the chagim',sub:'Shelves, beds, IKEA and the jobs you meant to do',cta:'Book a carpentry visit',
      when:'Before the chagim',say:'Guests are coming for the chagim. Let\'s get it done',jobs:['Shelves and beds','IKEA assembly','The jobs you meant to do']}
  };
  function seasonFor(d){var m=d.getMonth(),day=d.getDate();if(m>=10||m<=2)return 'winter';if(m<=5)return 'spring';if(m===6||(m===7&&day<16))return 'summer';return 'chagim';}
  function applySeason(k){
    var d=S[k]; if(!d) return;
    root.dataset.season=k;
    $('h1').textContent=d.h1;$('season-sub').textContent=d.sub;$('hero-cta').textContent=d.cta;
    [].forEach.call(document.querySelectorAll('.tr[data-k]'),function(c){c.classList.toggle('now',c.dataset.k.split(' ').indexOf(d.k)>-1)});
    accent(root,d.t);
    /* the season changes more than the headline: hero colour, the job list under it, and the order of the trades */
    var bar=$('season-bar');
    if(bar){ bar.querySelector('.sb-when').textContent=d.when; bar.querySelector('.sb-say').textContent=d.say;
      bar.querySelector('.sb-jobs').innerHTML=d.jobs.map(function(j){return '<li>'+j+'</li>';}).join(''); }
    [].forEach.call(document.querySelectorAll('.tr[data-k]'),function(c){ c.style.order=c.classList.contains('now')?'-1':''; });
    [].forEach.call(document.querySelectorAll('.seas button'),function(b){b.setAttribute('aria-pressed',b.dataset.season===k?'true':'false')});
  }
  [].forEach.call(document.querySelectorAll('.seas button'),function(b){b.addEventListener('click',function(){applySeason(b.dataset.season);window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});})});

  /* Joe's calendar: the one way to book. Loads when the booking section comes near. */
  var CAL='https://calendly.com/joseph-jcox/joe-of-all-trades?hide_event_type_details=1&hide_gdpr_banner=1&primary_color=e0a02e';
  function loadCal(){
    var box=$('cal'); if(!box) return;
    function init(){box.innerHTML='';window.Calendly.initInlineWidget({url:CAL,parentElement:box});}
    if(window.Calendly){init();return;}
    if($('cal-js'))return;
    var sc=document.createElement('script');sc.id='cal-js';sc.src='https://assets.calendly.com/assets/external/widget.js';sc.async=true;sc.onload=init;document.head.appendChild(sc);
  }
  var req=$('request');
  if(req&&'IntersectionObserver' in window){var co=new IntersectionObserver(function(es){if(es[0].isIntersecting){loadCal();co.disconnect();}},{rootMargin:'700px 0px'});co.observe(req);}else loadCal();

  /* phone: the sticky contact bar waits until the hero's own buttons scroll away */
  var hero=document.querySelector('.hero2');
  if(hero&&'IntersectionObserver' in window){new IntersectionObserver(function(es){root.classList.toggle('hero-on',es[0].intersectionRatio>=0.35);},{threshold:[0,0.35,0.6]}).observe(hero);}
  var q=null;try{q=new URLSearchParams(location.search).get('season')}catch(x){}
  applySeason(S[q]?q:seasonFor(new Date()));
})();
