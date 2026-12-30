/* 3S season layer (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.  holiday-check: ok
   One dated band per brand, built from that brand's own material. It never edits the page's layout.
   HOW TO SWITCH OFF: set ON to false (every site), or delete a brand's line in a season (one site).
   Dates are Israel calendar days, inclusive. After the last day nothing is drawn.
   PREVIEW: add ?season=2027-01-02 to any page that loads this file. ?season=off hides it.
   Load it as: <script src="/season/season.js?v=1" data-brand="curb"></script> where the band should sit. */
(function(){
'use strict';
var ON=true;
var S=document.currentScript,BRAND=S&&S.getAttribute('data-brand');if(!ON||!BRAND)return;
var q=(location.search.match(/[?&]season=([\w-]+)/)||[])[1];if(q==='off')return;
var DAY=/^\d{4}-\d\d-\d\d$/.test(q||'')?q:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date());

/* ---------- the calendar: season > brand > copy by language; the last entry whose "from" has come wins ---------- */
var SEASONS=[
{id:'ny27',from:'2026-12-24',until:'2027-01-04',sign:['2026','2027'],copy:{
  studio:{en:[
    ['2026-12-24','My studio turns 20 in 2027','I have been building brands and products since 2007. What are you launching next year?','Start a project'],
    ['2027-01-01','My studio turns 20 this year','I have been building brands and products since 2007. What are you launching in 2027?','Start a project']]},
  credits:{he:[
    ['2026-12-24','נכנסים ל-2027 עם אתר שעובד כמו שצריך','30 קרדיטים מתנה. כותבים את כתובת האתר ומתחילים.','לבדוק את האתר','מתקנים את האתר ל-2027'],
    ['2027-01-01','פותחים את 2027 עם אתר שעובד כמו שצריך','30 קרדיטים מתנה. כותבים את כתובת האתר ומתחילים.','לבדוק את האתר','מתקנים את האתר ל-2027']],
    en:[['','Start 2027 with a website that works','30 free credits. Type your website address to begin.','Check my site','Fix your site for 2027']]},
  a11y:{he:[
    ['2026-12-24','ככה קוראים 2027 באצבעות','בדקו מה באתר שלכם עוצר את מי שלא רואה אותו. חינם.','לבדוק את האתר','ככה קוראים 2027 בברייל'],
    ['2027-01-04','4 בינואר, יום הברייל הבינלאומי','ככה קוראים 2027 באצבעות. ומה עוצר גולש עיוור באתר שלכם?','לבדוק את האתר','יום הברייל. גולש עיוור יסתדר באתר שלכם?']],
    en:[
    ['2026-12-24','This is 2027 in braille','See what stops a blind visitor on your site. Free.','Check my site'],
    ['2027-01-04','4 January is World Braille Day','This is 2027 in braille. What stops a blind visitor on your site?','Check my site','Braille Day. Can a blind visitor use your site?']]},
  listd:{he:[
    ['2026-12-24','מי ברשימה של ה-AI לשנה הבאה?','אני שואל את Gemini מי מומלץ בתחום ובעיר שלכם, ומראה לכם אם אתם ביניהם.','לבדוק אם אני ברשימה'],
    ['2027-01-01','מי ברשימה של ה-AI השנה?','אני שואל את Gemini מי מומלץ בתחום ובעיר שלכם, ומראה לכם אם אתם ביניהם.','לבדוק אם אני ברשימה']]},
  curb:{en:[
    ['2026-12-24','Start 2027 with a way in for everyone','Scan your home page and see what blocks people first.','Scan my site','Start 2027 open to everyone'],
    ['2027-01-04','4 January is World Braille Day','Blind visitors read your site by ear or by fingertip. See what stops them.','Scan my site','Braille Day. Can a blind visitor use your site?']]},
  check:{he:[
    ['2026-12-24','בודקים את העסק לפני 2027','שתי בדיקות בדף אחד: האם ה-AI ממליץ עליכם, והאם האתר נגיש.','לבדוק את העסק'],
    ['2027-01-01','הבדיקה הראשונה של העסק ב-2027','שתי בדיקות בדף אחד: האם ה-AI ממליץ עליכם, והאם האתר נגיש.','לבדוק את העסק']],
    en:[
    ['2026-12-24','Check your business before 2027','Two checks on one page: whether AI recommends you, and whether your site is accessible.','Check my business'],
    ['2027-01-01','Your first business check of 2027','Two checks on one page: whether AI recommends you, and whether your site is accessible.','Check my business']]}
}},
/* DRAFTS: draft:true shows only with ?season=<date>. Remove draft:true after Dave has seen the picture. */
{id:'purim27',draft:true,from:'2027-03-14',until:'2027-03-24',sign:['eyes','mask'],he:['mask','פורים'],copy:{ /* holiday-check: ok */
  studio:{en:[['','Is your brand wearing someone else’s costume?','I have spent 20 years giving brands their own face. Happy Purim.','Start a project']]}, /* holiday-check: ok */
  credits:{he:[['','מורידים לאתר את המסכה','רואים מה מסתתר מאחורי דף הבית, ומתקנים עם 30 קרדיטים מתנה.','לבדוק את האתר']]},
  a11y:{he:[['','האתר שלכם מחופש לנגיש?','בדיקה אחת בחינם מראה מה יש מתחת למסכה.','לבדוק את האתר']]},
  listd:{he:[['','ה-AI מזהה אתכם בלי תחפושת?','אני שואל את Gemini מי מומלץ בתחום ובעיר שלכם, ומראה לכם אם אתם ביניהם.','לבדוק אם אני ברשימה']]},
  check:{he:[['','העסק שלכם ברשת, בלי מסכה','שתי בדיקות בדף אחד: האם ה-AI ממליץ עליכם, והאם האתר נגיש.','לבדוק את העסק']]}
}},
{id:'pesach27',draft:true,from:'2027-04-11',until:'2027-04-21',sign:['broken','matza'],he:['matza','פסח'],copy:{ /* cleaning ends before the seder, evening of 21 April. holiday-check: ok */
  studio:{en:[['','Passover cleaning, for your brand too','Start with the old logo that is still on your invoices. Happy Passover.','Start a project','Passover cleaning for brands']]}, /* holiday-check: ok */
  credits:{he:[['','ניקיון פסח לאתר','30 קרדיטים מתנה, כדי לתקן את מה שנשאר באתר מהשנה שעברה.','לבדוק את האתר']]},
  a11y:{he:[['','לפני הסדר, עושים סדר באתר','בדיקה אחת בחינם מראה מה לתקן קודם.','לבדוק את האתר']]},
  listd:{he:[['','לפני פסח, בודקים מה ה-AI  יודע עליכם','אני שואל את Gemini מי מומלץ בתחום ובעיר שלכם, ומראה לכם אם אתם ביניהם.','לבדוק אם אני ברשימה']]},
  check:{he:[['','בדיקת חמץ לעסק שלכם ברשת','שתי בדיקות בדף אחד: האם ה-AI ממליץ עליכם, והאם האתר נגיש.','לבדוק את העסק']]}
}}
];
/* ---------- materials: bg = band, ink = text, btn = action; dot(c,x,y,p,k,i,t) draws one point, k 0..1 = off..on ---------- */
var TAU=Math.PI*2;
function disc(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()}
function heart(c,x,y,r){c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.7,y-r*.15,x-r*.95,y-r*1.25,x,y-r*.42);c.bezierCurveTo(x+r*.95,y-r*1.25,x+r*1.7,y-r*.15,x,y+r);c.fill()}
var HUE=['#F5C84B','#6FE3F0','#CDB2FF','#BDF5CF'];
var M={
 studio:{bg:'#2E2373',ink:'#F6F4FF',sub:'#D9D3FF',btn:'#8BE36A',on:'#0E1328',go:'/#talk',top:'fixed',
  loose:1,river:1,
  dot:function(c,x,y,p,k,i,t,h){if(k<=0)return;var f=HUE[Math.min(3,Math.floor(h*4))],w=.86+.14*Math.sin(t/420+i*1.7);c.fillStyle=f;c.globalAlpha=.2*k;disc(c,x,y,p*.8*w);c.globalAlpha=1;disc(c,x,y,p*.51*k*w);c.fillStyle='#fff';c.globalAlpha=.85*k;disc(c,x-p*.09,y-p*.1,p*.1*k);c.globalAlpha=1}},
 credits:{bg:'#F5C84B',ink:'#2E2373',sub:'#2E2373',btn:'#2E2373',on:'#FFFFFF',edge:'ticket',under:'#2E2373',cards:1,w:1144,skip:'#main',
  dot:function(c,x,y,p,k){c.strokeStyle=phone?'#EFDFB4':'#D9A92A';c.lineWidth=Math.max(1,p*.07);c.beginPath();c.arc(x,y,p*.33,0,TAU);c.stroke();if(k>0){c.fillStyle='#2E2373';disc(c,x,y,p*.42*k);c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(x,y+p*.05,p*.42*k,.2*Math.PI,.8*Math.PI);c.fill()}}},
 a11y:{bg:'#F4F2FF',ink:'#14121C',sub:'#3D3753',btn:'#6A22CC',on:'#FFFFFF',braille:1,w:1000,
  dot:function(c,x,y,p,k){c.fillStyle='#DCD7F0';disc(c,x,y,p*.13);if(k<=0)return;var r=p*.33*k;c.fillStyle='rgba(40,24,90,.30)';disc(c,x+r*.22,y+r*.34,r*1.02);var g=c.createRadialGradient(x-r*.4,y-r*.5,r*.1,x,y,r);g.addColorStop(0,'#F3EAFF');g.addColorStop(.4,'#A768F5');g.addColorStop(1,'#5B19B8');c.fillStyle=g;disc(c,x,y,r)}},
 listd:{bg:'#FFFFFF',ink:'#121110',sub:'#3A3935',btn:'#121110',on:'#FFE500',edge:'fanfold',swipe:'#FFE500',big:1,w:1128,
  dot:function(c,x,y,p,k){if(k<=0){return}var s=p*.84*k;c.fillStyle='#121110';c.fillRect(x-s/2,y-s/2,s,s)}},
 curb:{bg:'#FFD60A',ink:'#1B2124',sub:'#1B2124',btn:'#1B2124',on:'#FFD60A',edge:'kerb',w:1148,skip:'#top',
  dot:function(c,x,y,p,k){var r=p*.3;c.fillStyle='rgba(120,88,0,.38)';disc(c,x+r*.2,y+r*.32,r*1.04);c.fillStyle='#F2C500';disc(c,x,y,r);c.fillStyle='#FFE76A';disc(c,x-r*.18,y-r*.2,r*.6);if(k>0){c.fillStyle='rgba(27,33,36,.35)';disc(c,x+r*.25,y+r*.4,p*.43*k);c.fillStyle='#1B2124';disc(c,x,y,p*.43*k);c.fillStyle='#4A5A60';disc(c,x-r*.35,y-r*.4,p*.13*k)}}},
 check:{bg:'#D5ECE9',plate:1,w:1088,ink:'#16191B',sub:'#2C3336',btn:'#16191B',on:'#FFFFFF',
  dot:function(c,x,y,p,k,i,t,h){c.fillStyle='#C3DEDB';disc(c,x,y+p*.04,p*.42);c.fillStyle='#EEF7F6';disc(c,x,y,p*.38);if(k>0){c.fillStyle=h>1?'#FFE500':'#007A82';disc(c,x,y+p*.38*(1-Math.min(1,k)),p*.39*Math.min(1,k));c.fillStyle='rgba(255,255,255,.5)';disc(c,x-p*.12,y-p*.13,p*.08)}}}
};
M.shop={};for(var mk in M.studio)M.shop[mk]=M.studio[mk];M.shop.top=0;

