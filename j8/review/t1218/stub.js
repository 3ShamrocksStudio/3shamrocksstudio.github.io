(function(){var A={};function mk(id,to,em,body,gate,rank){A[id]={id:id,kind:'email',status:'pending',product:'p-a11y',to:to,subject:'שאלה קצרה',channel:'Email from dave@3shamrocks.com to '+em,label:'Send by AI',body:body,rank:rank,extra:{email:em,template_group:'dave-1216',gender:'f',ready_gate:gate}};}
for(var k=0;k<30;k++)mk('c'+k,'קליניקה '+k,'lead'+k+'@example.com','היי, שאלה קצרה על האתר '+k,{pass:true,price:false},0.4+k/1000);
mk('offer1','Eldari','eldari@example.com','הצעה ₪890 + מע״מ',{pass:true,price:false},0.3);
mk('nog','Other','other@example.com','no gate',null,0.5);
var L={};window.J8={connect:function(){return Promise.resolve(true)},status:function(){return{}},on:function(e,f){L[e]=f},raw:function(k){return k==='approvals'?A:{}},reload:function(){return Promise.resolve()},
approvals:{list:function(){return Object.keys(A).map(function(k){return A[k]})},pending:function(){return this.list().filter(function(a){return a.status==='pending'})},held:function(){return[]},textOf:function(a){return a.body},
approve:function(id){A[id].status='approved';window.__ap=(window.__ap||0)+1;return Promise.resolve()},undo:function(id){A[id].status='pending';return Promise.resolve()},edit:function(){return Promise.resolve()},revert:function(){return Promise.resolve()}},
inbox:{send:function(){return Promise.resolve()},forApproval:function(){return[]}},tasks:{done:function(){return Promise.resolve()}},auth:{}};})();
