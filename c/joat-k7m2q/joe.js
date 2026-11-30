/* Joe of All Trades concept · © 2026 3Shamrocks Studio */
(function(){
  var WA='972587478830';
  var A={
    leak:{h:"Joe traces the water back to where it gets in.",p:"A ceiling stain is only the symptom. Joe checks the roof, window, shower or mirpeset, finds where the water actually comes in, and seals it there.",n:"If the job needs leak-detection equipment, he'll tell you, and bring in a certified pro.",img:"roof.jpg",alt:"A ledge Joe sealed against leaks",cap:"A ledge Joe sealed. “Prettier than the liquid rubber, and pretty good too!”",v:"A stain or drip on the ceiling"},
    mold:{h:"Joe stops what's feeding the mould.",p:"Cleaning mould only hides it. Joe finds the moisture behind it and fixes that first, so it doesn't come back next winter.",n:"“Joseph got to the root cause of the problem rather than a quick cosmetic fix.” Y. Franklin",img:"foundation.jpg",alt:"Liquid rubber waterproofing on a house foundation",cap:"“This liquid rubber has kept the water out 4 years, and counting.”",v:"Mould in the shower or on a wall"},
    repair:{h:"Joe fixes it properly, the first time.",p:"Plastering, tiling, painting, screen doors, fixtures and mechanical systems. He explains the options and what each costs before he starts.",n:"Supplies at cost, plus a 50 NIS shopping fee. No surprises on the bill.",img:"cupboard.jpg",alt:"Joe resurfacing a water-damaged cupboard",cap:"Resurfacing a water-damaged cupboard.",v:"Something broken or worn"},
    carp:{h:"Joe builds it to fit your space.",p:"Beds, shelves, chair carts, IKEA assembly and vinyl resurfacing of cabinetry.",n:"He even built a little shelf from the leftovers of another job.",img:"bed.jpg",alt:"A wooden bunk bed Joe built",cap:"A bunk bed Joe built.",v:"Shelves, beds or IKEA"},
    out:{h:"Joe builds for the outdoors.",p:"Sheds, pergolas, window screens and covers.",n:"He also figured out a balcony cover nobody else could close. (D. Baskin)",img:"shed.jpg",alt:"A pergola over a mirpeset that Joe built",cap:"A pergola Joe built.",v:"Pergola, shed or screens"},
    unsure:{h:"Send Joe a photo. He'll tell you straight.",p:"If it's his kind of job, he'll say what it needs and what it might cost. If it isn't, he's not shy about recommending a qualified specialist.",n:"Checking out a problem costs 0 NIS.",img:"shelf.jpg",alt:"A small shelf Joe built from leftover wood",cap:"“Joe built the little shelf with leftovers from the Harris job.”",v:"Not sure what it is"}
  };
  var chips=[].slice.call(document.querySelectorAll('.chip'));
  var box=document.getElementById('answer');
  var current='leak';
  function pick(k){
    var a=A[k]; if(!a) return; current=k;
    document.getElementById('a-h').textContent=a.h;
    document.getElementById('a-p').textContent=a.p;
    document.getElementById('a-n').textContent=a.n;
    var img=document.getElementById('a-img'); img.src=a.img; img.alt=a.alt;
    document.getElementById('a-cap').textContent=a.cap;
    chips.forEach(function(c){c.setAttribute('aria-pressed',c.dataset.k===k?'true':'false')});
    box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
  }
  chips.forEach(function(c){c.addEventListener('click',function(){pick(c.dataset.k)})});
  document.getElementById('a-btn').addEventListener('click',function(){
    var v=A[current].v;
    var r=document.querySelector('#opt-problem input[value="'+v+'"]'); if(r) r.checked=true;
    go(1);
  });

  /* request form */
  var form=document.getElementById('req');
  var steps=[].slice.call(form.querySelectorAll('.st'));
  var prog=[].slice.call(form.querySelectorAll('.req-prog li'));
  var at=1;
  function val(n){var e=form.querySelector('input[name="'+n+'"]:checked');return e?e.value:'';}
  function msg(){
    var name=document.getElementById('f-name').value.trim();
    var note=document.getElementById('f-note').value.trim();
    var area=document.getElementById('f-area').value.trim();
    var lines=['Hi Joe, I found you on your website.'];
    lines.push('Problem: '+val('problem')+(note?' ('+note+')':''));
    if(area) lines.push('Where: '+area);
    lines.push('How soon: '+val('when'));
    lines.push("I'm the: "+val('who').toLowerCase());
    if(name) lines.push('Name: '+name);
    lines.push("I'll send a photo here.");
    return lines.join('\n');
  }
  function refresh(){
    var m=msg();
    document.getElementById('pv').textContent=m;
    document.getElementById('send-wa').href='https://wa.me/'+WA+'?text='+encodeURIComponent(m);
  }
  function go(n){
    at=n;
    steps.forEach(function(s){s.hidden=Number(s.dataset.step)!==n});
    prog.forEach(function(p,i){p.classList.toggle('on',i<n)});
    refresh();
  }
  form.addEventListener('click',function(e){
    var t=e.target.closest('button'); if(!t) return;
    if(t.hasAttribute('data-next')){
      if(at===2){var ok=document.getElementById('f-area').value.trim().length>1;document.getElementById('e-area').hidden=ok;if(!ok){document.getElementById('f-area').focus();return;}}
      go(at+1);
      var s=steps[at-1]; var f=s.querySelector('input:not([type=radio]),textarea'); if(f) f.focus({preventScroll:true});
    }
    if(t.hasAttribute('data-back')) go(at-1);
  });
  form.addEventListener('input',refresh);
  form.addEventListener('change',refresh);
  form.addEventListener('submit',function(e){e.preventDefault();});
  document.getElementById('send-wa').addEventListener('click',function(e){
    var ok=document.getElementById('f-name').value.trim().length>0;
    document.getElementById('e-name').hidden=ok;
    if(!ok){e.preventDefault();document.getElementById('f-name').focus();}
  });
  pick('leak'); go(1);

  /* hero ticker: real jobs from Joe's reviews */
  var T=[
    ["Leak in the sunroom every time it rained","Found it: where the roof met the wall"],
    ["Water in the apartment after every rain","Found it on the building's roof, sealed at the source"],
    ["A moldy shower","Got to the root cause, not a cosmetic fix"],
    ["A leaky shower and a stubborn window","Kept going until the real source was fixed"],
    ["A balcony cover nobody could close","Figured it out"]
  ];
  var row=document.querySelector('.t-row'),ti=0,sym=document.getElementById('t-sym'),cau=document.getElementById('t-cause');
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(row&&!still){setInterval(function(){if(document.hidden)return;ti=(ti+1)%T.length;sym.textContent=T[ti][0];cau.textContent=T[ti][1];row.classList.remove('flip');void row.offsetWidth;row.classList.add('flip');},4200);}

  /* reveal on scroll, and the How-Joe-works progress line */
  if(document.documentElement.classList.contains('js')){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -8% 0px',threshold:.12});
    [].forEach.call(document.querySelectorAll('.rv,.steps'),function(el,i){el.style.transitionDelay=(el.classList.contains('card')||el.classList.contains('case')||el.classList.contains('reel'))?((i%4)*80)+'ms':'0ms';io.observe(el);});
  } else {document.documentElement.classList.add('no-js-steps');}
})();
