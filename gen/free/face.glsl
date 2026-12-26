
float arcD(vec2 p,float w,float k){ float x=clamp(p.x,-w,w); return length(vec2(p.x-x,p.y-k*(1.-x*x/(w*w))))-.034*(1.-.55*abs(x)/w); }
// mood: 0 joy (laughing) · 1 tender · 2 "It is finished"
vec3 drawFace(vec3 c,vec3 H,float mt,float mood,vec3 ink,vec3 brow){
 if(H.z>-.25||H.y>.75) return c; vec2 f=H.xy/(1.-.10*dot(H.xy,H.xy)),m=vec2(abs(f.x),f.y);
 if(mt==22.){ c=mix(c,vec3(1.,.55,.45),(mood>1.5?.45:.62)*smoothstep(.22,.04,length((m-vec2(.56,-.19))*vec2(.8,1.15))));
  float e;
  if(mood>.5&&mood<1.5){ // round and open, one soft lash line above, like his cast
   vec2 q=m-vec2(.375,-.035); float w=length(q*vec2(1.22,.90))-.172; c=mix(c,vec3(1.,.985,.96),smoothstep(.012,-.006,w));
   vec2 g=f-vec2(sign(f.x)*.375-.016,-.062); float ir=max(length(g*vec2(1.16,.90))-.138,w+.006);
   vec3 ic=mix(vec3(.24,.09,.05),vec3(.88,.50,.18),smoothstep(.07,-.13,g.y)); c=mix(c,ic,smoothstep(.012,-.006,ir)); c=mix(c,vec3(.10,.04,.05),smoothstep(.012,-.006,length((g-vec2(0,.012))*vec2(1.1,.9))-.066));
   c=mix(c,vec3(1.),smoothstep(.012,-.006,length(g-vec2(-.042,.060))-.040)); c=mix(c,vec3(1.),smoothstep(.010,-.004,length(g-vec2(.046,-.058))-.020));
   float up=smoothstep(-.02,.13,q.y); e=abs(w)-.004-.024*up; c=mix(c,ink,smoothstep(.014,-.004,e)*mix(.0,1.,smoothstep(-.02,.06,q.y))); e=abs(w)-.003; c=mix(c,ink,smoothstep(.010,-.002,e)*.30); }
  else { e=arcD(m-vec2(.40,-.02),.19,mood<.5?.15:-.10); c=mix(c,ink,smoothstep(.018,-.004,e));
   if(mood>.5) for(int k=0;k<3;k++){float x=.10+float(k)*.065; e=length((m-vec2(.40+x,-.02-.10*(1.-x*x/.036)-.03)))-.016; c=mix(c,ink,smoothstep(.014,-.004,e)*.9);} }
  float b=arcD(rotv(m-vec2(.40,.30+(mood<.5?.03:mood<1.5?.085:0.)),mood>1.5?-.40:mood>.5?-.26:.06),.145,.060); c=mix(c,brow,smoothstep(.02,-.004,b)*.95);
  c=mix(c,c*vec3(.93,.72,.62),smoothstep(.09,.02,length((f-vec2(.02,-.235))*vec2(.8,1.5)))*.55); }
 vec2 q=f-vec2(0.,-.475);
 if(mood<.5){ float o=max(length(q*vec2(1.,.92))-.205,q.y-.035); c=mix(c,vec3(.50,.10,.11),smoothstep(.014,-.006,o)); if(o<0.){ c=mix(c,vec3(.96,.45,.42),smoothstep(.02,-.02,length((q-vec2(0,-.17))*vec2(.9,1.2))-.115)); c=mix(c,vec3(1.,.985,.95),smoothstep(.012,-.006,-(q.y+.022))*step(abs(q.x),.17)); } }
 else { float o=arcD(q-vec2(0,mood>1.5?.0:.02),mood>1.5?.09:.17,mood>1.5?.03:-.095); c=mix(c,vec3(.45,.13,.12),smoothstep(.016,-.004,o)); float ax=abs(q.x),cv=.128-1.25*ax*ax-.022*smoothstep(.05,.0,ax); o=max(abs(q.y-cv)-(.050-.05*ax),ax-.42); c=mix(c,hx(0x7a4224),smoothstep(.022,-.012,o)); }
 return c; }
