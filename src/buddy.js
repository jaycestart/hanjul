// 혼자 하기의 컴퓨터 친구. 사람과 똑같이 단추만 누른다. 뛰기 전에 같은 물리로 몇 초 앞을 미리 해 보고, 되는 방법만 쓴다
import {PL,HOOK,PLATE,LIFT,LOWY} from './level.js';import {step,clone,plX,plY,hkAt,solid,zapOn,HEAD,ROPE,L,R,U,F,B} from './sim.js';
// 길의 순서: 저울 승강기 두 칸은 같은 순서다
export const ORD=[],AT=[];for(const o of PL){if(o.lift>=0&&PL[o.i-1].lift===o.lift)ORD[o.i]=ORD[o.i-1];else{ORD[o.i]=AT.length;AT.push([])}AT[ORD[o.i]].push(o.i)}
const LAST=AT.length-1,back=o=>o.z-o.d/2,front=o=>o.z+o.d/2,cl=(v,a,b)=>v<a?a:v>b?b:v;
// 순서 n 에서 다음으로 넘어가는 사이에 있는 고리들
export const HK=AT.map((a,n)=>n&&n<LAST?HOOK.filter(h=>h.z>front(PL[a[0]])&&h.z<back(PL[AT[n+1][0]])):[]);
const dir=(x,z,e=.22)=>(x>e?R:x<-e?L:0)|(z>e?F:z<-e?B:0);
export const newBuddy=()=>({l:0,b:0,pl:null,c:0,w:0,still:0,stay:0,sx:0,sz:0,job:''});
const SW=[[3.6,0],[2.4,1],[2.8,0],[4.8,1],[4.4,0],[3,1],[2.1,0],[5.4,1]]; // 흔드는 방법: 줄 길이, 힘껏 차기
export const rise=(a,b)=>PL[b].y-PL[a].y,BIG=o=>o.y+1>LOWY?3.6:2.5;

// 계획 하나를 실행하는 손놀림. pl={k:방법, T:내릴 곳, h:잡을 고리, e:뛰는 자리, u:점프 누르는 시간, r:줄 길이, n:뛴 뒤 시간, a:떠난 곳}
export function act(s,i,pl){const p=s.p[i],m=s.p[1-i],T=PL[pl.T],g=p.on>=0||p.on===HEAD;
  if(p.hk>=0){pl.n++;return p.pb&U?0:U|F}
  if(g){if(pl.n>0&&p.on===pl.a&&pl.n>4)pl.n=0;const A=p.on>=0?PL[p.on]:null;if(!A)return dir(T.x-p.x,1);if(A.spring)return dir(plX(T,s.t)-p.x,1);const hx=pl.h>=0?hkAt(HOOK[pl.h],s.t)[0]:plX(T,s.t),x0=pl.k==='haul'?m.x:hx,w=pl.k==='go'?Math.max(.2,T.w/2-.45):.3,tx=cl(cl(p.x,x0-w,x0+w),plX(A,s.t)-A.w/2+.2,plX(A,s.t)+A.w/2-.2),
      lim=pl.k==='go'&&back(T)<front(A)?back(T)-.5:front(A)-pl.e,tz=pl.k==='haul'?cl(m.z,back(A)+.3,lim):lim,dx=tx-p.x,dz=tz-p.z;
    if(Math.abs(dx)<.45&&(dz<.12&&dz>-.5||pl.k==='haul'&&Math.abs(dz)<.4)){if(p.pb&U)return F;pl.n=1;pl.a=p.on;return U|(pl.k==='haul'?0:F)}return dir(dx,dz,.12)}
  pl.n++;
  if(pl.k==='swing'){const h=pl.h>=0?hkAt(HOOK[pl.h],s.t):null,q=h?h[0]:plX(T,s.t),x=dir(q-p.x-p.vx*.2,0);if(p.dg){const near=(h?h[2]:back(T))-p.z,low=pl.g&&p.vz>2&&Math.abs(p.z-m.z)<1.2&&s.L>pl.r-1.6;return x|(s.L>pl.r||low?U:0)|(p.vz>=-.3||near<(pl.g?9:1.6)?F:B)}return x|F|(m.y>p.y+.5||pl.n<30?U:0)}
  if(pl.k==='haul')return U|dir(m.x-p.x-p.vx*.15,p.y>T.y-.3?m.z-p.z:cl(m.z-p.z,-1,1),.35);
  // 튀어 오르는 발판을 거쳐 갈 때는 먼저 그 위로
  const V=pl.v>=0&&!pl.up?PL[pl.v]:null,G=V||T;if(V&&p.vy>12)pl.up=1;const vx=p.x+p.vx*.12,vz=p.z+p.vz*.12,gx=plX(G,s.t+6),x=vx<gx-G.w/2+.5?R:vx>gx+G.w/2-.5?L:0,z=vz<back(G)+.55?F:vz>front(G)-.55?B:0;
  return x|z|(pl.n<pl.u?U:0)}
