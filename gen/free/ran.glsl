float SEEN=0.; // 1 while shadows are traced: the figures are there for the light, not for the eye
// "HE RAN" (Luke 15:20) — the world is still half night; the Father is the only light in it.
const vec3 FP=vec3(.62,0.,3.0);   // where He is
const vec3 KP=vec3(-.52,0.,0.);   // where the child is
uniform float PORT;
float roadX(float z){ return mix(.05, 0., 0.)+ .9*sin((z-1.)*.17)*smoothstep(3.,12.,z)*(1.+z*.028)+ .12*z*smoothstep(8.,40.,z)*.55; }
float ground(vec2 p){
 float z=p.y,x=p.x-roadX(z);
 float h=6.2*smoothstep(13.,47.,z)+.9*smoothstep(4.,13.,z)-.75*smoothstep(8.,17.,z);
 h+=(.35*sin(x*.33+z*.21)+.5*sin(x*.13-z*.12+1.))*smoothstep(1.2,7.,abs(x))*smoothstep(-6.,8.,z);
 h+=.10*(n2(p*1.3)-.5)*smoothstep(.7,1.6,abs(x));
 h-=.07*(1.-smoothstep(.55,.95,abs(x)));
 return h;}
vec3 housePos(){return vec3(roadX(47.)+.2,ground(vec2(roadX(47.),47.))-.3,50.);}
const float HS=1.52, KS=1.28;
vec3 himSpace(vec3 p){ p-=FP; p.y-=ground(FP.xz)-.02; p.xz=rot(-.20)*p.xz; p/=HS; p.xy=rot(.10)*p.xy; p.yz=rot(-.06)*p.yz; return p; }
vec3 headOf(vec3 q){ vec3 H=q-vec3(0.,.945,-.05); H.xy=rot(-.16)*H.xy; return H/.205; }
vec3 headC(){ return FP+vec3(.0,ground(FP.xz)+.945*HS,-.1); }
vec3 headSpace(vec3 p){ return headOf(himSpace(p)); }
vec2 father(vec3 p0){
 float bd=length(p0-FP-vec3(0,1.,.2)); if(bd>2.6) return vec2(bd-2.2,20.);
 vec3 p=himSpace(p0); float a=atan(p.x,-p.z);
 // the robe: a bell, swung back by the stride
 float yy=clamp((.74-p.y)/.52,0.,1.); vec3 q=p; q.x+=.10*yy*yy; q.z-=.16*yy*yy; float aa=atan(q.x,-q.z);
 float d=length(q.xz*vec2(1.,1.06))-mix(.115,.285,pow(yy,.95))-(.020*sin(aa*6.+.5)+.006*sin(aa*13.))*smoothstep(.15,.9,yy); d=smin(d,ell(p-vec3(.09,.36,-.15),vec3(.10,.24,.11)),.16); d=smax(d,p.y-.765,.05); d=smax(d,.120+.022*sin(aa*6.+.4)+.115*smoothstep(.0,.17,p.x)-.10*smoothstep(-.05,-.3,p.x)-p.y,.030);
 float hn=1e3;
 for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 m=vec3(p.x*s,p.yz); vec3 S=vec3(.115,.695,-.01),W=i==0?vec3(.440,.850,-.17):vec3(.445,.770,-.17),D=normalize(W-S);
  float sl=rc(m,S,W,.080,.108); vec3 dr=vec3(.33,.60,-.06); sl=smin(sl,rc(m,mix(S,W,.55),mix(W,dr,.62),.07,.080),.09); sl=smax(sl,dot(m-W,D)-.006,.016); sl=smax(sl,-(length(m-W-D*.05)-.082),.012);
  d=smin(d,sl,.05); hn=min(hn,min(hand(m,W+D*.035,D,normalize(cross(D,vec3(0,0,1))),1.12),cap(m,W-D*.08,W+D*.05,.044))); }
 vec2 r=vec2(d*.8,20.);
 float sash=smax(smax(d-.014,abs(p.y-.590-.06*p.x)-.027,.010),abs(q.x)-.27,.01); if(p.z<.05){ float tl=min(rc(vec3(p.xy,0.),vec3(-.080,.590,0),vec3(-.165,.375,0),.020,.036),rc(vec3(p.xy,0.),vec3(-.070,.590,0),vec3(-.062,.350,0),.020,.033)); tl=min(tl,length(p.xy-vec2(-.075,.592))-.037); sash=min(sash,smax(d-.022,tl,.012)); } if(sash<r.x) r=vec2(sash*.8,24.);
 // the cloak: one full sail of cloth, thrown up behind Him by the running
 vec3 w=p-vec3(-.16,.50,.40); float cu=atan(w.x,1.)*1.; float sail=w.z-.10+.55*w.x*w.x+.25*w.y*w.y-.045*sin(w.x*13.+3.*w.y+1.)-.03*sin(w.y*11.);
 float ol=smax(length(vec2(w.x*.80,w.y*1.25+.28*w.x-.10*sin(w.x*6.)))-.46-.035*sin(atan(w.y,w.x)*7.),p.y-.86-.1*p.x,.06); float c=smax(abs(sail)*.62-.020,ol,.03);
 c=smin(c,rc(p,vec3(-.10,.745,-.0),vec3(.10,.745,-.0),.070,.070),.05); if(c*.62<r.x) r=vec2(c*.62,21.);
 if(hn<r.x) r=vec2(hn,22.);
 float ft=smin(cap(p,vec3(.10,.32,-.16),vec3(.120,.13,-.23),.050),ell(p-vec3(.150,.072,-.265),vec3(.085,.046,.080)),.03); for(int k=0;k<4;k++) ft=smin(ft,sph(p-vec3(.115+.036*float(k),.058,-.335+.010*float(k*k)*.6),.021-.0018*float(k)),.010);
 ft=min(ft,smin(cap(p,vec3(-.12,.34,.02),vec3(-.265,.245,.13),.050),ell(rotxy(p-vec3(-.315,.205,.15),.9),vec3(.045,.085,.050)),.03)); if(ft<r.x) r=vec2(ft,22.);
 vec2 h=headD(headOf(p),1.,.75); h.x*=.205; if(h.x<r.x) r=h; r.x*=HS; return r;}
