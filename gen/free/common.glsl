vec2 map(vec3 p){ if(SEEN<.5&&SEL.x>1) return mapS(p); vec2 r=mapO(p); if(SEEN<.5) return r; vec2 q=him(p); return q.x<r.x?q:r; }
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shadow(vec3 o,vec3 d,float mx,float k){float t=.05,s=1.;for(int i=0;i<70;i++){float h=mapO(o+d*t).x;s=min(s,k*h/t);if(s<.01||t>mx)break;t+=clamp(h,.03,1.2);}return clamp(s,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<5;i++){float h=.07*float(i*i);s+=w*max(0.,h-map(p+n*h).x);w*=.55;}return clamp(1.-1.5*s,0.,1.);}
vec2 proj(vec3 p){vec3 q=p-CAM.xyz;return vec2(q.x/q.z*CAM.w*(1./ASP)+.5-LENS.y,LENS.x-q.y/q.z*CAM.w);}
vec3 march(vec3 ro,vec3 rd,float far){ float t=.5;vec2 h=vec2(0);for(int i=0;i<300;i++){h=map(ro+rd*t);if(h.x<.0006*t)return vec3(t,h.y,1.);t+=h.x;if(t>far)break;}return vec3(t,0.,0.);}
vec2 flowOf(vec3 p,vec3 tg,float t){vec2 f=(proj(p+tg*.02*t)-proj(p))*vec2(ASP,1.);return length(f)>1e-6?normalize(f):vec2(0,1);}
