// gen/free/kit.glsl — one world for the whole book (Dec 26). A page (book.mjs) gives: ground(p), road(p), water(p), objs(p), and the constants.
//#page
float SHN=0.; vec4 HQ=vec4(0,0,0,1.); // where on the house a point is (local xyz, its scale)
float aw(vec2 p,vec2 b){ return max(max(abs(p.x)-b.x,abs(p.y)-b.y),length(vec2(p.x,max(p.y-(b.y-b.x),0.)))-b.x); } // an arched opening
// jasper, sapphire, chalcedony, emerald, sardonyx, sardius, chrysolite, beryl, topaz, chrysoprasus, jacinth, amethyst
vec3 gem(float i){ return i<1.?hx(0x3fc4a0):i<2.?hx(0x2448e0):i<3.?hx(0x9ac8f4):i<4.?hx(0x10b060):i<5.?hx(0xf08a5a):i<6.?hx(0xe02838):i<7.?hx(0xc8dc48):i<8.?hx(0x38c8dc):i<9.?hx(0xffb82c):i<10.?hx(0x78d870):i<11.?hx(0xf4602c):hx(0x9a48e0); }
// ── the Father's house: the same house on every page it stands on ──
vec2 house(vec3 p,vec3 at,float S){
 p=(p-at)/S; float bd=length(p-vec3(0,5,0)); if(bd>16.) return vec2((bd-14.)*S,30.);
 float w=box(p-vec3(0,4.6,0),vec3(1.55,4.6,1.5)); w=min(w,box(p-vec3(0,1.9,.3),vec3(5.4,1.9,1.5)));
 vec3 m=vec3(abs(p.x),p.yz); w=min(w,box(m-vec3(4.7,2.9,0),vec3(1.05,2.9,1.2))); w=min(w,box(m-vec3(7.3,1.5,.8),vec3(.7,1.5,.9))); w=min(w,box(m-vec3(1.62,9.3,1.),vec3(.16,.35,.16)));
 for(int i=0;i<3;i++) w=min(w,box(m-vec3(2.0+float(i)*.75,3.95,-1.1),vec3(.2,.2,.12)));
 vec3 g=p-vec3(0,1.15,-1.6); float door=max(min(box(g,vec3(.85,1.15,.6)),length(vec2(g.x,(g.y-1.15)*.9))-.85),abs(g.z)-.6); w=max(w,-door);
 vec2 r=vec2(w,30.); float f=pyr(p-vec3(0,9.2,0),4.6,1.95); f=min(f,cone(m-vec3(4.7,5.8,0),2.9,1.55)); f=min(f,cone(m-vec3(7.3,3.,.8),1.9,1.05)); if(f<r.x) r=vec2(f,31.);
 // a gold ball and a scarlet pennant on every tower (Song 2:4 "his banner over me was love"), a gold arch about the door that is never shut (Rev 21:25)
 vec3 t1=p-vec3(0,13.8,0),t2=m-vec3(4.7,8.7,0); float s2=sign(p.x); float bl=min(min(length(t1)-.17,length(t2)-.13),min(cap(t1,vec3(0),vec3(0,1.15,0),.045),cap(t2,vec3(0),vec3(0,.85,0),.04))); float ra=max(max(abs(length(vec2(g.x,max(g.y-.62,0.)))-1.02)-.13,-g.y-1.15),abs(p.z+1.27)-.10); bl=min(bl,ra); if(bl<r.x) r=vec2(bl,35.);
 vec3 fl=t1-vec3(.52,.88+.05*sin(t1.x*7.),0); float pn=max(max(abs(fl.y)-.26*(1.-t1.x/1.1),abs(t1.x-.55)-.52),abs(fl.z)-.035); fl=vec3(t2.x*s2,t2.y,t2.z)-vec3(.40,.64+.04*sin(t2.x*8.),0); pn=min(pn,max(max(abs(fl.y)-.20*(1.-(fl.x+.40)/.86),abs(fl.x)-.40),abs(fl.z)-.03)); if(pn*.7<r.x) r=vec2(pn*.7,36.);
 float gl=max(box(p-vec3(0,1.3,-1.10),vec3(.9,1.5,.08)),length(vec2(p.x,max(p.y-1.75,0.)))-.90); if(gl<r.x) r=vec2(gl,32.); HQ=vec4(p,S); r.x*=S; return r;}
