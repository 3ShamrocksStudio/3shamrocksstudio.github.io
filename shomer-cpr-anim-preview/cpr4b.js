/* SH✡MER CPR step 4: illustrated scene, detailed people. (c) 3Shamrocks Studio / Dave Markovich */
var F5_W={push:{he:'לחיצה לעומק',ar:'اضغط بعمق',en:'Push down'},cm:{he:'5-6 ס״מ',ar:'5-6 سم',en:'5-6 cm'},min:{he:'בדקה',ar:'في الدقيقة',en:'a minute'}};
function scFlat4(L,mv){
  var w=function(k){return F5_W[k][L]||F5_W[k].en;}, rtl=(L==='he'||L==='ar');
  var INK='#0A1628', SW='1.5';
  var S1='#F2C9A6',S1d='#DCA47F', S2='#C68B62',S2d='#A36E4A',S2h='#D9A47E',S2x='#8E5C3C', HR='#2B1E17', HR2='#4A3426';
  var u=0;
  function F(d,c,x){return '<path d="'+d+'" fill="'+c+'"'+(x||'')+'/>';}
  function O(d,sw){return '<path d="'+d+'" fill="none" stroke="'+INK+'" stroke-width="'+(sw||SW)+'" stroke-linejoin="round" stroke-linecap="round"/>';}
  function L2(d,c,sw,op){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round"'+(op?' stroke-opacity="'+op+'"':'')+'/>';}
  function SH(d,base,shades,sw){ var id='f5c'+(u++);
    return '<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>'+F(d,base)+'<g clip-path="url(#'+id+')">'+shades+'</g>'+O(d,sw); }
  function anim(dy){return mv?'<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 '+dy+';0 0" keyTimes="0;.38;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".545s" repeatCount="indefinite"/>':'';}
  var o='<g fill="none" stroke="none" stroke-width="1" transform="scale(.5)">';
  o+='<defs><radialGradient id="f5glow"><stop offset="0" stop-color="#F5C840" stop-opacity=".8"/><stop offset="1" stop-color="#F5C840" stop-opacity="0"/></radialGradient></defs>';
  o+='<rect width="400" height="260" fill="#E6ECF6"/>';
  o+='<circle cx="150" cy="110" r="100" fill="#B6C2D6" fill-opacity=".42"/>';
  o+='<ellipse cx="210" cy="212" rx="196" ry="11" fill="#B6C2D6" fill-opacity=".8"/>';

  /* ===== RESCUER (drawn in its own space, hands at 205,164; placed with the heel of the hand on the breastbone) ===== */
  var R='translate(146 158) scale(.94) translate(-205 -164)';
  /* kneeling legs, behind the patient */
  var pants='M166 120C190 116 222 116 246 120C254 146 264 178 272 212L236 212C230 190 220 170 210 151L202 151C192 170 182 190 176 212L138 212C146 178 156 146 166 120Z';
  var legs=SH(pants,'#1C2C4E',F('M206 151C196 168 186 188 180 212L194 212C198 192 204 172 208 151Z','#101E34')+F('M246 120C254 146 264 178 272 212L254 212C248 180 240 150 232 122Z','#101E34')+F('M166 120L246 120L246 133C222 129 190 129 166 133Z','#101E34')+L2('M184 140C180 152 174 164 168 176M228 140C232 152 238 164 244 176','#2E4070',2,.8));
  legs+=L2('M168 131C190 135 222 135 244 131',INK,1.4);
  /* upper body */
  var up='';
  up+=SH('M196 36L214 36L215 58L195 58Z',S2,F('M196 36L214 36L214 47C208 51 202 51 196 47Z',S2x,' fill-opacity=".7"'));
  var torso='M170 132C168 112 164 92 158 74C155 64 162 57 174 54C184 51 194 50 205 50C216 50 226 51 236 54C248 57 255 64 252 74C246 92 242 112 240 132C220 136 190 136 170 132Z';
  up+=SH(torso,'#243460',
     F('M205 50C216 50 236 52 250 60C246 92 242 112 240 140L205 140Z','#1C2C4E')
    +F('M150 60C160 80 166 108 170 140L156 140Z','#101E34',' fill-opacity=".6"')
    +F('M176 96C190 104 220 104 234 96L232 112C220 118 190 118 178 112Z','#101E34',' fill-opacity=".45"')
    +L2('M170 64C176 72 182 82 186 96','#2E4070',4,.9)+L2('M200 70C200 84 201 100 202 116','#2E4070',2,.6)
    +L2('M178 124C190 128 220 128 232 124','#101E34',1.6,.9));
  up+=F('M193 51C197 60 201 64 205 66C209 64 213 60 217 51C213 49 197 49 193 51Z',S2x,' fill-opacity=".8"')+O('M193 51C197 60 201 64 205 66C209 64 213 60 217 51',1.3);
  up+=L2('M190 52C195 63 200 68 205 70C210 68 215 63 220 52','#2E4070',2.2);
  /* head, looking down at the hands */
  up+=F('M189 24C184 22 182 28 184 33C185 36 188 37 190 35ZM221 24C226 22 228 28 226 33C225 36 222 37 220 35Z',S2)+O('M189 24C184 22 182 28 184 33C185 36 188 37 190 35',1.3)+O('M221 24C226 22 228 28 226 33C225 36 222 37 220 35',1.3);
  up+=L2('M186.5 27C186 30 187 32 188.5 33',S2d,1)+L2('M223.5 27C224 30 223 32 221.5 33',S2d,1);
  var face='M189 18C188 30 191 40 197 45C200 47.5 203 48.6 205 48.6C207 48.6 210 47.5 213 45C219 40 222 30 221 18C220 10 213 6 205 6C197 6 190 10 189 18Z';
  up+=SH(face,S2,F('M205 6C214 6 221 11 221 20C222 31 219 40 213 45C210 47.5 207 48.6 205 48.6L205 36C207 30 208 22 205 6Z',S2d,' fill-opacity=".55"')+F('M190 38C196 46 214 46 220 38L222 50L188 50Z',S2x,' fill-opacity=".35"')+L2('M193 14C196 11 200 10 204 10','#D9A47E',1.6,.8));
  var hair='M187.5 23C185 12 191 3 202 1.4C214 0 224 6 223 18C223 21 222.4 23 221.6 24.6C220.6 19 217 15.6 212 15C207 14.4 203 16.4 198 15.8C194 15.4 191 17 189.4 21Z';
  up+=SH(hair,HR,F('M196 2C204 1 214 3 218 8C212 6 204 6 198 9Z',HR2)+L2('M200 6C204 5 209 5 213 7','#6B4C38',1.2,.8)+L2('M193 11C197 9 201 8.4 205 9','#6B4C38',1.1,.7));
  /* focused brows, eyes looking down */
  up+=L2('M194.4 22C196.6 21 199.6 21.4 201.8 23.2',HR,1.8)+L2('M208.2 23.2C210.4 21.4 213.4 21 215.6 22',HR,1.8);
  up+=F('M195.2 27.6C197 27.2 199.2 27.2 200.8 27.6C199.6 29.6 196.6 29.6 195.2 27.6Z','#F0F4FF')+'<circle cx="198.2" cy="28.7" r="1.25" fill="'+INK+'"/>'+O('M194.6 27.9C196.6 26.6 199.6 26.6 201.4 27.9',1.7)+L2('M195.4 26.2C197.2 25.4 199.4 25.4 200.8 26','#8E5C3C',.9,.8);
  up+=F('M209.2 27.6C210.8 27.2 213 27.2 214.8 27.6C213.4 29.6 210.4 29.6 209.2 27.6Z','#F0F4FF')+'<circle cx="211.8" cy="28.7" r="1.25" fill="'+INK+'"/>'+O('M208.6 27.9C210.4 26.6 213.4 26.6 215.4 27.9',1.7)+L2('M209.2 26C210.6 25.4 212.8 25.4 214.6 26.2','#8E5C3C',.9,.8);
  up+=F('M205 26L203.4 34.6C204.6 36 206.6 36 207.6 34.8C207 31.8 206 28.6 205 26Z',S2d,' fill-opacity=".6"')+O('M205.6 27L207.6 34.6C206.4 36 204.2 36 203 35',1.2);
  up+=O('M201.6 40.8C203.8 41.4 206.2 41.4 208.4 40.8',1.3)+L2('M202.8 43C204.4 43.6 205.8 43.6 207.2 43',S2d,1);
  /* arms */
  var arms='';
  var aL='M160.6 67.3L179.4 60.7L205.1 145.9L192.9 150.1Z', aR='M249.4 67.3L230.6 60.7L204.9 145.9L217.1 150.1Z';
  arms+=SH(aL,S2,F('M160.6 67.3L170 64L198 148L192.9 150.1Z',S2d)+L2('M176 80C182 100 190 124 197 142',S2h,2.2,.9));
  arms+=SH(aR,S2,F('M249.4 67.3L236 63L210 148L217.1 150.1Z',S2d)+L2('M232 82C228 100 220 124 213 142',S2h,1.6,.7));
  arms+=L2('M181 108C183.6 110.4 186.6 111 189.6 110M229 108C226.4 110.4 223.4 111 220.4 110',S2x,1.1,.8);
  var sL='M157 64C160 56 168 51 178 52L185 83C178 88 170 89 164 87Z', sR='M253 64C250 56 242 51 232 52L225 83C232 88 240 89 246 87Z';
  arms+=SH(sL,'#243460',F('M150 60L164 92L172 92L158 52Z','#101E34',' fill-opacity=".7"')+L2('M163 88C170 89 178 88 185 84','#2E4070',2)+L2('M164 60C168 57 172 56 176 56','#2E4070',2.4,.9));
  arms+=SH(sR,'#1C2C4E',F('M260 60L246 92L238 92L252 52Z','#101E34',' fill-opacity=".8"')+L2('M247 88C240 89 232 88 225 84','#2E4070',2));
  /* hands: heel of the lower hand on the breastbone, fingers laced and lifted */
  var hd='';
  hd+='<ellipse cx="205" cy="166" rx="24" ry="3.6" fill="#9A6C1A" fill-opacity=".55"/>';
  /* lower hand (palm down, mostly hidden): heel + lifted fingertips between the top fingers */
  hd+=SH('M191 156C190 160 191 164 194 166L216 166C219 164 220 160 219 156Z',S2d,'',1.3);
  var lf=[[190.6,166.6],[198.6,168.2],[205,168.6],[211.4,168.2],[219.4,166.6]];
  for(var i=0;i<lf.length;i++){var x=lf[i][0],y=lf[i][1];
    var d='M'+(x-2.5)+' 159C'+(x-2.8)+' '+(y-4)+' '+(x-2)+' '+(y-.3)+' '+x+' '+y+'C'+(x+2)+' '+(y-.3)+' '+(x+2.8)+' '+(y-4)+' '+(x+2.5)+' 159Z';
    hd+=F(d,S2x)+O(d,1.1);}
  /* top hand: back of the hand with a wrist break and knuckles */
  var th='M190 146.6C188 150.6 187.6 155.4 189 160.4L221 160.4C222.4 155.4 222 150.6 220 146.6C214 143.4 196 143.4 190 146.6Z';
  hd+=SH(th,S2,F('M189 155C199 158 211 158 221 155L222 162L188 162Z',S2d,' fill-opacity=".6"')+F('M205 144L222 146L222 162L205 162Z',S2d,' fill-opacity=".35"')+L2('M193 149.4C199 147.4 207 147.2 213 148.6',S2h,2.4,.95)+L2('M197.4 149L196.4 156.6M204 148.6L204 156.6M210.6 149L211.6 156.6',S2x,.9,.6),1.4);
  hd+=L2('M190.4 147.4C196 145.6 214 145.6 219.6 147.4',S2x,1.2,.8);
  /* knuckles */
  hd+=L2('M191 159.6Q193.8 157.6 196.8 159.4Q200 157.6 203.4 159.4Q206.6 157.6 210 159.4Q213.2 157.6 216.2 159.4Q218.4 158 220 159.6',S2x,1.1,.9);
  /* top fingers, short and curled down between the lower fingers */
  var tf=[[194.6,165.6],[201.8,166.6],[208.2,166.6],[215.4,165.6]];
  for(var k=0;k<tf.length;k++){var tx=tf[k][0],ty=tf[k][1];
    var dd='M'+(tx-3.1)+' 159.2C'+(tx-3.4)+' '+(ty-3.8)+' '+(tx-2.4)+' '+(ty-.2)+' '+tx+' '+ty+'C'+(tx+2.4)+' '+(ty-.2)+' '+(tx+3.4)+' '+(ty-3.8)+' '+(tx+3.1)+' 159.2Z';
    hd+=SH(dd,S2,F('M'+(tx-4)+' '+(ty-2.6)+'L'+(tx+4)+' '+(ty-2.6)+'L'+(tx+4)+' '+(ty+2)+'L'+(tx-4)+' '+(ty+2)+'Z',S2d,' fill-opacity=".55"'),1.2);
    hd+=L2('M'+(tx-1.5)+' '+(ty-3.4)+'C'+(tx-.5)+' '+(ty-2.8)+' '+(tx+.5)+' '+(ty-2.8)+' '+(tx+1.5)+' '+(ty-3.4),S2x,.8,.8);}
  /* thumbs: top thumb along the side, lower thumb tucked */
  hd+=SH('M220 149C225 150.4 229 154 229.8 158.4C230.2 161 228 162.4 225.8 161.2C223.2 159.8 221.4 157 220.2 154.4Z',S2,F('M219 156L231 156L231 163L219 163Z',S2d,' fill-opacity=".5"'),1.2);
  hd+=SH('M190.2 152C186.4 153.6 183.6 156.6 183 160.4C182.6 162.8 184.4 164 186.4 163C188.4 162 189.8 159.8 190.6 157.6Z',S2d,'',1.2);
  arms+='<g transform="translate(205 160) scale(1.18) translate(-205 -160)">'+hd+'</g>';
  var rescuerBack='<clipPath id="f5legclip"><rect x="100" y="0" width="300" height="185"/></clipPath><g transform="'+R+'"><g clip-path="url(#f5legclip)">'+legs+'</g>'+'<g>'+up+anim(4.4)+'</g></g>';
  var rescuerFront='<g transform="'+R+'"><g>'+arms+anim(4.4)+'</g></g>';

  /* ===== PATIENT ===== */
  var pt='';
  /* far leg (behind) and near leg, with shoes pointing up */
  var legFar='M246 164C266 165 290 167 312 170C330 172 346 174 360 175.4L362 194C340 194 300 193 250 192Z';
  pt+=SH(legFar,'#243460',F('M250 182L362 184L362 196L250 196Z','#1C2C4E'));
  pt+='<g transform="translate(366 186) scale(.72) translate(-366 -186)">'+SH('M354 176C356 164 362 156 370 156C377 156 380 162 378 170L372 186L354 186Z','#101E34',L2('M362 160C366 158 371 158 374 161','#2E4070',2),1.3)+'</g>';
  var legNear='M244 166C266 168 292 172 316 176C334 179 350 182 364 184L364 207C340 208 300 209 248 211Z';
  pt+=SH(legNear,'#2E4070',F('M248 196C290 198 330 198 364 197L364 212L248 212Z','#243460')+L2('M262 172C290 175 320 179 350 184','#3A4C80',2.4,.9)+L2('M300 186C304 190 306 196 306 204','#243460',1.4,.9));
  pt+='<g transform="translate(370 207) scale(.72) translate(-370 -207)">'+SH('M358 186C360 172 368 164 377 164C385 164 388 171 386 180L380 207L360 207Z','#101E34',L2('M367 168C371 166 376 166 380 169','#2E4070',2)+F('M358 200L382 200L380 208L358 208Z','#0A1628'),1.3)+'</g>';
  /* neck */
  pt+=SH('M84 198C86 186 91 178 96 175C101 172 107 172 112 175L114 200Z',S1,F('M84 188C94 190 104 190 114 186L114 202L84 202Z',S1d)+L2('M98 178C100 182 101 186 101 190',S1d,1.2,.8));
  /* torso: chest rise, waist, hip */
  var ptor='M100 186C102 175 112 169 124 165C132 161.6 139 158 146 157.4C156 156.8 164 159 172 162C184 166 196 168.6 208 168.6C220 168.4 230 164.6 240 164.4C244 164.4 248 165.4 250 167L252 212L98 212C97 202 98 194 100 186Z';
  pt+=SH(ptor,'#E0A828',
     F('M90 192C140 196 200 198 260 194L260 216L90 216Z','#C09020')
    +F('M100 186C104 177 110 172 118 168C114 180 112 196 112 212L98 212C97 202 98 194 100 186Z','#9A6C1A',' fill-opacity=".45"')
    +L2('M120 168C130 163 140 160 152 160C160 160 166 162 172 164.6','#F5C840',4.4,.95)
    +L2('M150 178C156 182 162 183 170 182M186 182C196 185 206 185 216 182','#C09020',1.6,.9)
    +F('M218 168C226 166 234 165 244 165L246 172C236 172 226 173 218 174Z','#C09020',' fill-opacity=".6"'));
  pt+=L2('M102 176C106 182 110 184 116 184','#9A6C1A',1.6);
  /* belt */
  pt+=F('M244 165.6L252 167L254 212L246 212Z','#0A1628')+L2('M249 180L249 188','#C09020',1.6);
  /* near arm along the side */
  var psl='M108 186C120 182 136 182 150 186L148 208C136 210 122 210 108 208C104 200 104 192 108 186Z';
  pt+=SH(psl,'#E0A828',F('M104 199L152 197L152 212L104 212Z','#C09020')+L2('M114 187C124 185 134 185 144 186.4','#F5C840',2,.8));
  var parm='M148 188C170 190 196 192 218 193.4C226 194 232 194.4 236 195.6C242 197 244 201 242 204.6C240 207.6 234 208.4 228 208C210 207.6 180 207 148 206Z';
  pt+=SH(parm,S1,F('M148 200C180 202 214 203 246 204L246 212L148 212Z',S1d)+L2('M160 191.6C180 192.6 200 194 218 195',S1h(),2.2,.9));
  pt+=L2('M226 202C230 201 234 202 236 204M224 205.6C228 205 232 206 234 207.4',S1d,1.1);
  /* head tilted back, chin up (open airway) */
  var hd0='';
  var phead='M44 186C42 170 52 158 62 156C66 154 69 151 72 151C74 151 75.5 153 77 153.6C79 152 81 148 83.6 145.6C85 145 86.4 146.4 86 148C85.8 149.6 86.6 150.6 88 151C89 151.2 90 152.4 90 153.4C91 153.6 92 153.4 92.8 153.8C93.4 155 94.6 156 96 155.6C98 154.4 100.4 155 100.8 157.6C101 161 104 164 108 166L106 178C100 194 86 206 68 206C56 206 46 198 44 186Z';
  var phair='M44 186C42 172 50 160 62 156C65 155 67 154 69 152C64 160 60 168 60 178C60 190 66 199 76 204C68 207.6 56 206.6 49 200C46 196 44.4 191 44 186Z';
  hd0+=SH(phead,S1,F('M44 186C46 198 56 206 68 206C82 206 96 196 104 182C88 194 64 196 50 180Z',S1d)+'<ellipse cx="86" cy="162" rx="5" ry="3" fill="#E3A08C" fill-opacity=".35"/>'+L2('M64 156C68 154 71 152 73 152','#F8DCC2',1.6,.9));
  hd0+=SH(phair,HR,F('M50 168C54 161 60 157 66 155.4C62 162 58 170 57 180Z',HR2)+L2('M50 190C53 196 59 201 67 203','#6B4C38',1.2,.8));
  hd0+=F('M76 174C72 171 68 173 68 178C68 183 72 186 76 184C78 181 78 177 76 174Z',S1)+O('M76 174C72 171 68 173 68 178C68 183 72 186 76 184',1.3)+L2('M73 176C71 177 71 180 73 182',S1d,1.1);
  hd0+=O('M74.6 158.4C76.6 160.8 79.4 161 81.4 159.6',1.3)+L2('M75.6 161L75 162.2M78.4 161.6L78.2 163',INK,.7,.6);
  hd0+=L2('M72.4 154.6C74.6 153.8 77 154 78.8 155.2',HR,1.5);
  hd0+=L2('M84 148.6C84.6 150 85.4 150.6 86.4 150.8',S1d,1);
  hd0+=L2('M100 166C102 170 104 172 107 172',S1d,1.2,.8);
  pt+='<g transform="translate(-4 0) translate(106 208) scale(.66) translate(-106 -208)">'+hd0+'</g>';
  function S1h(){return '#F8DCC2';}

  o+=rescuerBack+pt;
  o+='<ellipse cx="146" cy="160" rx="30" ry="7" fill="url(#f5glow)">'+(mv?'<animate attributeName="opacity" values=".3;1;.3" keyTimes="0;.38;1" dur=".545s" repeatCount="indefinite"/>':'')+'</ellipse>';
  o+=rescuerFront;

  /* ===== callouts ===== */
  o+='<rect x="276" y="14" width="114" height="58" rx="11" fill="#0A1628"/>';
  o+='<text x="333" y="38" text-anchor="middle" fill="#E6ECF6" font-family="Heebo,Assistant,Arial,sans-serif" font-size="13" font-weight="600">'+w('push')+'</text>';
  o+='<text x="333" y="62" text-anchor="middle" fill="#F5C840" font-family="Heebo,Assistant,Arial,sans-serif" font-size="21" font-weight="800"'+(rtl?' direction="rtl" unicode-bidi="embed"':' direction="ltr"')+'>'+w('cm')+'</text>';
  var ar='<path d="M214 96L214 136M203 125L214 138L225 125" stroke="#0A1628" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M214 96L214 136M203 125L214 138L225 125" stroke="#F0F4FF" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  o+='<g>'+ar+(mv?'<animateTransform attributeName="transform" type="translate" values="0 -3;0 4;0 -3" keyTimes="0;.38;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".545s" repeatCount="indefinite"/>':'')+'</g>';
  var cx=333, cy=118;
  o+='<circle cx="'+cx+'" cy="'+cy+'" r="37" fill="#F0F4FF" stroke="#0A1628" stroke-width="2.4"/>';
  o+='<circle cx="'+cx+'" cy="'+cy+'" r="32" fill="none" stroke="#E0A828" stroke-width="2.6" stroke-dasharray="5 4">'+(mv?'<animate attributeName="stroke-opacity" values="1;.35;1" dur=".545s" repeatCount="indefinite"/>':'')+'</circle>';
  o+='<circle cx="'+cx+'" cy="'+(cy-23)+'" r="4.4" fill="#E8182C">'+(mv?'<animate attributeName="r" values="4.4;6.2;4.4" keyTimes="0;.38;1" dur=".545s" repeatCount="indefinite"/>':'')+'</circle>';
  o+='<text x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle" fill="#0A1628" font-family="Heebo,Assistant,Arial,sans-serif" font-size="17" font-weight="800" direction="ltr">100-120</text>';
  o+='<text x="'+cx+'" y="'+(cy+21)+'" text-anchor="middle" fill="#5C6B82" font-family="Heebo,Assistant,Arial,sans-serif" font-size="10" font-weight="600">'+w('min')+'</text>';
  o+='<text x="393" y="253" text-anchor="end" fill="#8392AB" font-family="Heebo,Assistant,Arial,sans-serif" font-size="8.6" direction="ltr">© SH✡MER 3Shamrocks</text>';
  return o+'</g>';
}
if(typeof module!=='undefined') module.exports=scFlat4;
