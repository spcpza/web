// gen/free/light.js — THE LIGHT, as Fred made Him: a person made only of light. No face, no robe (gen/characters.mjs has the why:
// 1 John 1:5, John 1:14). His colours are the book's one palette, LIGHT_PAL in gen/engine.mjs. Poses are bones; the painter lays strokes on them.
// a limb: [x0,y0,r0, x1,y1,r1]. groups go back → front; root = where a limb grows out of the body, so no edge is drawn there.
const fan=(x,y,a,s=1,f=1)=>[[x,y,24*s,x+Math.cos(a)*20*s,y+Math.sin(a)*20*s,24*s],...[-.62,-.22,.17,.55].map((d,i)=>[x+Math.cos(a+d)*24*s,y+Math.sin(a+d)*24*s,11*s,x+Math.cos(a+d)*[60,68,66,56][i]*s,y+Math.sin(a+d)*[60,68,66,56][i]*s,8.5*s]),[x,y,12*s,x+Math.cos(a+f*1.35)*46*s,y+Math.sin(a+f*1.35)*46*s,9*s]];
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
  {root:[400,318,70],c:[[410,318,42,300,404,34],[300,404,34,182,430,25],...fan(170,434,Math.PI-.02,1.02,1)]},
  {root:[540,600,120],c:[[545,600,70,390,716,58],[390,716,56,470,800,44],[470,800,44,690,806,34],[690,806,30,742,772,20]]},
  {c:[[410,240,40,428,292,50],[446,340,84,500,470,74],[500,470,74,540,600,88],[540,600,86,360,734,64],[360,734,60,430,798,48],[430,798,46,640,806,38]]},
  {root:[472,330,80],c:[[474,326,50,396,462,38],[396,462,38,262,500,27],...fan(250,503,Math.PI-.03,1.1,1)]}]},
 // on the cross (1 Cor 15:3); 0,0 is where the beams meet
 paid:{a:[0,0],head:[-26,-78,80],g:[
  {root:[26,330,70],c:[[28,330,52,44,500,43],[44,500,43,16,664,28],[16,664,26,14,716,24]]},
  {root:[-26,330,70],c:[[-28,330,54,-34,500,44],[-34,500,44,-10,668,29],[-10,668,28,-10,732,25]]},
  {root:[78,40,64],c:[[74,42,42,230,34,32],[230,34,32,392,-8,23],...fan(400,-10,-.16,.92,-1)]},
  {root:[-78,40,64],c:[[-74,42,42,-230,34,32],[-230,34,32,-392,-8,23],...fan(-400,-10,Math.PI+.16,.92,1)]},
  {hip:[0,345,88],c:[[-14,-10,34,-4,30,46],[-78,44,42,78,44,42],[0,92,80,2,214,58],[2,214,58,0,316,68]]}],wounds:[[-408,-10,9],[408,-10,9],[-9,706,9],[52,176,11]]}};
for(const p of Object.values(POSE))p.g.push({head:1,c:[[p.head[0],p.head[1]-p.head[2]*.10,p.head[2],p.head[0]+p.head[2]*.03,p.head[1]+p.head[2]*.20,p.head[2]*.86]]});
const seg=(b,x,y)=>{const dx=b[3]-b[0],dy=b[4]-b[1],L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-b[0])*dx+(y-b[1])*dy)/L)),r=b[2]+(b[5]-b[2])*t;return[Math.hypot(x-b[0]-dx*t,y-b[1]-dy*t)-r,r,dx/Math.sqrt(L),dy/Math.sqrt(L)];};
// distance to a group (soft joints), with the way the paint should run and how thick the limb is there
function limb(g,x,y){let d=1e3,r=30,ux=0,uy=0,W=0,k=16;for(const b of g.c){const[q,rr,a,c]=seg(b,x,y),h=Math.max(0,Math.min(1,.5+.5*(d-q)/k));d=d+(q-d)*h-k*h*(1-h);const w=Math.exp(-Math.max(-60,q)/9);let sg=(ux*a+uy*c)<0?-1:1;ux+=a*w*sg;uy+=c*w*sg;W+=w;r=r+(rr-r)*h;}const n=Math.hypot(ux,uy)||1;return[d,r,ux/n,uy/n];}
const lightSDF=(P,x,y)=>{let d=1e3;for(const g of P.g)d=Math.min(d,limb(g,x,y)[0]);return d;};
