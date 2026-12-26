// His face, bent over the child: open, gentle eyes looking down; a small smile.
const S=1.10,HP=[.50,0,1.05],HR=.62,R=(a,x,y)=>{const c=Math.cos(a),s=Math.sin(a);return[c*x-s*y,s*x+c*y];};
const W=([x,y,z])=>{x*=S;y*=S;z*=S;[y,z]=R(-.24,y,z);[x,y]=R(.14,x,y);x-=.03;y+=1.50;z-=.46;[x,z]=R(-HR,x,z);return[x+HP[0],y+HP[1],z+HP[2]];};
const m=(a,b,w,c1,c2,bn=0,op=.9)=>[W(a),W(b),w,c1,c2,bn,op],o=[];
for(const s of [-1,1]){o.push(m([s*.012,-.004,-.13],[s*.075,.0,-.118],.030,0xe8a068,0xd98a50,0,.55));o.push(m([s*.022,-.004,-.13],[s*.064,-.004,-.122],.012,0x4a2218,0x6a3420,s*.20));o.push(m([s*.016,.040,-.128],[s*.076,.030,-.115],.013,0xb87a34,0x9a5c28,s*-.18));o.push(m([s*.042,-.045,-.125],[s*.070,-.034,-.112],.024,0xf09070,0xffb088,0,.5));}
o.push(m([.002,.018,-.140],[.006,-.032,-.150],.012,0xd98a50,0xc87840,.05,.7));
o.push(m([-.024,-.080,-.148],[.024,-.080,-.148],.011,0x9a3c30,0x8a2c24,.26));
export default o;