vec2 kid(vec3 p){ p-=KP; p.y-=ground(KP.xz)-.01; p.xz=rot(-.34)*p.xz; vec2 r=kidStand(p/KS); r.x*=KS; return r; }
// ── the Father's house: one tall tower, two shoulders, the door left open ──
vec2 house(vec3 p){
 p-=housePos(); float bd=length(p-vec3(0,5,0)); if(bd>16.) return vec2(bd-14.,30.);
 float w=box(p-vec3(0,4.6,0),vec3(1.55,4.6,1.5)); w=min(w,box(p-vec3(0,1.9,.3),vec3(5.4,1.9,1.5)));
 vec3 m=vec3(abs(p.x),p.yz);
 w=min(w,box(m-vec3(4.7,2.9,0),vec3(1.05,2.9,1.2))); w=min(w,box(m-vec3(7.3,1.5,.8),vec3(.7,1.5,.9)));
 w=min(w,box(m-vec3(1.62,9.3,1.),vec3(.16,.35,.16)));
 for(int i=0;i<3;i++) w=min(w,box(m-vec3(2.0+float(i)*.75,3.95,-1.1),vec3(.2,.2,.12)));
 vec3 g=p-vec3(0,1.15,-1.6); float door=max(min(box(g,vec3(.85,1.15,.6)),length(vec2(g.x,(g.y-1.15)*.9))-.85),abs(g.z)-.6);
 w=max(w,-door);
 vec2 r=vec2(w,30.);
 float f=pyr(p-vec3(0,9.2,0),4.6,1.95); f=min(f,cone(m-vec3(4.7,5.8,0),2.9,1.55)); f=min(f,cone(m-vec3(7.3,3.,.8),1.9,1.05));
 if(f<r.x) r=vec2(f,31.);
 float gl=box(p-vec3(0,1.3,-.95),vec3(.9,1.5,.08)); if(gl<r.x) r=vec2(gl,32.);
 return r;}
