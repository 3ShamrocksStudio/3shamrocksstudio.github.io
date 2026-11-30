/* Joe of All Trades concept · © 2026 3Shamrocks Studio */
(function(){
  var WA='972587478830';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=document.documentElement;
  var C={water:['--water','--water-l'],damp:['--damp','--damp-l'],repair:['--repair','--repair-l'],wood:['--wood','--wood-l'],out:['--out','--out-l'],amber:['--amber','--amber-l']};
  function accent(el,t){var c=C[t]||C.water;el.style.setProperty('--accent','var('+c[0]+')');el.style.setProperty('--accent-l','var('+c[1]+')');}

  /* ---------- interactive house ---------- */
  var H={
    ceiling:{t:'water',tag:'Leaks',h:'A stain on the ceiling after rain',c:'the roof above it, the window frames and the mirpeset. He finds where the water actually gets in, and seals it there.',n:'“He successfully located the cause of the problem and solved it.” D. Baskin',img:'roof.jpg',alt:'A ledge Joe sealed against leaks',tr:'tr-roof',cz:'c-roof',f:'A leak or a stain after rain'},
    sunroom:{t:'water',tag:'Leaks',h:'Water in the sunroom when it rains',c:'the joint where the sunroom roof meets the building wall. That’s where it was for R. Michelson.',n:'“He showed up on the minute he promised.” R. Michelson',img:'foundation.jpg',alt:'Liquid rubber waterproofing Joe applied',tr:'tr-sun',cz:'c-joint',f:'A leak or a stain after rain'},
    mould:{t:'damp',tag:'Damp & mould',h:'Mould in the shower that keeps coming back',c:'the moisture feeding it: worn seals, grout and leaks behind the tiles. He fixes that first, then the surface.',n:'“Joseph got to the root cause of the problem rather than a quick cosmetic fix.” Y. Franklin',img:'reel-education.jpg',alt:'Joe in one of his homeowner education videos',tr:'tr-mould',cz:'c-seal',f:'Damp or mould'},
    cupboard:{t:'repair',tag:'Repairs',h:'A swollen, water-damaged cupboard',c:'where the water came from, often the sink pipes, before he resurfaces or replaces the cupboard.',n:'From Joe’s Instagram: resurfacing a water-damaged cupboard.',img:'cupboard.jpg',alt:'Joe resurfacing a water-damaged cupboard',tr:'tr-pipe',cz:'c-pipe',f:'Something broken or worn'},
    bed:{t:'wood',tag:'Carpentry',h:'Beds, shelves and IKEA',c:'your room and how you use it. Then he builds or assembles it to fit, and fixes what’s wobbly.',n:'“Joe built the little shelf with leftovers from the Harris job.”',img:'bed.jpg',alt:'A wooden bunk bed Joe built',tr:null,cz:null,f:'Shelves, beds or IKEA'},
    pergola:{t:'out',tag:'Outdoor',h:'A pergola, shed or screens',c:'the sun, the rain and your space. Pergolas, sheds, covers and animal-resistant window screens.',n:'He also closed a balcony cover nobody else could figure out. (D. Baskin)',img:'shed.jpg',alt:'A pergola Joe built over a mirpeset',tr:null,cz:null,f:'Pergola, shed or screens'}
  };
  var panel=document.getElementById('panel'),cur='ceiling';
  var hs=[].slice.call(document.querySelectorAll('.hs')),sb=[].slice.call(document.querySelectorAll('.spots button'));
  function show(k){
    var d=H[k]; if(!d) return; cur=k;
    accent(panel,d.t);
    document.getElementById('p-tag').textContent=d.tag;
    document.getElementById('p-h').textContent=d.h;
    document.getElementById('p-cause').innerHTML='<b>Joe looks at:</b><span></span>';
    document.getElementById('p-cause').querySelector('span').textContent=d.c;
    document.getElementById('p-note').textContent=d.n;
    var im=document.getElementById('p-img'); im.src=d.img; im.alt=d.alt;
    [].forEach.call(document.querySelectorAll('.trace,.cause'),function(e){e.classList.remove('on')});
    if(d.tr){document.getElementById(d.tr).classList.add('on');document.getElementById(d.cz).classList.add('on');}
    hs.forEach(function(h){h.classList.toggle('on',h.dataset.k===k)});
    sb.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false')});
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
  }
  hs.forEach(function(h){
    h.addEventListener('click',function(){show(h.dataset.k)});
    h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();show(h.dataset.k)}});
  });
  sb.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.k)})});
  document.getElementById('p-btn').addEventListener('click',function(){
    var r=document.querySelector('#opt-problem input[value="'+H[cur].f+'"]'); if(r){r.checked=true; setTrade();}
    go(1);
  });

  /* ---------- request funnel ---------- */
  var form=document.getElementById('req'),reqSec=document.getElementById('request');
  var steps=[].slice.call(form.querySelectorAll('.st')),prog=[].slice.call(form.querySelectorAll('.req-prog li')),at=1;
  function val(n){var e=form.querySelector('input[name="'+n+'"]:checked');return e?e.value:'';}
  function setTrade(){var e=form.querySelector('input[name="problem"]:checked');var t=e?e.dataset.t:'water';accent(form,t);accent(reqSec,t);}
  function msg(){
    var name=document.getElementById('f-name').value.trim(),note=document.getElementById('f-note').value.trim(),area=document.getElementById('f-area').value.trim();
    var l=['Hi Joe, I found you on your website.','Problem: '+val('problem')+(note?' ('+note+')':'')];
    if(area) l.push('Where: '+area);
    l.push('How soon: '+val('when'));
    l.push("I'm the: "+val('who').toLowerCase());
    if(name) l.push('Name: '+name);
    l.push("I'll send a photo here.");
    return l.join('\n');
  }
  function refresh(){var m=msg();document.getElementById('pv').textContent=m;document.getElementById('send-wa').href='https://wa.me/'+WA+'?text='+encodeURIComponent(m);}
  function go(n){at=n;steps.forEach(function(s){s.hidden=Number(s.dataset.step)!==n});prog.forEach(function(p,i){p.classList.toggle('on',i<n)});refresh();}
  form.addEventListener('click',function(e){
    var t=e.target.closest('button'); if(!t) return;
    if(t.hasAttribute('data-next')){
      if(at===2){var ok=document.getElementById('f-area').value.trim().length>1;document.getElementById('e-area').hidden=ok;if(!ok){document.getElementById('f-area').focus();return;}}
      go(at+1);var f=steps[at-1].querySelector('input:not([type=radio]),textarea');if(f)f.focus({preventScroll:true});
    }
    if(t.hasAttribute('data-back')) go(at-1);
  });
  form.addEventListener('input',refresh);
  form.addEventListener('change',function(e){if(e.target.name==='problem')setTrade();refresh();});
  form.addEventListener('submit',function(e){e.preventDefault();});
  document.getElementById('send-wa').addEventListener('click',function(e){
    var ok=document.getElementById('f-name').value.trim().length>0;
    document.getElementById('e-name').hidden=ok;
    if(!ok){e.preventDefault();document.getElementById('f-name').focus();return;}
    document.getElementById('done').classList.add('on');
  });

  /* ---------- cost calculator (Joe's published rates; VAT 18%) ---------- */
  var hrs=document.getElementById('hrs'),shop=document.getElementById('shop');
  function fmt(n){return Math.round(n).toLocaleString('en-US')+' NIS';}
  function calc(){
    var h=Number(hrs.value),lab=250*h,sf=shop.checked?50:0,vat=(lab+sf)*0.18;
    var hh=Math.floor(h),mm=Math.round((h-hh)*60);
    document.getElementById('hrs-out').textContent=(hh?hh+(hh===1?' hour':' hours'):'')+(mm?(hh?' ':'')+mm+' min':'');
    document.getElementById('c-lab').textContent=fmt(lab);
    document.getElementById('c-shop').textContent=fmt(sf);
    document.getElementById('c-vat').textContent=fmt(vat);
    document.getElementById('c-tot').textContent=fmt(lab+sf+vat);
  }
  hrs.addEventListener('input',calc); shop.addEventListener('change',calc); calc();

  /* ---------- Joe's Dough picker (Joe's own prices) ---------- */
  var ab=[].slice.call(document.querySelectorAll('.amts button'));
  ab.forEach(function(b){b.addEventListener('click',function(){
    var a=Number(b.dataset.a);
    ab.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    document.getElementById('g-gets').textContent=Math.round(a*1.1);
    document.getElementById('g-bonus').textContent=Math.round(a*0.1);
    document.getElementById('g-pay').textContent='₪'+b.dataset.p;
    document.getElementById('g-btn').href='https://joeofalltrades.co.il/gift?pack='+a;
  })});

  /* ---------- hero ticker: real jobs from Joe's reviews ---------- */
  var T=[
    ["Leak in the sunroom every time it rained","Found it: where the roof met the wall"],
    ["Water in the apartment after every rain","Found it on the building's roof, sealed at the source"],
    ["A moldy shower","Got to the root cause, not a cosmetic fix"],
    ["A leaky shower and a stubborn window","Kept going until the real source was fixed"],
    ["A balcony cover nobody could close","Figured it out"]
  ];
  var row=document.querySelector('.t-row'),ti=0,sym=document.getElementById('t-sym'),cau=document.getElementById('t-cause');
  if(row&&!reduce){setInterval(function(){if(document.hidden)return;ti=(ti+1)%T.length;sym.textContent=T[ti][0];cau.textContent=T[ti][1];row.classList.remove('flip');void row.offsetWidth;row.classList.add('flip');},4200);}

  /* ---------- reveal on scroll + progress line ---------- */
  if(root.classList.contains('js')){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -6% 0px',threshold:.1});
    var n=0;[].forEach.call(document.querySelectorAll('.rv,.steps'),function(el){
      if(el.classList.contains('tr')||el.classList.contains('case')||el.classList.contains('reel')){el.style.transitionDelay=((n++%5)*70)+'ms';}
      io.observe(el);
    });
    setTimeout(function(){[].forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('in');});},1200);
  }

  show('ceiling'); setTrade(); go(1);
})();
