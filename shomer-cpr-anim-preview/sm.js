/* SH✡MER first-aid illustration language "Night watch" (c) 2026 3Shamrocks Studio / Dave Markovich.
   Faceless navy figures, rim-lit from the top left; the one thing to do is always gold;
   a gold signal ring (the map's pulse) marks the exact spot. */
var SM_DEFS='<defs>'
 +'<radialGradient id="smBg" cx="40%" cy="45%" r="75%"><stop offset="0" stop-color="#243460"/><stop offset=".5" stop-color="#101E34"/><stop offset="1" stop-color="#060F1E"/></radialGradient>'
 +'<linearGradient id="smBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E4070"/><stop offset=".55" stop-color="#1C2C4E"/><stop offset="1" stop-color="#101E34"/></linearGradient>'
 +'<linearGradient id="smArm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8392AB"/><stop offset=".4" stop-color="#5C6B82"/><stop offset="1" stop-color="#1C2C4E"/></linearGradient>'
 +'<linearGradient id="smPat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5C6B82"/><stop offset=".22" stop-color="#2E4070"/><stop offset="1" stop-color="#162440"/></linearGradient>'
 +'<radialGradient id="smHead" cx="32%" cy="28%" r="78%"><stop offset="0" stop-color="#B6C2D6"/><stop offset=".45" stop-color="#2E4070"/><stop offset="1" stop-color="#101E34"/></radialGradient>'
 +'<linearGradient id="smGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5C840"/><stop offset=".45" stop-color="#E0A828"/><stop offset="1" stop-color="#9A6C1A"/></linearGradient>'
 +'<linearGradient id="smRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5C840" stop-opacity=".95"/><stop offset="1" stop-color="#F5C840" stop-opacity="0"/></linearGradient>'
 +'<linearGradient id="smRimV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5C840" stop-opacity=".95"/><stop offset=".7" stop-color="#F5C840" stop-opacity=".15"/><stop offset="1" stop-color="#F5C840" stop-opacity="0"/></linearGradient>'
 +'<radialGradient id="smChestHi" cx="45%" cy="30%" r="60%"><stop offset="0" stop-color="#5C6B82" stop-opacity=".55"/><stop offset="1" stop-color="#5C6B82" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="smGlow"><stop offset="0" stop-color="#F5C840" stop-opacity=".75"/><stop offset="1" stop-color="#F5C840" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="smShadow"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
 +'</defs>';
