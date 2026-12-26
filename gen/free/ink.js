// gen/free/ink.js — drawing in Fred's hand (Dec 26: "what if you draw the characters with my style?").
// Learned from his sheets: a thin dark line that swells and thins, flat colour, soft round shading, coloured-pencil grain
// running down the cloth, hair in separate locks with one band of shine, big simple eyes, a dot of a nose, short round hands.
// HIS child is never drawn here: the scenes use his own cells. This only draws the two he has no drawing of.
let X,SC=1,sd0=7;const rnd=()=>{sd0|=0;sd0=sd0+0x6D2B79F5|0;let t=Math.imul(sd0^sd0>>>15,1|sd0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const mixn=(a,b,t)=>a+(b-a)*t,nz=(x,s=0)=>{const i=Math.floor(x),f=x-i,h=n=>{const v=Math.sin(n*127.1+s*31.7)*43758.5453;return v-Math.floor(v);},u=f*f*(3-2*f);return mixn(h(i),h(i+1),u);};
// a smooth line through points; [x,y,1] is a corner
function curve(p,closed){const o=[],n=p.length,m=closed?n:n-1;for(let i=0;i<m;i++){const b=p[i],c=p[(i+1)%n];let a=closed?p[(i-1+n)%n]:p[Math.max(0,i-1)],d=closed?p[(i+2)%n]:p[Math.min(n-1,i+2)];if(b[2])a=b;if(c[2])d=c;
  const L=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.max(2,Math.ceil(L/2.5));for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3);o.push([f(0),f(1)]);}}
  if(!closed)o.push([p[n-1][0],p[n-1][1]]);return o;}
const P2=(l,close=true)=>{const q=new Path2D();l.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));if(close)q.closePath();return q;};
const place=(pts,{x=0,y=0,s=1,a=0,flip=0,ox=0,oy=0})=>{const c=Math.cos(a),n=Math.sin(a);return pts.map(p=>{let u=(p[0]-ox)*s*(flip?-1:1),v=(p[1]-oy)*s;return[x+u*c-v*n,y+u*n+v*c,p[2]];});};
// the line: pressed on the shadow side, light on the lit side, never quite even
function ink(l,w,col,{closed=false,t0=1,t1=1,seed=1,al=1}={}){X.save();X.globalAlpha=al;X.strokeStyle=X.fillStyle=col;X.lineCap='round';const n=l.length,e=closed?n:n-1;let s=0;X.lineJoin='round';
  for(let i=0;i<e;i++){const a=l[i],b=l[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;s+=L;const u=i/e,sh=Math.max(0,(dx*.55-dy*.0)/L*0+Math.abs(dy)/L*.0),tp=closed?1:Math.min(1,mixn(t0,1,Math.min(1,u*3.2)),mixn(t1,1,Math.min(1,(1-u)*3.2)));
    X.lineWidth=Math.max(.35,w*tp*(.74+.52*nz(s/46,seed)));X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke();}X.restore();}
const blur=(b,f)=>{X.save();X.filter=`blur(${b*SC}px)`;f();X.restore();};
// one thing made of one stuff. o: base, sh (shade), hi (light), ink, w, grain [angle,dark,light,n], rim:[dx,dy,blur,alpha], folds, after()
function part(l,o){const p=P2(l);X.save();X.clip(p);X.fillStyle=o.base;X.fill(p);
  if(o.grad){const g=X.createLinearGradient(...o.grad[0]);o.grad[1].forEach(([t,c])=>g.addColorStop(t,c));X.fillStyle=g;X.fill(p);}
  const inv=new Path2D();inv.rect(-3000,-3000,8000,8000);inv.addPath(p);const S=(dx,dy,b,a,c)=>blur(b,()=>{X.globalAlpha=a;X.fillStyle=c;X.translate(dx,dy);X.fill(inv,'evenodd');});
  const r=o.rim||[-12,-14,13,.75];if(o.sh)S(r[0],r[1],r[2],r[3],o.sh);if(o.hi)S(-r[0]*.7,-r[1]*.7,r[2]*.8,.6,o.hi);
  if(o.soft)for(const[q,c,b,a]of o.soft)blur(b,()=>{X.globalAlpha=a;X.fillStyle=c;X.fill(P2(curve(q,true)));});
  if(o.grain){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[a,b]of l){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);}const[an,dk,lt,den=1,al=.13]=o.grain,n=(x1-x0)*(y1-y0)/85*den;
    X.lineWidth=.9;X.lineCap='round';for(let i=0;i<n;i++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0),A=(typeof an==='function'?an(x,y):an)+(rnd()-.5)*.16,L=9+rnd()*26,k=(rnd()-.5)*5;X.globalAlpha=al*(.4+rnd());X.strokeStyle=rnd()<.55?dk:lt;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+Math.cos(A)*L*.5+k,y+Math.sin(A)*L*.5,x+Math.cos(A)*L,y+Math.sin(A)*L);X.stroke();}}
  X.globalAlpha=1;if(o.inside)o.inside();X.restore();
  if(o.ink)ink(l,o.w||4.2,o.ink,{closed:true,seed:o.seed||1});}