vec3 clean(float x,vec3 deep,vec3 shade,vec3 base,vec3 hi){ vec3 c=mix(deep,shade,smoothstep(.0,.34,x)); c=mix(c,base,smoothstep(.36,.58,x)); return mix(c,hi,smoothstep(.80,1.,x)); }
// He is the light: his shade is honey and rose, never grey
vec3 figCol(float mt,vec3 p,vec3 n,vec3 rd,float old,float mood){
 float cr=clamp(map(p+n*.05).x/.05,0.,1.)*clamp(map(p+n*.14).x/.115,0.,1.); float x=.26+.46*dot(n,normalize(vec3(-.42,.62,-.66)))*.9+.34*cr; float edge=pow(1.-max(dot(n,-rd),0.),2.2); vec3 c;
 vec3 H=headSpace(p);
 if(mt==20.) c=clean(x-.10*edge,hx(0xe89a56),hx(0xffd08a),hx(0xfff3d2),hx(0xffffff));
 else if(mt==21.) c=clean(-.16*smoothstep(.2,1.,sin(p.x*9.+p.y*5.+2.*sin(p.y*3.)))+x-.12*edge,hx(0x8a1838),hx(0xc22a3c),hx(0xec4a3a),hx(0xff9a5c));
 else if(mt==24.) c=clean(x,hx(0xb06a1c),hx(0xe0982c),hx(0xffcf4e),hx(0xfff3b0));
 else if(mt==22.) c=old>.5?clean(x+.06,hx(0xc06a48),hx(0xeaa06c),hx(0xffcf9c),hx(0xffecc8)):clean(x+.06,hx(0x7a3c2c),hx(0xb56c44),hx(0xdc9a64),hx(0xffcf94));
 else { float lo_=smoothstep(-.05,-.5,H.y),sc=mix(H.z*15.+1.4*sin(H.y*2.6),H.x*21.+1.8*sin(H.y*5.),lo_); float st=.5+.5*sin(sc); x+=.10*(st-.5)-.34*smoothstep(.90,1.,st)*(.5+.5*sin(sc*.37+1.))-.30*smoothstep(.07,.0,abs(H.x))*smoothstep(.55,.75,H.y)+.20*smoothstep(.13,.02,abs(H.y-.60+.22*abs(H.x)))*smoothstep(.1,.3,abs(H.x)); c=old>.5?clean(x,hx(0xd09a70),hx(0xf0cfa4),hx(0xfff7e6),hx(0xffffff)):clean(x-.04,hx(0x331510),hx(0x5a2a1a),hx(0x874a28),hx(0xd8924c)); }
 if(mt==22.||mt==23.) if(length(H)<1.6) c=drawFace(c,H,mt,mood,old>.5?hx(0x6a2f22):hx(0x3a1712),old>.5?hx(0xf4e2c4):hx(0x5a2a1a));
 return c; }
// the child: his own sky blue, and the edge that faces the Light is caught by it
vec3 kidCol2(float mt,vec3 p,vec3 n,vec3 rd,vec3 L,float sh,float dark){
 float cr=clamp(map(p+n*.045).x/.045,0.,1.)*clamp(map(p+n*.12).x/.10,0.,1.); float x=.20+.44*dot(n,normalize(vec3(-.45,.60,-.66)))+.36*cr-dark; float e=1.-max(dot(n,-rd),0.);
 float rim=smoothstep(.34,.66,e)*smoothstep(-.35,.35,dot(n,L))*(.65+.35*sh);
 vec3 nt=mix(vec3(1.),vec3(.52,.55,.80),clamp(dark*3.,0.,1.)); vec3 c=nt*(mt==10.?clean(x,hx(0x2440a0),hx(0x2f6fe0),hx(0x4ea2ff),hx(0x9ad2ff)):clean(x,hx(0x241c2c),hx(0x40364a),hx(0x5f5462),hx(0x8a7c86))); return mix(c,mt==10.?hx(0xfff0b4):hx(0xffc98a),rim*.92); }
