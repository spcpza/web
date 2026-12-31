// ── the figures (Dec 26, Fred: "a bit unpolished, make the characters more chibi") ──
// Measured off his own cast: the head is 2/5 of the height, limbs are short and thick, shapes are round and clean.
vec3 G_h; // head space of the last figure whose head was measured (|H| ~ 1 on the face), for the drawn face
float hand(vec3 m,vec3 W,vec3 D,vec3 U,float s){ // a round palm, four soft fingers fanned open, a thumb
 float d=ell2(m-W-D*.050*s,.055*s); for(int k=0;k<4;k++){float f=float(k)-1.5; vec3 F=normalize(D+U*f*.27); d=smin(d,rc(m,W+D*.070*s+U*f*.026*s,W+D*.060*s+U*f*.024*s+F*(.128-abs(f+.3)*.016)*s,.0205*s,.0155*s),.006*s);}
 vec3 T=normalize(D*.55+U); return smin(d,rc(m,W+D*.03*s+U*.030*s,W+D*.028*s+T*.105*s,.024*s,.018*s),.014*s);}
float hoodD(vec3 h,out float seam){ // the big soft hood
 float d=ell(h,vec3(.232,.236,.226)); d=smin(d,ell(h-vec3(0,.115,.0),vec3(.138,.185,.150)),.12); d=smin(d,ell(h-vec3(0,-.165,-.01),vec3(.205,.072,.180)),.06);
 d=max(d,-ell(h-vec3(0,-.03,.24),vec3(.165,.185,.17))); seam=abs(h.x); return d+.004*(1.-smoothstep(.0,.008,seam));}
// one height unit = the child standing
vec2 kidStand(vec3 p){ float bd=length(p-vec3(0,.52,0)); if(bd>1.1) return vec2(bd-.85,10.);
 float yy=clamp((.60-p.y)/.42,0.,1.),a=atan(p.x,-p.z); float d=length(p.xz*vec2(1.,1.10))-mix(.118,.222,pow(yy,.85))-.007*sin(a*6.+1.)*yy; d=smax(d,.175+.008*sin(a*3.)-p.y,.03); d=smax(d,p.y-.62,.05); d=min(d,1e3);
 float s=1e3;
 for(int i=0;i<2;i++){ float g=i==0?1.:-1.; vec3 m=vec3(p.x*g,p.yz); vec3 S=vec3(.105,.545,.01),W=i==0?vec3(.318,.700,.10):vec3(.335,.560,.11),D=normalize(W-S);
  float sl=rc(m,S,W,.066,.079); sl=smax(sl,dot(m-W,D)-.004,.012); d=smin(d,sl,.035); s=min(s,hand(m,W+D*.0,D,normalize(cross(D,vec3(0,0,1))),1.));
  vec3 F=i==0?vec3(.092,.03,.01):vec3(.092,.045,-.04); s=min(s,smin(cap(m,vec3(.088,.22,.0),F+vec3(0,.03,0),.056),ell(m-F-vec3(0,.012,.03),vec3(.064,.044,.092)),.03)); }
 float sm; float h=hoodD(p-vec3(0,.775,0),sm); d=min(d,h); return s<d?vec2(s,11.):vec2(d*.85,10.);}
vec2 kidKneel(vec3 p,float arm){ float bd=length(p-vec3(0,.38,0)); if(bd>1.) return vec2(bd-.8,10.);
 float a=atan(p.x,-p.z),yy=clamp((.42-p.y)/.40,0.,1.); float d=length(p.xz*vec2(1.,1.05))-mix(.118,.225,pow(yy,.8))-.006*sin(a*6.)*yy; d=smax(d,p.y-.43,.05); d=smax(d,-p.y+.03,.04); d=smin(d,ell(p-vec3(0,.095,.0),vec3(.285,.100,.255)),.07);
 float s=1e3; for(int i=0;i<2;i++){ float g=i==0?1.:-1.; vec3 m=vec3(p.x*g,p.yz); vec3 S=vec3(.112,.355,.01),W=mix(vec3(.190,.170,.10),vec3(.255,.480,.20),arm),D=normalize(W-S);
  float sl=rc(m,S,W,.066,.078); sl=smax(sl,dot(m-W,D)-.004,.012); d=smin(d,sl,.035); s=min(s,hand(m,W,D,normalize(cross(D,vec3(0,0,1))),1.)); s=min(s,ell(m-vec3(.095,.045,-.235),vec3(.056,.046,.062))); }
 float sm; d=min(d,hoodD(p-vec3(0,.585,.0),sm)); return s<d?vec2(s,11.):vec2(d*.85,10.);}
