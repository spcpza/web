// gen/free/run.mjs — node gen/free/run.mjs <scene> <portrait|land> <outdir> [--under] [--g=.5] [--s=1]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),a=process.argv.slice(2),opt=Object.fromEntries(a.filter(x=>x.startsWith('--')).map(x=>{const[k,v]=x.slice(2).split('=');return[k,v??'1'];}));
const [scene,shape,out]=a.filter(x=>!x.startsWith('--'));fs.mkdirSync(out,{recursive:true});
const SC=JSON.parse(fs.readFileSync(path.join(HERE,'scenes.json')))[scene][shape],s=+(opt.s||1),W=Math.round(SC.w*s),H=Math.round(SC.h*s),g=+(opt.g||.8);
const rd=f=>fs.readFileSync(path.join(HERE,f),'utf8');
const src=rd('lib.glsl')+`
vec2 rotv(vec2 p,float a){return rot(a)*p;}
#ifdef FIG
#define OUT(c,mt,f,t,v,n) {o0=vec4(c,mt);o1=vec4(n,t);}
#define FIGv(a,b) 0.,0.
#else
#define OUT(c,mt,f,t,v,n) {o0=vec4(c,mt);o1=vec4(f,t,mt>=10.&&mt<27.?clamp(G_x,0.,1.)+(G_r>.42?2.:0.):v);}
#define FIGv(a,b) a,b
#endif
`+rd('chibi.glsl')+rd(scene+'.glsl').replace('//#common',()=>rd('common.glsl')).replace('//#face',()=>rd('face.glsl'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),PORT=9100+Math.floor(Math.random()*800),prof=fs.mkdtempSync('/tmp/free-');
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--allow-file-access-from-files',`--remote-debugging-port=${PORT}`,`--user-data-dir=${prof}`,'about:blank'],{stdio:'ignore'});
const done=c=>{ch.kill('SIGKILL');setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true});}catch{}process.exit(c);},300);};
let list;for(let i=0;i<60&&!list;i++){await sleep(200);try{list=await(await fetch(`http://localhost:${PORT}/json`)).json();}catch{}}
const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;
const call=(m,p={},ms=300000)=>new Promise((ok,no)=>{const i=++id,t=setTimeout(()=>no(new Error('timeout '+m)),ms),h=e=>{const d=JSON.parse(e.data);if(d.id===i){clearTimeout(t);ws.removeEventListener('message',h);ok(d);}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}));});
const ev=async x=>{const r=await call('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails){console.log('ERR',(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text).slice(0,1500));done(1);await sleep(1e4);}return r.result.result.value;};
const save=async(v,f)=>{const n=await ev(`${v}.length`);let u='';for(let k=0;k<n;k+=1e6)u+=await ev(`${v}.slice(${k},${k+1e6})`);fs.writeFileSync(path.join(out,f),Buffer.from(u.split(',')[1],'base64'));};
await call('Runtime.enable');await call('Page.navigate',{url:'file://'+path.join(HERE,'paint.html')});for(let i=0;i<50;i++){await sleep(100);if(await ev('window.ready===true'))break;}
const t0=Date.now(),el=()=>((Date.now()-t0)/1000).toFixed(1)+'s';console.log(await ev('init()'));
await ev(`gbuffer(${JSON.stringify({w:Math.round(W*g),h:Math.round(H*g),src,cam:SC.cam,lens:SC.lens})})`);console.log('scene',el());
if(opt.under){await ev('under()');await save('window.__url',`${scene}-${shape}-under.jpg`);console.log('saved',el());done(0);}
else{const kid='data:image/png;base64,'+fs.readFileSync(path.join(HERE,'kids',SC.o.cast.kid[0]+'.png')).toString('base64');await ev(`window.__kid=''`);for(let i=0;i<kid.length;i+=1e6)await ev(`window.__kid+=${JSON.stringify(kid.slice(i,i+1e6))}`);console.log(await ev(`paint(${JSON.stringify({W,H,scene,shape,maps:!!opt.maps,focal:SC.cam[3],cam:SC.cam,lens:SC.lens,...SC.o})})`),el());await save('window.__url',`${scene}-${shape}.png`);if(opt.maps){await save('window.__aux',`${scene}-${shape}-aux.png`);}console.log('saved',el());done(0);}
