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
  // a little of heaven's light round him, so he is IN the sky and not on it
  const cx=A.s[0]/2,cy=A.s[1]*.50;for(let i=0;i<230;i++){const a=R()*6.2832,r=A.s[1]*(.40+.34*Math.pow(R(),1.3)),c=pk([0xfff3c0,0xffe48a,0xffd05c,0xffffff,0xffd8e8]);put(B-30+R()*4,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.92,Math.cos(a),Math.sin(a),26+30*R(),4.4+3*R(),N()*.05,play(...c,.5,0),play(...c,.8,1),6,.85,1);}
  // the wings: a strong bone, and three rows of feathers that open from it; every feather its own shadow, body, and gleam
  const SH=[0x6a74d0,0x7f86dc,0x8f7fd0],MD=[0xaab6f2,0xc4bcf0,0xe6c8ec,0xb8d4f8],LT=[0xfff8ea,0xffffff,0xfff0dc,0xf4efff],GD=[0xffd668,0xffe49a,0xffc24a];
  A.w.forEach(([x0,y0,x1,y1,x2,y2,q],wi)=>{const at=u=>[mix(mix(x0,x1,u),mix(x1,x2,u),u),mix(mix(y0,y1,u),mix(y1,y2,u),u)],L=Math.hypot(x2-x0,y2-y0),sd=Math.sign(x2-x0),b=B+wi*20*0+ (q<1?-8:0),out=[(x2-x1),(y2-y1)],on=Math.hypot(...out);out[0]/=on;out[1]/=on;
   const rows=[[17,.60,.092,0],[15,.38,.078,1],[13,.22,.062,2]];
   for(const[n,ln,wd,ro]of rows)for(let i=0;i<n;i++){const u=mix(ro?.10:.06,ro?.90:1,i/(n-1)),[X,Y]=at(u),f=Math.pow(u,1.5);   // near the body they hang, at the tip they reach out
     let dx=mix(sd*.28,out[0],f),dy=mix(.96,out[1]*.92,f);const z=Math.hypot(dx,dy);dx/=z;dy/=z;const l=L*ln*mix(.72,1,Math.sin(Math.min(1,.25+u)*1.7))*(.96+.08*R()),w=L*wd*(ro?1.05:1.12),mx=X+dx*l*.5,my=Y+dy*l*.5,bd=-sd*.10*(1-f),ky=b+ro*2.2+u*2;
     const c0=pk(SH),lt=cl(.42+.42*u+.16*ro+N()*.06,0,1),tn=(e,j)=>{const a=pk(MD),c=pk(LT);return play(...a.map((v,y)=>mix(v,c[y],cl(lt+e,0,1))),j,.6);};
     put(ky,mx+sd*w*.05,my+w*.16,-dx,-dy,l*1.12,w*1.42,-bd,play(...c0,.6,0),play(...pk(SH),.8,1),6,1,.8);   // the round end of the stroke is the round end of the feather
     put(ky+.04,mx,my,-dx,-dy,l*1.08,w*1.10,-bd,tn(.12,.5),tn(-.12,.7),6,1,1.25);
     put(ky+.06,mx-dx*l*.06-dy*w*.14*sd,my-dy*l*.06+dx*w*.14*sd,-dx,-dy,l*.78,w*.34,-bd,play(...pk(LT),.3,0),play(...hex(0xffffff),.3,0),6,.95,1.3);
     if(R()<.40)put(ky+.07,X+dx*l*.60,Y+dy*l*.60,-dx,-dy,l*.42,w*.17,-bd,play(...pk(R()<.6?GD:[0xffc4d8,0xc0dcff]),.4,0),pk(GD),6,.85,1);}
   for(let i=0;i<34;i++){const u=.02+.97*i/33,[X,Y]=at(u),[X2,Y2]=at(Math.min(1.02,u+.03)),d=Math.hypot(X2-X,Y2-Y)||1,w=L*mix(.115,.045,u);for(let e=0;e<2;e++)put(b+7.5+e*.2+R()*.1,X+N()*w*.12,Y+N()*w*.16+(e?-w*.14:w*.12),(X2-X)/d,(Y2-Y)/d,w*2.1,w*(e?.52:.8),0,play(...pk(e?LT:MD),.4,0),play(...pk(e?[0xffffff,0xffe8b0]:LT),.5,0),6,1,1.2);}});
  return{face:A.e.map(([x,y,a,b])=>[x/A.s[0],y/A.s[1],a/A.s[0],b/A.s[1]]),halo:end=>{const[hx,hy,rx,ry,ti]=A.h,c=Math.cos(ti),s=Math.sin(ti);for(let q=0;q<4;q++)for(let i=0;i<46;i++){const a=(i+R())/46*6.2832,ex=rx*Math.cos(a),ey=ry*Math.sin(a),tx=-rx*Math.sin(a),ty=ry*Math.cos(a),d=Math.hypot(tx,ty),fr=Math.sin(a)*.5+.5,w=(q===0?8.6:q===1?6:3)*mix(.72,1.1,fr),of=q>1?-1.1:0;put(end+q*2+fr,hx+ex*c-ey*s,hy+ex*s+ey*c+of,(tx*c-ty*s)/d,(tx*s+ty*c)/d,w*2.4,w,0,play(...pk([[0xd8861e,0xe89a28],[0xffc53a,0xffd45c],[0xfff0a8,0xfffbe0],[0xffffff,0xffe98a]][q]),.4,0),play(...pk([[0xf0a830],[0xffdf7a],[0xffffff],[0xfffbe0]][q]),.4,0),6,.98,1.1);}}};}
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
