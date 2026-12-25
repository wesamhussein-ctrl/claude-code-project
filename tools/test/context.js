// المجسم يرجع بعد ما يسحب الجهاز ذاكرة الرسم: node tools/test/context.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),root=path.resolve(__dirname,'../../app');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const s=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:'+s.address().port);await p.waitForFunction(()=>document.querySelector('#load').hidden,null,{timeout:40000});
const px=async()=>{const u=(await p.locator('#cv').screenshot()).toString('base64');return p.evaluate(async u=>{const i=new Image();i.src='data:image/png;base64,'+u;await i.decode();const c=new OffscreenCanvas(i.width,i.height).getContext('2d');c.drawImage(i,0,0);const d=c.getImageData(0,60,i.width,i.height-160).data;let n=0;for(let k=0;k<d.length;k+=4)if(d[k]+d[k+1]+d[k+2]>250)n++;return n},u)};
await p.waitForTimeout(4500);const before=await px();console.log('body pixels before',before);
await p.evaluate(async()=>{const x=document.querySelector('#cv').getContext('webgl2').getExtension('WEBGL_lose_context');x.loseContext();await new Promise(r=>setTimeout(r,600));x.restoreContext()});
await p.waitForTimeout(4000);const after=await px(),ok=before>5000&&Math.abs(after-before)<before*.1;console.log((ok?'ok   ':'FAIL ')+'body returns after the system drops and returns the 3D context',after);
await b.close();s.close();process.exit(ok?0:1)});
