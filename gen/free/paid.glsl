float SEEN=0.; // 1 while shadows are traced: the figures are there for the light, not for the eye
// "HE TOOK THE HEAVY DARK ON HIS OWN BACK" (1 Cor 15:3; Luke 23:44) — the whole night falls on Him. None of it reaches the child.
uniform float PORT;
const vec3 HP=vec3(.0,0.,3.0), KP=vec3(-.62,0.,1.0);
float ground(vec2 p){ float z=p.y; float h=.62*smoothstep(-2.5,3.,z)-1.9*smoothstep(4.2,14.,z)-1.2*smoothstep(1.5,7.,abs(p.x))*smoothstep(12.,2.,z); h+=.20*(fbm(p*.9)-.5)+.07*(n2(p*3.7)-.5)+smoothstep(13.,34.,z)*(2.3+1.9*sin(p.x*.30+.8)+1.1*sin(p.x*.74+2.)+1.2*(n2(vec2(p.x*.6,z*.12))-.5)); 
 float cr=abs(p.x-.12-.30*sin(z*1.7)-.12*sin(z*4.3)); h-=.16*(1.-smoothstep(.02,.11,cr))*smoothstep(2.9,2.2,z)*smoothstep(-3.,-.5,z); return h;}
float crack(vec2 p){float z=p.y;return (1.-smoothstep(.03,.12,abs(p.x-.12-.30*sin(z*1.7)-.12*sin(z*4.3))))*smoothstep(2.9,2.2,z);}
const float HS=1.75, KS=1.42;
vec3 himSpace(vec3 p){ p-=HP; p.y-=ground(HP.xz)+1.18; p.z+=.10; return p/HS; }
vec3 headOf(vec3 q){ vec3 H=q-vec3(-.030,.965,-.125); H.xy=rot(.26)*H.xy; H.yz=rot(-.26)*H.yz; return H/.190; }
vec3 headC(){ return vec3(-.030,.965,-.125)*HS+HP+vec3(0,ground(HP.xz)+1.18,-.10); }
vec3 headSpace(vec3 p){ return headOf(himSpace(p)); }
vec2 him(vec3 p0){ float bd=length(p0-HP-vec3(0,ground(HP.xz)+2.4,-.1)); if(bd>2.0) return vec2(bd-1.6,20.); vec3 p=himSpace(p0); float d=1e3;
 for(int i=0;i<2;i++){float s=i==0?1.:-1.; vec3 m=vec3(p.x*s,p.yz); vec3 S=vec3(.115,.755,-.02),W=vec3(.50,.905,.005),D=normalize(W-S); float a=rc(m,S,W,.058,.050); a=min(a,hand(m,W+D*.0,D,normalize(cross(D,vec3(0,0,1))),1.02)); d=smin(d,a,.03);}
 float to=rc(p,vec3(0,.71,-.01),vec3(0,.50,.0),.112,.092); to=smin(to,rc(p,vec3(-.075,.765,-.01),vec3(.075,.765,-.01),.062,.062),.05); d=smin(d,to,.05);
 float l=1e3; for(int i=0;i<2;i++){float s=i==0?1.:-1.; float a=smin(rc(p,vec3(.058*s,.44,-.01),vec3(.058*s,.23,-.045),.058,.045),rc(p,vec3(.058*s,.23,-.045),vec3(.045*s,.080,-.010),.045,.034),.05); a=smin(a,ell(rotxy(p-vec3(.052*s,.016,-.050),-.22*s),vec3(.040,.062,.042)),.03); l=min(l,a);} d=smin(d,l,.03);
 vec2 r=vec2(d,22.); float a=atan(p.x,-p.z); float c=length(p.xz*vec2(1.,1.08))-.124-.040*smoothstep(.56,.26,p.y)-.010*sin(a*7.+1.); c=smax(c,abs(p.y-.400-.05*p.x-.012*sin(a*7.))-.150,.025); c=smin(c,rc(p,vec3(.110,.52,-.05),vec3(.165,.24,-.03),.028,.040),.03); if(c*.85<r.x) r=vec2(c*.85,20.);
 vec3 H=headOf(p); vec2 h=headD(H,0.,0.); h.x*=.190; if(h.x<r.x) r=h;
 float ta=atan(H.x,H.z),th=1e3,rr=length(H.xz-vec2(0,.10)); for(int k=0;k<3;k++){float o=float(k)*2.094; th=min(th,length(vec2(rr-1.09-.045*sin(ta*9.+o),H.y-.56-.060*cos(ta*9.+o)))-.034);} 
 float sp=(abs(fract(ta*2.2)-.5)); float up=step(.5,fract(ta*1.1))*2.-1.; th=min(th,length(vec2(sp*.50-.10*abs(H.y-.56),(rr-1.12)*.8))*.9+abs(H.y-.56-up*.09)*.30-.050); if(th*.16<r.x) r=vec2(th*.16,25.);
 r.x*=HS; return r;}
