const t=(await (await fetch('http://127.0.0.1:9222/json')).json()).find(x=>x.type==='page');
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(w[d.id])w[d.id](d)};
const ev=e=>new Promise(r=>{const i=++id;w[i]=r;ws.send(JSON.stringify({id:i,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}))});
const r=await ev(`JSON.stringify({gl:window.__gl,lost:document.querySelector('#cv').getContext('webgl2').isContextLost(),load:document.querySelector('#load').hidden,err:document.querySelector('#loadt').textContent.slice(0,40)})`);console.log('DIAG4',r.result?.result?.value||JSON.stringify(r).slice(0,300));ws.close();
