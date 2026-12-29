// gen/free/life.js — wings, halos and sheep, put down stroke by stroke (Fred, Dec 28: "can you redraw objects like the angels as well… we want it very beautiful").
// ANGEL: in the units of his own drawing (cast/kid-angel-*.webp): size, wings [root, bend, tip, how far behind], halo [x,y,rx,ry,tilt], what must stay exactly drawn.
const ANGEL={
 wave:{s:[290,350],w:[[128,214,40,196,-62,104,1],[176,212,262,190,352,78,1]],h:[104,24,53,20,-.22],e:[[89,158,20,22],[146,141,20,21],[121,178,15,13]]},
 reach:{s:[321,382],w:[[158,214,120,112,44,24,.82],[138,216,62,204,-42,96,1]],h:[149,31,57,21,-.34],e:[[187,157,23,22],[241,147,16,20],[223,184,14,12]]},
 star:{s:[309,402],w:[[130,226,44,214,-60,120,1],[210,226,286,214,372,112,1]],h:[139,30,54,20,-.29],e:[[154,152,21,21],[212,137,18,19],[192,176,14,12]]},
 cheer:{s:[316,411],w:[[150,228,66,204,-46,92,1],[224,226,300,196,376,74,1]],h:[147,30,54,20,-.29],e:[[168,147,21,20],[224,133,18,19],[203,170,15,13]]}};