vec2 cross_(vec3 p){ p-=HP; p.y-=ground(HP.xz); float bd=length(p-vec3(0,2.2,0)); if(bd>3.4) return vec2(bd-2.9,42.); vec3 q=p; q.x+=.012*sin(p.y*5.); float g=.008*sin(p.x*60.+2.*sin(p.y*3.))+.02*(n3(p*vec3(9.,1.5,9.))-.5); 
 float d=box(q-vec3(0,1.78,.10),vec3(.125,1.98,.10))-.02+g*.5; float g2=.02*(n3(p*vec3(1.5,9.,9.))-.5); d=min(d,box(p-vec3(0,2.76,.07),vec3(1.36,.120,.095))-.02+g2);  
 d=smin(d,length((p-vec3(0,.0,.1))*vec3(1.,1.7,1.))-.42+.12*n3(p*5.),.12); return vec2(d*.85,42.);}
vec2 mapO(vec3 p){ vec2 r=vec2((p.y-ground(p.xz))*.7,3.); vec3 k=KP; k.y=ground(k.xz)-.02; vec3 q=p-k; q.xz=rot(-.42)*q.xz; vec2 h=vec2(1e3,10.); if(SEEN>.5){h=kidKneel(q/KS,.0); h.x*=KS;} if(h.x<r.x) r=h; h=cross_(p); if(h.x<r.x) r=h; return r;}
vec2 mapS(vec3 p){ return SEL.x==4?cross_(p):vec2((p.y-ground(p.xz))*.7,3.); }
//#common
//#face
float far(float x){return .026+.026*sin(x*5.+.6)+.014*sin(x*11.+2.)+.022*n2(vec2(x*9.,2.))+.010*n2(vec2(x*26.,5.));}
void sky(vec2 uv,out vec3 col,out vec2 fl){ float A=ASP; vec2 p=vec2(uv.x*A,uv.y),g=proj(HP+vec3(0,ground(HP.xz)+2.85,0));g.x*=A; vec2 d=(p-g)*vec2(1.,.92); float r=length(d),a=atan(d.y,d.x);
 // every stroke of the night runs in to one place: His shoulders
 float n=fbm(p*5.+3.),ph=a*3.+log(r+.03)*5.4+n*2.6,band=.5+.5*sin(ph),b2=.5+.5*sin(ph*2.3+n*6.); vec2 in_=-d/max(r,1e-4),tn=vec2(-d.y,d.x)/max(r,1e-4); fl=normalize(in_*.52+tn*.86);
 col=mix(hx(0x080828),hx(0x241a66),smoothstep(.15,.85,band)); col=mix(col,hx(0x2f5cc4),.90*smoothstep(.62,.95,band)*smoothstep(.12,.42,r)); col=mix(col,hx(0x7fb4f0),.55*smoothstep(.93,1.,band)*smoothstep(.16,.4,r)*smoothstep(.35,.6,n)); col=mix(col,hx(0x4a2a8c),.6*smoothstep(.6,.95,b2)); col=mix(col,hx(0x8a1c4a),.85*smoothstep(.34,.10,r)*smoothstep(.35,.8,b2)); col=mix(col,hx(0x0a0620),.55*smoothstep(.55,.15,band)*smoothstep(.75,.12,r));
 float gl=smoothstep(.155,.03,r+.012*(b2-.5)); col=mix(col,hx(0xd8542c),smoothstep(.0,.35,gl)*.9); col=mix(col,hx(0xffb63e),smoothstep(.30,.65,gl)); col=mix(col,hx(0xfff0b0),smoothstep(.62,.95,gl)); 
 // one thin line of morning, far off, where the house is
 float h=LENS.x-uv.y; float hz=smoothstep(.10,.0,h+.02*sin(uv.x*9.)); col=mix(col,hx(0x7a3a86),hz*.75); col=mix(col,hx(0xf08a5a),smoothstep(.055,.0,h)*.9); col=mix(col,hx(0xffd878),smoothstep(.026,-.005,h)); fl=normalize(mix(fl,vec2(1.,.05*sin(uv.x*20.)),smoothstep(.10,.02,h))); }
