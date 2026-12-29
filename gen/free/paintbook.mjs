// gen/free/paintbook.mjs — node gen/free/paintbook.mjs <outdir> [--s=.5] [--maps] [--j=4] [--shape=portrait] [pages…]   paints pages of book.mjs
import{spawn}from'node:child_process';import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),a=process.argv.slice(2),opt=Object.fromEntries(a.filter(x=>x.startsWith('--')).map(x=>{const[k,v]=x.slice(2).split('=');return[k,v??'1'];})),[out,...want]=a.filter(x=>!x.startsWith('--'));fs.mkdirSync(out,{recursive:true});
const{BOOK,OV,source}=await import('./book.mjs'),rd=f=>fs.readFileSync(path.join(HERE,f),'utf8'),s=+(opt.s||1),g=.8,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const jobs=[];for(const[n,P]of Object.entries(BOOK))if(!want.length||want.includes(n))for(const sh of opt.shape?[opt.shape]:['portrait','land'])jobs.push([n,P,sh]);
const img=q=>{for(const d of['chibi/'+q+'.png','poses/'+q+'.png','kids/'+q+'.png','../../cast-library/kid-'+q+'.webp','../../cast/kid-'+q+'.webp','../../cast/'+q+'.webp']){const f=path.join(HERE,d);if(fs.existsSync(f))return`data:image/${d.endsWith('png')?'png':'webp'};base64,`+fs.readFileSync(f).toString('base64');}throw new Error('no drawing '+q);};
let bad=0;const t0=Date.now();
async function worker(w){const PORT=9100+w*37+Math.floor(Math.random()*30),prof=fs.mkdtempSync('/tmp/free-');
 const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--allow-file-access-from-files',`--remote-debugging-port=${PORT}`,`--user-data-dir=${prof}`,'about:blank'],{stdio:'ignore'});
 try{let list;for(let i=0;i<60&&!list;i++){await sleep(200);try{list=await(await fetch(`http://localhost:${PORT}/json`)).json();}catch{}}
 const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;
 const call=(m,p={})=>new Promise((ok,no)=>{const i=++id,t=setTimeout(()=>no(new Error('timeout '+m)),120000),h=e=>{const d=JSON.parse(e.data);if(d.id===i){clearTimeout(t);ws.removeEventListener('message',h);ok(d);}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}));});
 const ev=async x=>{const r=await call('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error((r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text).slice(0,900));return r.result.result.value;};
 const save=async(v,f)=>{const n=await ev(`${v}.length`);let u='';for(let k=0;k<n;k+=4e6)u+=await ev(`${v}.slice(${k},${k+4e6})`);fs.writeFileSync(path.join(out,f),Buffer.from(u.split(',')[1],'base64'));};
 await call('Runtime.enable');
 for(let j;j=jobs.shift();){const[n,P,sh]=j;try{const[W0,H0]=sh==='land'?[2400,1500]:[1320,2640],W=Math.round(W0*s*OV[sh]),H=Math.round(H0*s),S=source(P,sh,rd);
  await call('Page.navigate',{url:'file://'+path.join(HERE,'paint.html')});for(let i=0;i<80;i++){await sleep(60);if(await ev('window.ready===true&&!window.used'))break;}await ev('window.used=1;init();window.__pgB=null');
  await ev(`gbuffer(${JSON.stringify({w:Math.round(W*g),h:Math.round(H*g),src:S.src,cam:S.cam,lens:S.lens,ov:OV[sh]})})`);
  const names=[...new Set(S.o.figs.filter(f=>f.img).map(f=>f.img))];await ev('window.__img={}');for(const q of names)await ev(`window.__img[${JSON.stringify(q)}]=${JSON.stringify(img(q))};1`);
  const r=await ev(`paint(${JSON.stringify({W,H,shape:sh,maps:!!opt.maps,focal:S.cam[3],cam:S.cam,lens:S.lens,seed:+n*7+20,...S.o})})`);await save('window.__flat',`${n}-${sh}.png`);if(opt.maps){for(const e of['sky','bg','ob'])await save('window.__'+e,`${n}-${sh}-${e}.png`);await save('window.__bin',`${n}-${sh}.bin`);fs.writeFileSync(path.join(out,`${n}-${sh}.json`),await ev('window.__js'));}if(opt.v)console.log(n,sh,r,((Date.now()-t0)/1000).toFixed(0)+'s');}catch(e){bad++;console.log('FAIL',n,sh,e.message);}}
 }finally{ch.kill('SIGKILL');await sleep(300);try{fs.rmSync(prof,{recursive:true,force:true});}catch{}}}
await Promise.all(Array.from({length:Math.min(+(opt.j||4),jobs.length)},(_,w)=>worker(w)));console.log(bad?bad+' failed':'all painted',((Date.now()-t0)/1000).toFixed(0)+'s');process.exit(bad?1:0);
