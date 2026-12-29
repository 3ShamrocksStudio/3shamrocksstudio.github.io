/* Milo: page shell (canvas size, keys, touch, sound buttons). © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. */
(function(){'use strict';
const V='1';
const img=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s;});
/* a recorded run, played back through the real engine */
let shared=null;const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function load(base,ext,q,tick){if(shared)return shared;const t=tick||(x=>x);return shared=Promise.all([t(img(base+'assets/atlas.'+ext+q)),t(img(base+'assets/far.'+ext+q)),t(img(base+'assets/mid.'+ext+q)),t(img(base+'assets/terr0.'+ext+q)),t(img(base+'assets/terr1.'+ext+q)),t(img(base+'assets/font_s.png'+q)),t(img(base+'assets/font_m.png'+q)),t(img(base+'assets/font_l.png'+q))]).then(([ai,far,mid,t0,t1,s,m,l])=>({atlas:MILO_DATA.atlas,atlasImg:ai,far,mid,terr:[t0,t1],fonts:{s,m,l}}));}
function replay(A,mode,from,to,W,H){const g=MiloGame.create({assets:A,level:MILO_DATA.level,makeCanvas:mkc}),G=g.G,seq=[];for(const[a,n]of MILO_ROUTES[mode])for(let i=0;i<n;i++)seq.push(a);g.resize(W,H);g.start(mode);let i=0;const one=()=>{const a=seq[i++]||[0,0];g.raw(1/120,{left:a[0]<0,right:a[0]>0,jump:a[1]===1,down:a[1]===2});};const end=Math.min(to*120,seq.length+240);while(i<from*120)one();const s0=g.snap(),i0=i;let acc=0;return{g,step(dt){acc+=dt;while(acc>1/120){one();acc-=1/120;if(i>=end){g.restore(s0);g.resize(W,H);i=i0;}}},size(w,h){W=w;H=h;g.resize(w,h);}};}
window.MiloReplay={load,replay};
window.MiloMount=async function(host,base){
 base=base||'';const ext=host.dataset.ext||'png';
 host.innerHTML='<canvas class="mg-c" tabindex="0" role="application" aria-label="Milo, a Hebrew platform game. Arrow keys move, Space jumps, Down smashes ice, P pauses, M mutes."></canvas><div class="mg-load"><i></i></div><p class="mg-sr" aria-live="polite"></p>'+
 '<div class="mg-top"><button type="button" class="mg-b" data-a="mute" aria-label="Sound on or off"></button><button type="button" class="mg-b" data-a="pause" aria-label="Pause"></button><button type="button" class="mg-b" data-a="full" aria-label="Full screen"></button></div>'+
 '<div class="mg-pad" aria-hidden="true"><div class="mg-lr"><b data-k="left"></b><b data-k="right"></b></div><div class="mg-ab"><b data-k="down"></b><b data-k="jump"></b></div></div>';
 const cv=host.querySelector('.mg-c'),live=host.querySelector('.mg-sr'),ctx=cv.getContext('2d',{alpha:false}),bar=host.querySelector('.mg-load i');let n=0;const ld=async p=>{const r=await p;bar.style.width=(++n/8*100)+'%';return r;};
 const q='?v='+(host.dataset.v||V);
 const A=await load(base,ext,q,ld),g=MiloGame.create({assets:A,level:MILO_DATA.level,makeCanvas:mkc,audio:window.MiloAudio,announce:t=>{live.textContent=t;}}),G=g.G;let demo=null;
 host.game=g;host.classList.add('mg-ready');
 const inp={left:false,right:false,jump:false,down:false,up:false};let scale=1,dpr=1;
 function size(){const r=cv.getBoundingClientRect();dpr=window.devicePixelRatio||1;const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w||!h)return;scale=Math.max(1,w>h*1.1?Math.round(h/272):Math.round(w/272));if(h/scale>410)scale=Math.ceil(h/410);const W=Math.ceil(w/scale),H=Math.ceil(h/scale);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;g.resize(W,H);}}
 size();new ResizeObserver(size).observe(cv);
 const ids=['new','some','fluent'];
 function go(id){MiloAudio.init();if(id==='again'){g.title();ui();return;}g.start(id);ui();cv.focus({preventScroll:true});}
 function ui(){host.dataset.state=G.state;host.querySelector('[data-a=pause]').classList.toggle('on',G.state==='pause');host.querySelector('[data-a=mute]').classList.toggle('on',!MiloAudio.on);}
 const K={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyZ:'jump',ArrowDown:'down',KeyS:'down',KeyE:'up',ShiftLeft:'up'};
 cv.addEventListener('keydown',e=>{MiloAudio.init();const k=K[e.code];if(G.state==='title'){if(e.code==='ArrowDown'||e.code==='ArrowUp'){G.sel=(G.sel+(e.code==='ArrowDown'?1:2))%3;MiloAudio.sfx('soft');e.preventDefault();return;}if(e.code==='Enter'||e.code==='Space'){go(ids[G.sel]);inp.jump=false;e.preventDefault();return;}if(/^Digit[123]$/.test(e.code)){go(ids[+e.code[5]-1]);return;}}
  if(G.state==='pause'&&e.code!=='KeyM'&&e.code!=='Tab'){toggle();e.preventDefault();return;}if(G.state==='win'&&G.winT>1.6&&(e.code==='Enter'||e.code==='Space')){go('again');e.preventDefault();return;}
  if(e.code==='KeyP'||e.code==='Escape'){toggle();e.preventDefault();return;}if(e.code==='KeyM'){mute();return;}if(k){inp[k]=true;e.preventDefault();}});
 window.addEventListener('keyup',e=>{const k=K[e.code];if(k)inp[k]=false;});
 cv.addEventListener('blur',()=>{for(const k in inp)inp[k]=false;});
 cv.addEventListener('pointerdown',e=>{MiloAudio.init();cv.focus({preventScroll:true});if(e.pointerType==='touch'){G.touch=true;host.classList.add('mg-touch');}const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*dpr/scale,y=(e.clientY-r.top)*dpr/scale,h=g.hit(x,y);if(G.state==='pause'){toggle();return;}if((G.state==='title'||G.state==='win')&&h&&(h!=='again'||G.winT>1.2)){go(h);}});
 cv.addEventListener('pointermove',e=>{if(G.state!=='title')return;const r=cv.getBoundingClientRect(),h=g.hit((e.clientX-r.left)*dpr/scale,(e.clientY-r.top)*dpr/scale),i=ids.indexOf(h);cv.style.cursor=i>=0?'pointer':'default';if(i>=0)G.sel=i;});
 function toggle(){g.pause(G.state==='play');ui();}function mute(){MiloAudio.set(!MiloAudio.on);ui();}
 host.querySelector('.mg-top').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;MiloAudio.init();const a=b.dataset.a;if(a==='mute')mute();if(a==='pause'){toggle();cv.focus({preventScroll:true});}if(a==='full'){const d=document;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const f=host.requestFullscreen||host.webkitRequestFullscreen;if(f)Promise.resolve(f.call(host)).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(_){}}).catch(()=>{});else host.classList.toggle('mg-fill');}setTimeout(size,80);cv.focus({preventScroll:true});}});
 /* touch: each finger owns a zone, so a thumb can slide from left to right without lifting */
 const pad=host.querySelector('.mg-pad'),fing=new Map();if(matchMedia('(pointer:coarse)').matches){host.classList.add('mg-touch');G.touch=true;}
 const read=()=>{const s=new Set(fing.values());for(const k of['left','right','jump','down'])inp[k]=s.has(k);pad.querySelectorAll('b').forEach(b=>b.classList.toggle('on',s.has(b.dataset.k)));};
 const zone=(x,y,side)=>{let best=null,bd=1e9;pad.querySelectorAll(side==='l'?'.mg-lr b':'.mg-ab b').forEach(b=>{const r=b.getBoundingClientRect(),d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);if(d<bd){bd=d;best=b.dataset.k;}});return best;};
 for(const[sel,side]of[['.mg-lr','l'],['.mg-ab','r']]){const el=pad.querySelector(sel);el.addEventListener('pointerdown',e=>{MiloAudio.init();el.setPointerCapture(e.pointerId);fing.set(e.pointerId,zone(e.clientX,e.clientY,side));read();if(G.state==='title')go(ids[G.sel]);else if(G.state==='pause')toggle();else if(G.state==='win'&&G.winT>1.6)go('again');e.preventDefault();});el.addEventListener('pointermove',e=>{if(fing.has(e.pointerId)){fing.set(e.pointerId,zone(e.clientX,e.clientY,side));read();}});for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,e=>{fing.delete(e.pointerId);read();});}
 host.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){g.pause(true);MiloAudio.hush(true);ui();}else MiloAudio.hush(false);});
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let seen=true;if(window.IntersectionObserver)new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(!seen&&G.state==='play'){g.pause(true);ui();}},{threshold:.15}).observe(host);
 let last=performance.now(),st=G.state;(function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(seen){const gp=navigator.getGamepads&&navigator.getGamepads()[0];let I=inp;if(gp&&gp.connected){const ax=gp.axes[0]||0,b=i=>gp.buttons[i]&&gp.buttons[i].pressed;I={left:inp.left||ax<-.35||b(14),right:inp.right||ax>.35||b(15),jump:inp.jump||b(0),down:inp.down||b(13)||b(2),up:inp.up};}g.step(dt,I);if(G.state==='title'&&window.MILO_ROUTES&&!calm){if(!demo||demo.W!==G.W||demo.H!==G.H){demo=replay(A,'some',2.2,41,G.W,G.H);demo.W=G.W;demo.H=G.H;}demo.g.G.at=G.W<400?.5:.72;demo.g.G.aty=G.W<400?.86:.66;demo.step(dt);demo.g.draw(ctx,{bare:true});g.draw(ctx,{over:true});}else{demo=null;g.draw(ctx);}if(st!==G.state){st=G.state;ui();}}requestAnimationFrame(loop);})(last);ui();return g;};
})();
