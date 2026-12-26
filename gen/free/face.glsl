
float arcD(vec2 p,float w,float k){ float x=clamp(p.x,-w,w); return length(vec2(p.x-x,p.y-k*(1.-x*x/(w*w))))-.034*(1.-.55*abs(x)/w); }
// mood: 0 joy (laughing) · 1 tender · 2 "It is finished". A picture-book face: few marks, each one a loaded brush.
float G_x,G_r,G_a; // for the painter: how light the form is here · caught by the Light · a drawn feature (no stroke may cross it)
void ink_(inout vec3 c,vec3 k,float a){ c=mix(c,k,a); G_a=max(G_a,a); }
float dab(vec2 p,float w,float k,float r){ float x=clamp(p.x,-w,w),u=x/w; return length(vec2(p.x-x,p.y-k*(1.-u*u)))-r*(1.-.62*u*u)*(.90+.22*n2(p*17.+3.)); } // thick in the belly, thin at the ends
vec3 drawFace(vec3 c,vec3 H,float mt,float mood,vec3 ink,vec3 brow){
 if(H.z>-.25||H.y>.75) return c; vec2 f=H.xy/(1.-.10*dot(H.xy,H.xy)); f+=.010*(vec2(n2(f*9.),n2(f*9.+7.))-.5); vec2 m=vec2(abs(f.x),f.y); float sx=sign(f.x),A=.012;
 if(mt==22.){ c=mix(c,vec3(.98,.46,.38),(mood>1.5?.35:.70)*smoothstep(.25,.05,length((m-vec2(.56,-.20))*vec2(.85,1.15))));
  if(mood>.5&&mood<1.5){ vec2 q=f-vec2(sx*.345-.062,-.072); float w=length(q*vec2(1.22,.92))-.108; ink_(c,ink,smoothstep(A,-A,w)); 
    c=mix(c,vec3(.55,.27,.12),smoothstep(.03,-.05,length((q-vec2(.0,-.052))*vec2(1.2,1.))-.055)*.9); c=mix(c,vec3(1.,.98,.92),smoothstep(A,-A,length(q-vec2(-.032,.052))-.036));
    ink_(c,mix(ink,vec3(.42,.20,.12),.5),smoothstep(A,-A,dab(rotv(m-vec2(.350,.085),-.06),.120,.055,.014))); }
  else ink_(c,ink,smoothstep(A,-A,dab(m-vec2(.37,mood<.5?-.05:-.02),.165,mood<.5?.140:-.085,.040)));
  ink_(c,brow,smoothstep(A,-A,dab(rotv(m-vec2(.365,.300+(mood<.5?.030:0.)),mood>1.5?-.38:mood>.5?-.14:.02),.125,.060,.030)));
  ink_(c,mix(c,vec3(.62,.24,.18),.75),smoothstep(A,-A,dab(f-vec2(.01,-.215),.062,-.045,.022))*.85); }
 vec2 q=f-vec2(0.,-.475);
 if(mood<.5){ float o=max(length(q*vec2(1.,.92))-.200,q.y-.035); ink_(c,vec3(.46,.09,.12),smoothstep(A,-A,o)); if(o<0.){ c=mix(c,vec3(.95,.42,.36),smoothstep(.02,-.02,length((q-vec2(0,-.17))*vec2(.9,1.2))-.115)); c=mix(c,vec3(1.,.97,.90),smoothstep(A,-A,-(q.y+.018))*step(abs(q.x),.165)); } }
 else { float ax=abs(q.x),ten=mood>1.5?0.:1.; 
  if(ten>.5){ float o=max(length((q-vec2(0,.045))*vec2(1.,1.02))-.150,q.y-.020+.25*ax*ax); ink_(c,vec3(.36,.09,.11),smoothstep(A,-A,o)); if(o<0.) c=mix(c,vec3(.90,.42,.36),smoothstep(.02,-.02,length((q-vec2(0,-.105))*vec2(.9,1.3))-.070)); }
  else ink_(c,vec3(.36,.10,.12),smoothstep(A,-A,dab(q-vec2(0,-.020),.085,-.012,.026)));
  float mo=max(abs(q.y-mix(.075-.30*ax,.070-.62*ax+1.95*ax*ax,ten))-(.052-.125*ax)*(.55+.45*smoothstep(.0,.05,ax)),ax-.34); ink_(c,mix(brow,vec3(.70,.40,.18),.35+.5*n2(vec2(ax*14.,q.y*46.))),smoothstep(A,-A,mo)); }
 return c; }
