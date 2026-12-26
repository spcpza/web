// "HE TOOK THE HEAVY DARK ON HIS OWN BACK" (1 Cor 15:3; Luke 23:44) — the whole night falls on Him. None of it reaches the child.
uniform float PORT;
const vec3 HP=vec3(.0,0.,3.0), KP=vec3(-.62,0.,1.0);
float ground(vec2 p){ float z=p.y; float h=.62*smoothstep(-2.5,3.,z)-1.9*smoothstep(4.2,14.,z)-1.2*smoothstep(1.5,7.,abs(p.x))*smoothstep(12.,2.,z); h+=.20*(fbm(p*.9)-.5)+.07*(n2(p*3.7)-.5); 
 float cr=abs(p.x-.12-.30*sin(z*1.7)-.12*sin(z*4.3)); h-=.16*(1.-smoothstep(.02,.11,cr))*smoothstep(2.9,2.2,z)*smoothstep(-3.,-.5,z); return h;}
float crack(vec2 p){float z=p.y;return (1.-smoothstep(.03,.12,abs(p.x-.12-.30*sin(z*1.7)-.12*sin(z*4.3))))*smoothstep(2.9,2.2,z);}
vec2 him(vec3 p){
 p-=HP; p.y-=ground(HP.xz); float bd=length(p-vec3(0,2.5,-.1)); if(bd>1.9) return vec2(bd-1.6,20.); p.z+=.16;
 float d=1e3;
 for(int i=0;i<2;i++){float s=i==0?1.:-1.; vec3 m=vec3(p.x*s,p.yz); vec3 S=vec3(.20,2.98,-.03),E=vec3(.60,3.14,.0),W=vec3(1.0,3.36,.03); float a=smin(rc(m,S,E,.078,.060),rc(m,E,W,.060,.040),.03); a=smin(a,ell(m-vec3(1.085,3.40,.0),vec3(.075,.045,.035)),.03); for(int k=0;k<4;k++){float f=float(k)-1.5;a=smin(a,cap(m,vec3(1.13,3.41+f*.018,-.01),vec3(1.215-.02*abs(f),3.42+f*.034,-.045),.013),.014);} d=smin(d,a,.05);}
 float to=rc(p,vec3(0,2.86,-.03),vec3(.01,2.52,.0),.185,.135); to=smin(to,rc(p,vec3(-.11,2.94,-.04),vec3(.11,2.94,-.04),.095,.095),.07); to=smin(to,ell(p-vec3(.02,2.30,.0),vec3(.155,.13,.12)),.09);
 to+=.010*sin(p.y*42.)*smoothstep(2.86,2.70,p.y)*smoothstep(2.48,2.62,p.y)*smoothstep(.0,.05,abs(p.x)); d=smin(d,to,.06);
 float l=1e3; for(int i=0;i<2;i++){float s=i==0?1.:-1.; float a=rc(p,vec3(.02+.08*s,2.24,-.01),vec3(.10+.055*s,1.80,-.20),.098,.070); a=smin(a,rc(p,vec3(.10+.055*s,1.80,-.20),vec3(.02+.02*s,1.36,-.02),.068,.042),.03); a=smin(a,rc(p,vec3(.02+.02*s,1.34,-.02),vec3(.02+.03*s,1.20,-.11),.042,.028),.03); l=min(l,a);} d=smin(d,l,.04);
 vec2 r=vec2(d,22.);
 float a=atan(p.x,-p.z); float c=length((p.xz-vec2(.02,-.01))*vec2(1.,1.15))-.165-.03*smoothstep(2.40,2.08,p.y)-.016*sin(a*8.+p.y*16.); c=max(c,abs(p.y-2.26-.10*p.x)-.155); c=smin(c,rc(p,vec3(.16,2.34,-.05),vec3(.27,1.92,-.02),.05,.055)+.012*sin(p.y*40.),.05); if(c*.8<r.x) r=vec2(c*.8,20.);
 vec3 H=p-vec3(-.075,3.17,-.15); H.xy=rot(.40)*H.xy; H.yz=rot(-.50)*H.yz; H/=1.02; float hd=ell(H,vec3(.098,.138,.120)); hd=smin(hd,cap(H,vec3(0,.02,-.112),vec3(0,-.035,-.138),.012),.02); hd=smin(hd,cap(p,vec3(0,2.96,-.04),vec3(-.05,3.10,-.10),.06),.05); if(hd<r.x) r=vec2(hd,22.);
 float hair=ell(H-vec3(0,.045,.05),vec3(.126,.138,.134)); hair=max(hair,-ell(H-vec3(0,-.04,-.15),vec3(.086,.130,.13))); vec3 hw=H; hw.x+=.016*sin(H.y*24.); for(int i=0;i<2;i++){float s=i==0?1.:-1.; hair=smin(hair,rc(vec3(hw.x*s,hw.yz),vec3(.095,.02,.02),vec3(.115,-.25,.0),.056,.024),.06);}
 hair=min(hair,smin(ell(H-vec3(0,-.118,-.086),vec3(.070,.072,.056)),rc(H,vec3(0,-.15,-.09),vec3(.0,-.23,-.07),.042,.012),.05))+.005*sin(H.y*60.+H.x*50.); if(hair*.8<r.x) r=vec2(hair*.8,23.);
 float ta=atan(H.x,H.z); float th=length(vec2(length(H.xz-vec2(0,.02))-.135,H.y-.075-.02*sin(ta*2.)))-.017-.010*sin(ta*13.+H.y*70.); if(th<r.x) r=vec2(th*.8,42.);
 return r;}
