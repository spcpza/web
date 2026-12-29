float SEEN=0.; // 1 while shadows are traced: the figures are there for the light, not for the eye
// "HE CAME DOWN INTO THE DARK HIMSELF" (Luke 19:10) — the bottom of the pit, and the whole way down is lit by where He walked.
uniform float PORT;
const vec3 HP=vec3(.50,0.,1.05), KP=vec3(-.52,0.,.30); const float HR0=-.42;
// the way down, corner by corner (tall picture : wide picture). scenes.js walks Him along the same corners (WAY10): change both
#define W0 (PORT>.5?vec3(0.5,13.2,16.2):vec3(0.5,13.2,16.2))
#define W1 (PORT>.5?vec3(-2.3,10.2,15.0):vec3(-2.9,10.6,15.3))
#define W2 (PORT>.5?vec3(2.0,7.6,13.4):vec3(3.0,8.0,14.0))
#define W3 (PORT>.5?vec3(-1.75,5.0,11.4):vec3(-2.9,5.5,12.2))
#define W4 (PORT>.5?vec3(1.75,2.8,8.9):vec3(2.8,3.1,10.0))
#define W5 (PORT>.5?vec3(0.05,0.95,5.9):vec3(0.3,0.95,6.5))
#define W6 (PORT>.5?vec3(1.05,0.0,2.9):vec3(1.3,0.0,2.9))
float seg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;return length((pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))*vec3(1.,1.,.55));}
float trail(vec3 p){return min(min(min(seg(p,W0,W1),seg(p,W1,W2)),min(seg(p,W2,W3),seg(p,W3,W4))),min(seg(p,W4,W5),seg(p,W5,W6)));}
// the same way as a thing of stone: under it the rock goes down into the wall, so that it is a ledge and not a log; over it there is room to walk
float segD(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a,q=pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.);q.y*=q.y<0.?.22:1.;return length(q*vec3(1.,1.,.8));}
float ledge(vec3 p){return min(min(min(segD(p,W0,W1),segD(p,W1,W2)),min(segD(p,W2,W3),segD(p,W3,W4))),min(segD(p,W4,W5),segD(p,W5,W6)));}
float floorY(vec2 p){return .05*(n2(p*1.7)-.5)+.07*max(length(p-vec2(0.,.6))-2.,0.)*(.6+.8*n2(p*.7));}
float rockN(vec3 p){vec3 q=p*vec3(.55,.30,.55);float a=n3(q)*1.3+n3(q*2.3+4.)*.6+n3(q*5.1)*.26;a+=.22*abs(fract(p.y*.42+n3(p*.6)*1.2)-.5);return a;}
vec2 rock(vec3 p){ float wd=mix(PORT>.5?2.5:4.3,PORT>.5?1.9:3.4,smoothstep(0.,9.,p.z))+.13*max(p.y,0.)+(PORT>.5?0.:.05*p.y); 
 float side=wd-abs(p.x-.35*sin(p.y*.30+p.z*.2)); float back=(18.5-.62*max(12.-p.y,0.)*.95)-p.z+max(p.y-19.,0.)*.8; // the end wall leans back as it climbs
 back=16.6-.50*max(13.2-p.y,0.)-p.z; float top=13.2+.9*sin(p.x*1.1)+1.2*max(abs(p.x)-1.6,0.); if(p.y>top)back+=(p.y-top)*1.6; side+=max(p.y-9.,0.)*.12;
 float r=smin(side,back,2.2)-1.55*(rockN(p)-1.0);
 r=smax(r,1.25-trail(p-vec3(0.,1.55,-.5)),.5); r=smin(r,ledge(p)-mix(.50,.30,smoothstep(6.,2.8,p.z))+.16*n3(p*3.),mix(.35,.9,smoothstep(6.,2.8,p.z)));          // the ledge the path stands on
 return vec2(min(r,1.4)*.62,50.);}
