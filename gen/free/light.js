// gen/free/light.js — THE LIGHT, as Fred made Him: a person made only of light. No face, no robe (gen/characters.mjs has the why:
// 1 John 1:5, John 1:14). His colours are the book's one palette, LIGHT_PAL in gen/engine.mjs. Poses are bones; the painter lays strokes on them.
// a limb: [x0,y0,r0, x1,y1,r1]. groups go back → front; root = where a limb grows out of the body, so no edge is drawn there.
const fan=(x,y,a,s=1,f=1,sp=1)=>[[x,y,24*s,x+Math.cos(a)*20*s,y+Math.sin(a)*20*s,24*s],...[-.74,-.25,.24,.70].map((d,i)=>[x+Math.cos(a+d)*20*s,y+Math.sin(a+d)*20*s,12*s,x+Math.cos(a+d*sp)*[53,60,58,49][i]*s,y+Math.sin(a+d*sp)*[53,60,58,49][i]*s,11*s]),[x,y,13*s,x+Math.cos(a+f*1.55)*45*s,y+Math.sin(a+f*1.55)*45*s,11.5*s]];      // Dec 31: a small round hand like the child's, short full fingers
// the same hand with every finger a thing of its own (Dec 28): palm first, then thumb and fingers, each growing out of the palm
const hand=(x,y,a,s,f,F)=>{const c=Math.cos(a),n=Math.sin(a),q=(u,v)=>[x+(c*u-n*v*f)*s,y+(n*u+c*v*f)*s],R=[...q(22,0),46*s],L=(p,r)=>{const o=[];for(let i=0;i<p.length-1;i++)o.push([...q(...p[i]),r[i]*s,...q(...p[i+1]),r[i+1]*s]);return{root:R,c:o,fi:1};};return[{c:[[...q(-8,0),25*s,...q(22,0),27*s]]},...F.map(([p,r])=>L(p,r))];};
const OPENF=[[[[4,-16],[14,-42],[30,-58]],[13,11,8.5]],[[[26,-19],[58,-34],[82,-44]],[10.5,9.5,7.5]],[[[30,-7],[66,-13],[95,-17]],[10.5,9.5,7.5]],[[[30,6],[64,9],[91,10]],[10.5,9.5,7.5]],[[[26,18],[54,28],[76,34]],[10,8.5,7]]];
const CUPF=[[[[20,-16],[52,-20],[76,-38]],[9.5,8.5,7]],[[[24,-2],[66,-5],[94,-25]],[10.5,9.5,7.5]],[[[24,12],[70,11],[99,-9]],[10.5,9.5,7.5]],[[[20,27],[62,29],[90,11]],[10.5,9.5,7.5]],[[[-6,-14],[8,-44],[28,-64]],[14,12,9]]];
const POSE={
 // running, arms thrown wide (Luke 15:20)
 ran:{a:[425,985],head:[452,128,96],g:[
  {root:[545,590,95],c:[[530,585,60,628,706,50],[628,706,50,742,790,31],[742,790,29,786,748,20]]},
  {root:[480,600,95],c:[[490,585,64,424,745,52],[424,745,52,462,915,33],[462,915,32,398,958,24]]},
  {hip:[512,585,92],c:[[458,215,38,470,270,48],[400,300,46,558,290,46],[478,335,88,498,470,66],[498,470,66,508,560,74]]},
  {root:[552,292,78],c:[[556,292,45,690,268,35],[690,268,35,812,168,25],...fan(822,158,-.72,1.05,-1)]},
  {root:[405,302,78],c:[[402,302,45,276,318,36],[276,318,36,148,238,26],...fan(138,230,-2.52,1.08,1)]}]},
 // kneeling to the child's height, both hands held out (Luke 19:10)
 came:{a:[470,840],head:[392,150,98],g:[
  {root:[400,318,70],c:[[410,318,42,322,387,34],[322,387,34,228,408,25],...fan(217,411,Math.PI-.02,1.14,1)]},
  {root:[540,600,120],c:[[545,600,70,390,716,58],[390,716,56,470,800,44],[470,800,44,690,806,32],[690,804,29,740,778,27]]},
  {c:[[410,240,40,428,292,50],[446,340,84,500,470,74],[500,470,74,540,600,88],[540,600,86,360,734,64],[360,734,60,430,798,48],[430,798,46,640,806,33],[640,804,29,694,782,27]]},
  {root:[472,330,80],c:[[474,326,50,412,435,38],[412,435,38,304,465,27],...fan(293,468,Math.PI-.03,1.2,1)]}]},
 // on the cross (1 Cor 15:3); 0,0 is where the beams meet
 paid:{a:[0,0],head:[-26,-78,80],g:[
  {root:[42,330,70],c:[[42,330,50,46,500,41],[46,500,41,18,664,28],[16,664,26,14,716,24]]},
  {root:[-42,330,70],c:[[-42,330,50,-44,500,41],[-44,500,41,-14,668,29],[-10,668,28,-10,732,25]]},
  {root:[100,38,54],sh:[100,38,0],c:[[100,38,41,204,35,32],[204,35,32,336,0,23],...fan(344,-2,-.16,.90,-1)]},
  {root:[-100,38,54],sh:[-100,38,0],c:[[-100,38,41,-204,35,32],[-204,35,32,-336,0,23],...fan(-344,-2,Math.PI+.16,.90,1)]},
  {hip:[0,345,88],c:[[-14,-10,34,-4,30,46],[-78,44,42,78,44,42],[0,92,80,2,214,58],[2,214,58,0,300,64],[-16,214,50,-41,352,48],[16,214,50,41,352,48]]}],wounds:[[-352,-3,9],[352,-3,9],[-9,706,9],[52,176,11]]}};