void main(){
 vec2 px=gl_FragCoord.xy+OFF,uv=vec2((px.x/RES.x-.5)*OV+.5,1.-px.y/RES.y); vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*ASP/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 vec3 m=SEL.x==1?vec3(0):march(ro,rd,70.); if(m.z<.5){vec3 c;vec2 f;sky(uv,c,f);float A=ASP,x=(uv.x-.5)*A,y=LENS.x-uv.y,mm=0.; float hl=far(x); if(y<hl){c=mix(hx(0x2a1a54),hx(0x9a4a78),smoothstep(hl-.035,hl,y));f=vec2(1,0);mm=2.;} 
   vec2 q=vec2(x-(PORT>.5?.17:.46),y-(far(PORT>.5?.17:.46)-.004))/ (PORT>.5?.026:.034); float hs=max(abs(q.x)-.32,abs(q.y-.8)-.85); hs=min(hs,max(abs(q.x)-1.15,abs(q.y-.35)-.42)); hs=min(hs,max(abs(abs(q.x)-.95)-.2,abs(q.y-.6)-.65)); hs=min(hs,max(abs(q.x)*2.4+q.y-2.9,1.6-q.y)); hs=min(hs,max(abs(abs(q.x)-.95)*2.4+q.y-1.72,1.0-q.y)); if(hs<0.&&SEL.x<2){ bool rf=q.y>1.62||(abs(q.x)>.70&&q.y>1.02); c=rf?hx(0xe8642e):hx(0xffdf86); if(length(vec2(q.x,(q.y-.2)*.7))<.17||length(q-vec2(0,1.2))<.09||length(vec2(abs(q.x)-.95,q.y-.55))<.09) c=hx(0xfffff0); o0=vec4(c,rf?31.:30.); o1=vec4(FIGv(0.,1.),900.,.5); return; } else if(mm<1.) c=mix(c,hx(0xffd070),.8*exp(-hs*.9));
   o0=vec4(c,SEL.x>1?-1.:mm);o1=vec4(f,1000.,.5);return;}
 float t=m.x,mt=m.y; vec3 p=ro+rd*t,n=nrm(p,.0012*t+.0004),dn=normalize(vec3(0,-1,0)+n*n.y),tg=dn,c; float nn=n3(p*2.3); SEEN=1.;
 vec3 L=HP+vec3(0,ground(HP.xz)+2.4,-.55)-p; float dl=length(L); L/=dl; float sh=shadow(p+n*.02,L,dl-.35,8.),A0=ao(p,n);
 float key=max((dot(n,L)+.12)/1.12,0.)*mix(.15,1.,sh)/(1.+.085*dl*dl); float v=.09*A0+.05*max(n.y,0.)+1.55*key, rim=pow(1.-max(dot(n,-rd),0.),1.6)*max(dot(n,L)+.75,0.)*sh*1.3;
 if(mt==25.){ c=clean(.5+.4*n.y,hx(0x1e0e1c),hx(0x3a2020),hx(0x5a3a28),hx(0x9a6a3c)); v=.9; }
 else if(mt>=20.&&mt<25.){ c=figCol(mt,p,n,rd,0.,2.); tg=figFlow(mt,p,n,rd,dn); {vec3 hp=himSpace(p);hp.x=abs(hp.x);float nl=length(hp.xy-vec2(.545,.922));if(mt==22.&&nl<.0155){c=vec3(.42,.08,.12);mt=26.;}} v=.9; if(abs(p.x)>.24&&mt==22.&&p.y>HP.y+ground(HP.xz)+2.3) tg=normalize(vec3(1.,.38*sign(p.x),0.)); }
 else if(mt==10.||mt==11.) { c=kidCol2(mt,p,n,rd,L,sh,.26); tg=kidFlow(mt,p,n,rd,dn,KP+vec3(0,ground(KP.xz)+.60*KS,0),.235*KS); }
 else if(mt==42.){ c=ramp(v*.75+.10*(nn-.5)+.05,0x120a26,0x3a1c3c,0x7a3f34,0xc8803e,0xffd680); tg=abs(p.y-HP.y-ground(HP.xz)-2.76)<.16&&abs(p.x)>.15?vec3(1,0,0):vec3(0,1,0); }
 else { float st=n3(p*vec3(1.,3.,1.)*1.2); c=ramp(v*.92+.14*(st-.5),0x0b0a30,0x2c205c,0x7a4468,0xe08e50,0xffe29a); float ck=crack(p.xz)*smoothstep(-3.,0.,p.z); c=mix(c,hx(0xff9a34),ck*.75*smoothstep(-2.,1.5,p.z)); 
   float g=(1.-smoothstep(.30,.75,length((p.xz-KP.xz-vec2(.05,-.05))*vec2(.62,1.))+.35*(nn-.5))); if(g>.4){ c=ramp(v*.95+.12,0x0b2250,0x0f4a5c,0x2f8a45,0xb9c93c,0xffe88a); mt=1.; } tg=normalize(cross(n,vec3(.3*sin(p.x*2.),0,1.))); }
 vec2 fo=flowOf(p,tg,t); OUT(c,mt,fo,t,v,n) }
