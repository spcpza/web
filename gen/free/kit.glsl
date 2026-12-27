// gen/free/kit.glsl — one world for the whole book (Dec 26). A page (book.mjs) gives: ground(p), road(p), water(p), objs(p), and the constants.
//#page
float SHN=0.; vec4 HQ=vec4(0,0,0,1.); // where on the house a point is (local xyz, its scale)
// ── the Father's house: the same house on every page it stands on ──
vec2 house(vec3 p,vec3 at,float S){
 p=(p-at)/S; float bd=length(p-vec3(0,5,0)); if(bd>16.) return vec2((bd-14.)*S,30.);
 float w=box(p-vec3(0,4.6,0),vec3(1.55,4.6,1.5)); w=min(w,box(p-vec3(0,1.9,.3),vec3(5.4,1.9,1.5)));
 vec3 m=vec3(abs(p.x),p.yz); w=min(w,box(m-vec3(4.7,2.9,0),vec3(1.05,2.9,1.2))); w=min(w,box(m-vec3(7.3,1.5,.8),vec3(.7,1.5,.9))); w=min(w,box(m-vec3(1.62,9.3,1.),vec3(.16,.35,.16)));
 for(int i=0;i<3;i++) w=min(w,box(m-vec3(2.0+float(i)*.75,3.95,-1.1),vec3(.2,.2,.12)));
 vec3 g=p-vec3(0,1.15,-1.6); float door=max(min(box(g,vec3(.85,1.15,.6)),length(vec2(g.x,(g.y-1.15)*.9))-.85),abs(g.z)-.6); w=max(w,-door);
 vec2 r=vec2(w,30.); float f=pyr(p-vec3(0,9.2,0),4.6,1.95); f=min(f,cone(m-vec3(4.7,5.8,0),2.9,1.55)); f=min(f,cone(m-vec3(7.3,3.,.8),1.9,1.05)); if(f<r.x) r=vec2(f,31.);
 float gl=box(p-vec3(0,1.3,-.95),vec3(.9,1.5,.08)); if(gl<r.x) r=vec2(gl,32.); HQ=vec4(p,S); r.x*=S; return r;}
vec2 cottage(vec3 p,vec3 at,float S){ p=(p-at)/S; float bd=length(p-vec3(0,1.6,0)); if(bd>5.) return vec2((bd-3.6)*S,30.); float w=box(p-vec3(0,1.2,0),vec3(1.5,1.2,1.2)); vec2 r=vec2(w,30.); vec3 q=p-vec3(0,2.35,0); float f=max(max(abs(q.z)*.72+q.y*.70-.98,abs(q.x)-1.75),-q.y); f=min(f,box(p-vec3(.9,3.3,.3),vec3(.2,.7,.2))); if(f<r.x) r=vec2(f,31.); HQ=vec4(p,-S); r.x*=S*.9; return r;}
// ── trees: 1 cypress 2 round 3 blossom 4 apple 5 bare 6 olive ──
vec2 tree(vec3 p,vec4 t,float id){ vec2 r=vec2(1e3,40.); float bd=length(p.xz-t.xy)-t.z*.60; if(bd>2.) return vec2(max(bd,.6),40.); vec3 q=p-vec3(t.x,ground(t.xy),t.y); q.x-=BEND*q.y*q.y*.10; float d;
 if(t.w<1.5){ float y=q.y/t.z; float rad=t.z*.125*pow(max(1.-y,0.),.62)*smoothstep(-.02,.16,y)*1.25; float a=atan(q.x,q.z); q.x+=.10*sin(q.y*1.3+id); d=length(q.xz)-rad-.10*n3(q*vec3(3.2,1.5,3.2)+id)+.05*sin(a*5.+q.y*3.5); d=max(max(d,q.y-t.z),-q.y+.15)*.6; r=vec2(d,40.); float k=cap(q,vec3(0),vec3(0,.6,0),.09); if(k<r.x) r=vec2(k,42.); return r; }
 float s=t.z; bool bare=t.w>4.5&&t.w<5.5; if(!bare){ d=1e3; for(int k=0;k<7;k++){float f=float(k)+id*7.; vec3 o=vec3((h11(f+.3)-.5)*.66,.64+(h11(f+1.7)-.5)*.34,(h11(f+3.1)-.5)*.6)*s; d=smin(d,length((q-o)*vec3(1,1.12,1))-s*(.15+.09*h11(f+5.)),.22);} d-=.16*(n3(q*3.4+id)-.4)+.06*(n3(q*9.)-.5); d*=.65; r=vec2(d,t.w<2.5?41.:t.w<3.5?43.:t.w<4.5?41.:44.); }
 float b=(h11(id)-.5)*.5; float k=rc(q,vec3(0,-.1,0),vec3(b*.16*s,s*.30,0),.05*s,.036*s); k=smin(k,rc(q,vec3(b*.16*s,s*.28,0),vec3(-.16*s,s*.56,.02*s),.034*s,.014*s),.08); k=smin(k,rc(q,vec3(b*.16*s,s*.28,0),vec3(.18*s,s*.54,-.03*s),.034*s,.014*s),.08);
 if(bare){ k=smin(k,rc(q,vec3(-.16*s,s*.56,.02*s),vec3(-.32*s,s*.74,0),.015*s,.006*s),.04); k=smin(k,rc(q,vec3(-.10*s,s*.46,.02*s),vec3(-.02*s,s*.84,0),.015*s,.006*s),.04); k=smin(k,rc(q,vec3(.18*s,s*.54,0),vec3(.36*s,s*.66,0),.014*s,.006*s),.04); k=smin(k,rc(q,vec3(.12*s,s*.46,0),vec3(.20*s,s*.84,0),.014*s,.005*s),.04); }
 k+=.012*sin(atan(q.x,q.z)*9.+q.y*5.); if(k<r.x) r=vec2(k,42.); return r;}