vec2 cottage(vec3 p,vec3 at,float S){ p=(p-at)/S; float bd=length(p-vec3(0,1.6,0)); if(bd>5.) return vec2((bd-3.6)*S,30.); float w=box(p-vec3(0,1.2,0),vec3(1.5,1.2,1.2)); vec2 r=vec2(w,30.); vec3 q=p-vec3(0,2.35,0); float f=max(max(abs(q.z)*.72+q.y*.70-.98,abs(q.x)-1.75),-q.y); f=min(f,box(p-vec3(.9,3.3,.3),vec3(.2,.7,.2))); if(f<r.x) r=vec2(f,31.); HQ=vec4(p,-S); r.x*=S*.9; return r;}
// a bare tree is a hand of twigs: each branch parts in two, thinner every time
const vec4 TW0[14]=vec4[14](vec4(0.,.27,0.,.030),vec4(0.,.27,0.,.029),vec4(-.12,.48,.01,.021),vec4(-.12,.48,.01,.020),vec4(.14,.45,-.02,.021),vec4(.14,.45,-.02,.020),vec4(-.29,.60,.02,.013),vec4(-.29,.60,.02,.012),vec4(-.09,.74,0.,.013),vec4(-.09,.74,0.,.012),vec4(.32,.55,-.03,.013),vec4(.32,.55,-.03,.012),vec4(.17,.72,0.,.013),vec4(.17,.72,0.,.012));
const vec4 TW1[14]=vec4[14](vec4(-.12,.48,.01,.021),vec4(.14,.45,-.02,.021),vec4(-.29,.60,.02,.013),vec4(-.09,.74,0.,.013),vec4(.32,.55,-.03,.013),vec4(.17,.72,0.,.013),vec4(-.47,.61,.02,.004),vec4(-.36,.80,.02,.004),vec4(-.20,.93,0.,.004),vec4(0.,.95,0.,.004),vec4(.50,.52,-.03,.004),vec4(.46,.72,-.03,.004),vec4(.10,.90,0.,.004),vec4(.29,.90,0.,.004));
// ── trees: 1 cypress 2 round 3 blossom 4 apple 5 bare 6 olive ──
vec2 tree(vec3 p,vec4 t,float id){ vec2 r=vec2(1e3,40.); float bd=length(p.xz-t.xy)-t.z*.60; if(bd>2.) return vec2(max(bd,.6),40.); vec3 q=p-vec3(t.x,ground(t.xy),t.y); q.x-=BEND*q.y*q.y*.10; float d;
 if(t.w<1.5){ float y=q.y/t.z; float rad=t.z*.125*pow(max(1.-y,0.),.62)*smoothstep(-.02,.16,y)*1.25; float a=atan(q.x,q.z); q.x+=.10*sin(q.y*1.3+id); d=length(q.xz)-rad-.10*n3(q*vec3(3.2,1.5,3.2)+id)+.05*sin(a*5.+q.y*3.5); d=max(max(d,q.y-t.z),-q.y+.15)*.6; r=vec2(d,40.); float k=cap(q,vec3(0),vec3(0,.6,0),.09); if(k<r.x) r=vec2(k,42.); return r; }
 float s=t.z; bool bare=t.w>4.5&&t.w<5.5; if(!bare){ d=1e3; for(int k=0;k<7;k++){float f=float(k)+id*7.; vec3 o=vec3((h11(f+.3)-.5)*.66,.64+(h11(f+1.7)-.5)*.34,(h11(f+3.1)-.5)*.6)*s; d=smin(d,length((q-o)*vec3(1,1.12,1))-s*(.15+.09*h11(f+5.)),.22);} d-=.16*(n3(q*3.4+id)-.4)+.06*(n3(q*9.)-.5); d*=.65; r=vec2(d,t.w<2.5?41.:t.w<3.5?43.:t.w<4.5?41.:44.); }
 float b=(h11(id)-.5)*.5; float k=rc(q,vec3(0,-.1,0),vec3(b*.16*s,s*.30,0),.05*s,.036*s); k=smin(k,rc(q,vec3(b*.16*s,s*.28,0),vec3(-.16*s,s*.56,.02*s),.034*s,.014*s),.08); k=smin(k,rc(q,vec3(b*.16*s,s*.28,0),vec3(.18*s,s*.54,-.03*s),.034*s,.014*s),.08);
 if(bare){ k=rc(q,vec3(0,-.1,0),vec3(b*.10*s,s*.29,0),.046*s,.030*s); for(int j=0;j<14;j++) k=smin(k,rc(q,TW0[j].xyz*s,TW1[j].xyz*s,TW0[j].w*s,TW1[j].w*s),.05*TW0[j].w/.03); }
 k+=.012*sin(atan(q.x,q.z)*9.+q.y*5.); if(k<r.x) r=vec2(k,42.); return r;}
