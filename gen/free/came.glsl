// "HE CAME DOWN INTO THE DARK HIMSELF" (Luke 19:10) — the bottom of the pit, and the whole way down is lit by where He walked.
uniform float PORT;
const vec3 HP=vec3(.50,0.,1.05), KP=vec3(-.52,0.,.30); const float HR=.62;
const vec3 W0=vec3(.5,13.2,16.2),W1=vec3(-2.9,10.6,15.3),W2=vec3(3.0,8.0,14.0),W3=vec3(-2.9,5.5,12.2),W4=vec3(2.8,3.1,10.0),W5=vec3(-1.7,1.0,7.0),W6=vec3(.5,.0,2.9);
float seg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;return length((pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))*vec3(1.,1.,.55));}
float trail(vec3 p){return min(min(min(seg(p,W0,W1),seg(p,W1,W2)),min(seg(p,W2,W3),seg(p,W3,W4))),min(seg(p,W4,W5),seg(p,W5,W6)));}
float floorY(vec2 p){return .05*(n2(p*1.7)-.5)+.07*max(length(p-vec2(0.,.6))-2.,0.)*(.6+.8*n2(p*.7));}
float rockN(vec3 p){vec3 q=p*vec3(.55,.30,.55);float a=n3(q)*1.3+n3(q*2.3+4.)*.6+n3(q*5.1)*.26;a+=.22*abs(fract(p.y*.42+n3(p*.6)*1.2)-.5);return a;}
vec2 rock(vec3 p){ float wd=mix(PORT>.5?2.5:4.3,PORT>.5?1.9:3.4,smoothstep(0.,9.,p.z))+.13*max(p.y,0.)+(PORT>.5?0.:.05*p.y); 
 float side=wd-abs(p.x-.35*sin(p.y*.30+p.z*.2)); float back=(18.5-.62*max(12.-p.y,0.)*.95)-p.z+max(p.y-19.,0.)*.8; // the end wall leans back as it climbs
 back=16.6-.50*max(13.2-p.y,0.)-p.z; float top=13.2+.9*sin(p.x*1.1)+1.2*max(abs(p.x)-1.6,0.); if(p.y>top)back+=(p.y-top)*1.6; side+=max(p.y-9.,0.)*.12;
 float r=smin(side,back,2.2)-1.55*(rockN(p)-1.0);
 float tr=trail(p); r=smin(r,max(tr-.62,abs(1.)*0.+ (p.y-9e3))+.18*n3(p*3.),.55);          // the ledge the path stands on
 return vec2(min(r,1.4)*.62,50.);}
