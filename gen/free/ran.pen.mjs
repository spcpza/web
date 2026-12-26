// The Father's face — joy, in a dozen small marks. H = head space (same numbers as ran.glsl)
const roll=-.12,turn=-.20,S=1.10,FP=[.62,-.05,3.0];
const W=([x,y,z])=>{x*=S;y*=S;z*=S;let c=Math.cos(roll),s=Math.sin(roll);[x,y]=[c*x-s*y,s*x+c*y];x+=0;y+=2.05;z-=.34;x-=.07*(y-1);c=Math.cos(turn);s=Math.sin(turn);return[c*x-s*z+FP[0],y+FP[1],s*x+c*z+FP[2]];};
const m=(a,b,w,c1,c2,bn=0,op=.9)=>[W(a),W(b),w,c1,c2,bn,op],o=[];
for(const s of [-1,1]){
  o.push(m([s*.012,-.005,-.13],[s*.075,-.002,-.118],.030,0xf4b878,0xe89a5c,0,.55));          // the warm hollow of the eye
  o.push(m([s*.020,.004,-.13],[s*.066,.002,-.122],.0095,0x5a2a1c,0x7a3a20,s*-.34));            // an eye creased shut with joy
  o.push(m([s*.016,.043,-.128],[s*.076,.040,-.115],.013,0xd9a04c,0xb87830,s*-.24));            // brow lifted
  o.push(m([s*.040,-.043,-.125],[s*.070,-.030,-.112],.026,0xf79a78,0xffb890,0,.6));            // cheek
}
o.push(m([.004,.018,-.140],[.010,-.030,-.150],.012,0xe8a868,0xd98a50,.05,.7));
o.push(m([-.012,-.036,-.150],[.014,-.036,-.150],.010,0xc8703c,0xd98a50,.2,.7));
o.push(m([-.036,-.078,-.146],[.036,-.076,-.146],.021,0x8a2c24,0xa8402c,-.30));               // laughing
o.push(m([-.024,-.072,-.150],[.024,-.071,-.150],.008,0xfff8e8,0xffeed0,-.24));
o.push(m([-.050,-.060,-.146],[-.004,-.054,-.152],.013,0xfff0c0,0xe8b860,.18));o.push(m([.050,-.059,-.146],[.004,-.054,-.152],.013,0xfff0c0,0xe8b860,-.18)); // moustache
export default o;