// which way the wood runs: along the nearest limb, so a branch is painted down its length and never across it
void wx(vec3 q,vec3 a,vec3 b,float ra,float rb,inout float m,inout vec3 o){ vec3 e=b-a; float h=clamp(dot(q-a,e)/dot(e,e),0.,1.),d=length(q-a-e*h)-mix(ra,rb,h); if(d<m){ m=d; o=normalize(e); } }
vec3 wood(vec3 p){ float m=.35; vec3 o=vec3(0); for(int i=0;i<NT;i++){ vec4 t=TR[i]; if(t.w<1.5||length(p.xz-t.xy)>t.z*1.2+BEND*t.z*t.z*.10) continue; float id=float(i),s=t.z; vec3 q=p-vec3(t.x,ground(t.xy),t.y); float lean=BEND*q.y*.20,m0=m; q.x-=BEND*q.y*q.y*.10; float b=(h11(id)-.5)*.5; vec3 f=vec3(b*.16*s,s*.28,0);
  if(t.w>4.5&&t.w<5.5){ wx(q,vec3(0,-.1,0),vec3(b*.10*s,s*.29,0),.046*s,.030*s,m,o); for(int j=0;j<14;j++) wx(q,TW0[j].xyz*s,TW1[j].xyz*s,TW0[j].w*s,TW1[j].w*s,m,o); }
  else { wx(q,vec3(0,-.1,0),vec3(b*.16*s,s*.30,0),.05*s,.036*s,m,o); wx(q,f,vec3(-.16*s,s*.56,.02*s),.034*s,.014*s,m,o); wx(q,f,vec3(.18*s,s*.54,-.03*s),.034*s,.014*s,m,o); }
  if(m<m0) o.x+=lean*o.y; } return o; }
