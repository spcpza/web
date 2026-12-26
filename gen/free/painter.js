// gen/free/painter.js — the hand. Marks go far → near, broad → fine; each runs along the form, carries two pigments,
// presses at the head, breaks up at the dry tail and leaves a ridge that catches light.
const cl=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4), gam=c=>c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055;
function lab(r,g,b){r=lin(cl(r,0,1));g=lin(cl(g,0,1));b=lin(cl(b,0,1));const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];}
function rgb(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[gam(cl(4.0767416621*l-3.3077115913*m+.2309699292*s,0,1)),gam(cl(-1.2684380046*l+2.6097574011*m-.3413193965*s,0,1)),gam(cl(-.0041960863*l-.7034186147*m+1.707614701*s,0,1))];}
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
let sd=12345;const R=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const N=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.28318*R());
const hh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(hh(i,j),hh(i+1,j),f),mix(hh(i,j+1),hh(i+1,j+1),f),g);};
// how each thing likes to be painted: [world width, length ÷ width, min px, max px, colour play]
const HOW={0:[0,8.5,13,13,1.25],2:[0,8,8,8,.9],1:[.085,4.6,5,24,1.1],3:[.075,4.4,5,24,1],10:[.042,5.2,4,17,.62],11:[.022,3,3,9,.35],
 20:[.030,6.4,3.4,13,.55],21:[.042,6,4,16,.8],22:[.0125,3,2.2,6.5,.28],23:[.020,6,3,8,.5],24:[.02,5,3,7,.4],25:[.012,4,2.4,5,.5],30:[.17,2.6,4,12,.85],31:[.17,3,4,12,.9],32:[.2,3,5,12,.2],40:[.085,5.4,5,17,1],41:[.075,2.3,4.5,15,1.15],43:[.07,2.2,4.5,14,1],4:[.10,7,5,20,1],60:[.13,5,7,20,1],61:[.06,5,4,14,.8],62:[.09,3.6,5,15,.8],42:[.05,4,3,12,.8],50:[.115,4.6,4.5,15,1.15],51:[.10,3.6,4,14,.8]};
