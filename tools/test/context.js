// أعطال الرسم في التلفونات: لوحة رسم ميتة من البداية، والنظام يسحب ذاكرة الرسم ثم يرجعها: node tools/test/context.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),root=process.env.ROOT||path.resolve(__dirname,'../../app');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const s=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n,x);if(!c)bad++};
const px=async p=>{const u=(await p.locator('#cv').screenshot()).toString('base64');return p.evaluate(async u=>{const i=new Image();i.src='data:image/png;base64,'+u;await i.decode();const c=new OffscreenCanvas(i.width,i.height).getContext('2d');c.drawImage(i,0,0);const d=c.getImageData(0,60,i.width,i.height-160).data;let n=0;for(let k=0;k<d.length;k+=4)if(d[k]+d[k+1]+d[k+2]>250)n++;return n},u)};
const open=async dead=>{const p=await b.newPage({viewport:{width:390,height:844}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
await p.addInitScript(dead=>{window.made=0;const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...a){const g=G.apply(this,a);if(g&&this.id==='cv'&&!this.seen){this.seen=1;if(window.made++<dead)g.drawElements=g.drawArrays=()=>{}}return g}},dead);
await p.goto('http://localhost:'+s.address().port);await p.waitForFunction(()=>document.querySelector('#load').hidden,null,{timeout:40000});await p.waitForTimeout(4500);return p};
await Promise.all([
(async()=>{const p=await open(0),n=await px(p);ok('healthy phone: body shows, no replacement',n>5000&&await p.evaluate(()=>made)===1,n);
await p.evaluate(async()=>{const x=document.querySelector('#cv').getContext('webgl2').getExtension('WEBGL_lose_context');x.loseContext();await new Promise(r=>setTimeout(r,600));x.restoreContext()});await p.waitForTimeout(4000);const m=await px(p);ok('body returns after the system drops and returns the 3D context',Math.abs(m-n)<n*.1&&!p.errs.length,m+' '+p.errs)})(),
(async()=>{const p=await open(1),n=await px(p);ok('dead drawing surface is replaced',n>5000&&await p.evaluate(()=>made)===2&&!p.errs.length,n+' '+p.errs);
await p.mouse.click(195,190);await p.waitForTimeout(1500);const h=await p.innerText('h1');ok('tapping a muscle works on the new surface',!/اضغط على العضلة/.test(h),h)})(),
(async()=>{const p=await open(99);await p.waitForFunction(()=>made>=4,null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(3000);ok('stops after 3 tries, no errors',await p.evaluate(()=>made)===4&&!p.errs.length,await p.evaluate(()=>made)+' '+p.errs)})()]);
await b.close();s.close();process.exit(bad?1:0)});
