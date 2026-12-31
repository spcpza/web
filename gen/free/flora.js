// gen/free/flora.js — flowers and apples, each one looked at for itself (Dec 29, Fred: "the apple, flowers, things like that look like it is copy pasted, make it unique and beautiful").
// Six beds, and in each bed two or three kinds, the way they grow: poppies, daisies, irises and lavender, sunflowers and daffodils, roses and tulips, cornflowers and bluebells.
// No two are alike: each has its own face (turned to us, or away), its own number of petals, its own age (a bud, open, past its best) and its own shade of its colour.
// g: {x,y} the head · r how big · kind 0-5 · put(order,x,y,dx,dy,length,width,bend,colour,colour,leaf?) lays a stroke · lit(hex) the light there · k the scale of the page
window.BLOOM=(T,g)=>{const{R,N,lab,rgb,hex,cl}=T,{r,kind,put,lit,k}=g,far=r<4.6*k,mid=r<9*k,PI=Math.PI,pk=a=>a[R()*a.length|0],own=[N()*.035,N()*.022,N()*.022],gone=R(),r1=R(),roll=g.roll??r1;let q=0;
 const c=(h,d=0)=>{const[L,a,b]=lab(...lit(hex(h)));return rgb(cl(L+own[0]+d,0,1),a+own[1],b+own[2]);};
 const sq=.40+.56*R(),ga=N()*.55,cg=Math.cos(ga),sg=Math.sin(ga),at=(u,v)=>{const y=v*sq;return[g.x+(u*cg-y*sg)*r,g.y+(u*sg+y*cg)*r];};
 const S=(x,y,dx,dy,l,w,b,c1,c2,leaf)=>put(q++*.55,x,y,dx,dy,l,w,b,c1,c2||c1,leaf);
 // a petal grows out of the middle at angle A, from r0 to r1; those on the far side are laid first
 const ring=(n,r0,r1,w,C,o={})=>{const P=[];const tw=R()*6.28;for(let i=0;i<n;i++){if(o.miss&&R()<o.miss)continue;P.push(tw+i*2*PI/n+N()*(o.j??.13));}P.sort((a,b)=>Math.sin(a)-Math.sin(b));for(const A of P){const e=r1*(.84+.32*R()),p=at(Math.cos(A)*r0,Math.sin(A)*r0),z=at(Math.cos(A)*e,Math.sin(A)*e),dx=z[0]-p[0],dy=z[1]-p[1],l=Math.hypot(dx,dy)||1,d=.05*Math.sin(A)*-1+N()*.03;S((p[0]+z[0])/2,(p[1]+z[1])/2,dx/l,dy/l,Math.max(l*1.15,r*.5),r*w*(.85+.3*R())*(o.leaf===0?1:1),N()*(o.b??.14),c(pk(C[0]),d),c(pk(C[1]),d+.02),o.leaf??1);}};
 // the heart of a flower is a heap of small touches, never one square one
 const eye=(s,A,B,D,n)=>{for(let i=0;i<n;i++){const a=R()*6.28,m=i/n,p=at(Math.cos(a)*s*.42*(1-m*.5),Math.sin(a)*s*.42*(1-m*.5)-s*.12*m),v=R()*3.1;S(p[0],p[1],Math.cos(v),Math.sin(v),r*s*(.75+.4*R()),r*s*(.55+.25*R()),N()*.2,c(i<n*.35?D:i<n*.75?A:B),c(A),1);}};
 const up=(n,sp,l,w,C,o={})=>{for(let i=0;i<n;i++){const f=n>1?i/(n-1)*2-1:0,a=-PI/2+f*sp+ga*.6+N()*.08;S(g.x+Math.cos(a)*r*l*.42,g.y+Math.sin(a)*r*l*.42,Math.cos(a),Math.sin(a),r*l*(.9+.2*R()),r*w*(.85+.3*R()),-f*.14,c(pk(C[0]),-.05*Math.abs(f)),c(pk(C[1])),1);}};
 if(kind===0){const C=[[0xe2301c,0xd4241e,0xf04a22],[0xff7a3c,0xf8603a,0xe8351f]];
  if(far){ring(2+(R()*2|0),.0,.95,1.25,C);eye(.42,0x2a0a20,0x4a1428,0x2a0a20,1);}
  else if(roll<.12){S(g.x,g.y,.5*Math.sign(ga||1),.9,r*1.25,r*.72,.1,c(0x6f9a3c),c(0xa4c45a),1);S(g.x+r*.10,g.y+r*.28,.4*Math.sign(ga||1),.9,r*.75,r*.34,0,c(0xe2301c),c(0xff7a3c),1);}
  else if(roll<.38){up(3,.75,1.45,.95,[[0xc81e1c,0xd4241e],[0xe8351f]]);up(2,.42,1.25,1.05,C);S(g.x,g.y+r*.18,1,.1,r*.55,r*.34,0,c(0x3a0f22),c(0x5a1a2a),1);}
  else{ring(3+(R()*2|0),.05,1.12,1.25,[[0xb81a1c,0xd4241e],[0xe8351f]],{leaf:mid?1:0});ring(2+(R()*2|0),.02,.92,1.15,C,{leaf:1});eye(.46,0x2a0a20,0x6a2a4a,0x1c0616,mid?2:4);if(!mid)S(g.x+r*.05,g.y-r*.08,1,.2,r*.22,r*.18,0,c(0xb8c860),c(0xb8c860),1);}}
 else if(kind===1){const C=[[0xffffff,0xfffbea,0xeef0ff],[0xffffff,0xe6e0ff,0xfdf3dc]];
  if(far){ring(3,.0,1.05,.62,C);eye(.42,0xf4b62a,0xffd84a,0xe08a1c,1);}
  else{const n=mid?6+(R()*2|0):9+(R()*5|0);ring(n,.18,1.2,mid?.52:.36,C,{miss:gone>.8?.22:.05,j:.09,b:.10});eye(.52,0xf4b62a,0xffe068,0xd07a18,mid?2:4);}}
 else if(kind===2){const C=[[0x6a4fe0,0x5a3cd0,0x8a5ce8],[0xa58cff,0xc09cff,0x8c78f4]];
  if(roll<.42){const n=far?3:mid?6:10,h=r*(2.6+1.4*R()),ln=ga*.25;for(let i=0;i<n;i++){const v=i/n,s=(i%2?1:-1)*(1-v*.8),x=g.x+s*r*.30+ln*h*v,y=g.y+r*.5-h*v;S(x,y,s*.75,-.65,r*(.78-.34*v),r*(.56-.26*v),N()*.1,c(pk(v>.7?[0xb878e8,0x9a68f0]:C[0]),.05*v),c(pk(C[1])),1);}}
  else if(far){ring(3,.0,.95,1.0,C);eye(.36,0xffe07a,0xffe07a,0xffc040,1);}
  else if(roll<.74){up(mid?2:3,.5,1.5,.62,[[0x9a86ff,0xb49cff],[0xd4c4ff,0xc8b0ff]]);for(const a of[.45,PI/2,PI-.45]){const A=a+N()*.15;S(g.x+Math.cos(A)*r*.62,g.y+Math.sin(A)*r*.50,Math.cos(A),Math.sin(A)*.9,r*1.25,r*.74,(Math.cos(A)>0?1:-1)*.16,c(pk([0x4a30c0,0x5a3cd0])),c(pk(C[1])),1);if(!mid)S(g.x+Math.cos(A)*r*.36,g.y+Math.sin(A)*r*.30,Math.cos(A),Math.sin(A),r*.52,r*.17,0,c(0xffd23e),c(0xfff0a0),1);}}
  else{ring(5,.04,1.0,.86,C,{j:.18});eye(.32,0xffe07a,0xfff6d0,0xf0a030,mid?1:2);}}
 else if(kind===3){
  if(far){ring(3,.0,1.0,.85,[[0xffce2e,0xf8b01c],[0xffe98a]]);eye(.42,roll<.5?0x7a3a14:0xf09a20,0xc87a20,0x5a2a12,1);}
  else if(roll<.42){ring(mid?7:12+(R()*4|0),.30,1.32,mid?.50:.36,[[0xf8a81c,0xffc42a,0xf09018],[0xffe05a,0xffce2e]],{b:.2,j:.16});eye(.85,0x7a3a14,0xc07a2c,0x3e1c10,mid?3:7);}
  else if(roll<.74){ring(5,.02,.98,.92,[[0xffd23a,0xffc21e],[0xfff09a,0xffe460]],{j:.2});eye(.34,0xe8a01c,0xfff0a0,0xc87818,mid?1:3);}
  else{ring(6,.06,1.12,.60,[[0xfff2b0,0xffe98a],[0xffffff,0xfff8d8]],{j:.08});S(g.x+cg*r*.05,g.y+r*.04,cg,sg+.25,r*.72,r*.62,0,c(0xf08a1c),c(0xffb52a),1);S(g.x+r*.10,g.y+r*.06,1,.3,r*.36,r*.26,0,c(0xc8601a),c(0xe07a1c),1);}}
 else if(kind===4){const C=[[0xff7fae,0xf4609a,0xff9ac0],[0xffc2d6,0xffdde8,0xffb0cc]];
  if(far){ring(3,.0,1.0,1.0,C);eye(.36,roll<.4?0xd83a78:0xffe07a,0xffe07a,0xd83a78,1);}
  else if(roll<.38){const n=mid?5:10;for(let i=0;i<n;i++){const m=1-i/n,a=i*2.4+ga,p=at(Math.cos(a)*.62*m,Math.sin(a)*.62*m);S(p[0],p[1],-Math.sin(a),Math.cos(a)*sq+.05,r*(.55+.85*m),r*(.40+.26*m),.28,c(pk(m>.6?[0xffb8d0,0xffa0c0]:[0xe84a86,0xd83a78]),.02*Math.sin(-a)),c(pk(C[1]),-.10*(1-m)),1);}}
  else if(roll<.74){ring(mid?6:8,.10,1.18,mid?.62:.52,C,{j:.07});eye(.34,0xffd23e,0xfff0a0,0xe08a20,mid?1:3);}
  else{up(3,.42,1.7,.78,[[0xe04a7c,0xf06a94],[0xffa8c4]]);up(mid?1:2,.18,1.5,.72,[[0xff8ab0],[0xffd0de]]);}}
 else{const C=[[0x2f6cf0,0x3f7cf0,0x2a58d8],[0x9cc8ff,0x6aa6ff,0xb8dcff]];
  if(far){ring(3,.0,1.0,.8,C);eye(.32,0xfff0a8,0xffffff,0x5a3cc0,1);}
  else if(roll<.40){ring(mid?6:10,.22,1.22,mid?.42:.34,C,{j:.22,b:.3});if(!mid)ring(5,.05,.62,.26,[[0x5a3cd0,0x3a34c0],[0x8a7cff]],{j:.3});eye(.34,0x4a2cb0,0xb08cff,0x2a1a80,mid?1:2);}
  else if(roll<.70){const s=ga<0?-1:1,n=mid?3:5;for(let i=0;i<n;i++){const v=i/(n-1),x=g.x+s*r*(1.5*v*v-.2),y=g.y-r*(1.5*Math.sin(v*2.3+.35))+r*.7;S(x,y+r*.30,s*.18,1,r*(.98-.25*v),r*(.62-.18*v),.05*s,c(pk(C[0])),c(pk(C[1])),1);if(!mid)S(x+s*r*.06,y+r*.66,1,.15,r*.46,r*.20,.1,c(0xb8dcff),c(0xe6f2ff),1);}}
  else{const n=mid?3:5;for(let i=0;i<n;i++){const a=i/n*6.28+ga,X=g.x+Math.cos(a)*r*.62,Y=g.y+Math.sin(a)*r*.50*sq*1.6;for(let e=0;e<(mid?2:3);e++){const b=a+e*2.1+N()*.2;S(X+Math.cos(b)*r*.18,Y+Math.sin(b)*r*.16,Math.cos(b),Math.sin(b),r*.52,r*.46,N()*.1,c(pk(C[0]),.05),c(pk(C[1])),1);}S(X,Y,1,.3,r*.20,r*.18,0,c(0xffe27a),c(0xfff6c8),1);}}}
};
// An apple is a round thing with weight: painted across its form with a loaded brush, dark where it turns from the light, warm where it looks into it; a dip and a stalk on top, a leaf or none; some still half green, some deep red, some striped, some behind a leaf.
window.APPLE=(T,x,y,s,push,K,Z,o={})=>{const{R,N,lab,rgb,hex,cl,mix,play,W,H,LT}=T,pk=a=>a[R()*a.length|0];s*=.78+.55*R();const a0=N()*.35+(o.lie?(R()-.5)*2.4:0),ca=Math.cos(a0),sa=Math.sin(a0),wd=1.0+.14*R(),tl=.90+.16*R(),P=(u,v)=>[x+(u*ca-v*sa)*s,y+(u*sa+v*ca)*s];
 const lx=LT?LT[0]*W-x:-1,ly=(LT?LT[1]*H-y:-1)-H*.25,ll=Math.hypot(lx,ly)||1,L=[lx/ll,ly/ll],rp=R(),gold=o.gold,SK=gold?[0xb86a14,0xf0a41c,0xffd24a]:rp<.18?[0x6a8a1c,0xb8cc3a,0xe8e86a]:rp<.42?[0x9a1c1c,0xe85a24,0xffc04a]:rp<.72?[0x7a0c22,0xd0202c,0xf8603a]:[0x6a0a20,0xb81428,0xe83a34],bl=gold?0xf07a2a:rp<.18?0xe8582c:0xf0482c;let q=0;
 const put=(X,Y,dx,dy,l,w,b,c1,c2,lf=1,op=1,im=1.1)=>push(K+q++*.12,X,Y,dx,dy,l,w,b,c1,c2,Z,lf?26:6,op,im),shade=(u,v)=>{const X=u*ca-v*sa,Y=u*sa+v*ca;return cl(.52+.50*(X*L[0]+Y*L[1])+N()*.03,0,1);},col=f=>{const A=hex(f<.5?SK[0]:SK[1]),B=hex(f<.5?SK[1]:SK[2]),t=f<.5?f*2:f*2-1;return play(...A.map((v,i)=>mix(v,B[i],t)),.8,.6);};
 // its own weight of dark behind it, on the side away from the light
 {const p=[x-L[0]*s*.22,y-L[1]*s*.24+s*.05];put(p[0],p[1],ca,sa,s*2.5,s*2.35,0,hex(o.lie?0x2c3a22:0x1c3a24),hex(0x2a4a2a),1,.72,.6);}
 // the body: first the whole round of it, then short curved touches that go around the form, from the rim inward, dark where it turns away and warm where it looks into the light
 put(x,y,ca,sa,s*2.06*wd,s*1.98*tl,0,col(.34),col(.42),0,1,.6);put(x+L[0]*s*.10,y+L[1]*s*.10,-sa,ca,s*1.70*tl,s*1.62*wd,0,col(.46),col(.54),0,1,.5);
 const big=s>9*(T.k||1),arc=(rho,t,len,w,f)=>{const u=Math.cos(t)*rho*wd,v=Math.sin(t)*rho*tl,p=P(u,v),X=-Math.sin(t)*wd,Y=Math.cos(t)*tl,dx=X*ca-Y*sa,dy=X*sa+Y*ca,l=len*rho*s;put(p[0],p[1],dx,dy,l,s*w,-l/(2*rho*s),col(f),col(cl(f+.07,0,1)),1,.94,.75);};
 for(const[rho,n,len,w]of big?[[.80,8,1.25,.36],[.52,6,1.35,.40],[.24,3,1.6,.38]]:[[.74,6,1.4,.46],[.36,3,1.7,.52]]){const o0=R()*6.28,E=[];for(let i=0;i<n;i++)E.push(o0+i/n*6.283+N()*.12);E.sort((a,b)=>shade(Math.cos(a)*rho,Math.sin(a)*rho)-shade(Math.cos(b)*rho,Math.sin(b)*rho));for(const t of E)arc(rho*(.96+.08*R()),t,len,w,shade(Math.cos(t)*rho*1.05,Math.sin(t)*rho*1.05));}
 // a blush where the sun has been, as wide as a thumb; on some it is only a freckle of gold
 if(R()<.75){const u=N()*.22,v=N()*.2,p=P(L[0]*.32+u,L[1]*.30+v),t=R()*3.1;put(p[0],p[1],Math.cos(t),Math.sin(t),s*(.8+.4*R()),s*(.34+.26*R()),.25,play(...hex(bl),1,1),col(.92),1,.62,.7);}
 // light that comes back from the leaves below, and the shine, never twice in one place and not on every one
 {const p=[x-L[0]*s*.60,y-L[1]*s*.58];put(p[0],p[1],-L[1],L[0],s*.95,s*.20,.34,play(...hex(gold?0xd88a3a:0xb0486a),.8,.6),hex(0x7a5a8a),1,.55,.7);}
 if(R()<.80){const g1=.40+.14*R(),p=[x+L[0]*s*g1+N()*s*.08,y+L[1]*s*g1+N()*s*.08],b=(R()<.5?-1:1);put(p[0],p[1],-L[1]+N()*.3,L[0]+N()*.3,s*(.42+.36*R()),s*(.15+.13*R()),.22*b,hex(0xfff2d8),hex(0xffd0a8),1,.62+.3*R(),1);}
 // the dip, the stalk, sometimes a leaf
 {const t=P(0,-.78*tl),lean=N()*.35;put(t[0],t[1],ca,sa,s*.62,s*.22,.12,hex(0x5a2a1c),hex(0x3a3018),1,.75,.7);const e=P(lean*.5,-1.18*tl);put(e[0],e[1],lean*ca+sa,-ca+lean*sa,s*.70,s*.15,lean*.4,hex(0x4a2c1a),hex(0x7a5230),0,1,1);
  if(R()<.55){const d=R()<.5?-1:1,p=P(d*.52,-1.12*tl);put(p[0],p[1],d*ca,-.35+.5*R()+d*sa,s*(1.0+.5*R()),s*(.42+.2*R()),-.14*d,play(...hex(pk([0x4a9a34,0x7ac044,0x2f8a4a])),1,1),hex(pk([0xb4dc5a,0x8ccc50])),1,1,1.2);}
  if(!o.lie&&R()<.42){const d=R()*6.28,p=[x+Math.cos(d)*s*.85,y+Math.sin(d)*s*.7];put(p[0],p[1],N(),.8+N()*.3,s*(1.3+.6*R()),s*(.55+.25*R()),N()*.1,play(...hex(pk([0x3a8a3a,0x5aac3c,0x2a7a50])),1,1),hex(pk([0x9ed04e,0xc8e060])),1,1,1.2);}}
};