vec3 clean(float x,vec3 deep,vec3 shade,vec3 base,vec3 hi){ G_x=x; vec3 c=mix(deep,shade,smoothstep(.0,.34,x)); c=mix(c,base,smoothstep(.36,.58,x)); return mix(c,hi,smoothstep(.80,1.,x)); }
// He is the light: his shade is honey and rose, never grey
vec3 figCol(inout float mt,vec3 p,vec3 n,vec3 rd,float old,float mood){
 float cr=clamp(map(p+n*.05).x/.05,0.,1.)*clamp(map(p+n*.14).x/.115,0.,1.); float x=.26+.46*dot(n,normalize(vec3(-.42,.62,-.66)))*.9+.34*cr; float edge=pow(1.-max(dot(n,-rd),0.),2.2); vec3 c;
 vec3 H=headSpace(p); if(mt==22.) x=mix(.60,x,.70);
 if(mt==20.) c=clean(x-.10*edge-.42*smoothstep(.10,1.,sin(p.x*17.+2.2*sin(p.y*4.6+p.x*2.)))*smoothstep(1.,.5,x*.75)-.10*smoothstep(.2,1.,sin(p.x*37.+p.y*9.)),hx(0xe89a56),hx(0xffd08a),hx(0xfff3d2),hx(0xffffff));
 else if(mt==21.) c=clean(-.16*smoothstep(.2,1.,sin(p.x*9.+p.y*5.+2.*sin(p.y*3.)))+x-.12*edge,hx(0x8a1838),hx(0xc22a3c),hx(0xec4a3a),hx(0xff9a5c));
 else if(mt==24.) c=clean(x,hx(0xb06a1c),hx(0xe0982c),hx(0xffcf4e),hx(0xfff3b0));
 else if(mt==22.) c=old>.5?clean(x+.06,hx(0xc06a48),hx(0xeaa06c),hx(0xffcf9c),hx(0xffecc8)):clean(x+.06,hx(0x7a3c2c),hx(0xb56c44),hx(0xdc9a64),hx(0xffcf94));
 else { float lo_=smoothstep(-.05,-.5,H.y),sc=mix(H.z*15.+1.4*sin(H.y*2.6),H.x*21.+1.8*sin(H.y*5.),lo_); float st=.5+.5*sin(sc); x+=.30*(st-.5)-.34*smoothstep(.90,1.,st)*(.5+.5*sin(sc*.37+1.))-.30*smoothstep(.07,.0,abs(H.x))*smoothstep(.55,.75,H.y)+.20*smoothstep(.13,.02,abs(H.y-.60+.22*abs(H.x)))*smoothstep(.1,.3,abs(H.x)); c=old>.5?clean(x,hx(0xd09a70),hx(0xf0cfa4),hx(0xfff7e6),hx(0xffffff)):clean(x-.04,hx(0x331510),hx(0x5a2a1a),hx(0x874a28),hx(0xd8924c)); }
 G_r=0.; G_a=0.; if(mt==22.||mt==23.) if(length(H)<1.6){ c=drawFace(c,H,mt,mood,old>.5?hx(0x4a2030):hx(0x24122a),old>.5?hx(0xd8bca4):hx(0x5a2a18)); if(G_a>.5) mt=26.; }
 return c; }
// which way the brush went: round the hood and the cheeks, down the hair in waves, down the cloth in long S-curves
vec3 figFlow(float mt,vec3 p,vec3 n,vec3 rd,vec3 dn){ vec3 sd=normalize(cross(n,vec3(0,1,.001))+1e-5),H=headSpace(p); float l=length(H);
 if((mt==22.||mt==26.)&&l<1.4) return normalize(cross(rd,p-headC())+1e-5);
 if(mt==23.) return normalize(dn+sd*(.75*sin(H.y*4.6+H.x*2.2)+.55*H.x*smoothstep(.2,.9,H.y)));
 if(mt==22.) return normalize(cross(n,sd)+.6*sd);
 return normalize(dn+sd*(.50*sin(p.y*6.5+p.x*5.)+.22*sin(p.y*15.-p.x*7.))); }
vec3 kidFlow(float mt,vec3 p,vec3 n,vec3 rd,vec3 dn,vec3 hc,float r){ vec3 sd=normalize(cross(n,vec3(0,1,.001))+1e-5); vec3 q=p-hc; float w=smoothstep(r*1.12,r*.86,length(q-rd*dot(q,rd))/1.)*step(-r*.92,q.y); // the hood is one slow swirl
 vec3 a=normalize(cross(rd,q)+.28*q+1e-5),b=normalize(dn+sd*(.42*sin(p.y*7.+p.x*6.)+.2*sin(p.y*17.))); return mt==11.?normalize(sd+.4*dn):w>.5?a:b; }
// the child: his own sky blue, and the edge that faces the Light is caught by it
vec3 kidCol2(float mt,vec3 p,vec3 n,vec3 rd,vec3 L,float sh,float dark){
 float cr=clamp(map(p+n*.045).x/.045,0.,1.)*clamp(map(p+n*.12).x/.10,0.,1.); float x=.04+.66*dot(n,normalize(vec3(-.50,.62,-.60)))+.36*cr-dark-.14*smoothstep(.2,1.,sin(p.x*13.+2.*sin(p.y*5.))); float e=1.-max(dot(n,-rd),0.);
 float rim=smoothstep(.50,.80,e+.22*(n3(p*vec3(16.,9.,16.))-.5))*smoothstep(-.35,.35,dot(n,L))*(.65+.35*sh);
 vec3 nt=mix(vec3(1.),vec3(.52,.55,.80),clamp(dark*3.,0.,1.)); vec3 c=nt*(mt==10.?clean(x,hx(0x2440a0),hx(0x2f6fe0),hx(0x4ea2ff),hx(0x9ad2ff)):clean(x,hx(0x241c2c),hx(0x40364a),hx(0x5f5462),hx(0x8a7c86))); G_r=rim; return mix(c,mt==10.?hx(0xfff0b4):hx(0xffc98a),rim*.92); }
