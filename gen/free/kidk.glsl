// the child, down on the ground, seen from behind. arm: 0 = hands in the lap, 1 = both hands held up to Him
vec2 kidDown(vec3 p,float arm){
 float bd=length(p-vec3(0,.5,0)); if(bd>1.2) return vec2(bd-.95,10.);
 p/=1.12; float a=atan(p.x,-p.z);
 float yy=clamp((.50-p.y)/.46,0.,1.); vec3 q=p; q.z+=.05*yy;
 float d=length(q.xz*vec2(1.,.92))-mix(.14,.40,pow(yy,1.25))-(.030*sin(a*7.+.8+1.6*sin(p.y*6.))+.014*sin(a*15.))*smoothstep(.05,.7,yy); d=max(d,p.y-.53); d=smin(d,ell(p-vec3(0,.05,-.03),vec3(.46+.04*sin(a*6.),.07,.44)),.09);
 d=smin(d,ell(p-vec3(0,.47,.0),vec3(.165,.09,.14)),.07);
 float s=1e3;
 for(int i=0;i<2;i++){ float g=i==0?1.:-1.; vec3 m=vec3(p.x*g,p.yz); vec3 E=mix(vec3(.24,.32,.10),vec3(.27,.46,.14),arm),W=mix(vec3(.10,.24,.26),vec3(.30,.66,.34),arm); vec3 D=normalize(W-E);
  float sl=smin(rc(m,vec3(.10,.47,.02),E,.07,.078),rc(m,E,W,.078,.088),.05)+.007*sin(m.x*46.+m.y*30.); sl=max(sl,dot(m-W,D)-.01); d=smin(d,sl,.05);
  s=min(s,cap(m,W-D*.04,W+D*.03,.034)); s=smin(s,sph(m-W-D*.06,.044),.02); vec3 U=normalize(cross(D,vec3(0,0,1))); for(int k=0;k<4;k++){float f=float(k)-1.5; s=smin(s,cap(m,W+D*.08+U*f*.022,W+D*(.148-abs(f)*.008)+U*f*.036,.0145),.014);} }
 vec3 h=p-vec3(.0,.735,.02); h.yz=rot(.30*arm-.16*(1.-arm))*h.yz; h.xy=rot(-.10)*h.xy;
 float hd=ell(h,vec3(.215,.228,.225)); hd=smin(hd,rc(h,vec3(0,.10,-.06),vec3(.03,.265,-.19),.14,.022),.12); hd=smin(hd,ell(h-vec3(0,-.18,-.05),vec3(.18,.08,.15)),.07);
 hd=max(hd,-ell(h-vec3(0,-.03,.2),vec3(.165,.18,.16))); hd+=.014*sin(h.y*34.+abs(h.x)*26.)*smoothstep(.0,-.16,h.y); d=min(d,hd);
 s=min(s,ell(h-vec3(0,-.01,.05),vec3(.165,.18,.165)));
 return s<d*.75?vec2(s*1.12,11.):vec2(d*.75*1.12,10.);}