float ledgeTop(vec3 p){return 0.;}
const float HS=1.62, KS=1.30;
vec3 himSpace(vec3 p){ p-=HP; p.xz=rot(HR0)*p.xz; return p/HS; }
vec3 headOf(vec3 q){ vec3 H=q-vec3(-.01,.735,-.15); H.xy=rot(.12)*H.xy; H.yz=rot(-.20)*H.yz; return H/.200; }
vec3 headC(){ vec3 q=vec3(-.01,.735,-.15)*HS; q.xz=rot(-HR0)*q.xz; return q+HP; }
vec3 headSpace(vec3 p){ return headOf(himSpace(p)); }
vec2 him(vec3 p0){ float bd=length(p0-HP-vec3(0,.7,.1)); if(bd>1.9) return vec2(bd-1.5,20.); vec3 p=himSpace(p0); float a=atan(p.x,-p.z);
 float yy=clamp((.55-p.y)/.53,0.,1.); vec2 ax=p.xz-vec2(0.,-.03+.09*yy); float d=length(ax)-mix(.120,.285,pow(yy,.8))-(.016*sin(a*7.)+.005*sin(a*15.))*smoothstep(.2,1.,yy); d=smax(d,p.y-.565,.05); d=smax(d,.02-p.y,.03); d=smin(d,ell(p-vec3(0,.085,.02),vec3(.36,.095,.33)),.07); d=smin(d,ell(p-vec3(.15,.20,-.17),vec3(.135,.155,.15)),.09);
 float hn=1e3; for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 m=vec3(p.x*s,p.yz); vec3 S=vec3(.115,.495,-.05),E=vec3(.235,.395,-.17),W=vec3(.185,.335,-.345),D=normalize(W-E);
  float sl=smin(rc(m,S,E,.080,.088),rc(m,E,W,.088,.098),.04); sl=smax(sl,dot(m-W,D)-.006,.014); sl=smax(sl,-(length(m-W-D*.05)-.074),.012); d=smin(d,sl,.045); hn=min(hn,min(hand(m,W+D*.03,D,vec3(1,0,0)*.0+normalize(vec3(-1.,.35,0.)),1.08),cap(m,W-D*.08,W+D*.05,.042))); }
 vec2 r=vec2(d*.8,20.); float sash; { float bd2=smin(length(ax)-mix(.120,.285,pow(yy,.8)),ell(p-vec3(.15,.20,-.17),vec3(.135,.155,.15)),.09); sash=smax(bd2-.014,abs(p.y-.385)-.026,.010); sash=min(sash,smax(smax(d-.014,abs(p.y-.385)-.026,.010),abs(p.x+.055)-.095,.01)); if(p.z<.05){ float tl=min(rc(vec3(p.xy,0.),vec3(-.030,.385,0),vec3(-.080,.180,0),.019,.032),rc(vec3(p.xy,0.),vec3(-.020,.385,0),vec3(.012,.165,0),.019,.030)); tl=min(tl,length(p.xy-vec2(-.025,.387))-.034); sash=min(sash,smax(bd2-.022,tl,.012)); } } if(sash<r.x) r=vec2(sash*.8,24.);
 float my=clamp((.60-p.y)/.58,0.,1.); float c=length((p.xz-vec2(0.,.05+.05*my))*vec2(1.,1.))-mix(.165,.43,pow(my,1.05))-.016*sin(a*7.+2.)*my; c=smax(abs(c)-.022,p.y-.60,.03); c=smax(c,-(p.z+.03+.17*my),.03); c=smax(c,.015-p.y,.02); c=smin(c,rc(p,vec3(-.115,.565,.01),vec3(.115,.565,.01),.070,.070),.05); if(c*.75<r.x) r=vec2(c*.75,21.);
 if(hn<r.x) r=vec2(hn,22.); vec2 h=headD(headOf(p),0.,0.); h.x*=.200; if(h.x<r.x) r=h; r.x*=HS; return r;}
vec2 mapO(vec3 p){ vec2 r=vec2((p.y-floorY(p.xz))*.8,1.),q; {vec3 k=p-KP; k.xz=rot(-.72)*k.xz; if(SEEN>.5){q=kidKneel(k/KS,1.); q.x*=KS;} else q=vec2(1e3,10.);} if(q.x<r.x) r=q; q=rock(p); if(q.x<r.x) r=q; return r;}
vec2 mapS(vec3 p){ return mapO(p); }
//#common
//#face
void sky(vec2 uv,out vec3 col,out vec2 fl){ float A=ASP; vec2 p=vec2(uv.x*A,uv.y),g=proj(W0+vec3(.1,1.2,0));g.x*=A; vec2 d=p-g; float r=length(d); vec2 tn=vec2(-d.y,d.x)/max(r,1e-4);
 float a=atan(d.y,d.x),n=fbm(p*7.),band=.5+.5*sin(r*95.+a*2.+n*5.); fl=normalize(tn+.35*d/max(r,1e-4)*sin(a*3.+n*4.)+1e-5); float v=1.-smoothstep(.0,PORT>.5?.20:.34,r+.03*(n-.5));
 col=mix(hx(0x141a5e),hx(0x2a4cc0),smoothstep(.0,.35,v)); col=mix(col,hx(0x4fa8e0),smoothstep(.30,.55,v)); col=mix(col,hx(0xffc870),smoothstep(.55,.75,v)); col=mix(col,hx(0xfff6cc),smoothstep(.76,.95,v)); col=mix(col,hx(0x6f86e8),.4*band*smoothstep(.6,.1,v)); 
 for(int i=0;i<14;i++){float f=float(i);vec2 c=g+vec2((h11(f*3.1+.7)-.5)*(PORT>.5?.5:1.4),(h11(f*5.3+2.)-.55)*.26);float R=.006+.009*h11(f+9.);float q=length(p-c);if(length(c-g)>.08)col=mix(col,mix(hx(0x9fd8ff),hx(0xfffbe0),smoothstep(R,R*.4,q)),smoothstep(R*2.2,R*.5,q));}}
