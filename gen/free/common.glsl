vec2 map(vec3 p){ vec2 r=mapO(p),q=him(p); return q.x<r.x?q:r; }
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shadow(vec3 o,vec3 d,float mx,float k){float t=.05,s=1.;for(int i=0;i<70;i++){float h=mapO(o+d*t).x;s=min(s,k*h/t);if(s<.01||t>mx)break;t+=clamp(h,.03,1.2);}return clamp(s,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<5;i++){float h=.07*float(i*i);s+=w*max(0.,h-map(p+n*h).x);w*=.55;}return clamp(1.-1.5*s,0.,1.);}
vec2 proj(vec3 p){vec3 q=p-CAM.xyz;return vec2(q.x/q.z*CAM.w*RES.y/RES.x+.5-LENS.y,LENS.x-q.y/q.z*CAM.w);}
vec3 himCol(float mt,vec3 p,vec3 n,vec3 rd){ float cr=clamp(map(p+n*.05).x/.05,0.,1.)*clamp(map(p+n*.13).x/.10,0.,1.); float f=.20+.42*max(dot(n,normalize(vec3(-.55,.50,-.62))),0.)+.42*cr,edge=pow(1.-max(dot(n,-rd),0.),1.8);
 if(mt==20.) return ramp(f-.10*edge,0xb8482e,0xee9440,0xffd068,0xfff0b8,0xfffdf2);
 if(mt==21.) return ramp(f*.92-.20*edge,0x5a1048,0xac1f3c,0xe64a2c,0xff9444,0xffd888);
 if(mt==22.) return ramp(f*.88-.18*edge,0x7a3230,0xb8623c,0xe8a068,0xffd6a0,0xfff4dc);
 return ramp(f*.80-.14*edge+.10*sin(p.x*70.+p.y*46.),0x6a3020,0xa8602a,0xdc9a3e,0xffd97a,0xfff6d0);}
vec3 kidCol(float mt,vec3 p,vec3 n,float v,float rim){ float sf=max(dot(n,normalize(vec3(-.5,.55,-.6))),0.),cr=clamp(map(p+n*.045).x/.045,0.,1.)*clamp(map(p+n*.11).x/.09,0.,1.);
 if(mt==10.) return ramp(-.04+.28*sf*cr+.20*cr+v*.42+.44*rim,0x141a5c,0x2348b4,0x3a88e8,0x9bdcfa,0xfff2c0);
 return ramp(.14+.2*sf+v*.6+.4*rim,0x1c1230,0x4a2c3c,0x855042,0xd99a5e,0xffe0a0);}
vec3 march(vec3 ro,vec3 rd,float far){ float t=.5;vec2 h=vec2(0);for(int i=0;i<300;i++){h=map(ro+rd*t);if(h.x<.0006*t)return vec3(t,h.y,1.);t+=h.x;if(t>far)break;}return vec3(t,0.,0.);}
vec2 flowOf(vec3 p,vec3 tg,float t){vec2 f=(proj(p+tg*.02*t)-proj(p))*vec2(RES.x/RES.y,1.);return length(f)>1e-6?normalize(f):vec2(0,1);}
