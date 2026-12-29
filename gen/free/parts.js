// gen/free/parts.js — a hoodie is made of pieces (Dec 29, Fred: "if the hands are moving, the body also became bigger… make sure that you know that its a hoodie").
// Before, a child was one sheet of paint: when an arm turned, the side of the robe next to it was dragged along. Now every sleeve is taken out of his drawing
// at the shoulder seam and painted by itself; the robe is finished behind it, the sleeve goes on a little way under the shoulder, and the feet stand under the hem.
// v = the sleeve and hand in his drawing (percent of its width and height; only the inner, seam side has to be exact) · j = the shoulder · f = 1: the sleeve hangs in front of the robe
window.PARTS=(()=>{const mir=q=>({...q,v:q.v.map((x,i)=>i%2?x:100-x),j:[100-q.j[0],q.j[1]]}),two=(v,j)=>{const q={v,j};return[q,mir(q)];};return{
 breaking:[{v:[57,46.5,66,49,74,50,74,47,68,43,68,32,80,28,95,31,102,42,96,49,88,55,82,63,70,70,60,68,56,64],j:[57,57]}],
 carried:two([36,42.5,33,43,15,46,6,47,-2,49,-2,61,8,62,18,62,28,59,34.5,58],[37,50]),
 dizzy:two([-2,8,8,5,18,9,20,15,23,20,25,27,28,34,33,41,34,47,29,54,20,43,12,33,5,24,-2,19],[35,47]),
 'greet-wave':[{v:[0,5,10,1,21,6,21,16,27,24,32,33,36.5,38,36,44,31,51,22,43,8,30,7,24,11,20,-1,10],j:[39,45]}],
 joy:[{v:[-2,8,10,6,19,11,20,17,23,24,28,32,34,38,39,43,40,51,36,55,22,39,9,29,7,22,-2,18],j:[41,47]},{v:[80.5,17,79,10,88,5,102,13,101,18,95,21,93,28,82.5,45,74,54,72,48,76,42,82,36,84.5,28,83,21],j:[72,47]}],
 'kneel-joy':two([-2,21,14,20,22,28,27,33,36,41,37,47,32,57,20,47,9,38,-2,36],[38,48]),
 'lead-hand':[{v:[-2,45,14,43,16,46,30,46,40,42,50,41.5,56,47,54,56,44,62,30,65,16,62.5,14,60.5,-2,58],j:[51,49],f:1},{v:[75,46,80,44.5,89,55,96,65,102,72,98,79,88,78,85.5,73,80,70.5,77,62,75,52],j:[78,49],f:1}],
 lifted:two([30,43,26,43.5,16,49,10,47,4,43,-2,46,-2,59,8,65,18,65,28,61,29,54],[31,50]),
 'light-take':[{v:[-2,50,10,47,20,51,36,46.5,39,48,38,60,36,68,28,70,16,68,11,61,-2,58],j:[41,54]}],
 'look-up':[{v:[-2,17,6,13,16,17,20,25,25,31,28,38,33,41,33,48,28,56,18,47,7,38,7,30,-2,26],j:[34,47]},{v:[64,45,70,40,76,33,83,29.5,84,22,102,23,102,38,91,40,87,47,64,59,62,54],j:[63,49]}],
 offer:[{v:[-2,45,10,43,22,47,30,51,38,44,42,43,41,52,38,60,35,66,26,64,14,58,-2,55],j:[43,51]}],
 'reach-up':two([-2,7,10,4,19,9,21,15,24,20,24.5,24,28,35,33,41,34,47,29,55,20,43,7,28,6,21,-2,17],[35,47]),
 ride:two([-2,13,8,10,15,14,18,19,22,24,27,30,35,35,38,38,36,46,30,50,18,37,5,25,-2,22],[37,42]),
 'run-open':[{v:[-2,33,5,30,16,36,26,37,36,42,42,46,44,52,33,57.5,20,56,8,53,8,47,-2,46],j:[43,49]},{v:[74,37,77,32,86,27,86,21,102,20,102,33,92,36,92,42,80,51,67,56.5,65.5,48,68,43],j:[67,48]}],
 running:[{v:[22,40,32,41.5,40,43,42,50,34,55,22,59,14,61,13,64,1,64,-1,55,5,47,12,42],j:[39,48]},{v:[72,50,80,46,84,50,84,43,97,42,101,52,102,59,92,68,80,67,71,61],j:[71,54]}],
 'sit-offer':[{v:[-2,40,8,38,22,43,28,50.5,40,54,50,50,53,50,52,66,42,71,28,67,19,63,10,57,-2,48],j:[55,57]}],
 skip_back:[{v:[66,43,74,39,76,30,79,21,75,13,92,10,102,20,96,24,93,36,83,46,68,52,65,47],j:[66,46]},{v:[22,44,21,52,17,68,14,78,12,84,2,84,-2,74,0,66,7,56,13,47],j:[24,49]}],
 sowing:[{v:[22,55,30,53,38,58,38,64,34,72,28,79,24,86,17,90,10,93,9,100,3,100,2,86,6,78,14,66],j:[35,59]}],
 'taken-hand':[{v:[54,41,57,38,63,36.5,80,25,88,19,102,24,102,34,88,37,84,42,72,49,58,55,55,48],j:[56,46]}],
 teary:[{v:[68,40,76,36.5,86,40,89,46,98,50,101,60,93,67,80,67,71,60,69,52],j:[88,60],f:1}],
 walk:[{v:[33,50,28,49,20,57,7,62,-1,67,-1,77,10,77,14,74,24,72,28,62,33,54],j:[35,53]},{v:[60,45,68,41.5,78,44.5,88,55,97,65,102,72,98,80,88,80,82,74.5,74,70,66,60,57,52],j:[68,49],f:1}],
 welcome:two([30,43,31,50,30,62,27,68,20,75,14,75,12,79,0,78,-1,63,7,61,13,55,22,47],[32,49]),
 'angel-wave':[{v:[70,29,71,23,85,23,85,34,80,38,83,46,77,53.5,68,63,62,57,65,48,69,38],j:[65,56],f:1}]};})();
