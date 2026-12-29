// gen/free/cells.js — his characters, painted (Dec 26, Fred: "can you change the characters to paint strokes now? i want to see if you draw my
// characters"). His drawing is the model that sits for the picture: it is looked at, never pasted. Every mark is a loaded stroke laid broad → fine
// along the form; a finer brush is picked up only where the painting does not yet look like him (eyes, fingers, the ink line), so he stays himself.
window.CELL=function(g,im,T){const{push,play,R,N,cl,mix,ss,k,L,base}=T,hU=g.h*(g.wide?.56:1),h=Math.round(g.h),w=Math.max(8,Math.round(im.width*g.h/im.height)),n=w*h;
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x2=cv.getContext('2d',{willReadFrequently:true});x2.imageSmoothingQuality='high';x2.drawImage(im,0,0,w,h);const D=x2.getImageData(0,0,w,h).data;
 if(g.img==='taken-hand')for(let y=h*.27|0;y<h*.36;y++)for(let x=w*.565|0;x<w*.68;x++){const i=(y*w+x)*4;if(Math.min(D[i],D[i+1],D[i+2])>170)D[i+3]=0;}   // a crumb of paper left between cheek and braid
 const box=(a,r)=>{r=Math.max(1,Math.round(r));const t=new Float32Array(n),b=new Float32Array(n),q=2*r+1;for(let y=0;y<h;y++){let s=0;for(let x=-r;x<w+r;x++){if(x+r<w)s+=a[y*w+x+r];if(x-r-1>=0)s-=a[y*w+x-r-1];if(x>=0&&x<w)t[y*w+x]=s/q;}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<h+r;y++){if(y+r<h)s+=t[(y+r)*w+x];if(y-r-1>=0)s-=t[(y-r-1)*w+x];if(y>=0&&y<h)b[y*w+x]=s/q;}}return b;},blur=(a,r)=>r<.6?a:box(box(a,r),r);
 const A=new Float32Array(n),C=[0,1,2].map(()=>new Float32Array(n));for(let i=0;i<n;i++){A[i]=D[i*4+3]/255;for(let e=0;e<3;e++)C[e][i]=D[i*4+e]/255*A[i];}
 // colour past the outline, so an edge never reads as black
 {const wa=blur(A,3*k),wc=C.map(c=>blur(c,3*k));for(let i=0;i<n;i++)for(let e=0;e<3;e++)C[e][i]=A[i]>.6?C[e][i]/A[i]:wa[i]>.004?wc[e][i]/wa[i]:.3;}
 // the light of the scene, modelled over him as over anything else in it: warm where he faces it, violet where he turns away
 const S=im.height/g.h,cx=g.x,cy=g.y-g.h/2,ca=Math.cos(g.rot||0),sa=Math.sin(g.rot||0),fl=g.flip?-1:1;let lx=L[0]-cx,ly=L[1]-cy;[lx,ly]=[(lx*ca+ly*sa)*fl,-lx*sa+ly*ca];const ll=Math.hypot(lx,ly)||1;lx/=ll;ly/=ll;
 const tint=g.tint||T.tint,rim=g.rim??T.rim,sat=new Float32Array(n),lit=new Float32Array(n),det=new Float32Array(n),lum0=new Float32Array(n);
 for(let i=0;i<n;i++){const r=C[0][i],q=C[1][i],b=C[2][i];lum0[i]=.3*r+.59*q+.11*b;sat[i]=Math.max(r,q,b)-Math.min(r,q,b);}
 let skin;{for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(A[i]<.9)continue;det[i]=Math.min(.35,Math.abs(lum0[i+1]-lum0[i-1])+Math.abs(lum0[i+w]-lum0[i-w]));}const b=blur(det,hU*.020);const sk=new Float32Array(n);for(let i=0;i<n;i++){const r=D[i*4],q=D[i*4+1]/(r+1),e=D[i*4+2]/(r+1),v=!g.pale&&r<128&&sat[i]<.10&&lum0[i]>.27;sk[i]=A[i]>.5&&(v||r>70&&q>.55&&q<.92&&e>.42&&e<.88&&q>e*.99&&(e>q*.67||q<.70)&&(!g.pale||r>150&&q<.90))?1:0;}if(g.pale)for(const[X,Y,a,b]of g.pale)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(Math.hypot((x/w-X)/a,(y/h-Y)/b)<1.05)sk[y*w+x]=1;const bd=/bread|breaking|sit-offer/.test(g.img)?sk.map((_,i)=>{const r=D[i*4],q=D[i*4+1]/(r+1),e=D[i*4+2]/(r+1);return A[i]>.5&&r>105&&q>.46&&q<.97&&e<q*.93&&e<.86?1:0;}):null;   // bread is not skin: it is baked, so it is brushed
 if(bd)for(let i=0;i<n;i++)if(bd[i])sk[i]=0;g.bd=bd?blur(bd,1.5*k):null;skin=blur(sk,1.2*k);if(g.pale)for(let i=0;i<n;i++)sat[i]=mix(.46,sat[i],skin[i]);for(let i=0;i<n;i++)det[i]=Math.max(ss(.014,.050,b[i])*.8,1-ss(.20,.34,sat[i]),.85*skin[i])*(A[i]>.3?1:0);if(g.bd)for(let i=0;i<n;i++){const v=ss(.4,.8,g.bd[i]);det[i]*=1-.75*v;sat[i]=mix(sat[i],Math.max(sat[i],.40),v);}}
 const Fc=blur(det,hU*.012);
 // Where his arms sit (Dec 29, Fred: "it looks like the arms are attached in front rather than the side"). The chest is one round thing and each sleeve another, that comes from
 // its side: they swell up separately, the cloth of the chest hangs down, the cloth of a sleeve runs along the arm, and where the sleeve goes behind the chest it lies in its shade.
 const AR=!g.sp?null:(()=>{const out=g.sp.out.filter(p=>p.t==='arm');if(!out.length)return null;const id=new Uint8Array(n),B=g.sp.body.own,seam=new Float32Array(n),sh=new Float32Array(n),R=(window.RIG[g.img]||{}),bs=blur(B,h*.006),bb=blur(B,h*.032);
  const a=out.map((p,k)=>{const j=window.PARTS[g.img][p.n].j,e=(R.a||[])[p.n]||[0,0,j[0]/100,j[1]/100],jx=j[0]*w/100,jy=j[1]*h/100,ux=e[2]*w-jx,uy=e[3]*h-jy,l=Math.hypot(ux,uy)||1,as=blur(p.own,h*.006),ab=blur(p.own,h*.020);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(p.own[i]>.5)id[i]=k+1;seam[i]=Math.max(seam[i],4*bs[i]*as[i]);const d=Math.hypot(x-jx,y-jy)/h,low=mix(.50,1,ss(-.02,.05,(y-jy)/h));
    if(p.front){if(p.own[i]<=.5)sh[i]=Math.max(sh[i],.75*ss(.05,.50,ab[i])*ss(.05,.12,d));}else if(p.own[i]>.5)sh[i]=Math.max(sh[i],ss(.02,.46,bb[i])*low);}return{jx,jy,ux:ux/l,uy:uy/l};});return{id,seam,sh,a,nk:[(R.n||[.5])[0]*w,(R.n||[.5,.42])[1]*h]};})();
 // The body under the drawing (Fred, Dec 27: "the characters look like sticker instead of a character"). His own ink lines say where one part ends and
 // the next begins, so every part between two lines swells up by itself: hood, face, sleeve, robe, knee, each as round as it is wide.
 const Hf=new Float32Array(n);{const lb=blur(lum0.map((v,i)=>v*A[i]),hU*.012),la=blur(A,hU*.012),q=Math.max(1,h/190),W2=Math.ceil(w/q)+2,H2=Math.ceil(h/q)+2,u=new Float32Array(W2*H2),kp=new Float32Array(W2*H2);
  for(let y=1;y<H2-1;y++)for(let x=1;x<W2-1;x++){let a=0,wl=0,m=0;const x0=(x-1)*q|0,y0=(y-1)*q|0;for(let yy=y0;yy<Math.min(h,y0+q);yy++)for(let xx=x0;xx<Math.min(w,x0+q);xx++){const i=yy*w+xx;a+=A[i];m++;wl=Math.max(wl,ss(.10,.38,1-lum0[i]/Math.max(.02,lb[i]/Math.max(.02,la[i]))),AR?1.1*AR.seam[i]:0);}kp[y*W2+x]=m&&a/m>.5?1-.16*wl:0;}
  for(let it=0;it<150;it++)for(let c=0;c<2;c++)for(let y=1;y<H2-1;y++)for(let x=1+((y+c)&1);x<W2-1;x+=2){const i=y*W2+x;if(!kp[i])continue;const v=(u[i-1]+u[i+1]+u[i-W2]+u[i+W2]+1)*.25*kp[i];u[i]=Math.max(0,kp[i]<.99?v:u[i]+1.85*(v-u[i]));}
  const hh=u.map(v=>Math.sqrt(2*v)*q);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/q+.5,Y=y/q+.5,a=X|0,b=Y|0,fx=X-a,fy=Y-b,i=b*W2+a;Hf[y*w+x]=mix(mix(hh[i],hh[i+1]||0,fx),mix(hh[i+W2]||0,hh[i+W2+1]||0,fx),fy);}}
 const Hs=blur(Hf,hU*.007),Hb=blur(Hf,hU*.030);
 {const e=1/Math.hypot(lx*.86,ly*.86,.52),LX=lx*.86*e,LY=ly*.86*e,LZ=.52*e,nm=a=>{const m=(a[0]+a[1]+a[2])/3||1;return a.map(v=>mix(1,v/m,.85));},up=nm(T.sky),dn=nm(T.gnd);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(A[i]<.3)continue;const fc=ss(.35,.75,Fc[i]),k1=mix(.34,.03,fc),k2=mix(.36,.34,fc);let hx=(Hs[i+1]-Hs[i-1])*k1+(Hb[i+1]-Hb[i-1])*k2,hy=(Hs[i+w]-Hs[i-w])*k1+(Hb[i+w]-Hb[i-w])*k2;const m=Math.hypot(hx,hy);if(m>2.4){hx*=2.4/m;hy*=2.4/m;}const z=1/Math.hypot(hx,hy,1);
   const NX=-hx*z,NY=-hy*z,d=NX*LX+NY*LY+z*LZ,hole=ss(.0,.5,(Hb[i]-Hf[i])/(hU*.03))*(1-fc),sh=cl(ss(.50,-.12,d)+hole*.35,0,1),li=ss(.62,.98,d),face=Math.max(fc,1-ss(.16,.36,sat[i]));lit[i]=d;
   const ink=ss(.08,.22,lum0[i]),ed=ss(.62,.30,z)*ss(.25,.8,d)*rim*ink,K=fc>.5?[1.42,1.20,.92]:[1.42,1.30,1.02],dw=ss(-.35,.55,NY),W=[1,.87,.52];
   for(let e=0;e<3;e++){const am=mix(up[e],dn[e],dw),sf=mix([.40,.50,.74][e],.76,face)*mix(am,1,.40),F=mix(1,sf,sh)*mix(1,K[e],li*.85);let v=C[e][i]*mix(1,tint[e],mix(.30+.45*sh,.25,face))*mix(1.05,mix(.97,1.04,ss(.3,.6,lum0[i])),face)*F+am*(.030+.045*dw)*sh*ink+[.060,.040,.004][e]*li*ink;C[e][i]=cl(mix(v,W[e],ed*.70),0,1);}
   if(AR&&AR.sh[i]>.01){const q=AR.sh[i]*ss(.10,.24,sat[i]);lit[i]-=.36*q;for(let e=0;e<3;e++)C[e][i]*=mix(1,[.64,.69,.86][e],q);}
   sat[i]=Math.max(sat[i],.0);}
 // (det: where the drawing says something — eyes, mouth, fingers — the brush gets small; open cloth keeps the big one)
 }
 // one piece of him (parts.js): seen and lit as part of the whole child above, painted by itself from here on
 // a shoulder seam is not an edge: the brush runs across it as if the sleeve were still one with the robe
 const Ag=g.piece?A.map((v,i)=>Math.max(v,g.piece.A[i])):A;let rimAt=null;
 if(g.piece){const q=g.piece,F=C.map(c=>q.fill(c)),L1=q.fill(lit);for(let i=0;i<n;i++){if(q.X[i]>0){const r=F[0][i],e=F[1][i],b=F[2][i];for(let c=0;c<3;c++){C[c][i]=F[c][i];D[i*4+c]=cl(F[c][i],0,1)*255;}lit[i]=L1[i];lum0[i]=.3*r+.59*e+.11*b;if(q.X[i]>.5){sat[i]=q.skin?Math.max(r,e,b)-Math.min(r,e,b):Math.max(.4,Math.max(r,e,b)-Math.min(r,e,b));skin[i]=q.skin;}}A[i]=q.A[i];}}
 const inn=new Float32Array(n);{const I=1e4;for(let i=0;i<n;i++)inn[i]=A[i]>.5?I:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!inn[i])continue;inn[i]=Math.min(inn[i],(x?inn[i-1]:0)+1,(y?inn[i-w]:0)+1,(x&&y?inn[i-w-1]:0)+1.414,(y&&x<w-1?inn[i-w+1]:0)+1.414);}for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!inn[i])continue;inn[i]=Math.min(inn[i],(x<w-1?inn[i+1]:0)+1,(y<h-1?inn[i+w]:0)+1,(x<w-1&&y<h-1?inn[i+w+1]:0)+1.414,(y<h-1&&x?inn[i+w-1]:0)+1.414);}}
 if(g.piece)rimAt=blur(Ag,hU*.012);
 // his printed outline is lifted off here; the brush draws it again at the end
 {const e=Math.max(2,hU*.0075),wa=new Float32Array(n);for(let i=0;i<n;i++)wa[i]=inn[i]>e?1:0;const W1=blur(wa,e*.9),q=C.map(c=>{const t=new Float32Array(n);for(let i=0;i<n;i++)t[i]=c[i]*wa[i];return blur(t,e*.9);});for(let i=0;i<n;i++)if(A[i]>.02&&inn[i]<=e&&W1[i]>.03)for(let c=0;c<3;c++)C[c][i]=q[c][i]/W1[i];}
 // ── ONE BRUSH FOR THE WHOLE PICTURE (Dec 29, Fred: "the character does not look like a part of the scene, like the lines are different, have borders").
 // Before, he was built up in small furry marks, a smooth face was laid over them and a dark line was drawn round it all. Now he is painted the way the
 // hills and the sky are: long loaded strokes that run round the hood, down the robe, along the sleeve and round the cheek; next to each stroke lies one
 // in a neighbouring colour; and his edge is only where the paint stops. No line goes round him.
 const cloth=new Float32Array(n),line=new Float32Array(n),hair=new Float32Array(n);
 {const r=hU*.014,lb=blur(lum0.map((v,i)=>v*A[i]),r),la=blur(A,r);for(let i=0;i<n;i++){const q=1-lum0[i]/Math.max(.02,lb[i]/Math.max(.02,la[i]));line[i]=A[i]>.5?ss(.10,.30,q):0;cloth[i]=A[i]>.4?ss(.20,.36,sat[i])*(1-ss(.35,.65,skin[i])):0;hair[i]=A[i]>.4?(1-cloth[i])*(1-ss(.30,.60,skin[i])):0;}
  const nf=blur(skin,hU*.055);for(let i=0;i<n;i++){const r=D[i*4],q=D[i*4+1],e=D[i*4+2];if(A[i]>.4&&nf[i]>.03&&r>e*1.15&&r>=q&&skin[i]<.45){hair[i]=ss(.03,.07,nf[i]);cloth[i]*=1-hair[i];}}
  if(g.pale){const hb=blur(skin.map((v,i)=>A[i]>.5&&v<.4&&D[i*4+2]>D[i*4]*1.03?1:0),hU*.006);for(let i=0;i<n;i++)if(A[i]>.4){hair[i]=ss(.35,.6,hb[i])*(1-ss(.4,.7,skin[i]));cloth[i]*=1-hair[i];}}
  const cs=blur(cloth,2*k);for(let i=0;i<n;i++)if(line[i]>.3&&cs[i]>.35&&hair[i]<.5){cloth[i]=Math.max(cloth[i],cs[i]);hair[i]=Math.min(hair[i],1-cs[i]);}}
 // the cloth without its ink: every fold line is lifted, and painted again later as a deep stroke
 const CB=(()=>{const wt=new Float32Array(n);for(let i=0;i<n;i++)wt[i]=A[i]>.5?Math.max(.002,cloth[i]*(1-line[i])):0;const r=hU*.016,W1=blur(wt,r);return C.map(c=>{const t=new Float32Array(n);for(let i=0;i<n;i++)t[i]=c[i]*wt[i];const b=blur(t,r);for(let i=0;i<n;i++)t[i]=cloth[i]>.05&&W1[i]>.004?mix(c[i],b[i]/W1[i],cloth[i]):c[i];return t;});})();
 // which way the brush runs: along the nearest edge or fold, carried far into the open cloth, with a slow turn of its own like everything else in this world
 let Jx=new Float32Array(n),Jy=new Float32Array(n),Jz=new Float32Array(n);for(const[c,m]of[[C[0],1],[C[1],1],[C[2],1],[Ag,1.8],[hair,.9],[skin,.7]])for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(c!==Ag&&A[i]<.5)continue;const a=(c[i+1]-c[i-1])*m,b=(c[i+w]-c[i-w])*m;Jx[i]+=a*a;Jy[i]+=b*b;Jz[i]+=a*b;}
 for(let i=0;i<n;i++)if(A[i]>.5)Jx[i]+=2e-5;
 const mixJ=J=>{const a=blur(J,1.4*k),b=blur(J,hU*.014),c=blur(J,hU*.045),d=blur(J,hU*.11),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i]*(.5-.4*cloth[i])+b[i]*.35+c[i]*.30+d[i]*.22;return o;};Jx=mixJ(Jx);Jy=mixJ(Jy);Jz=mixJ(Jz);
 {const m=blur(skin.map((v,i)=>v*A[i]),hU*.030),X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=m[i+1]-m[i-1],b=m[i+w]-m[i-w];X[i]=a*a;Y[i]=b*b;Z[i]=a*b;}const big=blur(skin,hU*.045),r=hU*.022,x1=blur(X,r),y1=blur(Y,r),z1=blur(Z,r);for(let i=0;i<n;i++)if(skin[i]>.35){const t=ss(.35,.7,skin[i])*ss(.42,.62,big[i]),q=Jx[i]+Jy[i]+1e-9,v=(x1[i]+y1[i]+1e-12);Jx[i]=mix(Jx[i]/q,x1[i]/v,t);Jy[i]=mix(Jy[i]/q,y1[i]/v,t);Jz[i]=mix(Jz[i]/q,z1[i]/v,t);}}
 const rest=/^(sowing|breaking|sit-offer|light-take|taken-hand)$/.test(g.img);   // the other arm lies across the body: there the brush follows that arm, as he drew it
 if(AR&&!g.piece)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(cloth[i]<=.3||A[i]<=.3)continue;const k=AR.id[i];let ux,uy,t;if(k){const q=AR.a[k-1];ux=q.ux;uy=q.uy;t=.9*(1-ss(.10,.26,Math.hypot(x-q.jx,y-q.jy)/h));}else{ux=(x-AR.nk[0])*.42;uy=h*.30;t=(rest?.10:.88)*ss(-.005,.035,(y-AR.nk[1])/h)*(1-ss(.20,.42,(y-AR.nk[1])/h));}const z=Math.hypot(ux,uy)||1;ux/=z;uy/=z;const q=Jx[i]+Jy[i]+1e-9;Jx[i]=mix(Jx[i]/q,uy*uy,t);Jy[i]=mix(Jy[i]/q,ux*ux,t);Jz[i]=mix(Jz[i]/q,-ux*uy,t);}
 const sdN=g.x*.013+g.y*.007,dir=i=>{const x=i%w,y=i/w|0,a=.5*Math.atan2(2*Jz[i],Jx[i]-Jy[i])+1.5708+cloth[i]*.85*(vn(x/(hU*.13)+sdN,y/(hU*.17))-.5);return[Math.cos(a),Math.sin(a)];};
 const TX=(x,y)=>{const a=(x-w/2)*fl,b=y-h/2;return[cx+a*ca-b*sa,cy+a*sa+b*ca];},deep=(X,Y)=>{const a=X|0,b=Y|0;return a<0||b<0||a>=w||b>=h?0:inn[b*w+a];},mn=2*k;let order=0;
 const nmG=a=>{const m=(a[0]+a[1]+a[2])/3||1;return T.lab(...a.map(v=>cl(v/m*.5,0,1)));},SK=nmG(T.sky),GN=nmG(T.gnd);
 // the colours that live next door: gold and sea-green where the light falls, violet and cobalt where it does not, and now and then the ground's own colour
 const near2=(c,i,s)=>{if(g.pale)s*=cloth[i]>.5?.62:.7;const[l,a,b]=T.lab(...c),q=lit[i],r=R(),o=N()*.028*s;let v;
  if(cloth[i]>.5){if(q>.60)v=r<.30?[l+.085,a*.80-.012,b*.72+.040]:r<.52?[l+.050,a-.040,b+.016]:r<.66?[l-.050,a*1.15+.012,b*1.15-.012]:[l+.015,a,b];else if(q>.30)v=r<.24?[l+.060,a-.034,b+.012]:r<.48?[l-.065,a+.038,b-.036]:r<.56?[l+.095,a*.8,b*.8+.02]:r<.63?[l+.01,mix(a,SK[1],.34),mix(b,SK[2],.34)]:[l,a*1.08,b*1.08];else v=r<.30?[l-.055,a+.050,b-.050]:r<.52?[l+.050,a-.020,b-.010]:r<.62?[l+.005,mix(a,GN[1],.34),mix(b,GN[2],.34)]:[l-.01,a+.012,b-.016];}
  else if(hair[i]>.5&&sat[i]>.16)v=r<.30?[l+.060,a*.94,b*.94+.016]:r<.56?[l-.070,a+.022,b-.006]:r<.64?[l-.05,a+.040,b-.040]:[l+.01,a*1.06,b*1.06];
  else if(hair[i]>.5)v=r<.26?[l+.085,a+.004,b-.055]:r<.42?[l+.060,a+.040,b-.030]:r<.52?[l+.055,a+.022,b+.026]:r<.70?[l-.04,a,b-.012]:[l,a,b];
  else v=q>.45?(r<.34?[l+.026,a+.008,b+.022]:r<.50?[l+.012,a+.026,b+.012]:r<.58?[l-.012,a-.008,b+.004]:[l,a,b]):(r<.34?[l-.022,a+.016,b-.028]:r<.50?[l+.018,a-.004,b-.018]:r<.62?[l+.008,a+.024,b+.006]:[l,a,b]);
  return T.rgb(cl(mix(l,v[0],s)+o,0,1),mix(a,v[1],s)+N()*.006*s,mix(b,v[2],s)+N()*.006*s);};
 const got=new Uint8Array(n);
 // one coat: a stroke starts somewhere, walks along the form both ways, and stops where the part it paints stops
 let kind=i=>cloth[i]>.5?(AR&&!g.piece?AR.id[i]*4:0):hair[i]>.5?1:2;
 const coat=({wd,ln,cov,only,Q,tol=.16,turn=.35,over=.30,s=1,op=1,imp=1.1,pr=null,fr=.34,dk=null,stay=null})=>{let ar=0;for(let i=0;i<n;i+=7)if(A[i]>.5&&only(i))ar+=7;const cnt=ar/(wd*wd*ln)*cov*1.35;const pts=[];for(let i=0;i<n;i++)if(A[i]>.6&&only(i)&&R()<cnt/Math.max(1,ar))pts.push(i);for(let i=pts.length-1;i>0;i--){const j=R()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]];}
  for(const i of pts){if(pr&&R()>pr(i))continue;const px=i%w+R(),py=(i/w|0)+R(),kd=kind(i),weave=AR&&cloth[i]>.5&&R()<.42;let ww=Math.max(mn,wd*cl(Math.exp(N()*fr),.5,1.9));const c0=[Q[0][i],Q[1][i],Q[2][i]],keep=ww*over;if(inn[i]<Math.min(keep,hU*.012))continue;ww=Math.min(ww,Math.max(mn,inn[i]*1.9+1));
   const f0=dir(i),half=ww*ln*(.65+.7*R())/2,m=9,ds=half/m,go=sg=>{const o=[];let X=px,Y=py,vx=f0[0]*sg,vy=f0[1]*sg;for(let e=0;e<m;e++){X+=vx*ds;Y+=vy*ds;const xi=X|0,yi=Y|0;if(xi<0||yi<0||xi>=w||yi>=h)break;const j=yi*w+xi;if(inn[j]<ww*over||(weave?cloth[j]<=.5:kind(j)!==kd)||stay&&!stay(j)||Math.hypot(Q[0][j]-c0[0],Q[1][j]-c0[1],Q[2][j]-c0[2])>tol)break;let[nx,ny]=dir(j);if(nx*vx+ny*vy<0){nx=-nx;ny=-ny;}if(nx*vx+ny*vy<turn)break;vx=mix(vx,nx,.6);vy=mix(vy,ny,.6);const z=Math.hypot(vx,vy);vx/=z;vy/=z;o.push([X,Y]);}return o;};
   let P=[...go(-1).reverse(),[px,py],...go(1)],len=(P.length-1)*ds;if(len<ww*2.2){ww=Math.max(mn,len/2.2);if(len<mn*1.4){const e=mn*.8;P=[[px-f0[0]*e,py-f0[1]*e],[px,py],[px+f0[0]*e,py+f0[1]*e]];len=2*e;if(Math.min(deep(...P[0]),deep(...P[2]))<1)continue;}}
   ww=Math.min(ww,Math.max(mn,2.5*Math.min(...P.map(q=>deep(q[0],q[1])))+1));if(R()<.5)P.reverse();const z=P.length-1,at=u=>{const e=u*z,b=Math.min(z-1,Math.floor(e));return[mix(P[b][0],P[b+1][0],e-b),mix(P[b][1],P[b+1][1],e-b)];};
   const M=[0,0,0];for(const u of[.1,.37,.63,.9]){const[x,y]=at(u),j=cl(y|0,0,h-1)*w+cl(x|0,0,w-1);for(let e=0;e<3;e++)M[e]+=Q[e][j]/4;}const base1=M.map((v,e)=>mix(v,c0[e],.35)),c1=dk?dk(base1,i):near2(base1,i,s),c2=dk?dk(base1,i):T.rgb(...(()=>{const[l,a,b]=T.lab(...c1);return[cl(l+N()*.035*s,0,1),a+N()*.014*s,b+N()*.014*s];})()),q=[at(0),at(1/3),at(2/3),at(1)].map(p=>TX(...p));
   push(base+order,...TX(px,py),1,0,len,ww*1.12,0,c1,c2,g.z,6,op,imp);T.S[T.S.length-1].path=q.flat();order+=.002;
   const rr=ww*.40,sN=Math.max(1,Math.ceil(len/(rr*.9)));for(let e=0;e<=sN;e++){const[X,Y]=at(Math.min(.999,e/sN));for(let yy=Math.max(0,Math.ceil(Y-rr));yy<=Math.min(h-1,Y+rr);yy++)for(let xx=Math.max(0,Math.ceil(X-rr));xx<=Math.min(w-1,X+rr);xx++)if((xx-X)**2+(yy-Y)**2<=rr*rr)got[yy*w+xx]=1;}}};
 const fill=(only,wd,o)=>{for(let q=0;q<3;q++)coat({wd:wd*(1-.25*q),ln:3.4,cov:3,only:i=>only(i)&&!got[i],tol:.5,turn:0,over:.18,imp:.9,fr:.2,s:.7,...o});};
 const isC=i=>cloth[i]>.5,isH=i=>hair[i]>.5&&cloth[i]<=.5,isS=i=>cloth[i]<=.5&&hair[i]<=.5,Qa=CB.map(c=>blur(c,hU*.010)),Qh=C.map(c=>blur(c,hU*.005)),ew=(()=>{if(g.img!=='sowing')return null;const ir=blur(skin.map((v,i)=>{const r=D[i*4],q=D[i*4+1],e=D[i*4+2];return A[i]>.9&&r>150&&q<r*.62&&r>e*1.5?1:0;}),hU*.014);return blur(skin.map((v,i)=>ir[i]>.03&&Math.min(D[i*4],D[i*4+1],D[i*4+2])>120?1:0),hU*.002);})(),
  // the white of a half-turned eye: only the smallest brush may touch it, or the big one drags it over the hair
  Qs=C.map((c,q)=>{if(!ew)return blur(c,hU*.0035);const W=skin.map((v,i)=>A[i]>.5?cl(1-3*ew[i],0,1):0),a=blur(c.map((v,i)=>v*W[i]),hU*.012),b=blur(W,hU*.012),p=blur(c,hU*.0035);return p.map((v,i)=>b[i]>.02?mix(v,a[i]/b[i],cl(6*ew[i],0,1)):v);}),skB=blur(skin,hU*.007);
 // where his face speaks: eyes, brows, mouth. The big brush stays off it
 const ft=(()=>{const ed=new Float32Array(n);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(A[i]>.9&&inn[i]>3)ed[i]=Math.min(.5,Math.abs(lum0[i+1]-lum0[i-1])+Math.abs(lum0[i+w]-lum0[i-w])+.5*(Math.abs(C[0][i+1]-C[0][i-1])+Math.abs(C[0][i+w]-C[0][i-w])));}const lm=blur(lum0,hU*.012);for(let i=0;i<n;i++)ed[i]/=lm[i]+.12;return[blur(ed,hU*.0055),blur(ed,hU*.014)];})();
 // cloth: a full coat, then broad strokes, then thinner ones laid between them
 coat({wd:hU*.036,ln:5,cov:3.2,only:isC,Q:Qa,s:.55,tol:.24,over:.36,imp:1.0,fr:.2});
 coat({wd:hU*.030,ln:8,cov:1.7,only:isC,Q:Qa,s:1,tol:.22,imp:1.25});
 coat({wd:hU*.017,ln:12,cov:1.05,only:isC,Q:Qa,s:1.15,tol:.20,imp:1.25});
 fill(isC,hU*.016,{Q:Qa});
 // the folds: a deep stroke of his own colour, never black
 const deepC=(c,i)=>{const[l,a,b]=T.lab(...c);return T.rgb(cl(l*.70+N()*.02,.14,.60),a*1.15+.030+N()*.008,b*1.2-.034+N()*.008);};
 coat({wd:hU*.0125,ln:11,cov:1.5,only:i=>cloth[i]>.4&&line[i]>.55&&inn[i]>hU*.014,Q:Qa,tol:.5,turn:.2,imp:1.0,fr:.25,dk:deepC});
 // hair: along the locks
 coat({wd:hU*.018,ln:5,cov:3,only:isH,Q:Qh,s:.35,tol:.2,imp:.9,fr:.2});coat({wd:hU*.0110,ln:9,cov:1.7,only:isH,Q:Qh,s:1,tol:.15,imp:1.2});fill(isH,hU*.010,{Q:Qh});
 coat({wd:hU*.0075,ln:11,cov:1.2,only:i=>hair[i]>.4&&line[i]>.5,Q:C,tol:.3,turn:.2,s:.3,imp:.9,fr:.25});
 // skin: round the cheek and along the finger, laid close and calm
 coat({wd:hU*.019,ln:4,cov:3.6,only:isS,Q:Qs,s:.25,tol:.11,imp:.5,fr:.2,turn:.6});coat({wd:hU*.0125,ln:6.5,cov:1.5,only:isS,Q:Qs,s:.72,tol:.075,imp:.62,fr:.25,turn:.6,pr:i=>1-.8*ss(.06,.16,ft[0][i])});fill(isS,hU*.008,{Q:Qs,s:.3});
 coat({wd:hU*.0085,ln:7,cov:2.2,only:i=>isS(i)&&skB[i]<.88,Q:Qs,s:.35,tol:.12,turn:.4,over:.15,imp:.6,fr:.2});
 coat({wd:hU*.0085,ln:6,cov:1.6,only:i=>isS(i)&&line[i]>.45&&inn[i]>hU*.004,Q:C,tol:.35,turn:.2,s:.2,over:.1,imp:.8,fr:.2});
 // where he ends, paint simply ends: a few strokes run along the rim, some a little over it
 coat({wd:hU*.019,ln:9,cov:1.5,only:i=>cloth[i]>.5&&inn[i]<hU*.016&&(!rimAt||rimAt[i]<.985),Q:Qa,s:1.1,tol:.3,over:.12,imp:1.2,fr:.3});
 // under it all, a thin wash of his own colours, a hair smaller than he is, so that no gap shows what stands behind him and no clean edge shows either
 {const u=x2.createImageData(w,h),q=CB.map(c=>blur(c,hU*.012)),e0=hU*.0065;for(let i=0;i<n;i++){for(let e=0;e<3;e++)u.data[i*4+e]=q[e][i]*235;u.data[i*4+3]=255*ss(.72,.95,A[i])*mix(1,ss(0,e0,inn[i]-1),cloth[i]);}x2.putImageData(u,0,0);}
 // last, the smallest brush: his eyes, brows and mouth are put down the way he drew them, and nothing else is
 {const cx2=document.createElement('canvas');cx2.width=w;cx2.height=h;const x3=cx2.getContext('2d'),u=x3.createImageData(w,h),fm=new Float32Array(n),J=[0,1,2].map(q=>blur(C[q],.5*k)),near=blur(skin.map((v,i)=>{const r=D[i*4],q=D[i*4+1],e=D[i*4+2];return Math.max(v,A[i]>.9&&(r>150&&q<r*.62&&r>e*1.5||!g.pale&&Math.min(r,q,e)>190)?1:0);}),hU*.034);
  for(let i=0;i<n;i++){if(g.bd)near[i]*=1-ss(.3,.7,g.bd[i]);const fe=Math.max(ss(.055,.13,ft[0][i]),ss(.12,.22,ft[1][i])),hr=ss(.3,.6,hair[i]),a=ss(.36,.56,near[i])*(1-ss(.35,.7,cloth[i])*(D[i*4+2]>D[i*4]*1.22?1:0))*(1-hr*(1-ss(.46,.66,near[i])))*ss(hU*.003,hU*.009,inn[i])*Math.max(.92*fe,.38*(1-hr)*ss(.4,.8,skin[i]));fm[i]=ew?Math.max(a,.96*ss(.25,.7,ew[i])):a;for(let q=0;q<3;q++)u.data[i*4+q]=J[q][i]*255;u.data[i*4+3]=255*fm[i];}x3.putImageData(u,0,0);cv.face=cx2;cv.end=base+order+.5;order+=1;
  // and over that a few strokes again, so that even his eyes are paint: the lid, the lip, the round of the iris
  const lb=blur(lum0,hU*.010);coat({stay:j=>fm[j]>.5,wd:hU*.0058,ln:4.5,cov:.6,only:i=>fm[i]>.55&&lum0[i]<lb[i]+.10,Q:J,tol:.07,turn:.55,over:.1,s:.22,imp:.8,fr:.2,op:.85});}
 return cv;};
