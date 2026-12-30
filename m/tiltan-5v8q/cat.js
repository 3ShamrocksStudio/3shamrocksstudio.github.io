(function(){var d=document,$=function(i){return d.getElementById(i)},B=d.body,T=B.dataset.t,S={day:null,month:null,ppl:"",it:[],who:""};
var M=["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"],now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),cur=new Date(now.getFullYear(),now.getMonth()+(now.getDate()>20?1:0),1);
function he(s){return /^[A-Za-z]/.test(s)?"-"+s:s}
function txt(){var a="היי תילתן, ראינו את הקטלוג שלכם. מתעניינים ב"+he(T);
 if(S.day)a+=" ב-"+S.day.getDate()+" ב"+M[S.day.getMonth()]+" "+S.day.getFullYear();else if(S.month)a+=", בחודש "+M[S.month.getMonth()]+" "+S.month.getFullYear();
 if(S.ppl)a+=", "+(/^עד|^יותר/.test(S.ppl)?S.ppl:"בין "+S.ppl.replace(" עד "," ל-"))+" אנשים";a+=".";
 if(S.it.length)a+=" אהבנו: "+S.it.join(", ")+".";
 a+=S.day?" התאריך פנוי?":S.month?" אילו תאריכים פנויים?":" נשמח לשמוע פרטים.";if(S.who)a+=" תודה, "+S.who;return a}
function up(){$("bub").textContent=txt();var n=S.it.length;$("cnt").textContent=n?(n===1?"בחרתם דבר אחד":"בחרתם "+n+" דברים"):"";$("bar").classList.toggle("has",n>0)}
function draw(){var y=cur.getFullYear(),m=cur.getMonth(),f=new Date(y,m,1).getDay(),L=new Date(y,m+1,0).getDate(),h="";$("mn").textContent=M[m]+" "+y;
 for(var i=0;i<f;i++)h+="<span></span>";for(i=1;i<=L;i++){var D=new Date(y,m,i),on=S.day&&+S.day===+D;h+='<button type="button" data-d="'+i+'"'+(D<t0?" disabled":"")+' aria-pressed="'+!!on+'" aria-label="'+i+" ב"+M[m]+'">'+i+"</button>"}
 $("dg").innerHTML=h;$("pv").disabled=y===now.getFullYear()&&m===now.getMonth();var a=S.month&&+S.month===+cur;$("any").setAttribute("aria-pressed",!!a);$("any").textContent="כל יום ב"+M[m]+" מתאים";$("cal").classList.toggle("all",!!a)}
$("pv").onclick=function(){cur.setMonth(cur.getMonth()-1);draw()};$("nxm").onclick=function(){cur.setMonth(cur.getMonth()+1);draw()};
$("dg").onclick=function(e){var b=e.target.closest("button");if(!b)return;var D=new Date(cur.getFullYear(),cur.getMonth(),+b.dataset.d);S.day=S.day&&+S.day===+D?null:D;S.month=null;draw();up();var q=$("dg").querySelector('[data-d="'+b.dataset.d+'"]');q&&q.focus({preventScroll:true})};
$("any").onclick=function(){S.month=S.month&&+S.month===+cur?null:new Date(cur);S.day=null;draw();up()};
$("ppl").onclick=function(e){var b=e.target.closest("button");if(!b)return;[].forEach.call(this.children,function(x){x.setAttribute("aria-checked",x===b)});S.ppl=b.textContent;up()};
$("ppl").onkeydown=function(e){var k={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();var c=[].slice.call(this.children),n=c[(c.indexOf(d.activeElement)+k+c.length)%c.length];n.focus();n.click()};
[].forEach.call(d.querySelectorAll(".its button"),function(b){b.onclick=function(){var i=S.it.indexOf(b.dataset.i);i<0?S.it.push(b.dataset.i):S.it.splice(i,1);b.setAttribute("aria-pressed",i<0);up()}});
$("who").oninput=function(){S.who=this.value.trim();up()};$("wa").onclick=function(){this.textContent="בהדמיה השליחה כבויה"};
draw();up();
var D=$("dlg");$("share").onclick=function(){$("wa").textContent="לשלוח בוואטסאפ";D.showModal()};$("cl").onclick=function(){D.close()};D.onclick=function(e){if(e.target===D)D.close()};
$("cp").onclick=function(){var u=location.href.split("#")[0],ok=function(){$("cp").textContent="הקישור הועתק"},old=function(){var t=d.createElement("textarea");t.value=u;D.appendChild(t);t.select();try{d.execCommand("copy");ok()}catch(e){}t.remove()};navigator.clipboard?navigator.clipboard.writeText(u).then(ok,old):old()};
var bar=$("bar"),da=$("date");if("IntersectionObserver" in window){var hs=0,ds=0,f=function(){bar.classList.toggle("on",!hs&&!ds)};new IntersectionObserver(function(e){hs=e[0].isIntersecting;f()}).observe(d.querySelector(".hero .act"));new IntersectionObserver(function(e){ds=e[0].isIntersecting||e[0].boundingClientRect.top<0;f()}).observe(da);
 var rm=matchMedia("(prefers-reduced-motion:reduce)").matches;[].forEach.call(d.querySelectorAll(".vf"),function(v){var x=v.firstElementChild,b=v.lastElementChild,held=rm;x.onplay=x.onpause=function(){v.classList.toggle("on",!x.paused)};b.onclick=function(){held=!x.paused;x.paused?x.play():x.pause()};new IntersectionObserver(function(e){if(e[0].isIntersecting){held||x.play().catch(function(){})}else x.pause()},{threshold:.5}).observe(v)})}
var c=d.querySelector(".tabs [aria-current]"),tb=$("tabs");if(c&&tb.scrollWidth>tb.clientWidth)tb.scrollLeft+=c.getBoundingClientRect().left+c.offsetWidth/2-tb.getBoundingClientRect().left-tb.clientWidth/2})();
