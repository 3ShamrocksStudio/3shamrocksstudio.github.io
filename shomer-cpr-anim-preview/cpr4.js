/* SH✡MER CPR step 4: flat illustrated scene. (c) 3Shamrocks Studio / Dave Markovich */
var F4_W={push:{he:'לחיצה לעומק',ar:'اضغط بعمق',en:'Push down'},cm:{he:'5-6 ס״מ',ar:'5-6 سم',en:'5-6 cm'},min:{he:'בדקה',ar:'في الدقيقة',en:'a minute'}};
function f4w(k,L){return F4_W[k][L]||F4_W[k].en;}
function scFlat4(L,mv){
  L=L||'en';
  var INK='#0A1628', SW='.75';
  var S1='#F2C9A6', S1d='#DCA47F', S2='#C68B62', S2d='#A36E4A';
  var o='<g fill="none" stroke="none" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">';
  o+='<defs><linearGradient id="f4fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E6ECF6" stop-opacity="0"/><stop offset="1" stop-color="#E6ECF6"/></linearGradient>'
    +'<linearGradient id="f4top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6ECF6"/><stop offset="1" stop-color="#E6ECF6" stop-opacity="0"/></linearGradient></defs>';
  o+='<rect x="-2" y="-2" width="204" height="134" fill="#E6ECF6"/>';
  o+='<circle cx="96" cy="70" r="46" fill="#B6C2D6" fill-opacity=".35"/>';
  o+='<ellipse cx="110" cy="113" rx="96" ry="5" fill="#8392AB" fill-opacity=".3"/>';
  /* patient: body */
  var torso='M58 87C62 83.6 66 81.4 71 80.2C78 78.4 86 77.4 94 77.4C104 77.4 114 78.6 124 80.4C134 82 144 82.6 154 82.8L154 108.6H63C60 101 58.4 94 58 87Z';
  o+='<path d="M150 82.8C168 83.2 186 84 204 84.6V108.6H150Z" fill="#2E4070" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  o+='<path d="M150 86.6C168 87 186 87.6 204 88.2" stroke="#1C2C4E" stroke-width="1.6"/>';
  o+='<path d="M168 98C180 98.6 192 98.8 204 99" stroke="#1C2C4E" stroke-width=".8"/>';
  o+='<path d="'+torso+'" fill="#E0A828" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  o+='<path d="M64 103C92 105.6 124 106 154 105.6V108.6H63Z" fill="#C09020"/>';
  o+='<path d="M76 81C86 79 96 78.6 106 79.2" stroke="#F5C840" stroke-width="1.6"/>';
  o+='<path d="M154 82.8V108.6" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  /* collar */
  o+='<path d="M58.4 86.6C61.6 88.6 64 91.6 65.2 95.2" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  /* near arm along the side: sleeve, upper arm, forearm, hand */
  o+='<path d="M66 90.6C72 90.4 80 91.4 87 92.6L86.6 101.8C79 101.4 71 100.8 66.4 100.2C63.6 97 63.6 93 66 90.6Z" fill="#E0A828" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  o+='<path d="M87 93.2C95 94.4 103 95.6 110 96.4C118 97.2 126 97.6 134 97.8C138 97.9 142 98.4 144.6 99.6C147.6 101 147.8 103.4 145.4 104.2C142.4 105.2 138 104.6 134 104.2C126 103.8 118 103.4 110 103C102 102.6 94 102.2 86.6 101.8Z" fill="'+S1+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  o+='<path d="M106 99.4C108 99.8 110 100.6 111 101.6" stroke="'+S1d+'" stroke-width=".8"/>';
  o+='<path d="M140 99.4C141.6 100.6 141.8 102.2 141 103.4" stroke="'+S1d+'" stroke-width=".7"/>';
  o+='<path d="M90 100.4C100 101 110 101.6 120 102" stroke="'+S1d+'" stroke-width="1" stroke-opacity=".7"/>';
  /* patient: neck and head, tilted back to open the airway */
  o+='<path d="M52 79.6C55 82.4 58 84.8 61 86.6L64 104C58 104.6 52 103.4 47 100.6Z" fill="'+S1d+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  var head='M27 79C29 77.4 31 76.6 33.4 76C35 75.6 36.4 75.8 37.4 76.2C38.8 74.2 40.2 72.4 41.4 71.6C42.6 70.8 43.4 71.8 43 73.4C42.8 74 43.4 74.6 44.4 74.8C45.2 74.6 45.6 74.8 45.8 75.4C46.4 75.2 47.2 75.4 47.6 76C48.4 76.4 49.6 76.2 50.6 75.8C52.6 75.6 54 76.6 54.2 78.4C54.4 80 54.6 81.4 55.2 82.6C54.4 88 51.6 94.6 47.4 99.6C43 104.4 34 105.6 27.6 101.6C22 98 19.6 90.4 21.6 84.4C22.8 81.8 24.8 80 27 79Z';
  o+='<path d="'+head+'" fill="'+S1+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  o+='<path d="M27 79C24.8 80 22.8 81.8 21.6 84.4C19.6 90.4 22 98 27.6 101.6C32.4 104.6 38.6 104.8 43.4 103C40.8 101.8 39.4 99.8 39 97.6C40.6 97.8 42 97.4 43 96.6C39.2 96.2 37 93.6 36.6 90.6C35 91.4 33 91.2 31.8 90.2C32.8 89 33.2 87.6 33 86.2C31 86.4 29.2 85.6 28.4 84.2C29.6 83.4 30 82 29.8 80.6C28.8 80.6 27.8 80 27 79Z" fill="#1C2C4E" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  o+='<path d="M24.4 88C25.6 92 27.6 95.4 30.6 97.8" stroke="#2E4070" stroke-width="1"/>';
  /* ear */
  o+='<path d="M40.4 89.6C41.8 87.8 44.6 87.8 45.8 89.8C47 91.8 46.2 94.6 44 95.4C42.6 95.8 41.4 95.4 40.8 94.4" fill="'+S1+'" stroke="'+INK+'" stroke-width="'+SW+'"/><path d="M42.6 90.6C44 90.4 44.8 91.6 44.2 92.8" stroke="'+INK+'" stroke-width=".55"/>';
  /* face: closed eye, brow, cheek */
  o+='<path d="M34.6 78.8C35.6 80 37.2 80.2 38.4 79.4" stroke="'+INK+'" stroke-width=".65"/>';
  o+='<path d="M33 77.6C34.2 77 35.4 77 36.4 77.4" stroke="'+INK+'" stroke-width=".55"/>';
  o+='<path d="M44.6 77.4C45.2 77.8 45.8 78 46.4 77.8" stroke="'+INK+'" stroke-width=".5"/>';
  o+='<ellipse cx="41.4" cy="82.4" rx="2.6" ry="1.6" fill="#E8182C" fill-opacity=".12"/>';
  /* rescuer: straight arms from above */
  var armL='M86 -4L97.4 -4L99 62.6L90.6 62.6Z', armR='M104 -4L116 -4L106.6 63L98.6 63Z';
  var hands='';
  hands+='<path d="'+armL+'" fill="'+S2+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  hands+='<path d="M93 10L94.6 58" stroke="'+S2d+'" stroke-width="1.6" stroke-opacity=".7"/>';
  hands+='<path d="'+armR+'" fill="'+S2+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  hands+='<path d="M110.4 10L103.8 58" stroke="'+S2d+'" stroke-width="1.6" stroke-opacity=".7"/>';
  /* sleeves */
  hands+='<path d="M84.6 -4H98.4L98.8 14.6C94 15.6 89.6 15.4 85.6 14.2Z" fill="#243460" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  hands+='<path d="M103 -4H117.4L114.4 14.6C110 15.6 106 15.4 101.8 14.2Z" fill="#243460" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  /* lower hand (in shadow): palm on the chest, thumb flat, fingers reaching toward the viewer */
  hands+='<path d="M89.6 61.4C86.4 64.6 84.4 69 84.6 73.6L107.4 74.4C108.2 70 107.4 65 105.4 61.6Z" fill="'+S2d+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  hands+='<path d="M86.6 67C84 68.6 81.6 71 80.4 73.8C79.8 75.4 81 76.4 82.4 75.6C84 74.6 85.6 73 86.8 71.4Z" fill="'+S2d+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  var lf=[[87.4,82.2],[92.6,83.6],[98,83.6],[103.4,82.4]];
  for(var j=0;j<4;j++){ var lx=lf[j][0], ly=lf[j][1];
    hands+='<path d="M'+(lx-2.1)+' 72C'+(lx-2.3)+' '+(ly-4)+' '+(lx-1.8)+' '+(ly-.4)+' '+lx+' '+ly+'C'+(lx+1.8)+' '+(ly-.4)+' '+(lx+2.3)+' '+(ly-4)+' '+(lx+2.1)+' 72Z" fill="'+S2d+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
    hands+='<path d="M'+(lx-1)+' '+(ly-2.2)+'C'+(lx-.4)+' '+(ly-1.2)+' '+(lx+.4)+' '+(ly-1.2)+' '+(lx+1)+' '+(ly-2.2)+'" stroke="'+INK+'" stroke-opacity=".5" stroke-width=".4"/>'; }
  /* top hand: back of the hand with knuckles, fingers curled down between the lower fingers */
  hands+='<path d="M90.6 59.6C87.6 62.6 86 66.4 86.2 70.4L108.8 70.8C109 66.6 107.6 62.6 105 59.6C100.4 58.6 95.2 58.6 90.6 59.6Z" fill="'+S2+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  var tf=[[89.8,79.6],[95,80.4],[100.2,80.2],[105.2,78.8]];
  for(var k=0;k<4;k++){ var tx=tf[k][0], ty=tf[k][1];
    hands+='<path d="M'+(tx-2.4)+' 69.4C'+(tx-2.8)+' '+(ty-3.6)+' '+(tx-2)+' '+(ty-.2)+' '+tx+' '+ty+'C'+(tx+2)+' '+(ty-.2)+' '+(tx+2.8)+' '+(ty-3.6)+' '+(tx+2.4)+' 69.4Z" fill="'+S2+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
    hands+='<path d="M'+(tx-1.6)+' '+(ty-5.4)+'C'+(tx-.6)+' '+(ty-4.6)+' '+(tx+.6)+' '+(ty-4.6)+' '+(tx+1.6)+' '+(ty-5.4)+'" stroke="'+S2d+'" stroke-width=".55"/>';
    hands+='<ellipse cx="'+tx+'" cy="'+(ty-1.6)+'" rx="1.1" ry="1.3" fill="#F0F4FF" fill-opacity=".55" stroke="'+INK+'" stroke-opacity=".45" stroke-width=".35"/>'; }
  /* knuckle bumps and tendons */
  hands+='<path d="M88 69.4Q89.8 67.6 91.8 69.2Q94 67.6 96.8 69.2Q99.6 67.6 102 69.2Q104.4 67.8 106.6 69.4" stroke="'+S2d+'" stroke-width=".7"/>';
  hands+='<path d="M95.4 61.2L93.4 66.8M98.4 61L98.2 66.6M101.2 61.2L102.8 66.8" stroke="'+S2d+'" stroke-width=".5" stroke-opacity=".8"/>';
  hands+='<path d="M89.6 64.6C94.4 63 100.4 63 105.4 64.4" stroke="#F0F4FF" stroke-opacity=".35" stroke-width="1.1"/>';
  /* thumb of the top hand along its side */
  hands+='<path d="M106.2 62.4C109.4 63.4 112 65.8 112.8 68.8C113.2 70.6 111.8 71.6 110.2 70.8C108.6 70 107.4 68.4 106.6 66.8Z" fill="'+S2+'" stroke="'+INK+'" stroke-width="'+SW+'"/>';
  hands+='<path d="M110.6 68.6C111.4 69.2 111.8 69.8 111.8 70.4" stroke="'+INK+'" stroke-opacity=".5" stroke-width=".4"/>';
  /* contact glow on the centre of the chest */
  o+='<path d="M82 78.4C90 76.6 104 76.6 112 78.6" stroke="#F5C840" stroke-width="1.6" stroke-linecap="round"/>';
  hands='<g transform="translate(97 78) scale(1.22) translate(-97 -81)">'+hands+'</g>';
  var dy=2.2;
  o+='<g>'+hands+(mv?'<animateTransform attributeName="transform" type="translate" values="0 0;0 '+dy+';0 0" keyTimes="0;.38;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".545s" repeatCount="indefinite"/>':'')+'</g>';
  /* top fade so the arms come out of the frame softly */
  o+='<rect x="-2" y="-2" width="204" height="10" fill="url(#f4top)"/>';
  o+='<rect x="168" y="70" width="34" height="50" fill="url(#f4fade)"/>';
  /* depth callout */
  var rtl=(L!=='en');
  o+='<rect x="128" y="12" width="60" height="30" rx="5" fill="#0A1628"/>';
  o+='<text x="158" y="23" text-anchor="middle" fill="#E6ECF6" font-family="Heebo,Assistant,Arial,sans-serif" font-size="6.4" font-weight="600">'+f4w('push',L)+'</text>';
  o+='<text x="158" y="36" text-anchor="middle" fill="#F5C840" font-family="Heebo,Assistant,Arial,sans-serif" font-size="10.5" font-weight="800"'+(rtl?' direction="rtl" unicode-bidi="embed"':' direction="ltr"')+'>'+f4w('cm',L)+'</text>';
  o+='<path d="M124 42V58M118.6 53.4L124 60L129.4 53.4" stroke="#0A1628" stroke-width="3.2"/>';
  o+='<path d="M124 42V58M118.6 53.4L124 60L129.4 53.4" stroke="#F0F4FF" stroke-width="1.4"/>';
  /* rate chip */
  o+='<circle cx="36" cy="38" r="20" fill="#F0F4FF" stroke="#2E4070" stroke-width="1.6"/>';
  o+='<circle cx="36" cy="38" r="20" stroke="#E0A828" stroke-width="1.6" stroke-dasharray="3 3"'+(mv?'><animate attributeName="stroke-opacity" values="1;.2;1" keyTimes="0;.38;1" dur=".545s" repeatCount="indefinite"/></circle>':'/>');
  o+='<circle cx="36" cy="26.4" r="2.2" fill="#E8182C">'+(mv?'<animate attributeName="r" values="2.8;1.4;2.8" keyTimes="0;.38;1" dur=".545s" repeatCount="indefinite"/>':'')+'</circle>';
  o+='<text x="36" y="41.6" text-anchor="middle" fill="#0A1628" font-family="Heebo,Assistant,Arial,sans-serif" font-size="9.4" font-weight="800" direction="ltr">100-120</text>';
  o+='<text x="36" y="49.4" text-anchor="middle" fill="#5C6B82" font-family="Heebo,Assistant,Arial,sans-serif" font-size="5.4" font-weight="600">'+f4w('min',L)+'</text>';
  o+='<text x="196" y="126" text-anchor="end" fill="#8392AB" font-family="Heebo,Assistant,Arial,sans-serif" font-size="4.4" direction="ltr">© SH✡MER 3Shamrocks</text>';
  return o+'</g>';
}
if(typeof module!=='undefined') module.exports=scFlat4;
