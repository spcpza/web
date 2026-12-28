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
const HOW={0:[0,8.5,13,13,1.25],2:[0,8,8,8,.9],1:[.10,5,7,28,1.2],3:[.085,5.4,6,25,1],10:[.042,5.2,4,17,.62],11:[.022,3,3,9,.35],
 20:[.030,6.4,3.4,13,.55],21:[.042,6,4,16,.8],22:[.0125,3,2.2,6.5,.28],23:[.020,6,3,8,.5],24:[.02,5,3,7,.4],25:[.012,4,2.4,5,.5],30:[.26,4,6.5,20,1.05],31:[.24,4.6,6.5,20,1.1],32:[.11,3.4,3.4,11,.45],33:[.055,4.5,2.4,7,.5],34:[.075,2.1,3,10,.7],35:[.07,5,2.6,9,.6],36:[.10,4.5,3,12,.7],40:[.10,6,6.5,22,1.15],41:[.115,2.9,7,23,1.3],43:[.105,2.7,7,21,1.15],4:[.10,7,5,20,1],60:[.13,5,7,20,1],61:[.06,5,4,14,.8],62:[.09,3.6,5,15,.8],42:[.052,4.6,3,14,.9],50:[.15,5.2,6.5,22,1.25],51:[.13,4.6,6,20,.95]};