/* ---------- signs: heavy digits for wide screens, light digits for phones, braille cells for the accessibility check ---------- */
var BIG={'2':'111111 111111 000011 000011 111111 111111 110000 110000 111111 111111','0':'111111 111111 110011 110011 110011 110011 110011 110011 111111 111111','6':'111111 111111 110000 110000 111111 111111 110011 110011 111111 111111','7':'111111 111111 000011 000011 000111 001110 001100 001100 001100 001100'};
var SML={'2':'11111 00001 00001 11111 10000 10000 11111','0':'11111 10001 10001 10001 10001 10001 11111','6':'11111 10000 10000 11111 10001 10001 11111','7':'11111 00001 00001 00010 00100 00100 00100'};
var BR={'#':'01 01 11','2':'10 10 00','0':'01 11 00','6':'11 10 00','7':'11 11 00'};
function sign(txt,set,gap){var out=[],x=0,h=0;txt.split('').forEach(function(ch){var r=set[ch].split(' ');h=r.length;r.forEach(function(l,y){l.split('').forEach(function(v,cx){if(v==='1')out[(x+cx)+','+y]=1})});x+=r[0].length+gap});return{w:x-gap,h:h,on:out}}

/* pictures on the same grid, 30 wide by 10 high (16 by 7 on phones: every picture has both sizes) */
var PIC={
 eyes:[['..............................','..............................','.......####........####.......','......######......######......','......######......######......','......######......######......','.......####........####.......','..............................','..............................','..............................'],['.......................','.......................','......###.....###......','......###.....###......','.......................','.......................','.......................']],
 mask:[['###........................###','######...############...######','##############################','.####.....##########.....####.','.###.......########.......###.','.####.....##########.....####.','..##########################..','...###########..###########...','....########......########....','......####..........####......'],['##..................##','####...########...####','######################','.##....########....##.','.##....########....##.','.####################.','..#######....#######..','....###........###....']],
 matza:[['#################.......','#################.......','##.##.##.##.##.##.......','#################.......','##.##.##.##.##.##.......','#################.......','##.##.##.##.##.##.......','###############....#....','#############....#......','############....#....#..'],['#################','#################','##.##.##.##.##.##','#################','##.##.##.##.##.##','#################','##.##.##.##.##.##','###############..','#############....','############....#']],
 broken:[['..##########......##########..','.############.....###########.','.##.##.##.###....##.##.##.##..','.############.....###########.','.#.##.##.##.##...##.##.##.##..','.###########......###########.','.##.##.##.##.....##.##.##.##..','.############......##########.','.###########...#..###########.','..##########.#...###########..'],['..#######.....#######..','.########....########..','.##.##.##.....##.##.#..','.#########...########..','.#.##.##.....##.##.##..','.########....########..','..#######..#..#######..']]};
