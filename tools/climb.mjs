// 자동 등반: 깃발마다 다음 깃발까지 실제 물리로 오르는 길을 찾는다. 구간끼리 상관없으니 동시에 찾는다.
// node tools/climb.mjs [깃발,깃발…]   SOLO=1 이면 둘을 한 명씩 번갈아 조종, ONE=1 이면 줄 없이 혼자. 결과 → tools/route.json / route-solo.json
import fs from 'fs';import os from 'os';import {Worker,isMainThread,parentPort,workerData} from 'worker_threads';import {FLAG} from '../src/level.js';import {newState,step,clone,L,R,U,F,B,BITS} from '../src/sim.js';
const ONE=!!process.env.ONE,SOLO=!!process.env.SOLO,SEC=+(process.env.SEC||40);
function find(k){let seed=7+k+(+process.env.SEED||0);const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const moves=[0,F,F,F|L,F|R,F|U,F|U,F|L|U,F|R|U,L,R,B,U,U,0,0,0,L|U,R|U,B|U],pick=()=>moves[rnd()*moves.length|0];
  const goalZ=k===FLAG.length-1?FLAG[k].z+6:FLAG[k+1].z,cell=(s,w)=>w+s.p.map(p=>Math.round(p.x/1.4)+','+Math.round(p.y)+','+Math.round(p.z)+(p.on===-1?'a':'g')+(p.hk>=0?'h':'')+(ONE&&!p.dj?'x':'')).join('|')+(s.L<4?'s':'');
  const goal=s=>k===FLAG.length-1?s.win:s.cp>k,t0=Date.now();let seen=new Map(),list=[],won=null,tries=0;
  const add=(s,path,w)=>{const c=cell(s,w),o=seen.get(c);if(o&&o.len<=s.t)return;const n={s:clone(s),path,w,len:s.t,n:0,h:s.p.map(p=>p.y-.6*Math.abs(p.z-goalZ)).sort((a,b)=>a-b).reduce((a,v,i)=>a+v*(i?1:.5),0)};if(o)Object.assign(o,n);else{seen.set(c,n);list.push(n)}};
  {const s=newState(0,k,ONE);let path=null;for(let n=0;n<2;n++){step(s,0,0);path=[0,0,path]}add(s,path,0)}
  while(!won&&Date.now()-t0<SEC*1000){let best=null,bv=-1e9;for(let i=0;i<8;i++){const n=list[rnd()*list.length|0],v=n.h*.55-Math.sqrt(n.n)*1.1+rnd()*2;if(v>bv){bv=v;best=n}}best.n++;tries++;
    const s=clone(best.s);let path=best.path,w=best.w,bits=[0,0],left=[0,0];if(SOLO&&rnd()<.35)w=1-w;
    for(let q=0;q<14&&!won;q++){if(SOLO&&rnd()<.06)w=1-w;for(let i=0;i<2;i++)if(--left[i]<0){bits[i]=pick();left[i]=rnd()*4|0}
      for(let j=0;j<7;j++){const a=SOLO&&w!==0?0:bits[0],b=SOLO&&w!==1?0:bits[1];step(s,a,b);path=[a,b,path];if(s.dead||goal(s))break}
      if(s.dead)break;if(goal(s)){won=path;break}add(s,path,w)}}
  const sec=((Date.now()-t0)/1000).toFixed(1);if(!won){const top=list.reduce((a,n)=>n.h>a.h?n:a);return{k,sec,top:top.s.p.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`).join(' / ')}}
  const a=[];for(let p=won;p;p=p[2])a.push(p[0]|p[1]<<BITS);return{k,sec,tries,a:a.reverse()}}
if(!isMainThread)parentPort.on('message',k=>parentPort.postMessage(find(k)));
else{const todo=process.argv[2]?process.argv[2].split(',').map(Number):FLAG.map((_,i)=>i),N=Math.min(todo.length,Math.max(2,Math.min(5,os.cpus().length-3))),file=new URL(ONE?'./route-one-parts.json':SOLO?'./route-solo.json':'./route.json',import.meta.url),all=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{},bad=[],t0=Date.now();let live=N;
  for(let i=0;i<N;i++){const w=new Worker(new URL(import.meta.url)),next=()=>{if(todo.length)w.postMessage(todo.shift());else{w.terminate();if(!--live){fs.writeFileSync(file,JSON.stringify(all));console.log(bad.length?'막힌 곳: '+bad:'모두 통과',((Date.now()-t0)/1000|0)+'초')}}};
    w.on('message',r=>{if(r.a){all[r.k]=r.a;console.log(`깃발 ${r.k} (${FLAG[r.k].y}m) 통과: ${(r.a.length/60).toFixed(1)}초 분량, 시도 ${r.tries}, ${r.sec}초`)}else{bad.push(r.k);console.log(`깃발 ${r.k} (${FLAG[r.k].y}m) 못 찾음, 가장 높이 ${r.top}`)}next()});next()}}
