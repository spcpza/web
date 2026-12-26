#version 300 es
precision highp float; precision highp int;
layout(location=0) out vec4 o0; // rgb colour, a = material
layout(location=1) out vec4 o1; // flow.xy (screen, y down), depth, light value
uniform vec2 RES, OFF; uniform float OV; uniform ivec2 SEL; // OV: painted this much wider than the page, for the tilt. SEL: 0 all · 1 sky · 2 ground · 3 tree y · 4 what is built
#define ASP (RES.x/RES.y/OV)
 uniform vec4 CAM; uniform vec4 LENS; // CAM xyz pos, w focal(heights) ; LENS x=horizon(0..1 from top) y=yaw shift
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sph(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float rc(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cone(vec3 p,float h,float r){vec2 q=vec2(length(p.xz),p.y);vec2 n=normalize(vec2(h,r));return max(dot(q-vec2(0,h),n),-p.y);}
float pyr(vec3 p,float h,float r){p.xz=abs(p.xz);float m=max(p.x,p.z);vec2 n=normalize(vec2(h,r));return max(dot(vec2(m,p.y-h),n),-p.y);}
float d2(vec3 v){return dot(v,v);}
float tri(vec3 p,vec3 a,vec3 b,vec3 c){vec3 ba=b-a,pa=p-a,cb=c-b,pb=p-b,ac=a-c,pc=p-c,n=cross(ba,ac);
 return sqrt((sign(dot(cross(ba,n),pa))+sign(dot(cross(cb,n),pb))+sign(dot(cross(ac,n),pc))<2.)?
 min(min(d2(ba*clamp(dot(ba,pa)/d2(ba),0.,1.)-pa),d2(cb*clamp(dot(cb,pb)/d2(cb),0.,1.)-pb)),d2(ac*clamp(dot(ac,pc)/d2(ac),0.,1.)-pc)):dot(n,pa)*dot(n,pa)/d2(n));}
vec3 hx(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
vec3 ramp(float v,int a,int b,int c,int d,int e){v=clamp(v,0.,1.)*4.;vec3 r=mix(hx(a),hx(b),smoothstep(0.,1.,v));r=mix(r,hx(c),smoothstep(1.,2.,v));r=mix(r,hx(d),smoothstep(2.,3.,v));return mix(r,hx(e),smoothstep(3.,4.,v));}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell2(vec3 p,float r){return ell(p,vec3(r,r*.92,r*.92));}
vec3 rotxy(vec3 p,float a){p.xy=rot(a)*p.xy;return p;}
