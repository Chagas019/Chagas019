const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:+process.argv[2]||1,viewport:{width:1200,height:1600}});
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('body[data-ready]');await p.waitForTimeout(300);
const n=['01','02','03','04','05','06'];for(let i=1;i<=6;i++){await p.locator('#s'+i).screenshot({path:process.argv[3]+'/slide-'+n[i-1]+'.png'})}await b.close()})();
