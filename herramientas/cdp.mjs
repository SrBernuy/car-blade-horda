// Prueba el juego en Chrome headless (sin descargas). Uso:
//   node --experimental-websocket herramientas/cdp.mjs pasos.mjs [ancho alto]
// pasos.mjs:  export default async (p)=>{ await p.goto('www/index.html'); await p.wait(1000);
//   console.log(await p.eval('CB.VERSION')); await p.shot('herramientas/tmp/a.png'); await p.tap(x,y); console.log(p.errors) }
// p.eval(expr) evalua (admite await/promesas) y devuelve JSON. p.errors = errores de consola/excepciones. p.drag(x1,y1,x2,y2,ms) toque mantenido.
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {pathToFileURL} from 'node:url';
const [,,file,w='960',h='432']=process.argv; const port=20000+Math.floor(Math.random()*30000);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-'));
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--no-first-run','--no-default-browser-check','--remote-debugging-port='+port,'--user-data-dir='+prof,`--window-size=${w},${h}`,'--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let code=0;
try{
 let t; for(let i=0;i<60;i++){ try{ t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'); if(t)break }catch{} await sleep(200) }
 const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let id=0; const wait={}; const errors=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id){wait[d.id]?.(d);delete wait[d.id]} else if(d.method==='Runtime.exceptionThrown'){const e=d.params.exceptionDetails;errors.push((e.exception?.description||e.text)+' @'+(e.url||'').split('/').pop()+':'+(e.lineNumber+1))} else if(d.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(d.params.type)) errors.push(d.params.type+': '+d.params.args.map(a=>a.value??a.description).join(' ')); else if(d.method==='Log.entryAdded'&&d.params.entry.level==='error')errors.push('log: '+d.params.entry.text+' '+(d.params.entry.url||''))};
 const send=(method,params={})=>new Promise(r=>{const i=++id;wait[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:true}); await send('Emulation.setTouchEmulationEnabled',{enabled:true});
 const touch=(type,pts)=>send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 const p={errors,wait:sleep,send,
  goto:async f=>{await send('Page.navigate',{url:/^\w+:\/\//.test(f)?f:pathToFileURL(path.resolve(f)).href});await sleep(700)},
  eval:async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}); if(r.result?.exceptionDetails) throw new Error('eval: '+(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text)); return r.result?.result?.value},
  shot:async f=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.mkdirSync(path.dirname(path.resolve(f)),{recursive:true});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'));console.log('shot',f)},
  tap:async(x,y)=>{await touch('touchStart',[{x,y}]);await sleep(40);await touch('touchEnd',[])},
  drag:async(x1,y1,x2,y2,ms=500)=>{await touch('touchStart',[{x:x1,y:y1}]);await sleep(30);await touch('touchMove',[{x:x2,y:y2}]);await sleep(ms);await touch('touchEnd',[])}};
 await (await import(pathToFileURL(path.resolve(file)).href)).default(p);
 if(errors.length)console.log('ERRORES',[...new Set(errors)].slice(0,20));
 ws.close();
}catch(e){console.error('FALLO',e);code=1}
ch.kill(); await sleep(300); try{fs.rmSync(prof,{recursive:true,force:true})}catch{} process.exit(code);
