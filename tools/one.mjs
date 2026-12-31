// 줄 없이 혼자: 발판마다 다음 발판(또는 고리)까지, 뛰는 자리와 두 번째 점프 때를 여러 가지로 바꿔 보며 몇 %가 성공하는지 잰다(낮을수록 어려운 곳)
import {PL,HOOK,FLAG,PLATE,ZONE,LOWY} from '../src/level.js';import fs from 'fs';import {newState,step as stp,clone,L,R,U,F,B,hkAt,plX,plY,zapOn,solid} from '../src/sim.js';import {ORD,AT,HK} from '../src/buddy.js';
const dir=(x,z,e=.2)=>(x>e?R:x<-e?L:0)|(z>e?F:z<-e?B:0),out=[];
// 한 번 해 보기: 발판 a 에서 시작. e 앞 끝에서 얼마나 떨어져 뛰나, d2 두 번째 점프까지 틱(0 이면 안 함), t0 시작 시각, ox 옆으로 비껴 선 정도
let S0=null,log=null;const step=(s,a,b)=>{log?.push(a);stp(s,a,b)};
function go(o,e,d2,t0,ox){const A=PL[AT[o][0]],side=AT[o][0];const s=S0?clone(S0):newState(0,0,1);if(!S0)s.t=t0;const p=s.p[0],f0=s.falls;if(!S0)Object.assign(p,{x:plX(A,t0)+ox*(Math.min(A.w,5)/2-.4),y:plY(A,s),z:A.ground?-1:A.z-A.d/2+Math.min(.6,A.d/2),on:A.i});p.gy=p.y;if(!S0)for(let i=0;i<FLAG.length;i++)if(PL[FLAG[i].on].z<=A.z)s.cp=i;
  const T=AT[o+1],hooks=HK[o]||[];let air=0,hi=0,held=0,wait=0;const plate=PLATE.find(q=>q.on===A.i),fr=()=>A.ground?.6:A.z+A.d/2;let pressed=!plate;
  for(let n=0;n<900;n++){let b=0;if(s.dead||s.falls>f0)return 0;if(p.on>=0&&ORD[p.on]>o)return s;
    const nh=hooks.find(h=>p.hk>=0?h.z>HOOK[p.hk].z+.5:true&&hi===0),tg=nh&&!(p.hk>=0&&HOOK[p.hk].mv)?hkAt(nh,s.t):null,N=T.map(i=>PL[i]).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(p.hk>=0){hi=1;held++;const h=HOOK[p.hk];const nn=hooks.find(q=>q.z>h.z+.5);if(h.mv){const q=hkAt(h,s.t);if(q[2]-h.z<h.mv[2]-1){step(s,0,0);continue}}else if(held<12+(t0%3)*9){step(s,0,0);continue}b=U|F;air=1;held=0;step(s,b,0);continue}
    if(p.on===-1){air++;const w=tg&&tg[2]>p.z?tg:[plX(N,s.t),0,N.z];const steer=tg&&tg[2]>p.z?dir(w[0]-p.x-p.vx*.1,w[2]-p.z-p.vz*.08):F|dir(w[0]-p.x-p.vx*.15,0,.45);b=steer&~(w[2]<p.z?F:0);if(!tg&&p.z>N.z)b=dir(w[0]-p.x,N.z-p.z,.3);b|=U;if(d2&&air===d2-1)b&=~U;step(s,b,0);continue}
    air=0;if(!pressed){const q=plate;if(s.pl[q.i]>200)pressed=1;else{step(s,dir(q.x-p.x,q.z-p.z,.3),0);continue}}
    if(A.lift>=0&&wait<70){wait++;step(s,0,0);continue}
    const gx=tg?tg[0]:plX(N,s.t),cx=Math.max(plX(A,s.t)-A.w/2+.3,Math.min(plX(A,s.t)+A.w/2-.3,gx));
    if(tg&&nh.mv&&Math.abs(tg[2]-nh.z)>.5||N.zap&&!tg&&[30,45,60,75,90,105].some(k=>zapOn(N,s.t+k)===2)){step(s,dir(cx-p.x,fr()-1.2-p.z,.3),0);continue}
    if(A.spring)b=F;else if(p.z<fr()-e-.05)b=F|dir(cx-p.x,0,.3);else b=U|F;step(s,b,0)}
  return 0}
const rows=[];for(let o=0;o<AT.length-1;o++){const A=PL[AT[o][0]];let ok=0,n=0;const best=new Set();for(const e of[.1,.45,.8])for(const d2 of[0,12,18,24,32])for(const t0 of[0,71,163])for(const ox of[0,.5]){n++;if(go(o,e,d2,t0,ox)){ok++;best.add(d2)}}rows.push({o,i:A.i,y:A.y,z:ZONE[A.zn].name,p:ok/n*100|0,one:best.has(0)})}
const bad=rows.filter(r=>!r.p);if(process.env.V)for(const r of rows)console.log(r.o,'발판',r.i,(r.y*10|0)+'m',r.z,r.p+'%',r.one?'':'이단 필요');
console.log('어려운 순:',rows.slice().sort((a,b)=>a.p-b.p).slice(0,10).map(r=>`${r.y*10|0}m(발판 ${r.i}) ${r.p}%`).join(', '));console.log('이단 점프가 꼭 필요한 곳',rows.filter(r=>!r.one).length,'/',rows.length);// 땅에서 달까지 끊지 않고 한 번에: 발판마다 되는 방법을 하나 골라 이어 붙인다 → tools/route-one.json
S0=newState(0,0,1);const all=[];let stop=-1;for(let o=ORD[0];o<AT.length-1&&!S0.win;){let r=null;for(const e of[.45,.1,.8])for(const d2 of[18,0,12,24,32]){if(r)break;log=[];r=go(o,e,d2,0,0)}if(!r){stop=o;break}all.push(...log);S0=r;o=ORD[S0.p[0].on]}
log=null;console.log('한 번에 오르기:',stop<0&&S0.win?`달 도착 ${(S0.win/60).toFixed(0)}초, 떨어짐 ${S0.falls}, 별 ${S0.c.reduce((a,b)=>a+b,0)}`:`막힘 ${stop}`);if(S0.win)fs.writeFileSync(new URL('./route-one.json',import.meta.url),JSON.stringify(all));
console.log(bad.length?'막힌 곳: '+bad.map(r=>r.i):'모두 통과');