float ledgeTop(vec3 p){return 0.;}
vec2 him(vec3 p){
 p-=HP; float bd=length(p-vec3(0,.7,.1)); if(bd>1.9) return vec2(bd-1.55,20.); p.xz=rot(-HR)*p.xz;
 float a=atan(p.x,-p.z);
 // kneeling: one knee up, the robe pooled round Him, leaning all the way over to the child
 float d=rc(p,vec3(0,1.12,-.24),vec3(0,.66,.10),.200,.185); d=smin(d,rc(p,vec3(-.13,1.19,-.24),vec3(.13,1.19,-.24),.10,.10),.10);
 float yy=clamp((.72-p.y)/.68,0.,1.); float sk=length((p.xz-vec2(.02,.14-.06*yy))*vec2(1.,.92))-mix(.18,.62,pow(yy,1.15))-(.055*sin(a*8.+1.4*sin(p.y*5.))+.022*sin(a*17.))*smoothstep(.05,.6,yy); sk=max(sk,p.y-.75);
 sk=smin(sk,rc(p,vec3(.14,.62,.0),vec3(.30,.56,-.36),.16,.135),.10); sk=smin(sk,rc(p,vec3(.30,.56,-.36),vec3(.31,.12,-.34),.135,.17),.08);
 d=smin(d,sk,.08);
 for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 m=vec3(p.x*s,p.yz); vec3 S=vec3(.19,1.20,-.24),E=vec3(.43,.98,-.46),W=vec3(.33,.80,-.74);
  float sl=smin(rc(m,S,E,.118,.110),rc(m,E,W,.110,.125),.06); vec3 w=m; w.x+=.04*sin(m.y*12.+m.z*8.);
  sl=smin(sl,tri(w,E,W,vec3(.44,.42,-.46))-.030,.09)+.014*sin((m.x+m.y*.4-m.z)*26.); d=smin(d,sl,.07);}
 vec2 r=vec2(d*.72,20.);
 vec3 w=p; w.x+=.04*sin(p.y*9.); float mr=mix(.27,.86,pow(clamp((1.24-p.y)/1.2,0.,1.),1.3)); float c=length((w.xz-vec2(0.,.16))*vec2(1.,1.05))-mr-.05*sin(a*7.+2.); c=max(abs(c)-.03,p.y-1.25+1.1*max(abs(p.x)-.15,0.)-.35*smoothstep(.25,.6,abs(p.x))); c=max(c,-(w.z-.02+.12*p.y)); c=smin(c,rc(p,vec3(-.20,1.265,-.16),vec3(.20,1.265,-.16),.075,.075)+.015,.07);
 if(c*.6<r.x) r=vec2(c*.6,21.);
 float hn=1e3; for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 m=vec3(p.x*s,p.yz); vec3 W=vec3(.32,.785,-.77),D=normalize(vec3(-.18,-.16,-.75)); hn=min(hn,cap(m,W-D*.1,W,.036)); hn=smin(hn,ell(m-W-D*.06,vec3(.052,.046,.06)),.03);
  for(int k=0;k<4;k++){float f=float(k)-1.5; hn=smin(hn,cap(m,W+D*.09+vec3(f*.026,.0,0),W+D*.21+vec3(f*.036,.02,0),.0165),.016);} hn=smin(hn,cap(m,W+vec3(-.03,.03,0),W+D*.12+vec3(-.065,.06,0),.018),.02);}
 if(hn<r.x) r=vec2(hn,22.);
 vec3 H=p-vec3(-.03,1.50,-.46); H.xy=rot(.14)*H.xy; H.yz=rot(-.24)*H.yz; H/=1.10;
 float hd=ell(H,vec3(.100,.142,.122)); hd=smin(hd,cap(H,vec3(0,.02,-.115),vec3(0,-.035,-.142),.013),.02); hd=smin(hd,cap(H,vec3(-.05,.038,-.108),vec3(.05,.038,-.108),.012),.02);
 hd=smin(hd,cap(p,vec3(0,1.24,-.24),vec3(0,1.42,-.40),.07),.05); if(hd<r.x) r=vec2(hd,22.);
 float hair=ell(H-vec3(0,.045,.05),vec3(.130,.142,.137)); hair=max(hair,-ell(H-vec3(0,-.04,-.15),vec3(.088,.132,.13))); vec3 hw=H; hw.x+=.018*sin(H.y*24.);
 for(int i=0;i<2;i++){float s=i==0?1.:-1.; hair=smin(hair,rc(vec3(hw.x*s,hw.yz),vec3(.10,.02,.04),vec3(.145,-.24,.06),.060,.030),.06);}
 float brd=smin(ell(H-vec3(0,-.118,-.088),vec3(.074,.078,.060)),rc(H,vec3(0,-.15,-.095),vec3(.01,-.27,-.07),.048,.012),.05); brd=max(brd,-ell(H-vec3(0,-.083,-.150),vec3(.03,.010,.03)));
 hair=min(hair,brd)+.005*sin(H.y*60.+H.x*50.); if(hair*.8<r.x) r=vec2(hair*.8,23.);
 return r;}
vec2 mapO(vec3 p){ vec2 r=vec2((p.y-floorY(p.xz))*.8,1.),q; {vec3 k=p-KP; k.xz=rot(-.72)*k.xz; q=kidDown(k,.85);} if(q.x<r.x) r=q; q=rock(p); if(q.x<r.x) r=q; return r;}
//#common
void sky(vec2 uv,out vec3 col,out vec2 fl){ float A=RES.x/RES.y; vec2 p=vec2(uv.x*A,uv.y),g=proj(W0+vec3(.1,1.2,0));g.x*=A; vec2 d=p-g; float r=length(d); vec2 tn=vec2(-d.y,d.x)/max(r,1e-4);
 float a=atan(d.y,d.x),n=fbm(p*7.),band=.5+.5*sin(r*95.+a*2.+n*5.); fl=normalize(tn+.35*d/max(r,1e-4)*sin(a*3.+n*4.)+1e-5); float v=1.-smoothstep(.0,PORT>.5?.20:.34,r+.03*(n-.5));
 col=mix(hx(0x141a5e),hx(0x2a4cc0),smoothstep(.0,.35,v)); col=mix(col,hx(0x4fa8e0),smoothstep(.30,.55,v)); col=mix(col,hx(0xffc870),smoothstep(.55,.75,v)); col=mix(col,hx(0xfff6cc),smoothstep(.76,.95,v)); col=mix(col,hx(0x6f86e8),.4*band*smoothstep(.6,.1,v)); 
 for(int i=0;i<14;i++){float f=float(i);vec2 c=g+vec2((h11(f*3.1+.7)-.5)*(PORT>.5?.5:1.4),(h11(f*5.3+2.)-.55)*.26);float R=.006+.009*h11(f+9.);float q=length(p-c);if(length(c-g)>.08)col=mix(col,mix(hx(0x9fd8ff),hx(0xfffbe0),smoothstep(R,R*.4,q)),smoothstep(R*2.2,R*.5,q));}}