// His head: round, soft, bearded. old=1 the Father (hair like pure wool, Dan 7:9), old=0 the Son (brown).
vec2 headD(vec3 H,float old,float blow){ // H in units of the head
 float f=ell(H,vec3(.93,.90,.88)); f=smin(f,sph(H-vec3(.0,-.16,-.90),.055),.06); f=min(f,ell(vec3(abs(H.x),H.yz)-vec3(.93,-.10,.02),vec3(.12,.19,.13)));
 float h=ell(H-vec3(0,.16,.12),vec3(1.08,1.00,1.04)); vec3 q=H-vec3(0,-.16,-1.02); float op=smax(ell(q,vec3(.84,1.05,.66)),dot(vec2(abs(H.x),H.y)-vec2(0.,.64),vec2(.45,.893)),.06); h=smax(h,-op,.06);
 // the parting, and big soft locks
 vec3 m=vec3(abs(H.x),H.yz); float w=.055*sin(m.y*6.+1.);
 h=smin(h,rc(m,vec3(.70,.42,-.52),vec3(.98,-.32+.0*old,-.34),.20,.15),.12);
 vec3 b=H; b.x+=w*sign(H.x);
 h=smin(h,rc(b,vec3(-.86,.05,.15),vec3(-1.02-.75*blow,-1.05+.62*blow,.25+.35*blow),.33,.17),.14); h=smin(h,rc(b,vec3(.86,.05,.15),vec3(1.00-.35*blow,-1.05+.12*blow,.25+.35*blow),.33,.17),.14);
 h=smin(h,rc(b,vec3(-.5,.2,.6),vec3(-.62-1.0*blow,-.95+.70*blow,.62+.5*blow),.42,.20),.2); h=smin(h,rc(b,vec3(.5,.2,.6),vec3(.55-.6*blow,-1.0+.4*blow,.62+.5*blow),.42,.22),.2);
 h+=.030*smoothstep(.09,.0,abs(H.x))*smoothstep(.45,.8,H.y); h=smin(h,rc(m,vec3(.60,.44,-.74),vec3(.90,-.12,-.60),.13,.15),.07); h=smin(h,rc(m,vec3(.90,-.12,-.60),vec3(.86+.10*blow*sign(H.x),-.98+.25*blow,-.50),.17,.10),.08); h=smin(h,rc(m,vec3(1.0,-.2,-.2),vec3(1.10,-1.08+.45*blow,-.12),.22,.12),.10);
 // the beard: one round cloud under the smile
 float bl=old>.5?1.:.62; float be=ell(H-vec3(0,-.74,-.40),vec3(.66,.44*bl+.06,.50)); be=smin(be,ell(m-vec3(.70,-.42,-.26),vec3(.24,.36,.36)),.14); if(old>.5) be=smin(be,ell(H-vec3(-.10*blow,-1.12,-.42),vec3(.36,.30,.28)),.16);
 be=smax(be,-ell(H-vec3(0,-.34,-.98),vec3(.40,.24,.36)),.06); 
 float mo=old<.5?9.:ell(rotxy(m-vec3(.20,-.40,-.885),.38),old>.5?vec3(.235,.088,.10):vec3(.19,.055,.08)); be=smin(be,mo,.03); be+=(old>.5?.012:.006)*sin(H.x*14.+3.*sin(H.y*5.));
 h=min(h,be); return h<f?vec2(h*.85,23.):vec2(f,22.);}