var SOLID=function(a,n){for(var o=[];n--;)o.push(a);return o};
var HB={'פ':['111111 111111 110011 110011 111011 111011 000011 000011 111111 111111','11111 10001 10001 11001 00001 00001 11111'],'ו':[SOLID('11',10).join(' '),SOLID('1',7).join(' ')],'ר':['111111 111111 '+SOLID('000011',8).join(' '),'11111 '+SOLID('00001',6).join(' ')],'י':['11 11 11 11 11 00 00 00 00 00','1 1 1 0 0 0 0'],'ם':['111111 111111 '+SOLID('110011',6).join(' ')+' 111111 111111','11111 '+SOLID('10001',5).join(' ')+' 11111'],'ס':['111111 111111 '+SOLID('110011',6).join(' ')+' 111111 011110','11111 '+SOLID('10001',5).join(' ')+' 01110'],'ח':['111111 111111 '+SOLID('110011',8).join(' '),'11111 '+SOLID('10001',6).join(' ')]};
function word(w){var set={},z=phone||m.cards||m.plate?1:0;w.split('').forEach(function(ch){set[ch]=HB[ch][z]});return sign(w.split('').reverse().join(''),set,z?1:2)}
function draws(n){return PIC[n]?pic(n):HB[n.charAt(0)]?word(n):null}
function sig(){return act.he&&box.dir==='rtl'?act.he:act.sign}
function pic(n){var a=PIC[n][phone||m.cards||m.plate?1:0],o=[],w=0;a.forEach(function(l,y){w=Math.max(w,l.length);l.split('').forEach(function(v,x){if(v==='#')o[x+','+y]=1})});return{w:w,h:a.length,on:o}}