void main(){
 vec2 px=gl_FragCoord.xy+OFF,uv=vec2(px.x/RES.x,1.-px.y/RES.y); vec3 rd=normalize(vec3((uv.x-.5+LENS.y)*RES.x/RES.y/CAM.w,(LENS.x-uv.y)/CAM.w,1.)),ro=CAM.xyz;
 vec3 m=march(ro,rd,60.); if(m.z<.5){vec3 c;vec2 f;sky(uv,c,f);o0=vec4(c,0.);o1=vec4(f,1000.,.5);return;}
 float t=m.x,mt=m.y; vec3 p=ro+rd*t,n=nrm(p,.0012*t+.0004),dn=normalize(vec3(0,-1,0)+n*n.y),tg=dn,c; float nn=n3(p*2.3);
 vec3 L=HP+vec3(0,1.0,-.35)-p; float dl=length(L); L/=dl; float sh=shadow(p+n*.02,L,dl-.3,8.),A0=ao(p,n);
 float key=max((dot(n,L)+.15)/1.15,0.)*mix(.25,1.,sh)/(1.+.075*dl*dl); float tr=trail(p); float tl=exp(-max(tr-.62,0.)*1.15)*(.40+.60*max(n.y,0.)+.12*nn);
 vec3 T=vec3(0,1,0); float skyL=max(dot(n,normalize(vec3(-.35*sign(p.x),.75,-.1))),0.)*(.30+.70*smoothstep(2.,14.,p.y)); float ed=clamp(1.-map(p+n*.35).x/.22,0.,1.);
 float v=.10*A0+.08*max(n.y,0.)+1.15*key+.62*tl*smoothstep(2.5,4.5,p.z)+.34*skyL*(1.-.6*ed)-.05*ed, rim=pow(1.-max(dot(n,-rd),0.),1.6)*max(dot(n,L)+.75,0.)*sh*1.5;
 if(mt>=20.&&mt<24.) { c=himCol(mt,p,n,rd); if(mt==21.) tg=normalize(vec3(p.x*.5,-1.,0)); v=.9; }
 else if(mt==10.||mt==11.) c=kidCol(mt,p,n,v,rim);
 else if(mt==1.){ float g=1.-smoothstep(1.0,2.6,length((p.xz-HP.xz)*vec2(1.,.8))+.5*(nn-.5)); vec3 st=ramp(v*.95+.10*(nn-.5),0x10103c,0x33265e,0x8a4f6a,0xe89a58,0xffe6a0),gr=ramp(v*.86+.05,0x0b2250,0x0f4a5c,0x2f8a45,0xb9c93c,0xffe88a); c=mix(st,gr,g); if(g<.35) mt=3.; tg=normalize(vec3(1.,0,.35*sin(p.x*2.))); }
 else { float st=.5+.5*sin(p.y*3.3+n3(p*.9)*7.); float h2=n3(p*.35+9.); vec3 cold=ramp(v*1.10-.03+.13*(st-.5)+.10*(nn-.5),0x090a30,0x26227a,h2>.5?0x3568b8:0x6a44b0,0xd98a6a,0xffdc90); c=cold; 
   float w=(1.-smoothstep(.74,.95,tr+.14*(nn-.5)))*smoothstep(.10,.40,n.y); if(w>0.&&p.z>2.6){ c=mix(c,mix(hx(0xffb440),hx(0xfff3c0),nn),w); if(w>.5) mt=51.; }
   tg=normalize(cross(n,normalize(vec3(.2,1.,.25)))+dn*(.9*st)); if(mt==51.) tg=normalize(cross(n,vec3(0,0,1))); }
 o0=vec4(c,mt); o1=vec4(flowOf(p,tg,t),t,v); }