vec2 cross_(vec3 p){ p-=HP; p.y-=ground(HP.xz); float bd=length(p-vec3(0,2.2,0)); if(bd>3.4) return vec2(bd-2.9,42.); vec3 q=p; q.x+=.012*sin(p.y*5.); float g=.008*sin(p.x*60.+2.*sin(p.y*3.))+.02*(n3(p*vec3(9.,1.5,9.))-.5); 
 float d=box(q-vec3(0,2.05,.10),vec3(.125,2.36,.10))-.02+g*.5; float g2=.02*(n3(p*vec3(1.5,9.,9.))-.5); d=min(d,box(p-vec3(0,3.40,.07),vec3(1.48,.125,.095))-.02+g2); d=min(d,box(p-vec3(0,4.12,-.03),vec3(.27,.12,.02))-.01); 
 d=smin(d,length((p-vec3(0,.0,.1))*vec3(1.,1.7,1.))-.42+.12*n3(p*5.),.12); return vec2(d*.85,42.);}
vec2 mapO(vec3 p){ vec2 r=vec2((p.y-ground(p.xz))*.7,3.); vec3 k=KP; k.y=ground(k.xz)-.02; vec3 q=p-k; q.xz=rot(-.30)*q.xz; vec2 h=kidDown(q,.0); if(h.x<r.x) r=h; h=cross_(p); if(h.x<r.x) r=h; return r;}
//#common
void sky(vec2 uv,out vec3 col,out vec2 fl){ float A=RES.x/RES.y; vec2 p=vec2(uv.x*A,uv.y),g=proj(HP+vec3(0,ground(HP.xz)+3.28,0));g.x*=A; vec2 d=(p-g)*vec2(1.,.92); float r=length(d),a=atan(d.y,d.x);
 // every stroke of the night runs in to one place: His shoulders
 float n=fbm(p*5.+3.),ph=a*3.+log(r+.03)*5.4+n*2.6,band=.5+.5*sin(ph),b2=.5+.5*sin(ph*2.3+n*6.); vec2 in_=-d/max(r,1e-4),tn=vec2(-d.y,d.x)/max(r,1e-4); fl=normalize(in_*.52+tn*.86);
 col=mix(hx(0x080828),hx(0x241a66),smoothstep(.15,.85,band)); col=mix(col,hx(0x2f5cc4),.90*smoothstep(.62,.95,band)*smoothstep(.12,.42,r)); col=mix(col,hx(0x7fb4f0),.55*smoothstep(.93,1.,band)*smoothstep(.16,.4,r)*smoothstep(.35,.6,n)); col=mix(col,hx(0x4a2a8c),.6*smoothstep(.6,.95,b2)); col=mix(col,hx(0x8a1c4a),.85*smoothstep(.34,.10,r)*smoothstep(.35,.8,b2)); col=mix(col,hx(0x0a0620),.55*smoothstep(.55,.15,band)*smoothstep(.75,.12,r));
 float gl=smoothstep(.155,.03,r+.012*(b2-.5)); col=mix(col,hx(0xd8542c),smoothstep(.0,.35,gl)*.9); col=mix(col,hx(0xffb63e),smoothstep(.30,.65,gl)); col=mix(col,hx(0xfff0b0),smoothstep(.62,.95,gl)); 
 // one thin line of morning, far off, where the house is
 float h=LENS.x-uv.y; float hz=smoothstep(.10,.0,h+.02*sin(uv.x*9.)); col=mix(col,hx(0x7a3a86),hz*.75); col=mix(col,hx(0xf08a5a),smoothstep(.055,.0,h)*.9); col=mix(col,hx(0xffd878),smoothstep(.026,-.005,h)); fl=normalize(mix(fl,vec2(1.,.05*sin(uv.x*20.)),smoothstep(.10,.02,h))); }