var act=null;SEASONS.forEach(function(s){if((!s.draft||q)&&DAY>=s.from&&DAY<=s.until&&s.copy[BRAND==='shop'?'studio':BRAND])act=s});if(!act)return;
var KEY='s3season-'+act.id+'-'+BRAND;try{if(!q&&localStorage.getItem(KEY))return}catch(e){}
var m=M[BRAND],copy=act.copy[BRAND==='shop'?'studio':BRAND],BRL=m.braille&&!PIC[act.sign[1]],still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var host=document.createElement('div');host.setAttribute('data-hol-until',act.until);host.setAttribute('data-hol-from',act.from);host.setAttribute('data-season',act.id);
if(q){host.setAttribute('data-preview',q);host.removeAttribute('data-hol-until')}
S.parentNode.insertBefore(host,S);
var R=host.attachShadow({mode:'open'});
R.innerHTML='<style>:host{display:block;'+(m.under?'background:'+m.under+';':'')+'position:relative;z-index:2;font-size:16px}*{box-sizing:border-box;margin:0}'
+'.b{position:relative;background:'+m.bg+';color:'+m.ink+';overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:stretch;min-height:132px}'
+(m.top?'.b{padding-top:76px;min-height:218px}.t{padding-top:26px!important'+(act.id==='ny27'?'':';padding-bottom:34px!important')+'}':'')+(m.big?'.b .h{font-size:clamp(30px,3.1vw,46px)}.b .c{font-size:21px}':'')
+'canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
+'.t{position:relative;grid-column:2;display:flex;align-items:center;gap:28px;background:'+m.bg+';padding:18px 56px 18px 28px;margin-inline-start:0}'
+'[dir=rtl] .t{padding:18px 28px 18px 56px}'+(m.swipe||m.river?'.t{background:none}':'')
+'.h{font-weight:900;font-size:clamp(22px,2.2vw,32px);line-height:1.08;letter-spacing:0;max-width:17em;text-wrap:balance}'
+'.p{font-weight:500;font-size:16.5px;line-height:1.4;margin-top:6px;max-width:27em;text-wrap:balance;color:'+m.sub+'}'
+'a{flex:none;font-weight:800;font-size:17px;line-height:1.15;text-decoration:none;color:'+m.on+';background:'+m.btn+';padding:15px 20px;min-height:48px;display:inline-flex;align-items:center;border-radius:3px;transition:transform .12s}'
+'a:hover{transform:translateY(-2px)}a:active{transform:none}a:focus-visible,button:focus-visible{outline:3px solid '+m.ink+';outline-offset:3px}'
+'.s{position:absolute;inset-inline-start:8px;top:-90px;z-index:3;min-height:0;padding:10px 14px}.s:focus{top:8px}'
+'button{position:absolute;inset-inline-end:6px;top:'+(m.top?82:6)+'px;width:40px;height:40px;border:0;background:none;color:'+m.ink+';cursor:pointer;padding:12px}button svg{display:block;width:16px;height:16px}'
+'.ticket{-webkit-mask:radial-gradient(circle 7px at 50% 100%,#0000 98%,#000) 0 0/22px 100%;mask:radial-gradient(circle 7px at 50% 100%,#0000 98%,#000) 0 0/22px 100%}'
+'.kerb{border-bottom:9px solid #1B2124}.kerb::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:#E6E4DE}'
+'.fanfold{border-bottom:2px dashed #121110}'
+'.t{padding-inline-end:max(56px,calc((100vw - '+(m.w||1190)+'px)/2))!important}'
+'@media(max-width:1000px){.b{grid-template-columns:1fr;min-height:92px}.t{grid-column:1;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;background:none;padding:12px 16px!important;padding-inline-start:calc(32px + min('+(m.braille?'40vw,160px':'36vw,144px')+'))!important;padding-inline-end:46px!important}'
+'.p{display:none}'+(m.big?'.b .c{font-size:19px}.b .h{font-size:24px;line-height:1.02}':'.h{font-size:18.5px;line-height:1.12}')+'.c{background:none;color:'+m.ink+';padding:0;min-height:26px;font-size:16px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px;border-radius:0}.c::after{content:"";position:absolute;inset:0}a:hover{transform:none}button{z-index:1;inset-inline-end:0;top:0;width:44px;height:44px}'
+'.b.kerb .t{padding-bottom:20px!important}.b.ticket .t{padding-bottom:18px!important}'+(m.top?'.b{padding-top:92px;min-height:176px}button{top:92px}':'')+'}'
+'@media print{:host{display:none}}</style>'
+'<section class="b '+(m.edge||'')+'"><canvas aria-hidden="true"></canvas>'+(m.skip?'<a class="s" href="'+m.skip+'"></a>':'')+'<div class="t"><div><p class="h"></p><p class="p"></p></div><a class="c"></a></div><button type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2.6"/></svg></button></section>';
var box=R.querySelector('.b'),cv=R.querySelector('canvas'),c=cv.getContext('2d'),A=R.querySelector('.c'),H=R.querySelector('.h'),P=R.querySelector('.p'),X=R.querySelector('button');

