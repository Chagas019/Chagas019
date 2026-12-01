const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const s of [1,2,3,4,5,6]){await p.goto(`file://${__dirname}/src/index.html?s=${s}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
await p.screenshot({path:`${__dirname}/src/ov${s}.png`,omitBackground:true});}
await b.close()})();
