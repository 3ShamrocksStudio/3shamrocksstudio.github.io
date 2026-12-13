/* Holiday window (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Any element with data-hol-until="YYYY-MM-DD" (and optional data-hol-from) is a holiday piece.
   Outside those Israel calendar days it is removed, so a holiday look ends by itself the day after.
   On <html>, the data-holiday attribute is dropped instead. The #minime-vid clip handles its own swap. */
(function(){
  var d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date());
  function run(){
    document.querySelectorAll('[data-hol-until]').forEach(function(el){
      if(el.id==='minime-vid')return;
      var live=d<=el.getAttribute('data-hol-until')&&(!el.getAttribute('data-hol-from')||d>=el.getAttribute('data-hol-from'));
      if(live)return;
      if(el===document.documentElement){el.removeAttribute('data-holiday');return}
      el.remove();
    });
  }
  if(document.documentElement.hasAttribute('data-hol-until'))run();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