function lang(){return /^he/i.test(document.documentElement.lang)?'he':'en'}
function nb(x){return x.replace(/-(?=[A-Za-z0-9])/g,'-\u2060')}
function words(){var l=lang();host.style.display=copy[l]?'':'none';if(!copy[l]){now=null;return}var row=copy[l][0];copy[l].forEach(function(r){if(DAY>=r[0])row=r});
  box.dir=l==='he'?'rtl':'ltr';box.lang=l;H.textContent=nb((innerWidth<=1000&&row[4])||row[1]);P.textContent=nb(row[2]);A.textContent=row[3];var K=R.querySelector('.s');if(K)K.textContent=l==='he'?'לדלג לתוכן':'Skip to content';
  if(BRL){cv.setAttribute('role','img');cv.removeAttribute('aria-hidden');cv.setAttribute('aria-label',(l==='he'?'2027 בברייל: ':'2027 in braille: ')+'⠼⠃⠚⠃⠛')}
  box.setAttribute('aria-label',row[1]);X.setAttribute('aria-label',l==='he'?'סגירת הפס העונתי':'Close the seasonal band');}
function font(){var h=document.querySelector('h1'),b=document.body;if(h)H.style.fontFamily=A.style.fontFamily=getComputedStyle(h).fontFamily;if(b)P.style.fontFamily=getComputedStyle(b).fontFamily}
if(m.top){var hs=document.createElement('style');hs.textContent='[data-season]~.hero{padding-top:48px!important}@media(max-width:1000px){[data-season]~.hero{padding-top:22px!important}}';document.head.appendChild(hs)}
words();font();
new MutationObserver(function(){words();size()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

/* action: put the visitor in the page's own form; the page keeps its own buttons and rules */
A.href=m.go||'#';
A.addEventListener('click',function(e){try{window.s3hit&&window.s3hit('cta_click')}catch(x){}
  /* on a page with contact options, stay there and land on the contact options, not the artwork above them */
  var C=m.go&&(document.getElementById('talk')||document.getElementById('contact'));if(m.go&&!C)return;e.preventDefault();
  if(m.go){var ch=C.querySelector('h2')||C;C.scrollIntoView({behavior:still?'auto':'smooth'});ch.tabIndex=-1;ch.focus({preventScroll:true});return}
  var f=[].filter.call(document.querySelectorAll('input[type=url],input[type=text]'),function(i){return i.offsetParent&&!i.disabled})[0];
  if(f){f.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});f.focus({preventScroll:true})}});
