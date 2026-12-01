const {chromium}=require('playwright');const {spawnSync,spawn}=require('child_process');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
const only=process.argv[2];
for(const s of only?[+only]:[1,2,3,4,5]){await p.goto(`file://${__dirname}/src/index.html?s=${s}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 const dur=await p.evaluate(()=>window.dur);const fps=30,N=Math.ceil(dur*fps);
 const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate',''+fps,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium','-movflags','+faststart',`${__dirname}/slide${s}.mp4`],{stdio:['pipe','ignore','ignore']});
 for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 await p.evaluate(t=>render(t),dur-0.01);await p.screenshot({path:`${__dirname}/slide${s}.png`});
 ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('slide',s,dur.toFixed(1)+'s',N);}
await b.close()})();
