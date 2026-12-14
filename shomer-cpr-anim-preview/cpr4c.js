/* SH✡MER CPR step 4: chest compressions. Art: original Adobe Firefly Image 5 generation (14 Dec 2026, no reference image), recoloured to SH✡MER navy, brand frame and motion added by hand. (c) 2026 3Shamrocks Studio / Dave Markovich */
var F6_W={push:{he:'לחצו לעומק',ar:'اضغط بعمق',en:'Push down'},cm:{he:'5-6 ס״מ',ar:'5-6 سم',en:'5-6 cm'},min:{he:'בדקה',ar:'بالدقيقة',en:'a minute'}};
var F6_IMG=(typeof window!=='undefined'&&window.SHOMER_CPR_IMG)||'img/cpr/step4.webp';
var F6_BODY=(typeof window!=='undefined'&&window.SHOMER_CPR_BODY)||'img/cpr/step4-body.webp';
var F6_N=0;
function scFF4(L,mv){
  var w=function(k){return F6_W[k][L]||F6_W[k].en;}, rtl=(L==='he'||L==='ar');
  var id='f6c'+(F6_N++);
  var FONT='Heebo,Assistant,Arial,sans-serif';
  var img='<image href="'+F6_IMG+'" x="0" y="0" width="200" height="130" preserveAspectRatio="xMidYMid slice"/>';
  var sp='calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" keyTimes="0;.38;1" dur=".545s" repeatCount="indefinite"';
  var HX=138.2, HY=87; /* where her hands meet his chest */
  var o='<g fill="none" stroke="none" stroke-width="1">';
  o+='<defs>';
  o+='<clipPath id="'+id+'c"><rect x="0" y="0" width="200" height="91.8"/></clipPath>';
  o+='<radialGradient id="'+id+'g"><stop offset="0" stop-color="#F5C840" stop-opacity=".9"/><stop offset="1" stop-color="#F5C840" stop-opacity="0"/></radialGradient></defs>';
  o+='<rect x="0" y="0" width="200" height="130" fill="#0A1628"/>';
  o+=img;
  /* pressure glow where the hands meet the chest */
  o+='<ellipse cx="'+HX+'" cy="'+(HY+.5)+'" rx="10.5" ry="3" fill="url(#'+id+'g)">'+(mv?'<animate attributeName="opacity" values=".25;1;.25" '+sp+'/>':'')+'</ellipse>';
  /* target ring around the hands, full ellipse lying on the chest */
  var RX=11, RY=3.8, CX=138.2, CY=88.6;
  var BK='M'+(CX-RX)+' '+CY+'A'+RX+' '+RY+' 0 0 1 '+(CX+RX)+' '+CY, FR='M'+(CX-RX)+' '+CY+'A'+RX+' '+RY+' 0 0 0 '+(CX+RX)+' '+CY;
  o+='<g>'+(mv?'<animate attributeName="opacity" values=".6;1;.6" '+sp+'/>':'');
  o+='<path d="'+BK+'" stroke="#0A1628" stroke-width="2.6" stroke-linecap="round" stroke-opacity=".8"/><path d="'+BK+'" stroke="#F5C840" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".85"/>';
  o+='</g>';
  /* the rescuer, cut out of the same art (the base has her removed), pushes straight down */
  var body='<image href="'+F6_BODY+'" x="107.708" y="0" width="45.833" height="92.292"/>';
  /* clipped at his chest so the fingers press in rather than pass through */
  o+='<g clip-path="url(#'+id+'c)">'+(mv?'<g>'+body+'<animateTransform attributeName="transform" type="translate" values="0 0;0 4.4;0 0" '+sp+'/></g>':body)+'</g>';
  o+='<g>'+(mv?'<animate attributeName="opacity" values=".6;1;.6" '+sp+'/>':'')+'<path d="'+FR+'" stroke="#0A1628" stroke-width="3" stroke-linecap="round"/><path d="'+FR+'" stroke="#F5C840" stroke-width="1.5" stroke-linecap="round"/></g>';
  /* small push arrow beside the hands */
  var PA='M153.5 68L153.5 78.5M150.1 75.2L153.5 78.8L156.9 75.2';
  o+='<g><path d="'+PA+'" stroke="#0A1628" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".7"/><path d="'+PA+'" stroke="#F5C840" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'+(mv?'<animateTransform attributeName="transform" type="translate" values="0 -1.2;0 2.2;0 -1.2" '+sp+'/>':'')+'</g>';
  /* depth card */
  var TX=173.75;
  o+='<rect x="150.5" y="4" width="46.5" height="34" rx="6" fill="#162440" stroke="#C09020" stroke-width=".8"/>';
  var dir=rtl?' direction="rtl" unicode-bidi="embed"':' direction="ltr"';
  o+='<text x="'+TX+'" y="16" text-anchor="middle" fill="#E6ECF6" font-family="'+FONT+'" font-size="'+(L==='ar'?6.6:7.4)+'" font-weight="700"'+dir+'>'+w('push')+'</text>';
  o+='<text x="'+TX+'" y="32" text-anchor="middle" fill="#F5C840" font-family="'+FONT+'" font-size="11" font-weight="800"'+dir+'>'+w('cm')+'</text>';
  /* rate chip */
  var cx=26, cy=27;
  o+='<circle cx="'+cx+'" cy="'+cy+'" r="23.5" fill="#162440" stroke="#C09020" stroke-width=".8"/>';
  o+='<circle cx="'+cx+'" cy="'+cy+'" r="20.8" stroke="#E0A828" stroke-width="1.5" stroke-dasharray="2.9 2.2">'+(mv?'<animate attributeName="stroke-opacity" values="1;.35;1" dur=".545s" repeatCount="indefinite"/>':'')+'</circle>';
  o+='<text x="'+cx+'" y="'+(cy+.6)+'" text-anchor="middle" fill="#F0F4FF" font-family="'+FONT+'" font-size="8.6" font-weight="800" direction="ltr">100-120</text>';
  o+='<text x="'+cx+'" y="'+(cy+9.8)+'" text-anchor="middle" fill="#E6ECF6" font-family="'+FONT+'" font-size="7.2" font-weight="600"'+(rtl?' direction="rtl"':'')+'>'+w('min')+'</text>';
  o+='<text x="196" y="127.4" text-anchor="end" fill="#E6ECF6" fill-opacity=".62" font-family="'+FONT+'" font-size="5" direction="ltr">© SH✡MER 3Shamrocks</text>';
  return o+'</g>';
}
if(typeof module!=='undefined') module.exports=scFF4;
