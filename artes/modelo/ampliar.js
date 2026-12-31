const tf=require('@tensorflow/tfjs');require('@tensorflow/tfjs-backend-wasm');const fs=require('fs');
const [,,raw,W,H,mdl,sc,y0,y1,out]=process.argv;const w=+W,h=+H,S=+sc;
class MB extends tf.layers.Layer{constructor(c){super({...c});this.beta=(c&&c.beta)||0.2}call(i){return tf.mul(Array.isArray(i)?i[0]:i,this.beta)}static get className(){return 'MultiplyBeta'}}
class PS extends tf.layers.Layer{constructor(c){super({...c});this.scale=(c&&c.scale)||S}computeOutputShape(s){return[s[0],s[1]&&s[1]*this.scale,s[2]&&s[2]*this.scale,3]}call(i){return tf.depthToSpace(Array.isArray(i)?i[0]:i,this.scale,'NHWC')}static get className(){return 'PixelShuffle'+S+'x'}}
tf.serialization.registerClass(MB);tf.serialization.registerClass(PS);
(async()=>{const wasm=require('@tensorflow/tfjs-backend-wasm');wasm.setWasmPaths(__dirname+'/node_modules/@tensorflow/tfjs-backend-wasm/dist/');await tf.setBackend('wasm');await tf.ready();
const d=__dirname+'/node_modules/@upscalerjs/'+mdl+'/models/x'+S+'/';const j=JSON.parse(fs.readFileSync(d+'model.json'));const b=Buffer.concat(j.weightsManifest[0].paths.map(p=>fs.readFileSync(d+p)));
const m=await tf.loadLayersModel({load:async()=>({modelTopology:j.modelTopology,weightSpecs:j.weightsManifest[0].weights,weightData:b.buffer.slice(b.byteOffset,b.byteOffset+b.length)})});
const px=fs.readFileSync(raw),P=8,T=112,Y0=+y0,Y1=+y1,O=new Uint8Array(w*S*(Y1-Y0)*S*3);let t0=Date.now(),n=0;
for(let y=Y0;y<Y1;y+=T)for(let x=0;x<w;x+=T){const ya=Math.max(0,y-P),yb=Math.min(h,Math.min(y+T,Y1)+P),xa=Math.max(0,x-P),xb=Math.min(w,x+T+P),th=yb-ya,tw=xb-xa,f=new Float32Array(th*tw*3);
for(let i=0;i<th;i++)for(let k=0;k<tw*3;k++)f[i*tw*3+k]=px[((ya+i)*w+xa)*3+k];
const r=tf.tidy(()=>{const q=m.predict(tf.tensor4d(f,[1,th,tw,3]));return q.clipByValue(0,255)});const v=await r.data();r.dispose();const ye=Math.min(y+T,Y1),xe=Math.min(x+T,w);
for(let i=(y-ya)*S;i<(ye-ya)*S;i++)for(let k=(x-xa)*S;k<(xe-xa)*S;k++)for(let c=0;c<3;c++)O[(((ya*S+i)-Y0*S)*w*S+xa*S+k)*3+c]=Math.round(v[(i*tw*S+k)*3+c]);
if(++n==1)console.log('tile',Date.now()-t0,'ms',Math.max(...v.slice(0,3000)))}
fs.writeFileSync(out,O);console.log('fim',Date.now()-t0)})().catch(e=>{console.error(e.message);process.exit(1)});
