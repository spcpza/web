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
 20:[.030,6.4,3.4,13,.55],21:[.042,6,4,16,.8],22:[.0125,3,2.2,6.5,.28],23:[.020,6,3,8,.5],24:[.02,5,3,7,.4],25:[.012,4,2.4,5,.5],30:[.17,2.6,4,12,.85],31:[.17,3,4,12,.9],32:[.2,3,5,12,.2],40:[.085,5.4,5,17,1],41:[.075,2.3,4.5,15,1.15],42:[.05,4,3,12,.8],50:[.115,4.6,4.5,15,1.15],51:[.10,3.6,4,14,.8]};
// the figures' paint box: for each cloth, [shade, half-light, light, highest light], several pigments in each, laid side by side
const PAL=q=>q.map(b=>b.map(hex));
const PIG=him=>({10:PAL([[0x1c2c86,0x22389c,0x34248a,0x1a3f98],[0x2a5cd0,0x2f6fe0,0x2450c4,0x3a58d8],[0x4a98f8,0x3f8af0,0x56b0f0,0x3580ea],[0x9ad6ff,0x7cc8f4,0xb8ecf0]]),
 11:PAL([[0x241c34,0x2c2030],[0x40364e,0x4a3a5c],[0x66596e,0x74637c],[0x8f7f92,0xa08a94]]),
 20:PAL([[0xc8854e,0x9c80bc,0xd69a4e,0xb87468],[0xf0bc6a,0xf4cc8c,0xb9b4de,0xf2b48c,0xf6d27a],[0xfff0c6,0xffe6a4,0xfff8e2,0xe2ecf0,0xffeecb],[0xffffff,0xfffbe8]]),
 21:PAL([[0x6a1440,0x8a1838,0x4a1a5c],[0xb8242c,0xd23428,0xa01c48],[0xf0542c,0xe6402c,0xff7430],[0xffa84c,0xff8a3c,0xffc060]]),
 22:him?PAL([[0xc4704c,0xb8605c],[0xeaa272,0xe69478,0xf0ac70],[0xffd0a0,0xfcc496,0xffdcb0],[0xffefd0,0xffe6bc]]):PAL([[0x8a4434,0x9a5238,0x7c3c4c],[0xc07a4a,0xb86c48,0xcc8850],[0xe2a86a,0xeab074,0xde985c],[0xffd69a,0xf8c684]]),
 23:him?PAL([[0xb898b8,0xc8a084,0xa49fd0],[0xe8d0b8,0xd4d2ea,0xf0d8a8],[0xfff6e2,0xf0f0f6,0xfff0cc],[0xffffff,0xfffbe8]]):PAL([[0x34160f,0x3e1c38,0x4a2416],[0x6a3418,0x7e421c,0x5c2a24],[0x9c5a26,0xb4702c,0x8a4a22],[0xe8a84c,0xcc883a]]),
 24:PAL([[0xa85a1c,0x8a4440],[0xe0962c,0xd07c28],[0xffcf4e,0xffc038],[0xfff3b0,0xffe88a]]),25:PAL([[0x1e0e24,0x2a1424],[0x43261f,0x35203a],[0x6e4a2c,0x5c3c30],[0xa87a44]]),r:PAL([[0xfff0b4,0xffe07a,0xfff8d8,0xffd05c]])[0],s:PAL([[0xffc98a,0xf0a060]])[0]});