// ── the whole book needs Him doing many things: name the joints, and He is built the same way every time (Dec 26)
function man(o){const{head,ch,hip}=o,g=[],B=[],F=[];   // o and the names (l0 a1 T H) stay with the pose, so that a scene can bend it further (scenes.js)
 // Dec 29, Fred: "both legs are attached to one point": each leg hangs from its own side of the hips and goes straight down, short and sturdy; between them there is air
 for(const[i,l]of(o.legs||[]).entries())g.push({id:'l'+i,root:[l[0],l[1],84],c:[[l[0],l[1],o.hw==null?54:47,l[2],l[3],o.hw==null?46:42],[l[2],l[3],o.hw==null?46:42,l[4],l[5]-6,31],[l[4],l[5]+8,30,l[6]+Math.sign(l[6]-l[4])*9,l[7]-2,31,l[8]]]});      // Dec 31, Fred: "1 feet and 1 stump": the leg grows slender toward the ankle, and below it is a round foot
 // Dec 29, Fred: "the light's hands … look like it's attached to his chest instead of his shoulders": an arm begins at the END of the shoulders, outside the chest,
 // rises a little when it is lifted, and none of its strokes reaches in past the joint (sh, painter.js). The hand stays where the pose put it.
 // Dec 29, Fred: "the light character's arms are too long": the poses say where an arm goes; it goes four fifths of the way there, so that hanging down the hand rests at the hip
 const AR=(o.arms||[]).map(a=>({...a,p:a.p.map((v,q)=>a.p[q%2]+(v-a.p[q%2])*(a.len||.80))})),SW=(o.sw||76)*1.36;for(const[i,a]of AR.entries()){const dx=a.p[0]-ch[0],si=dx<0?-1:1,out=a.out!=null?a.out:Math.abs(dx)<34||(a.p[2]-a.p[0])*si<-20&&o.hw!=null?0:Math.max(0,SW-Math.abs(dx)),up=Math.max(0,Math.min(1,(a.p[1]-a.p[3]+30)/130)),X=a.p[0]+si*out,Y=a.p[1]-30*up,E=a.p[2]+si*out*.55;
  (a.back?B:F).push({id:'a'+i,over:a.over,root:[X,Y,54],...(out?{sh:[X,Y,ch[0]]}:{}),c:[[X,Y,43,E,a.p[3],35],[E,a.p[3],35,a.p[4],a.p[5],26],...fan(a.p[4]+Math.cos(a.a)*10,a.p[5]+Math.sin(a.a)*10,a.a,1.2,a.f||1)]});}
 const nx=(head[0]+ch[0])/2,wx=(ch[0]*.45+hip[0]*.55),wy=(ch[1]*.45+hip[1]*.55);
 const T={id:'T',hip:[hip[0],hip[1],92],c:[[nx,head[1]+84,40,ch[0],ch[1]-6,64],[ch[0]-SW*.86,ch[1]-10,38,ch[0]+SW*.86,ch[1]-10,38],[ch[0],ch[1]+30,82,wx,wy,68],[wx,wy,70,hip[0],hip[1]-16,o.hw==null?66:59],...[-1,1].map(e=>[wx+e*(o.hw??44)*.45,wy,54,hip[0]+e*(o.hw??44),hip[1]+(o.hw==null?84:18),o.hw==null?52:43])]};
 return{o,a:o.a,h:o.h||885,hands:AR.map(a=>[a.p[4]+Math.cos(a.a)*43,a.p[5]+Math.sin(a.a)*43]),head:[head[0],head[1],101],g:[...B,...g,T,...F,...(o.live?[{id:'H',c:[[head[0],head[1]-10,101,head[0]+3,head[1]+18,89]]}]:[])],wounds:o.wounds};}
