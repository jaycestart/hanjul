// 사람처럼 차례대로 오르는 시험: 사람 자리도 정해진 순서로 움직이고(친구를 기다렸다가 다음 발판으로), 옆은 컴퓨터 친구. 막히면 어디인지 알려 준다
import {PL,HOOK,FLAG,PLATE,LOWY} from '../src/level.js';import {newState,step,HEAD,L,R,U,F,B,hkAt,plX,zapOn} from '../src/sim.js';import {buddy,newBuddy,act,tryIt,ORD,AT,HK,rise} from '../src/buddy.js';
const dir=(x,z,e=.2)=>(x>e?R:x<-e?L:0)|(z>e?F:z<-e?B:0),front=o=>o.z+o.d/2,back=o=>o.z-o.d/2;
function human(s,h){const p=s.p[0],m=s.p[1];if(s.dead){h.pl=null;h.w=0;return 0}if(p.on>=0&&p.on!==h.at){h.at=p.on;h.w=0;h.c=0}h.w++;const o=ORD[h.at],mo=m.on>=0?ORD[m.on]:-1,A=PL[h.at];
  if(h.pl){if(h.pl.n>0&&(p.on>=0&&p.on!==h.pl.a&&!PL[p.on].spring||p.hk>=0&&p.hk===h.pl.h)||++h.k>420)h.pl=null;else return act(s,0,h.pl)}
  if(p.hk>=0){if(mo>o){h.pl={k:'haul',T:m.on,h:-1,v:-1,e:0,u:0,r:0,n:1,a:-9};h.k=0;return act(s,0,h.pl)}if(m.hk>=0&&HOOK[m.hk].z>HOOK[p.hk].z){const nx=HK[o].find(q=>q.z>HOOK[m.hk].z+1);h.c=(h.c||0)+1;const[r,g]=[[3.6,0],[2.4,1],[2.8,0],[4.8,1],[3,1],[5.4,1]][h.c%6],pl={k:'swing',T:AT[o+1][0],h:nx?nx.i:-1,v:-1,e:.2,u:60,r,g,n:1,a:-9};if(tryIt(s,0,pl,420)){h.pl=pl;h.k=0;return act(s,0,pl)}}return 0}
  if(p.on===-1&&h.up){const T=PL[h.up];return U|dir(plX(T,s.t)-p.x,back(T)+.8-p.z,.3)}
  if(p.on===-1){if(h.hk>=0&&!p.dg){const q=hkAt(HOOK[h.hk],s.t);return U|dir(q[0]-p.x-p.vx*.15,q[2]-p.z-p.vz*.1)}return U|dir(plX(A,s.t)-p.x,A.z-p.z,.6)}
  const pit=dir;if(p.on===HEAD){const T=PL[AT[ORD[m.on>=0?m.on:h.at]+1][0]];if(++h.hd<14)return 0;h.up=T.i;return U|F}h.hd=0;h.up=0;h.hk=-1;
  if(o===AT.length-1)return dir(0-p.x+A.x,A.z-p.z);const N=AT[o+1],T=PL[N[0]],unsafe=A.cr||A.zap||A.spring||A.link>=0;
  if(mo<o&&!(unsafe&&h.w>(A.cr?70:20))||m.on===-1&&m.hk<0){if(h.w>30&&Math.abs(p.z-(back(A)+.9))>.4&&A.d>2.2&&!A.ice)return dir(0,back(A)+.9-p.z);return 0}
  if(mo>o){if(h.w<20)return 0;const c=[.1,.8,1.6][h.w%3];for(const pl of[{k:'haul',T:m.on,h:-1,v:-1,e:c,u:0,r:0,n:0,a:h.at},{k:'go',T:N[0],h:-1,v:-1,e:c,u:60,r:0,n:0,a:h.at}])if(tryIt(s,0,pl,260)){h.pl={...pl};h.k=0;return act(s,0,h.pl)}return 0}
  if(HK[o].length){const q=HK[o][0],a=hkAt(q,s.t);if(q.mv&&Math.abs(a[2]-q.z)>.8)return dir(q.x-p.x,front(A)-1-p.z);const x=q.x-p.x,z=front(A)-.25-p.z;if(Math.abs(x)<.35&&z<.3){h.hk=q.i;return p.pb&U?F:U|F}return dir(x,z,.2)}
  if(T.lift>=0){const c=[.15,.7][h.w%2],pl={k:'go',T:N[0],h:-1,v:-1,e:c,u:60,r:0,n:0,a:h.at};if(tryIt(s,0,pl,200)){h.pl=pl;h.k=0;return act(s,0,pl)}return 0}
  if(A.lift>=0)return 0;
  const q=PLATE.find(q=>q.on===h.at);if(q&&!s.pl[q.i])return dir(q.x+(q.x>A.x?-1.4:1.4)-p.x,q.z-p.z,.3);
  if(rise(h.at,N[0])>(A.y+1>LOWY?3.6:2.5)){if(Math.abs(m.vx)+Math.abs(m.vz)>.3||h.w<60)return 0;const x=m.x-p.x,z=m.z-p.z;if(x*x+z*z>2.6)return dir(x,z);return p.pb&U?0:U|dir(x,z,.1)}
  if(T.zap)for(let k=40;k<190;k+=8)if(zapOn(T,s.t+k)===2)return 0;
  for(const e of[.15,.7])for(const pl of T.spring?[{T:AT[o+2][0],v:N[0]}]:[{T:N[0],v:-1}]){const q={k:'go',h:-1,e,u:60,r:0,n:0,a:h.at,...pl};if(tryIt(s,0,q,220)){h.pl=q;h.k=0;return act(s,0,q)}}
  return Math.abs(p.z-(front(A)-.8))>.5&&A.ice!==1?dir(0,front(A)-.8-p.z,.3):0}
let bad=0;const only=process.argv[2]?.split(',').map(Number);
for(let k=0;k<FLAG.length;k++){if(only&&!only.includes(k))continue;const out=[];for(const t0 of[0,77,160]){const s=newState(0,k);s.t=t0;const h={at:FLAG[k].on,w:0,hk:-1,hd:0},a=newBuddy();let n=0,ok=0,log='';const y1=k<FLAG.length-1?FLAG[k+1].y:0;for(;n<60*60;n++){const x=human(s,h),b=buddy(s,1,a);step(s,x,b);if(process.env.V&&t0===0&&n%30===0)console.log((n/60).toFixed(1),x,b,s.p.map(p=>`${p.on}/${p.hk} ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}${p.dg?'dg':''}${p.sl?'sl':''}`).join(' | '),a.job,a.pl?.k||'',h.pl?.k||'',s.dead?'죽음':'');if(k===FLAG.length-1?s.win:s.cp>k&&s.p.every(p=>p.on>=0&&p.y>y1-.3)){ok=1;break}}
    out.push(ok?(n/60).toFixed(0)+'초'+(s.falls?`(떨어짐 ${s.falls})`:''):`막힘(발판 ${s.p[0].on}/${s.p[1].on}, 떨어짐 ${s.falls})`)}if(out.some(x=>x.startsWith('막')))bad++;console.log('깃발',k,out.join('  '))}
console.log(bad?`막힌 구간 ${bad}`:'모두 통과');
