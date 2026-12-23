/* 3Shamrocks Studio homepage: Score v7 "sax & blues" (instrumental funk / neo-soul, 98 BPM, swung 16ths, E dorian,
   Em9 A13 Em9 Cmaj9-B7#9) played as sample-aligned stems that tell a story with the scroll (story mode).
   v7 = Score v6 with every trumpet / brass voice replaced: the horn section is a saxophone section (tenor, baritone, alto
   only in its low-mid register), the trumpet answers are blues guitar. The opening is Score v5 note for note (the
   horn stabs now played by the saxes); every stem then keeps going with new bars and has its own loop length
   (16-40 bars), so the band never comes round as a short hold loop.
   hero = drums (a one-bar fill on the first interaction) -> +bass -> +funk guitar -> +Rhodes/clav + organ -> +sax stabs ->
   portfolio = band + the dark lead (tenor sax call, muted guitar answer; each product: same hook, own warm voice + changed
   endings) -> identity = breakdown (drums + bass) -> experience = dark bridge (ride, sub bass, Rhodes, blues guitar fills;
   Em11 Fmaj7#11 ...) -> about = + low sax melody answered by the blues guitar -> forest = back home, no drums ->
   contact = everything + sax shout outro with blues guitar fills.
   Layers only add going down and drop going back up; changes start on the next bar with 1 s fades.
   ON by default; the first tap starts it (browser rule). Engine: assets/audio/s3-score.js.
   v8 (12 Nov) = the same v7 band, groove, build-up and mix; only the lead / solo voices are re-rendered (score_v8.py): no drive
   on the saxes, warmer de-nasal / de-harsh tone, breathing expression, natural vibrato, soft scoops, legato phrasing.
   Music: assets/audio/source/score_v7.py + score_v8.py (stems + mix.json kept at assets/audio/studio/v6/; ver sc8 busts the cache).
   v9 (12 Nov) = same band and build-up; every product has its OWN solo song written from the main theme (score_v9.py: R&K now
   mel-rk), the theme's guitar answers are nylon guitar (Dave's own instrument), ver sc9.
   Sounds: studio_sfx_v2.py, p_lickpick = electric guitar riff (studio_sfx_v9_riff.py). */