// a fold: soft dark beside a thin line that starts pressed and lifts away
const fold=(pts,col,line,w=9,a=.42,lw=2.1)=>{const l=curve(pts);blur(w*.42,()=>{X.globalAlpha=a;X.strokeStyle=col;X.lineCap='round';X.lineWidth=w;X.translate(w*.34,w*.12);X.stroke(P2(l,false));});if(line)ink(l,lw,line,{t0:.7,t1:.05,al:.8});};
// one lock of hair, root → tip
function lock(sp,w,h,{r0=.55,ink:ik=h.ink,lw=2.4,n=3,dark=0,soft=0}={}){const l=curve(sp),N=l.length,A=[],B=[],W=t=>w*.5*(t<.35?mixn(r0,1,Math.sin(t/.35*1.5708)):Math.pow(Math.max(0,1-(t-.35)/.65),.72));
  const nr=i=>{const a=l[Math.max(0,i-2)],b=l[Math.min(N-1,i+2)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/d,(b[0]-a[0])/d];};
  for(let i=0;i<N;i++){const t=i/(N-1),q=nr(i),z=W(t);A.push([l[i][0]+q[0]*z,l[i][1]+q[1]*z]);B.push([l[i][0]-q[0]*z,l[i][1]-q[1]*z]);}
  const poly=[...A,...B.slice().reverse()],p=P2(poly),a=l[0],b=l[N-1],g=X.createLinearGradient(a[0],a[1],b[0],b[1]);const T=dark?h.d:h.m;g.addColorStop(0,soft?T:h.d);g.addColorStop(.22,T);g.addColorStop(.46,dark?h.m:h.l);g.addColorStop(.72,T);g.addColorStop(1,h.d);
  X.save();X.clip(p);X.fillStyle=g;X.fill(p);blur(w*.10,()=>{X.globalAlpha=.55;X.strokeStyle=h.s;X.lineWidth=w*.22;X.stroke(P2(B,false));});
  for(let k=0;k<n;k++){const f=((k+.5+(rnd()-.5)*.5)/n)*2-1,s0=rnd()*.25,s1=.7+rnd()*.28,q=[];for(let i=Math.floor(s0*N);i<s1*N;i++){const t=i/(N-1),v=nr(i),z=W(t)*f*.86;q.push([l[i][0]+v[0]*z,l[i][1]+v[1]*z]);}if(q.length>3)ink(q,lw*.62,rnd()<.38?h.hi:h.s,{t0:.1,t1:.05,al:.75,seed:k+w});}X.restore();
  if(ik){const c=Math.floor(N*(soft?.16:.04));ink(A.slice(c),lw,ik,{t0:.15,t1:.6,seed:w});ink(B.slice(c),lw,ik,{t0:.15,t1:.6,seed:w+3});}}