// ── the far land (Dec 29, Fred: "the horizon mostly is a straight line… add some contour"): what stands small along the back of the hills ──
vec2 copse(vec3 p,float g){ if(FT.x<=0.||p.z<HL.y+1.||g>4.2*FT.y) return vec2(max(g-3.2*FT.y,1.),41.); vec2 r=vec2(1e3,41.);
 for(int w=0;w<2;w++){ float W=float(w),cz=HL.y+6.+W*15.,ce=1.75+.5*W; if(abs(p.z-cz)>8.) { r.x=min(r.x,max(abs(p.z-cz)-5.2,.5)); continue; } float c0=floor(p.x/ce);
  for(int i=-1;i<2;i++){ float c=c0+float(i),h=h11(c*3.7+W*51.+SEED*9.),z; if(n2(vec2(c*.23+W*9.,SEED*3.))+.40*(h-.5)<1.-FT.x) { r.x=min(r.x,ce*.55); continue; }
   vec2 b=vec2((c+.5+.42*(h11(c+W*7.+.3)-.5))*ce,cz+4.*(h11(c*1.9+W)-.5)); if(abs(b.x-HL.z)<HL.w*.72||(DEEP>0.&&ground(b)<-.6)){ r.x=min(r.x,ce*.55); continue; } vec3 q=p-vec3(b.x,ground(b),b.y); float k=(.45+1.05*pow(h11(c*5.1+W),1.6))*FT.y*(1.+.3*W),d,m;
   if(FT.z>.5){ q.x+=.18*q.y; d=length(q.xz)-max(.13*k*(1.-q.y/(2.6*k)),.02); vec3 e=q-vec3(0,1.2*k,0); d=min(d,rc(e,vec3(0),vec3(.62*k,.75*k,0),.07*k,.02)); d=min(d,rc(e,vec3(0,.25*k,0),vec3(-.5*k,.95*k,0),.06*k,.02)); d=max(d,q.y-2.6*k); m=42.; }
   else if(h<.36){ float y=q.y/(2.9*k); d=length(q.xz)-.44*k*pow(max(1.-y,0.),.6)*smoothstep(-.05,.18,y); d=max(max(d,q.y-2.9*k),-q.y)*.62; m=40.; }
   else { d=ell(q-vec3(0,1.05*k,0),vec3(.92,.78,.85)*k); d=smin(d,ell(q-vec3(.55*k*(h>.7?1.:-1.),.72*k,.1),vec3(.62,.52,.6)*k),.25); d-=.14*k*(n3(q*2.6+c)-.4); d=min(d*.8,length(q.xz)-.10*k+max(q.y-1.*k,0.)); m=h>.86&&FT.w>.5?43.:41.; }
   if(d<r.x) r=vec2(d,m); } } return r; }
