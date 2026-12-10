const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:1500}});
await p.goto('file://'+path.join(__dirname,'index.html'));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
for(let i=1;i<=6;i++){await p.locator('#s'+i).screenshot({path:path.join(__dirname,`slide-0${i}.png`)});}
await b.close();})();
