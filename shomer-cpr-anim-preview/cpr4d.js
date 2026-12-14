/* SH✡MER CPR step 4: chest compressions. Art: original Adobe Firefly Image 5 generation (14 Dec 2026, text prompt only, no reference image), background recoloured to SH✡MER navy; compression frames, labels and motion made by hand. (c) 2026 3Shamrocks Studio / Dave Markovich */
var F7_W={push:{he:'לחצו לעומק',ar:'اضغط بعمق',en:'Push down'},cm:{he:'5-6 ס״מ',ar:'5-6 سم',en:'5-6 cm'},min:{he:'בדקה',ar:'في الدقيقة',en:'a minute'},mid:{he:['מרכז','החזה'],ar:['وسط','الصدر'],en:['Center','of chest']},rise:{he:'תנו לחזה לעלות עד הסוף',ar:'دع الصدر يرتفع بالكامل',en:'Let chest rise fully'}};
var F7_IMG=(typeof window!=='undefined'&&window.SHOMER_CPR_IMG)||'img/cpr/step4d.webp';
var F7_SPR=(typeof window!=='undefined'&&window.SHOMER_CPR_SPR)||'img/cpr/step4d-sprite.webp';
var F7_N=0;
function scFF4d(L,mv){
  var w=function(k){return F7_W[k][L]||F7_W[k].en;}, rtl=(L==='he'||L==='ar');
  var dir=rtl?' direction="rtl" unicode-bidi="embed"':' direction="ltr"';
  var FONT='Heebo,Assistant,Arial,sans-serif';
  var sp='calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" keyTimes="0;.38;1" dur=".545s" repeatCount="indefinite"';
  var o='<g fill="none" stroke="none" stroke-width="1">';
  o+='<rect x="0" y="0" width="200" height="130" fill="#0A1628"/>';
  o+='<image href="'+F7_IMG+'" x="0" y="0" width="200" height="130" preserveAspectRatio="none"/>';
  /* compression frames: her upper body goes down with locked arms, his chest gives under her hands */
  var SX=112.917, SY=2.917, SW=53.333, SH=113.75, CH=114.5833, GU=.4167, NF=6, id='f7c'+(F7_N++);
  var seq=[0,1,2,4,5,5,4,4,3,2,1,0], ys=[], kt=[];
  for(var i=0;i<seq.length;i++){ys.push((-seq[i]*CH-GU).toFixed(3));kt.push((i/seq.length).toFixed(4));}
  /* soft edges so the frames melt into the still picture */
  o+='<defs><linearGradient id="'+id+'h"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".03" stop-color="#fff"/><stop offset=".97" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  o+='<linearGradient id="'+id+'v" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".023" stop-color="#fff"/><stop offset=".977" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  o+='<mask id="'+id+'mh" maskUnits="userSpaceOnUse" x="'+SX+'" y="'+SY+'" width="'+SW+'" height="'+SH+'"><rect x="'+SX+'" y="'+SY+'" width="'+SW+'" height="'+SH+'" fill="url(#'+id+'h)"/></mask>';
  o+='<mask id="'+id+'mv" maskUnits="userSpaceOnUse" x="'+SX+'" y="'+SY+'" width="'+SW+'" height="'+SH+'"><rect x="'+SX+'" y="'+SY+'" width="'+SW+'" height="'+SH+'" fill="url(#'+id+'v)"/></mask></defs>';
  o+='<g mask="url(#'+id+'mh)"><g mask="url(#'+id+'mv)">';
  o+='<svg x="'+SX+'" y="'+SY+'" width="'+SW+'" height="'+SH+'" viewBox="0 0 '+SW+' '+SH+'" overflow="hidden">';
  o+='<image href="'+F7_SPR+'" x="0" y="'+(-GU)+'" width="'+SW+'" height="'+(CH*NF)+'" preserveAspectRatio="none">';
  if(mv) o+='<animate attributeName="y" calcMode="discrete" values="'+ys.join(';')+'" keyTimes="'+kt.join(';')+'" dur=".545s" repeatCount="indefinite"/>';
  o+='</image></svg></g></g>';
  /* target ring around her hands, rides down with them */
  var HX=141.5, HY=91, DP=5.56;
  o+='<g>'+(mv?'<animateTransform attributeName="transform" type="translate" values="0 0;0 '+DP+';0 0" '+sp+'/>':'');
  o+='<ellipse cx="'+HX+'" cy="'+HY+'" rx="12" ry="4.2" stroke="#0A1628" stroke-width="2.2" stroke-opacity=".5"/><ellipse cx="'+HX+'" cy="'+HY+'" rx="12" ry="4.2" stroke="#F5C840" stroke-width="1.1"/></g>';
  /* centre-of-chest label, right beside the hands, short pointer */
  var mid=F7_W.mid[L]||F7_W.mid.en, MX=153, MY=60, MW=44, MH=19;
  o+='<path d="M'+(MX+8)+' '+(MY+MH)+'L'+(HX+9.6)+' '+(HY-2.4)+'" stroke="#0A1628" stroke-width="2.6" stroke-linecap="round" stroke-opacity=".8"/><path d="M'+(MX+8)+' '+(MY+MH)+'L'+(HX+9.6)+' '+(HY-2.4)+'" stroke="#F5C840" stroke-width="1" stroke-linecap="round"/>';
  o+='<rect x="'+MX+'" y="'+MY+'" width="'+MW+'" height="'+MH+'" rx="5" fill="#162440" stroke="#C09020" stroke-width=".7"/>';
  o+='<text text-anchor="middle" fill="#E6ECF6" font-family="'+FONT+'" font-size="7.2" font-weight="700"'+dir+'><tspan x="'+(MX+MW/2)+'" y="'+(MY+8)+'">'+mid[0]+'</tspan><tspan x="'+(MX+MW/2)+'" y="'+(MY+15.6)+'">'+mid[1]+'</tspan></text>';
  /* push arrow beside her hands, clear of her arms */
  var PA='M123.6 70L123.6 84M120 80.5L123.6 84.3L127.2 80.5';
  o+='<g>'+(mv?'<animateTransform attributeName="transform" type="translate" values="0 0;0 '+DP+';0 0" '+sp+'/>':'')+'<path d="'+PA+'" stroke="#0A1628" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".85"/><path d="'+PA+'" stroke="#F0F4FF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g>';
  /* depth card */
  var TX=79;
  o+='<rect x="48" y="3" width="62" height="37" rx="6" fill="#162440" stroke="#C09020" stroke-width=".8"/>';
  o+='<text x="'+TX+'" y="16.2" text-anchor="middle" fill="#E6ECF6" font-family="'+FONT+'" font-size="'+(L==='ar'?7.6:8.4)+'" font-weight="700"'+dir+'>'+w('push')+'</text>';
  o+='<text x="'+TX+'" y="34" text-anchor="middle" fill="#F5C840" font-family="'+FONT+'" font-size="13" font-weight="800"'+dir+'>'+w('cm')+'</text>';
  /* let the chest rise: lights up on the way up */
  o+='<g>'+(mv?'<animate attributeName="opacity" values=".45;.45;1;.45" keyTimes="0;.38;.6;1" dur=".545s" repeatCount="indefinite"/>':'');
  o+='<rect x="3" y="51" width="107" height="13" rx="6.5" fill="#162440" stroke="#C09020" stroke-width=".7"/>';
  var UA=rtl?'M102 60.6L102 54.4M99.6 56.8L102 54.1L104.4 56.8':'M11 60.6L11 54.4M8.6 56.8L11 54.1L13.4 56.8';
  o+='<path d="'+UA+'" stroke="#F5C840" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>';
  o+='<text x="'+(rtl?52:60)+'" y="59.9" text-anchor="middle" fill="#E6ECF6" font-family="'+FONT+'" font-size="'+(L==='ar'?6.6:7)+'" font-weight="700"'+dir+'>'+w('rise')+'</text></g>';
  /* rate chip */
  var cx=23.5, cy=25.5;
  o+='<circle cx="'+cx+'" cy="'+cy+'" r="22.5" fill="#162440" stroke="#C09020" stroke-width=".8"/>';
  o+='<circle cx="'+cx+'" cy="'+cy+'" r="19.9" stroke="#E0A828" stroke-width="1.6">'+(mv?'<animate attributeName="stroke-width" values="2.6;1.2;1.2;2.6" keyTimes="0;.3;.9;1" dur=".545s" repeatCount="indefinite"/>':'')+'</circle>';
  o+='<text x="'+cx+'" y="'+(cy+.6)+'" text-anchor="middle" fill="#F0F4FF" font-family="'+FONT+'" font-size="8.6" font-weight="800" direction="ltr">100-120</text>';
  o+='<text x="'+cx+'" y="'+(cy+9.8)+'" text-anchor="middle" fill="#E6ECF6" font-family="'+FONT+'" font-size="'+(L==='ar'?6:7.2)+'" font-weight="600"'+(rtl?' direction="rtl"':'')+'>'+w('min')+'</text>';
  o+='<text x="196" y="127.4" text-anchor="end" fill="#E6ECF6" fill-opacity=".72" stroke="#0A1628" stroke-width=".8" stroke-opacity=".6" paint-order="stroke" font-family="'+FONT+'" font-size="5" direction="ltr">© SH✡MER 3Shamrocks</text>';
  return o+'</g>';
}
if(typeof module!=='undefined') module.exports=scFF4d;