const int NT=17;
vec4 T(int i){ // x offset from the road, z, height, kind (1 cypress, 2 round)
 if(i==0)return vec4(-3.1,6.5,4.6,1.); if(i==1)return vec4(3.7,8.0,3.0,2.); if(i==2)return vec4(-4.6,11.,3.2,2.); if(i==3)return vec4(4.9,14.,6.0,1.);
 if(i==4)return vec4(-3.6,17.,3.0,2.); if(i==5)return vec4(3.4,21.,3.2,2.); if(i==6)return vec4(-6.6,21.,6.2,1.); if(i==7)return vec4(-4.0,27.,3.2,2.);
 if(i==8)return vec4(6.6,27.,3.4,2.); if(i==9)return vec4(-10.5,45.,6.4,1.); if(i==10)return vec4(10.8,45.,6.8,1.); if(i==11)return vec4(-7.4,36.,3.4,2.);
 if(i==12)return vec4(6.,36.,3.2,2.); if(i==13)return vec4(-9.,8.,3.6,2.); if(i==14)return vec4(8.6,9.,6.6,1.); if(i==15)return vec4(-12.6,15.,6.4,1.); return vec4(13.,20.,4.2,2.);}
vec2 trees(vec3 p){
 vec2 r=vec2(1e3,40.);
 for(int i=0;i<NT;i++){ vec4 t=T(i); vec2 c=vec2(roadX(t.y)+t.x,t.y); 
  float bd=length(p.xz-c)-t.z*.55; if(bd>r.x||bd>3.) { r.x=min(r.x,max(bd,.6)); continue; }
  vec3 q=p-vec3(c.x,ground(c),c.y); float id=float(i);
  if(t.w<1.5){ float y=q.y/t.z; float rad=t.z*.125*pow(max(1.-y,0.),.62)*smoothstep(-.02,.16,y)*1.25; float a=atan(q.x,q.z);
    q.x+=.10*sin(q.y*1.3+id); float d=length(q.xz)-rad-.10*n3(q*vec3(3.2,1.5,3.2)+id)+.05*sin(a*5.+q.y*3.5); d=max(d,q.y-t.z); d=max(d,-q.y+.15); d*=.6;
    if(d<r.x) r=vec2(d,40.); float k=cap(q,vec3(0),vec3(0,.6,0),.09); if(k<r.x) r=vec2(k,42.);
  } else { float s=t.z; float d=1e3; for(int k=0;k<7;k++){float f=float(k)+id*7.; vec3 o=vec3((h11(f+.3)-.5)*.62,.62+(h11(f+1.7)-.5)*.34,(h11(f+3.1)-.5)*.6)*s; d=smin(d,length((q-o)*vec3(1,1.12,1))-s*(.15+.09*h11(f+5.)),.22);}
    d-=.16*(n3(q*3.4+id)-.4)+.06*(n3(q*9.)-.5); d*=.65; if(d<r.x) r=vec2(d,41.);
    float b=(h11(id)-.5)*.5; float k=rc(q,vec3(0,-.1,0),vec3(b*.4*s*.4,s*.30,0),.05*s,.036*s); k=smin(k,rc(q,vec3(b*.16*s,s*.28,0),vec3(-.16*s,s*.56,.02*s),.034*s,.014*s),.08); k=smin(k,rc(q,vec3(b*.16*s,s*.28,0),vec3(.18*s,s*.54,-.03*s),.034*s,.014*s),.08);
    k+=.012*sin(atan(q.x,q.z)*9.+q.y*5.); if(k<r.x) r=vec2(k,42.); } }
 return r;}