const CONT={30:0x7a2f5c,31:0x5a1844,42:0x120c30};
window.paint=async function(o){
  const {W,H}=o,k=H/2640*(o.shape==='land'?1.45:1),{c,f}=G,gw=G.W,gh=G.H,gx=gw/W; sd=o.seed||20;let q0=0;
  const at=(x,y)=>cl(y*gx|0,0,gh-1)*gw+cl(x*gx|0,0,gw-1);
  // ── who is in the picture. x,y = where the feet touch (fractions), h = height ÷ picture height. Depth is read off the ground there.
  const FK=z=>-Math.floor(Math.log(z)*9)*1e4+5.5e3,FG=(o.figs||[]).map(q=>{const g={...q,x:q.x*W,y:q.y*H,h:q.h*H},i=at(g.x,g.y-2);g.z=q.z||Math.min(f[i*4+2]*.985,900);if(g.pose){g.P=POSE[g.pose];g.s=g.h/g.P.h;g.m=g.flip?-1:1;}return g;});
  FG.sort((a,b)=>b.z-a.z||(a.pose?-1:1)-(b.pose?-1:1));FG.forEach((g,i)=>{g.key=FK(g.z)+i*300;});const HIM=FG.filter(g=>g.pose);for(const g of FG)if('on'in g){g.z=HIM[0].z;g.key=HIM[0].key+620;}o.near=o.near||Math.min(12,...FG.map(g=>g.z));
  const loc=(g,x,y)=>[(x-g.x)/g.s*g.m+g.P.a[0],(y-g.y)/g.s+g.P.a[1]];
  // soft pools of light laid into the scene before it is painted
  for(const[x,y,r,col,q,z]of o.glow||[]){const C=hex(col),X=x*W,Y=y*H,Q=r*H;for(let j=Math.max(0,(Y-Q)*gx|0);j<Math.min(gh,(Y+Q)*gx);j++)for(let i=Math.max(0,(X-Q)*gx|0);i<Math.min(gw,(X+Q)*gx);i++){const n=(j*gw+i)*4;if(z&&f[n+2]<z)continue;const d=Math.hypot(i/gx-X,j/gx-Y)/Q,u=(1-ss(0,1,d))*q;if(u>0)for(let e=0;e<3;e++)c[n+e]=mix(c[n+e],C[e],u);}}
  // everyone stands in a shadow that falls away from the light
  for(const g of FG){if(g.air)continue;const sh=g.sh||o.sh||[0,0],a=(g.pose?.20:.21)*g.h*(g.wide||1),b=a*.24;for(let q=0;q<6;q++){const x=g.x+sh[0]*g.h*q/5,y=g.y-b*.35+sh[1]*g.h*q/5,u=.80*(1-q/7);if(q&&!sh[0]&&!sh[1])break;
    for(let j=Math.max(0,(y-b*1.4)*gx|0);j<Math.min(gh,(y+b*1.4)*gx);j++)for(let i=Math.max(0,(x-a*1.4)*gx|0);i<Math.min(gw,(x+a*1.4)*gx);i++){const n=(j*gw+i)*4;if(c[n+3]===0||c[n+3]===2)continue;const z=(1-ss(.35,1.35,Math.hypot((i/gx-x)/a,(j/gx-y)/b)))*u*(q?.55:1);c[n]*=1-.45*z;c[n+1]*=1-.55*z;c[n+2]*=1-.20*z;}}}
  // light needs dark to stand against: what is behind Him deepens as it nears Him
  for(const g of HIM){const D=o.dk||[.50,.42,.72,.7],far=g.far||200;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const n=(y*gw+x)*4;if(f[n+2]<g.z+.3||c[n+3]===42||c[n+3]===32)continue;const[u,v]=loc(g,x/gx,y/gx);if(u<-900||u>1300||v<-900||v>1200)continue;const e=lightSDF(g.P,u,v),z=ss(far,20,e)*D[3];if(z>0)for(let q=0;q<3;q++)c[n+q]*=mix(1,D[q],z);if(e<95&&g.pose!=='arm'){const y1=Math.pow(1-Math.max(0,e)/95,1.5)*.94,C=e<34?[1,.88,.52]:[1,.74,.30];for(let q=0;q<3;q++)c[n+q]=mix(c[n+q],C[q],y1);}}}
  // where the picture has form: colour + edge change
  const lum=new Float32Array(gw*gh);for(let i=0;i<lum.length;i++)lum[i]=.3*c[i*4]+.59*c[i*4+1]+.11*c[i*4+2];
  let det=new Float32Array(gw*gh);for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;let d=Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+gw]-lum[i-gw]);const m=c[i*4+3];if(m>=10&&(c[i*4+7]!==m||c[i*4-1]!==m||c[(i+gw)*4+3]!==m||c[(i-gw)*4+3]!==m))d+=.5;det[i]=d;}
  const blur=(a,r)=>{const t=new Float32Array(a.length),b=new Float32Array(a.length),n=2*r+1;for(let y=0;y<gh;y++){let s=0;for(let x=-r;x<gw+r;x++){if(x+r<gw)s+=a[y*gw+x+r];if(x-r-1>=0)s-=a[y*gw+x-r-1];if(x>=0&&x<gw)t[y*gw+x]=s/n;}}for(let x=0;x<gw;x++){let s=0;for(let y=-r;y<gh+r;y++){if(y+r<gh)s+=t[(y+r)*gw+x];if(y-r-1>=0)s-=t[(y-r-1)*gw+x];if(y>=0&&y<gh)b[y*gw+x]=s/n;}}return b;};
  det=blur(blur(det,3),3);
  const foc=o.focal*H,S=[];           // S: flat stroke records
  const ST=20;const push=(key,x,y,dx,dy,l,w,bend,c1,c2,dep,cls,op=1,imp=1)=>S.push([key,x,y,dx,dy,l,w,bend,c1[0],c1[1],c1[2],c2[0],c2[1],c2[2],R()*997,cls,op,imp*cl(w/(11*k),.18,1.15)]);
  const play=(r,g,b,j,acc)=>{let[L,a,bb]=lab(r,g,b);const C=Math.hypot(a,bb);L+=N()*.026*j;a+=N()*.018*j;bb+=N()*.020*j;const q=1+.10*j*N();a*=q;bb*=q;if(R()<.09*j*acc){L+=.05*N();if(L<.5){a+=.045;bb-=.05;}else{a+=.03;bb+=.045;}}return rgb(cl(L,0,1),a,bb);};
  const OD={};
  const cls=m=>m>=20&&m<27?1:m===10||m===11?2:(m>=30&&m<33)||(o.skin&&m===42)?3:0;
  const key=(t,m,p)=>{if(OD[m])return -Math.floor(Math.log(OD[m])*9)*1e4+5.5e3+R()*9;if(m===0)return -1e6+p*1000+R()*900;if(m===2)return -9e5+p*1000+R()*900;const d=OD[m]||t*(1+(m<4?.10:.02)*(R()-.5));return -Math.floor(Math.log(d)*9)*1e4+(OD[m]?5e3:0)+p*1000+R()*900;};
  // ── the body of the paint
  const P=[[1.9,1.25],[1.0,1.7],[.56,1.5],[.34,1.3]];
  P.forEach(([sz,cov],p)=>{const g=(p<2?5:3.2)*k;for(let y=0;y<H;y+=g)for(let x=0;x<W;x+=g){const X=x+R()*g,Y=y+R()*g,i=at(X,Y),m=c[i*4+3],h=HOW[m]||HOW[1],t=f[i*4+2],d=ss(.02,.22,det[i]),fig=m>=10&&m<27;if(fig)continue;
    let w=(h[0]?cl(h[0]*foc/t,h[2]*k,h[3]*k):h[2]*k)*sz*mix(1,.5,d);const fr=Math.exp(N()*.36);w*=cl(fr,.5,2);w=Math.max(w,1.6*k);let l=w*h[1]*(.75+.5*R())*mix(1,.62,d)*(p===0?.8:1);
    if(p===3&&R()>ss(.10,.6,d)+(m===0?.10:.12))continue; if(R()>cov*g*g/(w*l*.8))continue;
    let dx=f[i*4],dy=f[i*4+1];const j=at(X+dx*l*.5,Y+dy*l*.5),q=at(X-dx*l*.5,Y-dy*l*.5);let bend=0;
    if(c[j*4+3]===m&&c[q*4+3]===m){bend=cl((f[q*4]*f[j*4+1]-f[q*4+1]*f[j*4])*.5,-.5,.5);if(f[q*4]*f[j*4]+f[q*4+1]*f[j*4+1]<0)bend=0;}
    if(p===0&&m>0&&(c[j*4+3]!==m||c[q*4+3]!==m||c[at(X,Y-w*.7)*4+3]!==m))continue; // the broad marks never poke past the thing they paint
    const an=N()*(m===41?.55:m===0||m===2?.07:m<4?.20:.13);const ca=Math.cos(an),sa=Math.sin(an);[dx,dy]=[dx*ca-dy*sa,dx*sa+dy*ca];
    if((m===0||m>=20&&m<26)?false:R()<.5){dx=-dx;dy=-dy;bend=-bend;}
    bend+=N()*.05;const r=c[i*4],gg=c[i*4+1],b=c[i*4+2],c1=play(r,gg,b,h[4],1),c2=play(r,gg,b,h[4]*1.5,2);
    push(key(p===0&&(m===1||m===3)?t*1.12:t,m,p),X,Y,dx,dy,l,w,bend,c1,c2,t,cls(m),p===0?1:.96,1);}});
  // ── THE LIGHT: a person made only of strokes of light, in the book's own palette
  for(const G1 of HIM){const s=G1.s,mr=G1.m,PO=G1.P,bx=x=>(x-PO.a[0])*s*mr+G1.x,by=y=>(y-PO.a[1])*s+G1.y;let z=0,base=G1.key;
   const TOP=[0xffffff,0xfffdf2,0xfff7df].map(hex),MID=[0xfff0bc,0xffe693,0xffdf86,0xfff2cc].map(hex),GOLD=[0xffd45c,0xffc845,0xffcb50].map(hex),RIM=[0xf0b040,0xf2a030,0xe8922a].map(hex),EDGE=[0xe8982c,0xd88a26,0xd0781e].map(hex),pk=a=>a[Math.min(a.length-1,R()*a.length|0)];
   // the air round Him is already gold: marks that follow the shape of Him, thinning outward
   {let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const g of PO.g)for(const b of g.c){x0=Math.min(x0,b[0],b[3]);x1=Math.max(x1,b[0],b[3]);y0=Math.min(y0,b[1],b[4]);y1=Math.max(y1,b[1],b[4]);}const M=170;x0-=M;y0-=M;x1+=M;y1+=M;const n=(x1-x0)*(y1-y0)/(17*17*4)*2.6;for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),d=lightSDF(PO,x,y);if(d<-6||d>84)continue;const u=1-Math.max(0,d)/84;if(R()>u*u*.95)continue;const X=bx(x),Y=by(y);if(X<0||Y<0||X>=W||Y>=H)continue;const q=at(X,Y);if(f[q*4+2]<G1.z-.35)continue;const e=5,gx1=lightSDF(PO,x+e,y)-lightSDF(PO,x-e,y),gy1=lightSDF(PO,x,y+e)-lightSDF(PO,x,y-e),l=Math.hypot(gx1,gy1)||1,cc=hex(u>.62?[0xffe79a,0xffdc78,0xfff3c8][R()*3|0]:[0xffc850,0xffba42,0xffd76c][R()*3|0]);push(base-200+u*150,X,Y,-gy1/l*mr,gx1/l,(60+34*R())*s,(12+8*R())*s,N()*.10,play(...cc,.5,0),play(...cc,.6,0),G1.z,6,.55+.4*u,.9);}}
   PO.g.forEach(g=>{if(g.over)base=G1.key+640;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const b of g.c){for(const[x,y,r]of[[b[0],b[1],b[2]],[b[3],b[4],b[5]]]){x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r);}}x0-=14;y0-=14;x1+=14;y1+=14;const A=(x1-x0)*(y1-y0),H0=PO.head||[0,0,1];
    const dirAt=(x,y,q)=>{if(g.head){const a=Math.atan2(y-H0[1]+6,x-H0[0]-8);return[-Math.sin(a)+Math.cos(a)*.18,Math.cos(a)+Math.sin(a)*.18];}const e=3,gx1=limb(g,x+e,y)[0]-limb(g,x-e,y)[0],gy1=limb(g,x,y+e)[0]-limb(g,x,y-e)[0],n=Math.hypot(gx1,gy1)||1;let tx=-gy1/n,ty=gx1/n;if(tx*q[2]+ty*q[3]<0){tx=-tx;ty=-ty;}const m=ss(14,0,-q[0])*.8,dx=mix(q[2],tx,m),dy=mix(q[3],ty,m),l=Math.hypot(dx,dy)||1;return[dx/l,dy/l];};
    const rooted=(x,y)=>{let v=1;for(const r of[g.root,g.hip])if(r)v=Math.min(v,ss(r[2]*.55,r[2]*1.15,Math.hypot(x-r[0],y-r[1])));return v;};
    // pass: [stroke width, length, how many cover each spot, where from the edge (min,max depth)]
    [['edge',13,4.2,2.6],['fill',30,3.4,5.5],['body',18,5.2,3.8],['fine',10,6,2.2]].forEach(([k0,w0,ln,cov],pi)=>{const n=A/(w0*w0*ln)*cov;for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),q=limb(g,x,y),d=-q[0];let w=w0*(.75+.55*R())*Math.min(1,q[1]/34+.25),l=w*ln*(.75+.5*R());const rt=rooted(x,y);
      let C,C2;if(k0==='edge'){const du=-lightSDF(PO,x,y);if(d<-6||d>5||R()>rt)continue;if(du>12){if(R()<.35)continue;C=pk(R()<.6?GOLD:MID);C2=pk(MID);}else{C=pk(R()<.72?[[1,.80,.36],[1,.72,.27]]:RIM);C2=pk(GOLD);}}
      else{if(d<w*.34)continue;const u=cl(d/(q[1]*.92),0,1),up=limb(g,x,y-6)[0]-limb(g,x,y+6)[0];const du=-lightSDF(PO,x,y);let v=.20+.62*ss(2,30,du)+.10*u+cl(up/12,-1,1)*.10+(vn(x/34,y/34)-.5)*.26+N()*.08;v=mix(Math.max(v,.66),v,rt);const row=v<.06?RIM:v<.34?GOLD:v<.66?MID:TOP;C=pk(row);C2=pk(v<.33?GOLD:v<.7?MID:TOP);if(k0==='fine'&&!g.head&&R()<.022){C=C2=hex(R()<.5?0xffb8a0:0xbfe0ff);}}
      let[dx,dy]=dirAt(x,y,q);const an=N()*.10,ca=Math.cos(an),sa=Math.sin(an);[dx,dy]=[dx*ca-dy*sa,dx*sa+dy*ca];const f=R()<.5?-1:1;let bend=g.head?.16*f:N()*.05;
      push(base+z*20+pi*5+R()*4,bx(x),by(y),dx*f*mr,dy*f,l*s,w*s,bend,play(...C,.35,0),play(...C2,.45,0),G1.z,6,k0==='fill'?1:.96,k0==='edge'?.5:.8);}});z++;});
   if(PO.wounds&&(G1.pose==='paid'||G1.w))for(const[x,y,r]of PO.wounds)for(let i=0;i<7;i++)push(base+z*20+R()*4,bx(x+N()*r*.35),by(y+N()*r*.4+i*r*(y===176?.55:.12)),.08,1,r*2.2*s,r*1.15*s,0,hex(pk([0xc02a2a,0xa81c28,0xd8402e])),hex(0xd8402e),G1.z,6,.95,.7);}
  // ── drawn edges: broken, in a deep colour of the thing itself, never black
  {const g=2.2*k;for(let y=0;y<H;y+=g)for(let x=0;x<W;x+=g){const i=at(x,y),m=c[i*4+3];if(!CONT[m])continue;const t=f[i*4+2],X0=cl(x*gx|0,2,gw-3),Y0=cl(y*gx|0,2,gh-3);let ex=0,ey=0;const small=(m===22&&!o.skin)||m===23||m===11;
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const n=(Y0+b)*gw+X0+a,mm=c[n*4+3];const far=f[n*4+2]>t+Math.max(.10,t*.02)||(mm!==m&&f[n*4+2]>t-.02&&!(cls(mm)===1&&small));if(far){ex+=a;ey+=b;}}
    const e=Math.hypot(ex,ey);if(e<6)continue;const him=m>=20&&m<26,w=cl((small?.0085:him?.013:.017)*foc/t,1.5*k,5*k)*(.7+.7*R());if(m===22&&f[i*4+1]===7)continue;if(R()>(him?.34:.42)*g/(w*2.6))continue;
    const C=hex(CONT[m]),c1=play(...C,.7,0),c2=play(...C.map((v,z)=>mix(v,c[i*4+z],.35)),.8,0);push(key(t,m,4),x-ex/e*w*.2,y-ey/e*w*.2,-ey/e,ex/e,w*(small?1.7+1.2*R():4+3*R()),w,N()*.10,c1,c2,t,0+10,small?.8:.88,.8);}}
  // ── the grass, blade by blade, and the flowers that open where He runs
  const col=(i,dl,j)=>{const[L,a,b]=lab(c[i*4],c[i*4+1],c[i*4+2]);return rgb(cl(L+dl+N()*.035*j,0,1),a*1.06+N()*.016*j,b*1.06+N()*.02*j);};
  const FL=[[0xe8351f,0xff7a3c,0x2a0a20],[0xfffbea,0xf6e6ff,0xf4b62a],[0x6f5be0,0xa58cff,0xffe07a],[0xffce2e,0xffe98a,0xb85a14],[0xff7fae,0xffc2d6,0xffe07a],[0x3f7cf0,0x9cc8ff,0xfff0a8]];
  {const g=3*k;for(let y=0;y<H;y+=g)for(let x=0;x<W;x+=g){const X=x+R()*g,Y=y+R()*g,i=at(X,Y);if(c[i*4+3]!==1)continue;const t=f[i*4+2],v=f[i*4+3],u=foc/t;if(t>46)continue;
    const bh=(.13+.20*R())*(1+.4*vn(X/W*9,Y/H*20)),l=cl(bh*u,7*k,150*k),w=cl(.0125*u,1.5*k,6.5*k)*(.7+.6*R());
    if(R()<.62*g*g/(w*l)*1.35){const le=N()*.22-.16*(vn(X/W*5,Y/H*9)-.3),dx=Math.sin(le),dy=-Math.cos(le);push(key(t,1,3),X+dx*l*.5,Y+dy*l*.5,dx,dy,l,w,(R()-.5)*.55,col(i,R()<.35?.09:-.02,1.1),col(i,.10,1.2),t,4,.95);}
    const wx=(X/W-.5)*t,co=vn(wx*1.25+7+o.seed*3.7,t*.55),kind=Math.floor(vn(wx*.85+30+o.seed*1.9,t*.28+4)*8.5)%6,near=ss(.18,.75,v);
    const dens=(.0011+.012*ss(.60,.80,co))*(.45+1.1*near)*Math.min(1,(9/t)**.5)*(o.flora??1)*.62;
    if(t<34&&R()<dens*g*g/(k*k)*.34*(t<7?.5:1)){const F=FL[kind],r=cl((.030+.028*R())*u,2.6*k,24*k),st=(.12+.16*R())*u,ky=key(t*.985,1,4)+400,fy=Y-st;
      push(ky-1,X,Y-st*.5,.06,-1,st,cl(.009*u,1.2*k,4*k),N()*.2,col(i,-.05,.6),col(i,.04,.6),t,4,.95);
      const lit=x=>{const[L,a,b]=lab(...x);const s=mix(.62,1.02,ss(.12,.6,v));return rgb(cl(L*s+.02*N(),0,1),a*mix(.8,1,near)+(1-near)*.012,b*mix(.6,1,near)-(1-near)*.045);};
      const n=r>5*k?6:3,tw=R()*6.28,sq=.62+.2*R();for(let q=0;q<n;q++){const A=tw+q*6.2832/n+N()*.12,px=Math.cos(A),py=Math.sin(A)*sq;push(ky+q,X+px*r*.55,fy+py*r*.55,px,py,r*1.25,r*.95,N()*.1,lit(hex(F[0])),lit(hex(F[1])),t,4,1,1.2);}
      push(ky+9,X,fy,1,.1,r*.62,r*.56,0,lit(hex(F[2])),lit(hex(F[2])),t,4,1,1.4);}}}
  // ── His light, painted the way Van Gogh painted a sun: short warm dashes standing round Him
  for(const g of [...HIM.filter(g=>g.halo!==0).map(g=>{const hd=g.P.head||[0,0,1];return[(((hd[0]-g.P.a[0])*g.s*g.m)+g.x)/W,((hd[1]+130-g.P.a[1])*g.s+g.y)/H,.09*g.h/H,(g.halo||.62)*g.h/H,760*(g.h/H/.33)**1.2*(g.hn||1),g.z];}),...(o.halos||[])]){const[hx,hy,r0,r1,hN,hz]=g;for(let q=0;q<hN;q++){const A=R()*6.2832,rr=mix(r0,r1,Math.pow(R(),1.35))*H,X=hx*W+Math.cos(A)*rr,Y=hy*H+Math.sin(A)*rr*1.08;if(X<0||Y<0||X>=W||Y>=H)continue;const i=at(X,Y),m=c[i*4+3],t=f[i*4+2];if(t<hz-.6||cls(m)===2||cls(m)===1||(m===42&&t<hz+1))continue;const fa=1-(rr/H-r0)/(r1-r0);if(R()>.25+.75*fa)continue;
    const C=lab(...hex([0xfff3b8,0xffd95e,0xffb23c,0xffe9c8][R()*4|0])),B=lab(c[i*4],c[i*4+1],c[i*4+2]),z=.86+.12*fa;const cc=rgb(mix(B[0],C[0],z),mix(B[1],C[1],z),mix(B[2],C[2],z));const w=(3.6+3*R())*k,l=w*(6+5*R());
    push(FK(hz+.7)+1.5e3+R()*900,X,Y,Math.cos(A),Math.sin(A)*1.08,l,w,N()*.05,cc,play(...cc,1,1),t,5,.92,1.2);}}
  window.FX(o,{push,play,hex,lab,rgb,mix,ss,cl,R,N,vn,at,c,f,W,H,k,FK,FG,col,pick:a=>a[R()*a.length|0]});
  S.sort((a,b)=>a[0]-b[0]);const n=S.length,D=new Float32Array(n*18);for(let i=0;i<n;i++){D.set(S[i],i*18);D[i*18]=i/n;}
  // masks: whose paint may land where
  const mk=[1,2,3].map(z=>{const a=new Float32Array(gw*gh);for(let i=0;i<a.length;i++)a[i]=cls(c[i*4+3])===z?1:0;return blur(a,Math.max(1,Math.round(gw/W*2)));});
  const M=new Uint8Array(gw*gh*4);for(let i=0;i<gw*gh;i++){M[i*4]=mk[0][i]*255;M[i*4+1]=mk[1][i]*255;M[i*4+2]=mk[2][i]*255;M[i*4+3]=255;}
  const mt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,mt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gw,gh,0,gl.RGBA,gl.UNSIGNED_BYTE,M);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
  const VS=`#version 300 es
  precision highp float;layout(location=0) in vec2 q;layout(location=1) in vec3 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;layout(location=4) in vec4 d;layout(location=5) in vec3 e;
  uniform vec2 RES;out vec2 uv;flat out vec3 c1,c2;flat out vec4 s;flat out float ord,asp;
  void main(){ // a:order,x,y  b:dx,dy,len,wid  c:bend,r,g,b  d:r2,g2,b2,seed  e:cls,op,imp
   vec2 D=normalize(b.xy),P=vec2(-D.y,D.x);float t=q.x-.5;vec2 p=a.yz+D*t*b.z+P*(q.y*b.w*.62+c.x*(.25-t*t)*b.z);
   uv=q;c1=c.yzw;c2=d.xyz;s=vec4(d.w,e);ord=a.x;asp=b.z/b.w;gl_Position=vec4(p.x/RES.x*2.-1.,1.-p.y/RES.y*2.,0.,1.);}`;
  const FS=`#version 300 es
  precision highp float;in vec2 uv;flat in vec3 c1,c2;flat in vec4 s;flat in float ord,asp;uniform sampler2D M;uniform vec2 RES;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float u=uv.x,v=uv.y,sd=s.x;
   float br=n(vec2(v*5.+sd,u*1.4+sd))*.55+n(vec2(v*13.+sd*1.7,u*2.6))*.45;
   float hd=.42/max(asp,1.2);float half1=u<hd?sqrt(max(0.,1.-pow((hd-u)/hd,2.))):mix(1.,.74,smoothstep(.3,1.,u));half1*=.86+.14*n(vec2(u*asp*1.2,sd));
   float ed=1.-smoothstep(half1-.16,half1,abs(v)+.10*(br-.5));
   float end=.70+.30*n(vec2(v*4.5+sd*2.3,sd));ed*=1.-smoothstep(end-.05,end+.02,u);ed*=smoothstep(-.10,.10,br-(u-.62)*1.05);
   vec4 m=texture(M,vec2(gl_FragCoord.x/RES.x,1.-gl_FragCoord.y/RES.y));float k=s.y;float z=(br-.5)*.5;
   if(k>.5&&k<1.5)ed*=smoothstep(.30,.48,m.r+z*.22);else if(k>1.5&&k<2.5)ed*=smoothstep(.30,.48,m.g+z*.22);else if(k>2.5&&k<3.5)ed*=smoothstep(.2,.4,m.b+z*.5);else if(k<.5||(k>4.5&&k<5.5))ed*=1.-smoothstep(.42,.60,max(m.r,max(m.g,m.b))+z*.2);
   float a=ed*s.z;if(a<.02)discard;
   vec3 c=mix(c1,c2,smoothstep(.30,.72,br+.28*v));c*=.93+.15*br;
   float ht=(.30+.62*br+.30*smoothstep(.45,.85,abs(v)/max(half1,.01)))*s.w*(1.-.45*u);
   o0=vec4(c,a);o1=vec4(ht,ord,0.,a);}`;
  gl.canvas.width=gl.canvas.height=16;const A=tex(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),B=tex(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),F=fb(A,B);
  gl.viewport(0,0,W,H);gl.clearBufferfv(gl.COLOR,0,[.16,.13,.34,1]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,1]);
  {const U=new Uint8Array(gw*gh*4),bl=[0,1,2].map(z=>{const a=new Float32Array(gw*gh);for(let i=0;i<a.length;i++)a[i]=c[i*4+z];return blur(a,2);});for(let i=0;i<gw*gh;i++){let[L,a,b]=lab(bl[0][i],bl[1][i],bl[2][i]);const q=rgb(L*.86,a*1.05+.012,b*1.0);U[i*4]=q[0]*255;U[i*4+1]=q[1]*255;U[i*4+2]=q[2]*255;U[i*4+3]=255;}
   const ut=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ut);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gw,gh,0,gl.RGBA,gl.UNSIGNED_BYTE,U);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
   const pu=prog(VQ,`#version 300 es
   precision highp float;uniform sampler2D U;uniform vec2 RES;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){vec2 p=gl_FragCoord.xy/RES;o0=vec4(texture(U,vec2(p.x,1.-p.y)).rgb,1.);o1=vec4(.25,0.,0.,1.);}`);gl.useProgram(pu);gl.uniform2f(gl.getUniformLocation(pu,'RES'),W,H);gl.activeTexture(gl.TEXTURE0);const qv=quad();gl.bindTexture(gl.TEXTURE_2D,ut);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  const pr=prog(VS,FS);gl.useProgram(pr);gl.uniform2f(gl.getUniformLocation(pr,'RES'),W,H);gl.uniform1i(gl.getUniformLocation(pr,'M'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mt);
  const va=gl.createVertexArray();gl.bindVertexArray(va);const sb=gl.createBuffer(),SG=10,st=[];for(let i=0;i<=SG;i++)st.push(i/SG,-1,i/SG,1);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(st),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);const CH=20000;
  // ── the figures: his own child, and the two drawn in his hand (ink.js), set into the picture at their own depth.
  // The drawing is not repainted; the scene only lays its light on it: a warm edge toward Him, a little of the night on the far side.
  const ps=prog(`#version 300 es
  layout(location=0) in vec2 p;uniform vec4 Q;uniform vec2 RES,TW;out vec2 u;void main(){vec2 e=vec2(p.x*.5+.5,.5-p.y*.5);u=vec2(TW.x<0.?1.-e.x:e.x,e.y);vec2 q=(e-vec2(.5,.5))*Q.zw;float a=TW.y;q=Q.xy+.5*Q.zw+mat2(cos(a),sin(a),-sin(a),cos(a))*q;gl_Position=vec4(q.x/RES.x*2.-1.,1.-q.y/RES.y*2.,0.,1.);}`,`#version 300 es
  precision highp float;in vec2 u;uniform sampler2D A;uniform vec4 Q;uniform vec2 L,TW;uniform vec3 TINT;uniform float ORD,RIM,K;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
  void main(){vec4 a=texture(A,u);if(a.a<.01)discard;vec3 c=a.rgb/a.a;vec2 d=normalize(L-(Q.xy+Q.zw*vec2(TW.x<0.?1.-u.x:u.x,u.y)));d.x*=TW.x<0.?-1.:1.;vec2 e=d/Q.zw;
   float r=0.,b=0.;for(int i=1;i<=6;i++){float s=float(i);r+=1.-texture(A,u+e*s*2.6*K).a;b+=1.-texture(A,u-e*s*7.*K).a;}r/=6.;b/=6.;
   c*=mix(vec3(1.),TINT,.35+.65*b);float l=dot(c,vec3(.3,.59,.11));c=c*(1.+r*RIM*vec3(1.5,.75,.10))+r*RIM*.16*vec3(1.,.8,.4)*smoothstep(.16,.42,l);c=min(c,1.); // the ink line stays ink
   o0=vec4(c,a.a);o1=vec4(.34,ORD,0.,a.a);}`);
  const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;});
  const lift=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);return t;};
  gl.activeTexture(gl.TEXTURE1);const SP=[];for(const g of FG)if(g.img){const im=await pic(window.__img[g.img]),w=im.width*g.h/im.height,L=o.lit||(HIM[0]?[HIM[0].x/W,(HIM[0].y-HIM[0].h*.6)/H]:[.5,.2]);SP.push({im,t:lift(im),z:g.z,q:[g.x-w/2,g.y-g.h,w,g.h],rim:g.rim??o.rim??.7,tint:g.tint||o.tint||[.80,.84,.98],tw:[g.flip?-1:1,g.rot||0],L:[L[0]*W,L[1]*H],key:g.key-20,air:g.air});}
  const cuts=SP.map(s=>{let i=S.findIndex(a=>a[0]>=s.key);return[i<0?n:i,s];}).sort((a,b)=>a[0]-b[0]);
  const lay=([q,s])=>{gl.bindVertexArray(qv2);gl.useProgram(ps);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,s.t);const u=z=>gl.getUniformLocation(ps,z);gl.uniform1i(u('A'),1);gl.uniform4f(u('Q'),...s.q);gl.uniform2f(u('RES'),W,H);gl.uniform2f(u('L'),s.L[0]+(s.tw[0]<0?0:0),s.L[1]);gl.uniform2f(u('TW'),...s.tw);gl.uniform3f(u('TINT'),...s.tint);gl.uniform1f(u('ORD'),q/n);gl.uniform1f(u('RIM'),s.rim);gl.uniform1f(u('K'),k);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.useProgram(pr);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mt);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,ib);
   // the map must know the figure is near
   const cc=document.createElement('canvas');cc.width=gw;cc.height=gh;const g2=cc.getContext('2d');g2.translate((s.q[0]+s.q[2]/2)*gx,(s.q[1]+s.q[3]/2)*gx);g2.rotate(s.tw[1]);g2.scale(s.tw[0],1);g2.drawImage(s.im,-s.q[2]/2*gx,-s.q[3]/2*gx,s.q[2]*gx,s.q[3]*gx);const a=g2.getImageData(0,0,gw,gh).data;for(let i=0;i<gw*gh;i++)if(a[i*4+3]>127)f[i*4+2]=Math.min(f[i*4+2],s.z);};
  for(const g of HIM)for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const[u,v]=loc(g,x/gx,y/gx);if(u<-900||u>1000||v<-900||v>1060)continue;if(lightSDF(g.P,u,v)<4)f[(y*gw+x)*4+2]=Math.min(f[(y*gw+x)*4+2],g.z);}
  const qv2=quad();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,ib);
  const ends=[...cuts.map(x=>x[0]),n];let q=0;for(let z=0;z<=cuts.length;z++){for(;q<ends[z];){const cnt=Math.min(CH,ends[z]-q);let off=q*72;[[1,3],[2,4],[3,4],[4,4],[5,3]].forEach(([l,z])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,72,off);gl.vertexAttribDivisor(l,1);off+=z*4;});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SG+1)*2,cnt);gl.finish();q+=cnt;}if(cuts[z])lay(cuts[z]);}
  gl.disable(gl.BLEND);
  // ── raking light over the ridges
  const FV=`#version 300 es
  precision highp float;uniform sampler2D A,B;uniform vec2 RES;layout(location=0) out vec4 o;
  void main(){vec2 p=gl_FragCoord.xy/RES,e=1./RES;float x=texture(B,p+vec2(e.x,0)).r-texture(B,p-vec2(e.x,0)).r,y=texture(B,p+vec2(0,e.y)).r-texture(B,p-vec2(0,e.y)).r;
   vec3 n=normalize(vec3(-x*1.25,-y*1.25,1.));vec3 L=normalize(vec3(-.45,.62,.75));float d=dot(n,L)/L.z;vec3 c=texture(A,p).rgb;c*=mix(1.,d,.40);c+=.10*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),40.)*smoothstep(1.04,1.3,d);
   o=vec4(clamp(c,0.,1.),1.);}`;
  const pv=prog(VQ,FV),O=tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST),FO=fb(O);gl.useProgram(pv);gl.uniform2f(gl.getUniformLocation(pv,'RES'),W,H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B);gl.uniform1i(gl.getUniformLocation(pv,'A'),0);gl.uniform1i(gl.getUniformLocation(pv,'B'),1);quad();gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);const fl=new Uint8ClampedArray(W*H*4);for(let y=0;y<H;y++)fl.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);window.__url=toURL(fl,W,H);
  // order each mark was laid (R), nearness (G) — for the page: it paints itself, and it has depth
  if(o.maps){gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.readBuffer(gl.COLOR_ATTACHMENT1);const q=new Float32Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,q);const z=new Uint8ClampedArray(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=((H-1-y)*W+x)*4,t=(y*W+x)*4,g=at(x,y);z[t]=q[s+1]*255;z[t+1]=cl(255*(o.near/Math.max(f[g*4+2],o.near)),0,255);z[t+2]=(Math.atan2(f[g*4+1],f[g*4])/6.28318+.5)*255;z[t+3]=255;}window.__aux=toURL(z,W,H);}
  return n+' strokes';
};
