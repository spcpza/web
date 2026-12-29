/* gen/free/stage.js — the stage (Dec 29, Fred: "i want the pages to be a scene instead of an image").
   One page = one scene. Nothing is laid over the painting: what moves IS the paint. The sky's strokes run along its own swirls, water, grass and
   flowers are strokes rooted where they grow, the Light is some two thousand strokes hung on bones, and the children (Fred's drawings, painted) have
   a neck, shoulders and feet. What happens on each page is written in scenes.js; this file only knows how to play it. */
window.Stage = function (cv) {
  var gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: !!window.KEEP }); this.ok = !!gl; if (!gl) return;
  var me = this, J = null, SC = null, ACT = [], ITEMS = [], tex = {}, M = 24, SG = 12, TAU = 6.2831853;
  var hash = function (n) { var s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  var PLACE = 'uniform vec2 K,C,T,DIM;uniform float X0,t;uniform vec3 HO,WD;out vec2 wp;' +
    'float hold(float d){float x=clamp((d-HO.x)/max(.12,HO.y-HO.x),0.,1.);return HO.z+(1.-HO.z)*x*x*(3.-2.*x);}' +
    'void place(vec2 p,float h){wp=p;vec2 o=vec2((p.x-X0)/DIM.x,p.y/DIM.y)+T*(1.-h),s=(o-.5-C)/K;gl_Position=vec4(s.x*2.,-s.y*2.,0.,1.);}' +
    // one wind for the whole page: a gust that travels, and everything that grows answers when it arrives
    'float wind(vec2 p,float s){float g=.62+.38*sin(t*.43-p.x*.0016+p.y*.0007);return WD.x*g*(.34*WD.y+.62*sin(t*1.15*WD.z-p.x*.0042*WD.y+p.y*.0021+s*.7)+.24*sin(t*2.6*WD.z-p.x*.0105*WD.y+s*2.1));}\n';
  var LIT = 'in vec2 wp;uniform vec4 RV,FL;uniform vec3 RD,FC,MD;' +
    'vec3 lit(vec3 c){if(RV.w>0.)c=mix(c*RD,c,smoothstep(RV.z,RV.z-RV.w,distance(wp,RV.xy)));if(FL.z>0.)c*=1.+FC*FL.w*(1.-smoothstep(0.,FL.z,distance(wp,FL.xy)));return c*MD;}\n';
  // the same loaded stroke as in the painting (painter.js): carries two pigments, presses at the head, breaks up at the dry tail, and has ridges the light catches
  var STROKE_F = HEAD + 'uniform sampler2D BR;in vec2 uv;flat in vec3 c1,c2;flat in float op;in vec2 tn;out vec4 o;' + LIT +
    'void main(){vec4 b=texture(BR,uv);float a=b.a*op;if(a<.02)discard;vec3 c=mix(c1,c2,b.r)*(.93+.15*b.r);vec2 g=(b.gb-.5)*1.7,D=normalize(tn),n2=D*g.x+vec2(-D.y,D.x)*g.y;' +
    'vec3 n=normalize(vec3(-n2.x*1.55,-n2.y*1.55,1.)),L=normalize(vec3(-.45,-.62,.75));float d=dot(n,L)/L.z;c*=mix(1.,d,.40);c+=.10*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),40.)*smoothstep(1.04,1.3,d);o=vec4(lit(clamp(c,0.,1.))*a,a);}';
  // every stroke in the book is made by the same hand (Dec 29): it leans in somewhere on its way and lifts at the end, it slows and presses in a bend, it is heavier coming down than going up. A dab is only a touch and stays as it is.
  var PRESS = 'float press(float u,float turn,float dn,float sd,float asp){float a=smoothstep(1.8,4.2,asp),h1=fract(sd*.3713+.11),h2=fract(sd*.7177+.37),pk=mix(.20,.64,h1),st=mix(.88,.50,smoothstep(5.,9.,asp)),s=u<pk?mix(st,1.,smoothstep(0.,1.,u/pk)):mix(1.,.15,pow((u-pk)/(1.-pk),1.5));' +
    's*=1.+.20*sin(6.2832*(u*(.9+.8*h2)+h2))*smoothstep(8.,14.,asp);s*=.93+.50*min(1.,abs(turn)*.55)+.14*dn;return mix(1.,clamp(s*1.32,.15,1.70),a);}\n';
  var CELL = 'vec2 cell(float kind,float sd,vec2 q){float r=kind*4.+floor(mod(sd,8.)*.5),cx=mod(sd,2.);float v=q.y*(mod(sd,16.)<8.?1.:-1.);return vec2((cx+.01+.98*clamp(q.x,0.,1.))*.5,(floor(r)+.5+v*.49)/12.);}\n';
  var FIG = 'uniform vec2 RT,SZ,PO;uniform float RO,LN;vec2 rt(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}' +
    'vec2 fig(vec2 p,float h){float up=max(0.,RT.y-p.y);p.x+=LN*up*up/h;return RT+rt((p-RT)*SZ,RO)+PO;}\n';
  var SRC = {
    // strokes with a place of their own: 1 star · 2 water · 3 grass and flowers · 4 the Light · 0 drawn afresh every frame
    stk: [HEAD + 'layout(location=0) in vec2 q;layout(location=1) in vec4 p0;layout(location=2) in vec4 p1;layout(location=3) in vec2 wz;layout(location=4) in vec2 r0;layout(location=5) in vec4 a1;layout(location=6) in vec4 a2;layout(location=7) in vec4 bb;' + PLACE + CELL + PRESS + FIG +
      'uniform int MODE;uniform float ZF,FH,HV;uniform vec4 WT,GW;uniform vec4 BA[34];uniform vec2 BB[34];out vec2 uv;flat out vec3 c1,c2;flat out float op;out vec2 tn;' +
      'vec2 bo(int i,vec2 p){vec4 a=BA[i];return vec2(a.x*p.x+a.y*p.y,a.z*p.x+a.w*p.y)+BB[i];}' +
      'void main(){vec2 P[4];P[0]=p0.xy*.125;P[1]=p0.zw*.125;P[2]=p1.xy*.125;P[3]=p1.zw*.125;vec2 R=r0*.125;float w=wz.x/64.,z=wz.y*.01,sd=a2.w*255.,h=hold(ZF/max(z,.01)),sh=1.;c1=a1.rgb;c2=a2.rgb;op=bb.w;' +
      'if(MODE==1){float hs=fract(sin(R.x*.37+R.y*.11)*437.5),r=distance(P[1],R),k=(hs<.5?-1.:1.)*t*(.10+7./(r+24.))+0.,s=1.+.055*sin(t*(1.3+hs)+hs*40.);for(int i=0;i<4;i++)P[i]=R+rt(P[i]-R,k)*s;h=HV;op*=.92+.08*sin(t*2.3+hs*9.);}' +
      'if(MODE==2){vec2 D=P[3]-P[0];float l=length(D);D/=max(l,1e-3);if(WT.y>0.&&D.y<0.)D=-D;float ph=fract(t*WT.x*(.05+.03*fract(sd*.137))+sd*.6180),f=(ph-.5)*l*1.15;float dz=ZF/z;' +
        'if(WT.y<=0.&&mod(sd,2.)<1.)f=-f;for(int i=0;i<4;i++){P[i]+=D*f;float a=P[i].x*.0062/max(dz,.12)+P[i].y*.004;P[i]+=vec2(cos(t*1.25-a),sin(t*1.25-a)*.8)*WT.z*dz*(.7+.3*sin(t*.31+a*.27));}w*=pow(sin(3.14159*ph),.45);}' +
      'if(MODE==3){float b=wind(R,sd*.02),g=GW.w>0.?smoothstep(GW.z,GW.z-GW.w,distance(R,GW.xy)+GW.w*.25*fract(sd*.31)):1.;g*=1.+.35*sin(3.14159*g)*(1.-g);if(g<.02){gl_Position=vec4(2.);return;}w*=min(1.,.25+.75*g);for(int i=0;i<4;i++){vec2 d=(P[i]-R)*g;float up=max(0.,-d.y);d.x+=b*up;d.y+=.32*b*b*up;P[i]=R+d;}}' +
      'if(MODE==4){int a=int(bb.x*255.+.5),b=int(bb.y*255.+.5);for(int i=0;i<4;i++)P[i]=fig(mix(bo(a,P[i]),bo(b,P[i]),bb.z),FH);w*=.5*(SZ.x+SZ.y);h=HV;float s=.045*sin(t*1.7+sd*.7)+.06*sin(t*1.1-P[1].y*.022+P[1].x*.008);c1*=1.+s;c2*=1.+s;w*=1.+.10*sin(t*2.1+sd);}' +
      'if(MODE==0)h=HV;' +
      'float u=q.x*3.;vec2 p=P[0]*(-(u-1.)*(u-2.)*(u-3.)/6.)+P[1]*(u*(u-2.)*(u-3.)/2.)+P[2]*(-u*(u-1.)*(u-3.)/2.)+P[3]*(u*(u-1.)*(u-2.)/6.);' +
      'vec2 D=P[0]*(-(3.*u*u-12.*u+11.)/6.)+P[1]*((3.*u*u-10.*u+6.)/2.)+P[2]*(-(3.*u*u-8.*u+3.)/2.)+P[3]*((3.*u*u-6.*u+2.)/6.);vec2 D2=P[0]*(2.-u)+P[1]*(3.*u-5.)+P[2]*(4.-3.*u)+P[3]*(u-1.);float dl=length(D)+1e-3,tr=(D.x*D2.y-D.y*D2.x)/(dl*dl)*3.;D=normalize(D+1e-5);tn=D;float as=dl*3./max(w,.5);p+=vec2(-D.y,D.x)*q.y*w*.62*press(q.x,tr,D.y,sd,as);' +
      'uv=cell(floor(a1.w*255.+.5),sd,q);place(p,h);}', STROKE_F],
    // the sky: every stroke travels its own short way along the current and takes the colour of the air it is passing through
    sky: [HEAD + 'layout(location=0) in vec2 q;layout(location=1) in vec4 a;layout(location=2) in vec4 b;' + PLACE + CELL + PRESS + 'uniform highp sampler2D PT;uniform sampler2D SK;uniform vec2 SD;uniform float GL,SP;uniform vec3 AC[3];out vec2 uv;flat out vec3 c1,c2;flat out float op;out vec2 tn;' +
      'vec2 pt(float i){int n=int(a.x)*24+int(i);return texelFetch(PT,ivec2(n%1024,n/1024),0).xy;}vec2 at(float s){s=clamp(s,0.,1.)*23.;float i=min(22.,floor(s));return mix(pt(i),pt(i+1.),s-i);}' +
      'void main(){float ph=fract(a.w+t*SP*a.z),win=b.x,s0=ph*(1.-win),s=s0+q.x*win;vec2 p=at(s),E1=at(s+.15)-at(s+.01),E0=at(s-.01)-at(s-.15),D=at(s+.07)-at(s-.07);float dl=length(D)/.14;E0=normalize(E0+1e-4);E1=normalize(E1+1e-4);float tr=(E0.x*E1.y-E0.y*E1.x)*2.4;D=normalize(D+1e-5);tn=D;float w=a.y*smoothstep(0.,.18,ph)*smoothstep(1.,.80,ph);w*=press(q.x,tr,D.y,b.z,dl*win/max(a.y,.5));p+=vec2(-D.y,D.x)*q.y*w*.62;' +
      'vec2 m=at(s0+win*.5);vec3 c=textureLod(SK,m/SD,b.w).rgb;float sd=b.z;vec3 r=fract(sin(vec3(sd,sd+3.1,sd+7.7))*vec3(437.5,317.3,219.1))-.5;float l=dot(c,vec3(.3,.59,.11));' +
      'c=mix(vec3(l),c,1.10)*(1.+.20*r.x)+r.yzx*.055;if(b.y>0.){vec3 A=AC[int(mod(sd,3.))];c=mix(c,A*(.35+l*.9),b.y);}c1=clamp(c,0.,1.);c2=clamp(c*(1.+.26*r.y)+r.zxy*.09,0.,1.);op=.97;uv=cell(b.w>2.9?1.:mod(sd,5.)<1.?2.:0.,floor(sd),q);place(p,GL);}', STROKE_F],
    // light, rain and small fires: 0 rays going out · 1 light falling · 2 rain · 3 sparks and floating lights
    emt: [HEAD + 'layout(location=0) in vec2 q;' + PLACE + CELL + PRESS + 'uniform vec4 E,E2,E3;uniform vec3 CC[4];uniform float HV;uniform int MODE;out vec2 uv;flat out vec3 c1,c2;flat out float op;out vec2 tn;' +
      'float h1(float n){return fract(sin(n*127.1+E3.w*3.7)*43758.5453);}' +
      'void main(){float i=float(gl_InstanceID),a=h1(i),b=h1(i+.31),c=h1(i+.57),d=h1(i+.83);vec2 p,D;float l,w,ev;vec3 C=CC[int(floor(h1(i+.13)*3.999))];' +
      'if(MODE==0){float A=mix(E2.x,E2.y,a),ph=fract(b+t*E3.x*(.7+.6*c));float r=mix(E.z,E.w,pow(ph,1.25)),u=1.-ph;D=vec2(cos(A),sin(A)*E3.z);p=E.xy+D*r;l=E2.z*(.5+c)*(.55+.45*u);w=E2.w*(.6+.8*d);ev=smoothstep(0.,.10,ph)*smoothstep(1.,.55,ph);op=(.50+.45*u)*E3.y;D=normalize(D);w*=.35+.65*ev;l*=.4+.6*ev;}' +
      'else if(MODE==1){float g=h1(i+.7)-.5+h1(i+.9)-.5,ph=fract(b+t*E3.x*(.7+.6*c));g*=.62;p=vec2(E.x+g*E.z,mix(E2.x,E2.y,ph));D=normalize(vec2(g*.25*(ph-.2),1.));l=E2.z*(.6+.8*c);w=E2.w*(.6+.8*d);op=.9*smoothstep(0.,.05,ph)*smoothstep(1.,.90,ph)*E3.y;float e=min(1.,abs(g)*1.5);C=e<.2?CC[0]:e<.42?CC[1]:mod(i,2.)<1.?CC[2]:CC[3];}' +
      'else if(MODE==2){float ph=fract(b+t*E3.x*(.8+.4*c));p=vec2(E.x+a*E.z*1.2,mix(-E2.z,E2.y,ph));p.x+=E3.z*(p.y-E2.y*.5);D=normalize(vec2(E3.z,1.));l=E2.z*(.6+.9*c);w=E2.w*(.6+.8*d);op=.62*E3.y;}' +
      'else{float ph=fract(b+t*E3.x*(.6+.8*c)),r=sqrt(a),A=d*6.2832;p=E.xy+vec2(cos(A)*r*E.z,sin(A)*r*E.w);p+=vec2(sin(t*(.6+b)+i)*E2.x*.12,-E2.x*(ph-.5));D=vec2(1.,.2);l=E2.z*2.2*(.6+.8*c);w=E2.z*2.*(.6+.8*c);op=smoothstep(0.,.2,ph)*smoothstep(1.,.7,ph)*E3.y*(.75+.25*sin(t*5.+i*3.));}' +
      'c1=C;c2=mix(C,vec3(1.),.25*c);tn=D;p+=D*(q.x-.5)*l+vec2(-D.y,D.x)*q.y*w*.62*(MODE==3?1.:press(q.x,0.,D.y,c*37.+float(gl_InstanceID)*.13,l/max(w,.5)));uv=cell(MODE==0?0.:MODE==3?0.:1.,floor(c*16.),q);place(p,HV);}', STROKE_F],
    // ONE stroke of a loaded brush, however long (Dec 29, Fred: "can you do it like in one paint stroke? a paint brush goes thick and thin if it moves"): the hairs run the whole length of it, they spread where the hand presses and close where it hurries, and there the paint runs thin
    one: [HEAD + 'layout(location=0) in vec4 p;layout(location=1) in vec4 b;' + PLACE + 'uniform float HV;out vec2 q;out vec3 e;out vec2 tn;void main(){q=p.zw;e=b.xyz;tn=vec2(cos(b.w),sin(b.w));place(p.xy,HV);}',
      HEAD + 'in vec2 q;in vec3 e;in vec2 tn;uniform vec3 CC[4];out vec4 o;' + LIT +
      'float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      // q.x = how far along, in widths of the brush · q.y = across · e = pressure, how far to the lift, how far from the touch
      'float hair(vec2 c){return n(vec2(c.y*3.4+3.,c.x*.16))*.42+n(vec2(c.y*8.+7.,c.x*.26+5.))*.36+n(vec2(c.y*17.,c.x*.5))*.22;}' +
      'float hi(vec2 c){float a=abs(c.y);return (.30+.75*hair(c)+.30*smoothstep(.50,.86,a))*(1.-smoothstep(.84,1.,a));}' +
      'void main(){float br=hair(q),v=q.y,dry=smoothstep(.80,.28,e.x),end=smoothstep(3.2,0.,e.y),ed=.95+.06*(n(vec2(q.x*.22,v>0.?3.:9.))-.5)+.035*(n(vec2(q.x*1.5,v>0.?23.:31.))-.5)-.10*(1.-br);float px=fwidth(v);float a=1.-smoothstep(ed-max(.07,px*1.2),ed+px*.4,abs(v));' +
      'a*=1.-.80*smoothstep(-.02,.14,dry*.50+end*.26+.10*(n(vec2(q.x*.12,40.))-.5)-br+.10);if(a<.02)discard;float t=n(vec2(q.x*.045,v*1.1+2.)),u=n(vec2(q.x*.02+9.,v*3.));vec3 c=mix(CC[0],CC[1],smoothstep(.34,.70,br+.22*v+.30*(t-.5)));c=mix(c,CC[2],.90*smoothstep(.52,.30,br)*smoothstep(-1.1,.7,v+.6*(u-.5)));c=mix(c,CC[3],.80*smoothstep(.58,.74,br+.14*(u-.5))*smoothstep(1.,-.6,v));c*=.93+.15*br;' +
      'float d=.05,gx=hi(q+vec2(.22,0.))-hi(q-vec2(.22,0.)),gy=hi(q+vec2(0.,d))-hi(q-vec2(0.,d));vec2 D=normalize(tn),g=vec2(gx*.5,gy)*.95,n2=D*g.x+vec2(-D.y,D.x)*g.y;vec3 N=normalize(vec3(-n2.x*1.55,-n2.y*1.55,1.)),L=normalize(vec3(-.45,-.62,.75));float z=dot(N,L)/L.z;c*=mix(1.,z,.44);c+=.16*pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),40.)*smoothstep(1.04,1.3,z);o=vec4(lit(clamp(c,0.,1.))*a,a);}'],
    // whole painted things: 1 the ground · 2 a tree · 3 someone · 0 anything that stands still
    msh: [HEAD + 'layout(location=0) in vec4 p;layout(location=1) in vec4 wa;layout(location=2) in vec4 wb;' + PLACE + FIG +
      'uniform int KD,PT;uniform float HV,FH,BRE,SKW,HD;uniform vec4 TR,PJ,PR;uniform vec2 AR;uniform vec2 AG,NK,FT;uniform vec3 SW;out vec2 v,lp;' +
      'void main(){vec2 x=p.xy;float h=HV;if(KD==1)h=hold(wa.x);' +
      'if(KD==2){float up=max(0.,TR.y-x.y),u=up/TR.z,b=wind(TR.xy,TR.w);x.x+=b*TR.z*.16*u*u;float lf=smoothstep(.22,.5,u)*abs(WD.x)*7.;x+=lf*vec2(sin(t*1.9+x.x*.031+x.y*.023+TR.w),cos(t*1.6+x.y*.034-x.x*.017))*(.6+.4*sin(t*.5+x.x*.01));}' +
      // someone in a hoodie (Dec 29): PT 0 the robe and hood · 1 a sleeve · 2 a foot · 3 a wing. Round the shoulder robe and sleeve are the same cloth and turn by the same amount (wb.xy on the robe, wa.y on the sleeve): none at the neck, all of it down the sleeve. Further off each goes its own way
      'if(KD==3){float H=FH;if(PT==1||PT==3){x=PJ.zw+rt(x-PJ.zw,AG.y*wa.x);x=PJ.xy+rt(x-PJ.xy,AG.x*(PT==3?.45+.55*wa.x:wa.y));if(PT==1){x=NK+rt(x-NK,HD*wa.z);x.x+=SW.x*H*wa.w;x.y+=SW.y*H*wa.w;}x.y-=BRE*H;}else if(PT==2)x+=FT;else if(FH<1e5){x=PR.xy+rt(x-PR.xy,AR.x*wb.x);x=PR.zw+rt(x-PR.zw,AR.y*wb.y);float n=max(0.,NK.y-x.y)/H;x.x+=SW.z*H*n*n*2.2*wa.x;x=NK+rt(x-NK,HD*wa.x);x.x+=SW.x*H*wa.y;x.y+=SW.y*H*wa.y;x.y-=BRE*H*wa.z;}x.y+=SKW*abs(x.x-RT.x);x=fig(x,FH);}' +
      'v=p.zw;lp=p.xy;place(x,h);}',
      HEAD + 'uniform sampler2D P;uniform vec2 TS;uniform vec4 EY[3];uniform float BL,OP;uniform vec4 WP;uniform vec3 WC;in vec2 v,lp;out vec4 o;' + LIT +
      // an eye closes by drawing its own lids together: the paint of the eye is squeezed to a line, nothing is laid on top
      'void main(){vec2 s=v;float ld=0.;for(int i=0;i<3;i++){if(EY[i].z<=0.||BL<=0.)continue;vec2 q=(lp-EY[i].xy)/EY[i].zw;float b=BL*(1.-smoothstep(1.,1.45,abs(q.x))),Q=1.75;if(abs(q.y)<Q&&b>0.){float c=mix(1.,.10,b),y=abs(q.y),m=y<c?y/c:1.+(y-c)/(Q-c)*(Q-1.);s.y+=(m-y)*sign(q.y)*EY[i].w*TS.y;ld=max(ld,smoothstep(.55,1.,b)*(1.-smoothstep(.09,.22,abs(q.y+.10*(1.-q.x*q.x))))*(1.-smoothstep(.75,1.05,abs(q.x))));}}' +
      'vec4 c=texture(P,s);c.rgb=mix(c.rgb,vec3(.075,.055,.085)*c.a,ld*.88);if(WP.w>0.){float d=dot(lp,WP.xy)-WP.z;float k=1.-smoothstep(0.,WP.w,d);c*=k;c.rgb+=c.a*WC*(1.-smoothstep(0.,WP.w*1.4,abs(d+WP.w*.4)));}if(c.a<.004)discard;c.rgb=lit(c.rgb);o=c*OP;}'],
    // the shadow someone throws: it goes where they go
    shd: [HEAD + 'layout(location=0) in vec2 q;' + PLACE + 'uniform vec4 E,E2;uniform float HV;out vec2 e;void main(){e=q;vec2 p=E.xy+q*E.zw*1.35+E2.xy*(q.x*.0+.5)+E2.xy*.5*clamp(dot(q,normalize(E2.xy+1e-4)),-1.,1.);place(p,HV);}',
      HEAD + 'uniform float Q;uniform vec3 MD;in vec2 e,wp;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'void main(){float r=length(e)*1.35+.34*(n(wp*vec2(.045,.13))-.5)+.16*(n(wp*vec2(.12,.35))-.5),z=(1.-smoothstep(.40,1.15,r))*Q;o=vec4(1.-vec3(.55,.63,.27)*z,1.);}'],
    brush: [HEAD + 'layout(location=0) in vec2 q;out vec2 u;void main(){u=q*.5+.5;gl_Position=vec4(q,0.,1.);}',
      HEAD + 'in vec2 u;out vec4 o;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'vec3 mk(float x,float v,float kd,float sd){float br=n(vec2(v*5.+sd,x*1.4+sd))*.55+n(vec2(v*13.+sd*1.7,x*2.6))*.45,asp=kd<.5?5.:kd<1.5?9.:2.4,hd=.42/asp,w=x<hd?sqrt(max(0.,1.-pow((hd-x)/hd,2.))):mix(1.,.86,smoothstep(.5,1.,x));w*=.86+.14*n(vec2(x*asp*1.2,sd));' +
      'if(kd>1.5)w=pow(max(0.,sin(3.14159*pow(clamp(x*.98+.01,0.,1.),.62))),.80)*(.90+.10*n(vec2(x*4.,sd)));' +
      'float e=1.-smoothstep(w-.16,w,abs(v)+.10*(br-.5)),en=.70+.30*n(vec2(v*4.5+sd*2.3,sd));if(kd<1.5){e*=1.-smoothstep(en-.05,en+.02,x);e*=smoothstep(-.10,.10,br-(x-.62)*1.05);}if(x<0.||x>1.)e=0.;float H=(.30+.62*br+.30*smoothstep(.45,.85,abs(v)/max(w,.01)))*(1.-.45*x);return vec3(e,mix(.34,H,e),br);}' +
      'void main(){vec2 g=u*vec2(2.,12.),c=floor(g),f=fract(g);float kd=floor(c.y/4.),sd=(mod(c.y,4.)*2.+c.x)*13.7+kd*31.+1.3,x=(f.x-.01)/.98,v=(f.y-.5)/.49;vec3 m=mk(x,v,kd,sd);float du=mk(x+.02,v,kd,sd).y-mk(x-.02,v,kd,sd).y,dv=mk(x,v+.13,kd,sd).y-mk(x,v-.13,kd,sd).y;o=vec4(smoothstep(.30,.72,m.z+.28*v),.5+du*.6,.5+dv*.6,m.x*step(abs(v),1.));}']
  };
  var PR = {}, BUF = {}, VA = {};
  var sh = function (k, s) { var x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + s.slice(0, 0)); return x; };
  function program(n) { var p = gl.createProgram(), u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, SRC[n][0])); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, SRC[n][1])); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ' ' + gl.getProgramInfoLog(p)); for (var i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { var a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p: p, u: u }; }
  var REC = [[1, 4, gl.SHORT, 0, 0], [2, 4, gl.SHORT, 0, 8], [3, 2, gl.UNSIGNED_SHORT, 0, 16], [4, 2, gl.SHORT, 0, 20], [5, 4, gl.UNSIGNED_BYTE, 1, 24], [6, 4, gl.UNSIGNED_BYTE, 1, 28], [7, 4, gl.UNSIGNED_BYTE, 1, 32]];
  function strip(b) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  function recs(b, off) { gl.bindBuffer(gl.ARRAY_BUFFER, b); REC.forEach(function (r) { gl.enableVertexAttribArray(r[0]); gl.vertexAttribPointer(r[0], r[1], r[2], !!r[3], 36, off + r[4]); gl.vertexAttribDivisor(r[0], 1); }); }
  function boot() {
    for (var n in SRC) PR[n] = program(n);
    var s = []; for (var i = 0; i <= SG; i++) s.push(i / SG, -1, i / SG, 1); BUF.strip = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.strip); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s), gl.STATIC_DRAW);
    BUF.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    ['rec', 'dyn', 'sky', 'msh', 'one'].forEach(function (k) { BUF[k] = gl.createBuffer(); }); ['stk', 'dyn', 'sky', 'emt', 'msh', 'quad', 'one'].forEach(function (k) { VA[k] = gl.createVertexArray(); });
    gl.bindVertexArray(VA.emt); strip(BUF.strip); gl.bindVertexArray(VA.quad); strip(BUF.quad);
    // the marks themselves, painted once
    var w = 512, h = 768, t = tex.br = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(PR.brush.p); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.generateMipmap(gl.TEXTURE_2D); filt(true);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(.1, .08, .2, 1);
  }
  function filt(mip) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  function pic(k, im) { if (tex[k]) gl.deleteTexture(tex[k]); tex[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); filt(true); }

  // ── the sky's currents ──
  var SKN = 0;
  function currents() {
    var W = J.W, H = J.sky, fw = J.fw, fh = J.fh, F = J.flow, k = J.k, S = SC.P, top = J.ground ? Math.min(H, H) : H, sd = 7;
    var R = function () { return hash(sd += .731); }, flow = function (x, y) { x = Math.max(0, Math.min(fw - 1.001, x / W * fw - .5)); y = Math.max(0, Math.min(fh - 1.001, y / H * fh - .5)); var i = x | 0, j = y | 0, a = x - i, b = y - j, n = (j * fw + i) * 2, g = function (e) { return (F[n + e] * (1 - a) + F[n + 2 + e] * a) * (1 - b) + (F[n + fw * 2 + e] * (1 - a) + F[n + fw * 2 + 2 + e] * a) * b; }; return [g(0) / 100, g(1) / 100]; };
    var A = W * top / (k * k), SETS = [[27, 6.0, 1.5, 2.6, 0], [15.5, 9.5, 2.0, 2.2, .05], [21, 17, .70, 3, 0], [8.5, 11, .85, 1.6, .30], [25, 19, .55, 2.6, -1, 800], [10, 44, .16, 2, .10, 760]], pts = [], at = [], m = 0;
    SETS.forEach(function (q) { var n = Math.round(A * q[2] / (q[0] * q[0] * q[1] * .62)); for (var e = 0; e < n; e++) {
      var w = q[0] * k * (.55 + .95 * R()), l = Math.min(w * q[1] * (.6 + .8 * R()), (q[5] || 430) * k), L = l + (90 + 120 * R()) * k, x = R() * W, y = R() * top, st = L / (M - 1), half = (M - 1) >> 1, P = [[x, y]], go = function (sg, c) { var a = x, b = y, o = [], pv = null; for (var i = 0; i < c; i++) { var f = flow(a, b), z = Math.hypot(f[0], f[1]); if (z < .12 && pv) f = pv; else if (z < .02) f = [1, 0]; else f = [f[0] / z, f[1] / z]; if (pv && f[0] * pv[0] + f[1] * pv[1] < 0) f = [-f[0], -f[1]]; a += f[0] * st * sg; b += f[1] * st * sg; pv = f; o.push([a, b]); } return o; };
      P = go(-1, half).reverse().concat(P, go(1, M - 1 - half)); for (var z = 0; z < 2; z++) P = P.map(function (p, i) { return i && i < M - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p; });
      // a brush cannot turn on the spot: where the current bends too sharply for its width, the stroke is made smaller, and a long one is not made at all
      var bd = 0; for (i = 2; i < M - 2; i++) { var u = [P[i][0] - P[i - 2][0], P[i][1] - P[i - 2][1]], v = [P[i + 2][0] - P[i][0], P[i + 2][1] - P[i][1]]; bd = Math.max(bd, Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) / (2 * st)); } if (q[5] && (bd * w > .22 || bd * st > .30)) continue; w = Math.min(w, Math.max(7 * k, .55 / Math.max(bd, 1e-5))); for (var i = 0; i < M; i++) pts.push(P[i][0], P[i][1]);
      at.push(m, w, (18 + 16 * R()) * k / (L - l), R(), l / L, R() < (q[4] || .04) ? .45 + .35 * R() : 0, R() * 97, q[3]); m++; } });
    SKN = m; var rows = Math.ceil(m * M / 1024), d = new Float32Array(rows * 2048); d.set(pts); if (tex.pt) gl.deleteTexture(tex.pt); tex.pt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.pt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, 1024, rows, 0, gl.RG, gl.FLOAT, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindVertexArray(VA.sky); strip(BUF.strip); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.sky); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW); [1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); });
  }

  // ── the solid things ──
  var ss = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function build() {
    var V = [], bw = J.bg[0], bh = J.bg[1], ow = J.ob[0], oh = J.ob[1], g = J.ground, tri = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]];
    if (g) for (var q = 0; q < g.ny; q++) for (var p = 0; p < g.nx; p++) tri.forEach(function (c) { var i = p + c[0], n = q + c[1], fx = i / g.nx, fy = n / g.ny; V.push(J.W * fx, g.y + g.h * fy, fx, g.h * fy / bh, g.net[n * (g.nx + 1) + i], 0, 0, 0, 0, 0, 0, 0); });
    me.gn = V.length / 12;
    J.things.forEach(function (o, i) { if (o.k === 'light') return; if (o.fig && !o.fig.iw) o.fig.iw = o.w; var tw = o.k === 'ridge' ? bw : ow, th = o.k === 'ridge' ? bh : oh, G = o.fig, R = G && window.RIG[G.img], cell = G ? 20 : 34, nx = o.k === 'tree' || G ? Math.max(3, Math.ceil(o.w / cell)) : 1, ny = o.k === 'tree' || G ? Math.max(3, Math.ceil(o.h / cell)) : 1, wt = null; o.a = V.length / 12;
      if (R) { var fl = G.flip ? -1 : 1, ca = Math.cos(G.rot || 0), sa = Math.sin(G.rot || 0), X = function (u, v) { var a = (u - .5) * G.iw * fl, b = (v - .5) * G.h; return [G.x + a * ca - b * sa, G.y - G.h / 2 + a * sa + b * ca]; }; o.X = X;
        o.eyes = (R.e || []).map(function (e) { var c = X(e[0], e[1]); return [c[0], c[1], (e[2] || .055) * G.iw, (e[3] || .045) * G.h]; });
        var pr = o.part, m = pr && (pr.t === 'arm' ? R.a[pr.n] : pr.t === 'wing' ? R.w[pr.n] : null); o.nk = X(R.n[0], R.n[1]);
        if (m) { var jo = pr.j || m, r = G.iw / G.h, ux = (m[2] - jo[0]) * r, uy = m[3] - jo[1], L2 = ux * ux + uy * uy; o.pj = X(jo[0], jo[1]).concat(X(jo[0] + (m[2] - jo[0]) * .42, jo[1] + (m[3] - jo[1]) * .42)); }
        if (pr) o.eyes = []; var rr = G.iw / G.h, sl = pr ? (m && pr.t === 'arm' ? [pr] : []) : J.things.filter(function (q) { return q.part && q.part.t === 'arm' && q.fig.i === G.i; }).map(function (q) { return q.part; }).slice(0, 2), turn = function (p, lx, ly) { var a = R.a[p.n], q = p.j || a, ax = (a[2] - q[0]) * rr, ay = a[3] - q[1], l = Math.hypot(ax, ay) || 1, vx = ax / l + (ax < 0 ? -.8 : .8), vy = ay / l, z = Math.hypot(vx, vy); return ss(-.040, .090, ((lx - q[0]) * rr * vx + (ly - q[1]) * vy) / z); }, by = function (p, lx, ly) { var q = p.j; return 1 - ss(.05, .125, Math.hypot((lx - q[0]) * rr, ly - q[1])); }; if (!pr) { o.sl = sl.map(function (p) { return p.n; }); o.pr = [0, 0, 0, 0]; sl.forEach(function (p, i) { var c = X(p.j[0], p.j[1]); o.pr[i * 2] = c[0]; o.pr[i * 2 + 1] = c[1]; }); }
        wt = function (x, y) { var dx = x - G.x, dy = y - (G.y - G.h / 2), lx = (dx * ca + dy * sa) * fl / G.iw + .5, ly = (-dx * sa + dy * ca) / G.h + .5, w = [0, 0, 0, 0, 0, 0, 0, 0], hem = R.f || /^angel/.test(G.img), d = Math.max(0, (ly - R.n[1] - .10) / (.92 - R.n[1] - .10)), hd = 1 - ss(R.n[1] - .07, R.n[1] + .03, ly), hm = hem ? Math.min(1.1, d * d) : 0;
          if (m) w[0] = ss(.15, .95, ((lx - jo[0]) * r * ux + (ly - jo[1]) * uy) / L2);       // how far down the sleeve: it bends all along, like cloth, not at one point
          if (m && pr.t === 'arm') { var cl0 = by(pr, lx, ly); w[1] = turn(pr, lx, ly); w[2] = hd * cl0; w[3] = hm * cl0; }
          else if (!pr) { w[0] = hd; w[1] = hm; sl.forEach(function (p, i) { w[4 + i] = turn(p, lx, ly) * by(p, lx, ly) * ss(R.n[1] - .02, R.n[1] + .04, ly); }); w[2] = 1 - ss(.55, .80, ly); } return w; }; }
      for (var r1 = 0; r1 < ny; r1++) for (var s = 0; s < nx; s++) tri.forEach(function (c) { var fx = (s + c[0]) / nx, fy = (r1 + c[1]) / ny, x = o.x + o.w * fx, y = o.y + o.h * fy; V.push(x, y, (o.u + o.w * fx) / tw, (o.v + o.h * fy) / th); V.push.apply(V, wt ? wt(x, y) : [0, 0, 0, 0, 0, 0, 0, 0]); }); o.n = V.length / 12 - o.a; });
    gl.bindVertexArray(VA.msh); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.msh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [0, 1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); });
  }
  // ── how firmly a thing belongs to the scene: 1 = part of it, 0 = the sky. The people and the ground they stand on are one solid scene; only what lies behind slides. ──
  function hold(glow) {
    var g = J.ground, room = g && g.y / J.h < .2, near = 1, s = g ? g.net.slice().sort(function (a, b) { return a - b; }) : [1], at = function (f) { return s[Math.floor(f * (s.length - 1))]; };
    J.things.forEach(function (o) { if (o.fig && !o.fig.ex && o.d >= .48) near = Math.min(near, o.d); });
    if (!g || (room ? at(.05) < .2 : at(.25) > .9 && g.y / J.h > .65)) return [-1, -.5, 1]; var a = room ? at(.1) : s[0]; return [a, room ? near : Math.min(.6, near), room ? .55 : glow ? .85 : .7];
  }
  var hv = function (d) { var h = me.ho, x = Math.max(0, Math.min(1, (d - h[0]) / Math.max(.12, h[1] - h[0]))); return h[2] + (1 - h[2]) * x * x * (3 - 2 * x); };

  // ── the Light's bones ──
  var caps = function (P) { var o = {}; P.g.forEach(function (g, i) { g.c.forEach(function (b, j) { o[(g.id || i) + '.' + j] = b; }); }); return o; };
  function bones(o, Q) {                                         // Q = the pose He is in now, spoken as bones; the strokes were laid in pose P
    var P = o.P, G = o.fig, s = G.s, m = G.m, A = o.ba, B = o.bb, to = Q === P ? null : caps(Q);
    o.ids.forEach(function (id, i) { var a = o.cp[id], b = to && to[id] || a, qa = to && to[id] ? Q.a : P.a, x0 = (a[0] - P.a[0]) * m, y0 = a[1] - P.a[1], x1 = (a[3] - P.a[0]) * m, y1 = a[4] - P.a[1], X0 = (b[0] - qa[0]) * m, Y0 = b[1] - qa[1], X1 = (b[3] - qa[0]) * m, Y1 = b[4] - qa[1];
      var l = Math.hypot(x1 - x0, y1 - y0) || 1, L = Math.hypot(X1 - X0, Y1 - Y0) || 1, k = Math.max(.6, Math.min(1.6, L / l)), ux = (x1 - x0) / l, uy = (y1 - y0) / l, vx = (X1 - X0) / L, vy = (Y1 - Y0) / L;
      // M = v uT k + v_perp u_perpT
      var a11 = vx * ux * k + vy * uy, a12 = vx * uy * k - vy * ux, a21 = vy * ux * k - vx * uy, a22 = vy * uy * k + vx * ux, cx = (x0 + x1) / 2 * s + G.x, cy = (y0 + y1) / 2 * s + G.y, dx = (X0 + X1) / 2 * s + G.x, dy = (Y0 + Y1) / 2 * s + G.y;
      A[i * 4] = a11; A[i * 4 + 1] = a12; A[i * 4 + 2] = a21; A[i * 4 + 3] = a22; B[i * 2] = dx - a11 * cx - a12 * cy; B[i * 2 + 1] = dy - a21 * cx - a22 * cy; });
  }

  // ── strokes drawn afresh each frame: threads, flames, birds, ripples ──
  var DN = 9000, DB = new ArrayBuffer(DN * 36), DI = new Int16Array(DB), DU = new Uint16Array(DB), D8 = new Uint8Array(DB), dn = 0, GR = [];
  var rgb = function (h) { return [h >> 16 & 255, h >> 8 & 255, h & 255]; };
  function stroke(p, w, c1, c2, kind, seed, op) { if (dn >= DN) return; var i = dn * 18, j = dn * 36; for (var e = 0; e < 8; e++) DI[i + e] = Math.max(-32000, Math.min(32000, p[e] * 8)); DU[i + 8] = w * 64; DU[i + 9] = 100; for (e = 0; e < 3; e++) { D8[j + 24 + e] = c1[e]; D8[j + 28 + e] = c2[e]; } D8[j + 27] = kind; D8[j + 31] = seed & 255; D8[j + 35] = (op == null ? 1 : op) * 255; dn++; }
  function group(z, h, f) { var a = dn, m = ON.length; f(); if (dn > a) GR.push({ z: z, dyn: 1, a: a, n: dn - a, h: h }); for (; m < ON.length; m++) GR.push({ z: z, one: ON[m], h: h }); }
  // a thread: strokes that follow one another along a line, so it can be seen to run
  function thread(p, w, C, t, o) { o = o || {}; if (!(w > .8)) return; var n = p.length / 2, D = [], g = function (j) { j = Math.max(0, Math.min(n - 1, j)); return [p[j * 2], p[j * 2 + 1]]; }, L = [0], i, e;
    for (i = 0; i < n - 1; i++) for (e = 0; e < 8; e++) { var f = e / 8, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), v = [0, 1].map(function (q) { return .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f); }); if (D.length) L.push(L[L.length - 1] + Math.hypot(v[0] - D[D.length - 1][0], v[1] - D[D.length - 1][1])); D.push(v); }
    D.push(g(n - 1)); L.push(L[L.length - 1] + Math.hypot(D[D.length - 1][0] - D[D.length - 2][0], D[D.length - 1][1] - D[D.length - 2][1])); var T = L[L.length - 1], sh = o.show == null ? 1 : o.show, at = function (s) { s = Math.max(0, Math.min(T, s)); var a = 0, b = L.length - 1; while (b - a > 1) { var m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } var f = (s - L[a]) / Math.max(1e-3, L[b] - L[a]); return [D[a][0] + (D[b][0] - D[a][0]) * f, D[a][1] + (D[b][1] - D[a][1]) * f]; };
    for (var lay = 0; lay < 3; lay++) { var st = w * [2.0, 2.4, 4.4][lay], cnt = Math.min(1500, Math.ceil(T / st));                 /* a thread that has no width yet must not be filled with a million strokes (it froze page 19) */  for (i = 0; i < cnt; i++) { var id = i + lay * 1000, s0 = ((i * st + (o.run || 0) * t) % T + T) % T, l = w * [7, 6, 5][lay] * (.7 + .6 * hash(id)), u = s0 / T; if (u > sh || u < (o.from || 0)) continue; var wd = w * (1 + ((o.taper || 1) - 1) * u) * [1.12, .85, .34][lay] * (.8 + .4 * hash(id + .3)), of = (hash(id + .7) - .5) * w * [.2, .5, .5][lay], q = [], z; for (e = 0; e < 4; e++) { z = at(s0 + (e / 3 - .5) * l); q.push(z[0] + of * .7, z[1] + of * .7); }
      stroke(q, wd, rgb(C[Math.floor(hash(id + .1) * C.length)]), rgb(lay === 2 && o.hi ? o.hi : C[Math.floor(hash(id + .2) * C.length)]), 0, id * 7, 1); } } }
  // one stroke along a line. How hard the hand presses is read off the line itself, the way a hand really moves: it slows in a bend and leans in, it hurries over the straights and the brush closes; coming down it presses, going up it lifts.
  // Then it is one smooth breath, never a jerk; it touches down round, and lifts away to a point.
  var ON = [], one = function (p, w, C, t, o) { o = o || {}; if (!(w > .8)) return; var n = p.length / 2, D = [], g = function (j) { j = Math.max(0, Math.min(n - 1, j)); return [p[j * 2], p[j * 2 + 1]]; }, L = [0], i, e, q;
    for (i = 0; i < n - 1; i++) for (e = 0; e < 8; e++) { var f = e / 8, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); D.push([0, 1].map(function (q) { return .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f); })); } D.push(g(n - 1));
    for (i = 1; i < D.length; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); var T = L[L.length - 1], M = Math.min(420, Math.max(24, Math.ceil(T / (w * .9)))), X = [], Y = [], A = [], K = [], W = [], j = 0; if (T < w * 2) return; var ln = T / w; if (o.e) ln = o.e.ln = o.e.ln || ln;   /* the hairs belong to the thread: when it sways or stretches they go with it */
    for (i = 0; i <= M; i++) { var s = T * i / M; while (j < L.length - 2 && L[j + 1] < s) j++; f = Math.min(1, (s - L[j]) / Math.max(1e-3, L[j + 1] - L[j])); X.push(D[j][0] + (D[j + 1][0] - D[j][0]) * f); Y.push(D[j][1] + (D[j + 1][1] - D[j][1]) * f); }
    // the arm swings, it does not steer: every join in the line is eased away, both ends stay where they are
    var ease = function (V, r, k) { for (; k--;) { var S = [0], O = []; for (var i = 0; i <= M; i++) S.push(S[i] + V[i]); for (i = 0; i <= M; i++) { var h = Math.min(r, i, M - i); O.push((S[i + h + 1] - S[i - h]) / (2 * h + 1)); } V = O; } return V; }, r0 = Math.max(1, Math.round(w * (o.ease == null ? 2.2 : o.ease) / (T / M))); X = ease(X, r0, 3); Y = ease(Y, r0, 3);
    var soft = function (V, r, k) { for (; k--;) { var S = [0], O = []; for (var i = 0; i <= M; i++) S.push(S[i] + V[i]); for (i = 0; i <= M; i++) { var a = Math.max(0, i - r), b = Math.min(M, i + r); O.push((S[b + 1] - S[a]) / (b - a + 1)); } V = O; } return V; }, st = T / M, R = Math.max(1, Math.round(w * 2.6 / st));
    for (i = 0; i <= M; i++) { a = Math.max(0, i - 1); b = Math.min(M, i + 1); var h = Math.atan2(Y[b] - Y[a], X[b] - X[a]); if (i) while (h - A[i - 1] > Math.PI) h -= TAU; if (i) while (h - A[i - 1] < -Math.PI) h += TAU; A.push(h); } var A1 = soft(A, R, 2);
    for (i = 0; i <= M; i++) { a = Math.max(0, i - R); b = Math.min(M, i + R); K.push(Math.abs(A1[b] - A1[a]) / ((b - a) * st) * (o.turn || J.k * 330)); }
    for (i = 0; i <= M; i++) { var u = i / M, k = Math.min(1.6, K[i]); W.push(.44 + .60 * k / (.55 + k) + .44 * Math.sin(A1[i]) * (o.down == null ? 1 : o.down) + .16 * Math.sin(u * T / w * .055 + 1.7 + (o.seed || 0)) + .05 * Math.sin(t * .6 - u * 9)); } W = soft(W, Math.max(2, Math.round(w * 6.5 / st)), 3); A = ease(A, 2, 2);
    var sh = o.show == null ? 1 : o.show, end = T * sh, V = [], at = 0, wm = 0; var last = Math.min(M, sh * M), n1 = Math.ceil(last - 1e-6); for (var z = 0; z <= n1; z++) { i = Math.min(z, last); s = i * st; var i0 = Math.min(M - 1, Math.floor(i)), fr = i - i0, mid = function (V) { return V[i0] + (V[i0 + 1] - V[i0]) * fr; }; var left = end - s, pr = Math.max(o.min || .42, Math.min(1.45, mid(W))); pr *= o.born ? .14 + .86 * ss(0, w * 7, s) : .55 + .45 * ss(0, w * 5, s); var lf = ss(-.1 * w, w * (o.lift || 9), left), tip = Math.sqrt(Math.min(1, Math.max(0, s / (w * .55)))), hw = w * pr * tip * (.34 + .66 * lf) * (1 + ((o.taper || 1) - 1) * i / M); at = i * ln / M; var an = mid(A), px = mid(X), py = mid(Y), ca = Math.cos(an), sa = Math.sin(an); for (e = -1; e < 2; e += 2) V.push(px - sa * hw * e, py + ca * hw * e, at, e, pr, left / w, s / w, an); }
    if (V.length < 32) return; ON.push({ V: V, C: [0, 1, 2, 3].map(function (i) { return rgb(i === 3 && o.hi ? o.hi : C[i % C.length]).map(function (v) { return v / 255; }); }).reduce(function (a, b) { return a.concat(b); }) }); }
  // a fire (Dec 29, Fred: "the fire looks weird" — it was a stiff triangle). Tongues, each its own height and its own time: they swell low, lean, curl and come to a point.
  // Every stroke is a lick that climbs through its tongue along the curl, red outside, then orange, then gold, and white only low down in the heart.
  var TNG = [[-.27, .50, .125], [.28, .56, .125], [-.13, .78, .150], [.15, .70, .145], [.01, 1, .175]], HEAT = [[1, 1, [0xd8341c, 0xe8481c, 0xf0602a, 0xc82a24], 15, .062], [.86, .80, [0xff7a20, 0xff8e2c, 0xf86a1c], 17, .058], [.66, .60, [0xffb32e, 0xffc840, 0xffa024], 15, .054], [.40, .38, [0xffec90, 0xffe060, 0xfff6cc], 11, .044]];
  function flame(X, Y, h, t, lean) {
    var axis = function (k, v) { var T = TNG[k], p = k * 2.4; return T[0] * (1 - .50 * v) + Math.pow(v, 1.25) * (.105 * Math.sin(v * 5.2 - t * (3.1 + k * .23) + p) + .040 * Math.sin(v * 9.5 - t * 5.7 + p * 2)) + (lean || 0) * v * v; };
    var tall = function (k) { return TNG[k][1] * (1 + .13 * Math.sin(t * (2.3 + k * .37) + k * 1.9) + .07 * Math.sin(t * 6.1 + k * 3.1)); }, body = function (v) { return v >= 1 ? 0 : Math.pow(1 - v, .82) * (.62 + 1.75 * v) * (v < .16 ? .50 + 3.1 * v : 1); };
    HEAT.forEach(function (L, q) { TNG.forEach(function (T, k) { var H = tall(k) * L[0]; for (var i = 0; i < L[3]; i++) { var id = q * 100 + k * 20 + i, r = hash(id + .37), u = (i + .5) / L[3] * 2 - 1, ph = (t * (.62 + .30 * r) + hash(id + .71)) % 1, v0 = ph * .92, len = (.24 + .14 * r) * (.75 + .5 * q / 3) * (.55 + .45 * Math.min(1, ph * 4)), P = [];
      for (var e = 0; e < 4; e++) { var v = Math.max(0, Math.min(1, v0 + len * (e / 3))), f = v * H / T[1]; P.push(X + h * (axis(k, Math.min(1.1, f)) + u * T[2] * L[1] * body(v)), Y + h * ((.050 * (1 - Math.pow((T[0] + u * T[2]) / .40, 2))) * (1 - v) - H * v)); }
      var w = h * L[4] * (.75 + .5 * hash(id + .9)) * Math.pow(Math.sin(Math.PI * Math.min(1, ph * .95 + .05)), .7) * (1 - .45 * ph); if (w > .4) stroke(P, w, rgb(L[2][id % L[2].length]), rgb(L[2][(id * 3 + 1) % L[2].length]), 1, id, .97); } }); });
    // now and then the end of a tongue lets go, and is gone
    for (var n = 0; n < 5; n++) { var c = t * .55 + n * .37, a = c % 1, m = Math.floor(c), k = Math.floor(hash(n * 7 + m) * 3) + 2, z = tall(k) * (.92 + .42 * a), x = X + h * (axis(k, 1) + .05 * Math.sin(a * 6 + n)), y = Y - h * z, l = h * .085 * (1 - a), o = h * .02 * Math.sin(t * 6 + n); stroke([x, y, x + o, y - l * .4, x - o, y - l * .8, x + o * .5, y - l * 1.2], h * .046 * Math.sin(Math.PI * Math.min(1, a + .12)), rgb(0xff8a2a), rgb(0xe8481c), 1, n + 3, .95); }
  }
  function bird(x, y, s, t, C, dir) { var f = dir || 1, w = Math.sin(t), c1 = rgb(C), c2 = C === 0x1c2350 ? rgb(0x3a468c) : c1, a = function (u, v) { return [x + u * s * f, y + v * s]; }; [[[.02, .02], [-.28, -.42 * w], [-.66, -.52 * w], [-1.04, -.16 - .45 * w]], [[.06, .02], [.26, -.44 * w], [.58, -.54 * w], [.98, -.18 - .45 * w]]].forEach(function (P, i) { stroke([].concat.apply([], P.map(function (p) { return a(p[0], p[1]); })), s * .21, c1, c2, 1, i * 3 + 1, .97); }); stroke([].concat(a(-.26, .02), a(-.05, .06), a(.16, .05), a(.38, 0)), s * .22, c1, c2, 2, 3, .97); }

  // ── load a page ──
  this.load = function (j, sky, bg, ob, bin, n) {
    J = j; tex.br || boot(); pic('sky', sky); pic('bg', bg); pic('ob', ob); this.n = n; this.j = j;
    gl.bindBuffer(gl.ARRAY_BUFFER, BUF.rec); gl.bufferData(gl.ARRAY_BUFFER, bin, gl.STATIC_DRAW);
    var gz = null, a = J.rng.grass; if (a[1]) { var u = new Uint16Array(bin, a[0] * 36, a[1] * 18); gz = new Float32Array(a[1]); for (var i = 0; i < a[1]; i++) gz[i] = u[i * 18 + 9] / 100; } me.gz = gz;
    J.things.forEach(function (o) { if (o.k !== 'light') return; o.P = window.POSE[o.fig.pose]; o.cp = caps(o.P); o.ids = Object.keys(o.cp); o.ba = new Float32Array(136); o.bb = new Float32Array(68); });
    SC = me.sc = window.SCENE(J, n); me.glow = SC.P.glow || 0; me.ho = hold(me.glow); build(); currents();
  };
  var com = function (P, v) { gl.useProgram(P.p); var u = P.u; gl.uniform2f(u.K, v.kx, v.ky); gl.uniform2f(u.C, v.cx, v.cy); gl.uniform2f(u.T, v.tx, v.ty); gl.uniform2f(u.DIM, J.w, J.h); gl.uniform1f(u.X0, (J.W - J.w) / 2); u.t && gl.uniform1f(u.t, v.t); u.HO && gl.uniform3fv(u.HO, me.ho); var S = SC.P; u.WD && gl.uniform3f(u.WD, S.wind * (S.gust == null ? 1 : S.gust), S.dir, S.wspd);
    if (u.RV) { gl.uniform4fv(u.RV, S.reveal || [0, 0, 0, 0]); gl.uniform3fv(u.RD, S.dark || [1, 1, 1]); gl.uniform4fv(u.FL, S.flick || [0, 0, 0, 0]); gl.uniform3fv(u.FC, S.flickc || [1, .8, .5]); } u.MD && gl.uniform3fv(u.MD, S.mood || [1, 1, 1]); };
  var use = function (unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  var figU = function (u, a) { gl.uniform2f(u.RT, a.rx, a.ry); gl.uniform2f(u.SZ, a.s * a.sx, a.s * a.sy); gl.uniform2f(u.PO, a.px, a.py); gl.uniform1f(u.RO, a.r); gl.uniform1f(u.LN, a.lean); };
  // ── one moment of the scene. v: kx,ky,cx,cy = what part shows; tx,ty = the tilt; t = seconds since it began ──
  this.draw = function (v, W, H) {
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var t = v.t, S = SC.P, P, u; dn = 0; GR = []; ON = []; SC.play(t, { stroke: stroke, group: group, thread: thread, one: one, flame: flame, bird: bird, hv: hv, rgb: rgb, hash: hash });
    if (dn) { gl.bindBuffer(gl.ARRAY_BUFFER, BUF.dyn); gl.bufferData(gl.ARRAY_BUFFER, D8.subarray(0, dn * 36), gl.DYNAMIC_DRAW); }
    // the sky: a first coat, then its running strokes, its stars, the light that streams from it
    P = PR.msh; com(P, v); u = P.u; gl.uniform1i(u.P, 0); gl.uniform1i(u.KD, 0); gl.uniform1f(u.HV, me.glow); gl.uniform1f(u.OP, 1); gl.uniform4f(u.WP, 0, 0, 0, 0); gl.uniform1f(u.BL, 0);
    gl.bindVertexArray(null); gl.disableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttrib4f(1, 0, 0, 0, 0); gl.vertexAttrib4f(2, 0, 0, 0, 0);
    skyQuad(v, W, H);
    P = PR.sky; com(P, v); u = P.u; use(0, tex.br); use(1, tex.pt); use(2, tex.sky); gl.uniform1i(u.BR, 0); gl.uniform1i(u.PT, 1); gl.uniform1i(u.SK, 2); gl.uniform2f(u.SD, J.W, J.sky); gl.uniform1f(u.GL, me.glow); gl.uniform1f(u.SP, S.sky); gl.uniform3fv(u.AC, S.ac); gl.bindVertexArray(VA.sky); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SG + 1) * 2, SKN);
    if (J.rng.star[1]) recd(v, 1, J.rng.star, me.glow); SC.E.forEach(function (e) { if (e.sky) emit(v, e, me.glow); }); GR.forEach(function (g) { if (g.z > 5e3) g.one ? oned(v, g) : dynd(v, g); });
    // the hills, then the ground
    J.things.forEach(function (o, i) { if (o.k === 'ridge') mesh(v, o, 0, tex.bg, me.glow); });
    if (me.gn) { mshU(v, 1, tex.bg, 1); gl.bindVertexArray(VA.msh); gl.drawArrays(gl.TRIANGLES, 0, me.gn); if (J.rng.water[1]) recd(v, 2, J.rng.water); }
    // everyone's shadow
    if (me.gn && J.shq !== 0) { P = PR.shd; com(P, v); u = P.u; gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.bindVertexArray(VA.quad); SC.A.forEach(function (a) { if (a.o.k === 'tree' || a.air && !a.floor || !a.show || !a.shade) return; var G = a.o.fig, up = Math.max(0, a.j), f = 1 / (1 + up * 2.2), w = (G.pose ? .20 : /^sheep/.test(G.img) ? .30 : .23) * G.h * (G.wide || 1) * a.s, sh = G.sh || J.sh; gl.uniform4f(u.E, a.rx + a.px + (G.shx || 0) * G.h, a.ry + a.py + a.j * G.h * a.s - w * .075, w * (1 + .25 * up), w * .27 * (1 + .25 * up)); gl.uniform4f(u.E2, sh[0] * G.h * 1.1 * a.s, sh[1] * G.h * 1.1 * a.s, 0, 0); gl.uniform1f(u.HV, hv(J.zf / a.z)); gl.uniform1f(u.Q, (G.pose ? .60 : .92) * J.shq * f * a.shade * a.al); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    // then all that stands on it, far to near, with the grass growing in between
    var L = []; J.things.forEach(function (o, i) { if (o.k !== 'ridge') { var a = o.act; if (a && !a.show) return; L.push({ z: a ? a.z : o.z, o: o, q: i * 1e-6 }); } }); SC.E.forEach(function (e) { if (!e.sky) L.push({ z: e.z, e: e, q: 0 }); }); GR.forEach(function (g) { if (g.z <= 5e3) L.push(g); }); L.sort(function (a, b) { return b.z - a.z || (a.q || 0) - (b.q || 0); });
    var gi = 0, gn = me.gz ? me.gz.length : 0, blades = function (z) { if (!gn) return; var a = gi, b = gn; while (b - a > 0) { var m = (a + b) >> 1; if (me.gz[m] >= z) a = m + 1; else b = m; } if (a > gi) { recd(v, 3, [J.rng.grass[0] + gi, a - gi]); gi = a; } };
    L.forEach(function (q) { blades(q.z); var o = q.o; if (q.e) emit(v, q.e, hv(J.zf / q.z)); else if (q.one) oned(v, q); else if (q.dyn) dynd(v, q); else if (o.k === 'tree') mesh(v, o, 2, tex.ob, hv(o.d)); else if (o.k === 'light') { var a = o.act; bones(o, a.pose || o.P); recd(v, 4, J.rng[o.fig.L], hv(J.zf / a.z), a); } else if (o.act) someone(v, o, o.act); else mesh(v, o, 0, tex.ob, hv(o.d)); }); blades(-1);
  };
  // He is the light: the dark of a page never falls on Him (1 John 1:5)
  function bright(u) { gl.uniform4f(u.RV, 0, 0, 0, 0); gl.uniform3f(u.MD, 1, 1, 1); gl.uniform4f(u.FL, 0, 0, 0, 0); }
  var QB = null; function skyQuad() { if (!QB) QB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 0, J.W, 0, 1, 0, 0, J.sky, 0, 1, J.W, J.sky, 1, 1]), gl.STREAM_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 0); use(0, tex.sky); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function mshU(v, kd, tx, h) { var P = PR.msh, u = P.u; com(P, v); gl.uniform1i(u.P, 0); use(0, tx); gl.uniform1i(u.KD, kd); gl.uniform1f(u.HV, h); gl.uniform1f(u.OP, 1); gl.uniform4f(u.WP, 0, 0, 0, 0); gl.uniform1f(u.BL, 0); return u; }
  function mesh(v, o, kd, tx, h) { var u = mshU(v, kd, tx, h), w = o.wipe; if (kd === 2) gl.uniform4f(u.TR, o.rx, o.r, Math.max(40, o.r - o.y), o.d * 40 % 7); if (w) { gl.uniform4fv(u.WP, w); gl.uniform3f(u.WC, 1, .8, .4); } if (o.move) { gl.uniform1i(u.KD, 3); gl.uniform1f(u.SKW, o.move.skw || 0); gl.uniform1f(u.FH, 1e6); gl.uniform1i(u.PT, 0); figU(u, o.move); } gl.bindVertexArray(VA.msh); gl.drawArrays(gl.TRIANGLES, o.a, o.n); }
  function someone(v, o, a) { var u = mshU(v, 3, tex.ob, hv(J.zf / a.z)), G = o.fig, f = (G.flip ? -1 : 1), p = o.part, n = p && p.n, e = [], i; figU(u, a); gl.uniform1f(u.SKW, 0); gl.uniform1f(u.FH, G.h); gl.uniform1f(u.OP, a.al); gl.uniform1i(u.PT, p ? { arm: 1, foot: 2, wing: 3 }[p.t] : 0); gl.uniform1f(u.BRE, o.nk ? a.br : 0);
    if (o.pj) { gl.uniform4fv(u.PJ, o.pj); gl.uniform2f(u.AG, (p.t === 'arm' ? a.a : a.w)[n] * f, (p.t === 'arm' ? a.b : a.wb)[n] * f); } else if (p) gl.uniform2f(u.FT, a.f[n * 2] * G.h * f, a.f[n * 2 + 1] * G.h);
    if (!p && o.sl) { gl.uniform4fv(u.PR, o.pr); gl.uniform2f(u.AR, o.sl.length ? a.a[o.sl[0]] * f : 0, o.sl.length > 1 ? a.a[o.sl[1]] * f : 0); } gl.uniform1f(u.HD, o.nk ? a.head * f : 0); gl.uniform2fv(u.NK, o.nk || [0, 0]); if (o.nk) gl.uniform3f(u.SW, a.sway[0], a.sway[1], a.sway[2]); else gl.uniform3f(u.SW, 0, 0, 0);
    for (i = 0; i < 3; i++) e.push.apply(e, o.eyes && o.eyes[i] || [0, 0, 0, 0]); gl.uniform4fv(u.EY, e); gl.uniform1f(u.BL, a.blink); gl.uniform2f(u.TS, 1 / J.ob[0], 1 / J.ob[1]); gl.bindVertexArray(VA.msh); gl.drawArrays(gl.TRIANGLES, o.a, o.n); }
  function recd(v, mode, r, h, a) { var P = PR.stk, u = P.u, S = SC.P; com(P, v); use(0, tex.br); gl.uniform1i(u.BR, 0); gl.uniform1i(u.MODE, mode); gl.uniform1f(u.ZF, J.zf); gl.uniform1f(u.HV, h || 0); gl.uniform4f(u.WT, S.water, S.stream ? 1 : 0, S.swell * J.k, 0); gl.uniform4fv(u.GW, S.grow || [0, 0, 0, 0]); if (a) { bright(u); figU(u, a); gl.uniform1f(u.FH, a.o.fig.h); gl.uniform4fv(u.BA, a.o.ba); gl.uniform2fv(u.BB, a.o.bb); } gl.bindVertexArray(VA.stk); strip(BUF.strip); recs(BUF.rec, r[0] * 36); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SG + 1) * 2, r[1]); }
  function dynd(v, g) { var P = PR.stk, u = P.u; com(P, v); use(0, tex.br); gl.uniform1i(u.BR, 0); gl.uniform1i(u.MODE, 0); gl.uniform1f(u.HV, g.h); gl.bindVertexArray(VA.dyn); strip(BUF.strip); recs(BUF.dyn, g.a * 36); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SG + 1) * 2, g.n); }
  function oned(v, g) { var P = PR.one, u = P.u, d = new Float32Array(g.one.V); com(P, v); gl.uniform1f(u.HV, g.h); gl.uniform3fv(u.CC, g.one.C); gl.bindVertexArray(VA.one); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.one); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, d.length / 8); }
  function emit(v, e, h) { if (e.op <= 0 || !e.n) return; var P = PR.emt, u = P.u; com(P, v); use(0, tex.br); gl.uniform1i(u.BR, 0); if (e.halo) bright(u); gl.uniform1i(u.MODE, e.m); gl.uniform1f(u.HV, h); gl.uniform4fv(u.E, e.E); gl.uniform4fv(u.E2, e.E2); gl.uniform4f(u.E3, e.sp, e.op, e.q, e.id); gl.uniform3fv(u.CC, e.C); gl.bindVertexArray(VA.emt); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SG + 1) * 2, Math.round(e.n)); }
  this.lost = function () { return gl.isContextLost(); }; this.reboot = function () { tex = {}; QB = null; boot(); };
  try { boot(); } catch (e) { console.warn(e); this.ok = false; this.err = e.message; }
};
