/* Joe of All Trades concept · © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   v3 (1 Dec 2026): the site follows Joe's year. Four seasons (same months as the meeting deck), the real Jewish
   holidays from the Hebrew calendar, a quiet season animation in the hero, and a meeting-mode configurator (?meet=1).
   One booking path: Joe's calendar. */
(function(){
  var root=document.documentElement;
  var mq=matchMedia('(prefers-reduced-motion: reduce)'), reduce=mq.matches;
  var C={water:['--water','--water-l'],damp:['--damp','--damp-l'],repair:['--repair','--repair-l'],wood:['--wood','--wood-l'],out:['--out','--out-l'],amber:['--amber','--amber-l'],joat:['--joat-y','--amber-l'],sea:['--sea-bar','--sea-l']};
  function accent(el,t){var c=C[t]||C.water;el.style.setProperty('--accent','var('+c[0]+')');el.style.setProperty('--accent-l','var('+c[1]+')');}
  function $(id){return document.getElementById(id);}
  function each(sel,fn){[].forEach.call(document.querySelectorAll(sel),fn);}
  var P;try{P=new URLSearchParams(location.search);}catch(x){P={get:function(){return null}};}

  /* landlords: what an empty flat costs (rent / 30 x days) vs a full turnover day with Joe (8 h x 250 NIS + 18% VAT = 2,360 NIS) */
  var efR=$('ef-rent'),efD=$('ef-days'),JOEDAY=8*250*1.18;
  function fmt(n){return Math.round(n).toLocaleString('en-US')+' NIS';}
  function ef(){
    var r=Math.max(0,Number(efR.value)||0),d=Number(efD.value),lost=r/30*d,mx=Math.max(lost,JOEDAY)||1;
    $('ef-days-out').textContent=d+(d===1?' day':' days');$('ef-lost').textContent=fmt(lost);
    $('ef-lost-bar').style.width=(lost/mx*100)+'%';$('ef-joe-bar').style.width=(JOEDAY/mx*100)+'%';
  }
  if(efR&&efD){efR.addEventListener('input',ef);efD.addEventListener('input',ef);ef();}

  /* Joe's Dough picker (Joe's own prices) */
  var ab=[].slice.call(document.querySelectorAll('.amts2 button')),card=document.querySelector('.gcard');
  ab.forEach(function(b){b.addEventListener('click',function(){
    var a=Number(b.dataset.a);
    ab.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    $('g-gets').textContent=Math.round(a*1.1);$('g-bonus').textContent=Math.round(a*0.1);
    $('g-pay').textContent='₪'+b.dataset.p;$('g-btn').href='https://joeofalltrades.co.il/gift?pack='+a;
    if(card&&!reduce){card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');}
    if(!reduce){b.classList.remove('swing');void b.offsetWidth;b.classList.add('swing');}
    openGift();
  })});
  /* the gift arrives wrapped: hover, tap or picking a pack pulls the ribbon, once */
  var gw=document.querySelector('.gc-wrap'),untie=$('untie');
  function openGift(){if(!gw||!gw.classList.contains('wrapped'))return;gw.classList.remove('wrapped');gw.classList.add('opened');
    if(untie){untie.hidden=true;}var gb=$('g-btn');if(gb&&!reduce){gb.classList.add('nudge');}}
  if(gw&&untie){if(reduce){untie.hidden=true;}else{gw.classList.add('wrapped');untie.addEventListener('click',openGift);
    gw.addEventListener('mouseenter',function(){setTimeout(openGift,250);});}}

  /* ---------- today (?date=YYYY-MM-DD overrides it, for testing and for the meeting) ---------- */
  function pad(n){return (n<10?'0':'')+n;}
  function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function parseYmd(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null;}
  function addDays(s,n){var d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d);}
  var TODAY=parseYmd(P.get('date'))||new Date(), T=ymd(TODAY);

  /* ---------- seasons: the same months as the meeting deck (Joe's year) ---------- */
  var S={
    winter:{t:'water',k:'leaks',fx:'rain',name:'Rain season',h1:'Joe finds the real cause, and fixes it there',sub:'Leaks, repairs, carpentry and outdoor work',
      say:'Rain season: fix it before the next storm',jobs:['Roof and ledge leaks','Damp walls and mold','Window and shower seals']},
    spring:{t:'amber',k:'fans',fx:'petals',name:'Early summer',h1:'Ceiling fans up before the heat',sub:'Ceiling fans, screens, repairs and carpentry',
      say:'Get the house ready before the heat',jobs:['Ceiling fans','Window screens','Pergolas and mirpeset']},
    summer:{t:'repair',k:'wood',fx:'sun',name:'Summer',h1:'Moving in? Joe sets the house up',sub:'Beds, shelves, painting, plaster and repairs',
      say:'Moving season: settle in, and fix last winter\'s leaks while it\'s dry',jobs:['Beds, shelves and curtain rods','Leak damage from last winter','Painting and plaster']},
    autumn:{t:'wood',k:'leaks',fx:'leaves',name:'Autumn',h1:'Done before the first storm',sub:'Beds and shelves for the chagim, then roof and window seals',
      say:'Guests for the chagim, then the first rain. One visit, one list',jobs:['Beds, shelves, the jobs you meant to do','Gutters, drains and roof seals','Window and door seals']}
  };
  function seasonFor(d){var m=d.getMonth();if(m===11||m<=1)return 'winter';if(m<=4)return 'spring';if(m<=7)return 'summer';return 'autumn';}

  /* ---------- Jewish holidays (Israel). Dates verified against hebcal.com (Israel schedule), 1 Dec 2026.
     [first day of the chag or its erev, last day]. lead = days of build-up before it.
     Yom Kippur, Yom HaShoah, Yom HaZikaron and Tisha B'Av get no festive treatment: the site shows the season. ---------- */
  var H={
    roshhashana:{lead:10,fx:'leaves',t:'amber',img:'hol/roshhashana.webp',name:'Rosh Hashana',d:[['2026-09-11','2026-09-13'],['2027-10-01','2027-10-03'],['2028-09-20','2028-09-22'],['2029-09-09','2029-09-11']],
      greet:'Shana tova from Joe. A sweet new year, in a home that works.',say:'Guests for the chag? Get the small jobs done first',jobs:['Shelves and beds','IKEA assembly','Doors and fixtures']},
    sukkot:{lead:3,fx:'leaves',t:'out',img:'hol/sukkot.webp',name:'Sukkot',d:[['2026-09-25','2026-10-03'],['2027-10-15','2027-10-23'],['2028-10-04','2028-10-12'],['2029-09-23','2029-10-01']],
      greet:'Chag Sukkot sameach from Joe.',say:'A week of living outside. Get the mirpeset ready',jobs:['Pergolas and mirpeset','Outdoor wood','Screens and covers']},
    hanukkah:{lead:10,fx:'glow',t:'water',img:'hol/hanukkah.webp',name:'Hanukkah',d:[['2026-12-04','2026-12-12'],['2027-12-24','2028-01-01'],['2028-12-12','2028-12-20'],['2029-12-01','2029-12-09']],
      greet:'Chag Hanukkah sameach from Joe.',gift:'Eight nights, eight small fixes? Joe\'s Dough makes a good Hanukkah gift.',say:'Eight nights of guests in rain season. Joe can help',jobs:['Shelves and wall fixings','Leaks before the next storm','Doors and windows that stick']},
    tubishvat:{lead:7,fx:'petals',t:'out',img:'hol/tubishvat.webp',name:'Tu BiShvat',d:[['2026-02-02','2026-02-02'],['2027-01-23','2027-01-23'],['2028-02-12','2028-02-12'],['2029-01-31','2029-01-31']],
      greet:'Happy Tu BiShvat from Joe.',say:'The almond trees are out. Time for the garden jobs',jobs:['Sheds and storage','Pergolas','Animal-resistant screens']},
    purim:{lead:7,fx:'petals',t:'amber',img:'hol/purim.webp',name:'Purim',d:[['2026-03-02','2026-03-04'],['2027-03-22','2027-03-24'],['2028-03-11','2028-03-13'],['2029-02-28','2029-03-02']],
      greet:'Purim sameach from Joe.',gift:'Joe\'s Dough fits in any mishloach manot. Credit toward any job.',say:'Pesach is next. Book the kitchen jobs early',jobs:['Cupboard doors and hinges','Shelves','IKEA assembly']},
    pesach:{lead:14,fx:'petals',t:'repair',img:'hol/pesach.webp',name:'Pesach',d:[['2026-04-01','2026-04-08'],['2027-04-21','2027-04-28'],['2028-04-10','2028-04-17'],['2029-03-30','2029-04-06']],
      greet:'Chag Pesach sameach from Joe.',say:'Pesach cleaning finds the jobs you put off',jobs:['Cupboard doors and hinges','Kitchen shelves','Vinyl resurfacing of cabinets']},
    yomhaatzmaut:{lead:0,fx:'sun',t:'water',img:'hol/yomhaatzmaut.webp',name:'Yom Ha\'atzmaut',d:[['2026-04-22','2026-04-22'],['2027-05-12','2027-05-12'],['2028-05-02','2028-05-02'],['2029-04-19','2029-04-19']],
      greet:'Happy Yom Ha\'atzmaut from Joe.',say:'Mangal on the mirpeset? Make it ready for summer',jobs:['Pergolas and mirpeset','Outdoor wood','Ceiling fans']},
    lagbaomer:{lead:2,fx:'glow',t:'repair',img:'hol/lagbaomer.webp',name:'Lag BaOmer',d:[['2026-05-05','2026-05-05'],['2027-05-25','2027-05-25'],['2028-05-14','2028-05-14'],['2029-05-03','2029-05-03']],
      greet:'Happy Lag BaOmer from Joe.',say:'Long evenings outside start now',jobs:['Pergolas and mirpeset','Sheds','Window screens']},
    shavuot:{lead:5,fx:'sun',t:'amber',img:'hol/shavuot.webp',name:'Shavuot',d:[['2026-05-21','2026-05-22'],['2027-06-10','2027-06-11'],['2028-05-30','2028-05-31'],['2029-05-19','2029-05-20']],
      greet:'Chag Shavuot sameach from Joe.',say:'Summer is next. Fans and screens before the heat',jobs:['Ceiling fans','Window screens','Painting and plaster']}
  };
  var HK=['roshhashana','sukkot','hanukkah','tubishvat','purim','pesach','yomhaatzmaut','lagbaomer','shavuot'];
  /* the holiday window that holds today, else the next one; returns {k, from, to, on} */
  function holidayAt(t,k){
    var best=null;
    (k?[k]:HK).forEach(function(key){H[key].d.forEach(function(r){
      var from=addDays(r[0],-H[key].lead),to=r[1];
      if(to<t) return;
      var on=from<=t;
      if(!best||(on&&!best.on)||(on===best.on&&from<best.from)) best={k:key,from:from,to:to,first:r[0],on:on};
    });});
    return best;
  }

  /* ---------- apply a look: a season key, or a holiday key ---------- */
  var cur={season:'winter',holiday:null};
  function applyLook(seasonKey,holKey,holFirst){
    var s=S[seasonKey]||S.winter, h=holKey?H[holKey]:null;
    cur.season=seasonKey;cur.holiday=holKey||null;
    root.dataset.season=seasonKey;
    if(h){root.dataset.holiday=holKey;}else{delete root.dataset.holiday;}
    root.classList.toggle('hol-img',!!(h&&h.img));
    $('h1').textContent=s.h1;$('season-sub').textContent=s.sub;
    each('.tr[data-k]',function(c){var on=c.dataset.k.split(' ').indexOf(s.k)>-1;c.classList.toggle('now',on);c.style.order=on?'-1':'';});
    accent(root,'sea');
    var bar=$('season-bar');
    if(bar){bar.querySelector('.sb-when').textContent=h?h.name:s.name;bar.querySelector('.sb-say').textContent=h?h.say:s.say;
      bar.querySelector('.sb-jobs').innerHTML=(h?h.jobs:s.jobs).map(function(j){return '<li>'+j+'</li>';}).join('');}
    var note=$('hol-note');
    if(note){
      if(h){var gift=h.gift||'Joe\'s Dough is credit toward any job Joe does. A handy gift for the chag.';
        note.innerHTML='<span class="hn-ic">'+ICON[holKey==='hanukkah'?'flame':'spark']+'</span><div class="hn-t"><p class="hn-g">'+h.greet+'</p><a href="#dough" class="hol-gift"><span class="jd-mark"><i aria-hidden="true"></i>Joe\'s Dough</span><span class="hn-s">'+gift+'</span><span class="hn-go">Give it</span></a></div>';note.hidden=false;
        if(CFG&&!CFG.sec.dough){var hg=note.querySelector('.hol-gift');if(hg)hg.hidden=true;}}
      else{note.hidden=true;note.innerHTML='';}
    }
    each('.seas button',function(b){var k=b.dataset.season;b.setAttribute('aria-pressed',(h?k==='chagim':k===seasonKey)?'true':'false');});
    FX.set(h?h.fx:s.fx);
    if(CFG) applyCfg();
  }
  var ICON={
    flame:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5c.6 3-2.6 4.6-2.6 8a2.6 2.6 0 0 0 5.2 0c0-1.5-.8-2.4-.8-2.4 2.3 1 3.7 3.3 3.7 5.8a5.5 5.5 0 0 1-11 0c0-5 5.5-6.6 5.5-11.4z"/><rect x="11" y="19.5" width="2" height="3" rx=".6" fill="currentColor"/></svg>',
    spark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/></svg>'
  };
  /* resolve a key (season, holiday, 'chagim' or 'auto') against today */
  function show(key){
    if(key==='chagim'){var x=holidayAt(T);if(x){applyLook(seasonFor(parseYmd(x.first)),x.k);return;}key='auto';}
    if(H[key]){var y=holidayAt(T,key)||{first:H[key].d[0][0]};applyLook(seasonFor(parseYmd(y.first)),key);return;}
    if(S[key]){applyLook(key,null);return;}
    var now=holidayAt(T);
    if(now&&now.on){applyLook(seasonFor(TODAY),now.k);return;}
    applyLook(seasonFor(TODAY),null);
  }

  /* ---------- hero season animation: canvas, behind the copy, low contrast, paused off-screen ---------- */
  var FX=(function(){
    var hero=document.querySelector('.hero2'),cv=hero&&hero.querySelector('.hero-fx'),ctx=cv&&cv.getContext&&cv.getContext('2d');
    var mode=null,parts=[],W=0,Ht=0,dpr=1,raf=0,last=0,visible=true,pageOn=!document.hidden,t0=0;
    function rnd(a,b){return a+Math.random()*(b-a);}
    function size(){if(!cv)return;var r=hero.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.5);W=r.width;Ht=r.height;
      cv.width=Math.round(W*dpr);cv.height=Math.round(Ht*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
    function count(base){return Math.max(6,Math.round(base*Math.min(1.6,(W*Ht)/(1440*760))));}
    function seed(){
      parts=[];var i,n;
      if(mode==='rain'){n=count(90);for(i=0;i<n;i++)parts.push({x:rnd(0,W),y:rnd(-Ht,Ht),l:rnd(10,22),v:rnd(520,760),a:rnd(.10,.24)});}
      else if(mode==='leaves'){n=count(13);for(i=0;i<n;i++)parts.push(leaf(true));}
      else if(mode==='petals'){n=count(20);for(i=0;i<n;i++)parts.push(petal(true));}
      else if(mode==='glow'){n=count(26);for(i=0;i<n;i++)parts.push(mote(true));}
      else if(mode==='sun'){n=count(10);for(i=0;i<n;i++)parts.push({x:rnd(0,W),y:rnd(0,Ht),r:rnd(30,90),v:rnd(6,14),a:rnd(.025,.06)});}
    }
    var LC=['#C1602B','#9C6B32','#E0A02E','#56733A','#B4542A'];
    function leaf(init){return {x:rnd(-40,W),y:init?rnd(-Ht,Ht):rnd(-80,-20),s:rnd(9,16),v:rnd(26,48),sw:rnd(18,46),ph:rnd(0,6.28),rot:rnd(0,6.28),vr:rnd(-.9,.9),c:LC[(Math.random()*LC.length)|0],a:rnd(.32,.55)};}
    function petal(init){return {x:rnd(-60,W),y:init?rnd(-Ht,Ht):rnd(-60,-10),s:rnd(5,9),v:rnd(18,34),dx:rnd(10,26),sw:rnd(10,26),ph:rnd(0,6.28),rot:rnd(0,6.28),vr:rnd(-1.2,1.2),a:rnd(.45,.8)};}
    function mote(init){return {x:rnd(W*.25,W),y:init?rnd(0,Ht):Ht+rnd(5,40),r:rnd(1.2,2.8),v:rnd(10,22),sw:rnd(6,18),ph:rnd(0,6.28),a:rnd(.25,.6),f:rnd(1.5,3.5)};}
    function draw(dt,t){
      ctx.clearRect(0,0,W,Ht);var i,p;
      if(mode==='rain'){
        ctx.lineCap='round';ctx.lineWidth=1.1;
        for(i=0;i<parts.length;i++){p=parts[i];p.y+=p.v*dt;p.x+=p.v*.12*dt;
          if(p.y>Ht+30){p.y=rnd(-60,-10);p.x=rnd(-60,W);}
          ctx.strokeStyle='rgba(214,232,245,'+p.a+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.l*.12,p.y-p.l);ctx.stroke();}
      }else if(mode==='leaves'){
        for(i=0;i<parts.length;i++){p=parts[i];p.y+=p.v*dt;p.rot+=p.vr*dt;var x=p.x+Math.sin(t*.8+p.ph)*p.sw;
          if(p.y>Ht+30){parts[i]=leaf(false);continue;}
          ctx.save();ctx.translate(x,p.y);ctx.rotate(p.rot);ctx.scale(1,.55+.45*Math.abs(Math.sin(t*1.3+p.ph)));ctx.globalAlpha=p.a;ctx.fillStyle=p.c;
          ctx.beginPath();ctx.moveTo(0,-p.s);ctx.quadraticCurveTo(p.s*.8,-p.s*.2,0,p.s);ctx.quadraticCurveTo(-p.s*.8,-p.s*.2,0,-p.s);ctx.fill();
          ctx.globalAlpha=p.a*.6;ctx.strokeStyle='rgba(40,24,10,.6)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-p.s*.9);ctx.lineTo(0,p.s*1.15);ctx.stroke();ctx.restore();}
      }else if(mode==='petals'){
        for(i=0;i<parts.length;i++){p=parts[i];p.y+=p.v*dt;p.x+=p.dx*dt;p.rot+=p.vr*dt;var px=p.x+Math.sin(t*.9+p.ph)*p.sw;
          if(p.y>Ht+20||px>W+40){parts[i]=petal(false);continue;}
          ctx.save();ctx.translate(px,p.y);ctx.rotate(p.rot);ctx.scale(1,.6+.4*Math.abs(Math.sin(t*1.6+p.ph)));ctx.globalAlpha=p.a;
          ctx.fillStyle='#FBEFF1';ctx.beginPath();ctx.moveTo(0,p.s);ctx.bezierCurveTo(p.s*.95,p.s*.35,p.s*.7,-p.s*.8,p.s*.18,-p.s*.9);ctx.lineTo(0,-p.s*.6);ctx.lineTo(-p.s*.18,-p.s*.9);ctx.bezierCurveTo(-p.s*.7,-p.s*.8,-p.s*.95,p.s*.35,0,p.s);ctx.fill();
          ctx.fillStyle='rgba(214,120,150,.55)';ctx.beginPath();ctx.ellipse(0,p.s*.62,p.s*.18,p.s*.28,0,0,6.283);ctx.fill();ctx.restore();}
      }else if(mode==='glow'){
        ctx.globalCompositeOperation='lighter';
        for(i=0;i<parts.length;i++){p=parts[i];p.y-=p.v*dt;var gx=p.x+Math.sin(t*.7+p.ph)*p.sw;
          if(p.y<-20){parts[i]=mote(false);continue;}
          var fl=.65+.35*Math.sin(t*p.f+p.ph),al=p.a*fl*Math.min(1,p.y/(Ht*.35));
          var g=ctx.createRadialGradient(gx,p.y,0,gx,p.y,p.r*4);g.addColorStop(0,'rgba(255,214,120,'+al+')');g.addColorStop(1,'rgba(255,170,60,0)');
          ctx.fillStyle=g;ctx.beginPath();ctx.arc(gx,p.y,p.r*4,0,6.283);ctx.fill();}
        ctx.globalCompositeOperation='source-over';
      }else if(mode==='sun'){
        /* slow rays from the top right, and warm air rising */
        var cx=W*.92,cy=-Ht*.12,R=Math.hypot(W,Ht)*1.05,n=9,base=t*.035;
        ctx.globalCompositeOperation='lighter';
        for(i=0;i<n;i++){var a0=Math.PI*.5+((i/n)*Math.PI*.75)+base+Math.sin(t*.25+i)*.02,w=.05+.025*Math.sin(t*.3+i*1.7);
          var gr=ctx.createRadialGradient(cx,cy,0,cx,cy,R);gr.addColorStop(0,'rgba(255,214,140,.10)');gr.addColorStop(.55,'rgba(255,190,110,.035)');gr.addColorStop(1,'rgba(255,190,110,0)');
          ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,a0-w,a0+w);ctx.closePath();ctx.fill();}
        for(i=0;i<parts.length;i++){p=parts[i];p.y-=p.v*dt;if(p.y<-p.r){p.y=Ht+p.r;p.x=rnd(0,W);}
          var hg=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);hg.addColorStop(0,'rgba(255,200,120,'+p.a+')');hg.addColorStop(1,'rgba(255,200,120,0)');
          ctx.fillStyle=hg;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}
        ctx.globalCompositeOperation='source-over';
      }
    }
    function loop(ts){
      raf=0;if(!running())return;
      raf=requestAnimationFrame(loop);
      if(ts-last<32)return; /* ~30 fps is plenty for drifting things */
      var dt=last?Math.min(.06,(ts-last)/1000):.033;last=ts;
      draw(dt,(ts-t0)/1000);
    }
    function running(){return !!(ctx&&mode&&!reduce&&visible&&pageOn);}
    function kick(){if(running()&&!raf){last=0;raf=requestAnimationFrame(loop);}else if(!running()&&raf){cancelAnimationFrame(raf);raf=0;}}
    function set(m){
      if(!ctx)return;
      if(reduce){mode=m;ctx.clearRect(0,0,W||cv.width,Ht||cv.height);cv.hidden=true;return;}
      cv.hidden=false;
      if(m!==mode){mode=m;size();seed();t0=performance.now();}
      kick();
    }
    if(hero&&cv){
      if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;kick();}).observe(hero);
      document.addEventListener('visibilitychange',function(){pageOn=!document.hidden;kick();});
      var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(mode&&!reduce){size();seed();}},150);});
      var onMq=function(e){reduce=e.matches;if(reduce){if(raf)cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,cv.width,cv.height);cv.hidden=true;}else{cv.hidden=false;size();seed();kick();}};
      if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);
    }
    return {set:set,state:function(){return {mode:mode,running:running(),reduce:reduce,parts:parts.length};}};
  })();

  /* ---------- meeting mode: Dave and Joe change the site live (?meet=1). Saved in this browser and in a share link (?cfg=) ---------- */
  var PHONES={'0587478830':'058-747-8830','0559706798':'055-970-6798'};
  var HEADS={a:'Joe finds the real cause, and fixes it there',b:'The same service I\'d give my best friends',c:'He shows up on the minute he promised'};
  var PKG={referral:{name:'Referral page',sec:{mgr:0,dough:1,calc:0,rev:1,he:0}},landlord:{name:'Landlord engine',sec:{mgr:1,dough:1,calc:0,rev:1,he:1}},full:{name:'Full site',sec:{mgr:1,dough:1,calc:1,rev:1,he:1}}};
  var SECN={mgr:'Landlords',dough:'Joe\'s Dough',calc:'Empty-flat calculator',rev:'Reviews',he:'Hebrew link'};
  var ACC={auto:['Season colour',''],joat:['THE JOAT yellow','#FFD21F'],water:['Water','#2F6A92'],damp:['Damp','#2E7D76'],repair:['Repairs','#C1602B'],wood:['Wood','#9C6B32'],out:['Outdoor','#56733A']};
  var DEF={v:1,phone:'0587478830',h:'auto',ht:'',s:'auto',pkg:'full',sec:{mgr:1,dough:1,calc:1,rev:1,he:1},acc:'auto'};
  var MEET=P.get('meet')==='1', CFG=null, LSK='joat-cfg-v1';
  function clone(o){return JSON.parse(JSON.stringify(o));}
  function norm(c){var o=clone(DEF);if(!c||typeof c!=='object')return o;
    if(PHONES[c.phone])o.phone=c.phone; if(c.h==='auto'||HEADS[c.h]||c.h==='own')o.h=c.h; if(typeof c.ht==='string')o.ht=c.ht.slice(0,90);
    if(c.s==='auto'||c.s==='chagim'||S[c.s]||H[c.s])o.s=c.s; if(PKG[c.pkg])o.pkg=c.pkg; if(ACC[c.acc])o.acc=c.acc;
    if(c.sec)for(var k in o.sec)if(k in c.sec)o.sec[k]=c.sec[k]?1:0; return o;}
  function enc(o){var s=JSON.stringify(o),b=new TextEncoder().encode(s),bin='';for(var i=0;i<b.length;i++)bin+=String.fromCharCode(b[i]);return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  function dec(s){try{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var bin=atob(s),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return JSON.parse(new TextDecoder().decode(b));}catch(e){return null;}}
  function lsGet(){try{return JSON.parse(localStorage.getItem(LSK));}catch(e){return null;}}
  function lsSet(o){try{localStorage.setItem(LSK,JSON.stringify(o));}catch(e){}}
  (function(){var u=P.get('cfg');if(u){var d=dec(u);if(d)CFG=norm(d);}if(!CFG&&MEET){var l=lsGet();if(l)CFG=norm(l);}if(!CFG&&MEET)CFG=clone(DEF);})();

  var TELRE=/058-747-8830|055-970-6798/g;
  function setPhone(key){
    var shown=PHONES[key],intl='972'+key.slice(1);
    each('a[href^="tel:"]',function(a){a.href='tel:+'+intl;});
    each('a[href*="wa.me/"]',function(a){a.href=a.href.replace(/wa\.me\/\d+/,'wa.me/'+intl);});
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return n.parentNode.closest&&n.parentNode.closest('#cfg-root')?NodeFilter.FILTER_REJECT:(/058-747-8830|055-970-6798/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP);}}),list=[],n;
    while((n=w.nextNode()))list.push(n);
    list.forEach(function(t){TELRE.lastIndex=0;t.nodeValue=t.nodeValue.replace(TELRE,shown);});
    TELRE.lastIndex=0;
  }
  function applyCfg(){
    var c=CFG;if(!c)return;
    setPhone(c.phone);
    var h1=$('h1');if(c.h==='own'&&c.ht.trim())h1.textContent=c.ht.trim();else if(HEADS[c.h])h1.textContent=HEADS[c.h];
    var sec=c.sec;
    $('managers').hidden=!sec.mgr;$('dough').hidden=!sec.dough;$('calc').hidden=!sec.calc;$('cases').hidden=!sec.rev;$('he-link').hidden=!sec.he;
    document.querySelector('.rates').classList.toggle('no-calc',!sec.calc);
    each('a[data-sec]',function(a){a.hidden=!sec[a.dataset.sec];});
    each('.hol-gift',function(a){a.hidden=!sec.dough;});
    if(c.acc!=='auto'){accent(root,c.acc);root.dataset.acc=c.acc;}else{delete root.dataset.acc;}
  }

  /* ---------- season ribbon (top of page) ---------- */
  /* a season or chag change crossfades (~500ms): View Transitions where the browser has them, else the colour tokens glide */
  var VT=typeof document.startViewTransition==='function';
  if(!VT)root.classList.add('no-vt');
  function swap(key,after){
    function run(){show(key);if(after)after();root.classList.remove('look-chg');void root.offsetWidth;root.classList.add('look-chg');}
    if(VT&&!reduce){try{document.startViewTransition(run);}catch(e){run();}}else run();
  }
  each('.seas button',function(b){b.addEventListener('click',function(){
    if(CFG&&MEET){CFG.s=b.dataset.season;saveCfg();syncPanel();}
    var vt=VT&&!reduce;swap(b.dataset.season,function(){window.scrollTo({top:0,behavior:vt?'instant':(reduce?'auto':'smooth')});});
  })});

  /* ---------- Joe's calendar: the one way to book. Loads when the booking section comes near. ---------- */
  var CAL='https://calendly.com/joseph-jcox/joe-of-all-trades?hide_event_type_details=1&hide_gdpr_banner=1&primary_color=e0a02e';
  function loadCal(){
    var box=$('cal'); if(!box) return; box.hidden=false;
    function init(){box.innerHTML='';window.Calendly.initInlineWidget({url:CAL,parentElement:box});}
    if(window.Calendly){init();return;}
    if($('cal-js'))return;
    var sc=document.createElement('script');sc.id='cal-js';sc.src='https://assets.calendly.com/assets/external/widget.js';sc.async=true;sc.onload=init;document.head.appendChild(sc);
  }
  var req=$('request');
  /* day picker first: the next 14 days, Shabbat closed; the choice opens Joe's calendar on that date */
  (function(){
    var box=$('dp-days'),go=$('dp-go'),cal=$('cal');if(!box||!go||!cal)return;
    var DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],pick=null,html='';
    for(var i=0;i<14;i++){var d=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+i),k=ymd(d),sh=d.getDay()===6;
      html+='<button type="button" class="dp-day'+(sh?' off':'')+'" data-d="'+k+'" aria-pressed="false"'+(sh?' disabled aria-label="'+DN[6]+' '+d.getDate()+' '+MN[d.getMonth()]+', Shabbat, Joe is closed"':' aria-label="'+DN[d.getDay()]+' '+d.getDate()+' '+MN[d.getMonth()]+(i===0?', today':'')+'"')+'><span class="dw">'+(i===0?'Today':DN[d.getDay()])+'</span><b>'+d.getDate()+'</b><span class="dm">'+(sh?'Shabbat':MN[d.getMonth()])+'</span></button>';}
    box.innerHTML=html;
    box.addEventListener('click',function(e){var b=e.target.closest('.dp-day');if(!b||b.disabled)return;pick=b.dataset.d;
      [].forEach.call(box.querySelectorAll('.dp-day'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      var dd=parseYmd(pick);go.disabled=false;go.textContent='See open times on '+DN[dd.getDay()]+' '+dd.getDate()+' '+MN[dd.getMonth()];go.classList.add('ready');});
    go.addEventListener('click',function(){if(!pick)return;
      CAL=CAL.replace(/&month=[^&]*&date=[^&]*/,'')+'&month='+pick.slice(0,7)+'&date='+pick;
      cal.hidden=false;$('dp').classList.add('done');
      if(P.get('nocal')!=='1'){if(window.Calendly&&cal.querySelector('iframe')){cal.innerHTML='';}loadCal();}
      cal.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});});
  })();
  if(req&&'IntersectionObserver' in window){new IntersectionObserver(function(es){root.classList.toggle('req-on',es[0].isIntersecting);},{threshold:.15}).observe(req);}

  /* phone: the sticky contact bar waits until the hero's own buttons scroll away */
  var hero=document.querySelector('.hero2');
  if(hero&&'IntersectionObserver' in window){new IntersectionObserver(function(es){root.classList.toggle('hero-on',es[0].intersectionRatio>=0.35);},{threshold:[0,0.35,0.6]}).observe(hero);}

  /* ---------- first paint: ?season= wins, then a saved/shared config, then today's date ---------- */
  var q=P.get('season');
  function startKey(){if(q&&(S[q]||H[q]||q==='chagim'))return q;if(CFG&&CFG.s!=='auto')return CFG.s;return 'auto';}
  show(startKey());
  requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.add('ready');});});
  /* Book Joe: a chalk-line snap on tap */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('a.btn.amber[href="#request"]');if(!b||reduce)return;
    b.classList.remove('snap');void b.offsetWidth;b.classList.add('snap');setTimeout(function(){b.classList.remove('snap');},500);});

  /* ---------- the meeting panel ---------- */
  var panel,toggle,live;
  function saveCfg(){
    if(!CFG)return;lsSet(CFG);
    try{var u=new URL(location.href);u.searchParams.delete('season');u.searchParams.set('meet','1');u.searchParams.set('cfg',enc(CFG));history.replaceState(null,'',u.toString());}catch(e){}
  }
  function shareUrl(){var u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('cfg',enc(CFG));return u.toString();}
  function opt(name,val,label,checked,extra){return '<label class="cf-opt"><input type="radio" name="'+name+'" value="'+val+'"'+(checked?' checked':'')+'><span>'+label+(extra||'')+'</span></label>';}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function buildPanel(){
    var m=$('cfg-root');if(!m)return;
    var sOpts='<option value="auto">Today (follows the date)</option>'+['winter','spring','summer','autumn'].map(function(k){return '<option value="'+k+'">'+S[k].name+'</option>';}).join('')+
      '<optgroup label="Holidays">'+HK.map(function(k){return '<option value="'+k+'">'+H[k].name+(H[k].img?'':' (season photo)')+'</option>';}).join('')+'</optgroup>';
    m.innerHTML=
      '<button type="button" class="cf-toggle" id="cf-toggle" aria-expanded="false" aria-controls="cf-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="6" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="12" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="18" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Change it live</span></button>'+
      '<section class="cf-panel" id="cf-panel" role="dialog" aria-modal="false" aria-labelledby="cf-title" hidden>'+
        '<div class="cf-head"><h2 id="cf-title" tabindex="-1">Change it live</h2><button type="button" class="cf-x" id="cf-x" aria-label="Close the panel">×</button></div>'+
        '<form class="cf-body" id="cf-form" onsubmit="return false">'+
          '<fieldset><legend>Phone number on the site</legend>'+Object.keys(PHONES).map(function(k){return opt('phone',k,PHONES[k]);}).join('')+'</fieldset>'+
          '<fieldset><legend>Headline</legend>'+opt('h','auto','Follows the season')+Object.keys(HEADS).map(function(k){return opt('h',k,'“'+HEADS[k]+'”');}).join('')+
            opt('h','own','In your own words')+'<input type="text" id="cf-ht" maxlength="90" aria-label="Your own headline" placeholder="Type a headline"></fieldset>'+
          '<fieldset><legend><label for="cf-s">Season or holiday</label></legend><select id="cf-s">'+sOpts+'</select></fieldset>'+
          '<fieldset><legend>Package</legend>'+Object.keys(PKG).map(function(k){return opt('pkg',k,PKG[k].name,false,'<small>'+Object.keys(SECN).filter(function(s){return PKG[k].sec[s];}).map(function(s){return SECN[s];}).join(', ')+'</small>');}).join('')+'</fieldset>'+
          '<fieldset><legend>Sections</legend>'+Object.keys(SECN).map(function(k){return '<label class="cf-opt cf-chk"><input type="checkbox" name="sec" value="'+k+'"><span>'+SECN[k]+'</span></label>';}).join('')+'</fieldset>'+
          '<fieldset><legend>Accent colour</legend><div class="cf-sw">'+Object.keys(ACC).map(function(k){return '<label class="cf-swo" title="'+ACC[k][0]+'"><input type="radio" name="acc" value="'+k+'"><span style="--sw:'+(ACC[k][1]||'conic-gradient(#2F6A92 0 25%,#E0A02E 0 50%,#C1602B 0 75%,#9C6B32 0)')+'"></span><b>'+ACC[k][0]+'</b></label>';}).join('')+'</div></fieldset>'+
        '</form>'+
        '<div class="cf-foot"><button type="button" class="btn amber" id="cf-lock">Lock it in</button><button type="button" class="btn ghost" id="cf-reset">Start over</button></div>'+
        '<div class="cf-sum" id="cf-sum" hidden><h3>The look you picked</h3><dl id="cf-dl"></dl><label for="cf-url">Share link</label><div class="cf-url"><input id="cf-url" type="text" readonly><button type="button" class="btn dark sm" id="cf-copy">Copy link</button></div><p id="cf-live" class="cf-live" aria-live="polite"></p></div>'+
      '</section>';
    panel=$('cf-panel');toggle=$('cf-toggle');live=$('cf-live');
    toggle.addEventListener('click',function(){setOpen(panel.hidden);});
    $('cf-x').addEventListener('click',function(){setOpen(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){setOpen(false);}});
    var f=$('cf-form');
    f.addEventListener('change',function(e){
      var t=e.target;
      if(t.name==='phone')CFG.phone=t.value;
      else if(t.name==='h'){CFG.h=t.value;if(t.value==='own')$('cf-ht').focus();}
      else if(t.id==='cf-s'){CFG.s=t.value;}
      else if(t.name==='pkg'){CFG.pkg=t.value;CFG.sec=clone(PKG[t.value].sec);}
      else if(t.name==='sec'){CFG.sec[t.value]=t.checked?1:0;}
      else if(t.name==='acc'){CFG.acc=t.value;}
      commit(t.id==='cf-s'||t.name==='h');
    });
    $('cf-ht').addEventListener('input',function(e){CFG.ht=e.target.value;CFG.h='own';commit(false,true);});
    $('cf-reset').addEventListener('click',function(){CFG=clone(DEF);commit(true);$('cf-sum').hidden=true;});
    $('cf-lock').addEventListener('click',lockIn);
    $('cf-copy').addEventListener('click',copyUrl);
    syncPanel();
  }
  function commit(reshow,typing){
    saveCfg();
    if(reshow){q=null;swap(CFG.s);}else applyCfg();
    if(!typing)syncPanel();
    if(!$('cf-sum').hidden)fillSum();
  }
  function syncPanel(){
    if(!panel||!CFG)return;
    var f=$('cf-form');
    each('#cf-form input[type=radio]',function(i){i.checked=(i.name==='phone'&&i.value===CFG.phone)||(i.name==='h'&&i.value===CFG.h)||(i.name==='pkg'&&i.value===CFG.pkg)||(i.name==='acc'&&i.value===CFG.acc);});
    each('#cf-form input[name=sec]',function(i){i.checked=!!CFG.sec[i.value];});
    $('cf-ht').value=CFG.ht;
    $('cf-s').value=(q&&(S[q]||H[q]))?q:(CFG.s==='chagim'?(cur.holiday||'auto'):CFG.s);
  }
  function setOpen(o){
    panel.hidden=!o;toggle.setAttribute('aria-expanded',o?'true':'false');root.classList.toggle('cf-open',o);
    if(o){syncPanel();$('cf-title').focus();}else toggle.focus();
  }
  function fillSum(){
    var c=CFG,h1=$('h1').textContent,look=cur.holiday?H[cur.holiday].name:S[cur.season].name;
    var rows=[['Phone',PHONES[c.phone]],['Headline',h1],['Season or holiday',c.s==='auto'?'Follows the date (now: '+look+')':look],['Package',PKG[c.pkg].name],
      ['Sections on',Object.keys(SECN).filter(function(k){return c.sec[k];}).map(function(k){return SECN[k];}).join(', ')||'None'],['Accent',ACC[c.acc][0]]];
    $('cf-dl').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>';}).join('');
    $('cf-url').value=shareUrl();
  }
  function lockIn(){fillSum();$('cf-sum').hidden=false;live.textContent='';copyUrl();$('cf-sum').scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});}
  function copyUrl(){
    var u=$('cf-url').value||shareUrl(),done=function(){live.textContent='Link copied. Paste it anywhere to reopen this exact look.';},fail=function(){var i=$('cf-url');i.focus();i.select();live.textContent='Link selected. Press Ctrl+C (or Cmd+C) to copy it.';};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,fail);else fail();
  }
  if(MEET)buildPanel();

  /* signature motion family "measured and marked": tool-drawn moments run once, when they come into view */
  (function(){var els=document.querySelectorAll('[data-in]');if(!els.length)return;
    if(!('IntersectionObserver' in window)||reduce){[].forEach.call(els,function(e){e.classList.add('in');});return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.35});
    [].forEach.call(els,function(e){io.observe(e);});})();

  /* test hook for QA (read-only) */
  window.__joe={fx:FX.state,look:function(){return {season:cur.season,holiday:cur.holiday,today:T};},holidayAt:holidayAt,cfg:function(){return CFG&&clone(CFG);}};
})();