vec2 mapT(vec3 p){ vec2 r=vec2(1e3,0.); for(int i=0;i<NT;i++){ vec2 q=tree(p,TR[i],float(i)); if(q.x<r.x) r=q; } return r; }
float rock(vec3 p,vec3 at,vec3 s){ p-=at; return (ell(p,s)-.16*s.y*(n3(p*2.6/s.y+at.x)-.5)-.05*s.y*(n3(p*7./s.y)-.5))*.7; }
vec2 mapO(vec3 p){ float gg=p.y-ground(p.xz); vec2 r=vec2(gg*GK,1.),fc=copse(p,gg); if(fc.x<r.x) r=fc; if(NTREE>0){vec2 t=mapT(p); if(t.x<r.x) r=t;} vec2 q=objs(p); if(q.x<r.x) r=q; return r; }
vec2 map(vec3 p){ return mapO(p); }
// one piece of the scene by itself; OGB: what is built nearer than this belongs to the ground (a bridge, a rock, a room)
vec2 mapS(vec3 p){ if(SEL.x==0) return mapO(p); if(SEL.x==3) return tree(p,TR[SEL.y],float(SEL.y)); vec2 q=objs(p); if(SEL.x==4) return vec2(max(max(q.x,OGB-p.z),(ground(p.xz)-.30-p.y)*.7),q.y); float gg=p.y-ground(p.xz); vec2 r=vec2(gg*GK,1.),fc=copse(p,gg); if(fc.x<r.x) r=fc; q.x=max(q.x,p.z-OGB); return q.x<r.x?q:r; }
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
float ridge(float x,float k){ x*=PORT>.5?2.7:1.25; float u=x*2.3+k*2.+SEED,pk=1.-abs(sin(u*.62+k)); return RH*(.046+.044*sin(u)+.028*sin(x*5.3+k+SEED)+(k>2.?.085:.030)*pk*pk+.014*n2(vec2(x*9.,k))+.008*n2(vec2(x*26.,k)));}
void main(){
 vec2 px=gl_FragCoord.xy+OFF,uv=vec2((px.x/RES.x-.5)*OV+.5,1.-px.y/RES.y); vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*ASP/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 float t=.5;vec2 h=vec2(0);bool hit=false; if(LAND&&SEL.x!=1) for(int i=0;i<ITER;i++){h=mapS(ro+rd*t);if(h.x<.0006*t){hit=true;break;}t+=h.x;if(t>95.)break;}
 if(!hit){ vec3 c;vec2 f;sky(uv,c,f); float A=ASP,y=LENS.x-uv.y,x=uv.x*A,m=0.,r2=ridge(x+.4,3.)+.035,r1=ridge(x,1.)+.008; if(RIDGE){ if(y<r2){c=mix(RC[0],RC[1],smoothstep(r2-.05,r2,y));f=normalize(vec2(1.,-(ridge(x+.41,3.)-ridge(x+.39,3.))*50.));c*=.92+.13*sin((y-r2)*150.+9.*fbm(vec2(x*6.,y*16.)));m=2.;} if(y<r1){c=mix(RC[2],RC[3],smoothstep(r1-.04,r1,y));f=normalize(vec2(1.,-(ridge(x+.01,1.)-ridge(x-.01,1.))*50.));c*=.92+.13*sin((y-r1)*160.+9.*fbm(vec2(x*6.,y*16.)+5.));m=2.;} } o0=vec4(c,m);o1=vec4(f,1000.,.5);if(SEL.x>1)o0.a=-1.;return; }
 vec3 p=ro+rd*t; h=mapS(p); vec4 hq=HQ; float mt=h.y; vec3 n=nrm(p,.0012*t+.0004);
 vec3 L=LP-p; float dl=length(L); L/=dl; vec3 S=normalize(SD); float sh=LK>0.?shadow(p+n*.02,L,dl-LCLR,9.):0.,at=1./(1.+LF*dl*dl),sd=SK>0.?shadow(p+n*.03,S,40.,10.):0.,A0=ao(p,n),wrap=mt>=40.&&mt<45.&&mt!=42.?.35:.12;
 float key=LK*max((dot(n,L)+wrap)/(1.+wrap),0.)*sh*at,back=SK*max((dot(n,S)+wrap)/(1.+wrap),0.)*sd,rim=pow(1.-max(dot(n,-rd),0.),2.5)*max(dot(n,S)+.5,0.)*SK;
 float v=AMB*A0+AMB*.8*max(n.y,0.)*A0+key+back+.30*rim*(.3+sd); v=.86*(1.-exp(-1.22*v)); key*=.6; vec3 c,tg=vec3(0,1,0),dn=normalize(vec3(0,-1,0)+n*n.y); float nn=n3(p*2.3);
 float hz=smoothstep(12.,55.,t);
 if(mt==1.){ float w=water(p.xz),r=road(p.xz); r=smoothstep(.35,.65,r+.30*(n2(p.xz*5.)-.5)); vec3 gr=ram(v*1.02+.08*(nn-.5),GRS); float field=n2(p.xz*vec2(.16,.10)+3.+SEED); gr=mix(gr,ram(v*1.02+.05,GR2),smoothstep(.52,.66,field)*FIELD); 
   vec3 e=ram(v*1.08+.08+.10*(nn-.5),ERT); c=mix(gr,e,r); mt=r>.5?3.:1.; float zz=.4; vec2 cu=vec2(0.); float pt=0.; { vec2 q=p.xz*vec2(.17,.13)+SEED,e=vec2(.05,0.); pt=n2(q)+.45*n2(q*2.3+4.); cu=vec2(n2(q+e.yx)+.45*n2((q+e.yx)*2.3+4.)-pt,-(n2(q+e)+.45*n2((q+e)*2.3+4.)-pt)); cu=normalize(cu+vec2(.012,0.)); if(LK>0.){ vec2 o=p.xz-LP.xz; float d=length(o); cu=normalize(mix(cu,o/max(d,.01)*(dot(o,cu)<0.?-1.:1.),.85*exp(-d*d/30.))); } float bn=.5+.5*sin(pt*23.+2.*nn); if(r>.5)c*=mix(vec3(.80,.76,.90),vec3(1.09,1.06,1.),bn); if(r<=.5){ c*=mix(vec3(.74,.80,.98),vec3(1.10,1.09,.98),bn); c=mix(c,ram(v*.95+.06,GR2),.42*smoothstep(.70,.95,bn)*(BARE?.4:1.)); c=mix(c,vec3(.30,.26,.62)*(.35+v),.30*smoothstep(.22,.02,bn)); } }
   tg=r>.5&&!BARE?normalize(vec3(.35*(nn-.5)+.75*sin(p.z*1.1+pt*9.),ground(p.xz+vec2(0,zz))-ground(p.xz),zz)):normalize(vec3(cu.x,(ground(p.xz+cu*zz)-ground(p.xz))/zz,cu.y));
   if(DEEP>0.&&p.y<-.05){ // rock that goes down and down: lit at the lip, rose, violet, then the dark, with the mist and the river at the foot of it (Luke 16:26 "a great gulf fixed")
     float dn0=clamp(-p.y/DEEP,0.,1.),st=smoothstep(.90,.62,n.y),wv=n2(vec2(p.y*.45,p.x*.2)),cx=p.x*1.05+p.z*.55+1.1*wv,rib=.55*(1.-abs(sin(cx)))+.45*n2(vec2(cx*2.3,p.y*.16)),lay=.5+.5*sin(p.y*3.3+2.2*n2(p.xz*.5)+1.5*rib);
     float dk=smoothstep(.0,.52,dn0+.10*(wv-.5)),lt=clamp(.16+.74*rib+.20*(lay-.5)+.35*v,0.,1.)*mix(1.,.30,dk); vec3 q=ram(lt,RCK); q=mix(q,mix(ABY[0],ABY[1],smoothstep(.30,.80,rib)),.86*dk); q=mix(q,ABY[2],.50*smoothstep(.62,1.,dn0+.14*(n2(p.xz*.3+3.)-.5)));
     float k=smoothstep(.004,.03,dn0)*max(st,smoothstep(.42,.62,dn0)); c=mix(c,q,k); if(dn0>.03){ mt=50.; tg=st>.4?normalize(vec3(.22*(rib-.5),-1.,-.10)+vec3(1.1,.0,0.)*step(.86,lay)):normalize(vec3(1.,0.,.25*(rib-.5))); } }
   if(w>.5){ mt=4.; vec3 rf=reflect(rd,normalize(vec3(.10*(n2(p.xz*vec2(3.,9.))-.5),1.,.10*(n2(p.xz*vec2(2.,7.)+4.)-.5)))); vec2 ru=vec2((rf.x/max(rf.z,.05)*CAM.w*(1./ASP)+.5-LENS.y),LENS.x-abs(rf.y)/max(rf.z,.05)*CAM.w); vec3 sc;vec2 sf; sky(clamp(ru,vec2(-.5,0.),vec2(1.5,1.)),sc,sf); float rp=n2(p.xz*vec2(1.6,7.)+SEED); c=mix(ram(.12+v*.72+.30*(rp-.5),WTR),sc,.26+.22*rp); c=mix(c,vec3(1.,.97,.86),.7*smoothstep(.80,.92,rp)*clamp(v*1.4,0.,1.)); tg=normalize(vec3(1.,(ground(p.xz+vec2(.5,0.))-ground(p.xz-vec2(.5,0.))),.12*(rp-.5))); if(HL.x<=0.&&NTREE==0&&p.z>4.){ float e=.05*p.z+.5,cv=(ground(p.xz)-.5*(ground(p.xz+vec2(0.,e))+ground(p.xz-vec2(0.,e))))/e; c*=mix(1.,.80,smoothstep(.02,-.10,cv)*FOAMV.x); c=mix(c,vec3(.86,.93,1.),FOAMV.x*.80*smoothstep(.07,.16,cv+.10*(n2(p.xz*vec2(1.3,1.7))-.5))); } }
   c=mix(c,HZC,hz*HZ); }
 else if(mt==30.){ float w=HB+.34*max(-n.z,0.)+.25*max(n.y,0.)+.26*A0-.20-.30*max(n.x,0.)+.5*key; vec3 q=hq.xyz; w+=.16*smoothstep(7.,0.,length(q-vec3(0,1.,-3.))); vec2 k=vec2(abs(q.x),q.y); bool big=hq.w>0.,fro=n.z<-.5;
   // cut stones, no two of one colour
   vec2 st=vec2(abs(n.x)>.6?q.z:q.x,q.y)*(big?vec2(1.15,1.9):vec2(1.6,2.6)); st.x+=.5*mod(floor(st.y),2.); vec2 sf=fract(st),si=floor(st); float hs=h11(si.x*7.3+si.y*31.7+3.),jt=smoothstep(.10,.03,min(min(sf.x,1.-sf.x)*.8,min(sf.y,1.-sf.y)));
   w+=.10*(hs-.5)-.13*jt; c=ramp(w+.12*(nn-.5),0x7a2f5e,0xc85a34,0xf2a83a,0xffe286,0xfffce6); c=mix(c,c*(hs<.33?vec3(1.02,.90,.88):hs<.66?vec3(1.,.97,.80):vec3(.95,.95,1.04)),.75); tg=abs(n.y)>.6?vec3(1,0,0):fract(hs*7.)<.55?vec3(1,0,0):vec3(0,1,0);
   // windows with someone home: a frame, a cross, and lamplight
   float d=1e3; vec2 l=vec2(0),b=vec2(1.); if(big){ vec2 e=vec2(k.x,(k.y-6.35)); float a=length(e)-.66; if(a<d){d=a;l=e;b=vec2(.66);} a=aw(vec2(k.x-4.7,k.y-3.7),vec2(.40,.78)); if(a<d){d=a;l=vec2(k.x-4.7,k.y-3.7);b=vec2(.40,.78);} a=aw(vec2(k.x-2.72,k.y-2.25),vec2(.36,.70)); if(a<d){d=a;l=vec2(k.x-2.72,k.y-2.25);b=vec2(.36,.70);} a=aw(vec2(k.x-7.3,k.y-1.6),vec2(.26,.52)); if(a<d){d=a;l=vec2(k.x-7.3,k.y-1.6);b=vec2(.26,.52);} }
   else { float a=aw(vec2(k.x-.86,k.y-1.35),vec2(.30,.42)); if(a<d){d=a;l=vec2(k.x-.86,k.y-1.35);b=vec2(.30,.42);} }
   if(fro){ float fw=big?.15:.10; if(d<0.){ mt=32.; float r=length(l/b); c=mix(hx(0xfffbe2),hx(0xffc23c),smoothstep(.15,1.15,r)); if(min(abs(l.x),abs(l.y+b.y*.12))<(big?.055:.045)){ c=hx(0xc8642c); mt=33.; } } else if(d<fw){ mt=33.; c=mix(hx(0x8a3434),hx(0xe89040),clamp(.5-.9*l.x/b.x*.5+.35*l.y/b.y,0.,1.)); vec2 g=normalize(l/b/b+1e-4); tg=vec3(-g.y,g.x,0.); }
    if(!big){ float dd=aw(vec2(q.x,q.y-.62),vec2(.36,.72)); if(dd<0.){ mt=33.; c=mix(hx(0x7a3440),hx(0xc8683a),step(.5,fract(q.x*5.))*.5+.3+.4*w); if(length(vec2(q.x-.2,q.y-.6))<.06) c=hx(0xffe890); tg=vec3(0,1,0);} else if(dd<.12){ mt=35.; c=hx(0xffd870); tg=vec3(0,1,0);} } }
   if(big){ // the foundation "garnished with all manner of precious stones" (Rev 21:19-20)
    float jx=(abs(n.x)>.6?q.z:q.x)*2.1,ji=floor(jx),jf=fract(jx)-.5,jy=(q.y-.66)/.25; if(abs(jy)<1.&&k.x>1.12){ float r=length(vec2(jf*2.05,jy)); if(r<1.){ mt=34.; c=gem(mod(ji,12.)); c=mix(c*.86,mix(c,vec3(1.),.55),smoothstep(.95,.1,length(vec2(jf*2.05+.32,jy-.32)))); c*=.86+.30*w; tg=normalize(vec3(-jy,jf*2.05,0.)+1e-3); } else { mt=35.; c=mix(hx(0xb8642c),hx(0xffd05a),clamp(w,0.,1.)); tg=vec3(1,0,0);} }
    float bd=min(abs(k.y-3.42)+step(k.x,1.55)*9.,min(abs(k.y-8.85)+step(1.7,k.x)*9.,abs(k.y-5.45)+step(k.x,3.6)*9.)); if(bd<.10){ mt=35.; c=mix(hx(0xc8702c),hx(0xffdc70),clamp(w*1.05,0.,1.)); tg=vec3(1,0,0); }
    // roses that climb where the towers meet the wall
    float vy=q.y/(2.9+1.2*sin(q.x*1.7+SEED)),vn1=n2(q.xy*2.6+SEED),vx=min(abs(k.x-3.58),abs(k.x-6.3)); if(d>.16&&fro&&k.x>1.3&&vy<1.&&vn1>.40+.55*vy+.28*smoothstep(.10,.85,vx)){ mt=41.; float z=.5+.35*w+.5*(n2(q.xy*7.)-.5); c=ram(z,FOL); if(n2(q.xy*5.5+9.)>.66){ c=ram(z+.22,BLO); mt=43.; } } } }
 else if(mt==31.){ // tiles, row over row
   vec3 q=hq.xyz; float s=hq.w>0.?1.55:3.1,an=hq.w>0.?atan(q.x-(abs(q.x)>6.?sign(q.x)*7.3:abs(q.x)>2.6?sign(q.x)*4.7:0.),-q.z)*3.2:q.x*2.6,rw=q.y*s,ri=floor(rw); float ed=fract(rw)-.18*abs(sin((an+ri*.5)*3.1416)),hs=h11(ri*5.1+floor(an+ri*.5)*3.7);
   c=ramp(HB-.10+.26*max(-n.z,0.)+.2*max(n.y,0.)+.16*(nn-.5)+.15*rim-.35*n.x+.4*key+.16*(hs-.5)-.20*smoothstep(.20,.02,ed)+.10*smoothstep(.4,.9,ed),0x4a1648,0x9c2c34,0xd8502c,0xff9a48,0xffe090); tg=dn; }
 else if(mt==34.){ float r=n.z; c=gem(mod(floor(p.x*2.3)+floor(p.y*3.1)*5.,12.)); c=mix(c*.85,mix(c,vec3(1.),.65),smoothstep(.2,1.,.5+.35*n.y-.35*n.x)*(.4+.6*max(-n.z,0.))); tg=normalize(vec3(-n.y,n.x,0.)+1e-3); }
 else if(mt==35.){ c=ramp(.20+.30*max(-n.z,0.)+.30*max(n.y,0.)-.25*n.x+.5*v,0x8a3c24,0xd8842c,0xffc83e,0xffe88a,0xfffbe0); tg=normalize(cross(n,vec3(0.,0.,1.))+vec3(0.,.01,0.)); }
 else if(mt==36.){ c=ramp(.45+.4*v+.2*sin(p.x*5.),0x8a1030,0xc81c34,0xf03c3c,0xff7a5a,0xffd0a0); tg=vec3(1.,.12,0.); }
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
 else if(mt==60.){ float hs=.5,jt=0.;
#ifdef BLK
  vec2 st=vec2(p.x*.62,p.y*1.02); st.x+=.5*mod(floor(st.y),2.); vec2 sf=fract(st),si=floor(st); hs=h11(si.x*7.3+si.y*31.7+3.); jt=smoothstep(.055,.015,min(min(sf.x,1.-sf.x)*1.3,min(sf.y,1.-sf.y)));
#endif
  c=ram(v+.10*(nn-.5)+.14*(hs-.5)-.20*jt,WAL); c=mix(c,c*(hs<.33?vec3(1.03,.90,.86):hs<.66?vec3(1.,.98,.86):vec3(.97,.94,1.02)),hs==.5?0.:.8); tg=abs(n.y)>.6?vec3(1,0,0):vec3(0,1,0); }
 else { c=ram(v*1.05+.12*(nn-.5),CLO); tg=normalize(vec3(1.,.1,.3)); }
 if(mt>=40.&&mt<52.) c=mix(c,HZC,(DEEP>0.&&p.y<-.4?0.:.42)*hz*HZ*1.4);
 vec2 a=proj(p),b=proj(p+tg*.02*t),f=(b-a)*vec2(ASP,1.); f=length(f)>1e-6?normalize(f):vec2(0,1); o0=vec4(c,mt);o1=vec4(f,t,v);
}
