const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:+process.argv[2]||1});
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(let i=1;i<=5;i++){await p.locator('#a'+i).screenshot({path:process.argv[3]+'/arte-0'+i+'.png'})}await b.close()})();
