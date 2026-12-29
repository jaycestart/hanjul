// 인터넷 지연을 흉내 내어 두 기기가 어긋나지 않는지 본다. node tools/lag.mjs
import fs from 'fs';import {Roll} from '../src/roll.js';import {newState,pack,step} from '../src/sim.js';
const route=JSON.parse(fs.readFileSync(new URL('./route.json',import.meta.url)));
function run(name,lag,jit,{skew=0,bend=0}={}){let now=0;const q=[],R=[];const mk=i=>new Roll(i,o=>{const at=Math.max(now+lag+Math.random()*jit,q.filter(m=>m.to===1-i).reduce((a,m)=>Math.max(a,m.at),0));q.push({to:1-i,at,s:JSON.stringify(o)})});
  R[0]=mk(0);R[1]=mk(1);R[0].begin(newState(0,0));let next=[0,3],worst=0,waits=0,ms=0,n=0;const N=60*60;let k=0;const rep=a=>a.flatMap(x=>x);const all=rep(Object.values(route));
  while(now<N*1000/60){now+=1000/240;for(let i=q.length;i--;)if(q[i].at<=now){}q.sort((a,b)=>a.at-b.at);while(q[0]?.at<=now){const m=q.shift();R[m.to].take(JSON.parse(m.s))}
    for(let i=0;i<2;i++){const r=R[i];if(!r.s||now<next[i])continue;next[i]+=1000/60*(i?1+skew:1);const c=all[(r.s.t*1)%all.length]||0,a=performance.now();if(!r.tick(i?c>>7:c&127))waits++;const d=performance.now()-a;ms+=d;n++;worst=Math.max(worst,d);if(bend&&i&&r.s.t===600){r.s.p[1].x+=.4;for(const h of r.hist.values())if(h!==r.s)h.p[1].x+=.4}}}
  // 마지막 확정 순간의 모습을 견준다
  const c=Math.min(R[0].conf,R[1].conf,R[0].s.t-1,R[1].s.t-1)-2;for(const r of R)if(r.back<r.s.t){r.again(r.back);r.back=Infinity}const same=pack(R[0].hist.get(c))===pack(R[1].hist.get(c));
  console.log(`${name}: ${same?'같음':'!!! 어긋남'}, 시각차 ${R[0].s.t-R[1].s.t}, 바로잡음 ${R[1].fix}, 기다림 ${waits}, 한 박자 평균 ${(ms/n).toFixed(2)}ms 최대 ${worst.toFixed(1)}ms`);return same}
{const s=newState(0,0),a=performance.now();for(let i=0;i<60000;i++)step(s,i&111,(i>>3)&111);console.log('물리 한 번',((performance.now()-a)/60).toFixed(1)+'us')}
let ok=run('같은 집 5ms',5,3);ok=run('보통 50ms',50,20)&&ok;ok=run('먼 곳 150ms',150,60)&&ok;ok=run('중계 300ms',300,150)&&ok;ok=run('시계 빠르기 다름',50,20,{skew:.004})&&ok;ok=run('일부러 어긋내기',50,20,{bend:1})&&ok;console.log(ok?'통과':'실패');process.exit(ok?0:1);