X.addEventListener('click',function(){try{localStorage.setItem(KEY,'1')}catch(e){}var nx=[].filter.call(document.querySelectorAll('a[href],button,input'),function(n){return n.offsetParent&&(host.compareDocumentPosition(n)&4)})[0];host.remove();cancelAnimationFrame(raf);if(nx)nx.focus({preventScroll:true})});

/* ---------- the field ---------- */
var edge=0,W,Hh,p,cols,rows,ox,oy,was,now,t0=performance.now(),raf=0,mx=-1e4,my=-1e4,phone,dpr;
function size(){var r=box.getBoundingClientRect();W=r.width;Hh=r.height;if(!W||!copy[lang()])return;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=Hh*dpr;phone=W<=1000;
  var top=m.top?(phone?92:76):0,rtl=box.dir==='rtl',room=phone?W:W-R.querySelector('.t').getBoundingClientRect().width,bandH=Hh-top-(m.edge==='kerb'?9:m.edge==='ticket'?6:0),set=BRL?BR:(phone||m.cards||m.plate)?SML:BIG,gap=BRL?1:m.cards?(phone?2:3):phone?1:2;
  var a=BRL?'#'+act.sign[0]:act.sign[0],b=BRL?'#'+act.sign[1]:act.sign[1];if(PIC[act.sign[1]]){was=draws(sig()[0]);now=draws(sig()[1])}else{was=sign(a,set,gap);now=sign(b,set,gap)}
  var pad=m.plate?13:m.cards?5:m.swipe?12:4,col=phone?16:Math.max(56,(W-(m.w||1190))/2)+pad,room2=room-col-28,lim=m.plate?46:m.cards?34:m.swipe?42:m.river?36:20;
  p=phone?(BRL?Math.min(W*.4,160):Math.min(W*.36,144))/now.w:Math.min(BRL?(bandH-54)/3:(bandH-lim)/now.h,room2/now.w,30);p=Math.max(2.6,p);
  cols=Math.ceil(W/p)+2;rows=Math.ceil(bandH/p)+1;
  var cx=rtl?W-col-now.w*p:col;edge=phone?0:rtl?W-room:room;ox=cx+p/2;oy=top+(bandH-now.h*p)/2+p/2+(m.plate&&!phone?p*.5:m.river&&!phone?-7:BRL?-Math.min(15,p*.8):0);
  draw(performance.now())}