// Every piece knows what is really his (own) and what is only guessed so that nothing gapes when it moves (more). How the light falls on him is worked out on the whole child first, so at rest no seam shows.
window.SPLIT=function(g,im,feet){const h=Math.round(g.h),w=Math.max(8,Math.round(im.width*g.h/im.height)),n=w*h,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},x0=mk().getContext('2d',{willReadFrequently:true});x0.imageSmoothingQuality='high';x0.drawImage(im,0,0,w,h);const D=x0.getImageData(0,0,w,h).data,T=window.PARTS[g.img]||[];if(!T.length&&!feet)return null;
 const poly=v=>{const x=mk().getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.beginPath();for(let i=0;i<v.length;i+=2)x.lineTo(v[i]*w/100,v[i+1]*h/100);x.closePath();x.fill();const d=x.getImageData(0,0,w,h).data,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=d[i*4+3]/255;return o;},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
 const box=(a,r)=>{r=Math.max(1,Math.round(r));const t=new Float32Array(n),b=new Float32Array(n),q=2*r+1;for(let y=0;y<h;y++){let s=0;for(let x=-r;x<w+r;x++){if(x+r<w)s+=a[y*w+x+r];if(x-r-1>=0)s-=a[y*w+x-r-1];if(x>=0&&x<w)t[y*w+x]=s/q;}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<h+r;y++){if(y+r<h)s+=t[(y+r)*w+x];if(y-r-1>=0)s-=t[(y-r-1)*w+x];if(y>=0&&y<h)b[y*w+x]=s/q;}}return b;};
 const open=(m,r)=>{const e=box(m,r).map(v=>v>.985?1:0);return box(e,r).map((v,i)=>v>.002&&m[i]>.5?1:0);};
 const comps=m=>{const id=new Int32Array(n),l=[null],st=[];for(let i=0;i<n;i++)if(m[i]>.5&&!id[i]){const k=l.length,c={n:0,y1:0};l.push(c);st.push(i);id[i]=k;while(st.length){const j=st.pop(),x=j%w,y=j/w|0;c.n++;if(y>c.y1)c.y1=y;for(const q of[x?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(q>=0&&q<n&&m[q]>.5&&!id[q]){id[q]=k;st.push(q);}}}return[id,l];};
 const A=new Float32Array(n),sk=new Float32Array(n),lum=new Float32Array(n);for(let i=0;i<n;i++){A[i]=D[i*4+3]/255;const r=D[i*4],q=D[i*4+1]/(r+1),e=D[i*4+2]/(r+1),lo=Math.min(r,D[i*4+1],D[i*4+2]),hi=Math.max(r,D[i*4+1],D[i*4+2]);lum[i]=(r+D[i*4+1]+D[i*4+2])/3*A[i];sk[i]=A[i]>.5&&(r<128&&hi-lo<26&&hi>48||r>70&&q>.55&&q<.92&&e>.36&&e<.88&&q>e*.99&&(e>q*.62||q<.70))?1:0;}
 const la=box(A,h*.014),lb=box(lum,h*.014),ink=lum.map((v,i)=>A[i]>.5&&v<.80*lb[i]/Math.max(.02,la[i])?1:0),red=g.img==='greet-wave';
 const V=T.map(q=>poly(q.v)),free=new Float32Array(n);
 // hood and hair stay with the head, also where a sleeve passes behind them
 T.forEach((q,k)=>{const dk=new Float32Array(n);for(let i=0;i<n;i++)if(V[k][i]>.01&&A[i]>.5){const r=D[i*4],e=D[i*4+1];if(red?r>e*1.55&&r<190:!sk[i]&&lum[i]<78)dk[i]=1;}const o=box(open(dk,h*.004),h*.004);for(let i=0;i<n;i++)if(o[i]>.12&&!sk[i])V[k][i]=0;});
 const fr=()=>{for(let i=0;i<n;i++){let f=1;for(const v of V)f*=1-v[i];free[i]=f*A[i];}};fr();
 // the thin rest of a sleeve that the scissors missed goes with the sleeve
 if(T.length){const near=V.map(v=>box(v,h*.030)),op=open(free.map(v=>v>.5?1:0),h*.009),give=i=>{let b=-1,m=.004;near.forEach((q,k)=>{if(q[i]>m){m=q[i];b=k;}});return b;};for(let i=0;i<n;i++)if(free[i]>.02&&!op[i]&&!sk[i]&&!(red&&D[i*4]>D[i*4+1]*1.2)&&(i/w|0)<h*.84){const b=give(i);if(b>=0&&!T[b].f)V[b][i]=1;}fr();
  const[id,l]=comps(free),big=Math.max(...l.slice(1).map(c=>c.n));for(let i=0;i<n;i++)if(id[i]&&l[id[i]].n<big*.03&&(!feet||l[id[i]].y1<h*.88)){const b=give(i);if(b>=0)V[b][i]=1;}fr();for(let i=0;i<n;i++)if(free[i]>0&&free[i]<=.5){let s=0;const x=i%w,y=i/w|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<h&&free[Y*w+X]>.5)s++;}if(!s){const b=give(i);if(b>=0)V[b][i]=1;}}fr();}
 let foot=null;if(feet){const f2=feet[2]||.915,s1=new Float32Array(n),c1=new Float32Array(n);for(let i=0;i<n;i++){s1[i]=sk[i];c1[i]=A[i]>.5&&!sk[i]&&lum[i]>30?1:0;}const a=box(s1,h*.006),b=box(c1,h*.006);let f=new Float32Array(n);for(let i=0;i<n;i++)if((i/w|0)/h>f2-.07&&free[i]>.5&&a[i]>b[i]*.9&&a[i]>.05)f[i]=1;const[id,l]=comps(f);for(let i=0;i<n;i++)f[i]=id[i]&&l[id[i]].y1>h*(f2+.035)&&l[id[i]].n>n*.002?1:0;foot=box(f,1);{const nr=box(foot,h*.012),op=open(free.map(v=>v>.5?1:0),h*.006);for(let i=0;i<n;i++)if(nr[i]>.02&&free[i]>0&&!op[i]&&(i/w|0)/h>f2)foot[i]=1;}for(let i=0;i<n;i++)free[i]*=1-foot[i];}
 // behind a sleeve that hangs in front, the robe goes on: from the last of it above to the first of it below
 const under=new Float32Array(n);T.forEach((q,k)=>{if(!q.f)return;const ys=q.v.filter((_,i)=>i%2),y0=Math.max(1,Math.floor(Math.min(...ys)*h/100)-3),y1=Math.min(h-2,Math.ceil(Math.max(...ys)*h/100)+3),right=q.v.filter((_,i)=>i%2<1).reduce((a,b)=>a+b)/q.v.length*2>50,ext=y=>{let r=-1;for(let x=0;x<w;x++){const X=right?w-1-x:x;if(free[y*w+X]>.5){r=X;break;}}return r;},a=ext(y0),b=ext(y1);if(a<0||b<0)return;for(let y=y0;y<=y1;y++){const e=a+(b-a)*(y-y0)/(y1-y0);for(let x=0;x<w;x++)if(right?x<=e:x>=e){const i=y*w+x;under[i]=Math.max(under[i],V[k][i]*A[i]);}}});
 // paint that is not there is guessed from the nearest paint that is
 const piece=(t,k,own,more,front)=>{const cloth=t!=='foot',ok=new Float32Array(n);for(let i=0;i<n;i++)ok[i]=own[i]>.9&&A[i]>.9&&!ink[i]&&(cloth?!sk[i]&&lum[i]>50:sk[i])&&(t!=='arm'||!red||D[i*4]<D[i*4+1]*1.2)?1:0;const R=[3,8,20,55,140].map(r=>r*h/600),Ws=R.map(r=>box(box(ok,r),r));
  const al=new Float32Array(n),X=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.min(1,own[i]),b=Math.min(1-a,more[i]);al[i]=Math.min(1,a+b);X[i]=b>.01?b/(a+b):0;}
  return{t,n:k,front,A:al,X,skin:cloth?0:1,fill:src=>{const o=Float32Array.from(src),q=new Float32Array(n);for(let i=0;i<n;i++)q[i]=ok[i]*src[i];const B=R.map(r=>box(box(q,r),r));for(let i=0;i<n;i++)if(X[i]>0){let l=Ws.findIndex(v=>v[i]>.012);if(l<0)l=4;o[i]=src[i]*(1-X[i])+X[i]*B[l][i]/Math.max(1e-6,Ws[l][i]);}return o;}};};
 const out=[],body=piece('body',0,free,under,false),Z=v=>v.map((x,i)=>x*A[i]);
 T.forEach((q,k)=>{const jx=q.j[0]*w/100,jy=q.j[1]*h/100,m=q.v.length/2;let hx=0,hy=0;for(let i=0;i<q.v.length;i+=2){hx+=q.v[i]*w/100/m;hy+=q.v[i+1]*h/100/m;}const L=Math.hypot(hx-jx,hy-jy)||1,ux=(hx-jx)/L,uy=(hy-jy)/L,cap=new Float32Array(n),r=h*.050;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,s=Math.max(-h*.01,Math.min(L*.75,(x-jx)*ux+(y-jy)*uy)),d=Math.hypot(x-jx-ux*s,y-jy-uy*s);cap[i]=(1-ss(r*.86,r,d))*A[i]*(1-V[k][i]);}out.push(piece('arm',k,Z(V[k]),cap,!!q.f));});
 if(foot){const f=Z(foot),X=feet[0]*w,H1=Math.round(h*.035);for(const k of[0,1]){const own=new Float32Array(n),up=new Float32Array(n);let m=0;for(let i=0;i<n;i++)if((i%w<X)===(k===0)){own[i]=f[i];m+=f[i]>.5;}if(m<n*.002)continue;for(let x=0;x<w;x++){let y=0;while(y<h&&own[y*w+x]<.5)y++;if(y<h)for(let q=Math.max(0,y-H1);q<y+2&&q<h;q++)up[q*w+x]=A[q*w+x]>.5?1:0;}out.push(piece('foot',k,own,up,false));}}
 // The child is painted ONCE, whole, and only the dry painting is taken apart (Dec 29, Fred: "the cut for the hands is very rough, like the arm of a barbie doll").
 // own = which bit of that painting belongs to which piece, also a little past the outline, where a brush hair sticks out · root = the cloth round the shoulder, which robe and sleeve have in common
 {const P=[body,...out],W1=P.map((p,k)=>{const o=p.A.map((v,i)=>v*(1-p.X[i])),b=box(o,h*.005),c=box(o,h*.022);return o.map((v,i)=>v*10+b[i]+c[i]*.1);}),lb=new Uint8Array(n);for(let i=0;i<n;i++){let m=0;for(let k=0;k<P.length;k++)if(W1[k][i]>m){m=W1[k][i];lb[i]=k;}}P.forEach((p,k)=>{p.own=box(lb.map?Float32Array.from(lb,v=>v===k?1:0):0,1);});
  const ny=((window.RIG&&window.RIG[g.img]||{}).n||[.5,.42])[1];for(const p of out)if(p.t==='arm'){const j=T[p.n].j,jx=j[0]*w/100,jy=j[1]*h/100;p.root=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;p.root[i]=sk[i]?0:(1-ss(.045,.085,Math.hypot(x-jx,y-jy)/h))*ss(ny-.01,ny+.03,y/h);}}
  body.need=out.some(p=>p.front);}
 return{w,h,D,body,out};};
