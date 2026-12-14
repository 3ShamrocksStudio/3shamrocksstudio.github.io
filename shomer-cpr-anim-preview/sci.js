/* SH✡MER first-aid scientific plates (c) 2026 3Shamrocks Studio / Dave Markovich.
   Textbook cut-through views on graph paper, brand palette only; the action (hands) is gold. */
var SC_T=0.545; /* one push at 110 a minute */
function scL(){ try{ return gdLang(); }catch(e){ return (typeof SM_LANG!=='undefined'?SM_LANG:'en'); } }
function scW(k){ var L=scL(), W={
  min:{he:'בדקה',ar:'في الدقيقة',en:'a minute'}, cm:{he:'ס״מ',ar:'سم',en:'cm'},
  heart:{he:'לב',ar:'القلب',en:'Heart'}, bone:{he:'עצם החזה',ar:'عظم القص',en:'Breastbone'},
  spine:{he:'עמוד השדרה',ar:'العمود الفقري',en:'Spine'}, brain:{he:'מוח',ar:'الدماغ',en:'Brain'}, brain2:{he:'דם למוח',ar:'دم إلى الدماغ',en:'Blood to the brain'}};
  return W[k][L]||W[k].en; }
function scMotion(){ try{ return !(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return true; } }
var SC_F='font-family="Heebo,Inter,system-ui,sans-serif"';
/* chest compression: everything above the spine moves toward the back, most under the hands */
var SC_CX=112, SC_K=.22, SC_B=106;
function scS(x){ return 1-SC_K*Math.exp(-Math.pow((x-SC_CX)/46,2)); }
function scP(p,on){ return on?[p[0],SC_B-(SC_B-p[1])*scS(p[0])]:p; }
function scN(v){ return Math.round(v*10)/10; }
function scCR(pts,closed){ var n=pts.length, d='M'+scN(pts[0][0])+' '+scN(pts[0][1]);
  for(var i=0;i<(closed?n:n-1);i++){ var p0=pts[(i-1+n)%n], p1=pts[i], p2=pts[(i+1)%n], p3=pts[(i+2)%n];
    if(!closed){ if(i===0)p0=p1; if(i+2>=n)p3=p2; }
    d+='C'+scN(p1[0]+(p2[0]-p0[0])/6)+' '+scN(p1[1]+(p2[1]-p0[1])/6)+' '+scN(p2[0]-(p3[0]-p1[0])/6)+' '+scN(p2[1]-(p3[1]-p1[1])/6)+' '+scN(p2[0])+' '+scN(p2[1]); }
  return d+(closed?'Z':''); }
function scMap(pts,on){ var r=[]; for(var i=0;i<pts.length;i++) r.push(scP(pts[i],on)); return r; }
var SC_AN=' dur="'+SC_T+'s" repeatCount="indefinite" keyTimes="0;.38;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"';
function scDA(a,b,mv){ return mv?'<animate attributeName="d" values="'+a+';'+b+';'+a+'"'+SC_AN+'/>':''; }
function scBreath(pts,closed,attrs,mv,extra){ var a=scCR(scMap(pts,false),closed), b=scCR(scMap(pts,true),closed);
  return '<path d="'+a+'" '+attrs+'>'+scDA(a,b,mv)+(extra||'')+'</path>'; }
/* rotate+scale local points into place; squeeze = how much the heart flattens toward the spine */
function scPlace(P,ox,oy,ang,sc,sq){ var c=Math.cos(ang), s=Math.sin(ang), r=[];
  for(var i=0;i<P.length;i++){ var x=P[i][0]*sc, y=P[i][1]*sc, X=ox+x*c-y*s, Y=oy+x*s+y*c;
    if(sq) Y=SC_B-6-(SC_B-6-Y)*sq; r.push([X,Y]); } return r; }
var SC_HEART=[[-30,4],[-28,-9],[-18,-17],[-4,-19],[12,-16],[26,-9],[37,0],[33,6],[20,13],[4,17],[-12,18],[-25,13]];
var SC_LA=[[-31,2],[-34,-6],[-28,-12],[-20,-10],[-18,0],[-24,6]];
function scSciPush(){
  var mv=scMotion(), o='', SQ=.74;
  o+='<defs>'
   +'<pattern id="scGrid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#B6C2D6" stroke-opacity=".5" stroke-width=".35"/></pattern>'
   +'<linearGradient id="scSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0F4FF"/><stop offset="1" stop-color="#E6ECF6"/></linearGradient>'
   +'<radialGradient id="scHeartG" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#E8182C" stop-opacity=".55"/><stop offset=".45" stop-color="#E8182C" stop-opacity=".92"/><stop offset="1" stop-color="#E8182C"/></radialGradient>'
   +'<radialGradient id="scShade" cx="40%" cy="25%" r="80%"><stop offset=".55" stop-color="#060F1E" stop-opacity="0"/><stop offset="1" stop-color="#060F1E" stop-opacity=".38"/></radialGradient>'
   +'<linearGradient id="scBone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0F4FF"/><stop offset="1" stop-color="#B6C2D6"/></linearGradient>'
   +'<linearGradient id="scGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5C840"/><stop offset=".5" stop-color="#E0A828"/><stop offset="1" stop-color="#9A6C1A"/></linearGradient>'
   +'<linearGradient id="scSleeve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2E4070"/><stop offset=".55" stop-color="#1C2C4E"/><stop offset="1" stop-color="#101E34"/></linearGradient>'
   +'<linearGradient id="scMus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8182C" stop-opacity=".26"/><stop offset="1" stop-color="#E8182C" stop-opacity=".12"/></linearGradient>'
   +'</defs>';
  o+='<g fill="none" stroke="none" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">';
  o+='<rect width="200" height="130" fill="#F0F4FF"/><rect width="200" height="130" fill="url(#scGrid)"/>';
  var h=''; for(var x=2;x<200;x+=5) h+='M'+x+' 122l3.4 -4.4';
  o+='<path d="M0 117.6H200" stroke="#5C6B82" stroke-width=".9"/><path d="'+h+'" stroke="#8392AB" stroke-opacity=".6" stroke-width=".5"/>';
  /* skin, fat and chest muscle */
  var top=[[-4,72],[18,63],[44,51],[72,42.5],[98,38.5],[124,40],[150,45.5],[176,53],[204,59]];
  var skin=top.concat([[204,117.2],[-4,117.2]]);
  o+=scBreath(skin,true,'fill="url(#scSkin)" stroke="#5C6B82" stroke-width=".9"',mv);
  var off=function(d){ var r=[]; for(var i=0;i<top.length;i++) r.push([top[i][0],top[i][1]+d]); return r; };
  var band=function(a,b){ return off(a).concat(off(b).reverse()); };
  o+=scBreath(band(1.2,4.4),true,'fill="#E6ECF6" stroke="none"',mv);
  o+=scBreath(band(4.4,10.2),true,'fill="url(#scMus)" stroke="#E8182C" stroke-opacity=".28" stroke-width=".4"',mv);
  for(var f=0;f<4;f++){ var mm=[]; for(var i=1;i<top.length-1;i++) mm.push([top[i][0],top[i][1]+5.8+f*1.15]); o+=scBreath(mm,false,'stroke="#E8182C" stroke-opacity=".2" stroke-width=".35"',mv); }
  /* chest cavity */
  o+=scBreath(off(10.4).concat([[204,99.5],[-4,99.5]]),true,'fill="#F0F4FF" stroke="none"',mv);
  o+=scBreath(off(10.4),false,'stroke="#B6C2D6" stroke-width=".5"',mv);
  /* resting chest line, so the push depth shows */
  o+='<path d="'+scCR(top,false)+'" stroke="#5C6B82" stroke-opacity=".55" stroke-width=".6" stroke-dasharray="2 1.6"/>';
  /* lungs */
  var lung=[[8,90],[22,74],[44,62],[72,54],[100,51],[128,53],[154,59],[176,67],[194,76],[196,96],[150,97],[100,97.5],[40,97],[10,96]];
  o+=scBreath(lung,true,'fill="#8392AB" fill-opacity=".16" stroke="#8392AB" stroke-opacity=".5" stroke-width=".5"',mv);
  var br=[[[40,94],[58,86],[72,88]],[[56,87],[64,78],[74,75]],[[178,92],[162,84],[150,86]],[[164,85],[158,75],[146,72]]];
  for(var i=0;i<br.length;i++) o+=scBreath(br[i],false,'stroke="#8392AB" stroke-opacity=".45" stroke-width=".5"',mv);
  /* ribs: bone toward the spine, cartilage toward the breastbone */
  for(var r=0;r<9;r++){ var sx=34+r*17, t=top, sy; for(var j=0;j<t.length-1;j++) if(sx>=t[j][0]&&sx<=t[j+1][0]) sy=t[j][1]+(t[j+1][1]-t[j][1])*(sx-t[j][0])/(t[j+1][0]-t[j][0]);
    sy+=12; var mid=[sx+9,sy+14], end=[sx+16,99.5];
    o+=scBreath([[sx,sy],[sx+4,sy+5],mid],false,'stroke="#B6C2D6" stroke-width="2.2" stroke-opacity=".75" stroke-dasharray="0"',mv);
    o+=scBreath([mid,[sx+13,sy+22],end],false,'stroke="#B6C2D6" stroke-width="2.6"',mv); }
  /* spine */
  for(var vx=-6;vx<204;vx+=12.4){
    o+='<rect x="'+scN(vx)+'" y="100.2" width="10.2" height="9.2" rx="2.2" fill="url(#scBone)" stroke="#5C6B82" stroke-width=".55"/>'
     +'<path d="M'+scN(vx+3.2)+' 109.4L'+scN(vx+5.6)+' 115.2L'+scN(vx+8)+' 109.4Z" fill="#B6C2D6" stroke="#5C6B82" stroke-width=".45"/>'
     +'<rect x="'+scN(vx+10.4)+'" y="101.2" width="1.8" height="7.2" rx=".9" fill="#E6ECF6" stroke="#8392AB" stroke-width=".35"/>'; }
  /* aorta: out of the heart, over the arch, down along the spine */
  var aor=[[70,80],[60,68],[50,63.5],[40,66],[36,76],[40,88],[54,95.2],[90,96.8],[140,97],[204,97.2]];
  o+=scBreath(aor,false,'stroke="#E8182C" stroke-opacity=".5" stroke-width="5.2"',mv);
  o+=scBreath(aor,false,'stroke="#E8182C" stroke-opacity=".9" stroke-width="2.6"',mv);
  /* artery to the brain, leaving the frame */
  var car=[[47,63.6],[34,58],[18,56],[0,57]];
  o+=scBreath(car,false,'stroke="#E8182C" stroke-opacity=".5" stroke-width="3.4"',mv);
  if(mv){ var fl=' stroke="#F0F4FF" stroke-opacity=".9" stroke-width="1.1" stroke-dasharray="2 7"', fa='<animate attributeName="stroke-dashoffset" values="18;0" dur="'+(SC_T*2)+'s" repeatCount="indefinite"/>';
    o+=scBreath(aor,false,fl,mv,fa)+scBreath(car,false,fl,mv,fa); }
  /* heart: base toward the head and back, apex toward the feet and front */
  var HO=[104,74], HA=-0.36, HS=1;
  var hA=scCR(scPlace(SC_HEART,HO[0],HO[1],HA,HS,0),true), hB=scCR(scPlace(SC_HEART,HO[0],HO[1],HA,HS,SQ),true);
  var lA=scCR(scPlace(SC_LA,HO[0],HO[1],HA,HS,0),true), lB=scCR(scPlace(SC_LA,HO[0],HO[1],HA,HS,SQ),true);
  o+='<path d="'+lA+'" fill="#E8182C" fill-opacity=".7" stroke="#9A6C1A" stroke-width=".5">'+scDA(lA,lB,mv)+'</path>';
  o+='<path d="'+hA+'" fill="url(#scHeartG)" stroke="#9A6C1A" stroke-width=".7">'+scDA(hA,hB,mv)+'</path>';
  o+='<path d="'+hA+'" fill="url(#scShade)">'+scDA(hA,hB,mv)+'</path>';
  var grooves=[[[-14,-17],[-4,-4],[10,8],[26,8]],[[-6,-18],[2,-10],[16,-6],[30,-6]],[[8,-17],[14,-12],[22,-11]]];
  for(var g=0;g<grooves.length;g++){ var ga=scCR(scPlace(grooves[g],HO[0],HO[1],HA,HS,0),false), gb=scCR(scPlace(grooves[g],HO[0],HO[1],HA,HS,SQ),false);
    o+='<path d="'+ga+'" stroke="#060F1E" stroke-opacity="'+(g?'.22':'.35')+'" stroke-width="'+(g?'.6':'.9')+'">'+scDA(ga,gb,mv)+'</path>'; }
  var hi=[[-20,-10],[-8,-15],[6,-15]], ha=scCR(scPlace(hi,HO[0],HO[1],HA,HS,0),false), hb=scCR(scPlace(hi,HO[0],HO[1],HA,HS,SQ),false);
  o+='<path d="'+ha+'" stroke="#F0F4FF" stroke-opacity=".6" stroke-width="1.4">'+scDA(ha,hb,mv)+'</path>';
  /* breastbone */
  var st=[]; for(var x2=56;x2<=146;x2+=15){ var y2; for(var j2=0;j2<top.length-1;j2++) if(x2>=top[j2][0]&&x2<=top[j2+1][0]) y2=top[j2][1]+(top[j2+1][1]-top[j2][1])*(x2-top[j2][0])/(top[j2+1][0]-top[j2][0]); st.push([x2,y2+12.4]); }
  o+=scBreath(st,false,'stroke="#5C6B82" stroke-width="5.4"',mv)+scBreath(st,false,'stroke="url(#scBone)" stroke-width="4.2"',mv);
/* side-on hands, heel of the lower hand at (0,0); y up is negative; units = plate units */
function scHands(){
  var OUT='stroke="#5C6B82" stroke-width=".6" stroke-linejoin="round"';
  function skin(d,extra){ return '<path d="'+d+'" fill="#F0F4FF"/><path d="'+d+'" fill="url(#scHandSk)" '+OUT+(extra||'')+'/>'; }
  var defs='<defs><linearGradient id="scHandSk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5C840" stop-opacity=".16"/><stop offset="1" stop-color="#E0A828" stop-opacity=".42"/></linearGradient>'
   +'<linearGradient id="scArmG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2E4070"/><stop offset=".45" stop-color="#1C2C4E"/><stop offset="1" stop-color="#101E34"/></linearGradient></defs>';
  /* far arm: the lower hand's arm, a little behind and to the right */
  var farArm='<path d="M5 -80H21V-20H5Z" fill="#101E34"/>';
  /* lower hand: palm down, wrist bent back, fingers lifted off the chest */
  var low='M21 -20V-9C21 -4 17 -1 10 -.4L3.4 0C-2 .4 -8 -.2 -14 -1.6C-20 -3 -26 -5.4 -32 -8.6C-36 -10.8 -40 -12.6 -43 -13.6C-45.4 -14.4 -46.2 -16.6 -44.6 -17.6C-43 -18.6 -40 -18 -36 -17C-31 -15.8 -25 -15 -19 -15.2L-6 -15.6L5 -20Z';
  var lowLines='<path d="M-43.4 -17.4C-42 -17.9 -40.6 -17.6 -39.8 -16.8" stroke="#5C6B82" stroke-width=".45"/>'
   +'<path d="M-30 -10.6C-34 -12.4 -38 -14.2 -42 -15.6M-28 -12.6C-32 -13.8 -36 -15.2 -40 -16.4" stroke="#9A6C1A" stroke-opacity=".35" stroke-width=".45"/>'
   +'<path d="M-36.6 -12C-37 -13.4 -36.6 -14.6 -35.8 -15.6M-27.6 -8.2C-28 -10 -27.4 -11.6 -26.4 -12.8" stroke="#9A6C1A" stroke-opacity=".5" stroke-width=".45"/>';
  /* near arm: the upper hand's arm */
  var nearArm='<path d="M-1 -80H15V-34H-1Z" fill="url(#scArmG)"/><path d="M-1 -34H15V-31.6H-1Z" fill="#060F1E"/>';
  /* upper hand: palm on the back of the lower hand, fingers curled down through the lower fingers */
  var up='M15 -31.6V-24C15 -19 11 -16 5 -15.6L-6 -15.6C-12 -15.6 -17 -15.4 -21 -15C-23.4 -14.6 -24.6 -12.8 -25.4 -10.6C-26 -8.8 -27.6 -8.6 -28.6 -9.8C-30 -11.8 -30.6 -15 -30.2 -18.2C-29.8 -21.6 -28 -24.4 -25 -26.4C-21 -29 -15 -30.6 -8 -31.4C-4 -31.8 0 -32 4 -31.8Z';
  var upLines='<path d="M-24.6 -25.4C-27 -22.6 -27.8 -19 -27.2 -15.6M-21.6 -27.4C-24.4 -24.8 -25.4 -21.4 -25 -18.2" stroke="#9A6C1A" stroke-opacity=".5" stroke-width=".45"/>'
   +'<path d="M-28.4 -12.8C-27.2 -12.2 -26.4 -11.2 -26.2 -10.2" stroke="#5C6B82" stroke-width=".45"/>'
   +'<path d="M-6 -30.6C-12 -29.8 -18 -28.4 -22.6 -26.2" stroke="#F0F4FF" stroke-width="1.1" stroke-opacity=".9"/>'
   +'<path d="M-2 -23C2 -22.6 6 -22.8 9 -24" stroke="#9A6C1A" stroke-opacity=".35" stroke-width=".45"/>';
  /* thumb of the upper hand, along the side */
  var th='M1.6 -25.4C-3 -24.4 -8 -23.6 -12.6 -23.2C-15 -23 -15.8 -21 -14.4 -20.2C-12.6 -19.4 -8 -19.8 -3.6 -20.6C-.6 -21.2 1.6 -22.2 2.6 -23.4Z';
  var thLines='<path d="M-14.2 -22.4C-13.4 -22.6 -12.4 -22.2 -12 -21.4" stroke="#5C6B82" stroke-width=".4"/>';
  /* contact: heel of the hand on the breastbone */
  var contact='<path d="M-8 .2C-3 .9 1 .8 5 -.2" stroke="#E0A828" stroke-width="1.6" stroke-linecap="round"/>';
  return defs+farArm+skin(low)+lowLines+nearArm+skin(up)+upLines+skin(th)+thLines+contact;
}
  var HX=112.5, HY=39.9, HK=.88;
  o+='<g><g transform="translate('+HX+' '+HY+') scale('+HK+')">'+scHands()+'</g>'+(mv?'<animateTransform attributeName="transform" type="translate" values="0 0;0 '+scN((SC_B-HY)*SC_K)+';0 0"'+SC_AN+'/>':'')+'</g>';
  var SK='fill="#F0F4FF"', SKW='fill="#E0A828" fill-opacity=".26"', OUT='stroke="#5C6B82" stroke-width=".55"';
  /* detail: the hands from above, on the lower half of the breastbone */
  var IC=[25,26], IR=18;
  o+='<defs><clipPath id="scIc"><circle cx="'+IC[0]+'" cy="'+IC[1]+'" r="'+IR+'"/></clipPath></defs>';
  o+='<path d="M44.2 25L95 21.6" stroke="#5C6B82" stroke-opacity=".6" stroke-width=".5" stroke-dasharray="1.6 1.4"/><circle cx="96" cy="21.5" r="1" fill="#5C6B82"/>';
  o+='<circle cx="'+IC[0]+'" cy="'+IC[1]+'" r="'+(IR+1.2)+'" fill="#F0F4FF" stroke="#5C6B82" stroke-width=".7"/>';
  var ig='<g clip-path="url(#scIc)"><g transform="translate(25 26) scale(1.12) translate(-26 -31.6)">'
   +'<rect x="8" y="6" width="46" height="46" fill="#E6ECF6"/>'
   +'<path d="M14 8C17 16 17.6 30 16 52M48 8C45 16 44.4 30 46 52" stroke="#B6C2D6" stroke-width=".7"/>'
   +'<path d="M18 14Q31 19 44 14M17.6 20Q31 25 44.4 20M17.4 26Q31 31 44.6 26M17.6 32Q31 37 44.4 32M18 38Q31 43 44 38" stroke="#B6C2D6" stroke-opacity=".8" stroke-width=".9"/>'
   +'<path d="M31 11V41" stroke="#B6C2D6" stroke-width="3.4"/><path d="M29.6 41.8L31 44.4L32.4 41.8Z" fill="#B6C2D6"/>'
   +'<path d="M24 20.2Q31 22.4 38 20.2" stroke="#5C6B82" stroke-opacity=".5" stroke-width=".5" stroke-dasharray="1 1"/>'
   +'<circle cx="31" cy="32.4" r="4.6" stroke="#E0A828" stroke-width="1"/>'
   +'<g transform="translate(33.6 32.4)">'
   +'<path d="M0 -4.6C-3.6 -5.6 -8 -5.8 -11.6 -5L-11.6 5C-8 5.8 -3.6 5.6 0 4.6Z" '+SK+'/><path d="M0 -4.6C-3.6 -5.6 -8 -5.8 -11.6 -5L-11.6 5C-8 5.8 -3.6 5.6 0 4.6Z" '+SKW+' '+OUT+'/>'
   +'<rect x="-15.8" y="-4" width="5" height="1.9" rx=".95" fill="#E0A828" fill-opacity=".45" stroke="#5C6B82" stroke-width=".35"/>'
   +'<rect x="-16.4" y="-1.2" width="5.6" height="1.9" rx=".95" fill="#E0A828" fill-opacity=".45" stroke="#5C6B82" stroke-width=".35"/>'
   +'<rect x="-16" y="1.6" width="5.2" height="1.9" rx=".95" fill="#E0A828" fill-opacity=".45" stroke="#5C6B82" stroke-width=".35"/>'
   +'<path d="M-11.4 -4.6H-20.6A1.2 1.2 0 0 1 -20.6 -2.6H-11.4M-11.4 -1.8H-21.6A1.2 1.2 0 0 1 -21.6 .2H-11.4M-11.4 1H-21.2A1.2 1.2 0 0 1 -21.2 3H-11.4M-11.4 3.6H-19.4A1.2 1.2 0 0 1 -19.4 5.4H-11.4" '+SK+' '+OUT+'/>'
   +'<path d="M-11.4 -4.6H-20.6A1.2 1.2 0 0 1 -20.6 -2.6H-11.4M-11.4 -1.8H-21.6A1.2 1.2 0 0 1 -21.6 .2H-11.4M-11.4 1H-21.2A1.2 1.2 0 0 1 -21.2 3H-11.4M-11.4 3.6H-19.4A1.2 1.2 0 0 1 -19.4 5.4H-11.4" '+SKW+'/>'
   +'<path d="M-4 -4.8C-7 -6.4 -10 -7.8 -12.4 -8.4C-13.4 -8.6 -13.6 -7.4 -12.8 -7C-10.4 -5.8 -7.6 -4.6 -5.2 -3.6Z" '+SK+'/><path d="M-4 -4.8C-7 -6.4 -10 -7.8 -12.4 -8.4C-13.4 -8.6 -13.6 -7.4 -12.8 -7C-10.4 -5.8 -7.6 -4.6 -5.2 -3.6Z" '+SKW+' '+OUT+'/>'
   +'<path d="M0 -4.6H22V4.6H0Z" fill="url(#scSleeve)"/><path d="M0 -4.6H1.4V4.6H0Z" fill="#1C2C4E"/>'
   +'</g></g></g>';
  o+=ig;
  /* depth gauge: from the resting chest to the pushed chest */
  var d0=39.7, d1=scN(d0+(SC_B-d0)*SC_K);
  o+='<path d="M138 '+d0+'H144M138 '+d1+'H144M141 '+d0+'V'+d1+'" stroke="#9A6C1A" stroke-width="1"/>';
  o+='<text x="153" y="'+scN(d0+6)+'" text-anchor="middle" fill="#1C2C4E" '+SC_F+' font-size="7" font-weight="800" direction="ltr">5-6</text>';
  o+='<text x="153" y="'+scN(d0+12.4)+'" text-anchor="middle" fill="#5C6B82" '+SC_F+' font-size="5">'+scW('cm')+'</text>';
  /* rate */
  o+='<circle cx="150.5" cy="11.8" r="2.6" fill="#E8182C">'+(mv?'<animate attributeName="r" values="3.4;1.8;3.4" keyTimes="0;.4;1" dur="'+SC_T+'s" repeatCount="indefinite"/>':'')+'</circle>';
  o+='<text x="176" y="15.4" text-anchor="middle" fill="#9A6C1A" '+SC_F+' font-size="10" font-weight="800" direction="ltr">100-120</text>';
  o+='<text x="176" y="22.6" text-anchor="middle" fill="#5C6B82" '+SC_F+' font-size="5">'+scW('min')+'</text>';
  function lab(px,py,lx,ly,tx,ty,k,anc){ return '<path d="M'+px+' '+py+'L'+lx+' '+ly+'" stroke="#1C2C4E" stroke-opacity=".6" stroke-width=".45"/><circle cx="'+px+'" cy="'+py+'" r="1" fill="#1C2C4E"/>'
    +'<text x="'+tx+'" y="'+ty+'" text-anchor="middle" fill="#1C2C4E" '+SC_F+' font-size="5.6" font-weight="600">'+scW(k)+'</text>'; }
  o+=lab(70,53,58.6,39,57,35.4,'bone');
  o+=lab(128,74,168,72,182,74,'heart');
  o+=lab(150,105,150,121,150,127.4,'spine');
  o+='<path d="M14 52.6L4 57.4L14 61.8" stroke="#E8182C" stroke-width="1.2"/>';
  o+='<text x="30" y="51" text-anchor="middle" fill="#E8182C" '+SC_F+' font-size="5.2" font-weight="700">'+scW('brain2')+'</text>';
  o+='<text x="4" y="127.4" fill="#8392AB" '+SC_F+' font-size="4.6" direction="ltr">© SH✡MER 3Shamrocks</text>';
  return o+'</g>';
}
if(typeof module!=='undefined') module.exports={scSciPush:scSciPush};