function rr(x,y,w,h,q){c.beginPath();c.moveTo(x+q,y);c.arcTo(x+w,y,x+w,y+h,q);c.arcTo(x+w,y+h,x,y+h,q);c.arcTo(x,y+h,x,y,q);c.arcTo(x,y,x+w,y,q);c.fill()}
function ease(u){return u<=0?0:u>=1?1:1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2)}
var FLIP=1100,LEN=520;
function draw(t){if(!now)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,Hh);var e=still?1e5:t-t0,x0=Math.ceil(ox/p),y0=BRL?0:Math.ceil((oy-(m.top?(phone?92:76):0))/p),i=0;
  if(m.swipe){/* printer paper: sprocket holes along both edges */ c.fillStyle='#D9D8D2';for(var s=10;s<W;s+=22){disc(c,s,6,2.6);disc(c,s,Hh-8,2.6)}var sw=still?1:Math.max(0,Math.min(1,(e-FLIP-450)/380));c.fillStyle=m.swipe;var L=ox-p*1.6,ww=(now.w+2.2)*p*sw;c.beginPath();c.moveTo(L,oy-p*.9);c.lineTo(L+ww,oy-p*1.2);c.lineTo(L+ww-p*.4,oy+(now.h-.1)*p);c.lineTo(L+p*.3,oy+(now.h+.25)*p);c.fill();
    }
  if(m.river&&!phone){['#9B59F7','#2FB7C9','#8BE36A'].forEach(function(col,n){c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=.5;c.beginPath();for(var x=-10;x<=W+10;x+=14){var y=Hh-20+Math.sin(x/210+(still?0:Math.min(e,5000)/1500))*4+n*6;x<0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.globalAlpha=1});}
  if(BRL){c.fillStyle=m.ink;c.font='800 '+Math.round(phone?17:Math.min(38,p*1.5))+'px '+(H.style.fontFamily||'sans-serif');c.textAlign='center';c.textBaseline='alphabetic';act.sign[1].split('').forEach(function(ch,n){c.fillText(ch,ox+((n+1)*3+.5)*p,oy+2*p+(phone?18:p*.36+27))})}
  if(m.cards){var nn=PIC[act.sign[1]]?1:4,cw=nn===1?now.w:5;for(var q0=0;q0<nn;q0++){var px=ox+(q0*(5+(phone?2:3))-.5-.55)*p,py=oy-p*1.15,pw=(cw+1.1)*p,ph=(now.h+1.3)*p;c.fillStyle='rgba(46,35,115,.25)';rr(px+2,py+3,pw,ph,3);c.fillStyle='#FFFFFF';rr(px,py,pw,ph,3)}}
  if(m.plate){var fx=ox-p*1.9,fy=oy-p*1.75,fw=(now.w+2.4)*p,fh=(now.h+1.9)*p;if(phone){fx=ox-p*.9;fy=oy-p*.9;fw=(now.w+.8)*p;fh=(now.h+.8)*p}c.fillStyle='rgba(0,60,64,.22)';rr(fx+2,fy+3,fw,fh,5);c.fillStyle='#FFFFFF';rr(fx,fy,fw,fh,5);if(!phone){c.fillStyle='#3A4044';c.font='600 '+Math.round(p*.82)+'px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='middle';for(var l0=0;l0<now.h;l0++)c.fillText('ABCDEFGHIJ'.charAt(l0),ox-p*1.2,oy+l0*p);for(var l1=0;l1<now.w;l1+=2)c.fillText(String(l1+1),ox+l1*p,oy-p*1.12)}}
  if(m.river&&sig()[1]==='matza'){matza(e);return}
  var tight=m.loose||m.cards||m.plate;
  var lim=tight?[0,now.w,0,now.h]:BRL?[-1,now.w+1,0,3]:[-x0-1,cols,-y0,rows];
  for(var gy=lim[2];gy<lim[3]+(BRL?0:0);gy++)for(var gx=lim[0];gx<lim[1];gx++){i++;var x=ox+gx*p,y=oy+gy*p;if(x<-p||x>W+p||y>Hh+p)continue;
    var key=gx+','+gy,a=was.on[key],b=now.on[key],inn=gx>=0&&gx<now.w;
    if(BRL){if(!inn||gx%3===2)continue;x+=Math.floor(gx/3)*0}
    if(tight&&m.cards&&!PIC[act.sign[1]]&&gx%(5+(phone?2:3))>4)continue;
    if(edge&&(box.dir==='rtl'?x<edge+p*.4:x>edge-p*.4))continue;
    var d=(gx*31+gy*17)%23*14+gx*9,k,u;
    if(a&&b)k=ease((e-Math.max(0,gx)*10)/LEN);else if(b)k=ease((e-FLIP-d*.5)/LEN);else if(a){u=(e-FLIP)/260;k=ease((e-Math.max(0,gx)*10)/LEN)*(u<=0?1:Math.max(0,1-u))}else k=0;
    if(k>0&&!still){var dx=x-mx,dy=y-my,dd=dx*dx+dy*dy;if(dd<2600)k*=1+.28*(1-dd/2600)}
    if(m.loose&&k>0){var sd=Math.sin(i*12.9898)*43758.5453,s1=sd-Math.floor(sd),s2=(s1*7919)%1,g=still?0:Math.pow(1-Math.min(1,Math.max(0,(e-gx*10)/1000)),3);if(b&&!a)g=still?0:Math.pow(1-Math.min(1,Math.max(0,(e-FLIP-d*.5)/900)),3);x+=(s1-.5)*p*.12+(s1-.5)*g*420;y+=(s2-.5)*p*.12+(s2-.5)*g*160}
    m.dot(c,x,y,p,k,i,still?0:t,m.river?(sig()[1]==='matza'?0:gx/now.w):0)}
  if(edge&&m.edge==='kerb'){c.fillStyle='#1B2124';c.fillRect(edge-(box.dir==='rtl'?0:4),0,4,Hh)}
}
/* the home page's matza: one whole baked sheet with rows of holes (no crumbs: crumbs are what gets cleaned out). Same place as the lights. */
function matza(e){var z=phone?.86:.9,h=now.h*p*z,w=h*1.32,x=ox-p/2-(phone?0:4),y=oy-p/2+(phone?2:0),u=still?1:Math.max(0,Math.min(1,(e-FLIP*.4)/700)),r=p*.5;u=1-Math.pow(1-u,3);c.globalAlpha=u;
  function sheet(dx,dy){c.beginPath();c.moveTo(x+r+dx,y+dy);var i;for(i=1;i<=8;i++)c.quadraticCurveTo(x+dx+w*(i-.5)/8,y+dy-(i%2?2.5:-1),x+dx+w*i/8-(i===8?r:0),y+dy);c.quadraticCurveTo(x+w+dx,y+dy,x+w+dx,y+r+dy);
    c.lineTo(x+w+dx,y+dy+h-r);c.quadraticCurveTo(x+w+dx,y+dy+h,x+w-r+dx,y+dy+h);for(i=8;i>=1;i--)c.quadraticCurveTo(x+dx+w*(i-.5)/8,y+dy+h+(i%2?2:-1),x+dx+w*(i-1)/8+(i===1?r:0),y+dy+h);c.quadraticCurveTo(x+dx,y+dy+h,x+dx,y+dy+h-r);c.lineTo(x+dx,y+dy+r);c.quadraticCurveTo(x+dx,y+dy,x+r+dx,y+dy);c.closePath()}
  sheet(4,6);c.fillStyle='rgba(12,6,50,.45)';c.fill();sheet(0,0);var g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#FBE9BE');g.addColorStop(.6,'#F2D394');g.addColorStop(1,'#E0B265');c.fillStyle=g;c.fill();c.save();sheet(0,0);c.clip();
  [[.12,.2,.13],[.38,.62,.16],[.62,.22,.12],[.84,.44,.12],[.2,.86,.12],[.55,.9,.1]].forEach(function(q){var b=c.createRadialGradient(x+w*q[0],y+h*q[1],0,x+w*q[0],y+h*q[1],w*q[2]);b.addColorStop(0,'rgba(150,84,22,.62)');b.addColorStop(1,'rgba(150,84,22,0)');c.fillStyle=b;c.fillRect(x,y,w,h)});
  c.fillStyle='#6E3F12';for(var ry=0;ry<7;ry++)for(var rx=0;rx<14;rx++){disc(c,x+w*(rx+.65)/14.3,y+h*(ry+.55)/7.1,Math.max(1,p*.13))}c.restore();
  c.globalAlpha=1}
function loop(t){draw(t);raf=0;var e=t-t0;if(e<FLIP+LEN+1100||(m.top!==undefined&&vis&&e<5000)||t-moved<600)raf=requestAnimationFrame(loop)}
var moved=-1e4,vis=true;
box.addEventListener('pointermove',function(e){if(still)return;var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;moved=performance.now();if(!raf)raf=requestAnimationFrame(loop)});
box.addEventListener('pointerleave',function(){mx=my=-1e4;moved=performance.now();if(!raf)raf=requestAnimationFrame(loop)});
new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis&&!raf&&!still)raf=requestAnimationFrame(loop)}).observe(host);
new ResizeObserver(size).observe(box);size();
addEventListener('load',function(){font();size()});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){font();size()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){words();font();size()});

