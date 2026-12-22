/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   A reminder the visitor saves to their own calendar. Made in the browser: nothing is sent or stored. */
(function(){
  function p(n){return (n<10?'0':'')+n;}
  function t(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1');}
  // calendar files allow 75 bytes a line; Hebrew letters take two
  function fold(l){var out='',n=0;Array.from(l).forEach(function(c){var b=unescape(encodeURIComponent(c)).length;if(n+b>73){out+='\r\n ';n=1;}out+=c;n+=b;});return out;}
  function text(o,now){
    var d=new Date(now||Date.now());d.setMonth(d.getMonth()+1);
    // a day that doesn't exist next month (31 Jan) moves back to its last day; Friday and Saturday move to Sunday
    var want=new Date(now||Date.now()).getDate();if(d.getDate()!==want)d.setDate(0);
    if(d.getDay()===5)d.setDate(d.getDate()+2);else if(d.getDay()===6)d.setDate(d.getDate()+1);
    if(o.monthly&&d.getDate()>28)d.setDate(d.getDate()-7); // every month has a 4th weekday, not a 5th
    var day=d.getFullYear()+p(d.getMonth()+1)+p(d.getDate()),st=new Date(now||Date.now()).toISOString().replace(/[-:]|\.\d+/g,'');
    var nth=Math.ceil(d.getDate()/7),wd=['SU','MO','TU','WE','TH','FR','SA'][d.getDay()];
    var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//3Shamrocks Studio//Reminder//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
      'UID:'+st+'-'+Math.random().toString(36).slice(2,10)+'@3shamrocks.com','DTSTAMP:'+st,'DTSTART:'+day+'T093000','DTEND:'+day+'T094500'];
    if(o.monthly)L.push('RRULE:FREQ=MONTHLY;BYDAY='+nth+wd);
    L.push('SUMMARY:'+t(o.title),'DESCRIPTION:'+t(o.text+'\n'+o.url),'URL:'+o.url,'TRANSP:TRANSPARENT',
      'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+t(o.title),'TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR');
    return L.map(fold).join('\r\n')+'\r\n';
  }
  function save(o){
    var a=document.createElement('a'),u=URL.createObjectURL(new Blob([text(o)],{type:'text/calendar;charset=utf-8'}));
    a.href=u;a.download=(o.file||'reminder')+'.ics';document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(u);},4000);
    try{if(window.s3hit)window.s3hit('remind');}catch(e){}
  }
  window.s3cal={save:save,text:text};
})();
