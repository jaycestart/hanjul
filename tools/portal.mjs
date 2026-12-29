// 포털 기록 시험(손님): 구역을 지나면 한 판, 달에 도착하면 이긴 판으로 적히는지. 주소가 /hanjul/ 이어야 한다
export default async({ev,wait,shot})=>{const ok=(n,v,x)=>console.log(v?'통과':'!!! 실패',n,v?'':JSON.stringify(x));let i=0;for(;i<60&&!await ev('!!window.PV?.arc');i++)await wait(250);
  ok('포털 연결',await ev('PV.arc?.HERE')==='hanjul',await ev('String(window.PV?.arc?.HERE)'));await wait(500);await shot('home_pill');ok('첫 화면에 로그인 단추',await ev(`getComputedStyle(document.querySelector('.pv-pill')).display!=='none'`));
  const rec=()=>ev(`PV.arc.view().g.hanjul`),go=async k=>{await ev(`{const s=HJ.newState(0,${k});HJ.play(s,'solo')}0`);await wait(400)};
  await go(0);ok('게임 중에는 단추 숨김',await ev(`getComputedStyle(document.querySelector('.pv-pill')).display==='none'`));let r=await rec();ok('시작만으로는 기록 없음',!r?.n,r);
  const z=await ev(`(async()=>{const L=await import('./src/level.js');return L.FLAG.findIndex(f=>f.zn===1)})()`);await go(z-1);
  await ev(`(async()=>{const L=await import('./src/level.js'),f=L.FLAG[${z}],s=HJ.G.s;s.p.forEach((p,i)=>{p.x=f.x+(i?.6:-.6);p.y=p.py=f.y+.1;p.z=f.z;p.on=-1})})()`);await wait(1500);r=await rec();ok('구역을 지나면 한 판',r?.n===1&&!r.w&&r.v>150,[z,r,await ev('HJ.G.s.cp')]);
  await ev(`HJ.act('leave');0`);await wait(300);
  const F=await ev(`(async()=>{const L=await import('./src/level.js');return L.FLAG.length-1})()`);await go(F);await ev(`(async()=>{const L=await import('./src/level.js'),g=L.PL[L.PL.length-1],s=HJ.G.s;s.t=60*60*20;s.p.forEach((p,i)=>{p.x=g.x+(i?.6:-.6);p.y=g.y+.1;p.z=g.z;p.on=-1})})()`);await wait(2500);r=await rec();ok('달에 도착하면 이긴 판',r?.w===1&&r.n===2&&r.v>2500,r);console.log('점수',r?.v,'가장 빠른 기록',await ev('JSON.stringify(HJ.sv.best)'));await wait(5500);await shot('win')}