// which way the wood runs: along the nearest limb, so a branch is painted down its length and never across it
void wx(vec3 q,vec3 a,vec3 b,float ra,float rb,inout float m,inout vec3 o){ vec3 e=b-a; float h=clamp(dot(q-a,e)/dot(e,e),0.,1.),d=length(q-a-e*h)-mix(ra,rb,h); if(d<m){ m=d; o=normalize(e); } }
vec3 wood(vec3 p){ float m=.35; vec3 o=vec3(0); for(int i=0;i<NT;i++){ vec4 t=TR[i]; if(t.w<1.5||length(p.xz-t.xy)>t.z*1.2+BEND*t.z*t.z*.10) continue; float id=float(i),s=t.z; vec3 q=p-vec3(t.x,ground(t.xy),t.y); float lean=BEND*q.y*.20,m0=m; q.x-=BEND*q.y*q.y*.10; float b=(h11(id)-.5)*.5; vec3 f=vec3(b*.16*s,s*.28,0);
  wx(q,vec3(0,-.1,0),vec3(b*.16*s,s*.30,0),.05*s,.036*s,m,o); wx(q,f,vec3(-.16*s,s*.56,.02*s),.034*s,.014*s,m,o); wx(q,f,vec3(.18*s,s*.54,-.03*s),.034*s,.014*s,m,o);
  if(t.w>4.5&&t.w<5.5){ wx(q,vec3(-.16*s,s*.56,.02*s),vec3(-.32*s,s*.74,0),.015*s,.006*s,m,o); wx(q,vec3(-.10*s,s*.46,.02*s),vec3(-.02*s,s*.84,0),.015*s,.006*s,m,o); wx(q,vec3(.18*s,s*.54,0),vec3(.36*s,s*.66,0),.014*s,.006*s,m,o); wx(q,vec3(.12*s,s*.46,0),vec3(.20*s,s*.84,0),.014*s,.005*s,m,o); }
  if(m<m0) o.x+=lean*o.y; } return o; }