/* ---------- once per visit: the band's own material falls over the first screen and is gone ---------- */
function burst(){if(still||document.hidden||!now||!host.isConnected)return;var o=document.createElement('canvas');o.setAttribute('aria-hidden','true');o.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
  var w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);o.width=w*d;o.height=h*d;document.body.appendChild(o);var g=o.getContext('2d');g.scale(d,d);
  var r=cv.getBoundingClientRect(),n=w<700?12:40,ps=[];for(var j=0;j<n;j++)ps.push({x:r.left+ox+(now.w-6+Math.random()*6)*p,y:r.top+oy+Math.random()*now.h*p,vx:(Math.random()-.5)*(w<700?5:11),vy:-Math.random()*4-1,s:p*(.8+Math.random()*.7),i:j,r:Math.random()*6});
  var a=performance.now();(function f(t){var e=(t-a)/1000;g.clearRect(0,0,w,h);g.globalAlpha=Math.max(0,Math.min(1,(1.9-e)*1.6));ps.forEach(function(q){q.vy+=.24;q.vx*=.99;q.x+=q.vx;q.y+=q.vy;g.save();g.translate(q.x,q.y);if(BRAND==='listd'||BRAND==='credits')g.rotate(q.r+e*3);m.dot(g,0,0,Math.max(9,q.s),1,q.i,t,m.river?(q.i%4)/4:q.i%2?2:0);g.restore()});if(e<1.9)requestAnimationFrame(f);else o.remove()})(a)}
try{if(!sessionStorage.getItem(KEY+'-b')||q){sessionStorage.setItem(KEY+'-b','1');setTimeout(burst,FLIP)}}catch(e){}
})();
