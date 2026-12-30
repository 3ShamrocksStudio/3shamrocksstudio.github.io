/* © 2026 3Shamrocks Studio (Dave Markovich).
Page sets window.K3={who:"שם העסק", note:"", tour:[{sel:"#id",h:"כותרת",p:"הסבר", before:fn?}]}
Any element with data-off (or any form / tel: / mailto: / wa.me link) shows the "switched off" note instead of acting. */
(function(){
var K=window.K3||{tour:[]},d=document,b=d.body,$=function(t,c,h){var e=d.createElement(t);e.className=c||"";if(h!=null)e.innerHTML=h;return e};
var r=$("div","k3-ribbon","<span><b>הצעת עיצוב של 3Shamrocks Studio.</b> זו הדמיה, לא האתר של "+K.who+".</span>");r.setAttribute("role","note");
var go=$("button","","סיור קצר");go.type="button";r.appendChild(go);b.insertBefore(r,b.firstChild);
var f=$("footer","k3-foot",'<img src="'+(K.logo||"kit/studio.png")+'" alt="3Shamrocks Studio"><p>הצעת עיצוב שהכין דייב מרקוביץ׳, 3Shamrocks Studio. הטפסים, התשלומים וההזמנות בהדמיה הזו כבויים.</p><p>'+(K.note||("הלוגו, התמונות והטקסטים של "+K.who+" שייכים לבעליהם ומוצגים כאן רק לצורך ההצעה."))+'</p><p>© 2026 3Shamrocks Studio (Dave Markovich). כל הזכויות שמורות.</p>');b.appendChild(f);
var t=$("div","k3-toast");t.setAttribute("role","status");b.appendChild(t);var tm;
window.k3toast=function(m){t.textContent=m;t.classList.add("on");clearTimeout(tm);tm=setTimeout(function(){t.classList.remove("on")},2600)};
d.addEventListener("click",function(e){var a=e.target.closest("[data-off],a[href^='tel:'],a[href^='mailto:'],a[href*='wa.me']");if(a){e.preventDefault();k3toast(a.getAttribute("data-off")||"זו הדמיה, אז הכפתור הזה כבוי. באתר האמיתי הוא יעבוד.")}});
d.addEventListener("submit",function(e){e.preventDefault();k3toast("זו הדמיה, אז שום פרט לא נשלח.")});
var i=-1,s,tip;
function end(){i=-1;if(s)s.remove();if(tip)tip.remove();s=tip=null;go.focus({preventScroll:true})}
function show(n){var st=K.tour[n];if(!st)return end();i=n;if(st.before)st.before();var el=d.querySelector(st.sel);if(!el)return show(n+1);
 if(!s){s=$("div","k3-spot");b.appendChild(s);tip=$("div","k3-tip");tip.setAttribute("role","dialog");tip.setAttribute("aria-live","polite");b.appendChild(tip)}
 var last=n===K.tour.length-1;tip.innerHTML="<h3>"+st.h+"</h3><p>"+st.p+"</p><div class='k3-row'><button type='button' class='k3-nx'>"+(last?"סיימתי":"הבא")+"</button>"+(last?"":"<button type='button' class='k3-x'>סגירה</button>")+"<span class='k3-n'>"+(n+1)+" מתוך "+K.tour.length+"</span></div>";
 tip.querySelector(".k3-nx").onclick=function(){last?end():show(n+1)};var x=tip.querySelector(".k3-x");if(x)x.onclick=end;
 setTimeout(function(){if(!s)return;var q=el.getBoundingClientRect(),H=innerHeight,hd=d.querySelector(".top"),hs=hd&&getComputedStyle(hd).position==="sticky"&&!hd.contains(el)?hd.offsetHeight:0,y=q.top+scrollY-(q.height>H*.55-hs?hs+16:Math.max(60,(H*.62-q.height)/2));scrollTo({top:Math.max(0,y),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
  q=el.getBoundingClientRect();var W=d.documentElement.clientWidth,l=Math.max(3,q.left-6),w=Math.min(W-3,q.right+6)-l;s.style.cssText="top:"+(q.top+scrollY-6)+"px;left:"+(l+scrollX)+"px;width:"+w+"px;height:"+(q.height+12)+"px";
  var nx=tip&&tip.querySelector(".k3-nx");if(nx)nx.focus({preventScroll:true})},60)}
go.onclick=function(){show(0)};d.addEventListener("keydown",function(e){if(e.key==="Escape"&&i>=0)end()});
addEventListener("resize",function(){if(i>=0)show(i)});
window.k3tour=show;if(/[#&?]tour/.test(location.href))setTimeout(function(){show(0)},400);
})();