void main(){
 vec2 px=gl_FragCoord.xy+OFF,uv=vec2(px.x/RES.x,1.-px.y/RES.y); vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*RES.x/RES.y/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 vec3 m=march(ro,rd,70.); if(m.z<.5){vec3 c;vec2 f;sky(uv,c,f);float A=RES.x/RES.y,x=(uv.x-.5)*A,y=LENS.x-uv.y,mm=0.; float hl=.012+.016*sin(x*6.+1.)+.012*n2(vec2(x*9.,2.)); if(y<hl){c=mix(hx(0x2a1a54),hx(0x9a4a78),smoothstep(hl-.035,hl,y));f=vec2(1,0);mm=2.;} 
   vec2 q=vec2(x-(PORT>.5?.17:.46),y-(.012+.016*sin((PORT>.5?.17:.46)*6.+1.)+.008))/ (PORT>.5?.026:.034); float hs=max(abs(q.x)-.32,abs(q.y-.8)-.85); hs=min(hs,max(abs(q.x)-1.15,abs(q.y-.35)-.42)); hs=min(hs,max(abs(abs(q.x)-.95)-.2,abs(q.y-.6)-.65)); hs=min(hs,max(abs(q.x)*2.4+q.y-2.9,1.6-q.y)); hs=min(hs,max(abs(abs(q.x)-.95)*2.4+q.y-1.72,1.0-q.y)); if(hs<0.){ bool rf=q.y>1.62||(abs(q.x)>.70&&q.y>1.02); c=rf?hx(0xe8642e):hx(0xffdf86); if(length(vec2(q.x,(q.y-.2)*.7))<.17||length(q-vec2(0,1.2))<.09||length(vec2(abs(q.x)-.95,q.y-.55))<.09) c=hx(0xfffff0); o0=vec4(c,rf?31.:30.); o1=vec4(0,1,900.,.5); return; } else if(mm<1.) c=mix(c,hx(0xffd070),.8*exp(-hs*.9));
   o0=vec4(c,mm);o1=vec4(f,1000.,.5);return;}
 float t=m.x,mt=m.y; vec3 p=ro+rd*t,n=nrm(p,.0012*t+.0004),dn=normalize(vec3(0,-1,0)+n*n.y),tg=dn,c; float nn=n3(p*2.3);
 vec3 L=HP+vec3(0,ground(HP.xz)+2.7,-.55)-p; float dl=length(L); L/=dl; float sh=shadow(p+n*.02,L,dl-.35,8.),A0=ao(p,n);
 float key=max((dot(n,L)+.12)/1.12,0.)*mix(.15,1.,sh)/(1.+.085*dl*dl); float v=.09*A0+.05*max(n.y,0.)+1.55*key, rim=pow(1.-max(dot(n,-rd),0.),1.6)*max(dot(n,L)+.75,0.)*sh*1.3;
 if(mt>=20.&&mt<24.){ c=himCol(mt,p,n,rd); v=.9;
   if(mt==22.){ float cr=clamp(map(p+n*.04).x/.04,0.,1.)*clamp(map(p+n*.10).x/.085,0.,1.); float f=.10+.40*max(dot(n,normalize(vec3(-.70,.45,-.45))),0.)+.34*cr+.22*pow(1.-max(dot(n,-rd),0.),2.)*max(dot(n,vec3(0,.6,.6)),0.)-.26*max(n.x,0.)+.22*(n3(p*vec3(17.,6.,17.))-.5); c=ramp(f,0x4a1c4c,0xa8403c,0xe08a44,0xffcf80,0xfff4d0); }
   if(abs(p.x)>.24&&mt==22.) tg=normalize(vec3(1.,.28*sign(p.x),0.)); }
 else if(mt==10.||mt==11.) c=kidCol(mt,p,n,v,rim);
 else if(mt==42.){ c=ramp(v*.75+.10*(nn-.5)+.05,0x120a26,0x3a1c3c,0x7a3f34,0xc8803e,0xffd680); tg=abs(p.y-HP.y-ground(HP.xz)-3.40)<.16&&abs(p.x)>.15?vec3(1,0,0):vec3(0,1,0); }
 else { float st=n3(p*vec3(1.,3.,1.)*1.2); c=ramp(v*.92+.14*(st-.5),0x0b0a30,0x2c205c,0x7a4468,0xe08e50,0xffe29a); float ck=crack(p.xz)*smoothstep(-3.,0.,p.z); c=mix(c,hx(0xff9a34),ck*.75*smoothstep(-2.,1.5,p.z)); 
   float g=(1.-smoothstep(.30,.75,length((p.xz-KP.xz-vec2(.05,-.05))*vec2(.62,1.))+.35*(nn-.5))); if(g>.4){ c=ramp(v*.95+.12,0x0b2250,0x0f4a5c,0x2f8a45,0xb9c93c,0xffe88a); mt=1.; } tg=normalize(cross(n,vec3(.3*sin(p.x*2.),0,1.))); }
 o0=vec4(c,mt); o1=vec4(flowOf(p,tg,t),t,v); }