function smL(){ try{ return gdLang(); }catch(e){ return (typeof SM_LANG!=='undefined'?SM_LANG:'en'); } }
function smU(k){ var L=smL(), U={min:{he:'בדקה',ar:'في الدقيقة',en:'a minute'},cm:{he:'ס״מ',ar:'سم',en:'cm'}}; return U[k][L]||U[k].en; }
var SM_F='font-family="Heebo,Inter,system-ui,sans-serif"';
var SM_P={
 bg:function(cx,cy){ var r='', a=[20,30,42,56,72,90]; for(var i=0;i<a.length;i++) r+='<circle cx="'+cx+'" cy="'+cy+'" r="'+a[i]+'"/>';
  return SM_DEFS+'<rect width="200" height="130" fill="url(#smBg)"/><g fill="none" stroke="#E0A828" stroke-opacity=".08" stroke-width=".6">'+r+'</g>'
   +'<ellipse cx="100" cy="117" rx="92" ry="6" fill="url(#smShadow)"/><path d="M4 117.5H196" stroke="#8392AB" stroke-opacity=".25" stroke-width=".7"/>'; },
 mark:'<text x="195" y="126.5" text-anchor="end" fill="#8392AB" fill-opacity=".8" '+SM_F+' font-size="5" direction="ltr">© SH✡MER 3Shamrocks</text>',
 /* rim light on a sphere: a soft gold crescent, top left */
 rimHead:function(cx,cy,r,op){ return '<path d="M'+(cx-r*.92)+' '+(cy+r*.1)+' A'+r+' '+r+' 0 0 1 '+(cx+r*.2)+' '+(cy-r*.98)+' A'+(r*1.05)+' '+(r*1.05)+' 0 0 0 '+(cx-r*.7)+' '+(cy-r*.05)+' Z" fill="url(#smRim)" opacity="'+(op||1)+'"/>'; },
 patient:'<g><rect x="110" y="100" width="70" height="12.5" rx="6.2" fill="url(#smPat)"/><rect x="174" y="96.5" width="8" height="16" rx="4" fill="#243460"/>'
  +'<g class="sm-a sm-chest"><path d="M44 113V101Q44 93 55 92.5L104 93Q114 94 114 102V113Z" fill="url(#smPat)"/><path d="M52 93.4L104 93.9" stroke="#B6C2D6" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/></g>'
  +'<path d="M52 105.5Q76 104 100 106.5" stroke="#2E4070" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M52 104Q76 102.6 100 105" stroke="#8392AB" stroke-opacity=".45" stroke-width=".8" stroke-linecap="round" fill="none"/>'
  +'<path d="M36 99.5L46 98.5V107.5L36 107Z" fill="#1C2C4E"/><circle cx="30" cy="103.5" r="9.5" fill="url(#smHead)"/>'
  +'<path d="M24 95.8A9.5 9.5 0 0 1 31 94" stroke="#B6C2D6" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round" fill="none"/></g>',
 rescuer:function(){ return '<path d="M58 84Q54 104 60 113H102Q107 104 103 84Z" fill="#162440"/>'
  +'<g class="sm-a sm-push">'
  +'<path d="M75 39Q76 33 77 30H84Q85 34 86 39Z" fill="#162440"/>'
  +'<path d="M59 50Q60 40 71 38H89Q100 40 101 50L102 62Q101 78 99 91H61Q59 78 58 62Z" fill="url(#smBody)"/>'
  +'<path d="M59 50Q60 40 71 38H89Q100 40 101 50L102 62Q101 78 99 91H61Q59 78 58 62Z" fill="url(#smChestHi)"/>'
  +'<path d="M58.3 72Q58 62 58.6 52Q60 40.8 71 38.7H88" fill="none" stroke="url(#smRimV)" stroke-width="1.5" stroke-linecap="round"/>'
  +'<circle cx="80.5" cy="24" r="10" fill="url(#smHead)"/>'+SM_P.rimHead(80.5,24,10)
  /* arms from the shoulders, elbows locked, meeting over the lower breastbone */
  +'<g fill="none" stroke-linecap="round"><path d="M62.5 47L76.5 86" stroke="#0A1628" stroke-width="10" stroke-opacity=".45"/><path d="M97.5 47L83.5 86" stroke="#0A1628" stroke-width="10" stroke-opacity=".45"/>'
  +'<path d="M62.5 47L76.5 86" stroke="url(#smArm)" stroke-width="7.6"/><path d="M97.5 47L83.5 86" stroke="url(#smArm)" stroke-width="7.6"/>'
  +'<path d="M60 48.5L73.8 85.5" stroke="#F5C840" stroke-opacity=".7" stroke-width=".9"/></g>'
  +'<ellipse cx="80" cy="91.2" rx="10.5" ry="3.6" fill="#9A6C1A"/><rect x="70.5" y="83.5" width="19" height="8" rx="4" fill="url(#smGold)"/>'
  +'<path d="M73 85.2H87" stroke="#E6ECF6" stroke-opacity=".9" stroke-width="1" stroke-linecap="round"/>'
  +'<path d="M75.5 87.2V90M78.5 87.2V90.2M81.5 87.2V90.2M84.5 87.2V90" stroke="#9A6C1A" stroke-opacity=".8" stroke-width=".8" stroke-linecap="round"/></g>'; },
 ring:function(cx,cy){ return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="16" ry="5" fill="url(#smGlow)" class="sm-a sm-glow"/>'
  +'<ellipse cx="'+cx+'" cy="'+cy+'" rx="8" ry="2.4" fill="none" stroke="#F5C840" stroke-width="1.1" class="sm-a sm-ring"/>'
  +'<ellipse cx="'+cx+'" cy="'+cy+'" rx="8" ry="2.4" fill="none" stroke="#F5C840" stroke-width=".9" class="sm-a sm-ring sm-ring2"/>'; },
 depth:function(){ return '<path d="M121 81H129M121 91H129" stroke="#E0A828" stroke-width="1.4" stroke-linecap="round"/>'
  +'<path d="M125 82.5V89.5" stroke="#E0A828" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="1.5 1.6" class="sm-a sm-dash"/>'
  +'<g text-anchor="middle" '+SM_F+'><text x="145" y="86" fill="#F0F4FF" font-weight="700" font-size="9" direction="ltr">5-6</text>'
  +'<text x="145" y="94.5" fill="#C8D4E8" font-weight="500" font-size="6.5">'+smU('cm')+'</text></g>'; },
 rate:function(){ return '<g text-anchor="middle" '+SM_F+'><circle cx="160" cy="13" r="3.2" fill="#E8182C" class="sm-a sm-beat"/>'
  +'<text x="160" y="30" fill="#F5C840" font-weight="800" font-size="14" direction="ltr">100-120</text>'
  +'<text x="160" y="41" fill="#C8D4E8" font-weight="500" font-size="7.5">'+smU('min')+'</text></g>'; }
};
/* step 4: push hard and fast */
function smCprPush(){ return '<g stroke="none" fill="none">'+SM_P.bg(80,91)+SM_P.rescuer()+SM_P.patient+SM_P.ring(80,93.4)+SM_P.depth()+SM_P.rate()+SM_P.mark+'</g>'; }
var SM_CSS='.gd-art-svg .sm-a{transform-box:fill-box;}'
 +'.gd-art-svg .sm-push{transform-origin:50% 100%;animation:smPush .545s cubic-bezier(.4,0,.2,1) infinite;}'
 +'.gd-art-svg .sm-chest{transform-origin:50% 100%;animation:smChest .545s cubic-bezier(.4,0,.2,1) infinite;}'
 +'.gd-art-svg .sm-ring{transform-origin:50% 50%;animation:smRing .545s ease-out infinite;}'
 +'.gd-art-svg .sm-ring2{animation-delay:.09s;}'
 +'.gd-art-svg .sm-glow{transform-origin:50% 50%;animation:smGlow .545s ease-out infinite;}'
 +'.gd-art-svg .sm-beat{transform-origin:50% 50%;animation:smBeat .545s ease-out infinite;}'
 +'@keyframes smPush{0%,100%{transform:translateY(0)}38%{transform:translateY(3.4px)}}'
 +'@keyframes smChest{0%,100%{transform:scaleY(1)}38%{transform:scaleY(.84)}}'
 +'@keyframes smRing{0%,30%{transform:scale(1);opacity:0}38%{opacity:.95}100%{transform:scale(2.6);opacity:0}}'
 +'@keyframes smGlow{0%,25%{opacity:.25}40%{opacity:1}100%{opacity:.25}}'
 +'@keyframes smBeat{0%,30%{transform:scale(.7);opacity:.5}38%{transform:scale(1.25);opacity:1}100%{transform:scale(.7);opacity:.5}}'
 +'@media (prefers-reduced-motion:reduce){.gd-art-svg .sm-a{animation:none!important;}.gd-art-svg .sm-ring{opacity:.6;}}';
if(typeof module!=='undefined') module.exports={smCprPush:smCprPush,SM_CSS:SM_CSS};