void main(){
 vec2 px=gl_FragCoord.xy+OFF,uv=vec2((px.x/RES.x-.5)*OV+.5,1.-px.y/RES.y); vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*ASP/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 vec3 m=SEL.x==1?vec3(0):march(ro,rd,60.); if(m.z<.5){vec3 c;vec2 f;sky(uv,c,f);o0=vec4(c,SEL.x>1?-1.:0.);o1=vec4(f,1000.,.5);return;}
 float t=m.x,mt=m.y; vec3 p=ro+rd*t,n=nrm(p,.0012*t+.0004),dn=normalize(vec3(0,-1,0)+n*n.y),tg=dn,c; float nn=n3(p*2.3); SEEN=1.;
 vec3 L=HP+vec3(0,1.0,-.35)-p; float dl=length(L); L/=dl; float sh=shadow(p+n*.02,L,dl-.3,8.),A0=ao(p,n); if(PORT>.5&&p.x>0.&&p.z<2.5) sh=mix(sh,.75,smoothstep(1.6,2.2,p.x)); 
 float key=max((dot(n,L)+.15)/1.15,0.)*mix(.25,1.,sh)/(1.+.075*dl*dl); float tr=trail(p); float tl=exp(-max(tr-.62,0.)*1.15)*(.40+.60*max(n.y,0.)+.12*nn);
 vec3 T=vec3(0,1,0); float skyL=max(dot(n,normalize(vec3(-.35*sign(p.x),.75,-.1))),0.)*(.30+.70*smoothstep(2.,14.,p.y)); float ed=clamp(1.-map(p+n*.35).x/.22,0.,1.);
 float v=.10*A0+.08*max(n.y,0.)+1.15*key+.62*tl*smoothstep(2.5,4.5,p.z)+.34*skyL*(1.-.6*ed)-.05*ed, rim=pow(1.-max(dot(n,-rd),0.),1.6)*max(dot(n,L)+.75,0.)*sh*1.5; if(PORT>.5&&p.z<2.6) v=mix(v,max(v,.93-.12*max(p.y,0.)+.16*(nn-.5)),smoothstep(1.1,1.7,p.x)*smoothstep(2.6,1.6,p.z));
 if(mt>=20.&&mt<25.) { c=figCol(mt,p,n,rd,0.,1.); tg=figFlow(mt,p,n,rd,dn); v=.9; }
 else if(mt==10.||mt==11.) { c=kidCol2(mt,p,n,rd,L,sh,.10); tg=kidFlow(mt,p,n,rd,dn,KP+vec3(0,.60*KS,0),.235*KS); }
 else if(mt==1.){ float g=1.-smoothstep(1.0,2.6,length((p.xz-HP.xz)*vec2(1.,.8))+.5*(nn-.5)); vec3 st=ramp(v*.95+.10*(nn-.5),0x10103c,0x33265e,0x8a4f6a,0xe89a58,0xffe6a0); st=mix(st,mix(hx(0xffb440),hx(0xfff3c0),nn),.85*(1.-smoothstep(.55,1.1,length(vec2(1.,.6)*(p.xz-W6.xz-(HP.xz-W6.xz)*clamp((p.z-W6.z)/(HP.z-W6.z),0.,1.)))+.4*(nn-.5)))); vec3 _d=vec3(0),gr=ramp(v*.86+.05,0x0b2250,0x0f4a5c,0x2f8a45,0xb9c93c,0xffe88a); c=mix(st,gr,g); if(g<.35) mt=3.; tg=normalize(vec3(1.,0,.35*sin(p.x*2.))); }
 else { float st=.5+.5*sin(p.y*3.3+n3(p*.9)*7.); float h2=n3(p*.35+9.); vec3 cold=ramp(v*1.10-.03+.13*(st-.5)+.10*(nn-.5),0x090a30,0x26227a,h2>.5?0x3568b8:0x6a44b0,0xd98a6a,0xffdc90); c=cold; 
   float tw=mix(.46,.70,smoothstep(12.,4.,p.z)),w=(1.-smoothstep(tw,tw+.20,tr+.30*(nn-.5)+.16*(n3(p*6.)-.5)))*mix(.55,1.,smoothstep(-.1,.35,n.y)); if(w>0.&&p.z>2.6){ c=mix(c,mix(mix(hx(0xc9683a),hx(0xffb440),smoothstep(-.05,.45,n.y+.3*(nn-.5))),hx(0xfff3c0),smoothstep(.35,.95,nn*.7+.4*n.y)),w); if(w>.5) mt=51.; }
   tg=normalize(cross(n,normalize(vec3(.2,1.,.25)))+dn*(.9*st)); if(mt==51.) tg=normalize(cross(n,vec3(0,0,1))); }
 vec2 fo=flowOf(p,tg,t); OUT(c,mt,fo,t,v,n) }
