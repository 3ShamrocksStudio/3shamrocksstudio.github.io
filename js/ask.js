/* One question to a check service. A busy moment or a dropped line is tried again by itself, twice, so many people at once don't see an error.
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. */
window.s3ask=function(api,body){
  var n=0;
  function again(){n++;return new Promise(function(ok){setTimeout(ok,1200*n+Math.random()*2200);}).then(go);}
  function go(){
    return fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(function(r){
      if(r.status>=500&&n<2)return again();
      return r.json().catch(function(){return {ok:false,error:'generic'};});
    },function(){return n<2&&navigator.onLine!==false?again():{ok:false,error:'network'};});
  }
  return go();
};