vec2 mapO(vec3 p){ vec2 r=vec2((p.y-ground(p.xz))*.78,1.); vec2 q=vec2(1e3,10.); if(SEEN>.5) {q=kid(p); if(q.x<r.x) r=q;} if(p.z>2.5){ q=trees(p); if(q.x<r.x) r=q; } else r.x=min(r.x,max(.6,3.2-p.z)); if(p.z>28.){q=house(p); if(q.x<r.x) r=q;} else r.x=min(r.x,34.-p.z); return r;}
vec2 map(vec3 p){ vec2 r=mapO(p); if(SEEN<.5) return r; vec2 q=father(p); return q.x<r.x?q:r; }
//#face
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shadow(vec3 o,vec3 d,float mx,float k){float t=.06,s=1.;for(int i=0;i<60;i++){float h=mapO(o+d*t).x;s=min(s,k*h/t);if(s<.01||t>mx)break;t+=clamp(h,.04,1.6);}return clamp(s,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<5;i++){float h=.07*float(i*i);s+=w*max(0.,h-map(p+n*h).x);w*=.55;}return clamp(1.-1.5*s,0.,1.);}
vec2 proj(vec3 p){vec3 q=p-CAM.xyz;return vec2(q.x/q.z*CAM.w*RES.y/RES.x+.5-LENS.y,LENS.x-q.y/q.z*CAM.w);}
vec3 LP(){return FP+vec3(0,ground(FP.xz)+1.25,-.15);}
// ── the sky: morning breaking out of the house; the old night still turning overhead ──
float vort(vec2 p,vec2 c,float r,float s){vec2 d=p-c;return s*exp(-dot(d,d)/(r*r));}
float psi(vec2 p,vec2 g){ // stream function; strokes run along its level lines
 float w=p.y*1.0+.10*sin(p.x*3.1+p.y*2.)+.05*sin(p.x*6.7-1.);
 float s=w;
 if(PORT>.5) s+=vort(p,g+vec2(-.20,-.20),.115,.26)+vort(p,g+vec2(.17,-.235),.105,-.25); else
 s+=vort(p,g+vec2(-.40,-.30),.20,.42)+vort(p,g+vec2(.36,-.46),.24,-.50)+vort(p,g+vec2(-.98,-.20),.24,-.42)+vort(p,g+vec2(1.02,-.24),.22,.42)+vort(p,g+vec2(-.12,-.72),.17,.34);
 float r=length((p-g)*vec2(1.,1.1)); s=mix(r*1.3,s,smoothstep(PORT>.5?.09:.16,PORT>.5?.26:.42,r));       // near the Light everything goes round Him
 return s;}