// Dec 27: only the feet, for Him as for the child: the body is one shape down to the ground and two small feet come out of it
const L1=[402,612,398,745,395,858,378,896],L2=[498,612,502,745,505,858,522,896],S0={head:[450,125],ch:[450,318],hip:[450,590],legs:[L1,L2],a:[450,926]};
const mir=p=>p.map((v,i)=>i%2?v:900-v),HP=Math.PI/2;
Object.defineProperty(POSE,'man',{value:man});Object.assign(POSE,{
 // running, leaning into it, both hands already out for the child (Luke 15:20). Faces left.
 ran:man({head:[352,150],ch:[418,330],hip:[540,585],a:[372,890],h:862,sw:60,hw:22,arms:[{back:1,p:[392,318,270,250,150,196],a:Math.PI+.42,f:1},{p:[470,335,372,440,226,424],a:Math.PI+.12,f:1}],legs:[[572,592,656,690,764,688,806,734],[504,600,424,690,404,822,352,858]]}),
 walk:man({...S0,head:[440,128],arms:[{back:1,p:[384,322,322,460,292,590],a:HP+.3,f:-1},{p:[520,322,588,452,574,588],a:HP+.1,f:1}],legs:[[498,612,508,745,514,872,516,906],[402,612,392,738,384,838,364,872]]}),
 open:man({...S0,arms:[{p:[376,322,276,436,160,470],a:Math.PI-.22,f:-1},{p:mir([376,322,276,436,160,470]),a:.22,f:1}]}),
 wide:man({...S0,arms:[{p:[376,312,250,310,112,250],a:Math.PI+.42,f:1},{p:mir([376,312,250,310,112,250]),a:-.42,f:-1}],wounds:[[150,256,9],[750,256,9],[384,890,8],[516,890,8]]}),
 up:man({...S0,arms:[{p:[380,308,286,184,206,38],a:-HP-.50,f:1},{p:mir([380,308,286,184,206,38]),a:-HP+.50,f:-1}]}),
 reach:man({...S0,head:[462,128],arms:[{back:1,p:[384,322,330,462,318,598],a:HP+.1,f:-1},{p:[520,318,664,350,806,308],a:-.22,f:-1}]}),
 hold:man({...S0,head:[458,130],arms:[{back:1,p:[384,322,322,456,330,590],a:HP,f:-1},{p:[516,314,628,216,676,76],a:-HP+.2,f:-1}]}),
 // seen from behind, walking, His hand let down to the child's height
 lead:man({keep:0,...S0,arms:[{p:[380,322,292,440,226,566],a:HP+.42,f:-1},{p:[520,322,578,456,570,592],a:HP,f:1}],legs:[[402,612,397,745,394,870,384,904],[498,612,505,740,508,838,518,870]]}),
 // the child on His arm (Luke 15:5). Faces right; the near arm goes round him.
 carry:man({...S0,head:[404,134],ch:[420,322],hip:[436,590],arms:[{back:1,p:[470,330,580,420,690,400],a:-.3,f:-1},{over:1,p:[400,338,500,498,668,486],a:-.22,f:-1}],legs:[L1,L2]}),
 // one arm keeps the door, the other says come in (Rev 3:8, 22:17)
 door:man({...S0,arms:[{p:[380,316,304,404,232,262],a:-Math.PI/2-.30,f:1},{p:[520,322,628,430,744,498],a:.42,f:1}]}),
 // lifting the child up over His head; the child upon His shoulders (Luke 15:5); hand in hand with them all
 // Dec 30: the child is HELD, a hand on each side of the hoodie, and does not stand on His head
 toss:man({...S0,arms:[{len:1,p:[384,306,276,150,306,-34],a:-HP+.34,f:1},{len:1,p:mir([384,306,276,150,306,-34]),a:-HP-.34,f:-1}]}),
 ride:man({...S0,head:[450,150],arms:[{len:.97,p:[374,322,256,418,322,318],a:-1.05,f:1},{len:.97,p:mir([374,322,256,418,322,318]),a:Math.PI+1.05,f:-1}]}),
 ring:man({...S0,arms:[{p:[376,322,266,470,168,600],a:Math.PI-.75,f:-1},{p:mir([376,322,266,470,168,600]),a:.75,f:1}]}),
 // He made me with His own hands (Psalm 119:73): two hands, and the child sitting in them
 cup:{a:[0,0],h:900,g:[{c:[[1100,-330,150,640,20,116],[640,20,110,330,112,78]]},...hand(262,108,Math.PI-.02,2.75,-1,CUPF),{c:[[-1100,-330,150,-640,20,116],[-640,20,110,-330,112,78]]},...hand(-262,108,.02,2.75,1,CUPF)]},
 // the same on a wide page (Dec 31): His arms come down from above, so the words at the foot of the left side stand on the quiet night and not on Him
 cupw:{a:[0,0],h:900,g:[{c:[[690,-1040,116,480,-400,100],[480,-400,100,402,-60,92],[402,-60,92,330,112,78]]},...hand(262,108,Math.PI-.02,2.75,-1,CUPF),{c:[[-690,-1040,116,-480,-400,100],[-480,-400,100,-402,-60,92],[-402,-60,92,-330,112,78]]},...hand(-262,108,.02,2.75,1,CUPF)]},
 // kneeling close, an arm round him
 near:{...POSE.came,h:760},
 // only His arm, reaching down out of heaven (John 1:3)
 arm:{a:[0,0],h:900,g:[{c:[[-900,-760,150,-420,-330,112],[-420,-330,112,-90,-60,66],...fan(-70,-44,.62,2.3,-1)]}]},
 hands:{a:[0,0],h:900,g:[{c:[[-560,-760,92,-420,-420,78],[-420,-420,76,-262,-190,46]]},...hand(-252,-174,.95,1.85,1,OPENF),{c:[[560,-760,92,420,-420,78],[420,-420,76,262,-190,46]]},...hand(252,-174,Math.PI-.95,1.85,-1,OPENF)]}
});
// drawn over the child: His head, between the two small feet
POSE.ridehead={...POSE.ride,g:[]};POSE.came.h=860;POSE.paid.h=820;
for(const p of Object.values(POSE))if(p.head&&!p.g.some(g=>g.head))p.g.push({id:'H',head:1,c:[[p.head[0],p.head[1]-p.head[2]*.10,p.head[2],p.head[0]+p.head[2]*.03,p.head[1]+p.head[2]*.20,p.head[2]*.86]]});
for(const p of Object.values(POSE))p.g.sort((a,b)=>(a.over?1:0)-(b.over?1:0));
const seg=(b,x,y)=>{const dx=b[3]-b[0],dy=b[4]-b[1],L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-b[0])*dx+(y-b[1])*dy)/L)),r=b[2]+(b[5]-b[2])*t;return[Math.hypot(x-b[0]-dx*t,y-b[1]-dy*t)-r,r,dx/Math.sqrt(L),dy/Math.sqrt(L)];};
// distance to a group (soft joints), with the way the paint should run and how thick the limb is there
function limb(g,x,y){let d=1e3,r=30,ux=0,uy=0,W=0;for(const b of g.c){const k=b[2]<17&&b[5]<17?5:16;const[q,rr,a,c]=seg(b,x,y),h=Math.max(0,Math.min(1,.5+.5*(d-q)/k));d=d+(q-d)*h-k*h*(1-h);const w=Math.exp(-Math.max(-60,q)/9);let sg=(ux*a+uy*c)<0?-1:1;ux+=a*w*sg;uy+=c*w*sg;W+=w;r=r+(rr-r)*h;}const n=Math.hypot(ux,uy)||1;return[d,r,ux/n,uy/n];}
const lightSDF=(P,x,y)=>{let d=1e3;for(const g of P.g)d=Math.min(d,limb(g,x,y)[0]);return d;};