// 미리 해 보기: 친구(사람)는 가만히 있다고 치고 끝까지 해 본다. 되면 걸린 시간, 안 되면 0
export function tryIt(s0,i,pl0,max){const s=clone(s0),pl={...pl0},p=s.p[i],m=s.p[1-i],mc=m.on>=0&&PL[m.on].cr?m.on:-1,o0=ORD[p.on>=0?p.on:pl.a??0],hm=m.hk,mz=m.on>=0&&PL[m.on].conv?m.z:null;let ok=0;
  for(let n=1;n<=max;n++){const b=ok?0:act(s,i,pl);i?step(s,0,b):step(s,b,0);if(mz!==null&&m.on>=0)m.z=mz;if(mc>=0)s.cr[mc]=1;if(s.dead||p.sl||m.sl)return 0;if(hm>=0?m.hk<0:m.on===-1&&!m.rl)return 0;if(pl.h>=0){if(p.hk===pl.h)return n;if(p.on>=0&&pl.n>8&&ORD[p.on]>o0)return n;continue}
    if(p.on>=0&&(p.on===pl.T||ORD[p.on]>=ORD[pl.T])){if(PL[p.on].spring)continue;if(++ok>=14)return n}else if(ok)return 0;if(p.y<Math.min(PL[pl.T].y,s0.p[i].y)-9)return 0}return 0}
function plans(s,i,a,ob,ol){const p=s.p[i],m=s.p[1-i],o=[],on=p.on>=0?p.on:a.b,go=(T,v=-1)=>{if(!solid(PL[T],s))return;for(const e of[.15,.7])for(const u of[60,9])o.push({k:'go',T,h:-1,v,e,u,r:0,n:0,a:on})};
  if(m.hk>=0){const h=HOOK[m.hk],n=Math.min(ob,LAST-1),nx=HK[n].find(q=>q.z>h.z+1),T=AT[n+1][0];const hs=nx?[nx.i,-1]:[-1];for(const q of hs)for(const[r,g]of SW)for(const e of[.15,.8])o.push({k:'swing',T,h:q,v:-1,e,u:60,r,g,n:0,a:on});return o}
  const lead=m.on>=0?ORD[m.on]:ol;for(let k=Math.min(lead,ob+3);k>ob;k--)for(const T of AT[k]){if(PL[T].lift>=0&&m.on===T)continue;if(PL[T].spring)continue;go(T);if(k-1>ob&&PL[AT[k-1][0]].spring)go(T,AT[k-1][0])}
  if(m.on>=0&&lead>ob&&PL[m.on].lift===undefined)for(const e of[.1,.8,1.6])o.push({k:'haul',T:m.on,h:-1,v:-1,e,u:0,r:0,n:0,a:on});
  return o}