vec2 mapT(vec3 p){ vec2 r=vec2(1e3,0.); for(int i=0;i<NT;i++){ vec2 q=tree(p,TR[i],float(i)); if(q.x<r.x) r=q; } return r; }
float rock(vec3 p,vec3 at,vec3 s){ p-=at; return (ell(p,s)-.16*s.y*(n3(p*2.6/s.y+at.x)-.5)-.05*s.y*(n3(p*7./s.y)-.5))*.7; }
vec2 mapO(vec3 p){ vec2 r=vec2((p.y-ground(p.xz))*GK,1.); if(NTREE>0){vec2 t=mapT(p); if(t.x<r.x) r=t;} vec2 q=objs(p); if(q.x<r.x) r=q; return r; }
vec2 map(vec3 p){ return mapO(p); }
// one piece of the scene by itself; OGB: what is built nearer than this belongs to the ground (a bridge, a rock, a room)
vec2 mapS(vec3 p){ if(SEL.x==0) return mapO(p); if(SEL.x==3) return tree(p,TR[SEL.y],float(SEL.y)); vec2 q=objs(p); if(SEL.x==4) return vec2(max(max(q.x,OGB-p.z),(ground(p.xz)-.30-p.y)*.7),q.y); vec2 r=vec2((p.y-ground(p.xz))*GK,1.); q.x=max(q.x,p.z-OGB); return q.x<r.x?q:r; }
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*mapS(p+k.xyy*e).x+k.yyx*mapS(p+k.yyx*e).x+k.yxy*mapS(p+k.yxy*e).x+k.xxx*mapS(p+k.xxx*e).x);}
float shadow(vec3 o,vec3 d,float mx,float k){float t=.06,s=1.;for(int i=0;i<60;i++){float h=mapO(o+d*t).x;s=min(s,k*h/t);if(s<.01||t>mx)break;t+=clamp(h,.04,1.6);}return clamp(s,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<5;i++){float h=.07*float(i*i);s+=w*max(0.,h-map(p+n*h).x);w*=.55;}return clamp(1.-1.5*s,0.,1.);}
vec2 proj(vec3 p){vec3 q=p-CAM.xyz;return vec2(q.x/q.z*CAM.w*(1./ASP)+.5-LENS.y,LENS.x-q.y/q.z*CAM.w);}
vec3 pal(float v){v=clamp(v,0.,1.)*5.;vec3 c=mix(SP[0],SP[1],smoothstep(0.,1.,v));c=mix(c,SP[2],smoothstep(1.,2.,v));c=mix(c,SP[3],smoothstep(2.,3.,v));c=mix(c,SP[4],smoothstep(3.,4.,v));return mix(c,SP[5],smoothstep(4.,5.,v));}
vec3 ram(float v,vec3 r[5]){v=clamp(v,0.,1.)*4.;vec3 c=mix(r[0],r[1],smoothstep(0.,1.,v));c=mix(c,r[2],smoothstep(1.,2.,v));c=mix(c,r[3],smoothstep(2.,3.,v));return mix(c,r[4],smoothstep(3.,4.,v));}
float vort(vec2 p,vec2 c,float r,float s){vec2 d=p-c;return s*exp(-dot(d,d)/(r*r));}
float psi(vec2 p,vec2 g){ float MIR=sin(SEED*12.9)<0.?-1.:1.; p.x=g.x+(p.x-g.x)*MIR; float s=p.y+.10*sin(p.x*3.1+p.y*2.+SEED)+.05*sin(p.x*6.7-1.+SEED);
 if(PORT>.5) s+=VS*(vort(p,g+vec2(-.20,-.20),.115,.26)+vort(p,g+vec2(.17,-.235),.105,-.25)+vort(p,g+vec2(.18,.12),.09,.2)+vort(p,g+vec2(-.19,.10),.075,-.17)+vort(p,g+vec2(.02,-.33),.08,.18))*1.25; else s+=VS*(vort(p,g+vec2(-.40,-.30),.20,.42)+vort(p,g+vec2(.36,-.40),.22,-.46)+vort(p,g+vec2(-.98,-.16),.24,-.42)+vort(p,g+vec2(1.0,-.2),.22,.42)+vort(p,g+vec2(.62,.10),.14,.26)+vort(p,g+vec2(-.68,.06),.15,-.27)+vort(p,g+vec2(-.05,-.40),.12,.24))*1.25;
 float r=length((p-g)*vec2(1.,1.1)),i=PORT>.5?.09:.15; return mix(r*1.3,s,smoothstep(i,i*2.7,r));}