(function () {
  'use strict';
  if (!window.S3Score) return;
  var S = S3Score.start({
    base: '/assets/audio/studio/v6/', ver: 'sc9', musicGain: 0.45, sfxGain: 0.6, xfade: 1.0, pxfade: 0.6, mlead: 0.6, complete: 'contact', story: true, debounce: 150,
    stems: {"loop":78.3673,"loops":{"drums":78.3673,"bass":97.9592,"gtr":58.7755,"keys":97.9592,"organ":58.7755,"horns":97.9592,"bdrums":39.1837,"bbass":58.7755,"bkeys":78.3673,"bhorn":58.7755,"bgtr":58.7755,"shout":39.1837,"mel-theme":78.3673,"mel-shomer":78.3673,"mel-lickpick":78.3673,"mel-trashure-hunters":78.3673,"mel-chore-royale":78.3673,"mel-fairent":78.3673,"mel-milo":78.3673,"mel-concepts":78.3673},"bar":2.44898,"pad":0.5,"beds":["drums","bass","gtr","keys","organ","horns","bdrums","bbass","bkeys","bhorn","bgtr","shout"],"melody":"mel-theme","fill":"fill","core":["drums"]},
    zones: [{"id":"hero","scroll":0,"mix":{"drums":1.277,"bass":0.0,"gtr":0.0,"keys":0.0,"organ":0.0,"horns":0.0,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"bass","sel":".hero","at":0.4,"scroll":0.12,"mix":{"drums":1.0696,"bass":1.0696,"gtr":0.0,"keys":0.0,"organ":0.0,"horns":0.0,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"guitar","sel":".hero","at":0.75,"scroll":0.3,"mix":{"drums":1.0683,"bass":1.0683,"gtr":1.0683,"keys":0.0,"organ":0.0,"horns":0.0,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"keys","sel":"#work","at":0.0,"mix":{"drums":1.0646,"bass":1.0646,"gtr":1.0646,"keys":1.0646,"organ":1.0646,"horns":0.0,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"horns","sel":"#work .stage-head","at":1.0,"mix":{"drums":1.1097,"bass":1.1097,"gtr":1.1097,"keys":1.1097,"organ":1.1097,"horns":1.1097,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"work","sel":"#work .devices","at":0.12,"mix":{"drums":1.0286,"bass":1.0286,"gtr":1.0286,"keys":1.0286,"organ":1.0286,"horns":1.0286,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":1.0286}},{"id":"identity","sel":"#identity","at":0.0,"mix":{"drums":1.1376,"bass":1.3083,"gtr":0.0,"keys":0.0,"organ":0.0,"horns":0.0,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"experience","sel":"#experience","at":0.0,"mix":{"drums":0.0,"bass":0.0,"gtr":0.0,"keys":0.0,"organ":0.0,"horns":0.0,"bdrums":1.1754,"bbass":1.1754,"bkeys":1.2342,"bhorn":0.0,"bgtr":0.6465,"shout":0.0,"mel":0.0}},{"id":"about","sel":"#about","at":0.0,"mix":{"drums":0.0,"bass":0.0,"gtr":0.0,"keys":0.0,"organ":0.0,"horns":0.0,"bdrums":1.0192,"bbass":1.0192,"bkeys":0.9173,"bhorn":1.0702,"bgtr":0.8663,"shout":0.0,"mel":0.0}},{"id":"forest","sel":"#contact","at":0.0,"mix":{"drums":0.0,"bass":1.1308,"gtr":0.6911,"keys":1.445,"organ":1.5078,"horns":0.0,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":0.0,"mel":0.0}},{"id":"contact","sel":"#contact .contact-inner","at":0.0,"mix":{"drums":1.1351,"bass":1.0811,"gtr":1.0811,"keys":1.0811,"organ":1.0811,"horns":0.973,"bdrums":0.0,"bbass":0.0,"bkeys":0.0,"bhorn":0.0,"bgtr":0.0,"shout":1.1892,"mel":0.8108}}],
    products: { sel: '#work .dev', zone: 'work', map: {"shomer":{"match":"work/shomer.html","file":"mel-shomer"},"lickpick":{"match":"work/lickpick.html","file":"mel-lickpick"},"trashure-hunters":{"match":"work/trashure-hunters.html","file":"mel-trashure-hunters"},"chore-royale":{"match":"work/chore-royale.html","file":"mel-chore-royale"},"fairent":{"match":"work/fairent.html","file":"mel-fairent"},"milo":{"match":"work/milo.html","file":"mel-milo"},"concepts":{"match":"work/concepts.html","file":"mel-concepts"},"rk":{"match":"work/rk.html","file":"mel-rk"}} },
    stingers:[{sel:'.gd-toast',cue:'coin'},{sel:'.gd-panel',cue:'sparkle'}],
    sfx: [{url:'/assets/audio/studio/v2/sfx',motion:{"explode":1,"assemble":1,"p_shomer":1,"p_lickpick":1,"p_trashure-hunters":1,"p_chore-royale":1,"p_fairent":1,"p_concepts":1},cues:{"explode":[7.6238,0.6975],"assemble":[8.5713,0.7977],"click":[9.6189,0.297],"coin":[4.3813,0.4979],"levelup":[5.1292,1.3963],"sparkle":[6.7754,0.5984],"p_shomer":[0.5,0.3921],"p_lickpick":[1.1421,0.62],"p_trashure-hunters":[1.79,0.3977],"p_chore-royale":[2.4377,0.3982],"p_fairent":[3.086,0.3974],"p_concepts":[3.7334,0.3979]}}]
  });
  document.addEventListener('click', function (e) {
    if (S.on() && e.target.closest && e.target.closest('.btn,.nav-cta')) S.play('click');
  }, true);
})();