const strands=(L,col,w,al=.6)=>L.forEach((q,i)=>ink(curve(q),w,col,{t0:.08,t1:.05,al,seed:i+2}));
// ── his eyes: a heavy upper lash, tall iris dark above and light below, one clear shine
function eye(cx,cy,w,h,side,{ir,look=[0,0],tilt=0,lash='#2b1613',lid=1}){X.save();X.translate(cx,cy);X.rotate(tilt);X.scale(side,1);// side 1: outer corner on the right
  const top=curve([[-w*.50,h*.02],[-w*.30,-h*.40],[w*.06,-h*.52],[w*.38,-h*.30],[w*.56,h*.08]]),bot=curve([[w*.56,h*.08],[w*.40,h*.38],[w*.04,h*.52],[-w*.32,h*.38],[-w*.50,h*.02]]),E=P2([...top,...bot]);
  X.save();X.clip(E);X.fillStyle='#fffaf4';X.fill(E);const lx=look[0]*side,ly=look[1],rx=w*.375,ry=h*.47;
  const g=X.createLinearGradient(0,ly-ry,0,ly+ry);ir.forEach((c,i)=>g.addColorStop(i/(ir.length-1),c));X.beginPath();X.ellipse(lx,ly,rx,ry,0,0,7);X.fillStyle=g;X.fill();X.lineWidth=w*.045;X.strokeStyle=lash;X.stroke();
  X.save();X.clip();X.globalAlpha=.5;X.fillStyle=ir[ir.length-1];X.beginPath();X.ellipse(lx,ly+ry*.62,rx*.72,ry*.34,0,0,7);X.fill();X.globalAlpha=.9;X.fillStyle='#2a120c';X.beginPath();X.ellipse(lx,ly+ry*.02,rx*.36,ry*.42,0,0,7);X.fill();X.restore();
  blur(h*.05,()=>{X.globalAlpha=.32;X.strokeStyle='#5a3040';X.lineWidth=h*.24;X.stroke(P2(top,false));});X.restore();
  X.scale(side,1);const s=side;X.fillStyle='#fff';X.beginPath();X.ellipse(look[0]+rx*.30,ly-ry*.40,rx*.27,ry*.23,.3,0,7);X.fill();X.beginPath();X.ellipse(look[0]-rx*.40,ly+ry*.32,rx*.12,ry*.10,0,0,7);X.fill();X.scale(s,1);
  const N=top.length,U=[],D=[];top.forEach((p,i)=>{const t=i/(N-1),z=h*(.045+.105*Math.sin(Math.min(1,t*1.15)*2.2));U.push([p[0],p[1]-z*.75]);D.push([p[0],p[1]+z*.3]);});U.push([w*.70,-h*.02]);X.fillStyle=lash;X.fill(P2([...U,...D.reverse()]));
  ink(bot.slice(0,Math.floor(bot.length*.66)),h*.03,lash,{t0:1,t1:.05,al:.75});if(lid)ink(curve([[-w*.34,-h*.58],[w*.02,-h*.70],[w*.42,-h*.50]]),h*.032,'#8a4e38',{t0:.1,t1:.1,al:.8});X.restore();}