window.LIFE=function(g,T){const{push,play,hex,mix,ss,cl,R,N,k}=T,pk=a=>hex(a[a.length*R()|0]);
 const an=/^angel-(\w+)/.exec(g.img||'');
 if(an){const A=ANGEL[an[1]],sc=g.h/A.s[1],fl=g.flip?-1:1,ca=Math.cos(g.rot||0),sa=Math.sin(g.rot||0),TX=(x,y)=>{const a=(x-A.s[0]/2)*sc*fl,b=(y-A.s[1]/2)*sc;return[g.x+a*ca-b*sa,g.y-g.h/2+a*sa+b*ca];},DV=(x,y)=>[(x*fl*ca-y*sa),(x*fl*sa+y*ca)],B=g.key-90;
  const put=(key,x,y,dx,dy,l,w,bend,c1,c2,cls,op,imp)=>{const[X,Y]=TX(x,y),[a,b]=DV(dx,dy);push(key,X,Y,a,b,l*sc,Math.max(w*sc,1.3*k),bend*fl,c1,c2,g.z,cls,op,imp);};
  // Dec 29 (Fred: "the angels are also weird"): the wings had become piano keys with a line round every key, and the gold round them splinters.
  // Now a wing is a dove's: long loaded strokes that leave the shoulder together, curve, and open like a hand; blue and rose underneath, cream and white above.
  const rib=(key,P,w,c1,c2,imp=1.1)=>{const Q=P.map(q=>TX(q[0],q[1]));const r=push(key,...Q[1],1,0,Math.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1]),Math.max(w*sc,1.4*k),0,c1,c2,g.z,6,1,imp);r.path=Q.flat();};
  const UN=[0x7f8fe0,0x9a8fe0,0x8fb4f0,0xb79be4],MD=[0xc9d6fb,0xe3cdf2,0xf6d6e2,0xd2e6fc],LT=[0xfff6e2,0xffffff,0xffeccb,0xf6f2ff,0xfffaf0],GD=[0xffdf92,0xffe9b4];
  A.w.forEach(([x0,y0,,,x2,y2,q],wi)=>{if(T.wing)T.wing(wi);const b=B+(q<1?-8:0),dx=(x2-x0)*1.06,dy=(y2-y0)*1.06,L=Math.hypot(dx,dy),sd=Math.sign(dx),a0=Math.atan2(dy,dx),tip=(f,z)=>{const a=a0+sd*f*1.30,r=L*z*(1-.52*Math.pow(f,.80));return[x0+Math.cos(a)*r,y0+Math.sin(a)*r];},bone=v=>{const a=a0-sd*.34*Math.sin(v*3.1416)*.8;return[x0+Math.cos(a)*L*v,y0+Math.sin(a)*L*v];};
   const feather=(key,f,z,w,C,C2,j)=>{const E=tip(f+N()*.012,z*(.97+.07*R())),S=bone(.04+.40*Math.pow(1-f,1.3)),ex=E[0]-S[0],ey=E[1]-S[1],l=Math.hypot(ex,ey)||1,nx=ey/l*sd,ny=-ex/l*sd,bu=l*(.13+.05*f);   // it arches upward, then its tip lets go
     rib(key,[S,[S[0]+ex*.33+nx*bu,S[1]+ey*.33+ny*bu],[S[0]+ex*.68+nx*bu*.86,S[1]+ey*.68+ny*bu*.86],E],w,play(...pk(C),j,.8),play(...pk(C2),j,1));};
   for(let i=0;i<20;i++)feather(b+R()*.5,i/19,1.0,L*.135,UN,UN,.7);
   for(let i=0;i<13;i++){const f=i/12;feather(b+2+f*.8,f,.985,L*.098,f<.45?LT:MD,f<.45?MD:UN,.6);feather(b+2.05+f*.8,f+.03,.90,L*.040,R()<.3?GD:LT,LT,.5);}
   for(let i=0;i<11;i++){const f=i/10;feather(b+4+f*.8,f*.96,.66,L*.105,f<.6?LT:MD,LT,.6);if(i%2)feather(b+4.05+f*.8,f*.96+.04,.60,L*.034,UN,MD,.5);}
   for(let i=0;i<9;i++)feather(b+6+R()*.3,i/8*.9,.42,L*.095,LT,R()<.3?GD:LT,.5);
   for(let i=0;i<7;i++){const o=(i/6-.5)*L*.10,v=.10*R(),P=[v,.32,.62,.93-.12*R()].map(u=>{const[X,Y]=bone(u);return[X,Y+o*(1-u*.8)];});rib(b+7.5+R()*.4,P,L*(.045+.03*R()),play(...pk(LT),.4,0),play(...pk(i%3?LT:GD),.5,0),1.2);}});
  return{face:A.e.map(([x,y,a,b])=>[x/A.s[0],y/A.s[1],a/A.s[0],b/A.s[1]]),halo:end=>{const[hx,hy,rx,ry,ti]=A.h,c=Math.cos(ti),s=Math.sin(ti);for(let q=0;q<3;q++){const n=q?13:18;for(let i=0;i<n;i++){const a0=(i+R()*.6)/n*6.2832,da=6.2832/n*(q?.9:1.5),of=N()*1.1-(q?1:0),P=[0,1/3,2/3,1].map(u=>{const a=a0+da*u,ex=rx*Math.cos(a),ey=ry*Math.sin(a);return[hx+ex*c-ey*s,hy+ex*s+ey*c+of];}),fr=Math.sin(a0+da/2)*.5+.5;if(q===2&&R()<.4)continue;rib(end+q+fr,P,(q===0?8.5:q===1?5:2.6)*mix(.7,1.15,fr),play(...pk([[0xf0a53a,0xffb94a],[0xffd766,0xffe694],[0xfffbe0,0xffffff]][q]),.5,0),play(...pk([[0xffc95c],[0xfff0b4],[0xffffff]][q]),.5,0));}}}};}
 // ── a sheep: small, round, all wool. Curls follow the ball of the body, warm where light falls and violet below.
 if(/^sheep/.test(g.img||'')){const h=g.h*.70,f=(g.img==='sheep-a'?1:-1)*(g.flip?-1:1),ca=Math.cos(g.rot||0),sa=Math.sin(g.rot||0),[lx,ly]=(()=>{let a=g.L[0]-g.x,b=g.L[1]-g.y+h*.5;const z=Math.hypot(a,b)||1;a/=z;b/=z;return[a*ca+b*sa,-a*sa+b*ca];})(),B=g.key-15,dim=g.dim||[1,1,1];
  const TX=(x,y)=>{const a=x*h*f,b=y*h;return[g.x+a*ca-b*sa,g.y-(g.air?0:0)+a*sa+b*ca];},put=(key,x,y,dx,dy,l,w,bend,c1,c2,cls=6,op=1,imp=1)=>{const[X,Y]=TX(x,y),a=dx*f,b=dy;push(key,X,Y,a*ca-b*sa,a*sa+b*ca,l*h,Math.max(1.2*k,w*h),bend*f,c1.map((v,i)=>v*dim[i]),c2.map((v,i)=>v*dim[i]),g.z,cls,op,imp);};
  const DK=[0x2a1c40,0x3a2650,0x4a3060],WO=[[0x6a62b4,0x8078c4],[0xa49cdc,0xb8b4ea],[0xe8dcf0,0xf4e6e4],[0xfff4dc,0xfffaf0],[0xffffff,0xfffdf4]],tone=v=>pk(WO[cl(Math.floor(v*5),0,4)]);
  for(const[x,b]of[[-.26,0],[.20,0],[-.38,1],[.32,1]])for(let i=0;i<5;i++)put(B+(b?1:0)+R()*.3,x+N()*.008,-.13+N()*.01,f*0+.02,1,.27,.075,0,play(...pk(DK),.5,0),play(...pk([0x4a3868,0x5a4274]),.5,0));
  const tuft=(cx,cy,rx,ry,n,key,s)=>{for(let q=0;q<3;q++)for(let i=0;i<n;i++){const r=Math.sqrt((i+R())/n),a=i*2.39996+R()*.5,x=Math.cos(a)*r,y=Math.sin(a)*r,z=Math.sqrt(Math.max(0,1-r*r)),d=x*lx*f+y*ly+z*.55,v=cl(.40+.44*d-.30*Math.max(0,y)+.07*N(),0,.999);if(q===2&&v<.55&&R()<.6)continue;const c=q===0?tone(Math.max(0,v-.22)):tone(cl(v+(q===2?.14:0),0,.99)),w=s*(q===0?1.5:q===1?1:.55),t=a+1.57*(i%2?1:-1)+N()*.3;put(key+q+r*-.3+R()*.2,cx+x*rx,cy+y*ry,Math.cos(t),Math.sin(t),w*2.1,w,(i%2?1:-1)*.34,play(...c,.5,.6),play(...c,.8,1),q?26:6,1,1.35);}};
  tuft(-.05,-.52,.52,.36,54,B+3,.135);                       // the body
  tuft(-.60,-.56,.10,.10,8,B+2.5,.10);                       // its tail
  const hx=.47,hy=-.68;for(let i=0;i<16;i++)put(B+7+R()*.3,hx+N()*.045,hy+.05+N()*.05,.35,.94,.24,.15,.05,play(...pk(DK),.5,0),play(...pk([0x4a3868,0x6a4a80]),.6,0));
  for(const s of[-1,1])put(B+7.4,hx+s*.13-.02,hy-.02,s,.42,.20,.085,-s*.12,play(...pk(DK),.4,0),play(...hex(0xc88aa8),.4,0),26);
  tuft(hx-.03,hy-.13,.15,.10,12,B+8,.085);                  // a tuft between the ears
  for(const[x,y]of[[hx+.065,hy+.055]]){put(B+13,x,y,1,0,.070,.066,0,hex(0xfffdf4),hex(0xfffdf4));put(B+13.1,x+.010,y+.004,1,0,.038,.040,0,hex(0x140c24),hex(0x140c24));put(B+13.2,x+.002,y-.010,1,0,.016,.016,0,hex(0xffffff),hex(0xffffff));}
  put(B+13,hx+.115,hy+.155,1,.2,.05,.030,0,play(...hex(0xe89ab0),.3,0),play(...hex(0xf4b4c0),.3,0));
  return{sheep:1};}
 return null;};