// 한 박자마다 부른다. a 는 컴퓨터 친구의 기억. 누를 단추를 돌려준다
export function buddy(s,i,a,tries=1){const p=s.p[i],m=s.p[1-i];if(s.dead){Object.assign(a,newBuddy(),{stay:a.stay});a.l=a.b=0;return 0}
  if(m.on>=0&&m.on!==a.l){a.l=m.on;a.c=0}if(p.on>=0&&p.on!==a.b){a.b=p.on;a.c=0}const go=Math.abs(m.x-a.sx)+Math.abs(m.z-a.sz)>.05;a.still=go?0:a.still+1;a.sx=m.x;a.sz=m.z;if(p.sl){a.pl=null;return 0}
  const ob=ORD[a.b],ol=ORD[a.l],A=PL[a.b];a.job='';
  if(a.pl){const pl=a.pl;if(pl.n>0&&(p.on>=0&&p.on!==pl.a&&!PL[p.on].spring||p.hk>=0&&pl.h===p.hk)||++a.w>420||pl.n===0&&a.w>110)a.pl=null;else return act(s,i,pl)}
  if(p.hk>=0){a.job='hook';
    // 고리에 매달려 있다가, 사람이 다음 발판에 서면 줄에 매달려 끌려 올라간다
    if(m.on>=0&&ol>ob&&a.still>12){a.pl={k:'haul',T:m.on,h:-1,v:-1,e:0,u:0,r:0,n:1,a:-9};a.w=0;return act(s,i,a.pl)}
    if(m.hk>=0&&HOOK[m.hk].z>HOOK[p.hk].z){const T=AT[Math.min(LAST,ob+1)][0],h=HK[ob].find(q=>q.z>HOOK[m.hk].z+1);a.c++;for(let k=0;k<tries;k++){const pl={k:'swing',T,h:h?h.i:-1,v:-1,e:.2,u:60,r:SW[(a.c+k)%8][0],g:SW[(a.c+k)%8][1],n:1,a:-9};if(tryIt(s,i,pl,420)){a.pl=pl;a.w=0;return act(s,i,pl)}}}
    return 0}
  if(p.on===-1)return U|dir(m.x-p.x,m.z-p.z,.5)|(p.dg?0:0);
  if(p.on===HEAD)return dir(p.x>=m.x?1:-1,0);
  if(m.dg||a.stay||m.on===HEAD)return 0;                                  // 사람이 매달려 있으면 가만히 서서 끌어올린다
  if(m.on===-1&&m.hk<0)return m.y>p.y+.6||m.pop?0:walk(s,i,a,ob,ol,true);
  // 단추 발판: 사람이 건너는 동안 밟아 준다. 사람이 먼저 밟고 서 있으면 내가 건너간다
  let from=ob;const q=PLATE.find(q=>q.on===a.b||q.on===a.l);if(q){const k=PL.find(o=>o.link===q.i),me=m.on===q.on&&Math.abs(m.x-q.x)<.85&&Math.abs(m.z-q.z)<.85;
    if(ol<=ORD[k.i]&&a.b===q.on){if(!(me&&a.still>45)){a.job='plate';const z=q.z+.42;if(Math.abs(p.x-q.x)+Math.abs(p.z-z)<.35)return 0;return dir(q.x-p.x,z-p.z,.14)}
      return think(s,i,a,[...[.15,.7].flatMap(e=>[60,9].map(u=>({k:'go',T:k.i,h:-1,v:-1,e,u,r:0,n:0,a:a.b})))],tries,150)||0}
    if(a.b===k.i&&ol<ob)return think(s,i,a,[.15,.7].map(e=>({k:'go',T:k.i+1,h:-1,v:-1,e,u:60,r:0,n:0,a:a.b})),tries,150)||0}
  // 저울 승강기: 사람이 탄 반대쪽에 탄다. 내가 올라가는 쪽이면 먼저 다음 발판으로 간다
  if(A.lift>=0){a.job='lift';if(ol===ob){const up=A.s*s.lf[A.lift];if(PL[a.l].lift>=0&&a.l!==a.b&&up>LIFT[A.lift].r-.05)return think(s,i,a,[.15,.6].map(e=>({k:'go',T:AT[ob+1][0],h:-1,v:-1,e,u:60,r:0,n:0,a:a.b})),tries,200)||0;return Math.abs(p.x-A.x)>.5||Math.abs(p.z-A.z)>.6?dir(A.x-p.x,A.z-p.z,.3):0}if(ol<ob)return 0}
  // 곧 무너지거나 번개가 칠 발판에서는 사람보다 먼저라도 떠난다
  if(ol<=ob&&(A.cr||A.zap&&zapOn(A,s.t+50)===2||A.spring)&&ob<LAST){const r=think(s,i,a,AT[ob+1].flatMap(T=>[.15,.7].map(e=>({k:'go',T,h:-1,v:-1,e,u:60,r:0,n:0,a:a.b}))),tries,170);if(r)return r}
  if(ol>ob||m.hk>=0){const o=plans(s,i,a,ob,ol),r=think(s,i,a,o,tries,m.hk>=0?440:260);if(r)return r}
  return walk(s,i,a,ob,ol)}
function think(s,i,a,o,tries,max){if(!o.length||a.c>=o.length*2&&s.t%3)return 0;for(let k=0;k<tries&&k<o.length;k++){const pl=o[a.c++%o.length];if(tryIt(s,i,pl,max)){a.pl={...pl};a.w=0;return act(s,i,a.pl)}}return 0}
// 발판 위에서 자리 잡기: 사람 옆을 따라가고, 목말이 필요한 곳에서는 벽 앞에 서서 어깨를 내준다
function walk(s,i,a,ob,ol,air){const p=s.p[i],m=s.p[1-i],A=PL[a.b],ax=plX(A,s.t);let x,z,e=.25;
  if(ob<LAST&&ob===ol&&!A.ground&&!(PL[AT[ob+1][0]].lift>=0)&&rise(a.b,AT[ob+1][0])>BIG(A)&&!(A.lift>=0)){const N=PL[AT[ob+1][0]];a.job='head';x=cl(N.x,ax-A.w/2+.6,ax+A.w/2-.6);z=Math.min(front(A)-.45,back(N)-.55);if(Math.abs(p.x-x)<.3&&Math.abs(p.z-z)<.3)return 0;if(m.on===HEAD)return 0;e=.16}
  else if(air)return 0;
  else{const d=Math.abs(m.x-p.x)+Math.abs(m.z-p.z),fr=ol===ob&&!A.ground&&m.z>front(A)-1.7;if(fr){z=front(A)-.5;if(Math.abs(p.z-z)<.4&&Math.abs(m.x-p.x)>.6)return 0}else if(ol===ob&&d<2.6&&d>.8)return 0;const sd=p.x>=m.x?1.2:-1.2;x=m.x+sd;if(Math.abs(x-ax)>A.w/2-.4&&!A.ground)x=m.x-sd;z=fr||ol>ob||m.hk>=0?front(A)-.5:m.z-.3}
  if(!A.ground){x=cl(x,ax-A.w/2+.4,ax+A.w/2-.4);z=cl(z,back(A)+.4,front(A)-.4)}
  return dir(x-p.x-p.vx*.06,z-p.z-p.vz*.06,e)}
