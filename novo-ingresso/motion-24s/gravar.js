const {chromium}=require('playwright');const path=require('path');
(async()=>{const dir=process.argv[2],out=process.argv[3],fps=+process.argv[4]||30,only=process.argv[5];
const b=await chromium.launch();const HZ=process.env.HZ;const p=await b.newPage({viewport:HZ?{width:1920,height:1080}:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+path.resolve(dir,'index.html')+'?gravar'+(process.env.HZ?'&h':''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const ts=only?only.split(',').map(Number):[...Array((+process.env.DUR||30)*fps).keys()].map(i=>i/fps);
for(let i=0;i<ts.length;i++){await p.evaluate(t=>render(t),ts[i]);await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.png`});}
await b.close();})();
