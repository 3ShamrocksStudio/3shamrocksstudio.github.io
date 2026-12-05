const {chromium}=require('playwright');
let k=0;const S=async(p,tag)=>{await p.screenshot({path:`cap/${String(k++).padStart(4,'0')}-${tag}.png`});};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
const p=await c.newPage();
await p.goto('https://3shamrocks.com/lickpick/app/',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
await S(p,'home');
await p.getByText('Explore',{exact:true}).click();await p.waitForTimeout(700);
await S(p,'empty');
await p.setInputFiles('#pick','christmas-jam.webm');
const t0=Date.now();
while(!(await p.evaluate(()=>/needs your ears/.test(document.body.innerText)))){await S(p,'scan'); if(Date.now()-t0>90000)break;}
await p.waitForTimeout(900);for(let i=0;i<4;i++){await S(p,'done');await p.waitForTimeout(200);}
await p.getByText(/^christmas jam$/i).first().click();
for(let i=0;i<6;i++){await p.waitForTimeout(250);await S(p,'open');}
// scroll the lick card into view
await p.mouse.wheel(0,420);await p.waitForTimeout(700);
for(let i=0;i<4;i++){await S(p,'card');await p.waitForTimeout(250);}
console.log((await p.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ').slice(0,600));
await b.close();})();