void sky(vec2 uv,out vec3 col,out vec2 fl){ float A=ASP; vec2 p=vec2(uv.x*A,uv.y),g=GP*vec2(A,1.),d=(p-g)*vec2(.95,1.05); float r=length(d),a=atan(d.y,d.x),v,band,n; vec2 in_=-d/max(r,1e-4),tn=vec2(-d.y,d.x)/max(r,1e-4);
#if SKY==0
 vec2 e=vec2(.002,0); float s0=psi(p,g); vec2 gr=vec2(psi(p+e,g)-psi(p-e,g),psi(p+e.yx,g)-psi(p-e.yx,g)); fl=normalize(vec2(-gr.y,gr.x)+1e-6); n=fbm(vec2(s0*13.,dot(p,vec2(.8,.3))*1.6)); band=.5+.5*sin(s0*(PORT>.5?40.:17.)+n*8.+2.*fbm(p*3.)); v=1.-smoothstep(.01,GR,r+.10*(n-.5)+.05*(band-.5));
#elif SKY==1
 n=fbm(p*5.+3.+SEED); float ph=a*3.+log(r+.03)*5.4*SPIN+n*2.6; band=.5+.5*sin(ph); fl=normalize(in_*.46*SPIN+tn*.88); v=1.-smoothstep(.01,GR,r*(1.-.30*(band-.5))+.05*(n-.5));
#else
 n=fbm(vec2(a*4.+SEED,r*1.2)); band=smoothstep(.25,.75,n2(vec2(a*9.,r*1.1+SEED))*.6+n2(vec2(a*23.,r*2.))*.4); fl=normalize(-in_+tn*.10*(n-.5)); v=1.-smoothstep(.01,GR,r*(1.-.42*(band-.5)));
#endif
 col=pal(v); float ou=smoothstep(.80,.35,v); col=mix(col,AC[0],.62*smoothstep(.62,.95,band)*ou); col=mix(col,AC[1],.55*smoothstep(.38,.04,band)*smoothstep(.25,.6,n)*ou); col=mix(col,AC[2],.6*smoothstep(.55,.95,band)*smoothstep(.36,.5,v)*smoothstep(.76,.60,v));
 if(CLOUD>0.){ vec2 q=vec2(p.x*(PORT>.5?5.:2.6)+SEED,p.y*(PORT>.5?13.:8.)); q.y+=.5*sin(p.x*5.); float cn=fbm(q),cu=fbm(q-normalize(d+vec2(0,.02))*vec2(.3,.55)); float up=smoothstep(LENS.x-.02,LENS.x-.12,uv.y); float k=smoothstep(.53,.60,cn+.06*CLOUD)*up*min(CLOUD,1.); float lit=clamp(.45+(cn-cu)*4.,0.,1.); vec3 cc=mix(CL[0],CL[1],smoothstep(.1,.5,lit)); cc=mix(cc,CL[2],smoothstep(.45,.9,lit)); col=mix(col,cc,k*.94); vec2 w=normalize(vec2(1.,.55*sin(q.x*2.2+q.y))); fl=normalize(mix(fl,w,k)); }
 if(SUN>0.){ float k=smoothstep(SUN*1.15,SUN*.8,r); col=mix(col,mix(SP[5],vec3(1.,.998,.95),SUNW*smoothstep(SUN,SUN*.3,r)),k); fl=normalize(mix(fl,tn+in_*.2,k)); }
 for(int i=0;i<STARS;i++){ float f=float(i)+SEED; vec2 c=vec2(h11(f*3.1+.7)*A,.03+(LENS.x-.10)*h11(f*5.3+2.)); if(LENS.x>.9)c.y=h11(f*5.3+2.); float R=(.010+.020*h11(f+9.))*(PORT>.5?.75:1.); vec2 q=p-c; float dd=length(q),far=smoothstep(GR*.35,GR*.65,length(c-g)),k=smoothstep(R*2.6,R*.4,dd)*far; if(k>0.){ float ring=.5+.5*cos(dd/R*5.5); col=mix(col,mix(hx(0x8fd0e8),hx(0xffe680),smoothstep(R*1.6,R*.5,dd)),k*(.45+.55*ring)); col=mix(col,hx(0xfffbe0),smoothstep(R*.55,R*.3,dd)*far); fl=normalize(mix(fl,vec2(-q.y,q.x)/max(dd,1e-4)*sign(dot(fl,vec2(-q.y,q.x))+1e-4),k)); } }
 if(MOON.z>0.){ vec2 q=p-MOON.xy*vec2(A,1.); float dd=length(q),k=smoothstep(MOON.z*3.4,MOON.z,dd); col=mix(col,mix(hx(0x5f86d8),hx(0xcfe0ff),smoothstep(MOON.z*1.9,MOON.z,dd)),k*.8*(.6+.4*cos(dd/MOON.z*6.))); col=mix(col,mix(hx(0xb8c8ee),hx(0xfffdf0),smoothstep(.35,.65,n2(q/MOON.z*2.3+3.))),smoothstep(MOON.z*1.05,MOON.z*.92,dd)); fl=normalize(mix(fl,vec2(-q.y,q.x)/max(dd,1e-4),k)); }
 if(BOW>0.){ vec2 q=p-vec2(.5*A,LENS.x+.06); float dd=(length(q*vec2(PORT>.5?1.:.62,1.))-BOW)/.030; if(abs(dd)<1.){ float u=dd*.5+.5; vec3 b=BOWG>.5?mix(hx(0x0fa968),hx(0xa8ffd0),smoothstep(.1,.9,u)):ram(u,vec3[5](hx(0x8a5ae0),hx(0x3f9cf0),hx(0x58d070),hx(0xffd84a),hx(0xff6a5a))); col=mix(col,b,.85*smoothstep(1.,.7,abs(dd))); fl=normalize(vec2(-q.y,q.x)); } }
}
float ridge(float x,float k){ x*=PORT>.5?2.7:1.25; return .052+.050*sin(x*2.3+k*2.+SEED)+.024*sin(x*5.3+k+SEED)+.010*n2(vec2(x*14.,k));}
void main(){
 vec2 px=gl_FragCoord.xy+OFF,uv=vec2((px.x/RES.x-.5)*OV+.5,1.-px.y/RES.y); vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*ASP/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 float t=.5;vec2 h=vec2(0);bool hit=false; if(LAND&&SEL.x!=1) for(int i=0;i<280;i++){h=mapS(ro+rd*t);if(h.x<.0006*t){hit=true;break;}t+=h.x;if(t>95.)break;}
 if(!hit){ vec3 c;vec2 f;sky(uv,c,f); float A=ASP,y=LENS.x-uv.y,x=uv.x*A,m=0.,r2=ridge(x+.4,3.)+.035,r1=ridge(x,1.)+.008; if(RIDGE){ if(y<r2){c=mix(RC[0],RC[1],smoothstep(r2-.05,r2,y));f=normalize(vec2(1.,-(ridge(x+.41,3.)-ridge(x+.39,3.))*50.));c*=.90+.22*sin((y-r2)*210.+3.*fbm(vec2(x*9.,y*30.)));m=2.;} if(y<r1){c=mix(RC[2],RC[3],smoothstep(r1-.04,r1,y));f=normalize(vec2(1.,-(ridge(x+.01,1.)-ridge(x-.01,1.))*50.));c*=.90+.22*sin((y-r1)*230.+3.*fbm(vec2(x*9.,y*30.)+5.));m=2.;} } o0=vec4(c,m);o1=vec4(f,1000.,.5);if(SEL.x>1)o0.a=-1.;return; }
 vec3 p=ro+rd*t; h=mapS(p); vec4 hq=HQ; float mt=h.y; vec3 n=nrm(p,.0012*t+.0004);
 vec3 L=LP-p; float dl=length(L); L/=dl; vec3 S=normalize(SD); float sh=LK>0.?shadow(p+n*.02,L,dl-LCLR,9.):0.,at=1./(1.+LF*dl*dl),sd=SK>0.?shadow(p+n*.03,S,40.,10.):0.,A0=ao(p,n),wrap=mt>=40.&&mt<45.&&mt!=42.?.35:.12;
 float key=LK*max((dot(n,L)+wrap)/(1.+wrap),0.)*sh*at,back=SK*max((dot(n,S)+wrap)/(1.+wrap),0.)*sd,rim=pow(1.-max(dot(n,-rd),0.),2.5)*max(dot(n,S)+.5,0.)*SK;
 float v=AMB*A0+AMB*.8*max(n.y,0.)*A0+key+back+.30*rim*(.3+sd); v=.86*(1.-exp(-1.22*v)); key*=.6; vec3 c,tg=vec3(0,1,0),dn=normalize(vec3(0,-1,0)+n*n.y); float nn=n3(p*2.3);
 float hz=smoothstep(12.,55.,t);
 if(mt==1.){ float w=water(p.xz),r=road(p.xz); r=smoothstep(.35,.65,r+.30*(n2(p.xz*5.)-.5)); vec3 gr=ram(v*1.02+.08*(nn-.5),GRS); float field=n2(p.xz*vec2(.16,.10)+3.+SEED); gr=mix(gr,ram(v*1.02+.05,GR2),smoothstep(.52,.66,field)*FIELD); 
   vec3 e=ram(v*1.08+.08+.10*(nn-.5),ERT); c=mix(gr,e,r); mt=r>.5?3.:1.; float zz=.4; vec2 cu=vec2(0.); float pt=0.; { vec2 q=p.xz*vec2(.17,.13)+SEED,e=vec2(.05,0.); pt=n2(q)+.45*n2(q*2.3+4.); cu=vec2(n2(q+e.yx)+.45*n2((q+e.yx)*2.3+4.)-pt,-(n2(q+e)+.45*n2((q+e)*2.3+4.)-pt)); cu=normalize(cu+vec2(.012,0.)); if(LK>0.){ vec2 o=p.xz-LP.xz; float d=length(o); cu=normalize(mix(cu,o/max(d,.01)*(dot(o,cu)<0.?-1.:1.),.85*exp(-d*d/30.))); } float bn=.5+.5*sin(pt*23.+2.*nn); if(r>.5)c*=mix(vec3(.80,.76,.90),vec3(1.09,1.06,1.),bn); if(r<=.5){ c*=mix(vec3(.74,.80,.98),vec3(1.10,1.09,.98),bn); c=mix(c,ram(v*.95+.06,GR2),.42*smoothstep(.70,.95,bn)*(BARE?.4:1.)); c=mix(c,vec3(.30,.26,.62)*(.35+v),.30*smoothstep(.22,.02,bn)); } }
   tg=r>.5&&!BARE?normalize(vec3(.35*(nn-.5)+.75*sin(p.z*1.1+pt*9.),ground(p.xz+vec2(0,zz))-ground(p.xz),zz)):normalize(vec3(cu.x,(ground(p.xz+cu*zz)-ground(p.xz))/zz,cu.y));
   if(w>.5){ mt=4.; vec3 rf=reflect(rd,normalize(vec3(.10*(n2(p.xz*vec2(3.,9.))-.5),1.,.10*(n2(p.xz*vec2(2.,7.)+4.)-.5)))); vec2 ru=vec2((rf.x/max(rf.z,.05)*CAM.w*(1./ASP)+.5-LENS.y),LENS.x-abs(rf.y)/max(rf.z,.05)*CAM.w); vec3 sc;vec2 sf; sky(clamp(ru,vec2(-.5,0.),vec2(1.5,1.)),sc,sf); float rp=n2(p.xz*vec2(1.6,7.)+SEED); c=mix(ram(.12+v*.72+.30*(rp-.5),WTR),sc,.26+.22*rp); c=mix(c,vec3(1.,.97,.86),.7*smoothstep(.80,.92,rp)*clamp(v*1.4,0.,1.)); tg=vec3(1.,0.,.12*(rp-.5)); }
   c=mix(c,HZC,hz*HZ); }
 else if(mt==30.){ float w=HB+.34*max(-n.z,0.)+.25*max(n.y,0.)+.26*A0-.20-.30*max(n.x,0.)+.5*key; vec3 q=hq.xyz; w+=.16*smoothstep(7.,0.,length(q-vec3(0,1.,-3.))); float win=0.; vec2 k=vec2(abs(q.x),q.y);
   if(hq.w>0.){ win=max(win,step(length(vec2(k.x,(k.y-6.4)*.8)),.52)); win=max(win,step(abs(k.x-4.7),.26)*step(abs(k.y-3.6),.55)); win=max(win,step(abs(k.x-2.75),.24)*step(abs(k.y-2.2),.5)); win=max(win,step(abs(k.x-7.3),.2)*step(abs(k.y-1.6),.4)); } else { win=max(win,step(abs(k.x-.8),.26)*step(abs(k.y-1.35),.34)); win=max(win,step(k.x,.32)*step(k.y,1.3)); }
   c=ramp(w+.12*(nn-.5),0x7a2f5e,0xc85a34,0xf2a83a,0xffe286,0xfffce6); if(win>0.&&n.z<-.5){c=hx(0xfffef0);mt=32.;} tg=abs(n.y)>.6?vec3(1,0,0):vec3(0,1,0); }
 else if(mt==31.){ c=ramp(HB-.10+.26*max(-n.z,0.)+.2*max(n.y,0.)+.16*(nn-.5)+.15*rim-.35*n.x+.4*key,0x4a1648,0x9c2c34,0xd8502c,0xff9a48,0xffe090); tg=dn; }
 else if(mt==32.){ c=GLOWC;
#ifdef GLOWF
 GLOWF
#endif
 }
 else if(mt==40.){ c=ram(v*1.02+.10*(nn-.5),CYP); tg=normalize(vec3(.35*sin(p.y*2.+p.x*3.),1,0)); }
 else if(mt==41.||mt==44.){ c=mt==44.?ram(v*1.08+.14*(nn-.5),OLV):ram(v*1.08+.14*(nn-.5),FOL); tg=normalize(cross(n,vec3(.3,.5,1.))+.4*vec3(nn-.5,0,0)); }
 else if(mt==43.){ c=ram(v*1.10+.06+.16*(nn-.5),BLO); tg=normalize(cross(n,vec3(.3,.5,1.))+.4*vec3(nn-.5,0,0)); }
 else if(mt==42.){ c=ram(v+.10*(nn-.5),WOD); tg=WT(p); vec3 wd=wood(p); if(dot(wd,wd)>.1) tg=normalize(wd); }
 else if(mt==50.||mt==51.){ float st=n3(p*vec3(1.,2.4,1.)*1.6); c=ram(v*1.02+.20*(st-.5)+(mt==51.?.24:0.),RCK); if(mt==51.) c=mix(c,RCK[0],.6*smoothstep(1.26,1.44,length(p.xy-STO.xy))); tg=normalize(cross(n,vec3(.4*sin(p.y*3.),.25,1.))); if(mt==51.) tg=normalize(vec3(-(p.y-STO.y),p.x-STO.x,0.)); }
 else if(mt==60.){ c=ram(v+.10*(nn-.5),WAL); tg=abs(n.y)>.6?vec3(1,0,0):vec3(0,1,0); }
 else { c=ram(v*1.05+.12*(nn-.5),CLO); tg=normalize(vec3(1.,.1,.3)); }
 if(mt>=40.&&mt<52.) c=mix(c,HZC,.42*hz*HZ*1.4);
 vec2 a=proj(p),b=proj(p+tg*.02*t),f=(b-a)*vec2(ASP,1.); f=length(f)>1e-6?normalize(f):vec2(0,1); o0=vec4(c,mt);o1=vec4(f,t,v);
}
