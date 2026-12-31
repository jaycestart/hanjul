// 줄 없이 혼자: 메뉴에서 고르기, 이단 점프, 단추, 승강기, 저장, 끝까지(땅에서 달까지) — 진짜 화면으로
import fs from 'fs';const R=fs.readFileSync(new URL('./route-one.json',import.meta.url),'utf8');
export default async({ev,shot,wait,cmd})=>{const key=async(c,down)=>cmd('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code:c,key:c}),ok=(n,v,x='')=>console.log(v?'통과':'!!! 실패',n,v?'':JSON.stringify(x)),p=()=>ev('(({x,y,z,on,vy,hk})=>({x,y,z,on,vy,hk}))(HJ.G.s.p[0])'),click=a=>ev(`document.querySelector('[data-a=${a}]').click();0`);
  await wait(500);await click('solo');await wait(150);await shot('o_menu');await click('f0');ok('컴퓨터 친구로 바꾸기',await ev('HJ.sv.free')===0);await click('f1');await click('s0');await wait(700);
  ok('줄과 둘째 사람이 안 보임',await ev(`!!HJ.G.s.one&&!HJ.view.chars[1].root.visible&&document.getElementById('pSwap').hidden`));await shot('o_start');
  const top=async two=>{let m=0;await key('Space',1);for(let i=0;i<16;i++){await wait(35);m=Math.max(m,(await p()).y);if(two&&i===5){await key('Space',0);await key('Space',1);if(two)setTimeout(()=>0)}if(two&&i===9)await shot('o_flip')}await key('Space',0);await wait(900);return m},a=await top(0),b=await top(1);ok('한 번 뛰기 / 두 번 뛰기 높이',b>a+1,[a,b]);console.log('높이',a.toFixed(2),b.toFixed(2));
  await key('KeyQ',1);await key('KeyQ',0);await key('KeyE',1);await key('KeyE',0);ok('Q·E 는 아무 일도 안 함',await ev('HJ.G.who===0&&!HJ.G.ai.stay'));
  // 땅에서 달까지
  await ev(`window.RR=${R};HJ.G.hold=true;HJ.solo(0,1);HJ.G.mode='solo';0`);let n=0;const N=await ev('RR.length');const see=[.12,.22,.31,.36,.42,.52,.63,.75,.88,.97].map(f=>f*N|0);
  await ev(`HJ.G.auto=()=>window.B1|0;0`);for(const e of[...see,N]){await ev(`(()=>{for(let i=${n};i<${e};i++){window.B1=RR[i];HJ.frame(1/60,50+i/60,i>${e}-40)}})()`);n=e;await wait(60);if(e<N)await shot('o_'+String(see.indexOf(e)).padStart(2,'0'))}
  ok('땅에서 달까지',await ev('!!HJ.G.s.win'),await p());ok('기록은 따로',await ev('HJ.sv.one.best[0]>0&&!HJ.sv.best[0]&&HJ.sv.cp===0'),await ev('JSON.stringify(HJ.sv)'));await wait(5400);await shot('o_win');
  await ev(`HJ.G.hold=false;HJ.G.auto=null;HJ.act('leave');HJ.play(HJ.newState(0,3,1),'solo');0`);await wait(300);await ev(`HJ.G.s.p[0].y-=9;HJ.G.s.p[0].on=-1;0`);await wait(1600);ok('떨어지면 깃발로',await ev('HJ.G.s.falls===1&&HJ.G.s.p[0].on>=0'),await p())}