// how each is brushed: [width, length ÷ width, colour play]
const FH={10:[.0205,5.6,.55],11:[.011,3.6,.35],20:[.0185,6.2,.45],21:[.0205,6.4,.6],22:[.0105,4.2,.30],23:[.0120,7.5,.45],24:[.0105,4.6,.4],25:[.0070,4,.4]};
const CONT={30:0x7a2f5c,31:0x5a1844,42:0x120c30};
window.paint=async function(o){
  const {W,H}=o,k=H/2640*(o.shape==='land'?1.45:1),{c,f}=G,gw=G.W,gh=G.H,gx=gw/W; sd=o.seed||20;let q0=0;
  const at=(x,y)=>cl(y*gx|0,0,gh-1)*gw+cl(x*gx|0,0,gw-1);
  // where the picture has form: colour + edge change
  const lum=new Float32Array(gw*gh);for(let i=0;i<lum.length;i++)lum[i]=.3*c[i*4]+.59*c[i*4+1]+.11*c[i*4+2];
  let det=new Float32Array(gw*gh);for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;let d=Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+gw]-lum[i-gw]);const m=c[i*4+3];if(m>=10&&(c[i*4+7]!==m||c[i*4-1]!==m||c[(i+gw)*4+3]!==m||c[(i-gw)*4+3]!==m))d+=.5;det[i]=d;}
  const blur=(a,r)=>{const t=new Float32Array(a.length),b=new Float32Array(a.length),n=2*r+1;for(let y=0;y<gh;y++){let s=0;for(let x=-r;x<gw+r;x++){if(x+r<gw)s+=a[y*gw+x+r];if(x-r-1>=0)s-=a[y*gw+x-r-1];if(x>=0&&x<gw)t[y*gw+x]=s/n;}}for(let x=0;x<gw;x++){let s=0;for(let y=-r;y<gh+r;y++){if(y+r<gh)s+=t[(y+r)*gw+x];if(y-r-1>=0)s-=t[(y-r-1)*gw+x];if(y>=0&&y<gh)b[y*gw+x]=s/n;}}return b;};
  det=blur(blur(det,3),3);
  const foc=o.focal*H,S=[];           // S: flat stroke records
  const ST=20;const push=(key,x,y,dx,dy,l,w,bend,c1,c2,dep,cls,op=1,imp=1)=>S.push([key,x,y,dx,dy,l,w,bend,c1[0],c1[1],c1[2],c2[0],c2[1],c2[2],R()*997,cls,op,imp*cl(w/(11*k),.18,1.15)]);
  const play=(r,g,b,j,acc)=>{let[L,a,bb]=lab(r,g,b);const C=Math.hypot(a,bb);L+=N()*.026*j;a+=N()*.018*j;bb+=N()*.020*j;const q=1+.10*j*N();a*=q;bb*=q;if(R()<.09*j*acc){L+=.05*N();if(L<.5){a+=.045;bb-=.05;}else{a+=.03;bb+=.045;}}return rgb(cl(L,0,1),a,bb);};
  const OD={10:o.kid,11:o.kid};for(let q=20;q<27;q++)OD[q]=o.him;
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
  // ── the figures, brushed: each stroke runs with the cloth, the hair or the cheek and stops where that thing stops
  {const pig=PIG(o.scene==='ran'),pk=a=>a[Math.min(a.length-1,R()*a.length|0)];
   [[1.75,1.5],[1.0,1.9],[.62,1.1]].forEach(([sz,cov],p)=>{const g=2.6*k;for(let y=0;y<H;y+=g)for(let x=0;x<W;x+=g){const X=x+R()*g,Y=y+R()*g,i=at(X,Y),m=c[i*4+3],h=FH[m];if(!h)continue;const t=f[i*4+2],d=ss(.02,.22,det[i]);
    let w=h[0]*foc/t*sz*mix(1,.62,d)*cl(Math.exp(N()*.25),.6,1.6);w=Math.max(w,2.2*k);let l=w*h[1]*(.75+.5*R())*mix(1,.75,d);if(p===2&&R()>.25+.75*d)continue;if(R()>cov*g*g/(w*l*.8))continue;
    let dx=f[i*4],dy=f[i*4+1],z=f[i*4+3];const lit=z>=2;if(lit)z-=2;const j=at(X+dx*l*.5,Y+dy*l*.5),q=at(X-dx*l*.5,Y-dy*l*.5);let bend=0;if(c[j*4+3]===m&&c[q*4+3]===m){bend=cl((f[q*4]*f[j*4+1]-f[q*4+1]*f[j*4])*.5,-.5,.5);if(f[q*4]*f[j*4]+f[q*4+1]*f[j*4+1]<.2)bend=0;}
    const an=N()*(m===22?.16:.10),ca=Math.cos(an),sa=Math.sin(an);[dx,dy]=[dx*ca-dy*sa,dx*sa+dy*ca];
    // one tone, several pigments: stripes that run with the brush
    z+=N()*(m===22?.035:.07)+(vn(X/(26*k)+m,Y/(26*k))-.5)*(m===22?.05:m===21?.42:m===10?.26:.18);const B=z<.17?0:z<.47?1:z<.89?2:3,row=pig[m][B],own=[c[i*4],c[i*4+1],c[i*4+2]],keep=m===22?.62:.30;
    let a1=pk(row),a2=pk(row);if(lit){const rr=m===10?pig.r:m===11?pig.s:row;a1=pk(rr);a2=pk(rr);}const nt=o.scene==='paid'&&(m===10||m===11)&&!lit?.86:1;const mx=(a,u)=>a.map((v,z)=>mix(v*nt,own[z],u));
    push(key(t,m,0)+p*10,X,Y,dx,dy,l,w,bend+N()*.04,play(...mx(a1,keep),h[2]*.6,.4),play(...mx(a2,keep*.8),h[2],.6),t,100+m,p===0?1:.95,m===22?.62:1);}});}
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
    const wx=(X/W-.5)*t,co=vn(wx*1.25+7,t*.55),kind=Math.floor(vn(wx*.85+30,t*.28+4)*8.5)%6,near=ss(.18,.75,v);
    const dens=(.0011+.012*ss(.60,.80,co))*(.45+1.1*near)*Math.min(1,(9/t)**.5)*(o.flora||1);
    if(t<34&&R()<dens*g*g/(k*k)*.34*(t<7?.5:1)){const F=FL[kind],r=cl((.030+.028*R())*u,2.6*k,24*k),st=(.12+.16*R())*u,ky=key(t*.985,1,4)+400,fy=Y-st;
      push(ky-1,X,Y-st*.5,.06,-1,st,cl(.009*u,1.2*k,4*k),N()*.2,col(i,-.05,.6),col(i,.04,.6),t,4,.95);
      const lit=x=>{const[L,a,b]=lab(...x);const s=mix(.62,1.02,ss(.12,.6,v));return rgb(cl(L*s+.02*N(),0,1),a*mix(.8,1,near)+(1-near)*.012,b*mix(.6,1,near)-(1-near)*.045);};
      const n=r>5*k?6:3,tw=R()*6.28,sq=.62+.2*R();for(let q=0;q<n;q++){const A=tw+q*6.2832/n+N()*.12,px=Math.cos(A),py=Math.sin(A)*sq;push(ky+q,X+px*r*.55,fy+py*r*.55,px,py,r*1.25,r*.95,N()*.1,lit(hex(F[0])),lit(hex(F[1])),t,4,1,1.2);}
      push(ky+9,X,fy,1,.1,r*.62,r*.56,0,lit(hex(F[2])),lit(hex(F[2])),t,4,1,1.4);}}}
  // ── His light, painted the way Van Gogh painted a sun: short warm dashes standing round Him
  if(o.halo){const[hx,hy,r0,r1]=o.halo;for(let q=0;q<o.haloN;q++){const A=R()*6.2832,rr=mix(r0,r1,Math.pow(R(),1.35))*H,X=hx*W+Math.cos(A)*rr,Y=hy*H+Math.sin(A)*rr*1.08;if(X<0||Y<0||X>=W||Y>=H)continue;const i=at(X,Y),m=c[i*4+3],t=f[i*4+2];if(t<o.him-.6||cls(m)===2||cls(m)===1||(m===42&&t<o.him+1))continue;const fa=1-(rr/H-r0)/(r1-r0);if(R()>.25+.75*fa)continue;
    const C=lab(...hex([0xfff3b8,0xffd95e,0xffb23c,0xffe9c8][R()*4|0])),B=lab(c[i*4],c[i*4+1],c[i*4+2]),z=.35+.6*fa;const cc=rgb(mix(B[0],C[0],z),mix(B[1],C[1],z),mix(B[2],C[2],z));const w=(4.2+3.6*R())*k,l=w*(5+4*R());
    push(-Math.floor(Math.log(o.him+.7)*9)*1e4+7e3+R()*900,X,Y,Math.cos(A),Math.sin(A)*1.08,l,w,N()*.05,cc,play(...cc,1,1),t,5,.92,1.2);}}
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
  precision highp float;in vec2 uv;flat in vec3 c1,c2;flat in vec4 s;flat in float ord,asp;uniform sampler2D M,FA;uniform vec2 RES;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float u=uv.x,v=uv.y,sd=s.x;
   float br=n(vec2(v*5.+sd,u*1.4+sd))*.55+n(vec2(v*13.+sd*1.7,u*2.6))*.45;
   float hd=.42/max(asp,1.2);float half1=u<hd?sqrt(max(0.,1.-pow((hd-u)/hd,2.))):mix(1.,.74,smoothstep(.3,1.,u));half1*=.86+.14*n(vec2(u*asp*1.2,sd));
   float ed=1.-smoothstep(half1-.16,half1,abs(v)+.10*(br-.5));
   float end=.70+.30*n(vec2(v*4.5+sd*2.3,sd));ed*=1.-smoothstep(end-.05,end+.02,u);ed*=smoothstep(-.10,.10,br-(u-.62)*1.05);
   vec4 m=texture(M,vec2(gl_FragCoord.x/RES.x,1.-gl_FragCoord.y/RES.y));float k=s.y;float z=(br-.5)*.5;
   if(k>.5&&k<1.5)ed*=smoothstep(.30,.48,m.r+z*.22);else if(k>1.5&&k<2.5)ed*=smoothstep(.30,.48,m.g+z*.22);else if(k>2.5&&k<3.5)ed*=smoothstep(.2,.4,m.b+z*.5);else if(k<.5||(k>4.5&&k<5.5))ed*=1.-smoothstep(.42,.60,max(m.r,max(m.g,m.b))+z*.2);
   if(k>50.){ivec2 b=ivec2(gl_FragCoord.xy)*2;float w=0.;for(int i=0;i<4;i++)if(abs(texelFetch(FA,b+ivec2(i&1,i>>1),0).w-(k-100.))<.5)w+=.25;ed*=w;}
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
  const pr=prog(VS,FS);gl.useProgram(pr);gl.uniform2f(gl.getUniformLocation(pr,'RES'),W,H);gl.uniform1i(gl.getUniformLocation(pr,'M'),0);gl.uniform1i(gl.getUniformLocation(pr,'FA'),3);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.fa);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mt);
  const va=gl.createVertexArray();gl.bindVertexArray(va);const sb=gl.createBuffer(),SG=10,st=[];for(let i=0;i<=SG;i++)st.push(i/SG,-1,i/SG,1);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(st),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);const CH=20000;
  // ── the figures: a clean painted layer and one fine coloured line, set into the picture at their own depth
  const pc=prog(VQ,`#version 300 es
  precision highp float;uniform sampler2D A,B;uniform float LO,HI,LW,ORD,LINE;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  bool own(float m){return m>LO&&m<HI;}
  void main(){ivec2 b=ivec2(gl_FragCoord.xy)*2,sz=textureSize(A,0)-1;vec3 sum=vec3(0);float cov=0.,line=0.;vec2 P=gl_FragCoord.xy;float wv=.45+1.05*n(P/46.);
   for(int s=0;s<4;s++){ivec2 q=b+ivec2(s&1,s>>1);vec4 a=texelFetch(A,min(q,sz),0);if(!own(a.w))continue;vec4 g=texelFetch(B,min(q,sz),0);cov+=1.;float out_=0.,in_=0.;
    for(int k=0;k<12;k++){float an=float(k)*.5236;vec2 d=vec2(cos(an),sin(an));ivec2 q1=clamp(q+ivec2(round(d*LW*2.*wv)),ivec2(0),sz),q2=clamp(q+ivec2(round(d*LW*1.25*wv)),ivec2(0),sz);float m1=texelFetch(A,q1,0).w,m2=texelFetch(A,q2,0).w,t2=texelFetch(B,q2,0).w,t1=texelFetch(B,q1,0).w;
     if(!own(m1)&&t1>g.w-.05)out_+=1.;if(own(m2)&&(t2>g.w+.075||(m2!=a.w&&t2>g.w-.01&&!(a.w>21.5&&a.w<26.5&&a.w!=24.&&a.w!=25.&&m2>21.5&&m2!=24.&&m2!=25.))))in_+=1.;}
    vec3 dk=mix(pow(a.rgb,vec3(1.5))*.40,vec3(.085,.075,.30),.62);float l=max(smoothstep(.5,2.5,out_)*.94,smoothstep(.5,2.5,in_)*.74);if(LINE>.5){sum+=dk*l;line+=l;}else sum+=a.rgb;}
   if(cov<.5)discard;if(LINE>.5){if(line<.05)discard;float br=n(P/vec2(2.2,2.2))*.5+.5*n(P/7.);vec3 q=sum/line*(.80+.45*br);q=mix(q,q*vec3(1.5,.8,.9),smoothstep(.45,.7,n(P/60.+9.)));float al=line*.25*(.80+.2*br);o0=vec4(q,al);o1=vec4(.35+.35*br,ORD,0.,al);return;}vec3 c=sum/cov;c*=.985+.03*n(P/vec2(3.,11.));o0=vec4(c,cov*.25);o1=vec4(.30+.10*n(P/vec2(4.,16.)),ORD,0.,cov*.25);}`);
  const kf=t=>-Math.floor(Math.log(t)*9)*1e4+5.45e3,cuts=[[kf(o.him),19.5,26.5,0],[kf(o.him)+200,19.5,26.5,1],[kf(o.kid),9.5,11.5,0],[kf(o.kid)+200,9.5,11.5,1]].map(([z,...r])=>{let i=S.findIndex(a=>a[0]>=z);return[i<0?n:i,...r];}).sort((a,b)=>a[0]-b[0]);
  const lay=([q,lo,hi,ln])=>{gl.bindVertexArray(qv2);gl.useProgram(pc);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,G.fa);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,G.fb);const u=z=>gl.getUniformLocation(pc,z);gl.uniform1i(u('A'),1);gl.uniform1i(u('B'),2);gl.uniform1f(u('LO'),lo);gl.uniform1f(u('HI'),hi);gl.uniform1f(u('LW'),(lo<15?5.2:4.2)*k);gl.uniform1f(u('ORD'),q/n);gl.uniform1f(u('LINE'),ln);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.useProgram(pr);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mt);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,ib);};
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