const blush=(x,y,r,a=.34,c='#f07a5c')=>{const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');X.save();X.globalAlpha=a;X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.restore();};
// ── his hands and feet, point for point off the drawings (boy in yellow; the pink-haired one's giving hand)
const HAND=[[92,64,1],[70,48],[57.5,37],[54.5,26],[54.5,16],[53,11.5],[50,10],[46.5,13],[45.2,19],[43.4,24,1],[39,22],[35,17],[31.5,9.5],[28.5,4.6],[25,3],[22,6],[22.4,12],[25,18],[27,22.4,1],[22,18],[16,13.5],[11,12],[7.4,15],[9.4,20],[15,26],[20.4,30.4,1],[12,27],[5.4,25],[1.2,28],[3.4,32.4],[10,36],[17,40,1],[10,39],[4,40],[1.2,43.6],[5,47],[12,49],[18.4,50.4],[25,56],[34,63],[48,78],[62,98,1]];
const GIVE=[[104,24,1],[72,22],[50,20],[40,16.4],[33,13.4],[25,10.2],[20.4,11],[18,15],[21,20.4],[28.4,26.2,1],[20,31],[13,32],[8,30],[3.4,31],[1,35],[5,40.4],[9,46],[16,51],[25,56],[36,59],[48,58.5],[60,58],[76,58],[104,60,1]];
const STEP=[[31,8,1],[31,41,1],[20,46],[11.5,52],[8,60],[11.5,66],[20,70],[30,71.4],[45,70.6],[60,69.4],[70,66],[73.4,57],[71.4,45],[71,8,1]];
const BACKF=[[160,-14,1],[176,4],[185,16],[187.4,27],[185,43],[180,57],[174,65.6],[169,66.6],[165,64,1],[160,69.6],[153.6,69],[150.6,66,1],[146,67.6],[142,60],[145,50],[147,38],[143,28],[124,14,1]];
const SK={base:'#f6c09a',sh:'#d98e6c',hi:'#ffdcbc',ink:'#5a2c1e'};
function hand(o,kind='open',sk=SK,w=3.4){const pts=kind==='open'?HAND:GIVE,A={ox:kind==='open'?46:62,oy:kind==='open'?52:40,...o},T=q=>curve(place(q,A));
  part(curve(place(pts,A),true),{base:sk.base,sh:sk.sh,hi:sk.hi,rim:[-5,-7,7,.6],ink:sk.ink,w,inside(){
    if(kind==='open'){blur(5,()=>{X.globalAlpha=.4;X.fillStyle=sk.sh;X.fill(P2(curve(place([[60,40],[40,52],[30,58],[44,72],[66,60]],A),true)));});ink(T([[42.6,25],[37.6,30],[36,37],[37.6,43.6],[41,47.6]]),w*.5,sk.ink,{t0:.4,t1:.05,al:.7});}
    else{for(const q of[[[13,32],[15.4,36],[20.6,40.6]],[[9,37],[13.6,36.6],[19,40.4],[21,44]],[[16.4,51],[17.6,45],[21.6,43],[27,45],[32,47.6]],[[30,57],[31,50],[33.4,46.6],[39,47]]])ink(T(q),w*.6,sk.ink,{t0:.8,t1:.2,al:.85});ink(T([[28,27],[34,33],[42,37],[50,34]]),w*.45,sk.ink,{t0:.3,t1:.05,al:.5});}}});}
function foot(o,kind='step',sk=SK,w=3.4){const A={ox:kind==='step'?51:163,oy:kind==='step'?20:16,...o};part(curve(place(kind==='step'?STEP:BACKF,A),true),{base:sk.base,sh:sk.sh,hi:sk.hi,rim:[-7,-6,8,.6],ink:sk.ink,w,inside(){blur(5,()=>{X.globalAlpha=.8;X.fillStyle=sk.sh;X.fill(P2(curve(place(kind==='step'?[[20,-10],[84,-10],[78,30],[52,33],[26,26]]:[[118,-20],[190,-20],[178,14],[158,26],[136,30]],A),true)));});
   for(const q of kind==='step'?[[[21,53],[16.6,58],[15.4,64],[17.6,69]],[[34,55],[28.6,60],[27,66],[30,71.4]]]:[[[152.6,54],[150.6,60],[150.6,66]],[[164,54],[163.4,60],[165.4,64.4]]])ink(curve(place(q,A)),w*.62,sk.ink,{t0:.1,t1:.9,al:.85});}});}
// ── a wide sleeve and the round mouth of it: C centre, a the way the arm points, R half the opening, r how much of the inside we see
function sleeve(top,bot,C,a,R,r,cl,held){const u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]],E=(k,z)=>[C[0]+v[0]*R*Math.cos(k)*(z||1)+u[0]*r*Math.sin(k),C[1]+v[1]*R*Math.cos(k)*(z||1)+u[1]*r*Math.sin(k)],sg=v[1]>0?1:-1;
  const arc=(k0,k1,off=0,z=1)=>{const o=[];for(let i=0;i<=30;i++){const q=E(k0+(k1-k0)*i/30,z);o.push([q[0]-u[0]*off,q[1]-u[1]*off]);}return o;};const up=sg>0?Math.PI:0,dn=Math.PI-up;
  const T=curve([...top,[...E(up),1]]),B=curve([[...E(dn),1],...bot]),far=arc(up,dn===0?0:Math.PI);const body=[...T,...arc(up,dn).filter((_,i)=>i%2===0),...B];
  part(body,{...cl,ink:0,hi:0,rim:cl.rim2||[-3,-13,12,.7]});
  X.save();X.clip(P2(body));const b1=[],b2=[];for(let i=0;i<=30;i++){const k=mixn(up,dn,i/30),q=E(sg>0?k+0:k),z=-Math.abs(Math.sin(k))*r;}
  const band=(off)=>{const o=[];for(let i=0;i<=30;i++){const k=Math.PI*i/30,c=Math.cos(k)*R*1.04,s=-Math.sin(k)*r-off;o.push([C[0]+v[0]*c+u[0]*s,C[1]+v[1]*c+u[1]*s]);}return o;};
  const b0=band(0),b3=band(R*.30);X.fillStyle=cl.trim;X.fill(P2([...b0,...b3.slice().reverse()]));blur(3,()=>{X.globalAlpha=.5;X.fillStyle=cl.trimS;X.fill(P2([...b0.slice(0,14),...b3.slice(0,14).reverse()]));});ink(b3,2,cl.ink,{al:.85});ink(band(R*.23),1.1,cl.ink,{al:.5});X.restore();ink(T,cl.w||4,cl.ink,{t0:.2,seed:4});ink(B,cl.w||4,cl.ink,{t1:.2,seed:5});
  const el=arc(0,6.2832);part(el,{base:cl.in||cl.sh,sh:cl.in2||cl.ink,rim:[u[0]*R*.35,u[1]*R*.35,9,.6],ink:cl.ink,w:cl.w||4});
  if(held){X.save();const c=P2(el),z=4000;const q=new Path2D();const L=(a1,b1)=>[C[0]+v[0]*a1+u[0]*b1,C[1]+v[1]*a1+u[1]*b1];[[-z,0],[z,0],[z,z],[-z,z]].map(([a1,b1])=>L(a1,b1)).forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();
    const both=new Path2D();const e2=arc(0,6.2832);both.addPath(q);X.beginPath();
    // the near rim hides the arm: keep what is inside the mouth or beyond it
    const cv=document.createElement('canvas');cv.width=X.canvas.width;cv.height=X.canvas.height;const G=cv.getContext('2d'),old=X;G.setTransform(old.getTransform());X=G;held();X=old;G.globalCompositeOperation='destination-in';const M=document.createElement('canvas');M.width=cv.width;M.height=cv.height;const m=M.getContext('2d');m.setTransform(old.getTransform());m.fill(c);m.fill(q);G.setTransform(1,0,0,1,0,0);G.drawImage(M,0,0);X.setTransform(1,0,0,1,0,0);X.drawImage(cv,0,0);X.restore();
    ink(band(0),cl.w||4,cl.ink);}}
const ROBE={base:'#fdf6e6',sh:'#cfb6b4',hi:'#ffffff',ink:'#5b4048',w:4,grain:[1.5,'#a98f98','#ffffff',.55,.12],trim:'#f1c352',trimS:'#b9722a',in:'#b79aa2',in2:'#7a5a6c'};
const RED={base:'#d8362f',sh:'#8e1a35',hi:'#f8694a',ink:'#4a0f20',w:4,grain:[1.2,'#8a1428','#ff8a66',.8,.15]};
const WHITE={d:'#c9bfcf',m:'#ece6ee',l:'#ffffff',s:'#a99db4',hi:'#ffffff',ink:'#6b5a70'};
const BROWN={d:'#4a2517',m:'#7b4424',l:'#a9652f',s:'#3a1a12',hi:'#d08c46',ink:'#2c130d'};
const GOLD={base:'#f3bf45',sh:'#b86c24',hi:'#ffe79a',ink:'#5e3216',w:3};