const CONT={30:0x7a2f5c,31:0x5a1844,42:0x120c30};
window.paint=async function(o){
  const {W,H}=o,k=H/2640*(o.shape==='land'?1.45:1),full=G,gw=G.W,gh=G.H,gx=gw/W; sd=o.seed||20;let c=full.c,f=full.f,det,S=[];
  const at=(x,y)=>cl(y*gx|0,0,gh-1)*gw+cl(x*gx|0,0,gw-1);
  // ── who is in the picture. x,y = where the feet touch (fractions), h = height ÷ picture height. Depth is read off the ground there.
  const FK=z=>-Math.floor(Math.log(z)*9)*1e4+5.5e3,FG=(o.figs||[]).map(q=>{const g={...q,x:q.x*W,y:q.y*H,h:q.h*H},i=at(g.x,g.y-2);g.z=q.z||Math.min(f[i*4+2]*.985,900);if(g.pose){g.P=POSE[g.pose];g.s=g.h/g.P.h;g.m=g.flip?-1:1;}return g;});
  FG.sort((a,b)=>b.z-a.z||(a.pose?-1:1)-(b.pose?-1:1));FG.forEach((g,i)=>{g.key=FK(g.z)+i*300;});const HIM=FG.filter(g=>g.pose);for(const g of FG)if('on'in g){g.z=HIM[0].z;g.key=HIM[0].key+(g.on<0?-1:1)*620*Math.max(1,Math.abs(g.on));}o.near=o.near||Math.min(12,...FG.map(g=>g.z));
  const loc=(g,x,y)=>[(x-g.x)/g.s*g.m+g.P.a[0],(y-g.y)/g.s+g.P.a[1]];
  const blur=(a,r)=>{const t=new Float32Array(a.length),b=new Float32Array(a.length),n=2*r+1;for(let y=0;y<gh;y++){let s=0;for(let x=-r;x<gw+r;x++){if(x+r<gw)s+=a[y*gw+x+r];if(x-r-1>=0)s-=a[y*gw+x-r-1];if(x>=0&&x<gw)t[y*gw+x]=s/n;}}for(let x=0;x<gw;x++){let s=0;for(let y=-r;y<gh+r;y++){if(y+r<gh)s+=t[(y+r)*gw+x];if(y-r-1>=0)s-=t[(y-r-1)*gw+x];if(y>=0&&y<gh)b[y*gw+x]=s/n;}}return b;};
  const foc=o.focal*H;           // S: flat stroke records
  const ST=20;const push=(key,x,y,dx,dy,l,w,bend,c1,c2,dep,cls,op=1,imp=1)=>{S.push([key,x,y,dx,dy,l,w,bend,c1[0],c1[1],c1[2],c2[0],c2[1],c2[2],R()*997,cls,op,imp*cl(w/(11*k),.18,1.55)]),bl&&(S[S.length-1].root=bl,S[S.length-1].z=dep);return S[S.length-1];};
  const play=(r,g,b,j,acc)=>{let[L,a,bb]=lab(r,g,b);const C=Math.hypot(a,bb);L+=N()*.026*j;a+=N()*.018*j;bb+=N()*.020*j;const q=1+.10*j*N();a*=q;bb*=q;if(R()<.09*j*acc){L+=.05*N();if(L<.5){a+=.045;bb-=.05;}else{a+=.03;bb+=.045;}}{const z=Math.hypot(a,bb),q=C*1.32+.032;if(z>q){a*=q/z;bb*=q/z;}}return rgb(cl(L,0,1),a,bb);};
  const OD={};
  const cls=m=>m>=20&&m<27?1:m===10||m===11?2:(m>=30&&m<37)||(o.skin&&m===42)?3:0;
  const key=(t,m,p)=>{if(OD[m])return -Math.floor(Math.log(OD[m])*9)*1e4+5.5e3+R()*9;if(m===0)return -1e6+p*1000+R()*900;if(m===2)return -9e5+p*1000+R()*900;const d=OD[m]||t*(1+(m<4?.10:.02)*(R()-.5));return -Math.floor(Math.log(d)*9)*1e4+(OD[m]?5e3:0)+p*1000+R()*900;};
  // the light of the picture, laid over whichever piece is on the easel
  const prep=thing=>{
  // soft pools of light laid into the scene before it is painted
  for(const[x,y,r,col,q,z]of o.glow||[]){const C=hex(col),X=x*W,Y=y*H,Q=r*H;for(let j=Math.max(0,(Y-Q)*gx|0);j<Math.min(gh,(Y+Q)*gx);j++)for(let i=Math.max(0,(X-Q)*gx|0);i<Math.min(gw,(X+Q)*gx);i++){const n=(j*gw+i)*4;if(z&&f[n+2]<z)continue;const d=Math.hypot(i/gx-X,j/gx-Y)/Q,u=(1-ss(0,1,d))*q;if(u>0)for(let e=0;e<3;e++)c[n+e]=mix(c[n+e],C[e],u);}}
  // everyone stands in a shadow that falls away from the light
  if(!thing)for(const g of FG){if(g.air)continue;const sh=g.sh||o.sh||[0,0],a=(g.pose?.20:g.img&&/^(sheep)/.test(g.img)?.30:.23)*g.h*(g.wide||1),b=a*.25;for(let q=0;q<6;q++){const x=g.x+(g.shx||0)*g.h+sh[0]*g.h*1.35*q/5,y=g.y-b*.30+sh[1]*g.h*1.35*q/5,u=(g.pose?.80:.98)*(o.shq??1)*(1-q/7.5);if(q&&!sh[0]&&!sh[1])break;
    for(let j=Math.max(0,(y-b*1.4)*gx|0);j<Math.min(gh,(y+b*1.4)*gx);j++)for(let i=Math.max(0,(x-a*1.4)*gx|0);i<Math.min(gw,(x+a*1.4)*gx);i++){const n=(j*gw+i)*4;if(c[n+3]<=0||c[n+3]===2)continue;const z=(1-ss(.35,1.35,Math.hypot((i/gx-x)/a,(j/gx-y)/b)))*u*(q?.55:1);c[n]*=1-.55*z;c[n+1]*=1-.63*z;c[n+2]*=1-.27*z;}}}
  // light needs dark to stand against: what is behind Him deepens as it nears Him
  for(const g of HIM){const D=o.dk||[.50,.42,.72,.7],far=g.far||200;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const n=(y*gw+x)*4;if(f[n+2]<g.z+.3||c[n+3]===42||c[n+3]===32)continue;const[u,v]=loc(g,x/gx,y/gx);if(u<-900||u>1300||v<-900||v>1200)continue;const e=lightSDF(g.P,u,v),z=ss(far,20,e)*D[3];if(z>0)for(let q=0;q<3;q++)c[n+q]*=mix(1,D[q],z);}}
  {const[lx1,ly1]=o.lit||(HIM[0]?[HIM[0].x/W,(HIM[0].y-HIM[0].h*.6)/H]:[.5,.2]),as=W/H;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const n=(y*gw+x)*4,d=Math.hypot((x/gw-lx1)*as*1.15,(y/gh-ly1)*.95),z=ss(o.shape==='land'?.55:.34,o.shape==='land'?1.35:.80,d)*(o.vig??.36);if(z>0){c[n]*=1-z;c[n+1]*=1-.94*z;c[n+2]*=1-.52*z;}}}
  };prep();
  let bx0=0,by0=0,bx1=W,by1=H;const form=()=>{   // where the picture has form: colour + edge change
  {let a=gw,b=-1,d=gh,e=-1;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)if(c[(y*gw+x)*4+3]>=0){if(x<a)a=x;if(x>b)b=x;if(y<d)d=y;if(y>e)e=y;}bx0=Math.max(0,a/gx-9);bx1=Math.min(W,b/gx+9);by0=Math.max(0,d/gx-9);by1=Math.min(H,e/gx+9);}
  const lum=new Float32Array(gw*gh);for(let i=0;i<lum.length;i++)lum[i]=.3*c[i*4]+.59*c[i*4+1]+.11*c[i*4+2];
  det=new Float32Array(gw*gh);for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;let d=Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+gw]-lum[i-gw]);const m=c[i*4+3];if(m>=10&&(c[i*4+7]!==m||c[i*4-1]!==m||c[(i+gw)*4+3]!==m||c[(i-gw)*4+3]!==m))d+=.5;det[i]=d;}
  det=blur(blur(det,3),3);
  };
  // big brush here, small brush there: a slow drifting choice, so slabs and flicks sit side by side (0 = small, 1 = big)
  const bold=(x,y)=>ss(.34,.66,.62*vn(x/(105*k)+o.seed,y/(80*k))+.38*vn(x/(38*k),y/(30*k)+o.seed));
  const body=()=>{
  // ── the body of the paint
  const P=[[1.9,1.25],[1.0,1.7],[.56,1.5],[.34,1.3]];
  P.forEach(([sz,cov],p)=>{const g=(p<2?5:3.2)*k;for(let y=by0;y<by1;y+=g)for(let x=bx0;x<bx1;x+=g){const X=x+R()*g,Y=y+R()*g,i=at(X,Y),m=c[i*4+3],h=HOW[m]||HOW[1],t=f[i*4+2],d=ss(.02,.22,det[i]),fig=m>=10&&m<27;if(fig||m<0)continue;
    let w=(h[0]?cl(h[0]*foc/t,h[2]*k,h[3]*k):h[2]*k)*sz*mix(1,.5,d);const fr=Math.exp(N()*.36);w*=cl(fr,.5,2);const bo=bold(X,Y),op1=1-d;w*=mix(1,p===0?mix(1,1.35,bo):p===1?mix(.62,1.95,bo):p===2?mix(.60,1.45,bo):mix(.62,.95,bo),op1);w=Math.max(w,1.5*k);let l=w*h[1]*(.75+.5*R())*mix(1,.62,d)*(p===0?.8:1);
    if(p===3&&R()>ss(.10,.6,d)+mix(.34,.03,bo))continue; if(p===2&&R()>mix(mix(m===0||m===2||m===4?.42:.66,.10,bo),1,ss(.06,.5,d)))continue; if(R()>cov*(m>=30&&m<37||m===60?1.55:1)*g*g/(w*l*.8))continue;
    let dx=f[i*4],dy=f[i*4+1];const j=at(X+dx*l*.5,Y+dy*l*.5),q=at(X-dx*l*.5,Y-dy*l*.5);let bend=0;
    if(c[j*4+3]===m&&c[q*4+3]===m){bend=cl((f[q*4]*f[j*4+1]-f[q*4+1]*f[j*4])*.5,-.5,.5);if(f[q*4]*f[j*4]+f[q*4+1]*f[j*4+1]<0)bend=0;}
    if(l<w*3.1)w=l/3.1;   // a big mark is a stroke, never a lozenge
    if(p<3&&m>0&&w>9*k){let out=0;for(const[u,v]of[[.5,.5],[.5,-.5],[-.5,.5],[-.5,-.5],[0,.5],[0,-.5]]){const n=at(X+dx*l*u-dy*w*v,Y+dy*l*u+dx*w*v);if(c[n*4+3]!==m||Math.abs(f[n*4+2]-t)>t*.30)out++;}if(out){if(p===0)continue;w*=.45;l*=.7;}}
    if(p===0&&m>0&&(c[j*4+3]!==m||c[q*4+3]!==m||c[at(X,Y-w*.7)*4+3]!==m))continue; // the broad marks never poke past the thing they paint
    const an=N()*(m===41?.55:m===0||m===2?.07:m<4?.20:.13);const ca=Math.cos(an),sa=Math.sin(an);[dx,dy]=[dx*ca-dy*sa,dx*sa+dy*ca];
    if((m===0||m>=20&&m<26)?false:R()<.5){dx=-dx;dy=-dy;bend=-bend;}
    bend+=N()*.05;const r=c[i*4],gg=c[i*4+1],b=c[i*4+2],aq=m>=30&&m<37||m===60||m===42?.25:1,c1=play(r,gg,b,h[4],aq),c2=play(r,gg,b,h[4]*1.5,2*aq);
    const tb=m===1||m===3?Math.max(t,c[j*4+3]===m?f[j*4+2]:0,c[q*4+3]===m?f[q*4+2]:0):t;if(m===0&&p===0){for(const e of[c1,c2]){const[a,b1,b2]=lab(...e),z=rgb(a*mix(.60,.90,ss(.55,.95,a)),b1*1.25,b2*1.3-.012);e[0]=z[0];e[1]=z[1];e[2]=z[2];}}
    let lf=0;if(p===1||p===2){const q=m===41||m===43?.62:m===1&&t<16?.30:m===0?.22:m===2||m===50?.30:0;if(R()<q*(1-d*.6)){lf=20;w*=m===0?1.15:m===1?1.35:1.65;l=w*(m===0?3.6:1.8+.7*R());bend+=N()*.10;if(m===41||m===43){const a=N()*.7,e=Math.cos(a),h1=Math.sin(a);[dx,dy]=[dx*e-dy*h1,dx*h1+dy*e];}}}
    push(key(p===0&&(m===1||m===3)?tb*1.12:tb,m,p),X,Y,dx,dy,l,w,bend,c1,c2,t,cls(m)+lf,p===0?1:.96,1);}});
  // the colours that have no business being there, and make everything else sing: cobalt, magenta, orange, sea-green, laid leaf by leaf
  {const WILD=[0x2f4be0,0xc63bb0,0xff8a2a,0x18b8a4,0x7a3ce0,0xffd23c,0xff5a6e].map(hex),ar=(bx1-bx0)*(by1-by0)/(k*k);for(let e=0;e<ar/1500*(o.wild??1);e++){const X=mix(bx0,bx1,R()),Y=mix(by0,by1,R()),i=at(X,Y),m=c[i*4+3],t=f[i*4+2],h=HOW[m];if(!(m===0||m===1||m===2||m===4||m===40||m===41||m===43||m===50)||det[i]>.30&&m!==41&&m!==43)continue;if(R()>(m===41||m===43||m===50?1:m===1?.8:m===0?.55:.4))continue;
    const w=(m===0?mix(5,12,R()):cl(h[0]*foc/t,h[2]*k,h[3]*k)/k*mix(.65,1.25,R()))*k,C=WILD[Math.floor((vn(X/(150*k)+o.seed,Y/(150*k))*1.4+R()*.55)*7)%7],B=lab(c[i*4],c[i*4+1],c[i*4+2]),Q=lab(...C),q=.62+.2*R(),l=cl(B[0]+(Q[0]-.62)*.45+N()*.03,0,1),v=rgb(l,mix(B[1],Q[1],q),mix(B[2],Q[2],q)),an=N()*(m===41||m===43?.8:.18),ca=Math.cos(an),sa=Math.sin(an),dx=f[i*4]*ca-f[i*4+1]*sa,dy=f[i*4]*sa+f[i*4+1]*ca;
    push(key(t,m,m===0?1.9:3),X,Y,dx,dy,w*(m===0?4.5:2.3)*(.8+.5*R()),w,N()*.12,v,play(...v,.8,1),t,cls(m)+20,.95,1.2);}}
  // ── the gestures: long loaded strokes that ride the current of the thing they paint — swirl, slope, flame — thin beside fat,
  // each in a colour borrowed from a little to one side, so bands of paint run through each other
  const RB={0:[14,23,1.25,1.5],2:[10,18,.9,1.2],4:[0,13,.75,1.2],3:[0,8.5,.62,1.15],1:[0,8,.5,1.2],40:[0,8,.85,1.2],41:[0,4.4,.62,1.3],43:[0,4.2,.58,1.2],50:[0,8,.6,1.2],60:[0,9,.5,1.1]};
  {const g=6*k;for(let y=by0;y<by1;y+=g)for(let x=bx0;x<bx1;x+=g){const X=x+R()*g,Y=y+R()*g,i=at(X,Y),m=c[i*4+3],q=RB[m];if(!q)continue;const t=f[i*4+2],h=HOW[m],d=ss(.03,.30,det[i]);if(m===1&&t>30)continue;
    let w=(q[0]?q[0]*k:cl(h[0]*foc/t,h[2]*k,h[3]*k))*cl(Math.exp(N()*.62),.30,2.6)*mix(1,.55,d)*mix(mix(.62,1.55,bold(X,Y)),1,d),l=0;if(m>0)w=Math.min(w,30*k);l=w*q[1]*(.7+.8*R())*mix(1,m===0?.22:.5,d);if(m===0&&d>.6&&R()<.7)continue;if(m===0)l=Math.min(l,520*k);
    if(R()>q[2]*g*g/(w*l*.72))continue;
    let far=t;const edge=m===40||m===41||m===43||m===50,n=9,st=l/(2*n),go=sg=>{const a=[];let px=X,py=Y,vx=f[i*4]*sg,vy=f[i*4+1]*sg;for(let e=0;e<n;e++){px+=vx*st;py+=vy*st;if(px<-20||py<-20||px>W+20||py>H+20)break;const j=at(px,py);if(c[j*4+3]!==m||Math.abs(f[j*4+2]-t)>t*.35&&m!==0)break;let nx=f[j*4],ny=f[j*4+1];if(nx*vx+ny*vy<0){nx=-nx;ny=-ny;}if(nx*vx+ny*vy<.45)break;vx=mix(vx,nx,.8);vy=mix(vy,ny,.8);const z=Math.hypot(vx,vy)||1;vx/=z;vy/=z;if(edge&&(c[at(px-vy*w*.5,py+vx*w*.5)*4+3]!==m||c[at(px+vy*w*.5,py-vx*w*.5)*4+3]!==m||c[at(px+vx*w*.6,py+vy*w*.6)*4+3]!==m))break;if(m!==0)far=Math.max(far,f[j*4+2]);a.push([px,py]);}return a;};
    let L=[...go(-1).reverse(),[X,Y],...go(1)];if((L.length-1)*st<w*3.2)continue;if(R()<.5&&m!==40)L.reverse();const z=L.length-1,pt=u=>{const e=u*z,b=Math.min(z-1,Math.floor(e));return[mix(L[b][0],L[b+1][0],e-b),mix(L[b][1],L[b+1][1],e-b)];};
    if(w>12*k){let lo=9,hi=-9,am=9,ax=-9,bm=9,bq=-9;for(const u of[0,.25,.5,.75,1]){const[x,y]=pt(u),n=at(x,y)*4,v=lab(c[n],c[n+1],c[n+2]);lo=Math.min(lo,v[0]);hi=Math.max(hi,v[0]);am=Math.min(am,v[1]);ax=Math.max(ax,v[1]);bm=Math.min(bm,v[2]);bq=Math.max(bq,v[2]);}if(hi-lo>(m===0?.24:.15)||Math.hypot(ax-am,bq-bm)>(m===0?.17:.10))continue;}
    const side=N()*w*1.5,j=at(X-f[i*4+1]*side,Y+f[i*4]*side),s=c[j*4+3]===m?j:i,C=[c[s*4],c[s*4+1],c[s*4+2]],up=N()*.030*q[3],[l0,a0,b0]=(()=>{let v=lab(...C);const M=[0,0,0];for(const u of[.05,.35,.65,.95]){const[x,y]=pt(u),n=at(x,y)*4;lab(c[n],c[n+1],c[n+2]).forEach((e,y)=>M[y]+=e/4);}const o=v[0]-M[0],r=o<0&&M[0]>.78?.025:.075;if(Math.abs(o)>r){const e=1-r/Math.abs(o);v=v.map((q,y)=>mix(q,M[y],y?Math.min(1,e*1.6):e));rgb(...v).forEach((q,y)=>C[y]=q);}return v;})(),C1=rgb(cl(l0+up,0,1),a0*1.07,b0*1.07);
    push(key(m===1||m===3||m===4?far*1.04:t,m,m===0||m===2?1.7:2.4),X,Y,f[i*4],f[i*4+1],z*st,w,0,play(...C1,h[4]*q[3],1.6),play(...C,h[4]*1.9,2.6),t,cls(m),.97,1.25);S[S.length-1].path=[...pt(0),...pt(1/3),...pt(2/3),...pt(1)];}}
  // ── drawn edges: broken, in a deep colour of the thing itself, never black
  {const g=2.2*k;for(let y=by0;y<by1;y+=g)for(let x=bx0;x<bx1;x+=g){const i=at(x,y),m=c[i*4+3];if(!CONT[m])continue;const t=f[i*4+2],X0=cl(x*gx|0,2,gw-3),Y0=cl(y*gx|0,2,gh-3);let ex=0,ey=0;const small=(m===22&&!o.skin)||m===23||m===11;
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const n=(Y0+b)*gw+X0+a,mm=c[n*4+3];const far=f[n*4+2]>t+Math.max(.10,t*.02)||(mm!==m&&f[n*4+2]>t-.02&&!(cls(mm)===1&&small));if(far){ex+=a;ey+=b;}}
    const e=Math.hypot(ex,ey);if(e<6)continue;const him=m>=20&&m<26,w=cl((small?.0085:him?.013:.017)*foc/t,1.5*k,5*k)*(.7+.7*R());if(m===22&&f[i*4+1]===7)continue;if(R()>(him?.34:.42)*g/(w*2.6))continue;
    const C=m===42?(()=>{const[a,b,d]=lab(c[i*4],c[i*4+1],c[i*4+2]);return rgb(cl(a*.60,.12,.60),b*1.05+.035,d*.75-.018);})():hex(CONT[m]),c1=play(...C,.7,0),c2=play(...C.map((v,z)=>mix(v,c[i*4+z],.35)),.8,0);push(key(t,m,4),x-ex/e*w*.2,y-ey/e*w*.2,-ey/e,ex/e,w*(small?1.7+1.2*R():4+3*R()),w,N()*.10,c1,c2,t,0+10,small?.8:.88,.8);}}
  };
  // ── THE LIGHT: a person made only of strokes of light, in the book's own palette
  const light=G1=>{const s=G1.s,mr=G1.m,PO=G1.P,bx=x=>(x-PO.a[0])*s*mr+G1.x,by=y=>(y-PO.a[1])*s+G1.y;let z=0,base=G1.key;
   const TOP=[0xffffff,0xfffdf2,0xfff7df].map(hex),MID=[0xfff0bc,0xffe693,0xffdf86,0xfff2cc].map(hex),GOLD=[0xffd45c,0xffc845,0xffcb50].map(hex),RIM=[0xf0b040,0xf2a030,0xe8922a].map(hex),EDGE=[0xe8982c,0xd88a26,0xd0781e].map(hex),pk=a=>a[Math.min(a.length-1,R()*a.length|0)];
   // the air round Him is already gold: marks that follow the shape of Him, thinning outward
   {let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const g of PO.g)for(const b of g.c){x0=Math.min(x0,b[0],b[3]);x1=Math.max(x1,b[0],b[3]);y0=Math.min(y0,b[1],b[4]);y1=Math.max(y1,b[1],b[4]);}const M=170;x0-=M;y0-=M;x1+=M;y1+=M;const n=(x1-x0)*(y1-y0)/(17*17*4)*2.6;for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),d=lightSDF(PO,x,y);if(d<-6||d>84)continue;const u=1-Math.max(0,d)/84;if(R()>u*u*.95)continue;const X=bx(x),Y=by(y);if(X<0||Y<0||X>=W||Y>=H)continue;const q=at(X,Y);const e=5,gx1=lightSDF(PO,x+e,y)-lightSDF(PO,x-e,y),gy1=lightSDF(PO,x,y+e)-lightSDF(PO,x,y-e),l=Math.hypot(gx1,gy1)||1,cc=hex(u>.62?[0xffe79a,0xffdc78,0xfff3c8][R()*3|0]:[0xffc850,0xffba42,0xffd76c][R()*3|0]);push(base-200+u*150,X,Y,-gy1/l*mr,gx1/l,(60+34*R())*s,(12+8*R())*s,N()*.10,play(...cc,.5,0),play(...cc,.6,0),G1.z,6,.55+.4*u,.9);}}
   PO.g.forEach(g=>{if(g.over)base=G1.key+640;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const b of g.c){for(const[x,y,r]of[[b[0],b[1],b[2]],[b[3],b[4],b[5]]]){x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r);}}x0-=14;y0-=14;x1+=14;y1+=14;const A=(x1-x0)*(y1-y0),H0=PO.head||[0,0,1];
    const dirAt=(x,y,q)=>{if(g.head){const a=Math.atan2(y-H0[1]+6,x-H0[0]-8);return[-Math.sin(a)+Math.cos(a)*.18,Math.cos(a)+Math.sin(a)*.18];}const e=3,gx1=limb(g,x+e,y)[0]-limb(g,x-e,y)[0],gy1=limb(g,x,y+e)[0]-limb(g,x,y-e)[0],n=Math.hypot(gx1,gy1)||1;let tx=-gy1/n,ty=gx1/n;if(tx*q[2]+ty*q[3]<0){tx=-tx;ty=-ty;}const m=ss(14,0,-q[0])*.8,dx=mix(q[2],tx,m),dy=mix(q[3],ty,m),l=Math.hypot(dx,dy)||1;return[dx/l,dy/l];};
    const rooted=(x,y)=>{let v=1;for(const r of[g.root,g.hip])if(r)v=Math.min(v,ss(r[2]*.55,r[2]*1.15,Math.hypot(x-r[0],y-r[1])));return v;};
    if(g.head)for(let i=0;i<16;i++){const a=i*2.4,q=H0[2]*.62*Math.sqrt(i/16);push(base+z*20-1+i*.01,bx(H0[0]+Math.cos(a)*q),by(H0[1]+Math.sin(a)*q),-Math.sin(a)*mr,Math.cos(a),70*s,40*s,0,play(...pk(MID),.3,0),play(...pk(TOP),.3,0),G1.z,6,1,.6);}   // nothing behind Him ever shows through
    // pass: [stroke width, length, how many cover each spot, where from the edge (min,max depth)]
    [['edge',13,4.2,2.6],['fill',30,3.4,5.5],['body',18,5.2,3.8],['fine',10,6,2.2]].forEach(([k0,w0,ln,cov],pi)=>{const n=A/(w0*w0*ln)*cov;for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),q=limb(g,x,y),d=-q[0];let w=w0*(.75+.55*R())*Math.min(1,q[1]/34+.25),l=w*ln*(.75+.5*R());const rt=rooted(x,y);
      let C,C2;if(k0==='edge'){const du=-lightSDF(PO,x,y);if(d<-6||d>5||R()>rt)continue;if(g.fi&&du>6){C=pk(R()<.75?EDGE:RIM);C2=pk(RIM);}else if(du>12){if(R()<.35)continue;C=pk(R()<.6?GOLD:MID);C2=pk(MID);}else{C=pk(R()<.72?[[1,.80,.36],[1,.72,.27]]:RIM);C2=pk(GOLD);}}
      else{if(d<w*.34)continue;const u=cl(d/(q[1]*.92),0,1),up=limb(g,x,y-6)[0]-limb(g,x,y+6)[0];const du=g.fi?mix(-lightSDF(PO,x,y),d,.8*rt):-lightSDF(PO,x,y);let v=.20+.62*ss(2,30,du)+.10*u+cl(up/12,-1,1)*.10+(vn(x/34,y/34)-.5)*.26+N()*.08;v=mix(Math.max(v,.66),v,rt);const row=v<.06?RIM:v<.34?GOLD:v<.66?MID:TOP;C=pk(row);C2=pk(v<.33?GOLD:v<.7?MID:TOP);if(k0==='fine'&&!g.head&&R()<.022){C=C2=hex(R()<.5?0xffb8a0:0xbfe0ff);}}
      let[dx,dy]=dirAt(x,y,q);const an=N()*.10,ca=Math.cos(an),sa=Math.sin(an);[dx,dy]=[dx*ca-dy*sa,dx*sa+dy*ca];const f=R()<.5?-1:1;let bend=g.head?.16*f:N()*.05;
      push(base+z*20+pi*5+R()*4,bx(x),by(y),dx*f*mr,dy*f,l*s,w*s,bend,play(...C,.35,0),play(...C2,.45,0),G1.z,6,k0==='fill'?1:.96,k0==='edge'?.5:.8);}});z++;});
   if(PO.wounds&&(G1.pose==='paid'||G1.w))for(const[x,y,r]of PO.wounds)for(let i=0;i<7;i++)push(base+z*20+R()*4,bx(x+N()*r*.35),by(y+N()*r*.4+i*r*(y===176?.55:.12)),.08,1,r*2.2*s,r*1.15*s,0,hex(pk([0xc02a2a,0xa81c28,0xd8402e])),hex(0xd8402e),G1.z,6,.95,.7);};
  const col=(i,dl,j)=>{const[L,a,b]=lab(c[i*4],c[i*4+1],c[i*4+2]);return rgb(cl(L+dl+N()*.035*j,0,1),a*1.06+N()*.016*j,b*1.06+N()*.02*j);};
  const FL=[[0xe8351f,0xff7a3c,0x2a0a20],[0xfffbea,0xf6e6ff,0xf4b62a],[0x6f5be0,0xa58cff,0xffe07a],[0xffce2e,0xffe98a,0xb85a14],[0xff7fae,0xffc2d6,0xffe07a],[0x3f7cf0,0x9cc8ff,0xfff0a8]];
  let bl=null;const grass=()=>{   // every blade and flower remembers its root, so that whatever stands just behind it can wear it
  // ── the grass, blade by blade, and the flowers that open where He runs
  {const g=3*k;for(let y=0;y<H;y+=g)for(let x=0;x<W;x+=g){const X=x+R()*g,Y=y+R()*g,i=at(X,Y);if(c[i*4+3]!==1)continue;bl=[X,Y];const t=f[i*4+2],v=f[i*4+3],u=foc/t;if(t>46)continue;
    const bh=(.12+.30*R()*R()+.08*R())*(1+.7*vn(X/W*9,Y/H*20)),l=cl(bh*u,7*k,150*k),w=cl(.0125*u,1.5*k,6.5*k)*(.7+.6*R());
    if(R()<.62*g*g/(w*l)*1.35){const le=N()*.20+1.05*(vn(X/W*4+3,Y/H*7)-.42),dx=Math.sin(le),dy=-Math.cos(le);push(key(t,1,3),X+dx*l*.5,Y+dy*l*.5,dx,dy,l,w,-le*.45+(R()-.5)*.35,col(i,R()<.35?.09:-.02,1.1),col(i,.10,1.2),t,4,.95);}
    const wx=(X/W-.5)*t*(o.ov||1),co=vn(wx*1.25+7+o.seed*3.7,t*.55),kind=Math.floor(vn(wx*.85+30+o.seed*1.9,t*.28+4)*8.5)%6,near=ss(.18,.75,v);
    const dens=(.0011+.012*ss(.60,.80,co))*(.45+1.1*near)*Math.min(1,(9/t)**.5)*(o.flora??1)*.62;
    if(t<34&&R()<dens*g*g/(k*k)*.34*(t<7?.5:1)){const F=FL[kind],r=cl((.030+.028*R())*u,2.6*k,24*k),st=(.12+.16*R())*u,ky=key(t*.985,1,4)+400,fy=Y-st;
      push(ky-1,X,Y-st*.5,.06,-1,st,cl(.009*u,1.2*k,4*k),N()*.2,col(i,-.05,.6),col(i,.04,.6),t,4,.95);
      const lit=x=>{const[L,a,b]=lab(...x);const s=mix(.62,1.02,ss(.12,.6,v));return rgb(cl(L*s+.02*N(),0,1),a*mix(.8,1,near)+(1-near)*.012,b*mix(.6,1,near)-(1-near)*.045);};
      const n=r>5*k?6:3,tw=R()*6.28,sq=.62+.2*R();for(let q=0;q<n;q++){const A=tw+q*6.2832/n+N()*.12,px=Math.cos(A),py=Math.sin(A)*sq;push(ky+q,X+px*r*.55,fy+py*r*.55,px,py,r*1.25,r*.95,N()*.1,lit(hex(F[0])),lit(hex(F[1])),t,4,1,1.2);}
      push(ky+9,X,fy,1,.1,r*.62,r*.56,0,lit(hex(F[2])),lit(hex(F[2])),t,4,1,1.4);}}}
  bl=null;
  if(o.front!==0){const L=o.shape==='land',N1=(L?150:120)*Math.min(1.3,o.flora??1),D=[];for(let e=0;e<N1;e++){const X=R()*W,Y=R()*H,i=at(X,Y),t=f[i*4+2];if(c[i*4+3]!==1||t<8.5||t>44||vn(X/W*5+o.seed,t*.23)<.40||FG.some(g=>!g.air&&Math.abs(X-g.x)<g.h*.55&&Math.abs(Y-g.y)<g.h*.24))continue;D.push([t,X,Y,i]);}
   D.sort((a,b)=>b[0]-a[0]);for(const[t,X,Y,i]of D){const u=foc/t,r=(.30+.42*R())*u*(1+t*.018),n=Math.round(cl(r*r/(16*k*k),10,70)),B=lab(c[i*4],c[i*4+1],c[i*4+2]),pk=R()<.24,ky=key(t*.985,1,4)+300,w0=cl(r*.42,3*k,17*k),HU=pk?[.10,.0]:[-.02+N()*.02,.01+N()*.02];
    for(let q=0;q<n;q++){const v=q/n,a=R()*Math.PI,rr=Math.sqrt(R())*r,px=Math.cos(a)*rr*1.15,py=-Math.sin(a)*rr*.95,up=-py/r,li=cl(B[0]+mix(-.20,.13,cl(up*.9+v*.35-.1+(px/r)*((LT[0]*W-X)/W)*.5,0,1)),0,1),C=rgb(li,B[1]*.8+HU[0]*(.4+up),B[2]*.8+HU[1]),dx=px/r+N()*.35,dy=-.55-up*.5+N()*.3,z=Math.hypot(dx,dy);
     push(ky+v*200,X+px,Y+py,dx/z,dy/z,w0*(1.7+.6*R()),w0*(.8+.4*R()),N()*.15,play(...C,1.1,1.4),play(...C,1.6,2),t,24,1,1.2);}}}
  };
  // His light, painted the way Van Gogh painted a sun: short warm dashes standing round Him
  const ring=g=>{const hd=g.P.head||[0,0,1];return[(((hd[0]-g.P.a[0])*g.s*g.m)+g.x)/W,((hd[1]+130-g.P.a[1])*g.s+g.y)/H,.09*g.h/H,(g.halo||.62)*g.h/H,760*(g.h/H/.33)**1.2*(g.hn||1),g.z];};
  const halo=g=>{const{c}=full;const[hx,hy,r0,r1,hN,hz]=g;for(let q=0;q<hN;q++){const A=R()*6.2832,rr=mix(r0,r1,Math.pow(R(),1.35))*H,X=hx*W+Math.cos(A)*rr,Y=hy*H+Math.sin(A)*rr*1.08;if(X<0||Y<0||X>=W||Y>=H)continue;const i=at(X,Y),m=c[i*4+3],t=full.f[i*4+2];if(o.skin&&m===42&&t<hz+1)continue;const fa=1-(rr/H-r0)/(r1-r0);if(R()>.25+.75*fa)continue;
    const C=lab(...hex([0xfff3b8,0xffd95e,0xffb23c,0xffe9c8][R()*4|0])),B=lab(c[i*4],c[i*4+1],c[i*4+2]),z=.86+.12*fa;const cc=rgb(mix(B[0],C[0],z),mix(B[1],C[1],z),mix(B[2],C[2],z));const w=(3.6+3*R())*k,l=w*(6+5*R());
    push(FK(hz+.7)+1.5e3+R()*900,X,Y,Math.cos(A),Math.sin(A)*1.08,l,w,N()*.05,cc,play(...cc,1,1),t,5,.92,1.2);}};
  const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;}),LT=o.lit||(HIM[0]?[HIM[0].x/W,(HIM[0].y-HIM[0].h*.6)/H]:[.5,.2]);
  // ── THE PIECES. The picture is built the way a stage is: a sky, the ground, and then every tree, house and person as a thing of its own,
  // each painted whole (also where another stands in front of it). The page can then move round them as one moves round real things,
  // and nothing is ever bent (Fred: "it feels like it is a cloth rather than a scene").
  const PC=o.pieces||{},LY=[],only=async(m,i,thing)=>{await gbuffer({...window.__gb,sel:[m,i]});c=G.c;f=G.f;for(let q=0;q<gw*gh*4;q+=4)if(c[q+3]<0)c[q]=c[q+1]=c[q+2]=0;prep(thing);form();},T={push,play,hex,lab,rgb,mix,ss,cl,R,N,vn,at,c:full.c,f:full.f,W,H,k,FK,FG,col:(i,a,b)=>col(i,a,b),pick:a=>a[R()*a.length|0]},fx=(e,L)=>{const q=S;S=L;window.FX({fx:[e]},T);S=q;};
  const layer=(kind,z,x={})=>{const l={kind,z,S:[],c:null,wash:[],...x};LY.push(l);return l;},take=l=>{S=l.S;l.c=c;l.f=f;};
  // STARS (Dec 28): each one a little sun — rings of short bent dashes, blue air outside, gold, and a white heart
  const stars=pane=>{if(!pane&&!o.stars)return;const L=o.shape==='land',fc=full.c;let a=0,n=0;for(let i=0;i<gw*gh;i+=97){n++;if(fc[i*4+3]===0)a++;}const want=Math.max(3,Math.round(o.stars*Math.min(1,a/n*(L?2.1:1.9)))),P=[],free=(x,y)=>x>0&&y>0&&x<W&&y<H&&fc[at(x,y)*4+3]===0,A=W/H,mo=o.moon||[0,0,0];
   for(let t=0;t<(pane?0:1600)&&P.length<want;t++){const u=P.length/want,r=(P.length<want*.28?.0135+.006*R():.0055+.006*R())*H*(L?1.25:1),x=R()*W,y=(.02+.95*R())*H;if(!free(x,y)||!free(x-r*1.6,y)||!free(x+r*1.6,y)||!free(x,y+r*1.8))continue;if(Math.hypot(x/H-o.gp[0]*A,y/H-o.gp[1])<o.gr*.42||mo[2]&&Math.hypot(x/H-mo[0]*A,y/H-mo[1])<mo[2]*4.5||P.some(q=>Math.hypot(q[0]-x,q[1]-y)<(q[2]+r)*2.9)||FG.some(q=>Math.abs(x-q.x)<q.h*(q.pose?.42:.34)+r*3&&y>q.y-q.h*1.10-r*3&&y<q.y+r*2))continue;P.push([x,y,r]);}
   if(pane)for(const e of pane)P.push([e[0]*W,e[1]*H,e[2]*H]);
   for(const[x,y,r]of P){const big=r>.011*H,B=pane?FK(13)+900:-9.9e5+P.length,q=at(x,y)*4,bg=[c[q],c[q+1],c[q+2]];
    // first its glow, laid solid, so no dark shows between the dashes
    for(const[r1,n1,C,m]of[[2.3,big?46:0,0x5f7fe4,.34],[1.65,34,0xe8a444,.72],[1.0,22,0xffd866,.95],[.45,8,0xfff6cc,1]])for(let e=0;e<n1;e++){const t=R()*6.2832,d=r*r1*Math.sqrt(R()),k1=hex(C).map((v,z)=>mix(bg[z],v,m*(1-.45*(d/(r*r1))*(r1>1?1:0))));push(B-60-r1*10+R()*4,x+Math.cos(t)*d,y+Math.sin(t)*d,-Math.sin(t),Math.cos(t),r*r1*.75,r*r1*.34,-.10,play(...k1,.6,1),play(...k1,.9,1),9,6,.92,.9);}
    for(const[rr,n1,w,C,m]of[[2.5,19,.22,[0x5a7ae8,0x7a9cf0,0x6a62d8],.40],[1.95,19,.26,[0x7fb8f0,0x9fd4f4,0x8fa0f4],.60],[1.42,16,.30,[0xffc94a,0xffdc7a,0xffb23c],.90],[.92,11,.38,[0xffe27a,0xfff0a8,0xffd458],1],[.42,4,.62,[0xfffbe4,0xffffff,0xfff3c0],1]]){if(!big&&rr>2.2)continue;const p0=R()*6.28;for(let e=0;e<n1;e++){const t=p0+(e+R()*.5)/n1*6.2832,R1=r*rr*(1+N()*.05),k1=hex(C[R()*C.length|0]).map((v,z)=>mix(bg[z],v,m)),l=6.2832*R1/n1*(1.25+.75*R());push(B+(3-rr)*60+R()*4,x+Math.cos(t)*R1,y+Math.sin(t)*R1,-Math.sin(t),Math.cos(t),l,Math.max(2.2*k,r*w),-l/(R1*8),play(...k1,.7,1),play(...k1,1,1.5),9,6,.96,1.15);}}
    for(const a of[.4,1.7])push(B+195,x,y,Math.cos(a),Math.sin(a),r*.62,r*.40,.05,hex(0xfffdf0),hex(0xffffff),9,6,1,1);
    if(big)for(let e=0;e<9;e++){const t=(e+.3*R())/9*6.2832,R1=r*(3.0+.5*R()),k1=hex([0xffe28a,0xfff6d0,0xffc850][R()*3|0]).map((v,z)=>mix(bg[z],v,.72));push(B+200,x+Math.cos(t)*R1,y+Math.sin(t)*R1,Math.cos(t),Math.sin(t),r*.8,Math.max(2*k,r*.17),0,k1,k1,9,6,.92,1);}}};
  const sky=layer('sky',1e4);await only(1,0);take(sky);body();stars();
  let ground=null;if(PC.ground){ground=layer('ground',5e3);await only(2,0);take(ground);body();grass();}
  const feet=FG.filter(g=>g.img&&!g.air&&g.h>.09*H).sort((a,b)=>b.h-a.h)[0]||HIM.find(g=>!g.air)||HIM[0]||FG[0],zf=feet?feet.z:7;
  if(PC.objs){await only(4,0,1);let zs=[];for(let i=0;i<gw*gh;i+=7)if(c[i*4+3]>=0)zs.push(f[i*4+2]);if(zs.length>30){zs.sort((a,b)=>a-b);const l=layer('built',zs[zs.length*.12|0]);take(l);body();}}
  for(const[i,t]of(PC.trees||[]).entries()){if(t.z<.7)continue;await only(3,i,1);let m=0;for(let q=0;q<gw*gh;q+=3)if(c[q*4+3]>=0)m++;if(m<25)continue;const l=layer('tree',t.z,{x:0,tw:t.s*foc/t.z*.07});take(l);body();let b=0,bx=0,bn=0;for(let y=gh-1;y>=0&&!bn;y--)for(let x=0;x<gw;x++)if(c[(y*gw+x)*4+3]===42||c[(y*gw+x)*4+3]===40){b=y;bx+=x;bn++;}if(bn){l.x=bx/bn/gx;l.y=b/gx;}}
  c=full.c;f=full.f;form();
  for(const g of FG){let l;if('on'in g)l=LY.find(q=>q.him===HIM[0])||layer('light',HIM[0].dz||HIM[0].z,{x:HIM[0].x,y:HIM[0].y,air:HIM[0].air,him:HIM[0],fig:HIM[0],tw:HIM[0].h*.22});else if(g.pose)l=LY.find(q=>q.him===g);if(!l)l=layer(g.pose?'light':'one',g.dz||g.z,{x:g.x,y:g.y,air:g.air,him:g.pose?g:null,fig:g,tw:g.pose?g.h*.22:g.h*.30*(g.wide||1)});(l.figs=l.figs||[]).push(g);S=l.S;
    if(g.pose){if(g.halo!==0)halo(ring(g));light(g);}else if(/^sheep/.test(g.img))window.LIFE({...g,L:[LT[0]*W,LT[1]*H],dim:o.tint?o.tint.map(v=>mix(1,v,.8)):[.86,.88,1]},T);else{const li=window.LIFE(g,T);if(li)g.pale=li.face;const w=window.CELL(g,await pic(window.__img[g.img]),{lab,rgb,push,play,R,N,cl,mix,ss,k,S,L:[LT[0]*W,LT[1]*H],base:g.key-19,tint:o.tint||[.80,.84,.98],rim:o.rim??.7,...around(g)});l.wash.push({g,im:w,key:g.key-20});if(w.face)l.wash.push({g,im:w.face,key:w.end});if(li)li.halo(w.end+1);}}
  // the colour of the air over someone and of the ground under them, to be thrown back onto them
  function around(g){const q=(x0,x1,y0,y1)=>{let a=[0,0,0],m=0;for(let e=0;e<500;e++){const x=g.x+(x0+(x1-x0)*R())*g.h,y=g.y+(y0+(y1-y0)*R())*g.h;if(x<0||y<0||x>=W||y>=H)continue;const i=at(x,y)*4;for(let c=0;c<3;c++)a[c]+=full.c[i+c];m++;}return m?a.map(v=>v/m):[.5,.5,.5];};return{sky:q(-.8,.8,-1.35,-.45),gnd:g.air?q(-.8,.8,-.1,.5):q(-.55,.55,-.06,.12)};}
  const near=(x,y)=>LY.filter(l=>l.fig).sort((a,b)=>Math.hypot(a.x-x*W,a.y-a.fig.h*.5-y*H)-Math.hypot(b.x-x*W,b.y-b.fig.h*.5-y*H))[0];
  for(const h of o.halos||[]){S=near(h[0],h[1]).S;halo(h);}
  let fire=null;const mat=(x,y)=>full.c[at(x,y)*4+3];
  if(o.starat){const q=S;S=(ground||sky).S;stars(o.starat);S=q;}
  for(const e of o.fx||[]){let q;
   if(e.k==='rain'){q=[];fx(e,q);for(const s of q)((mat(s[1],s[2])===0||!ground)?sky:ground).S.push(s);}
   else if(e.k==='birds'||(e.k==='line'&&!e.z&&!e.tie))fx(e,sky.S);else if(e.k==='steps')fx(e,ground.S);
   else if(e.tie){const l=layer('air',HIM[0].z-.01);fx(e,l.S);}
   else if(e.k==='rays'){const n=near(e.x,e.y);if(!e.z&&n&&!n.him&&e.r1<.1)fx({...e},n.S);else if(!e.z&&e.r1>.2||e.z>=11)fx(e,sky.S);else if(!e.z)fx(e,ground.S);else{const h=LY.find(l=>l.him);fx(e,h.S);}}
   else if(e.k==='fall')fx(e,layer('air',e.z).S);
   else if(e.k==='dots'&&e.m){for(const l of LY)if(l.c&&l!==sky){const f0=T.c;T.c=l.c;T.f=l.f;fx(e,l.S);T.c=f0;T.f=full.f;}}
   else if(e.k==='dots'&&(e.z||!fire))fx(e,(ground||sky).S);
   else{fire=fire||layer('fire',e.z||6.9);fx(e,fire.S);}}
  // 2.5D (Dec 27): what grows right at your feet, nearer than anyone in the picture: a few big blades and flowers in the two front corners
  if(ground&&o.front!==0){const l=layer('near',zf/1.6,{x:0}),S0=S,L=o.shape==='land',ov=o.ov||1,x0=W/2-W/ov/2,Y0=(L?1.01:.815)*H,HT=(L?.25:.175)*H*(o.front||1),WD=W/ov*(L?.13:.21);S=l.S;
   const base=(x,y)=>{for(let q=0;q<30;q++){const i=at(x+N()*.10*W,y-R()*.10*H);if(full.c[i*4+3]===1)return[full.c[i*4],full.c[i*4+1],full.c[i*4+2]];}return null;},tone=(C,d,a=1)=>{const[l0,a0,b0]=lab(...C);return rgb(cl(l0+d,0,1),a0*a,b0*a);};
   for(const sd1 of[-1,1]){const ex=sd1<0?x0:W-x0,out=(sd1<0?x0:x0)+4*k,n=Math.round(L?120:135);let fl=0;
    for(let q=0;q<n;q++){const u=q/n,uu=R(),X=ex-sd1*(uu*WD)+sd1*(R()<.35?R()*out:0),ed=cl(1-uu,0,1),row=u,h=HT*(.22+.78*Math.pow(ed,.8))*(.55+.5*R())*(1-.62*row*row),Y=Y0+(row*.085*Math.sqrt(ed)+(R()-.5)*.012)*H,ln=-sd1*(.10+.30*R())+N()*.12,w=(L?15:15)*k*(.6+.8*R()),C=base(X,Y0-.03*H);if(!C)continue;const z=.6+u;
     const p=[[X,Y],[X+ln*h*.12,Y-h*.36],[X+ln*h*.42,Y-h*.70],[X+ln*h*.95,Y-h]];push(q*40,X,Y-h*.5,0,-1,h,w,0,play(...tone(C,-.17+.10*u,1.05),1,1),play(...tone(C,-.04+.10*u,1.12),1.2,1),zf/1.6,6,.98,1.25);S[S.length-1].path=p.flat();
     if(R()<.16&&ed>.12&&fl<(L?11:10)){fl++;const[tx1,ty1]=p[3],F=FL[Math.floor(vn(ex/W*3+o.seed*1.7,fl*.23)*8.5)%6],r=(L?25:27)*k*(.75+.5*R()),ky=q*40+20,G0=lab(...C)[0],lit=x=>{const[a,b,c1]=lab(...hex(x));return rgb(cl(a*mix(.66,1.0,ss(.25,.62,G0))+.02*N(),0,1),b,c1);},m=6,tw=R()*6.28,sq=.62+.2*R();
      for(let e=0;e<m;e++){const A=tw+e*6.2832/m+N()*.1,px=Math.cos(A),py=Math.sin(A)*sq,b=py*.09;push(ky+e,tx1+px*r*.6,ty1+py*r*.6,px,py,r*1.35,r*1.02,N()*.1,tone(lit(F[0]),-b),tone(lit(F[1]),-b),1,6,1,1.25);}push(ky+9,tx1,ty1,1,.1,r*.66,r*.58,0,lit(F[2]),lit(F[2]),1,6,1,1.4);}}}
   S=S0;}
  // a blade that stands in front of someone's feet goes with them
  if(ground){const st=LY.filter(l=>l.kind!=='near'&&(l.fig||l.kind==='tree')&&!l.air&&l.y);ground.S=ground.S.filter(s=>{if(!s.root)return true;let best=null;for(const l of st)if(s.z<l.z&&Math.abs(s.root[0]-l.x)<l.tw&&s.root[1]>=l.y-2*k&&s[2]-s[5]*.6<l.y+2*k&&(!best||l.z<best.z))best=l;if(best){s[0]=8e6+s[0]*1e-3;best.S.push(s);return false;}return true;});}
  LY.sort((a,b)=>b.z-a.z||(a.him?-1:1)-(b.him?-1:1));if(ground){LY.splice(LY.indexOf(ground),1);LY.splice(1,0,ground);}
  const VS=`#version 300 es
  precision highp float;layout(location=0) in vec2 q;layout(location=1) in vec3 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;layout(location=4) in vec4 d;layout(location=5) in vec3 e;layout(location=6) in vec4 g;layout(location=7) in vec4 g2;
  uniform vec2 RES;out vec2 uv;flat out vec3 c1,c2;flat out vec4 s;flat out float ord,asp,rib;
  void main(){ // a:order,x,y  b:dx,dy,len,wid  c:bend,r,g,b  d:r2,g2,b2,seed  e:cls,op,imp
   vec2 D=normalize(b.xy),P=vec2(-D.y,D.x);float t=q.x-.5;vec2 p=a.yz+D*t*b.z+P*(q.y*b.w*.62+c.x*(.25-t*t)*b.z);
   rib=0.;if(g2.z!=0.||g2.w!=0.){rib=1.;float u=q.x*3.;vec2 A=g.xy,B=g.zw,C=g2.xy,E=g2.zw;p=A*(-(u-1.)*(u-2.)*(u-3.)/6.)+B*(u*(u-2.)*(u-3.)/2.)+C*(-u*(u-1.)*(u-3.)/2.)+E*(u*(u-1.)*(u-2.)/6.);
    vec2 T=A*(-(3.*u*u-12.*u+11.)/6.)+B*((3.*u*u-10.*u+6.)/2.)+C*(-(3.*u*u-8.*u+3.)/2.)+E*((3.*u*u-6.*u+2.)/6.);T=normalize(T+1e-5);p+=vec2(-T.y,T.x)*q.y*b.w*.62;}
   uv=q;c1=c.yzw;c2=d.xyz;s=vec4(d.w,e);ord=a.x;asp=b.z/b.w;gl_Position=vec4(p.x/RES.x*2.-1.,1.-p.y/RES.y*2.,0.,1.);}`;
  const FS=`#version 300 es
  precision highp float;in vec2 uv;flat in vec3 c1,c2;flat in vec4 s;flat in float ord,asp,rib;uniform sampler2D M;uniform vec2 RES;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float u=uv.x,v=uv.y,sd=s.x;
   float br=n(vec2(v*5.+sd,u*1.4+sd))*.55+n(vec2(v*13.+sd*1.7,u*2.6))*.45;
   float hd=.42/max(asp,1.2);float half1=u<hd?sqrt(max(0.,1.-pow((hd-u)/hd,2.))):mix(1.,.74,smoothstep(.3,1.,u));half1*=.86+.14*n(vec2(u*asp*1.2,sd));
   if(rib>.5)half1*=mix(1.,.34+.80*pow(sin(3.14159*pow(clamp(u*.96+.03,0.,1.),.35+.75*fract(sd*.37))),.8),.85); // the hand presses, then lifts — each one somewhere else
   float k=s.y;bool leaf=k>19.;if(leaf){k-=20.;half1=pow(max(0.,sin(3.14159*pow(clamp(u*.98+.01,0.,1.),.62))),.80)*(.90+.10*n(vec2(u*4.,sd)));}
   float ed=1.-smoothstep(half1-.16,half1,abs(v)+.10*(br-.5));
   float end=.70+.30*n(vec2(v*4.5+sd*2.3,sd));if(!leaf){ed*=1.-smoothstep(end-.05,end+.02,u);ed*=smoothstep(-.10,.10,br-(u-.62)*1.05);}
   vec4 m=texture(M,vec2(gl_FragCoord.x/RES.x,1.-gl_FragCoord.y/RES.y));float z=(br-.5)*.5;
   if(k>.5&&k<1.5)ed*=smoothstep(.30,.48,m.r+z*.22);else if(k>1.5&&k<2.5)ed*=smoothstep(.30,.48,m.g+z*.22);else if(k>2.5&&k<3.5)ed*=smoothstep(.2,.4,m.b+z*.5);else if(k<.5||(k>4.5&&k<5.5))ed*=1.-smoothstep(.42,.60,max(m.r,max(m.g,m.b))+z*.2);
   float a=ed*s.z;if(a<.02)discard;
   vec3 c=mix(c1,c2,smoothstep(.30,.72,br+.28*v));c*=.93+.15*br;if(leaf)c*=1.+.10*v-.13*smoothstep(.09,.0,abs(v+.05*sin(u*5.+sd)))*step(6.,1./max(fwidth(v),1e-4));
   float ht=(.30+.62*br+.30*smoothstep(.45,.85,abs(v)/max(half1,.01)))*s.w*(1.-.45*u);
   o0=vec4(c,a);o1=vec4(ht,ord,0.,a);}`;
  gl.canvas.width=gl.canvas.height=16;const A=tex(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),B=tex(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),F=fb(A,B),O=tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST),FO=fb(O),X1=tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST),FX1=fb(X1);
  gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,FX1);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);
  const px8=(w,h,d)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);return t;},un=(p,n)=>gl.getUniformLocation(p,n);
  const pu=prog(VQ,`#version 300 es
  precision highp float;uniform sampler2D U;uniform vec2 RES;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){vec2 p=gl_FragCoord.xy/RES;vec4 u=texture(U,vec2(p.x,1.-p.y));float a=u.a;o0=vec4(u.rgb,a);o1=vec4(.25,0.,0.,a);}`),pr=prog(VS,FS);

  const va=gl.createVertexArray();gl.bindVertexArray(va);const sb=gl.createBuffer(),SG=16,st=[];for(let i=0;i<=SG;i++)st.push(i/SG,-1,i/SG,1);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(st),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer(),CH=20000,qv2=quad();
  const ps=prog(`#version 300 es
  layout(location=0) in vec2 p;uniform vec4 Q;uniform vec2 RES,TW;out vec2 u;void main(){vec2 e=vec2(p.x*.5+.5,.5-p.y*.5);u=vec2(TW.x<0.?1.-e.x:e.x,e.y);vec2 q=(e-vec2(.5,.5))*Q.zw;float a=TW.y;q=Q.xy+.5*Q.zw+mat2(cos(a),sin(a),-sin(a),cos(a))*q;gl_Position=vec4(q.x/RES.x*2.-1.,1.-q.y/RES.y*2.,0.,1.);}`,`#version 300 es
  precision highp float;in vec2 u;uniform sampler2D A;uniform vec4 Q;uniform vec2 L,TW;uniform vec3 TINT;uniform float ORD,RIM,K;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
  void main(){vec4 a=texture(A,u);if(a.a<.01)discard;vec3 c=a.rgb/a.a;vec2 d=normalize(L-(Q.xy+Q.zw*vec2(TW.x<0.?1.-u.x:u.x,u.y)));d.x*=TW.x<0.?-1.:1.;vec2 e=d/Q.zw;
   float r=0.,b=0.;for(int i=1;i<=6;i++){float s=float(i);r+=1.-texture(A,u+e*s*2.6*K).a;b+=1.-texture(A,u-e*s*7.*K).a;}r/=6.;b/=6.;
   c*=mix(vec3(1.),TINT,.35+.65*b);float l=dot(c,vec3(.3,.59,.11));c=c*(1.+r*RIM*vec3(1.5,.75,.10))+r*RIM*.16*vec3(1.,.8,.4)*smoothstep(.16,.42,l);c=min(c,1.); // the ink line stays ink
   o0=vec4(c,a.a);o1=vec4(.34,ORD,0.,a.a);}`);
  const lift=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);return t;};
  const FV=`#version 300 es
  precision highp float;uniform sampler2D A,B;uniform vec2 RES;layout(location=0) out vec4 o;
  float hg(vec2 p){vec4 q=texture(B,p);return q.r+.25*(1.-q.a);}
  void main(){vec2 p=gl_FragCoord.xy/RES,e=1./RES;float x=hg(p+vec2(e.x,0))-hg(p-vec2(e.x,0)),y=hg(p+vec2(0,e.y))-hg(p-vec2(0,e.y));
   vec3 n=normalize(vec3(-x*1.55,-y*1.55,1.));vec3 L=normalize(vec3(-.45,.62,.75));float d=dot(n,L)/L.z;vec4 q=texture(A,p);if(q.a<.004){o=vec4(0);return;}vec3 c=q.rgb/q.a;c*=mix(1.,d,.40);c+=.10*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),40.)*smoothstep(1.04,1.3,d);
   o=vec4(clamp(c,0.,1.)*q.a,q.a);}`;
  const pv=prog(VQ,FV),pc=prog(VQ,`#version 300 es
  precision highp float;uniform sampler2D A;out vec4 o;void main(){o=texelFetch(A,ivec2(gl_FragCoord.xy),0);}`);let total=0;const zero=px8(1,1,new Uint8Array(4)),OUT=[],scr=document.createElement('canvas'),sx=scr.getContext('2d');
  for(const l of LY){const S=l.S;S.sort((a,b)=>a[0]-b[0]);const n=S.length;total+=n;if(!n&&!l.c)continue;const D=new Float32Array(Math.max(1,n)*26);for(let i=0;i<n;i++){D.set(S[i],i*26);D[i*26]=i/n;if(S[i].path)D.set(S[i].path,i*26+18);}
   const c=l.c;let mt=zero;gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.disable(gl.BLEND);gl.viewport(0,0,W,H);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);gl.activeTexture(gl.TEXTURE0);
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   if(c){// whose paint may land where, and a first thin coat under everything
    const mk=[1,2,3].map(z=>{const a=new Float32Array(gw*gh);for(let i=0;i<a.length;i++)a[i]=cls(c[i*4+3])===z?1:0;return blur(a,Math.max(1,Math.round(gw/W*2)));}),M=new Uint8Array(gw*gh*4);for(let i=0;i<gw*gh;i++){M[i*4]=mk[0][i]*255;M[i*4+1]=mk[1][i]*255;M[i*4+2]=mk[2][i]*255;M[i*4+3]=255;}mt=px8(gw,gh,M);
    const w0=new Float32Array(gw*gh);for(let i=0;i<w0.length;i++)w0[i]=c[i*4+3]>=0?1:0;const wb=blur(w0,2),bl=[0,1,2].map(z=>{const a=new Float32Array(gw*gh);for(let i=0;i<a.length;i++)a[i]=c[i*4+z]*w0[i];return blur(a,2);}),U=new Uint8Array(gw*gh*4);
    for(let i=0;i<gw*gh;i++){const v=wb[i];if(v<.02)continue;const[L,a,b]=lab(bl[0][i]/v,bl[1][i]/v,bl[2][i]/v),q=c[i*4+3]>=30&&c[i*4+3]<37||c[i*4+3]===60?rgb(L*.94,a*1.08+.010,b*1.16):rgb(L*.86,a*1.05+.012,b);U[i*4]=q[0]*255;U[i*4+1]=q[1]*255;U[i*4+2]=q[2]*255;U[i*4+3]=l.kind==='sky'?255:255*ss(.55,.85,v);}
    gl.useProgram(pu);gl.uniform2f(un(pu,'RES'),W,H);const ut=px8(gw,gh,U);gl.bindVertexArray(qv2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.deleteTexture(ut);}
   const cuts=l.wash.map(s=>{const i=S.findIndex(a=>a[0]>=s.key);return[i<0?n:i,s];}).sort((a,b)=>a[0]-b[0]),wash=([q,{g,im}])=>{const w=im.width*g.h/im.height,t=(gl.activeTexture(gl.TEXTURE1),lift(im));gl.bindVertexArray(qv2);gl.useProgram(ps);const u=z=>un(ps,z);gl.uniform1i(u('A'),1);gl.uniform4f(u('Q'),g.x-w/2,g.y-g.h,w,g.h);gl.uniform2f(u('RES'),W,H);gl.uniform2f(u('L'),0,0);gl.uniform2f(u('TW'),g.flip?-1:1,g.rot||0);gl.uniform3f(u('TINT'),1,1,1);gl.uniform1f(u('ORD'),0);gl.uniform1f(u('RIM'),0);gl.uniform1f(u('K'),k);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.deleteTexture(t);gl.activeTexture(gl.TEXTURE0);};
   gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);const ends=[...cuts.map(x=>x[0]),n];let q=0;
   for(let z=0;z<=cuts.length;z++){while(q<ends[z]){gl.useProgram(pr);gl.uniform2f(un(pr,'RES'),W,H);gl.uniform1i(un(pr,'M'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mt);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,ib);const cnt=Math.min(CH,ends[z]-q);let off=q*104;for(const[a,m]of[[1,3],[2,4],[3,4],[4,4],[5,3],[6,4],[7,4]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,m,gl.FLOAT,false,104,off);gl.vertexAttribDivisor(a,1);off+=m*4;}gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SG+1)*2,cnt);gl.finish();q+=cnt;}if(cuts[z])wash(cuts[z]);}
   if(mt!==zero)gl.deleteTexture(mt);gl.disable(gl.BLEND);
   gl.bindVertexArray(qv2);gl.bindFramebuffer(gl.FRAMEBUFFER,FO);gl.useProgram(pv);gl.uniform2f(un(pv,'RES'),W,H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B);gl.uniform1i(un(pv,'A'),0);gl.uniform1i(un(pv,'B'),1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.activeTexture(gl.TEXTURE0);
   if(o.maps){const p=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);let x0=W,x1=-1,y0=H,y1=-1;for(let y=0;y<H;y++){let hit=false;for(let x=0;x<W;x++)if(p[(y*W+x)*4+3]>5){if(x<x0)x0=x;if(x>x1)x1=x;hit=true;}if(hit){const Y=H-1-y;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}}
    if(x1<0)continue;if(l.kind==='sky'||l.kind==='ground'){x0=0;x1=W-1;}const w=x1-x0+1,h=y1-y0+1,d=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=((H-1-y0-y)*W+x0+x)*4,t=(y*w+x)*4,a=p[s+3];if(!a)continue;for(let e=0;e<3;e++)d[t+e]=p[s+e]*255/a;d[t+3]=a;}
    OUT.push({l,x:x0,y:y0,w,h,d});}
   // and onto the whole picture, as it looks when nobody tilts
   gl.bindFramebuffer(gl.FRAMEBUFFER,FX1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pc);gl.uniform1i(un(pc,'A'),0);gl.bindTexture(gl.TEXTURE_2D,O);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);}
  const w1=Math.round(W/(o.ov||1)),x1=Math.round((W-w1)/2);{const p=new Uint8Array(w1*H*4);gl.bindFramebuffer(gl.FRAMEBUFFER,FX1);gl.readPixels(x1,0,w1,H,gl.RGBA,gl.UNSIGNED_BYTE,p);const d=new Uint8ClampedArray(w1*H*4);for(let y=0;y<H;y++)d.set(p.subarray((H-1-y)*w1*4,(H-y)*w1*4),y*w1*4);window.__flat=toURL(d,w1,H);}
  if(o.maps){
   // how near the ground is, on a coarse net: 1 = where the child stands, 0 = the far sky. The ground is the only thing that has near and far in it.
   const nx=24,ny=40,net=[];let top=H;if(ground){const g=OUT.find(q=>q.l===ground),v=new Float32Array(gw*gh);top=g.y;for(let x=0;x<gw;x++){let u=0;for(let y=gh-1;y>=0;y--){const i=y*gw+x;if(ground.c[i*4+3]>=0)u=zf/ground.f[i*4+2];v[i]=u;}}const br=Math.round(gw*.012),b=blur(blur(v,br),br),one=blur(blur(new Float32Array(gw*gh).fill(1),br),br);for(let i=0;i<b.length;i++)b[i]/=one[i];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)net.push(Math.round(b[Math.min(gh-1,Math.round((g.y+(H-g.y)*j/ny)*gx))*gw+Math.min(gw-1,Math.round(i/nx*(gw-1)))]*1000)/1000);}
   const sk=OUT.find(q=>q.l===sky),hs=Math.min(H,ground?Math.round(Math.max(...(()=>{const g=OUT.find(q=>q.l===ground),r=[];for(let x=0;x<W;x+=4){let y=0;while(y<g.h&&g.d[(y*W+x)*4+3]<250)y++;r.push(g.y+y);}for(let y=g.h-1;y>=0;y-=2){let m=0;for(let x=0;x<W;x+=4)if(g.d[(y*W+x)*4+3]<40)m++;if(m>W*.01){r.push(g.y+y);break;}}return r;})())+H*.03):H),gr=OUT.find(q=>q.l===ground),big=document.createElement('canvas');big.width=W;big.height=hs+(gr?gr.h+4:0);const bx=big.getContext('2d');
   const put=(cx,q,x,y,h=q.h)=>{const i=new ImageData(q.d,q.w,q.h);cx.putImageData(i,x,y,0,0,q.w,h);};put(bx,sk,0,0,hs);if(gr)put(bx,gr,0,hs+4);window.__bg=big.toDataURL('image/png');
   const ob=OUT.filter(q=>q.l!==sky&&q.l!==ground),by=[...ob].sort((a,b)=>b.h-a.h),pack=wd=>{let ax=0,ay=0,row=0;const pos=by.map(q=>{const pw=Math.ceil((q.w+4)/8)*8,ph=Math.ceil((q.h+4)/8)*8;if(ax+pw>wd){ax=0;ay+=row;row=0;}const r=[ax+2,ay+2];ax+=pw;row=Math.max(row,ph);return r;});return[wd,ay+row,pos];},mw=Math.max(8,...ob.map(q=>Math.ceil((q.w+4)/8)*8)),best=[1,1.2,1.5,1.8,2.2,2.6].map(q=>pack(Math.min(4000,Math.ceil(mw*q/8)*8))).filter(q=>q[1]<=4000).sort((a,b)=>a[0]*a[1]-b[0]*b[1])[0],wd=best[0],ah=best[1];by.forEach((q,i)=>{[q.tx,q.ty]=best[2][i];});const at2=document.createElement('canvas');at2.width=ob.length?wd:4;at2.height=ob.length?ah:4;const cx=at2.getContext('2d');for(const q of ob)put(cx,q,q.tx,q.ty);window.__ob=at2.toDataURL('image/png');
   // THE SHAPE of each piece, an eighth as fine as the paint: which way every part of it faces (r,g) and how far it stands out toward you (b).
   // A tree or a house has the depth it was built with; a person is as round as he is wide (z² = 4u where ∇²u = -1: a circle becomes a ball).
   {const rw=Math.ceil(at2.width/8),rh=Math.ceil(at2.height/8),rl=document.createElement('canvas');rl.width=rw;rl.height=rh;const rx=rl.getContext('2d'),I=rx.createImageData(rw,rh);for(let i=0;i<rw*rh;i++){I.data[i*4]=I.data[i*4+1]=128;I.data[i*4+2]=85;I.data[i*4+3]=255;}
    for(const q of ob){const l=q.l,I0=q.tx>>3,J0=q.ty>>3,w=Math.ceil((q.w+4)/8),h=Math.ceil((q.h+4)/8),Z=new Float32Array(w*h),M=new Uint8Array(w*h),px=i=>(i+I0+.5)*8-q.tx,py=j=>(j+J0+.5)*8-q.ty,solid=l.c&&(l.kind==='tree'||l.kind==='built');if(l.kind==='near'||l.kind==='fire'||l.kind==='air')continue;
     if(solid){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=at(px(i)+q.x,py(j)+q.y);if(l.c[n*4+3]>=0){M[j*w+i]=1;Z[j*w+i]=(l.z/l.f[n*4+2]-1)*foc;}}}
     else{const him=l.him,cov=(i,j)=>{let a=0,n=0;const X=px(i)|0,Y=py(j)|0;for(let y=Y-4;y<Y+4;y+=2)for(let x=X-4;x<X+4;x+=2){n++;if(x>=0&&y>=0&&x<q.w&&y<q.h&&q.d[(y*q.w+x)*4+3]>200)a++;}return a/n;};
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=px(i)+q.x,Y=py(j)+q.y;let m=false;if(him){m=lightSDF(him.P,...loc(him,X,Y))<3;if(!m)for(const g of l.figs||[])if(g.img&&Math.abs(X-g.x)<g.h*.36&&Y<g.y&&Y>g.y-g.h&&cov(i,j)>.95)m=true;}else m=cov(i,j)>.6;M[j*w+i]=m?1:0;}
      const u=new Float32Array(w*h);for(let e=0;e<260;e++)for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const n=j*w+i;if(M[n])u[n]+=1.86*((u[n-1]+u[n+1]+u[n-w]+u[n+w]+1)/4-u[n]);}for(let i=0;i<w*h;i++)Z[i]=2*Math.sqrt(Math.max(0,u[i]))*8;}
     {const st=o.shape==='land'?[.034,.012]:[.060,.020],q1=(solid?.55:.34)*foc/3/2.1*(l.z/zf||1),lx=q1*8/(st[0]*W/(o.ov||1)),ly=q1*8/(st[1]*H/(o.ov||1)),lo=(n,m2,s)=>{Z[n]=Math.min(Z[n],Z[m2]+s);};
      if(solid){const Q=new Float32Array(w*h).fill(1e9),nr=(n,m2,s)=>{if(Q[m2]+s<Q[n]){Q[n]=Q[m2]+s;Z[n]=Z[m2];}};for(let i=0;i<w*h;i++)if(M[i])Q[i]=0;      // past its edge a piece keeps the depth of its edge, so the edge itself never bends
       for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(i)nr(n,n-1,1);if(j){nr(n,n-w,1);if(i)nr(n,n-w-1,1.4);if(i<w-1)nr(n,n-w+1,1.4);}}for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const n=j*w+i;if(i<w-1)nr(n,n+1,1);if(j<h-1){nr(n,n+w,1);if(i)nr(n,n+w-1,1.4);if(i<w-1)nr(n,n+w+1,1.4);}}}
      for(let e=0;e<2;e++){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(i)lo(n,n-1,lx);if(j)lo(n,n-w,ly);}for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const n=j*w+i;if(i<w-1)lo(n,n+1,lx);if(j<h-1)lo(n,n+w,ly);}}}
     const soft=(r)=>{const o1=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0,n=0;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=w||y>=h)continue;const g=1/(1+a*a+b*b);s+=Z[y*w+x]*g;n+=g;}o1[j*w+i]=n?s/n:0;}return o1;},A=soft(1),B=soft(solid?3:2);
     for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i,g=(a,b)=>A[cl(j+b,0,h-1)*w+cl(i+a,0,w-1)];let gx1=(g(1,0)-g(-1,0))/16,gy1=(g(0,1)-g(0,-1))/16;const s=Math.sqrt(1+gx1*gx1+gy1*gy1),t=((j+J0)*rw+i+I0)*4;if(i+I0>=rw||j+J0>=rh)continue;I.data[t]=128-gx1/s*120;I.data[t+1]=128-gy1/s*120;I.data[t+2]=cl(B[n]/foc*3,-.25,.5)/.75*255+85;}}
    rx.putImageData(I,0,0);window.__rl=rl.toDataURL('image/png');}
   const fn=24,flow=[];{const a=[0,1].map(e=>{const v=new Float32Array(gw*gh);for(let i=0;i<gw*gh;i++)v[i]=sky.f[i*4+e]*(sky.c[i*4+3]===2?.15:1);return blur(blur(v,Math.round(gw*.022)),Math.round(gw*.022));});for(let j=0;j<fn;j++)for(let i=0;i<fn;i++){const q=Math.min(gh-1,Math.round((j+.5)/fn*hs*gx))*gw+Math.min(gw-1,Math.round((i+.5)/fn*gw));flow.push(Math.round(a[0][q]*100),Math.round(a[1][q]*100));}}
   window.__js=JSON.stringify({fn,flow,w:w1,h:H,W,sky:hs,bg:[big.width,big.height],ground:gr?{y:gr.y,h:gr.h,t:hs+4,nx,ny,net}:null,ob:[at2.width,at2.height],rl:[Math.ceil(at2.width/8)*8,Math.ceil(at2.height/8)*8],things:ob.map(q=>({k:q.l.kind,x:q.x,y:q.y,w:q.w,h:q.h,u:q.tx,v:q.ty,d:Math.round(zf/q.l.z*1000)/1000,...(q.l.kind==='tree'?{r:Math.round(q.l.y||q.y+q.h)}:q.l.kind==='near'?{r:q.y+q.h}:{}),...(q.l.air&&q.l.fig&&q.l.fig.img&&!q.l.fig.dz&&q.l.z>12?{a:1}:{})}))});}
  return LY.length+' pieces, '+total+' strokes';
};