void sky(vec2 uv,out vec3 col,out vec2 fl){
 float A=RES.x/RES.y; vec2 p=vec2(uv.x*A,uv.y); vec2 hg=proj(housePos()+vec3(0,4.5,0)); vec2 g=vec2(hg.x*A,hg.y);
 vec2 e=vec2(.002,0); float s0=psi(p,g); vec2 gr=vec2(psi(p+e,g)-psi(p-e,g),psi(p+e.yx,g)-psi(p-e.yx,g)); fl=normalize(vec2(-gr.y,gr.x)+1e-6);
 float r=length((p-g)*vec2(.92,1.15)); float up=clamp((LENS.x-uv.y)/LENS.x,0.,1.);
 float n=fbm(vec2(s0*13.,dot(p,vec2(.8,.3))*1.6)); float band=.5+.5*sin(s0*(PORT>.5?40.:21.)+n*7.+2.*fbm(p*3.));
 float v=1.-smoothstep(.02,PORT>.5?.52:.72,r+.10*(n-.5)+.05*(band-.5));
 col=mix(hx(0x16206e),hx(0x2646b4),smoothstep(.0,.22,v)); col=mix(col,hx(0x2f86d8),smoothstep(.16,.38,v)); col=mix(col,hx(0x66c3d6),smoothstep(.34,.52,v));
 col=mix(col,hx(0xf6c9a0),smoothstep(.48,.64,v)); col=mix(col,hx(0xffb43c),smoothstep(.60,.78,v)); col=mix(col,hx(0xffd25a),smoothstep(.80,.98,v));
 // broken bands: lilac and rose in the blue, the way a dawn is never one colour
 col=mix(col,hx(0x7a52c8),.55*smoothstep(.62,.95,band)*smoothstep(.46,.2,v)); col=mix(col,hx(0x9fd4f2),.50*smoothstep(.40,.02,band)*smoothstep(.5,.12,v)*smoothstep(.25,.6,n)); col=mix(col,hx(0xff8f8a),.5*smoothstep(.55,.95,band)*smoothstep(.36,.5,v)*smoothstep(.72,.58,v));
 // the last stars, each with its rings
 for(int i=0;i<9;i++){ float f=float(i); vec2 c=g+vec2((h11(f*3.1+.7)-.5)*(PORT>.5?.62:2.7),PORT>.5?-.13-.17*h11(f*5.3+2.):-.18-.46*h11(f*5.3+2.)); float R=(.022+.022*h11(f+9.))*(PORT>.5?.62:1.); vec2 q=p-c; float d=length(q); float k=smoothstep(R*2.6,R*.4,d)*smoothstep(PORT>.5?.17:.34,PORT>.5?.24:.52,r);
  if(k>0.){ float ring=.5+.5*cos(d/R*5.5); col=mix(col,mix(hx(0x8fd0e8),hx(0xffe680),smoothstep(R*1.6,R*.5,d)),k*(.45+.55*ring)); col=mix(col,hx(0xfffbe0),smoothstep(R*.55,R*.3,d)*smoothstep(PORT>.5?.17:.34,PORT>.5?.24:.52,r)); fl=normalize(mix(fl,vec2(-q.y,q.x)/max(d,1e-4)*sign(dot(fl,vec2(-q.y,q.x))+1e-4),k)); } }
}
float ridge(float x,float k){return .030+.028*sin(x*2.1+k*2.)+.018*sin(x*5.3+k)+.010*n2(vec2(x*14.,k));}
void main(){
 vec2 px=gl_FragCoord.xy+OFF; vec2 uv=vec2(px.x/RES.x,1.-px.y/RES.y);
 vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*RES.x/RES.y/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 float t=.5;vec2 h=vec2(0);bool hit=false;
 for(int i=0;i<260;i++){h=map(ro+rd*t);if(h.x<.0006*t){hit=true;break;}t+=h.x;if(t>95.)break;}
 if(!hit){ vec3 c;vec2 f;sky(uv,c,f); float A=RES.x/RES.y; float y=(LENS.x-uv.y),x=uv.x*A; float m=0.;
   float r2=ridge(x+.4,3.)+.035,r1=ridge(x,1.)+.008; 
   if(y<r2){c=mix(hx(0x7f9fd8),hx(0xc9a6d2),smoothstep(r2-.05,r2,y)); f=normalize(vec2(1.,-.25*cos(x*5.))); m=2.;}
   if(y<r1){c=mix(hx(0x3f6fb0),hx(0x7fa0cc),smoothstep(r1-.04,r1,y)); f=normalize(vec2(1.,-.3*cos(x*7.))); m=2.;}
   o0=vec4(c,m); o1=vec4(f,1000.,.5); return; }
 vec3 p=ro+rd*t; float mt=h.y; vec3 n=nrm(p,.0012*t+.0004); SEEN=1.;
 vec3 L=LP()-p; float dl=length(L); L/=dl; vec3 S=normalize(vec3(.10,.30,1.));
 float sh=shadow(p+n*.02,L,dl-.4,9.), at=1./(1.+.042*dl*dl);
 float sd=shadow(p+n*.03,S,40.,10.); float A0=ao(p,n);
 float wrap=mt==40.||mt==41.?.35:.12;
 float key=max((dot(n,L)+wrap)/(1.+wrap),0.)*sh*at, back=max((dot(n,S)+wrap)/(1.+wrap),0.)*sd;
 float rim=pow(1.-max(dot(n,-rd),0.),2.5)*max(dot(n,S)+.5,0.);
 float lr=pow(1.-max(dot(n,-rd),0.),1.6)*max(dot(n,L)+.75,0.)*sh; if(mt>=10.&&mt<12.) rim+=1.5*lr;
 float v=.13*A0+.10*max(n.y,0.)*A0+1.05*key+(mt==1.?.24:.40)*back+.30*rim*(.3+sd); vec3 c; vec3 tg=vec3(0,1,0); float nn=n3(p*vec3(2.3));
 vec3 dn=normalize(vec3(0,-1,0)+n*n.y); // down the cloth
 if(mt==1.){ float x=p.x-roadX(p.z); float rd2=1.-smoothstep(.62,.92,abs(x)+.16*(n2(p.xz*5.)-.5)); 
   float hz=smoothstep(12.,50.,p.z);
   float nt=smoothstep(3.5,11.,length((p.xz-FP.xz)*vec2(1.,.8)))*(1.-smoothstep(16.,30.,p.z)); v*=1.-.30*nt;
   vec3 gr=ramp(v*1.05+.06*(nn-.5),0x0b2250,0x0f4a5c,0x2f8a45,0xb9c93c,0xffe88a);
   float field=n2(p.xz*vec2(.16,.10)+3.); gr=mix(gr,ramp(v*1.1+.05,0x1c1f5c,0x5a4a86,0xc08a3a,0xf4c84a,0xfff0a8),smoothstep(.55,.68,field)*smoothstep(9.,14.,p.z)*.85);
   gr=mix(gr,gr*.7+hx(0x3f6fb0)*.36,hz*.6);
   vec3 ro2=ramp(v*1.15+.10,0x2c2766,0x7a5488,0xd9975e,0xfad684,0xfff6d0); {float fs=length((p.xz-vec2(.74,2.60))*vec2(1.,1.5)); ro2=mix(ro2,hx(0xb8663c),.75*smoothstep(.42,.05,fs)); ro2=mix(ro2,hx(0xe8a050),.40*smoothstep(1.1,.3,length((p.xz-vec2(.55,2.95))*vec2(1.,.9))));}
   c=mix(gr,ro2,rd2); mt=rd2>.5?3.:1.;
   float zz=.4; tg=rd2>.5?normalize(vec3(roadX(p.z+zz)-roadX(p.z),ground(vec2(roadX(p.z+zz),p.z+zz))-ground(vec2(roadX(p.z),p.z)),zz)+vec3(.9*(nn-.5),0,0)):normalize(cross(n,vec3(.25*sin(p.x*.4),0,1.))); }
 else if(mt==10.||mt==11.){ c=kidCol2(mt,p,n,rd,L,sh,0.); tg=kidFlow(mt,p,n,rd,dn,KP+vec3(0,ground(KP.xz)+.79*KS,0),.235*KS); }
 else if(mt>=20.&&mt<25.){ c=figCol(mt,p,n,rd,1.,0.); tg=figFlow(mt,p,n,rd,dn); v=.9; }
 else if(mt==30.){ float w=.30+.34*max(-n.z,0.)+.25*max(n.y,0.)+.26*A0-.20+.16*smoothstep(7.,0.,length(p-housePos()-vec3(0,1.,-3.)))-.34*max(n.x,0.); vec3 q=p-housePos(); float win=0.; vec2 k=vec2(abs(q.x),q.y);
   win=max(win,step(length(vec2(k.x,(k.y-6.4)*.8)),.52)); win=max(win,step(abs(k.x-4.7),.26)*step(abs(k.y-3.6),.55)); win=max(win,step(abs(k.x-2.75),.24)*step(abs(k.y-2.2),.5)); win=max(win,step(abs(k.x-7.3),.2)*step(abs(k.y-1.6),.4)); 
   c=ramp(w+.12*(nn-.5),0x7a2f5e,0xc85a34,0xf2a83a,0xffe286,0xfffce6); if(win>0.&&n.z<-.5) {c=hx(0xfffef0); mt=32.;} tg=abs(n.y)>.6?vec3(1,0,0):vec3(0,1,0); }
 else if(mt==31.){ c=ramp(.20+.26*max(-n.z,0.)+.2*max(n.y,0.)+.16*(nn-.5)+.15*rim-.35*n.x,0x4a1648,0x9c2c34,0xd8502c,0xff9a48,0xffe090); tg=dn; }
 else if(mt==32.){ c=hx(0xfffdf0); tg=vec3(0,1,0); }
 else if(mt==40.){ c=ramp(v*1.05+.10*(nn-.5),0x0a1c4c,0x0e3f50,0x246a46,0x9fb43c,0xffdf74); tg=normalize(vec3(.35*sin(p.y*2.+p.x*3.),1,0)); }
 else if(mt==41.){ float hh=h11(floor(p.z*.11)); c=mix(ramp(v*1.12+.14*(nn-.5),0x0c2454,0x12545a,0x3c8f48,0xc0cc4a,0xffec94),ramp(v*1.12+.14*(nn-.5),0x2a1a5c,0x6a4a94,0xd8789c,0xffc0b0,0xfff0c8),step(.62,hh)*.9); tg=normalize(cross(n,vec3(.3,.5,1.))+.4*vec3(nn-.5,0,0)); }
 else { c=ramp(v,0x15143c,0x3a2650,0x7a4a44,0xd08a4c,0xffd488); tg=vec3(0,1,0); }
 if(mt>=40.) c=mix(c,hx(0x5a86c4),.42*smoothstep(14.,55.,p.z));
 vec2 a=proj(p),b=proj(p+tg*.02*t); vec2 f=(b-a)*vec2(RES.x/RES.y,1.); f=length(f)>1e-6?normalize(f):vec2(0,1);
 OUT(c,mt,f,t,v,n)
}
